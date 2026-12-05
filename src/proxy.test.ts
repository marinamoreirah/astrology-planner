import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

// The proxy reads the app's language from the shared database, so each run gets a throwaway one
vi.stubEnv("DATABASE_PATH", ":memory:");
const { proxy } = await import("./proxy");
const { db } = await import("@/lib/db");
const { saveAppLocale } = await import("@/lib/settings/repository");

const visit = (path: string, init: { method?: string; language?: string } = {}) => {
  const request = new NextRequest(`http://localhost:3000${path}`, {
    method: init.method ?? "GET",
    headers: init.language ? { "accept-language": init.language } : {},
  });
  return proxy(request)?.headers.get("location") ?? null;
};

describe("the proxy", () => {
  afterAll(() => vi.unstubAllEnvs());

  describe("before the first run picks a language", () => {
    it("opens unprefixed paths in the browser's language and leaves prefixed ones alone", () => {
      expect(visit("/", { language: "pt-BR,pt;q=0.9" })).toBe("http://localhost:3000/pt-BR");
      expect(visit("/settings", { language: "fr" })).toMatch(/\/(en|pt-BR)\/settings$/);
      expect(visit("/en/settings")).toBeNull();
      expect(visit("/pt-BR")).toBeNull();
    });
  });

  describe("once a language is saved", () => {
    beforeAll(() => saveAppLocale(db(), "pt-BR"));

    it("opens every page in it, whatever the URL or the browser says", () => {
      expect(visit("/", { language: "en" })).toBe("http://localhost:3000/pt-BR");
      expect(visit("/en")).toBe("http://localhost:3000/pt-BR");
      expect(visit("/en/people/abc/2027/calendar?view=day&day=2027-03-10")).toBe(
        "http://localhost:3000/pt-BR/people/abc/2027/calendar?view=day&day=2027-03-10",
      );
      expect(visit("/pt-BR/settings")).toBeNull();
    });

    it("lets form posts reach their page and keeps the design system in both languages", () => {
      expect(visit("/en/settings", { method: "POST" })).toBeNull();
      expect(visit("/en/design-system")).toBeNull();
    });
  });
});
