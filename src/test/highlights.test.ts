import { describe, expect, it } from "vitest";
import { villas, type Villa } from "@/data/villas";
import { highlights } from "@/lib/highlights";

const house = (id: string, over: Partial<Villa> = {}): Villa => ({ ...villas[0], id, amenities: ["Pool"], guests: 6, priceFrom: 7000, ...over });

describe("highlights", () => {
  it("names an amenity no other house has", () => {
    const all = [house("a", { amenities: ["Pool", "Boat dock"] }), house("b"), house("c")];
    expect(highlights(all[0], all)[0]).toBe("Boat dock, found in no other house of ours");
  });

  it("doesn't call an amenity unique when another house has it under another name", () => {
    const all = [house("a", { amenities: ["Home cinema"] }), house("b", { amenities: ["Movie room"] }), house("c")];
    expect(highlights(all[0], all).some((l) => l.includes("no other house"))).toBe(false);
  });

  it("calls the largest house the largest", () => {
    const all = [house("a", { guests: 20 }), house("b"), house("c")];
    expect(highlights(all[0], all)).toContain("Our largest house");
  });

  it("only claims the best value per guest when it is", () => {
    const all = [house("a", { priceFrom: 3000 }), house("b"), house("c")];
    expect(highlights(all[0], all).some((l) => l.startsWith("The best value"))).toBe(true);
    expect(highlights(all[1], all).some((l) => l.startsWith("The best value"))).toBe(false);
  });

  it("gives at most three lines for every villa", () => {
    for (const v of villas) expect(highlights(v, villas).length).toBeLessThanOrEqual(3);
  });
});
