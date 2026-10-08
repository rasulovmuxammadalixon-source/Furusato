"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, Star, UtensilsCrossed, Images, LogOut, ExternalLink } from "lucide-react";
import { getToken, logout } from "@/lib/adminApi";

const navItems = [
  { href: "/admin/reservations", label: "Reservations", icon: CalendarCheck },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
];

export default function AdminShell({ children }) {
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Presence check only; an expired/invalid token is caught by the first API call (401 -> login).
    const ok = Boolean(getToken());
    setAuthed(ok);
    setChecked(true);
    if (!ok) router.replace("/admin/login");
  }, [router]);

  const handleLogout = () => {
    logout();
    router.replace("/admin/login");
  };

  // IMPORTANT: this component always renders the exact same tree shape —
  // aside + main + {children} — on every render. It used to return an
  // entirely different (childless) subtree while checking auth, then
  // swap to this one once confirmed. Next.js's App Router holds its own
  // reference to the {children} segment it hands to a client layout, and
  // a layout that sometimes doesn't render that segment at all (rather
  // than always rendering it, just visually hidden) breaks that
  // reference — it surfaced as a NotFoundError on insertBefore. Gating
  // visibility with an overlay instead of conditional mounting avoids it.
  const blocked = !checked || !authed;

  return (
    <div className="min-h-screen bg-ink flex flex-col md:flex-row relative">
      <aside className="md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-charcoal">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <Image
            src="/logo/furusato-logo.png"
            alt="FURUSATO"
            width={714}
            height={615}
            className="h-8 w-auto object-contain"
          />
          <span className="text-xs tracking-[0.14em] text-stone">ADMIN</span>
        </div>

        <nav className="p-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {navItems.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm tracking-[0.02em] whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "bg-white/5 text-accent"
                    : "text-stone hover:text-bone hover:bg-white/[0.03]"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-white/10 flex md:flex-col gap-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-4 py-3 text-sm text-stone hover:text-bone transition-colors duration-200"
          >
            <ExternalLink size={16} />
            View site
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-sm text-stone hover:text-accent transition-colors duration-200"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-6 md:p-10">{children}</main>

      {blocked && (
        <div className="absolute inset-0 bg-ink z-50" aria-hidden="true" />
      )}
    </div>
  );
}
