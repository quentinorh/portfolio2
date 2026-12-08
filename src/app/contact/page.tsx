import { profile } from "@/content/cv";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";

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
    <div className="min-h-screen bg-page">
      <Header />

      <header className="border-b border-ink bg-paper px-6 pt-28 pb-12 md:pt-36 md:pb-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-5xl leading-[0.95] text-ink md:text-7xl">
            On discute ?
          </h1>
          <p className="mt-6 max-w-3xl text-ink-soft">
            Un projet, un poste à pourvoir, une question : écrivez-moi.
          </p>
        </div>
      </header>

      <main className="px-6 lg:px-8">
        <div className="mx-auto max-w-2xl py-16 md:py-20">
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

          <div className="mt-8">
            <Button href={profile.cvPdf} variant="outline" download>
              CV (PDF)
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
