import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { getRoleHome } from "@/lib/role-home";
import { ContractorSidebar } from "@/components/contractor/contractor-sidebar";
import { ContractorTopbar } from "@/components/contractor/contractor-topbar";
import { TraderPostcodeForm } from "@/components/contractor/trader-postcode-form";
import { traderNeedsPostcode } from "@/lib/trader-postcode-gate";

export default async function ContractorAreaLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) redirect("/login?error=SessionRequired");
  if (session.user.role !== "CONTRACTOR") redirect(getRoleHome(session.user.role));

  const [dbUser, needsPostcode] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id! },
      select: { name: true, email: true },
    }),
    // Only Google traders (no password) are blocked until postcode is set
    traderNeedsPostcode(session.user.id!),
  ]);

  const user = {
    name: dbUser?.name ?? session.user.name,
    email: dbUser?.email ?? session.user.email,
  };

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-gray-50">
      <aside className="hidden h-full min-h-0 w-64 shrink-0 overflow-hidden lg:flex">
        <ContractorSidebar user={user} locked={needsPostcode} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ContractorTopbar user={user} locked={needsPostcode} />
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {needsPostcode ? <TraderPostcodeForm /> : children}
        </main>
      </div>
    </div>
  );
}
