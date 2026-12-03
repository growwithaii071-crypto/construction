import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function isClientCurrent(client: PrismaClient) {
  // After schema changes, Turbopack can keep an old global PrismaClient.
  return (
    typeof (client as { emailTemplate?: unknown }).emailTemplate !== "undefined" &&
    typeof (client as { staffRole?: unknown }).staffRole !== "undefined" &&
    typeof (client as { loginOtp?: unknown }).loginOtp !== "undefined"
  );
}

function getPrismaClient() {
  const existing = globalForPrisma.prisma;
  if (existing && isClientCurrent(existing)) {
    return existing;
  }

  if (existing) {
    void existing.$disconnect().catch(() => {});
  }

  const client = createPrismaClient();
  // Cache on globalThis in ALL environments — critical on Vercel serverless
  // so warm instances reuse the Mongo connection instead of reconnecting every request.
  globalForPrisma.prisma = client;
  return client;
}

/** Always resolve through a current client (avoids stale HMR singleton in dev). */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, _receiver) {
    const client = getPrismaClient();
    const value = (client as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});

export default prisma;
