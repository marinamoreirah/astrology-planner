import { describe, expect, it } from "vitest";
import { jsonBody } from "./http";

const post = (body: string, contentType?: string) =>
  new Request("http://localhost/api/backup", { method: "POST", body, headers: contentType ? { "content-type": contentType } : {} });

describe("jsonBody", () => {
  it("reads JSON requests, which other sites cannot send without the server's consent", async () => {
    expect(await jsonBody(post('{"a":1}', "application/json"))).toEqual({ a: 1 });
    expect(await jsonBody(post('{"a":1}', "application/json; charset=utf-8"))).toEqual({ a: 1 });
  });

  it("ignores requests any web page could send, such as forms and plain text", async () => {
    expect(await jsonBody(post('{"a":1}', "text/plain"))).toBeNull();
    expect(await jsonBody(post("a=1", "application/x-www-form-urlencoded"))).toBeNull();
    expect(await jsonBody(post('{"a":1}'))).toBeNull();
  });

  it("returns null for a body that does not parse", async () => {
    expect(await jsonBody(post("{", "application/json"))).toBeNull();
  });
});
