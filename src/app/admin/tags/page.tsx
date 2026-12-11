"use client";

import { useCallback, useEffect, useState } from "react";
import { useFeedback } from "../components/AdminFeedback";
import { adminFetch, useRequireSession } from "../components/useRequireSession";
import { Button, EmptyState, Icon, IconButton, LoadingState, PageHeading, Panel, cx, inputClass } from "../components/ui";

interface Tag {
  id: string;
  name: string;
  /** Nombre de projets publiés qui portent ce tag. */
  count: number;
}

export default function AdminTagsPage() {
  const status = useRequireSession();
  const { toast, confirm } = useFeedback();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTag, setNewTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTags = useCallback(async () => {
    try {
      setTags(await adminFetch<Tag[]>("/api/admin/tags"));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Chargement des tags impossible", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (status === "authenticated") fetchTags();
  }, [status, fetchTags]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newTag.trim();
    if (!name) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setNewTag("");
      toast(`Tag « ${name} » créé`);
      fetchTags();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Création impossible", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tag: Tag) => {
    const ok = await confirm({
      title: `Supprimer le tag « ${tag.name} » ?`,
      message:
        tag.count > 0
          ? `Il est utilisé par ${tag.count} projet${tag.count > 1 ? "s" : ""} publié${tag.count > 1 ? "s" : ""} et sera retiré de tous les projets. Le filtre correspondant disparaîtra de la page Projets.`
          : "Il n’est utilisé par aucun projet publié.",
      confirmLabel: "Supprimer",
      danger: true,
    });
    if (!ok) return;
    setDeletingId(tag.id);
    try {
      await adminFetch(`/api/admin/tags/${tag.id}`, { method: "DELETE" });
      toast(`Tag « ${tag.name} » supprimé`);
      fetchTags();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Suppression impossible", "error");
    } finally {
      setDeletingId(null);
    }
  };

  if (status !== "authenticated" || loading) return <LoadingState />;

  const unused = tags.filter((t) => t.count === 0).length;

  return (
    <>
      <PageHeading
        title="Tags"
        subtitle={`${tags.length} tag${tags.length > 1 ? "s" : ""}${unused ? ` · ${unused} sans projet publié` : ""}`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Panel title="Nouveau tag" description="Il apparaîtra comme filtre sur la page Projets dès qu’un projet publié le porte.">
          <form onSubmit={handleCreate} className="space-y-3">
            <label htmlFor="new-tag-name" className="sr-only">Nom du tag</label>
            <input
              id="new-tag-name"
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Électronique"
              className={inputClass}
            />
            <Button type="submit" disabled={saving || !newTag.trim()} className="w-full">
              <Icon.plus /> {saving ? "Ajout…" : "Ajouter"}
            </Button>
          </form>
        </Panel>

        {tags.length === 0 ? (
          <EmptyState title="Aucun tag pour l’instant" />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {tags.map((tag) => (
              <li
                key={tag.id}
                className={cx(
                  "flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3",
                  tag.count === 0 ? "border-dashed border-ink/30" : "border-ink/25",
                  deletingId === tag.id && "opacity-40",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{tag.name}</p>
                  <p className="font-mono text-[11px] text-muted">
                    {tag.count === 0
                      ? "Aucun projet publié"
                      : `${tag.count} projet${tag.count > 1 ? "s" : ""} publié${tag.count > 1 ? "s" : ""}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {tag.count > 0 && (
                    <a
                      href={`/projets?tag=${encodeURIComponent(tag.name)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Voir les projets « ${tag.name} » sur le site`}
                      title="Voir sur le site"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:text-ink"
                    >
                      <Icon.external />
                    </a>
                  )}
                  <IconButton
                    label={`Supprimer le tag « ${tag.name} »`}
                    tone="danger"
                    disabled={deletingId === tag.id}
                    onClick={() => handleDelete(tag)}
                  >
                    <Icon.trash />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
