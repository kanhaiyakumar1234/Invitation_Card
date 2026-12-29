import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { app } from "./app.js";

const PORT = process.env.PORT || 3001;
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");

// Production: serve the built React app
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get("*", (req, res) => res.sendFile(path.join(DIST, "index.html")));
}

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
