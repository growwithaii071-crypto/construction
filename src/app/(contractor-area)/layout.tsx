import { redirect } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { getRoleHome } from "@/lib/role-home";
import { ContractorSidebar } from "@/components/contractor/contractor-sidebar";
import { ContractorTopbar } from "@/components/contractor/contractor-topbar";
import { TraderPostcodeForm } from "@/components/contractor/trader-postcode-form";

export default async function ContractorAreaLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) redirect("/login?error=SessionRequired");
  if (session.user.role !== "CONTRACTOR") redirect(getRoleHome(session.user.role));

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id! },
    select: { postcode: true, name: true, email: true },
  });

  const user = {
    name: dbUser?.name ?? session.user.name,
    email: dbUser?.email ?? session.user.email,
  };

  const needsPostcode = !dbUser?.postcode?.trim();

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-gray-50">
      <aside className="hidden h-full min-h-0 w-64 shrink-0 overflow-hidden lg:flex">
        <ContractorSidebar user={user} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ContractorTopbar user={user} />
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {needsPostcode ? <TraderPostcodeForm /> : children}
        </main>
      </div>
    </div>
  );
}
