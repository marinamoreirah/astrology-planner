import { describe, expect, it } from "vitest";
import { searchCities } from "./cities";

describe("searchCities", () => {
  it("ignores accents and case, and ranks the most populous match first", () => {
    expect(searchCities("sao paulo")[0]).toMatchObject({ name: "São Paulo", country: "BR", tz: "America/Sao_Paulo" });
    expect(searchCities("SÃO PAULO")[0].name).toBe("São Paulo");
  });
  it("returns names that start with the query before names that only contain it", () => {
    const names = searchCities("campina").map((c) => c.name);
    expect(names[0].startsWith("Campina")).toBe(true);
  });
  it("needs at least two characters", () => {
    expect(searchCities("s")).toEqual([]);
  });
});
