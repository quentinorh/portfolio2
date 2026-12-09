"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/projets", label: "Projets" },
  { href: "/about", label: "Parcours" },
  { href: "/contact", label: "Contact" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function Header() {
  const pathname = usePathname();
  // Menu mobile : on mémorise la page où il a été ouvert, il se referme dès qu'on change de page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;

  const linkClass = (isActive: boolean) =>
    `font-mono underline-offset-4 ${focusRing} ${
      isActive ? "text-accent underline decoration-dashed" : "text-ink hover:text-accent"
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-ink bg-paper/90 px-6 backdrop-blur-md lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Quentin Orhant, accueil"
            className={`font-display text-xl text-ink whitespace-nowrap hover:text-accent ${focusRing}`}
          >
            Quentin Orhant
          </Link>

          {/* Navigation en ligne à partir de sm */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-5 sm:flex">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-[13px] ${linkClass(isActive)}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Bouton du menu mobile */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            onClick={() => setOpenOn(menuOpen ? null : pathname)}
            className={`rounded-full border border-ink px-3 py-1 font-mono text-[13px] text-ink sm:hidden ${focusRing}`}
          >
            {menuOpen ? "Fermer" : "Menu"}
          </button>
        </div>
      </div>

      {/* Menu mobile déroulé sous l'en-tête */}
      {menuOpen && (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale"
          className="-mx-6 border-t border-dashed border-ink bg-paper px-6 sm:hidden"
        >
          <ul className="divide-y divide-dashed divide-ink/30">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setOpenOn(null)}
                    className={`block py-4 text-base ${linkClass(isActive)}`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
