export default function Footer() {
  const link =
    "hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return (
    <footer className="border-t border-ink bg-paper px-6 py-8 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-baseline md:justify-between">
        <p className="font-sans font-bold text-ink">Quentin Orhant</p>
        <ul className="flex flex-col gap-1 font-mono text-[13px] text-ink-soft md:flex-row md:flex-wrap md:gap-x-6">
          <li>
            <a href="tel:0676544311" className={link}>06 76 54 43 11</a>
          </li>
          <li>
            <a href="mailto:quentin.orhant@mailo.fr" className={link}>quentin.orhant@mailo.fr</a>
          </li>
          <li>
            <a href="https://quentino.io" className={link}>quentino.io</a>
          </li>
          <li>Saint-Germain-sur-Ille (35)</li>
        </ul>
      </div>
    </footer>
  );
}
