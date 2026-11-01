import { describe, expect, it } from "vitest";
import { feelings } from "@/data/villas";
import { feelingEmoji } from "@/data/feelingEmoji";

describe("feelingEmoji", () => {
  it("gives every feeling its own emoji", () => {
    for (const f of feelings) expect(feelingEmoji[f.id].length).toBeGreaterThan(2);
  });

  it("celebrates with something to celebrate", () => {
    expect(feelingEmoji.celebrate).toContain("🎉");
  });
});
