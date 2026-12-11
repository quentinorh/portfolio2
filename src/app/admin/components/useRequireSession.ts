"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

/** Renvoie le statut de session et redirige vers la connexion si elle a expiré. */
export function useRequireSession() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/admin/login");
  }, [status, router]);

  return status;
}

/**
 * fetch() de l'admin : redirige vers la connexion sur 401 et lève une erreur
 * avec le message renvoyé par l'API sinon.
 */
export async function adminFetch<T = unknown>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Session expirée");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const { error, details } = data as { error?: string; details?: string };
    throw new Error([error || "Erreur inattendue", details].filter(Boolean).join(" : "));
  }
  return data as T;
}
