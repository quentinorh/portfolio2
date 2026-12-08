import Link from "next/link";
import Image from "next/image";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import ProjectMeta from "./ui/ProjectMeta";
import type { ProjectMetaInput } from "@/lib/projectMeta";

type ProjectCardProps = {
  id: string;
  title: string | null;
  slug: string | null;
  photoKey: string | null;
  tags: string[];
  meta?: ProjectMetaInput;
};

export default function ProjectCard({
  id,
  title,
  slug,
  photoKey,
  meta,
}: ProjectCardProps) {
  const href = `/posts/${slug || id}`;
  const imageUrl = getCloudinaryUrl(photoKey, "card");

  return (
    <Link
      href={href}
      className="group relative flex flex-col rounded-xl border border-ink bg-card p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-paper">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title || "Projet"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg className="w-12 h-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-2 pt-4 pb-2">
        <h3 className="font-sans text-lg font-bold text-ink transition-colors group-hover:text-accent">
          {title || "Sans titre"}
        </h3>
        {meta && <ProjectMeta meta={meta} className="mt-1" />}
      </div>
    </Link>
  );
}
