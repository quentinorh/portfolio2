import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/lib/auth";
import AdminShell from "./components/AdminShell";
import { AdminFeedbackProvider } from "./components/AdminFeedback";

export const metadata: Metadata = {
  title: "Administration · Quentin Orhant",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <SessionProvider session={session}>
      <AdminFeedbackProvider>
        {session ? (
          <AdminShell email={session.user?.email}>{children}</AdminShell>
        ) : (
          // Page de connexion : pas de coque
          children
        )}
      </AdminFeedbackProvider>
    </SessionProvider>
  );
}
