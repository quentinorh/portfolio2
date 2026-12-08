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
    <div className="flex items-baseline gap-4">
      <Tag className="font-display text-2xl text-ink sm:text-3xl">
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
      {action}
    </div>
  );
}
