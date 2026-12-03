import { describe, expect, it } from "vitest";
import { TraderFeeType, type PricingConfig } from "@/generated/prisma";
import { DEFAULT_SUCCESS_FEE_TIERS } from "@/lib/pricing";
import { calcCommission } from "@/lib/trader-billing";

function cfg(partial: Partial<PricingConfig> = {}): PricingConfig {
  return {
    id: "test",
    key: "default",
    traderFeeType: TraderFeeType.LEAD_BY_SIZE,
    traderFeeRate: 0.1,
    traderFeeCap: null,
    protectionFeeEnabled: true,
    protectionFeeRate: 0.03,
    protectionFeeDefault: "OPT_IN",
    unprotectedReleaseAt: "JOB_START",
    quoteValidDays: 14,
    invitationExpiryHours: 48,
    autoConfirmDays: 5,
    matchingInviteCount: 3,
    maxReassignments: 6,
    leadCurrency: "GBP",
    smallBudgetMax: 1000,
    mediumBudgetMax: 10000,
    smallLeadMin: 8,
    smallLeadMax: 12,
    smallLeadDefault: 10,
    mediumLeadMin: 12,
    mediumLeadMax: 25,
    mediumLeadDefault: 25,
    largeLeadMin: 25,
    largeLeadMax: 100,
    largeLeadDefault: 100,
    successFeeTiers: DEFAULT_SUCCESS_FEE_TIERS,
    commissionRate: 0.08,
    commissionMin: 0,
    commissionMax: null,
    creditPackPrice: 25,
    creditPackSize: 5,
    subscriptionPrice: 49,
    subscriptionDays: 30,
    categoryOverrides: null,
    termsVersion: "v1.0",
    updatedById: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  } as PricingConfig;
}

describe("calcCommission", () => {
  it("uses success-fee table for £1,200 (not 8% = £96)", () => {
    expect(calcCommission(1200, cfg())).toBe(25);
  });

  it("uses success-fee table for £10,000 (not 8% = £800)", () => {
    expect(calcCommission(10000, cfg())).toBe(50);
  });

  it("never exceeds £250 on large jobs via success-fee table", () => {
    expect(calcCommission(100000, cfg())).toBe(250);
  });

  it("ignores legacy PERCENTAGE mode and still uses job-value bands", () => {
    expect(
      calcCommission(
        1200,
        cfg({ traderFeeType: TraderFeeType.PERCENTAGE, commissionRate: 0.08 })
      )
    ).toBe(25);
  });
});
