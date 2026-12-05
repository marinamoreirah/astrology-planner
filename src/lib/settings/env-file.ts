import "server-only";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/*
 * Writes API keys into .env.local, the only place they live (git-ignored, readable only by its owner). The values
 * also go into this server's process.env, so the next reading uses them without a restart. Nothing here ever
 * returns a key.
 */

/** Sets each variable in .env.local, replacing its line or adding one. An empty value clears it. Tests pass their own file. */
export function setEnvVars(values: Record<string, string>, path = join(process.cwd(), ".env.local")) {
  const lines = existsSync(path) ? readFileSync(path, "utf8").split("\n") : [];
  for (const [name, value] of Object.entries(values)) {
    const at = lines.findIndex((line) => line.match(/^\s*([A-Z0-9_]+)\s*=/)?.[1] === name);
    if (at >= 0) lines[at] = `${name}=${value}`;
    else lines.splice(lines.at(-1) === "" ? lines.length - 1 : lines.length, 0, `${name}=${value}`);
    process.env[name] = value;
  }
  writeFileSync(path, lines.join("\n").replace(/\n?$/, "\n"));
  // The mode passed to writeFileSync only applies to a new file, and an older one may be readable by others
  chmodSync(path, 0o600);
}
