import type { Metadata } from "next";
import { auth } from "@/auth";
import { Navbar } from "@/components/landing/navbar";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata: Metadata = {
  title: "Contractor Portal — HomeCreww",
  description: "Sign in or register your construction company on HomeCreww",
};

export default async function ConstructionPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F6FA]">
      <Navbar isLoggedIn={isLoggedIn} />
      <main className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#fdba7420_0%,transparent_45%),radial-gradient(ellipse_at_bottom_left,#93c5fd25_0%,transparent_50%)]" />
        <div className="relative z-10 w-full max-w-lg">
          <div className="rounded-3xl border border-white bg-white p-6 shadow-xl shadow-slate-200/70 sm:p-8">
            {children}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
