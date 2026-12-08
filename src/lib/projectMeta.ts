export type ProjectMetaInput = {
  structure?: string | null;
  role?: string | null;
  date?: Date | string | null;
};

function toYear(date: Date | string | null | undefined): string | null {
  if (!date) return null;
  const parsed = date instanceof Date ? date : new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : String(parsed.getUTCFullYear());
}

export function formatProjectMeta(input: ProjectMetaInput): string | null {
  const parts = [input.structure, toYear(input.date), input.role]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part.length > 0);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function selectFeatured<T extends { featured: boolean }>(posts: T[], max = 4): T[] {
  const featured = posts.filter((post) => post.featured);
  const source = featured.length > 0 ? featured : posts;
  return source.slice(0, max);
}
