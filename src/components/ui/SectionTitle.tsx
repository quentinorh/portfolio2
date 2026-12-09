import type { ReactNode } from "react";

type SectionTitleProps = {
  title: string;
  index?: number;
  as?: "h2" | "h3";
  action?: ReactNode;
};

/**
 * Titre de section façon CV : « Titre / 01 » suivi d'un filet pointillé rouge.
 *
 * - Le numéro et le filet forment un groupe aligné sur la ligne de base du titre ;
 *   dans ce groupe, le filet est centré verticalement sur le numéro.
 * - Le numéro ne passe jamais à la ligne : c'est le filet qui rétrécit (jusqu'à disparaître)
 *   quand la colonne est étroite.
 * - Sous sm, l'action n'est pas affichée : la page propose un bouton équivalent sous la section.
 */
export default function SectionTitle({
  title,
  index,
  as: Tag = "h2",
  action,
}: SectionTitleProps) {
  return (
    <div className="flex items-baseline gap-x-3">
      <Tag className="min-w-0 font-display text-2xl break-words text-ink sm:text-3xl">{title}</Tag>
      <div
        aria-hidden="true"
        className={`flex min-w-0 flex-1 items-center ${index !== undefined ? "gap-x-3" : ""}`}
      >
        {/* Sans numéro, un espace insécable de largeur nulle garde le filet à la même hauteur */}
        <span className="shrink-0 font-mono text-sm text-accent">
          {index !== undefined ? `/ ${String(index).padStart(2, "0")}` : "​"}
        </span>
        <span className="min-w-0 flex-1 border-t border-dashed border-accent" />
      </div>
      {action && <div className="hidden shrink-0 sm:block">{action}</div>}
    </div>
  );
}
