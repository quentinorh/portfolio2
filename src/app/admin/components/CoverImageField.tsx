"use client";

import { useState } from "react";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import { useFeedback } from "./AdminFeedback";
import { adminFetch } from "./useRequireSession";
import { Icon, IconButton, cx } from "./ui";

export interface CoverImage {
  id: string;
  attachmentId: string;
  blobId: string;
  key: string | null;
  filename: string | null;
}

interface CoverImageFieldProps {
  postId: string;
  cover: CoverImage | null;
  onRefresh: () => void;
  altText?: string;
}

export default function CoverImageField({ postId, cover, onRefresh, altText }: CoverImageFieldProps) {
  const { toast, confirm } = useFeedback();
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) {
      toast("Choisis une image (JPEG, PNG, WebP…)", "error");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      await adminFetch(`/api/admin/posts/${postId}/cover`, { method: "POST", body: formData });
      toast(cover ? "Couverture remplacée" : "Couverture ajoutée");
      onRefresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Envoi impossible", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!cover) return;
    const ok = await confirm({
      title: "Retirer la couverture ?",
      message: "La première photo de la galerie sera utilisée à la place.",
      confirmLabel: "Retirer",
      danger: true,
    });
    if (!ok) return;
    setRemoving(true);
    try {
      await adminFetch(`/api/admin/posts/${postId}/cover`, { method: "DELETE" });
      toast("Couverture retirée");
      onRefresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Suppression impossible", "error");
    } finally {
      setRemoving(false);
    }
  };

  const previewUrl = cover?.key ? getCloudinaryUrl(cover.key, "card") : null;

  return (
    <div className="flex flex-wrap items-start gap-4">
      {previewUrl && (
        <div className="relative w-48 shrink-0">
          <div className="aspect-[4/3] overflow-hidden rounded-lg border border-ink bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt={altText || cover?.filename || "Couverture"} className="h-full w-full object-cover" />
          </div>
          <IconButton
            label="Retirer la couverture"
            tone="danger"
            onClick={handleRemove}
            disabled={removing}
            className="absolute top-1.5 right-1.5 border-ink/20 bg-white"
          >
            <Icon.close />
          </IconButton>
        </div>
      )}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          upload(e.dataTransfer.files?.[0]);
        }}
        className={cx(
          "flex aspect-[4/3] w-48 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-3 text-center transition-colors",
          "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
          dragOver ? "border-accent bg-paper" : "border-ink/30 hover:border-ink hover:bg-paper",
        )}
      >
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          className="sr-only"
          onChange={(e) => {
            upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <span className="text-muted"><Icon.image /></span>
        <span className="font-mono text-xs text-ink-soft">
          {uploading ? "Envoi…" : cover ? "Remplacer" : "Ajouter une couverture"}
        </span>
        {!uploading && <span className="text-[11px] text-muted">ou glisser une image ici</span>}
      </label>
    </div>
  );
}
