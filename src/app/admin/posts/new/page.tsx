"use client";

import { useRouter } from "next/navigation";
import { useFeedback } from "../../components/AdminFeedback";
import PostEditor, { type PostFormData } from "../../components/PostEditor";
import { adminFetch, useRequireSession } from "../../components/useRequireSession";
import { LoadingState, PageHeading } from "../../components/ui";

export default function NewPostPage() {
  const status = useRequireSession();
  const router = useRouter();
  const { toast } = useFeedback();

  const handleSave = async (data: PostFormData) => {
    try {
      const created = await adminFetch<{ id: string }>("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      toast("Projet créé : tu peux maintenant ajouter les images");
      router.replace(`/admin/posts/${created.id}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Création impossible", "error");
      throw e;
    }
  };

  if (status !== "authenticated") return <LoadingState />;

  return (
    <>
      <PageHeading back={{ href: "/admin", label: "Tous les projets" }} title="Nouveau projet" subtitle="Brouillon" />
      <PostEditor onSave={handleSave} />
    </>
  );
}
