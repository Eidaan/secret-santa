// Load .env from the project root BEFORE any other module reads process.env.
// Imported first so store.js sees UPSTASH_* / SANTA_* vars. No-op on serverless
// (env comes from the platform) or when there is no .env file.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile?.(join(dirname(fileURLToPath(import.meta.url)), '..', '.env'));
} catch {
  /* no .env file — env vars (if any) still come from the real environment */
}
