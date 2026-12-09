import { describe, expect, it } from "vitest";
import { sortTradersForCycle } from "@/lib/matching";

describe("round-robin invite cycle", () => {
  it("gives next job to traders with fewer category invites", () => {
    const pool = [
      {
        id: "A",
        categoryInviteCount: 1,
        lastCategoryInviteAt: new Date("2026-04-01"),
        score: 200,
        verified: true,
      },
      {
        id: "B",
        categoryInviteCount: 1,
        lastCategoryInviteAt: new Date("2026-04-01"),
        score: 190,
        verified: true,
      },
      {
        id: "C",
        categoryInviteCount: 1,
        lastCategoryInviteAt: new Date("2026-04-01"),
        score: 180,
        verified: true,
      },
      {
        id: "D",
        categoryInviteCount: 0,
        lastCategoryInviteAt: null,
        score: 100,
        verified: true,
      },
      {
        id: "E",
        categoryInviteCount: 0,
        lastCategoryInviteAt: null,
        score: 90,
        verified: true,
      },
      {
        id: "F",
        categoryInviteCount: 0,
        lastCategoryInviteAt: null,
        score: 80,
        verified: true,
      },
    ];

    const ordered = sortTradersForCycle(pool);
    expect(ordered.slice(0, 3).map((t) => t.id)).toEqual(["D", "E", "F"]);
  });

  it("after a full cycle, returns to earliest-invited traders", () => {
    const early = new Date("2026-04-01T10:00:00Z");
    const later = new Date("2026-04-02T10:00:00Z");
    const pool = [
      {
        id: "A",
        categoryInviteCount: 1,
        lastCategoryInviteAt: early,
        score: 100,
        verified: true,
      },
      {
        id: "B",
        categoryInviteCount: 1,
        lastCategoryInviteAt: early,
        score: 100,
        verified: true,
      },
      {
        id: "C",
        categoryInviteCount: 1,
        lastCategoryInviteAt: early,
        score: 100,
        verified: true,
      },
      {
        id: "D",
        categoryInviteCount: 1,
        lastCategoryInviteAt: later,
        score: 100,
        verified: true,
      },
      {
        id: "E",
        categoryInviteCount: 1,
        lastCategoryInviteAt: later,
        score: 100,
        verified: true,
      },
      {
        id: "F",
        categoryInviteCount: 1,
        lastCategoryInviteAt: later,
        score: 100,
        verified: true,
      },
    ];

    const ordered = sortTradersForCycle(pool);
    expect(ordered.slice(0, 3).map((t) => t.id)).toEqual(["A", "B", "C"]);
  });

  it("never-invited traders beat higher-score recently invited traders", () => {
    const ordered = sortTradersForCycle([
      {
        id: "star",
        categoryInviteCount: 2,
        lastCategoryInviteAt: new Date(),
        score: 999,
        verified: true,
      },
      {
        id: "fresh",
        categoryInviteCount: 0,
        lastCategoryInviteAt: null,
        score: 10,
        verified: false,
      },
    ]);
    expect(ordered[0]?.id).toBe("fresh");
  });

  it("prioritizes traders whose previous quotes were NOT accepted over winners", () => {
    const t = new Date("2026-04-01T10:00:00Z");
    const ordered = sortTradersForCycle([
      {
        id: "winner",
        categoryInviteCount: 1,
        categoryWonCount: 1,
        lastCategoryInviteAt: t,
        score: 200,
        verified: true,
      },
      {
        id: "unsuccessful-1",
        categoryInviteCount: 1,
        categoryWonCount: 0,
        lastCategoryInviteAt: t,
        score: 100,
        verified: true,
      },
      {
        id: "unsuccessful-2",
        categoryInviteCount: 1,
        categoryWonCount: 0,
        lastCategoryInviteAt: t,
        score: 90,
        verified: true,
      },
    ]);
    expect(ordered.map((x) => x.id)).toEqual([
      "unsuccessful-1",
      "unsuccessful-2",
      "winner",
    ]);
  });
});
