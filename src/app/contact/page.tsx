import { profile } from "@/content/cv";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

export const metadata = {
  title: "Contact · Quentin Orhant",
  description: "Un projet, un poste à pourvoir, une question : écrivez-moi.",
};

const rows = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "Téléphone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
  { label: "Localisation", value: profile.location, href: undefined },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Header />

      <main className="flex flex-1 flex-col">
        <PageHeader
          title="On discute ?"
          subtitle="Un projet, un poste à pourvoir, une question : écrivez-moi."
        />

        {/* Carte centrée verticalement dans l'espace entre le bandeau et le pied de page */}
        <div className="flex flex-1 items-center px-6 lg:px-8">
          <div className="mx-auto w-full max-w-2xl py-12 md:py-14">
            <dl className="rounded-xl border border-ink bg-card px-6">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="border-b border-dashed border-accent py-5 last:border-b-0"
                >
                  <dt className="font-mono text-xs text-muted">{row.label}</dt>
                  <dd className="mt-1 font-bold text-ink">
                    {row.href ? (
                      <a href={row.href} className="transition-colors hover:text-accent">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
