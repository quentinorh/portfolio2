import { useId, type ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  /** Ligne mono rouge sous le titre (rôles, compteur…). */
  subtitle?: ReactNode;
  /** Contenu libre sous le titre (accroche, boutons…). */
  children?: ReactNode;
  /** Colonne de droite à partir de md (portrait), au-dessus du texte sur mobile. */
  aside?: ReactNode;
  /** Bandeau un peu moins haut (page Projets). */
  compact?: boolean;
};

/**
 * Bandeau beige en tête de page, façon en-tête du CV.
 * Rendu en <section aria-labelledby> (et non <header>) : le seul landmark
 * « banner » de la page reste le Header du site, et le h1 est dans <main>.
 */
export default function PageHeader({
  title,
  subtitle,
  children,
  aside,
  compact = false,
}: PageHeaderProps) {
  const titleId = useId();

  const text = (
    <div className="min-w-0">
      <h1 id={titleId} className="font-display text-5xl leading-[0.95] text-ink md:text-7xl">
        {title}
      </h1>
      {subtitle !== undefined && (
        <p className="mt-4 font-mono text-base text-accent md:text-lg">{subtitle}</p>
      )}
      {children}
    </div>
  );

  return (
    <section
      aria-labelledby={titleId}
      className={`border-b border-ink bg-paper px-6 pt-28 md:pt-36 lg:px-8 ${
        compact ? "pb-10 md:pb-12" : "pb-12 md:pb-16"
      }`}
    >
      {aside ? (
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_auto] md:items-center md:gap-16">
          <div className="p-3 md:order-last">{aside}</div>
          {text}
        </div>
      ) : (
        <div className="mx-auto max-w-7xl">{text}</div>
      )}
    </section>
  );
}
