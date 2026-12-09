"use client";

import { profile } from "@/content/cv";
import Button from "@/components/ui/Button";
import Portrait from "@/components/Portrait";
import ScrambleText from "@/components/ScrambleText";

const contactLink =
  "hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function HomeHero() {
  const phoneHref = `tel:${profile.phone.replace(/\s/g, "")}`;

  return (
    <section
      aria-labelledby="home-hero-title"
      className="border-b border-ink bg-paper px-6 pt-22 pb-5.5 md:pt-24 lg:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_auto] md:items-center md:gap-16">
        {/* Portrait ordinateur : colonne de droite à partir de md */}
        <div className="hidden p-3 md:order-last md:block">
          <Portrait size={200} priority />
        </div>

        <div className="min-w-0">
          {/* Sur mobile, le portrait se place à droite du nom, comme sur le CV */}
          <div className="flex items-center justify-between gap-4">
            <h1
              id="home-hero-title"
              className="font-display text-5xl leading-[0.95] text-ink md:text-7xl"
            >
              {profile.name}
            </h1>
            <div className="shrink-0 p-2.5 md:hidden">
              <Portrait size={96} priority />
            </div>
          </div>
          <p className="mt-4 font-mono text-base text-accent md:text-lg">
            <ScrambleText text={profile.roles.join(" · ")} />
          </p>
          <p className="mt-6 max-w-2xl text-lg text-ink">{profile.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">Me contacter</Button>
            <Button href="/projets" variant="outline">
              Voir les projets
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm text-ink-soft">
            <li>
              <a href={phoneHref} className={contactLink}>
                {profile.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} className={contactLink}>
                {profile.email}
              </a>
            </li>
            <li>{profile.location}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
