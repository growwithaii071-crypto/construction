import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { resolvePostLoginRedirect } from "@/lib/post-login-redirect";

/** Post-Google OAuth landing — send each role to the right portal. */
export default async function AuthContinuePage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?error=SessionRequired");
  }

  const sp = await searchParams;
  redirect(
    resolvePostLoginRedirect(session.user.role, sp.callbackUrl ?? null)
  );
}
