import type { ReactNode } from "react";

type SectionTitleProps = {
  title: string;
  index?: number;
  as?: "h2" | "h3";
  action?: ReactNode;
};

export default function SectionTitle({
  title,
  index,
  as: Tag = "h2",
  action,
}: SectionTitleProps) {
  return (
    // flex-wrap : sous sm, l'action passe sur sa propre ligne (évite le débordement à 375px) ;
    // le filet garde sa largeur minimale à côté du titre.
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <Tag className="min-w-0 font-display text-2xl break-words text-ink sm:text-3xl">
        {title}
        {index !== undefined && (
          <span className="ml-3 font-mono text-sm font-normal text-accent">
            / {String(index).padStart(2, "0")}
          </span>
        )}
      </Tag>
      <span
        aria-hidden="true"
        className="min-w-8 flex-1 self-center border-t border-dashed border-accent"
      />
      {action && <div className="w-full sm:w-auto">{action}</div>}
    </div>
  );
}
