"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFeedback } from "../../components/AdminFeedback";
import PostEditor, { type EditablePost, type PostFormData } from "../../components/PostEditor";
import { adminFetch, useRequireSession } from "../../components/useRequireSession";
import { ButtonLink, EmptyState, LoadingState, PageHeading } from "../../components/ui";

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const status = useRequireSession();
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [post, setPost] = useState<(EditablePost & { id: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchPost = useCallback(async () => {
    try {
      setPost(await adminFetch<EditablePost & { id: string }>(`/api/admin/posts/${id}`));
    } catch (e) {
      setNotFound(true);
      toast(e instanceof Error ? e.message : "Projet introuvable", "error");
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    if (status === "authenticated") fetchPost();
  }, [status, fetchPost]);

  const handleSave = async (data: PostFormData) => {
    try {
      await adminFetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      toast("Projet enregistré");
      setPost((prev) => (prev ? { ...prev, title: data.title, slug: data.slug, draft: data.draft } : prev));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Enregistrement impossible", "error");
      throw e;
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Supprimer « ${post?.title || "Sans titre"} » ?`,
      message: "Le projet et ses informations seront supprimés définitivement. Cette action est irréversible.",
      confirmLabel: "Supprimer",
      danger: true,
    });
    if (!ok) return;
    try {
      await adminFetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      toast("Projet supprimé");
      router.push("/admin");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Suppression impossible", "error");
    }
  };

  if (status !== "authenticated" || loading) return <LoadingState />;

  if (notFound || !post) {
    return (
      <EmptyState title="Projet introuvable">
        <ButtonLink href="/admin" variant="secondary" size="sm">
          Retour aux projets
        </ButtonLink>
      </EmptyState>
    );
  }

  return (
    <>
      <PageHeading
        back={{ href: "/admin", label: "Tous les projets" }}
        title={post.title || "Sans titre"}
        subtitle={post.draft ? "Brouillon" : `En ligne · /posts/${post.slug || post.id}`}
      />
      <PostEditor post={post} onSave={handleSave} onPhotosRefresh={fetchPost} onDelete={handleDelete} />
    </>
  );
}
