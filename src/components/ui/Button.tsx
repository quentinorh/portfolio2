import type { ReactNode } from "react";
import Link from "next/link";

type ButtonProps = {
  href: string;
  variant?: "solid" | "outline";
  children: ReactNode;
  download?: boolean;
};

const variants = {
  solid: "border-ink bg-ink text-white hover:border-accent hover:bg-accent",
  outline: "border-ink bg-transparent text-ink hover:border-accent hover:text-accent",
} as const;

export default function Button({
  href,
  variant = "solid",
  children,
  download = false,
}: ButtonProps) {
  const className = `inline-flex items-center rounded-full border px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${variants[variant]}`;

  if (download) {
    return (
      <a href={href} download className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
