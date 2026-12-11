"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import { formatProjectMeta } from "@/lib/projectMeta";
import CoverImageField, { type CoverImage } from "./CoverImageField";
import PhotosManager, { type Photo } from "./PhotosManager";
import TagsInput from "./TagsInput";
import { Button, Field, Icon, Panel, Switch, cx, inputClass, monoInputClass } from "./ui";

export interface EditablePost {
  id?: string;
  title: string | null;
  description: string | null;
  source: string | null;
  script: string | null;
  date: string | null;
  draft: boolean;
  featured: boolean;
  slug: string | null;
  alt_text: string | null;
  structure: string | null;
  role: string | null;
  photos?: Photo[];
  cover?: CoverImage | null;
  tags?: string[];
}

export type PostFormData = {
  title: string;
  slug: string;
  description: string;
  source: string;
  script: string;
  date: string;
  structure: string;
  role: string;
  alt_text: string;
  draft: boolean;
  featured: boolean;
  tags: string[];
};

interface PostEditorProps {
  post?: EditablePost;
  /** Enregistre ; doit lever une erreur en cas d'échec. */
  onSave: (data: PostFormData) => Promise<void>;
  onPhotosRefresh?: () => void;
  onDelete?: () => void;
}

function toFormData(post?: EditablePost): PostFormData {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    description: post?.description ?? "",
    source: post?.source ?? "",
    script: post?.script ?? "",
    date: post?.date ? post.date.split("T")[0] : "",
    structure: post?.structure ?? "",
    role: post?.role ?? "",
    alt_text: post?.alt_text ?? "",
    draft: post?.draft ?? true,
    featured: post?.featured ?? false,
    tags: post?.tags ?? [],
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Éditeur de projet : contenu à gauche, publication / tags / aperçu à droite.
 * Enregistrement au clic ou avec Ctrl/Cmd + S, alerte en quittant avec des modifications.
 */
export default function PostEditor({ post, onSave, onPhotosRefresh, onDelete }: PostEditorProps) {
  const isNew = !post?.id;
  const [form, setForm] = useState<PostFormData>(() => toFormData(post));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toFormData(post)));
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  // À la création, le slug suit le titre tant qu'on ne l'a pas modifié à la main.
  const [slugTouched, setSlugTouched] = useState(!isNew || Boolean(post?.slug));

  const dirty = JSON.stringify(form) !== baseline;

  const set = <K extends keyof PostFormData>(key: K, value: PostFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setTitle = (title: string) =>
    setForm((prev) => ({ ...prev, title, ...(slugTouched ? {} : { slug: slugify(title) }) }));

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(form);
      setBaseline(JSON.stringify(form));
      setSavedAt(new Date());
    } catch {
      // l'appelant affiche l'erreur
    } finally {
      setSaving(false);
    }
  };

  // Ctrl/Cmd + S
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Alerte avant de quitter la page avec des modifications non enregistrées
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const meta = formatProjectMeta({ structure: form.structure, role: form.role, date: form.date || null });
  const previewKey = post?.cover?.key ?? post?.photos?.[0]?.key ?? null;
  const previewUrl = useMemo(() => getCloudinaryUrl(previewKey, "card"), [previewKey]);
  const publicUrl = `/posts/${form.slug || post?.id || ""}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]"
    >
      {/* Colonne principale */}
      <div className="min-w-0 space-y-6">
        <Panel title="Contenu">
          <div className="space-y-5">
            <Field label="Titre" htmlFor="title">
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Remora – Balise pour tortues"
                className={cx(inputClass, "font-display text-2xl")}
                autoFocus={isNew}
              />
            </Field>

            <Field
              label="Adresse de la page"
              htmlFor="slug"
              hint={isNew && !slugTouched ? "Générée à partir du titre." : undefined}
              aside={
                <button
                  type="button"
                  onClick={() => {
                    set("slug", slugify(form.title));
                    setSlugTouched(true);
                  }}
                  className="font-mono text-[11px] text-ink-soft underline-offset-4 hover:text-accent hover:underline"
                >
                  Générer depuis le titre
                </button>
              }
            >
              <div className="flex items-stretch overflow-hidden rounded-lg border border-ink/25 focus-within:border-ink focus-within:ring-2 focus-within:ring-accent/20">
                <span className="flex items-center border-r border-ink/15 bg-paper px-3 font-mono text-xs text-muted">
                  /posts/
                </span>
                <input
                  id="slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    set("slug", e.target.value);
                    setSlugTouched(true);
                  }}
                  placeholder="mon-projet"
                  className="min-w-0 flex-1 bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none"
                />
              </div>
            </Field>

            <Field
              label="Description"
              htmlFor="description"
              hint="Les retours à la ligne sont conservés. Liens et mise en forme HTML simples acceptés."
              aside={<span className="font-mono text-[11px] text-muted">{form.description.length} car.</span>}
            >
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={12}
                placeholder="Contexte, ce qui a été conçu, pour qui, avec qui…"
                className={cx(inputClass, "resize-y leading-relaxed")}
              />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Fiche projet"
          description="Affichée sous le titre et sur les cartes : Structure · année · Rôle."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Structure (pour qui)" htmlFor="structure">
              <input
                id="structure"
                type="text"
                value={form.structure}
                onChange={(e) => set("structure", e.target.value)}
                placeholder="Fondation Octopus"
                className={inputClass}
              />
            </Field>
            <Field label="Rôle" htmlFor="role">
              <input
                id="role"
                type="text"
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
                placeholder="Conception et fabrication"
                className={inputClass}
              />
            </Field>
            <Field label="Date" htmlFor="date">
              <input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end">
              <p className="w-full rounded-lg border border-dashed border-ink/25 bg-card px-3 py-2 font-mono text-xs text-accent">
                {meta || <span className="text-muted">Aperçu de la fiche</span>}
              </p>
            </div>
          </div>
        </Panel>

        <Panel title="Images">
          {isNew ? (
            <p className="rounded-lg border border-dashed border-ink/30 bg-card px-4 py-6 text-center text-sm text-muted">
              Crée d’abord le projet : la couverture et les photos s’ajoutent juste après.
            </p>
          ) : (
            <div className="space-y-8">
              <Field
                label="Couverture"
                hint="Utilisée pour les cartes. Sans couverture, la première photo de la galerie est affichée."
              >
                <CoverImageField
                  postId={post!.id!}
                  cover={post?.cover ?? null}
                  onRefresh={onPhotosRefresh ?? (() => {})}
                  altText={form.alt_text || undefined}
                />
              </Field>
              <Field label={`Galerie · ${post?.photos?.length ?? 0} photo${(post?.photos?.length ?? 0) > 1 ? "s" : ""}`}>
                <PhotosManager
                  postId={post!.id!}
                  photos={post?.photos ?? []}
                  onRefresh={onPhotosRefresh ?? (() => {})}
                  altText={form.alt_text || undefined}
                />
              </Field>
            </div>
          )}
          <Field
            label="Texte alternatif des images"
            htmlFor="alt_text"
            hint="Décrit les images pour les lecteurs d’écran et le référencement."
            className="mt-8"
          >
            <input
              id="alt_text"
              type="text"
              value={form.alt_text}
              onChange={(e) => set("alt_text", e.target.value)}
              placeholder="Balise fixée sur la carapace d’une tortue caouanne"
              className={inputClass}
            />
          </Field>
        </Panel>

        <details className="group rounded-xl border border-ink/40 bg-white open:border-ink">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-display text-lg text-ink">
            Avancé
            <span className="font-mono text-xs text-muted group-open:hidden">Sources, script</span>
            <span className="hidden font-mono text-xs text-muted group-open:inline">Masquer</span>
          </summary>
          <div className="space-y-5 border-t border-dashed border-ink/25 p-5">
            <Field
              label="Sources"
              htmlFor="source"
              hint="Liens affichés en bas de la page projet : un par ligne, ou séparés par des virgules."
            >
              <textarea
                id="source"
                value={form.source}
                onChange={(e) => set("source", e.target.value)}
                rows={3}
                placeholder="https://…"
                className={cx(monoInputClass, "resize-y")}
              />
            </Field>
            <Field label="Script (JavaScript / HTML)" htmlFor="script">
              <textarea
                id="script"
                value={form.script}
                onChange={(e) => set("script", e.target.value)}
                rows={4}
                placeholder="<script>…</script>"
                className={cx(monoInputClass, "resize-y")}
              />
            </Field>
          </div>
        </details>
      </div>

      {/* Colonne latérale */}
      <aside className="space-y-6 lg:sticky lg:top-10">
        <Panel title="Publication">
          <div className="space-y-4">
            <Switch
              checked={!form.draft}
              onChange={(online) => set("draft", !online)}
              label={form.draft ? "Brouillon" : "En ligne"}
              description={form.draft ? "Invisible sur le site." : "Visible sur le site."}
            />
            <Switch
              checked={form.featured}
              onChange={(value) => set("featured", value)}
              label="Mis en avant"
              description="Apparaît dans « Réalisations » sur l’accueil."
            />
          </div>

          <div className="mt-6 space-y-2">
            <Button type="submit" disabled={saving || (!dirty && !isNew)} className="w-full">
              {saving ? "Enregistrement…" : isNew ? "Créer le projet" : "Enregistrer"}
              <kbd className="font-mono text-[10px] font-normal opacity-60">Ctrl/⌘ S</kbd>
            </Button>
            <p aria-live="polite" className="text-center font-mono text-[11px] text-muted">
              {dirty ? (
                <span className="text-accent">● Modifications non enregistrées</span>
              ) : savedAt ? (
                `Enregistré à ${savedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
              ) : isNew ? (
                "Nouveau projet"
              ) : (
                "À jour"
              )}
            </p>
          </div>

          {!isNew && !form.draft && !dirty && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 font-mono text-xs text-ink underline-offset-4 hover:text-accent hover:underline"
            >
              Voir sur le site <Icon.external />
            </a>
          )}
        </Panel>

        <Panel title="Tags">
          <TagsInput value={form.tags} onChange={(tags) => set("tags", tags)} />
        </Panel>

        <Panel title="Aperçu de la carte">
          <div className="rounded-xl border border-ink bg-card p-2.5">
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-paper">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted">
                  <Icon.image />
                </div>
              )}
            </div>
            <div className="px-1.5 pt-3 pb-1.5">
              <p className="font-bold text-ink">{form.title || "Sans titre"}</p>
              {meta && <p className="mt-1 font-mono text-xs text-accent">{meta}</p>}
            </div>
          </div>
        </Panel>

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-accent/60 px-4 py-2 font-mono text-xs text-accent hover:border-accent hover:bg-accent hover:text-white"
          >
            <Icon.trash /> Supprimer le projet
          </button>
        )}
      </aside>
    </form>
  );
}
