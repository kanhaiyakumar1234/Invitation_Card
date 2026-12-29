// One-off: copy local invitations and uploaded files to Netlify Blobs.
// Usage (PowerShell):
//   $env:NETLIFY_SITE_ID="<site id>"; $env:NETLIFY_AUTH_TOKEN="<personal access token>"; npm run migrate
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStorage } from "./storage.js";

const { NETLIFY_SITE_ID: siteID, NETLIFY_AUTH_TOKEN: token } = process.env;
if (!siteID || !token) {
  console.error("Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN first.");
  process.exit(1);
}

const dir = path.dirname(fileURLToPath(import.meta.url));
const invDir = path.join(dir, "data", "invitations");
const uploadDir = path.join(dir, "uploads");
const storage = createStorage("blobs", { siteID, token });

for (const f of fs.existsSync(invDir) ? fs.readdirSync(invDir).filter((n) => n.endsWith(".json")) : []) {
  await storage.writeInv(f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(invDir, f), "utf8")));
  console.log("invitation", f);
}
for (const f of fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : []) {
  await storage.putFile(f, fs.readFileSync(path.join(uploadDir, f)));
  console.log("file", f);
}
console.log("Done.");
