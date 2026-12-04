// Store with two interchangeable backends:
//   • file  — a JSON file on disk (default; great for local + traditional single-process hosting)
//   • redis — Upstash Redis (used automatically on serverless like Vercel, where the filesystem is
//             ephemeral and separate per invocation). Pick it by setting UPSTASH_REDIS_REST_URL +
//             UPSTASH_REDIS_REST_TOKEN.
//
// The app reads the db synchronously via getDb(); each request first calls load() (middleware) to
// refresh the in-memory copy from the backend, and mutate() does a safe read-modify-write (a Redis
// lock serializes concurrent serverless invocations; an in-process chain serializes the file path).
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Redis } from '@upstash/redis';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEFAULT_DB = {
  config: {
    eventName: 'Dimexon Secret Santa 2026',
    budgetCap: '₹500',
    currency: '₹',
    status: 'collecting', // 'collecting' | 'drawn'
    excludeSameTeam: true,
    drawnAt: null,
  },
  participants: [],
};

function ensureDefaults(raw) {
  raw = raw || {};
  raw.config = { ...DEFAULT_DB.config, ...(raw.config || {}) };
  raw.participants = raw.participants || [];
  return raw;
}

// ---- backend selection ------------------------------------------------------
const useRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
const redis = useRedis
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;
const KEY = process.env.SANTA_REDIS_KEY || 'santa:db';
const LOCK = KEY + ':lock';

const DATA_DIR = process.env.SANTA_DATA_DIR
  ? (process.env.SANTA_DATA_DIR.startsWith('/') || /^[A-Za-z]:/.test(process.env.SANTA_DATA_DIR)
      ? process.env.SANTA_DATA_DIR
      : join(__dirname, process.env.SANTA_DATA_DIR))
  : join(__dirname, 'data');
const DB_PATH = join(DATA_DIR, 'db.json');
if (!useRedis && !existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

async function readBackend() {
  if (useRedis) {
    const raw = await redis.get(KEY);
    if (!raw) return structuredClone(DEFAULT_DB);
    return ensureDefaults(typeof raw === 'string' ? JSON.parse(raw) : raw);
  }
  if (!existsSync(DB_PATH)) return structuredClone(DEFAULT_DB);
  try {
    return ensureDefaults(JSON.parse(readFileSync(DB_PATH, 'utf8')));
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

async function writeBackend(db) {
  if (useRedis) {
    await redis.set(KEY, JSON.stringify(db));
    return;
  }
  const tmp = DB_PATH + '.' + randomUUID() + '.tmp';
  writeFileSync(tmp, JSON.stringify(db, null, 2));
  renameSync(tmp, DB_PATH); // atomic on same volume
}

// ---- in-memory copy + API ---------------------------------------------------
let db = null;
let writeChain = Promise.resolve();

/** Refresh the in-memory copy from the backend. Call once per request. */
export async function load() {
  db = await readBackend();
  return db;
}

/** Synchronous snapshot accessor (valid after load()). */
export function getDb() {
  if (!db) db = structuredClone(DEFAULT_DB);
  return db;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRedisLock(fn) {
  const token = randomUUID();
  for (let i = 0; i < 60; i++) {
    const ok = await redis.set(LOCK, token, { nx: true, px: 5000 });
    if (ok === 'OK' || ok === true) {
      try {
        return await fn();
      } finally {
        try {
          const cur = await redis.get(LOCK);
          if (cur === token) await redis.del(LOCK);
        } catch {
          /* lock will expire on its own */
        }
      }
    }
    await sleep(100);
  }
  return fn(); // best effort after ~6s of contention
}

/**
 * Safe read-modify-write. fn receives a fresh copy of the db, mutates it, and the
 * result is persisted. Serialized against concurrent writers.
 */
export async function mutate(fn) {
  if (useRedis) {
    return withRedisLock(async () => {
      const fresh = await readBackend();
      const result = fn(fresh);
      await writeBackend(fresh);
      db = fresh;
      return result;
    });
  }
  const run = writeChain.then(async () => {
    const fresh = await readBackend();
    const result = fn(fresh);
    await writeBackend(fresh);
    db = fresh;
    return result;
  });
  writeChain = run.catch(() => {});
  return run;
}

export const backend = useRedis ? 'redis' : 'file';
export { randomUUID };
