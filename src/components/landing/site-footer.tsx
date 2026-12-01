import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="bg-[#071A30] px-4 pb-8 pt-14 text-white sm:px-6" id="contact">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 inline-flex rounded-lg bg-white px-2 py-1.5">
              <BrandLogo size="md" />
            </div>
            <p className="mb-5 text-sm leading-relaxed text-white/85">
              The UK platform connecting customers with trusted construction professionals.
            </p>
            <div className="space-y-2 text-sm text-white/90">
              {[
                { icon: Mail, text: "support@homecreww.com", href: "mailto:support@homecreww.com" },
                { icon: Phone, text: "+44 20 7946 0958", href: "tel:+442079460958" },
                { icon: MapPin, text: "United Kingdom", href: "#" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.text}
                    href={item.href}
                    className="flex items-center gap-2 transition-colors hover:text-orange-400"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                    {item.text}
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-bold text-white">Customers</h4>
            <ul className="space-y-3">
              {[
                { label: "Find Traders", href: "/services" },
                { label: "Browse Services", href: "/trades" },
                { label: "Sign In", href: "/login" },
                { label: "Create Account", href: "/customer/register" },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm font-medium text-white/85 transition-colors hover:text-orange-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-bold text-white">Contractors</h4>
            <ul className="space-y-3">
              {[
                { label: "Find Work", href: "/construction/register" },
                { label: "Sign In", href: "/login" },
                { label: "Register Company", href: "/construction/register" },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm font-medium text-white/85 transition-colors hover:text-orange-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-sm font-bold text-white">Company</h4>
            <ul className="space-y-3">
              {[
                { label: "About Us", href: "/#about" },
                { label: "Contact", href: "#contact" },
                { label: "Home", href: "/" },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm font-medium text-white/85 transition-colors hover:text-orange-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-8 text-xs text-white/70 sm:flex-row">
          <p>© {new Date().getFullYear()} HomeCreww. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
