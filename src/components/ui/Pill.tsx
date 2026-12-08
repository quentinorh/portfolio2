import type { ReactNode } from "react";
import Link from "next/link";

type PillProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "ink" | "accent";
  active?: boolean;
  /** Bouton bascule : expose aria-pressed, indépendamment du rendu visuel (variant). */
  pressed?: boolean;
};

const variants = {
  default: "border-ink bg-transparent text-ink",
  ink: "border-ink bg-ink text-white",
  accent: "border-accent bg-accent text-white",
} as const;

export default function Pill({
  children,
  href,
  onClick,
  variant = "default",
  active = false,
  pressed,
}: PillProps) {
  const interactive = href !== undefined || onClick !== undefined;
  const tone = active ? variants.ink : variants[variant];
  const className = `inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone} ${
    interactive && !active && variant === "default" ? "hover:border-accent hover:text-accent" : ""
  }`;

  if (href !== undefined) {
    return (
      <Link href={href} className={className} aria-current={active ? "true" : undefined}>
        {children}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={pressed} className={className}>
        {children}
      </button>
    );
  }
  return <span className={className}>{children}</span>;
}
