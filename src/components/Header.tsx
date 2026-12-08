"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/projets", label: "Projets" },
  { href: "/about", label: "Parcours" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-ink bg-paper/90 px-6 backdrop-blur-md lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            aria-label="Quentin Orhant, accueil"
            className="flex items-center gap-3 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Image
              src="/logoQ.png"
              alt=""
              width={36}
              height={36}
              className="object-contain"
            />
            <span className="hidden font-sans text-sm font-bold tracking-tight text-ink sm:block">
              Quentin Orhant
            </span>
          </Link>

          <nav aria-label="Navigation principale" className="flex items-center gap-5">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`font-mono text-[13px] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? "text-accent underline decoration-dashed"
                      : "text-ink hover:text-accent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
