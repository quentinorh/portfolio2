import { getPosts, getAllTags } from "@/lib/posts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProjectsSection from "@/components/ProjectsSection";
import Pill from "@/components/ui/Pill";

// Revalider la page toutes les 60 secondes pour refléter les changements de la DB
export const revalidate = 60;

export const metadata = {
  title: "Projets - Quentin Orhant",
  description: "Découvrez les projets de Quentin Orhant, maker et développeur freelance.",
};

export default async function ProjetsPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;

  let posts: Awaited<ReturnType<typeof getPosts>> = [];
  let allTags: string[] = [];

  try {
    [posts, allTags] = await Promise.all([getPosts(), getAllTags()]);
  } catch (e) {
    console.error("DB error (DATABASE_URL configurée ?):", e);
  }

  const clientPosts = posts.map((p) => ({
    id: String(p.id),
    title: p.title,
    slug: p.slug,
    photoKey: p.photoKey,
    tagNames: p.tagNames,
    structure: p.structure,
    role: p.role,
    date: p.date ? p.date.toISOString() : null,
  }));

  return (
    <div className="min-h-screen bg-page">
      <Header />

      <header className="border-b border-ink bg-paper px-6 pt-28 pb-10 md:pt-36 md:pb-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-5xl leading-[0.95] text-ink md:text-7xl">
            Projets
          </h1>
          <p className="mt-4 font-mono text-base text-accent md:text-lg">
            {posts.length} projet{posts.length > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <main className="px-6 lg:px-8">
        <div className="mx-auto max-w-7xl py-16 md:py-20">
          {posts.length === 0 ? (
            <div className="rounded-xl border border-ink bg-card px-6 py-16 text-center">
              <p className="text-ink">Aucun projet pour l&apos;instant.</p>
              <p className="mt-2 font-mono text-sm text-muted">
                Configure <code className="text-ink">DATABASE_URL</code> pour afficher les projets.
              </p>
              <div className="mt-6">
                <Pill href="/projets">Voir tous les projets</Pill>
              </div>
            </div>
          ) : (
            <ProjectsSection posts={clientPosts} tags={allTags} initialTag={tag} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
