import { getPosts, getAllTags } from "@/lib/posts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import ProjectsSection from "@/components/ProjectsSection";
import Pill from "@/components/ui/Pill";

// Revalider la page toutes les 60 secondes pour refléter les changements de la DB
export const revalidate = 60;

export const metadata = {
  title: "Projets · Quentin Orhant",
  description:
    "Projets de Quentin Orhant, fabmanager, maker et développeur : prototypage, fabrication, développement web et médiation.",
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
    <div className="flex min-h-screen flex-col bg-page">
      <Header />

      <main className="flex-1">
        <PageHeader
          title="Projets"
          subtitle={
            posts.length > 0
              ? `${posts.length} projet${posts.length > 1 ? "s" : ""}`
              : undefined
          }
          compact
        />

        <div className="px-6 lg:px-8">
          <div className="mx-auto max-w-7xl py-12 md:py-14">
            {posts.length === 0 ? (
              <div className="rounded-xl border border-ink bg-card px-6 py-16 text-center">
                <p className="text-ink">Les projets arrivent bientôt.</p>
                <div className="mt-6">
                  <Pill href="/contact">Me contacter</Pill>
                </div>
              </div>
            ) : (
              <ProjectsSection posts={clientPosts} tags={allTags} initialTag={tag} />
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
