import Link from "next/link";
import { getPosts } from "@/lib/posts";
import { selectFeatured } from "@/lib/projectMeta";
import { experiences, services } from "@/content/cv";
import Header from "@/components/Header";
import HomeHero from "@/components/HomeHero";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import SectionTitle from "@/components/ui/SectionTitle";
import Button from "@/components/ui/Button";

export const revalidate = 60;

const monoLink =
  "font-mono text-[13px] text-ink whitespace-nowrap hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default async function HomePage() {
  let posts: Awaited<ReturnType<typeof getPosts>> = [];

  try {
    posts = await getPosts();
  } catch (e) {
    console.error("DB error (DATABASE_URL configurée ?):", e);
  }

  const featured = selectFeatured(posts);
  // La numérotation suit les sections affichées (Réalisations est masquée sans projets).
  const parcoursIndex = featured.length > 0 ? 3 : 2;

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Header />

      <main className="flex-1">
        <HomeHero />

        <div className="px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-16 py-12 md:space-y-20 md:py-14">
            {/* Ce que je fais */}
            <section>
              <SectionTitle title="Ce que je fais" index={1} />
              <ul className="mt-8 grid gap-4 md:grid-cols-3">
                {services.map((service) => (
                  <li
                    key={service.title}
                    className="flex flex-col rounded-xl border border-ink bg-card p-6"
                  >
                    <h3 className="text-xl font-bold tracking-tight text-ink">
                      {service.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-accent">{service.tags}</p>
                    <p className="mt-4 text-ink-soft">{capitalize(service.text)}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Réalisations (masquée sans projets) */}
            {featured.length > 0 && (
              <section>
                <SectionTitle
                  title="Réalisations"
                  index={2}
                  action={
                    <Link href="/projets" className={monoLink}>
                      Tous les projets →
                    </Link>
                  }
                />
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {featured.map((post) => (
                    <ProjectCard
                      key={String(post.id)}
                      id={String(post.id)}
                      title={post.title}
                      slug={post.slug}
                      photoKey={post.photoKey}
                      tags={post.tagNames}
                      meta={{ structure: post.structure, role: post.role, date: post.date }}
                    />
                  ))}
                </div>
                {/* Sur mobile, le lien du titre devient un bouton sous la section */}
                <div className="mt-8 flex justify-center sm:hidden">
                  <Button href="/projets" variant="outline">
                    Tous les projets
                  </Button>
                </div>
              </section>
            )}

            {/* Parcours */}
            <section>
              <SectionTitle
                title="Parcours"
                index={parcoursIndex}
                action={
                  <Link href="/about" className={monoLink}>
                    Parcours complet →
                  </Link>
                }
              />
              <ol className="mt-8 divide-y divide-dashed divide-ink/20 border-y border-dashed border-ink">
                {experiences.map((exp) => (
                  <li
                    key={`${exp.period}-${exp.title}`}
                    className="grid grid-cols-[7rem_1fr] items-baseline gap-x-4 py-4"
                  >
                    <span className="font-mono text-sm text-accent">{exp.period}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-ink">{exp.title}</p>
                      {exp.org && <p className="mt-0.5 text-sm text-muted">{exp.org}</p>}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex justify-center sm:hidden">
                <Button href="/about" variant="outline">
                  Parcours complet
                </Button>
              </div>
            </section>

            {/* Appel à l'action */}
            <section
              aria-labelledby="home-cta-title"
              className="grid gap-8 rounded-xl border border-ink bg-paper p-8 md:grid-cols-[1fr_auto] md:items-end md:gap-12 md:p-12"
            >
              <div>
                <p className="font-mono text-xs text-accent">
                  Ouvert aux missions et aux postes
                </p>
                <h2
                  id="home-cta-title"
                  className="mt-3 font-display text-4xl leading-[1.05] text-ink md:text-5xl"
                >
                  Un projet, un poste à pourvoir&nbsp;?
                </h2>
                <p className="mt-4 max-w-xl text-lg text-ink-soft">
                  Un atelier à faire vivre, un prototype à concevoir, un outil à
                  développer&nbsp;: parlons-en.
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 md:items-end">
                <div className="flex flex-wrap gap-3">
                  <Button href="/contact">Me contacter</Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
