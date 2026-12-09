import { profile, experiences, skills, education, aside } from "@/content/cv";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Portrait from "@/components/Portrait";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import SectionTitle from "@/components/ui/SectionTitle";

export const metadata = {
  title: "Parcours · Quentin Orhant",
  description: profile.tagline,
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Header />

      <main className="flex-1">
        {/* En-tête du CV */}
        <PageHeader
          title={profile.name}
          subtitle={profile.roles.join(" · ")}
          aside={<Portrait size={180} priority />}
          asideMobile={<Portrait size={96} />}
        >
          <p className="mt-6 max-w-3xl text-ink-soft">{profile.intro}</p>
          <div className="mt-8">
            <Button href={profile.cvPdf} variant="outline" download>
              Télécharger le CV
            </Button>
          </div>
        </PageHeader>

        <div className="px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-16 py-12 md:py-14 lg:grid-cols-[2fr_1fr] lg:gap-0">
            {/* Colonne gauche : expériences */}
            <section className="min-w-0 lg:pr-12">
              <SectionTitle title="Expériences" index={1} />
              <ol className="mt-8 space-y-8">
                {experiences.map((exp) => (
                  <li
                    key={`${exp.period}-${exp.title}`}
                    className="grid gap-y-1 sm:grid-cols-[7rem_1fr] sm:items-baseline sm:gap-x-4"
                  >
                    <span className="font-mono text-sm text-accent">{exp.period}</span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-ink">{exp.title}</h3>
                      {exp.org && <p className="mt-0.5 text-sm text-muted">{exp.org}</p>}
                      <ul className="dash-list mt-3 space-y-1 text-ink-soft">
                        {exp.items.map((item) =>
                          typeof item === "string" ? (
                            <li key={item}>{item}</li>
                          ) : (
                            <li key={item.text}>
                              {item.text}
                              <span className="text-muted"> – {item.org}</span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Colonne droite, séparée par un filet pointillé comme sur le CV */}
            <div className="min-w-0 space-y-16 lg:border-l lg:border-dashed lg:border-accent lg:pl-12">
              <section>
                <SectionTitle title="Compétences" index={2} />
                <dl className="mt-8 space-y-4">
                  {skills.map((skill) => (
                    <div key={skill.title}>
                      <dt className="font-bold text-ink">{skill.title}</dt>
                      <dd className="mt-0.5 text-sm text-ink-soft">{skill.text}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section>
                <SectionTitle title="Formation" index={3} />
                <ul className="mt-8 space-y-4">
                  {education.map((edu) => (
                    <li key={edu.title}>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-bold text-ink">{edu.title}</span>
                        <span className="font-mono text-sm text-accent">{edu.year}</span>
                      </div>
                      {edu.place && (
                        <p className="mt-0.5 font-mono text-xs text-muted">{edu.place}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionTitle title="À côté" index={4} />
                <ul className="mt-8 flex flex-wrap gap-2">
                  {aside.map((entry) => (
                    <li key={entry}>
                      <Pill>{entry}</Pill>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
