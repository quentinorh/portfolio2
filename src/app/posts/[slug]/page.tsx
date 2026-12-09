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

  // Extraire les URLs du champ source (séparées par espaces, retours à la ligne ou virgules)
  const sourceUrls = [
    ...new Set(
      post.source
        ?.split(/[\s,]+/)
        .map((s) => s.trim())
        .filter((s) => s.startsWith("http://") || s.startsWith("https://")) ?? [],
    ),
  ];
  const displayUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  // Sur mobile, l'image principale s'affiche sous le titre : on ne la répète pas dans la galerie.
  const mobileGalleryCount = photoKeys.filter((key) => key !== heroKey).length;


  const sources =
    sourceUrls.length > 0 ? (
      <div className="lg:mb-8 lg:pt-8">
        <SectionTitle title="Sources" />
        <ul className="mt-4 space-y-2">
          {sourceUrls.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-sm break-all text-ink underline underline-offset-4 hover:text-accent"
              >
                {displayUrl(url)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Header />

      {/* Main Content - Two Column Layout */}
      <main className="flex-1 pt-24 pb-16 px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left Column - Gallery */}
            <div className="order-2 lg:order-1">
              {photoKeys.length > 0 && (
                <div className="space-y-4 lg:sticky lg:top-24">
                  {mobileGalleryCount > 0 && (
                    <div className="lg:hidden">
                      <SectionTitle title="Photos" />
                    </div>
                  )}
                  {photoKeys.map((key, i) => {
                    const imageUrl = getCloudinaryUrlRaw(key);
                    if (!imageUrl) return null;

                    return (
                      <div
                        key={key}
                        className={`group relative overflow-hidden rounded-xl border border-ink bg-card ${
                          key === heroKey ? "hidden lg:block" : ""
                        }`}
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

                {/* Image principale — mobile / tablette uniquement (< lg) */}
                {heroUrl && (
                  <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-xl border border-ink bg-card lg:hidden">
                    <Image
                      src={heroUrl}
                      alt={post.alt_text || post.title || "Illustration du projet"}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  </div>
                )}

                {/* Description */}
                {post.description && (
                  <div className="mb-8">
                    <div
                      className="prose max-w-none whitespace-pre-line"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.description) }}
                    />
                  </div>
                )}

                {/* Sources : dans la colonne de texte à partir de lg */}
                {sources && <div className="hidden lg:block">{sources}</div>}
              </div>
            </div>
          </div>

          {/* Sources : après les photos sur mobile / tablette */}
          {sources && <div className="mt-12 lg:hidden">{sources}</div>}
        </div>
      </main>


      <Footer />
    </div>
  );
}
