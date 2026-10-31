import { describe, it, expect } from "vitest";
import { villas } from "@/data/villas";
import { villaCompany, villaSuits } from "@/lib/company";
import { findVillas, fromParams, readIntent, toParams } from "@/lib/search";

const now = new Date(2026, 9, 30);
const byId = (id: string) => villas.find((v) => v.id === id)!;
const search = (line: string) => {
  const i = readIntent(line, now);
  return findVillas({ feeling: i.feeling, company: i.company, themes: i.themes, guests: i.guests, country: i.country }, { line });
};

describe("who a villa is for", () => {
  it("reads it from the villa's own words, size and feelings", () => {
    expect(villaSuits(byId("morning-stone"), "couple")).toBe(true);
    expect(villaSuits(byId("long-table"), "family")).toBe(true);
    expect(villaSuits(byId("sunset-applause"), "friends")).toBe(true);
    expect(villaSuits(byId("storm-watcher"), "alone")).toBe(true);
    expect(villaSuits(byId("treetop-listener"), "couple")).toBe(true);
  });
  it("a house for twenty is never a house for two", () => {
    for (const v of villas.filter((x) => x.bedrooms >= 7)) expect(villaSuits(v, "couple")).toBe(false);
  });
  it("a hand-set answer wins over the reading", () => {
    expect(villaCompany(byId("quiet-earth"))).toEqual(expect.arrayContaining(["couple", "alone"]));
    expect(villaSuits(byId("quiet-earth"), "family")).toBe(false);
  });
  it("every villa suits someone", () => {
    for (const v of villas) expect(villaCompany(v).length).toBeGreaterThan(0);
  });
});

describe("searching by who is coming", () => {
  it("a wife or girlfriend brings up houses for two", () => {
    for (const line of ["travel with my wife", "a week with my girlfriend", "honeymoon"]) {
      const { mode, results } = search(line);
      expect(mode).toBe("fit");
      results.forEach((v) => expect(villaSuits(v, "couple")).toBe(true));
    }
  });
  it("kids bring up family houses", () => {
    search("somewhere with the kids").results.forEach((v) => expect(villaSuits(v, "family")).toBe(true));
  });
  it("never ends a search: with no house for the party, the rest come, best suited first", () => {
    const { mode, results } = search("ski chalet with my wife");
    expect(mode).toBe("fit");
    expect(results.length).toBeGreaterThan(0);
  });
  it("survives the trip to Collections", () => {
    expect(fromParams(toParams({ company: "couple" })).company).toBe("couple");
  });
});
