import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

// A small JSON-file database for the data Fake Store can't save
// (reviews, orders, profile edits, addresses, notifications, product questions,
// products added by the admin).
// Fine for local development and a single server. For production on serverless
// hosting (e.g. Vercel) the file system is not persistent: swap this file for a real
// database, and keep lib/reviews.js and lib/orders.js unchanged.
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMPTY_DB = { reviews: [], orders: [], profiles: {}, addresses: {}, notifications: [], questions: [], products: [] };

async function readDb() {
  try {
    return { ...EMPTY_DB, ...JSON.parse(await readFile(DB_FILE, "utf8")) };
  } catch (error) {
    if (error.code === "ENOENT") return structuredClone(EMPTY_DB);
    throw error;
  }
}

export async function readCollection(name) {
  return (await readDb())[name];
}

// Writes run one at a time, so two requests can't overwrite each other's changes
let writeQueue = Promise.resolve();

// change(db) edits the data in place and may return a result
export function updateDb(change) {
  const run = writeQueue.then(async () => {
    const db = await readDb();
    const result = await change(db);

    // Write to a temp file, then rename: readers never see a half-written file
    await mkdir(DATA_DIR, { recursive: true });
    const tempFile = `${DB_FILE}.tmp`;
    await writeFile(tempFile, JSON.stringify(db, null, 2));
    await rename(tempFile, DB_FILE);
    return result;
  });
  writeQueue = run.catch(() => {}); // a failed write must not block the next ones
  return run;
}
