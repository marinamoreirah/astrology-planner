// Reading and rewriting the text of an env file (.env.local), with no file access, so the app, the setup and
// doctor scripts and the tests share one parser. Values are written bare: API keys are limited to characters that
// need no quoting (see API_KEY_PATTERN in src/lib/brain/models.mjs).

const LINE = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/;

/** The variables an env file sets. A value in matching quotes loses them. */
export function parseEnv(/** @type {string} */ text) {
  /** @type {Record<string, string>} */
  const env = {};
  for (const line of text.split("\n")) {
    const m = line.match(LINE);
    if (m) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return env;
}

/** The same text with each variable set: its line replaced, or a new line added at the end. Other lines stay. */
export function rewriteEnv(/** @type {string} */ text, /** @type {Record<string, string>} */ values) {
  const lines = text ? text.replace(/\n$/, "").split("\n") : [];
  for (const [name, value] of Object.entries(values)) {
    const at = lines.findIndex((line) => line.match(LINE)?.[1] === name);
    if (at >= 0) lines[at] = `${name}=${value}`;
    else lines.push(`${name}=${value}`);
  }
  return lines.join("\n") + "\n";
}
