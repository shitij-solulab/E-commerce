import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Product images uploaded by the admin. They are kept next to db.json (not in
// /public, which only serves files that existed at build time) and served by
// app/api/uploads/[file]/route.js. Same hosting caveat as lib/db.js.
const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const URL_PREFIX = "/api/uploads/";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

// The file's first bytes decide its type, not its name or the browser's claim
const IMAGE_TYPES = [
  { ext: "jpg", type: "image/jpeg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", type: "image/png", matches: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "webp", type: "image/webp", matches: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
];

// Only names this file creates: <uuid>.<ext>. Blocks paths like "../db.json".
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

// Validates and saves an uploaded File. Returns { url } or { error }.
export async function saveImage(file) {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) return { error: "Please choose an image." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "The image must be 2 MB or smaller." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = IMAGE_TYPES.find((t) => t.matches(bytes));
  if (!kind) return { error: "The image must be a JPG, PNG or WebP file." };

  const name = `${randomUUID()}.${kind.ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return { url: URL_PREFIX + name };
}

// Returns { bytes, type } or null if there is no such image
export async function readImage(name) {
  if (!FILE_NAME.test(name)) return null;
  try {
    const bytes = await readFile(path.join(UPLOAD_DIR, name));
    return { bytes, type: IMAGE_TYPES.find((t) => name.endsWith(`.${t.ext}`)).type };
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

// Removes an image saved by saveImage (ignores anything else)
export async function deleteImage(url) {
  const name = url?.startsWith(URL_PREFIX) ? url.slice(URL_PREFIX.length) : "";
  if (!FILE_NAME.test(name)) return;
  await unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
}
