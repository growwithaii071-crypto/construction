"use server";

import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";
import { UserRole } from "@/generated/prisma";
import { ukPostcodeSchema } from "@/lib/uk-postcode";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const Schema = z.object({
  postcode: ukPostcodeSchema,
});

export async function saveTraderPostcodeAction(formData: unknown) {
  const session = await requireAuth([UserRole.CONTRACTOR]);

  const parsed = Schema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false as const,
      message: parsed.error.issues[0]?.message ?? "Enter a valid UK postcode.",
    };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { postcode: parsed.data.postcode },
    });
    revalidatePath("/construction");
    revalidatePath("/construction/profile");
    revalidatePath("/construction/services");
    return { success: true as const, message: "Postcode saved." };
  } catch (err) {
    console.error("[SAVE_TRADER_POSTCODE]", err);
    return { success: false as const, message: "Could not save postcode." };
  }
}
