import { describe, expect, it } from "vitest";
import { loadStay, markRequested, requestedStay, saveStay, stayPhase } from "@/lib/booking";

const jul = (d: number) => new Date(2027, 6, d);

describe("stayPhase", () => {
  it("asks for dates when there are none", () => {
    expect(stayPhase({ guests: 2 }, null)).toBe("open");
  });

  it("asks for the last day when only the arrival is chosen", () => {
    expect(stayPhase({ from: jul(12), guests: 2 }, null)).toBe("arriving");
  });

  it("is ready to send once both dates are chosen", () => {
    expect(stayPhase({ from: jul(12), to: jul(19), guests: 4 }, null)).toBe("dated");
  });

  it("says a request is with us while the stay is the one requested", () => {
    const requested = { from: jul(12), to: jul(19), guests: 4 };
    expect(stayPhase({ ...requested }, requested)).toBe("requested");
    expect(stayPhase({ guests: 2 }, requested)).toBe("requested");
  });

  it("plans anew when other dates are chosen after a request", () => {
    expect(stayPhase({ from: jul(20), to: jul(27), guests: 4 }, { from: jul(12), to: jul(19), guests: 4 })).toBe("dated");
  });
});

describe("remembered stays", () => {
  it("keeps the planned stay and the sent request per villa", () => {
    saveStay("pine-path", { from: jul(12), to: jul(19), guests: 4 });
    markRequested("pine-path", { from: jul(12), to: jul(19), guests: 4 });
    expect(loadStay("pine-path")?.to?.getTime()).toBe(jul(19).getTime());
    expect(requestedStay("pine-path")?.guests).toBe(4);
    expect(requestedStay("concrete-poet")).toBeNull();
  });
});
