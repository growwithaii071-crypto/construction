import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import prisma from "@/lib/prisma";
import { LoginSchema } from "@/schemas/auth";
import {
  generateRefreshToken,
  getRefreshToken,
  revokeAllUserRefreshTokens,
  ACCESS_TOKEN_EXPIRES_MS,
  REFRESH_TOKEN_EXPIRES_MS,
} from "@/lib/tokens";
import { authConfig } from "./auth.config";
import type { JWT } from "next-auth/jwt";
import { UserRole } from "@/generated/prisma";
import { cookies } from "next/headers";
import { OAUTH_INTENT_COOKIE } from "@/lib/oauth-intent";
import { clearOAuthIntent, getOAuthIntent } from "@/lib/oauth-intent-server";
import { verifyLoginOtp } from "@/lib/login-otp";
import { sendWelcomeEmail } from "@/lib/email";

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const stored = await getRefreshToken(token.refreshToken);

    if (!stored || stored.revoked || stored.expires < new Date()) {
      await revokeAllUserRefreshTokens(token.userId).catch(() => null);
      return { ...token, error: "RefreshTokenExpired" };
    }

    const newRefreshToken = await generateRefreshToken(token.userId);

    return {
      ...token,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_EXPIRES_MS,
      refreshToken: newRefreshToken,
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshTokenError" };
  }
}

const googleConfigured =
  Boolean(
    (process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)?.trim()
  ) && Boolean(process.env.GOOGLE_CLIENT_SECRET?.trim());

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: {
    strategy: "jwt",
    maxAge: REFRESH_TOKEN_EXPIRES_MS / 1000,
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const parsed = LoginSchema.safeParse(credentials);
          if (!parsed.success) return null;

          const { email, password } = parsed.data;

          const user = await prisma.user.findUnique({ where: { email } });
          if (!user || !user.password) return null;
          if (!user.isActive) return null;

          const passwordMatch = await compare(password, user.password);
          if (!passwordMatch) return null;

          // Customer & contractor must verify email after register
          if (!user.emailVerified) return null;

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            emailVerified: user.emailVerified,
            image: user.avatar,
          };
        } catch (err) {
          console.error("[AUTH] authorize error:", err);
          return null;
        }
      },
    }),
    Credentials({
      id: "otp",
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        try {
          const email = String(credentials?.email ?? "")
            .trim()
            .toLowerCase();
          const otp = String(credentials?.otp ?? "").trim();
          if (!email || !/^\d{6}$/.test(otp)) return null;

          const verified = await verifyLoginOtp(email, otp);
          if (!verified.ok) return null;

          let user = await prisma.user.findUnique({
            where: { email: verified.email },
          });
          if (!user || !user.isActive) return null;

          // OTP proves inbox access — mark verified if still pending
          if (!user.emailVerified) {
            user = await prisma.user.update({
              where: { id: user.id },
              data: { emailVerified: new Date() },
            });
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            emailVerified: user.emailVerified,
            image: user.avatar,
          };
        } catch (err) {
          console.error("[AUTH] OTP authorize error:", err);
          return null;
        }
      },
    }),
    ...(googleConfigured
      ? [
          Google({
            clientId:
              process.env.GOOGLE_CLIENT_ID?.trim() ||
              process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!.trim(),
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;

      const email = user.email?.trim().toLowerCase();
      if (!email) return false;

      try {
        const intent = await getOAuthIntent();
        const rawOAuthIntent = (await cookies()).get(OAUTH_INTENT_COOKIE)?.value;
        const wantsTrader =
          intent === "trader" || rawOAuthIntent === "contractor";
        let dbUser = await prisma.user.findUnique({ where: { email } });

        if (dbUser) {
          // Signup pages: this Gmail is already used — must sign in on /login
          if (intent === "client" || intent === "trader") {
            return "/login?error=EmailAlreadyRegistered";
          }

          if (!dbUser.isActive) return false;
          if (!dbUser.emailVerified) {
            dbUser = await prisma.user.update({
              where: { id: dbUser.id },
              data: { emailVerified: new Date() },
            });
          }
        } else {
          // New Google user — role from signup intent; /login defaults to customer
          const role = wantsTrader ? UserRole.CONTRACTOR : UserRole.CLIENT;
          const displayName = user.name?.trim() || email.split("@")[0] || "User";

          dbUser = await prisma.user.create({
            data: {
              email,
              name:
                role === UserRole.CONTRACTOR
                  ? `${displayName} — ${displayName}`
                  : displayName,
              avatar:
                role === UserRole.CONTRACTOR
                  ? JSON.stringify({
                      companyName: displayName,
                      specialization: [],
                      licenseNumber: "",
                      picture: user.image ?? null,
                    })
                  : user.image ?? null,
              emailVerified: new Date(),
              role,
              password: null,
              isActive: true,
              quoteCredits: role === UserRole.CONTRACTOR ? 3 : 0,
              postcode: null,
            },
          });

          void sendWelcomeEmail(displayName, email).catch(() => {});
        }

        user.id = dbUser.id;
        user.role = dbUser.role;
        user.isActive = dbUser.isActive;
        user.emailVerified = dbUser.emailVerified;
        user.image = dbUser.avatar?.startsWith("{")
          ? user.image
          : dbUser.avatar ?? user.image;

        await clearOAuthIntent();
        return true;
      } catch (err) {
        console.error("[AUTH] Google signIn error:", err);
        return false;
      }
    },

    async redirect({ url, baseUrl }) {
      // Keep relative / same-origin redirects safe
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        const u = new URL(url);
        if (u.origin === baseUrl) return url;
      } catch {
        /* fall through */
      }
      return baseUrl;
    },

    async jwt({ token, user, account }) {
      if (user) {
        let userId = user.id;
        let role = (user as { role?: UserRole }).role;
        let name = user.name ?? "";
        let email = user.email ?? "";
        let picture = user.image ?? null;
        let emailVerified =
          (user as { emailVerified?: Date | null }).emailVerified ?? null;

        // OAuth: always re-read DB so role/id are authoritative
        if (account?.provider === "google" && email) {
          const dbUser = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
          });
          if (dbUser) {
            userId = dbUser.id;
            role = dbUser.role;
            name = dbUser.name;
            email = dbUser.email;
            picture = dbUser.avatar?.startsWith("{")
              ? picture
              : dbUser.avatar ?? picture;
            emailVerified = dbUser.emailVerified;
          }
        }

        if (!role) {
          return { ...token, error: "RefreshTokenError" };
        }

        const refreshToken = await generateRefreshToken(userId);
        return {
          ...token,
          userId,
          role,
          name,
          email,
          picture,
          emailVerified,
          accessTokenExpires: Date.now() + ACCESS_TOKEN_EXPIRES_MS,
          refreshToken,
        };
      }

      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      return refreshAccessToken(token);
    },

    async session({
      session,
      token,
    }: {
      session: import("next-auth").Session;
      token: import("next-auth/jwt").JWT;
    }) {
      session.user = {
        ...session.user,
        id: token.userId,
        role: token.role,
        name: token.name,
        email: token.email,
        avatar: token.picture,
        emailVerified: token.emailVerified,
      };
      if (token.error) {
        session.error = token.error;
      }
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.userId) {
        await revokeAllUserRefreshTokens(message.token.userId).catch(() => null);
      }
    },
  },
});
