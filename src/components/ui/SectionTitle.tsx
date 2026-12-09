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
    // Sous sm, l'action n'est pas affichée dans la ligne du titre : la page propose
    // alors un bouton équivalent sous la section.
    <div className="flex items-baseline gap-x-4">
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
      {action && <div className="hidden sm:block">{action}</div>}
    </div>
  );
}
