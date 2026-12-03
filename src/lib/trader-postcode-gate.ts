import prisma from "@/lib/prisma";
import { UserRole } from "@/generated/prisma";

/**
 * Google traders (no password) must save a UK postcode before using the portal.
 * Manual email signup already requires postcode at register.
 */
export async function traderNeedsPostcode(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, password: true, postcode: true },
  });
  if (!user || user.role !== UserRole.CONTRACTOR) return false;
  if (user.password) return false; // manual register already collected postcode
  return !user.postcode?.trim();
}

export async function assertTraderPostcodeComplete(userId: string) {
  if (await traderNeedsPostcode(userId)) {
    throw new Error(
      "Add your UK postcode in your profile before using the trader dashboard."
    );
  }
}
