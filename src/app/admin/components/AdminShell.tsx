"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cx, Icon } from "./ui";

const navItems = [
  { href: "/admin", label: "Projets", match: (p: string) => p === "/admin" || p.startsWith("/admin/posts") },
  { href: "/admin/notes", label: "Notes & export", match: (p: string) => p.startsWith("/admin/notes") },
  { href: "/admin/tags", label: "Tags", match: (p: string) => p.startsWith("/admin/tags") },
  { href: "/admin/og-generator", label: "Image de partage", match: (p: string) => p.startsWith("/admin/og-generator") },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Coque de l'administration : barre latérale beige à partir de lg,
 * barre supérieure avec menu déroulant en dessous.
 */
export default function AdminShell({ email, children }: { email?: string | null; children: ReactNode }) {
  const pathname = usePathname();
  // Le menu mobile se referme de lui-même quand on change de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;

  const nav = (
    <nav aria-label="Administration" className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setOpenOn(null)}
            className={cx(
              "flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-[13px] transition-colors",
              focusRing,
              active ? "bg-ink text-white" : "text-ink hover:bg-white/70",
            )}
          >
            <span
              aria-hidden="true"
              className={cx("h-1.5 w-1.5 rounded-full", active ? "bg-accent" : "bg-ink/25")}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="space-y-3 border-t border-dashed border-ink/30 pt-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className={cx("flex items-center gap-2 px-3 font-mono text-[13px] text-ink hover:text-accent", focusRing)}
      >
        Voir le site <Icon.external />
      </a>
      {email && <p className="truncate px-3 font-mono text-[11px] text-muted" title={email}>{email}</p>}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: `${window.location.origin}/admin/login` })}
        className={cx("px-3 font-mono text-[13px] text-ink-soft underline-offset-4 hover:text-accent hover:underline", focusRing)}
      >
        Se déconnecter
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-page lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Barre latérale (ordinateur) */}
      <aside className="sticky top-0 hidden h-screen flex-col justify-between border-r border-ink bg-paper p-5 lg:flex">
        <div className="space-y-8">
          <Link href="/admin" className={cx("block", focusRing)}>
            <span className="block font-display text-xl leading-tight text-ink">Quentin Orhant</span>
            <span className="mt-1 block font-mono text-xs text-accent">Administration</span>
          </Link>
          {nav}
        </div>
        {footer}
      </aside>

      {/* Barre supérieure (mobile / tablette) */}
      <header className="sticky top-0 z-40 border-b border-ink bg-paper lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/admin" className={cx("flex items-baseline gap-2", focusRing)}>
            <span className="font-display text-lg text-ink">Quentin Orhant</span>
            <span className="font-mono text-[11px] text-accent">admin</span>
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="admin-menu"
            onClick={() => setOpenOn(menuOpen ? null : pathname)}
            className={cx("rounded-full border border-ink px-3 py-1 font-mono text-[13px] text-ink", focusRing)}
          >
            {menuOpen ? "Fermer" : "Menu"}
          </button>
        </div>
        {menuOpen && (
          <div id="admin-menu" className="space-y-4 border-t border-dashed border-ink/30 px-4 py-4">
            {nav}
            {footer}
          </div>
        )}
      </header>

      <main className="min-w-0 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
