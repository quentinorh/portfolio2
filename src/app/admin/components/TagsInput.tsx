"use client";

import { useEffect, useState } from "react";
import { useFeedback } from "./AdminFeedback";
import { adminFetch } from "./useRequireSession";
import { cx, inputClass } from "./ui";

interface TagsInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
}

/** Sélection des tags d'un projet, avec création d'un nouveau tag sur place. */
export default function TagsInput({ value, onChange }: TagsInputProps) {
  const { toast } = useFeedback();
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    adminFetch<{ name: string }[]>("/api/admin/tags")
      .then((data) => setAvailableTags(data.map((t) => t.name).filter(Boolean)))
      .catch(() => {});
  }, []);

  const isChecked = (tag: string) => value.some((v) => v.toLowerCase() === tag.toLowerCase());

  const toggle = (tag: string) =>
    onChange(isChecked(tag) ? value.filter((v) => v.toLowerCase() !== tag.toLowerCase()) : [...value, tag]);

  const createTag = async () => {
    const name = newTag.trim();
    if (!name) return;
    const existing = availableTags.find((t) => t.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!isChecked(existing)) onChange([...value, existing]);
      setNewTag("");
      return;
    }
    setCreating(true);
    try {
      await adminFetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setAvailableTags((tags) => [...tags, name]);
      onChange([...value, name]);
      setNewTag("");
      toast(`Tag « ${name} » créé`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Création du tag impossible", "error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      {availableTags.length === 0 ? (
        <p className="text-sm text-muted">Aucun tag pour l’instant.</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {availableTags.map((tag) => {
            const checked = isChecked(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={checked}
                onClick={() => toggle(tag)}
                className={cx(
                  "rounded-full border px-2.5 py-1 font-mono text-xs transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  checked ? "border-ink bg-ink text-white" : "border-ink/30 bg-white text-ink hover:border-ink",
                )}
              >
                {checked ? "✓ " : ""}
                {tag}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="new-tag">Nouveau tag</label>
        <input
          id="new-tag"
          type="text"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              createTag();
            }
          }}
          placeholder="Nouveau tag…"
          className={cx(inputClass, "py-1.5 text-sm")}
        />
        <button
          type="button"
          onClick={createTag}
          disabled={creating || !newTag.trim()}
          className="shrink-0 rounded-full border border-ink px-3 font-mono text-xs text-ink hover:bg-paper disabled:opacity-40"
        >
          {creating ? "…" : "Ajouter"}
        </button>
      </div>
    </div>
  );
}
