import { profile } from "@/content/cv";

export default function Footer() {
  const link =
    "hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  const phoneHref = `tel:${profile.phone.replace(/\s/g, "")}`;
  return (
    <footer className="border-t border-ink bg-paper px-6 py-8 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-baseline md:justify-between">
        <p className="font-sans font-bold text-ink">{profile.name}</p>
        <ul className="flex flex-col gap-1 font-mono text-[13px] text-ink-soft md:flex-row md:flex-wrap md:gap-x-6">
          <li>
            <a href={phoneHref} className={link}>{profile.phone}</a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`} className={link}>{profile.email}</a>
          </li>
          <li>
            <a href={`https://${profile.site}`} className={link}>{profile.site}</a>
          </li>
          <li>{profile.location}</li>
        </ul>
      </div>
    </footer>
  );
}
