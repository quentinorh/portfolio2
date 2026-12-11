"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import Link from "next/link";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import { formatProjectMeta } from "@/lib/projectMeta";
import { moveWithinSubset } from "@/lib/reorder";
import { useFeedback } from "./components/AdminFeedback";
import { adminFetch, useRequireSession } from "./components/useRequireSession";
import {
  Badge,
  ButtonLink,
  EmptyState,
  Icon,
  IconButton,
  LoadingState,
  PageHeading,
  cx,
  inputClass,
} from "./components/ui";

interface Post {
  id: string;
  title: string | null;
  slug: string | null;
  draft: boolean;
  featured: boolean;
  date: string | null;
  structure: string | null;
  role: string | null;
  tags: string[];
  photoKey: string | null;
  photoCount: number;
}

type Filter = "all" | "published" | "drafts" | "featured";

const FILTERS: { id: Filter; label: string; test: (p: Post) => boolean }[] = [
  { id: "all", label: "Tous", test: () => true },
  { id: "published", label: "En ligne", test: (p) => !p.draft },
  { id: "drafts", label: "Brouillons", test: (p) => p.draft },
  { id: "featured", label: "Mis en avant", test: (p) => p.featured },
];

/** Nombre de réalisations affichées sur l'accueil (voir selectFeatured). */
const HOME_FEATURED_MAX = 4;

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export default function AdminPostsPage() {
  const status = useRequireSession();
  const { toast, confirm } = useFeedback();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      setPosts(await adminFetch<Post[]>("/api/admin/posts"));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Erreur de chargement", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (status === "authenticated") fetchPosts();
  }, [status, fetchPosts]);

  const visiblePosts = useMemo(() => {
    const test = FILTERS.find((f) => f.id === filter)!.test;
    const q = normalize(query.trim());
    return posts.filter(
      (p) =>
        test(p) &&
        (!q ||
          normalize([p.title, p.slug, p.structure, p.role, ...p.tags].filter(Boolean).join(" ")).includes(q)),
    );
  }, [posts, filter, query]);

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, posts.filter(f.test).length])) as Record<Filter, number>,
    [posts],
  );

  const featuredOnline = posts.filter((p) => p.featured && !p.draft);
  // La recherche masque des projets de façon arbitraire : on ne réordonne pas pendant une recherche.
  const canReorder = query.trim() === "";

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || result.destination.index === result.source.index) return;
    const previous = posts;
    const next = moveWithinSubset(
      posts,
      visiblePosts.map((p) => p.id),
      result.source.index,
      result.destination.index,
    );
    setPosts(next);
    try {
      await adminFetch("/api/admin/posts/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: next.map((p) => p.id) }),
      });
      toast("Ordre enregistré");
    } catch (e) {
      setPosts(previous);
      toast(e instanceof Error ? e.message : "Impossible d’enregistrer l’ordre", "error");
    }
  };

  /** Met à jour un champ booléen d'un projet directement depuis la liste. */
  const patchPost = async (post: Post, changes: Partial<Pick<Post, "draft" | "featured">>, message: string) => {
    setBusyId(post.id);
    setPosts((list) => list.map((p) => (p.id === post.id ? { ...p, ...changes } : p)));
    try {
      await adminFetch(`/api/admin/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      toast(message);
    } catch (e) {
      setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));
      toast(e instanceof Error ? e.message : "Modification impossible", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: Post) => {
    const ok = await confirm({
      title: `Supprimer « ${post.title || "Sans titre"} » ?`,
      message: "Le projet et ses informations seront supprimés définitivement. Cette action est irréversible.",
      confirmLabel: "Supprimer",
      danger: true,
    });
    if (!ok) return;
    try {
      await adminFetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
      setPosts((list) => list.filter((p) => p.id !== post.id));
      toast("Projet supprimé");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Suppression impossible", "error");
    }
  };

  if (status !== "authenticated" || loading) return <LoadingState />;

  return (
    <>
      <PageHeading
        title="Projets"
        subtitle={`${counts.published} en ligne · ${counts.drafts} brouillon${counts.drafts > 1 ? "s" : ""}`}
        actions={
          <ButtonLink href="/admin/posts/new">
            <Icon.plus /> Nouveau projet
          </ButtonLink>
        }
      />

      {/* Rappel : ce qui apparaît sur l'accueil */}
      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-dashed border-ink/40 bg-paper px-4 py-3 text-sm text-ink-soft">
        <span className="text-accent"><Icon.star filled /></span>
        <span>
          <strong className="text-ink">Accueil :</strong>{" "}
          {featuredOnline.length === 0
            ? `aucun projet mis en avant, les ${HOME_FEATURED_MAX} premiers de la liste sont affichés.`
            : `${Math.min(featuredOnline.length, HOME_FEATURED_MAX)} réalisation${featuredOnline.length > 1 ? "s" : ""} affichée${featuredOnline.length > 1 ? "s" : ""}`}
          {featuredOnline.length > HOME_FEATURED_MAX &&
            ` sur ${featuredOnline.length} mises en avant (seules les ${HOME_FEATURED_MAX} premières de la liste apparaissent).`}
        </span>
      </div>

      {/* Recherche et filtres */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Filtrer les projets" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                filter === f.id ? "border-ink bg-ink text-white" : "border-ink/40 bg-white text-ink hover:border-ink",
              )}
            >
              {f.label}
              <span className={filter === f.id ? "text-white/60" : "text-muted"}>{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Rechercher un projet</span>
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <Icon.search />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Titre, structure, tag…"
            className={cx(inputClass, "pl-9 text-sm")}
          />
        </label>
      </div>

      <p className="mb-3 font-mono text-[11px] text-muted">
        {canReorder
          ? "Glisser la poignée pour réordonner (ou Espace puis flèches au clavier). L’ordre est celui du site."
          : "Effacer la recherche pour réordonner."}
      </p>

      {visiblePosts.length === 0 ? (
        <EmptyState title={posts.length === 0 ? "Aucun projet pour l’instant" : "Aucun projet ne correspond"}>
          {posts.length === 0 ? (
            <Link href="/admin/posts/new" className="underline underline-offset-4 hover:text-accent">
              Créer le premier projet
            </Link>
          ) : (
            "Essaie un autre filtre ou une autre recherche."
          )}
        </EmptyState>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="posts" isDropDisabled={!canReorder}>
            {(provided) => (
              <ul ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
                {visiblePosts.map((post, index) => (
                  <Draggable key={post.id} draggableId={post.id} index={index} isDragDisabled={!canReorder}>
                    {(drag, snapshot) => (
                      <li
                        ref={drag.innerRef}
                        {...drag.draggableProps}
                        className={cx(
                          "group flex items-center gap-3 rounded-xl border bg-white p-2.5 pr-3 transition-shadow sm:gap-4",
                          snapshot.isDragging ? "border-ink shadow-[4px_4px_0_0_rgba(31,30,27,1)]" : "border-ink/25 hover:border-ink",
                          post.draft && "bg-card",
                        )}
                      >
                        <span
                          {...drag.dragHandleProps}
                          aria-label={`Déplacer ${post.title || "ce projet"}`}
                          className={cx(
                            "shrink-0 rounded p-1 text-muted",
                            canReorder ? "cursor-grab hover:text-ink active:cursor-grabbing" : "cursor-not-allowed opacity-30",
                          )}
                        >
                          <Icon.grip />
                        </span>

                        <Thumbnail post={post} />

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/admin/posts/${post.id}`}
                            className="block truncate font-semibold text-ink underline-offset-4 hover:text-accent hover:underline"
                          >
                            {post.title || "Sans titre"}
                          </Link>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                            {[formatProjectMeta({ structure: post.structure, role: post.role, date: post.date }), `/${post.slug || post.id}`]
                              .filter(Boolean)
                              .join("  ·  ")}
                          </p>
                          {post.tags.length > 0 && (
                            <div className="mt-1.5 hidden flex-wrap gap-1 sm:flex">
                              {post.tags.map((tag) => (
                                <Badge key={tag}>{tag}</Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                          <button
                            type="button"
                            disabled={busyId === post.id}
                            onClick={() =>
                              patchPost(post, { draft: !post.draft }, post.draft ? "Projet mis en ligne" : "Projet repassé en brouillon")
                            }
                            title={post.draft ? "Mettre en ligne" : "Repasser en brouillon"}
                            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
                          >
                            {post.draft ? <Badge tone="draft">Brouillon</Badge> : <Badge tone="live">En ligne</Badge>}
                          </button>
                          <IconButton
                            label={post.featured ? "Retirer de l’accueil" : "Mettre en avant sur l’accueil"}
                            aria-pressed={post.featured}
                            disabled={busyId === post.id}
                            onClick={() =>
                              patchPost(post, { featured: !post.featured }, post.featured ? "Retiré de l’accueil" : "Mis en avant sur l’accueil")
                            }
                            className={post.featured ? "text-accent hover:text-accent" : ""}
                          >
                            <Icon.star filled={post.featured} />
                          </IconButton>
                          {!post.draft && (
                            <a
                              href={`/posts/${post.slug || post.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Voir « ${post.title || "Sans titre"} » sur le site`}
                              title="Voir sur le site"
                              className="hidden h-8 w-8 items-center justify-center rounded-full text-muted hover:text-ink sm:inline-flex"
                            >
                              <Icon.external />
                            </a>
                          )}
                          <IconButton label={`Supprimer « ${post.title || "Sans titre"} »`} tone="danger" onClick={() => handleDelete(post)}>
                            <Icon.trash />
                          </IconButton>
                        </div>
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </>
  );
}

function Thumbnail({ post }: { post: Post }) {
  const url = getCloudinaryUrl(post.photoKey, "thumbnail");
  return (
    <Link
      href={`/admin/posts/${post.id}`}
      tabIndex={-1}
      aria-hidden="true"
      className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-md border border-ink/20 bg-paper"
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-muted">
          <Icon.image />
        </span>
      )}
      {post.photoCount > 0 && (
        <span className="absolute right-0.5 bottom-0.5 rounded bg-ink/80 px-1 font-mono text-[9px] leading-3 text-white">
          {post.photoCount}
        </span>
      )}
    </Link>
  );
}
