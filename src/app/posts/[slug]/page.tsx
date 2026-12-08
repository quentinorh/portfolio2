import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/sanitize";
import { getCloudinaryUrl, getCloudinaryUrlRaw } from "@/lib/cloudinary";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Pill from "@/components/ui/Pill";
import ProjectMeta from "@/components/ui/ProjectMeta";
import SectionTitle from "@/components/ui/SectionTitle";

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const isNumeric = /^\d+$/.test(slug);
  const post = await prisma.post.findFirst({
    where: isNumeric
      ? { id: BigInt(slug), draft: false }
      : { slug, draft: false },
  });

  if (!post) notFound();

  const [attachments, coverAttachment, taggings] = await Promise.all([
    prisma.activeStorageAttachment.findMany({
      where: {
        record_type: "Post",
        record_id: post.id,
        name: "photos",
      },
      include: { blob: true },
      orderBy: { id: "asc" },
    }),
    prisma.activeStorageAttachment.findFirst({
      where: {
        record_type: "Post",
        record_id: post.id,
        name: "cover",
      },
      include: { blob: true },
      orderBy: { id: "desc" },
    }),
    prisma.tagging.findMany({
      where: {
        taggable_type: "Post",
        taggable_id: post.id,
      },
      include: { tag: true },
    }),
  ]);

  const photoKeys = attachments.map((a) => a.blob?.key).filter(Boolean) as string[];
  const coverKey = coverAttachment?.blob?.key ?? null;
  const heroKey = coverKey ?? photoKeys[0] ?? null;
  const heroUrl = heroKey ? getCloudinaryUrl(heroKey, "hero") : null;
  const tagNames = taggings.map((t) => t.tag?.name).filter(Boolean) as string[];

  // Extraire les URLs du champ source (séparées par espaces ou retours à la ligne)
  const sourceUrls =
    post.source
      ?.split(/\s+/)
      .map((s) => s.trim())
      .filter((s) => s.startsWith("http://") || s.startsWith("https://")) ?? [];

  return (
    <div className="min-h-screen bg-page">
      <Header />

      {/* Main Content - Two Column Layout */}
      <main className="pt-28 pb-16 px-6 md:pt-32 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Bannière hero — mobile / tablette uniquement (< lg) */}
          {heroUrl && (
            <div className="lg:hidden -mx-6 mb-10 sm:mb-12">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-card">
                <Image
                  src={heroUrl}
                  alt={post.alt_text || post.title || "Illustration du projet"}
                  fill
                  className="object-cover object-center"
                  sizes="100vw"
                  priority
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left Column - Gallery */}
            <div className="order-2 lg:order-1 pt-0 lg:pt-8">
              {photoKeys.length > 0 && (
                <div className="space-y-4 lg:sticky lg:top-24">
                  {photoKeys.map((key, i) => {
                    const imageUrl = getCloudinaryUrlRaw(key);
                    if (!imageUrl) return null;

                    return (
                      <div
                        key={key}
                        className="group relative overflow-hidden rounded-xl border border-ink bg-card"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={post.alt_text || `${post.title} - ${i + 1}`}
                          className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          loading={i === 0 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column - Content */}
            <div className="order-1 lg:order-2">
              <div className="lg:sticky lg:top-24">
                {/* Title & Tags */}
                <div className="mb-8">
                  <Link
                    href="/projets"
                    className="mb-6 inline-block font-mono text-sm text-ink underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    ← Tous les projets
                  </Link>
                  <h1 className="font-display text-4xl leading-[1.05] text-ink sm:text-5xl lg:text-6xl">
                    {post.title || "Sans titre"}
                  </h1>
                  <ProjectMeta
                    meta={{ structure: post.structure, role: post.role, date: post.date }}
                    className="mt-3 !text-sm"
                  />
                  {tagNames.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {tagNames.map((tag) => (
                        <Pill key={tag} href={`/projets?tag=${encodeURIComponent(tag)}`}>
                          {tag}
                        </Pill>
                      ))}
                    </div>
                  )}
                </div>

                {/* Description */}
                {post.description && (
                  <div className="mb-8">
                    <div
                      className="prose max-w-none whitespace-pre-line"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.description) }}
                    />
                  </div>
                )}

                {/* Sources */}
                {sourceUrls.length > 0 && (
                  <div className="mb-0 lg:mb-8">
                    <div className="pt-8">
                      <SectionTitle title="Sources" />
                    </div>
                    <ul className="mt-4 space-y-2">
                      {sourceUrls.map((url) => (
                        <li key={url}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-sm break-all text-ink underline underline-offset-4 hover:text-accent"
                          >
                            {url}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>


      <Footer />
    </div>
  );
}
