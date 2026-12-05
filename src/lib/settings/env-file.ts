import "server-only";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { rewriteEnv } from "./env-text.mjs";

/*
 * Writes API keys into .env.local, the only place they live (git-ignored, readable only by its owner), and into this
 * server's process.env, so the next reading uses them without a restart. Nothing here ever returns a key.
 */

/** Sets each variable in .env.local and in this process. An empty value clears it. Tests pass their own file. */
export function setEnvVars(values: Record<string, string>, path = join(process.cwd(), ".env.local")) {
  writeFileSync(path, rewriteEnv(existsSync(path) ? readFileSync(path, "utf8") : "", values));
  // The mode writeFileSync takes only applies to a new file, and an older one may be readable by others
  chmodSync(path, 0o600);
  Object.assign(process.env, values);
}
