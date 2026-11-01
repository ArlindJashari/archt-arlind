import { describe, expect, it } from "vitest";
import { villas } from "@/data/villas";
import { bookingHref, nightsOf, quote, stayLabel } from "@/lib/booking";

const villa = villas.find((v) => v.id === "concrete-poet")!;

describe("booking", () => {
  it("counts the nights between the dates", () => {
    expect(nightsOf({ from: new Date(2027, 6, 12), to: new Date(2027, 6, 19) })).toBe(7);
    expect(nightsOf({ from: new Date(2027, 6, 12) })).toBe(0);
  });

  it("prices a week in season at the weekly rate", () => {
    const q = quote(villa, { from: new Date(2027, 6, 12), to: new Date(2027, 6, 19) })!;
    expect(q).toMatchObject({ nights: 7, full: villa.priceFrom, total: villa.priceFrom, offSeason: false });
  });

  it("prices a stay that starts in the quiet season at the off-season rate", () => {
    const q = quote(villa, { from: new Date(2027, 0, 10), to: new Date(2027, 0, 17) })!;
    expect(q.offSeason).toBe(true);
    expect(q.total).toBeLessThan(q.full);
  });

  it("has no price until both dates are set", () => {
    expect(quote(villa, { from: new Date(2027, 6, 12) })).toBeNull();
  });

  it("labels the stay, with the year only when it crosses into the next", () => {
    expect(stayLabel({ from: new Date(2027, 6, 12), to: new Date(2027, 6, 19) })).toBe("12 Jul – 19 Jul");
    expect(stayLabel({ from: new Date(2027, 11, 28), to: new Date(2028, 0, 4) })).toBe("28 Dec 2027 – 4 Jan 2028");
  });

  it("hands the stay to the Contact page", () => {
    expect(bookingHref(villa, { from: new Date(2027, 6, 12), to: new Date(2027, 6, 19), guests: 4 })).toBe("/contact?villa=concrete-poet&guests=4&from=2027-07-12&to=2027-07-19");
  });
});
