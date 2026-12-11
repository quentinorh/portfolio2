"use client";

import { useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import { useFeedback } from "./AdminFeedback";
import { adminFetch } from "./useRequireSession";
import { Icon, IconButton, cx } from "./ui";

export interface Photo {
  id: string;
  attachmentId: string;
  blobId: string;
  key: string | null;
  filename: string | null;
}

interface PhotosManagerProps {
  postId: string;
  photos: Photo[];
  onRefresh: () => void;
  altText?: string;
}

/** Galerie d'un projet : ajout (plusieurs fichiers, glisser-déposer), suppression, réordonnancement. */
export default function PhotosManager({ postId, photos, onRefresh, altText }: PhotosManagerProps) {
  const { toast, confirm } = useFeedback();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const uploadFiles = async (fileList: FileList | null | undefined) => {
    const files = Array.from(fileList ?? []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      toast("Choisis une ou plusieurs images (JPEG, PNG, WebP…)", "error");
      return;
    }
    let failed = 0;
    setProgress({ done: 0, total: files.length });
    // Envoi l'un après l'autre : l'ordre d'ajout reste celui de la sélection.
    for (const [i, file] of files.entries()) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        await adminFetch(`/api/admin/posts/${postId}/photos`, { method: "POST", body: formData });
      } catch {
        failed++;
      }
      setProgress({ done: i + 1, total: files.length });
    }
    setProgress(null);
    const added = files.length - failed;
    if (added > 0) toast(added > 1 ? `${added} photos ajoutées` : "Photo ajoutée");
    if (failed > 0) toast(`${failed} photo${failed > 1 ? "s n’ont" : " n’a"} pas pu être envoyée${failed > 1 ? "s" : ""}`, "error");
    onRefresh();
  };

  const handleDelete = async (photo: Photo) => {
    const ok = await confirm({
      title: "Supprimer cette photo ?",
      message: "Elle sera retirée de la galerie du projet.",
      confirmLabel: "Supprimer",
      danger: true,
    });
    if (!ok) return;
    setDeletingId(photo.attachmentId);
    try {
      await adminFetch(`/api/admin/posts/${postId}/photos/${photo.attachmentId}`, { method: "DELETE" });
      toast("Photo supprimée");
      onRefresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Suppression impossible", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (reordering || !result.destination || result.destination.index === result.source.index) return;
    const newOrder = [...photos];
    const [removed] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, removed);
    setReordering(true);
    try {
      await adminFetch(`/api/admin/posts/${postId}/photos/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blobIds: newOrder.map((p) => p.blobId) }),
      });
      toast("Ordre des photos enregistré");
      onRefresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Réorganisation impossible", "error");
    } finally {
      setReordering(false);
    }
  };

  return (
    <div>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="photos" direction="horizontal">
          {(provided) => (
            <ul ref={provided.innerRef} {...provided.droppableProps} className="flex flex-wrap gap-3">
              {photos.map((photo, index) => {
                const url = getCloudinaryUrl(photo.key, "thumbnail");
                if (!url) return null;
                return (
                  <Draggable key={photo.attachmentId} draggableId={photo.attachmentId} index={index}>
                    {(drag, snapshot) => (
                      <li
                        ref={drag.innerRef}
                        {...drag.draggableProps}
                        {...drag.dragHandleProps}
                        aria-label={`Photo ${index + 1}${index === 0 ? " (première de la galerie)" : ""}, glisser pour déplacer`}
                        className={cx(
                          "group relative h-28 w-28 shrink-0 cursor-grab overflow-hidden rounded-lg border bg-paper active:cursor-grabbing",
                          snapshot.isDragging ? "border-ink shadow-[4px_4px_0_0_rgba(31,30,27,1)]" : "border-ink/30",
                          deletingId === photo.attachmentId && "opacity-40",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={altText || photo.filename || `Photo ${index + 1}`} className="h-full w-full object-cover" />
                        <span className="absolute top-1.5 left-1.5 rounded bg-white/90 px-1.5 font-mono text-[10px] text-ink">
                          {index + 1}
                        </span>
                        <IconButton
                          label={`Supprimer la photo ${index + 1}`}
                          tone="danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(photo);
                          }}
                          disabled={deletingId === photo.attachmentId}
                          className="absolute top-1 right-1 h-7 w-7 border-ink/20 bg-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          <Icon.close />
                        </IconButton>
                      </li>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}

              <li>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    uploadFiles(e.dataTransfer.files);
                  }}
                  className={cx(
                    "flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-2 text-center transition-colors",
                    "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                    dragOver ? "border-accent bg-paper" : "border-ink/30 hover:border-ink hover:bg-paper",
                  )}
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={progress !== null}
                    className="sr-only"
                    onChange={(e) => {
                      uploadFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <span className="text-muted"><Icon.plus /></span>
                  <span className="font-mono text-[11px] leading-tight text-ink-soft">
                    {progress ? `Envoi ${progress.done}/${progress.total}` : "Ajouter des photos"}
                  </span>
                </label>
              </li>
            </ul>
          )}
        </Droppable>
      </DragDropContext>
      <p className="mt-3 text-xs text-muted">
        Plusieurs fichiers à la fois, ou glisser-déposer depuis l’ordinateur. Glisser une miniature pour changer l’ordre.
      </p>
    </div>
  );
}
