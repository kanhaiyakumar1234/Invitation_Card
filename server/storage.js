import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getStore } from "@netlify/blobs";

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp3: "audio/mpeg" };
export const contentType = (file) => TYPES[path.extname(file).slice(1)] || "application/octet-stream";

// Local disk (development and self-hosting)
const createFsStorage = () => {
  const HERE = path.dirname(fileURLToPath(import.meta.url));
  const UPLOAD_DIR = path.join(HERE, "uploads");
  const INV_DIR = path.join(HERE, "data", "invitations");
  const LEGACY_FILE = path.join(HERE, "data", "photos.json");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(INV_DIR, { recursive: true });
  const invFile = (slug) => path.join(INV_DIR, `${slug}.json`);
  return {
    kind: "fs",
    uploadDir: UPLOAD_DIR,
    async listSlugs() {
      return fs.readdirSync(INV_DIR).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
    },
    async readInv(slug) {
      try {
        return JSON.parse(fs.readFileSync(invFile(slug), "utf8"));
      } catch {
        return null;
      }
    },
    async writeInv(slug, inv) {
      fs.writeFileSync(invFile(slug), JSON.stringify(inv, null, 2));
    },
    async deleteInv(slug) {
      fs.rmSync(invFile(slug), { force: true });
    },
    async putFile(file, buffer) {
      fs.writeFileSync(path.join(UPLOAD_DIR, file), buffer);
    },
    async deleteFile(file) {
      fs.rmSync(path.join(UPLOAD_DIR, file), { force: true });
    },
    async readLegacyPhotos() {
      try {
        return JSON.parse(fs.readFileSync(LEGACY_FILE, "utf8"));
      } catch {
        return {};
      }
    },
  };
};

// Netlify Blobs (persistent storage for Netlify Functions)
const createBlobStorage = (opts = {}) => {
  // created per call: on Netlify the credentials come from the current request context
  const store = () => getStore({ name: "invitation", consistency: "strong", ...opts });
  const toArrayBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  return {
    kind: "blobs",
    async listSlugs() {
      const { blobs } = await store().list({ prefix: "inv/" });
      return blobs.map((b) => b.key.slice(4, -5));
    },
    async readInv(slug) {
      return (await store().get(`inv/${slug}.json`, { type: "json" })) ?? null;
    },
    async writeInv(slug, inv) {
      await store().setJSON(`inv/${slug}.json`, inv);
    },
    async deleteInv(slug) {
      await store().delete(`inv/${slug}.json`);
    },
    async putFile(file, buffer) {
      await store().set(`files/${file}`, toArrayBuffer(buffer));
    },
    async deleteFile(file) {
      await store().delete(`files/${file}`);
    },
    async readFile(file) {
      const data = await store().get(`files/${file}`, { type: "arrayBuffer" });
      return data ? Buffer.from(data) : null;
    },
    async readLegacyPhotos() {
      return {};
    },
  };
};

export const createStorage = (kind = process.env.STORAGE, opts) =>
  kind === "blobs" ? createBlobStorage(opts) : createFsStorage();
