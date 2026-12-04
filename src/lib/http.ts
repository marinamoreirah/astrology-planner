/**
 * The JSON body of a request, or null when the request is not JSON or the body does not parse.
 *
 * The app's API runs on localhost with no login, so it must not accept writes from other web pages open in
 * the same browser. A page on another site can send a form or a plain-text request without asking, but a
 * request declared as JSON first needs a CORS preflight, which this server never approves. Requiring the JSON
 * content type therefore limits every write to the app's own pages.
 */
export async function jsonBody(req: Request): Promise<unknown> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return null;
  return req.json().catch(() => null);
}
