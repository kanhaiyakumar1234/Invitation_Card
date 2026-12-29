import "dotenv/config";
import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import { defaultContent } from "./defaultContent.js";
import { createStorage, contentType } from "./storage.js";

const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_PASSWORD_HASH, JWT_SECRET } = process.env;

if (!ADMIN_USERNAME || !(ADMIN_PASSWORD || ADMIN_PASSWORD_HASH) || !JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "Missing config. Set ADMIN_USERNAME, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) and a JWT_SECRET of 32+ chars"
  );
}

const passwordHash = ADMIN_PASSWORD_HASH || bcrypt.hashSync(ADMIN_PASSWORD, 12);
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();

const storage = createStorage();

// slot -> max files (1 = single file, replaced on upload)
const SLOTS = {
  hero: 1,
  ganesh: 1,
  groom: 1,
  bride: 1,
  familyBride: 12,
  familyGroom: 12,
  engagement: 30,
  gallery: 40,
  song: 1,
  songIntro: 1,
};

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
const FILE_RE = /^[a-f0-9]{32}\.(?:jpg|png|webp|mp3)$/;
const RESERVED = new Set(["admin", "api", "uploads", "assets"]);

const removeFile = (file) => storage.deleteFile(file).catch(() => {});

const publicPhotos = (inv) =>
  Object.fromEntries(
    Object.keys(SLOTS).map((s) => [s, (inv.photos?.[s] || []).map((p) => ({ id: p.id, url: `/uploads/${p.file}` }))])
  );

// First run: create a "demo" invitation (importing photos from the old single-invitation format if present)
let seeding;
const ensureSeed = () => {
  seeding ??= (async () => {
    if ((await storage.listSlugs()).length) return;
    await storage.writeInv("demo", { content: structuredClone(defaultContent), photos: await storage.readLegacyPhotos() });
  })().catch((err) => {
    seeding = undefined;
    throw err;
  });
  return seeding;
};

// ---------- validation ----------
// Rebuilds user input using the template's shape, so unknown keys are dropped
// and every value has the expected type and a bounded length.
const sanitize = (val, tpl) => {
  if (typeof tpl === "string") return typeof val === "string" ? val.trim().slice(0, 1000) : "";
  if (Array.isArray(tpl)) {
    if (!Array.isArray(val)) return [];
    const shape = tpl[0];
    const items = val.slice(0, 30).map((v) => sanitize(v, shape));
    return typeof shape === "string" ? items.filter(Boolean) : items;
  }
  const src = val && typeof val === "object" && !Array.isArray(val) ? val : {};
  return Object.fromEntries(Object.keys(tpl).map((k) => [k, sanitize(src[k], tpl[k])]));
};

const cleanContent = (input) => {
  const c = sanitize(input, defaultContent);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(c.date) || Number.isNaN(Date.parse(c.date))) {
    c.date = defaultContent.date;
  }
  c.rsvpWhatsApp = c.rsvpWhatsApp.replace(/\D/g, "").slice(0, 15);
  // keep exactly two family blocks
  while (c.family.length < 2) c.family.push({ title: "", members: [] });
  c.family = c.family.slice(0, 2);
  return c;
};

// Detect real file type from bytes (never trust the client mimetype)
const detectExt = (b) => {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
};
const detectAudio = (b) => {
  if (b.length < 4) return null;
  if (b.subarray(0, 3).toString() === "ID3") return "mp3";
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return "mp3";
  return null;
};

// ---------- app ----------
export const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Express 4 does not catch rejected promises from async handlers
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const COOKIE = "admin_token";
const cookieOpts = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1",
  maxAge: 8 * 60 * 60 * 1000,
};

const isAdmin = (req) => {
  try {
    return jwt.verify(req.cookies[COOKIE], JWT_SECRET, { algorithms: ["HS256"] }).role === "admin";
  } catch {
    return false;
  }
};
const requireAdmin = (req, res, next) =>
  isAdmin(req) ? next() : res.status(401).json({ error: "Admin login required" });

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
  // behind Netlify the real client address is in this header
  keyGenerator: (req) => req.headers["x-nf-client-connection-ip"] || req.ip,
  validate: false,
});

app.use("/api", ah(async (req, res, next) => {
  await ensureSeed();
  next();
}));

app.post("/api/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || typeof password !== "string" || password.length > 200) {
    return res.status(400).json({ error: "Invalid request" });
  }
  const userOk = crypto.timingSafeEqual(sha(username), sha(ADMIN_USERNAME));
  const passOk = await bcrypt.compare(password, passwordHash);
  if (!userOk || !passOk) return res.status(401).json({ error: "Invalid username or password" });
  const token = jwt.sign({ role: "admin" }, JWT_SECRET, { algorithm: "HS256", expiresIn: "8h" });
  res.cookie(COOKIE, token, cookieOpts).json({ admin: true });
});

app.post("/api/logout", (req, res) => {
  res.clearCookie(COOKIE, { ...cookieOpts, maxAge: undefined }).json({ admin: false });
});

app.get("/api/me", (req, res) => res.json({ admin: isAdmin(req) }));

// ---------- invitations ----------
app.param("slug", (req, res, next, slug) =>
  SLUG_RE.test(slug) ? next() : res.status(404).json({ error: "Invitation not found" })
);

app.get("/api/invitations", requireAdmin, ah(async (req, res) => {
  const slugs = (await storage.listSlugs()).filter((s) => SLUG_RE.test(s));
  const list = await Promise.all(
    slugs.map(async (slug) => {
      const c = (await storage.readInv(slug))?.content;
      return { slug, title: c ? `${c.groom?.name} & ${c.bride?.name}` : slug };
    })
  );
  res.json(list);
}));

app.post("/api/invitations", requireAdmin, ah(async (req, res) => {
  const slug = String(req.body?.slug || "").toLowerCase().trim();
  if (!SLUG_RE.test(slug) || RESERVED.has(slug)) {
    return res.status(400).json({ error: "Link name must be 3-40 characters: letters, numbers and hyphens" });
  }
  if (await storage.readInv(slug)) return res.status(409).json({ error: "That link name is already used" });
  await storage.writeInv(slug, { content: structuredClone(defaultContent), photos: {} });
  res.status(201).json({ slug });
}));

app.delete("/api/invitations/:slug", requireAdmin, ah(async (req, res) => {
  const inv = await storage.readInv(req.params.slug);
  if (!inv) return res.status(404).json({ error: "Invitation not found" });
  await Promise.all(Object.values(inv.photos || {}).flatMap((list) => list.map((p) => removeFile(p.file))));
  await storage.deleteInv(req.params.slug);
  res.json({ ok: true });
}));

// Public: anyone with the link can view the invitation
app.get("/api/invitations/:slug", ah(async (req, res) => {
  const inv = await storage.readInv(req.params.slug);
  if (!inv) return res.status(404).json({ error: "Invitation not found" });
  res.json({ content: inv.content, photos: publicPhotos(inv) });
}));

app.put("/api/invitations/:slug", requireAdmin, ah(async (req, res) => {
  const inv = await storage.readInv(req.params.slug);
  if (!inv) return res.status(404).json({ error: "Invitation not found" });
  inv.content = cleanContent(req.body?.content);
  await storage.writeInv(req.params.slug, inv);
  res.json({ content: inv.content });
}));

const imageUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 10 } });
const audioUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 1 } });
const isSongSlot = (slot) => slot === "song" || slot === "songIntro";
const pickUpload = (req, res, next) =>
  (isSongSlot(req.params.slot) ? audioUpload : imageUpload).array("photo", 10)(req, res, next);

app.post("/api/invitations/:slug/photos/:slot", requireAdmin, pickUpload, ah(async (req, res) => {
  const { slug, slot } = req.params;
  const inv = await storage.readInv(slug);
  if (!inv) return res.status(404).json({ error: "Invitation not found" });
  if (!Object.hasOwn(SLOTS, slot)) return res.status(404).json({ error: "Unknown section" });
  if (!req.files?.length) return res.status(400).json({ error: "No file uploaded" });

  inv.photos = inv.photos || {};
  const list = inv.photos[slot] || [];
  const max = SLOTS[slot];
  if (max === 1 && req.files.length > 1) return res.status(400).json({ error: "Only one file allowed here" });
  if (max > 1 && list.length + req.files.length > max) {
    return res.status(400).json({ error: `Limit of ${max} photos reached` });
  }

  const detect = isSongSlot(slot) ? detectAudio : detectExt;
  const checked = [];
  for (const f of req.files) {
    const ext = detect(f.buffer);
    if (!ext) {
      return res.status(400).json({ error: isSongSlot(slot) ? "Only MP3 audio is allowed" : "Only JPG, PNG or WebP images are allowed" });
    }
    checked.push({ buffer: f.buffer, id: crypto.randomBytes(16).toString("hex"), ext });
  }
  const added = [];
  for (const { buffer, id, ext } of checked) {
    const file = `${id}.${ext}`;
    await storage.putFile(file, buffer);
    added.push({ id, file });
  }

  if (max === 1) {
    await Promise.all(list.map((p) => removeFile(p.file)));
    inv.photos[slot] = added;
  } else {
    inv.photos[slot] = [...list, ...added];
  }
  await storage.writeInv(slug, inv);
  res.json(publicPhotos(inv));
}));

app.delete("/api/invitations/:slug/photos/:slot/:id", requireAdmin, ah(async (req, res) => {
  const { slug, slot, id } = req.params;
  const inv = await storage.readInv(slug);
  if (!inv || !Object.hasOwn(SLOTS, slot) || !/^[a-f0-9]{32}$/.test(id)) {
    return res.status(404).json({ error: "Not found" });
  }
  const list = inv.photos?.[slot] || [];
  const photo = list.find((p) => p.id === id);
  if (!photo) return res.status(404).json({ error: "Not found" });
  await removeFile(photo.file);
  inv.photos[slot] = list.filter((p) => p.id !== id);
  await storage.writeInv(slug, inv);
  res.json(publicPhotos(inv));
}));

if (storage.kind === "fs") {
  app.use("/uploads", express.static(storage.uploadDir, { maxAge: "7d", immutable: true, index: false }));
} else {
  app.get("/uploads/:file", ah(async (req, res) => {
    const { file } = req.params;
    const data = FILE_RE.test(file) ? await storage.readFile(file) : null;
    if (!data) return res.status(404).end();
    res.set({ "Content-Type": contentType(file), "Cache-Control": "public, max-age=604800, immutable" }).send(data);
  }));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "File too large" : "Upload error";
    return res.status(400).json({ error: msg });
  }
  console.error(err);
  res.status(500).json({ error: "Server error", detail: `${err?.name}: ${err?.message}` });
});
