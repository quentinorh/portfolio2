"use client";

import { useState, useCallback } from "react";
import ProjectCard from "./ProjectCard";
import Pill from "./ui/Pill";
import SectionTitle from "./ui/SectionTitle";

type Post = {
  id: string;
  title: string | null;
  slug: string | null;
  photoKey: string | null;
  tagNames: string[];
  structure: string | null;
  role: string | null;
  date: string | null;
};

type ProjectsSectionProps = {
  posts: Post[];
  tags: string[];
  initialTag?: string;
};

export default function ProjectsSection({ posts, tags, initialTag }: ProjectsSectionProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(initialTag || null);

  const handleAllClick = useCallback(() => setSelectedTag(null), []);
  const handleTagClick = useCallback((tag: string) => setSelectedTag(tag), []);

  const displayedPosts = selectedTag
    ? posts.filter((p) => p.tagNames.includes(selectedTag))
    : posts;

  const sectionTitle = selectedTag ?? "Tous les projets";

  return (
    <>
      <SectionTitle
        title={sectionTitle}
        action={
          <span className="font-mono text-[13px] whitespace-nowrap text-muted">
            {displayedPosts.length} projet{displayedPosts.length > 1 ? "s" : ""}
          </span>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Pill onClick={handleAllClick} variant={selectedTag ? "default" : "ink"}>
          Tous
        </Pill>
        {tags.map((tag) => (
          <Pill
            key={tag}
            onClick={() => handleTagClick(tag)}
            variant={selectedTag === tag ? "accent" : "default"}
          >
            {tag}
          </Pill>
        ))}
      </div>

      <div className="mt-8">
        {displayedPosts.length === 0 ? (
          <div className="rounded-xl border border-ink bg-card px-6 py-16 text-center">
            <p className="mb-6 text-ink">
              Aucun projet trouvé{selectedTag ? ` avec le tag "${selectedTag}"` : ""}
            </p>
            <Pill onClick={handleAllClick}>Voir tous les projets</Pill>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayedPosts.map((post) => (
              <ProjectCard
                key={post.id}
                id={post.id}
                title={post.title}
                slug={post.slug}
                photoKey={post.photoKey}
                tags={post.tagNames}
                meta={{ structure: post.structure, role: post.role, date: post.date }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
