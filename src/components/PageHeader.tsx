import { useId, type ReactNode } from "react";

type PageHeaderProps = {
  title: ReactNode;
  /** Ligne mono rouge sous le titre (rôles, compteur…). */
  subtitle?: ReactNode;
  /** Contenu libre sous le titre (accroche, boutons…). */
  children?: ReactNode;
  /** Colonne de droite à partir de md (portrait). */
  aside?: ReactNode;
  /** Version mobile de l'aside, placée à droite du titre (comme sur l'accueil). */
  asideMobile?: ReactNode;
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
  asideMobile,
  compact = false,
}: PageHeaderProps) {
  const titleId = useId();

  const text = (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <h1
          id={titleId}
          className={`font-display leading-[0.95] text-ink md:text-7xl ${
            asideMobile ? "text-4xl sm:text-5xl" : "text-5xl"
          }`}
        >
          {title}
        </h1>
        {asideMobile && <div className="shrink-0 p-2.5 md:hidden">{asideMobile}</div>}
      </div>
      {subtitle !== undefined && (
        <p className="mt-4 font-mono text-base text-accent md:text-lg">{subtitle}</p>
      )}
      {children}
    </div>
  );

  return (
    <section
      aria-labelledby={titleId}
      className={`border-b border-ink bg-paper px-6 pt-22 md:pt-24 lg:px-8 ${
        compact ? "pb-8 md:pb-10" : "pb-10 md:pb-12"
      }`}
    >
      {aside ? (
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_auto] md:items-center md:gap-16">
          <div className={`p-3 md:order-last ${asideMobile ? "hidden md:block" : ""}`}>{aside}</div>
          {text}
        </div>
      ) : (
        <div className="mx-auto max-w-7xl">{text}</div>
      )}
    </section>
  );
}
