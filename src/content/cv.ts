export type Service = { title: string; tags: string; text: string };

export type ExperienceItem = string | { text: string; org: string };

export type Experience = {
  period: string;
  title: string;
  org: string;
  items: ExperienceItem[];
};

export type Skill = { title: string; text: string };

export type Education = { title: string; place: string; year: string };

export const profile: {
  name: string;
  roles: string[];
  tagline: string;
  intro: string;
  phone: string;
  email: string;
  site: string;
  location: string;
  cvPdf: "/cv-quentin-orhant.pdf";
} = {
  name: "Quentin Orhant",
  roles: ["Maker", "Développeur"],
  tagline:
    "Je conçois des projets à l’intersection du faire et du code, avec une approche low-tech et responsable. Je suis disponible pour des projets de prototypage, programmation, médiation et créations artistiques.",
  intro:
    "Maker autodidacte issu de l’écosystème des fablabs rennais, j’ai été coordinateur et fabmanager de L’Atelier Commun, un atelier associatif dédié à l’écologie et au réemploi. Depuis 2023, en tant qu’indépendant, j’accompagne de manière collaborative des structures variées dans leurs projets : d’une balise pour l’étude des tortues marines à un dispositif qui transforme l’activité bioélectrique d’un arbre en musique. À partir du cahier des charges jusqu’au produit fini, je conçois, fabrique et transmets, en mêlant outils traditionnels et numériques, avec toujours une approche d’éco-conception : choix des matériaux, réparabilité, sobriété technique et réemploi.",
  phone: "06 76 54 43 11",
  email: "quentin.orhant@mailo.fr",
  site: "quentino.io",
  location: "Rennes (35)",
  cvPdf: "/cv-quentin-orhant.pdf",
};

// 3 cartes « Ce que je fais », dans l’ordre de la spec.
export const services: Service[] = [
  {
    title: "Prototyper",
    tags: "PCB · firmware · boîtier",
    text: "conception et fabrication d’outils et prototypes pour des chercheurs, artisans, artistes, institutions et associations.",
  },
  {
    title: "Développer",
    tags: "web · Next.js · Python",
    text: "sites web, applications et outils sur mesure, du programme embarqué à l’interface, pensés pour être sobres, accessibles et faciles à maintenir.",
  },
  {
    title: "Animer",
    tags: "médiation · ateliers · hackathons",
    text: "médiation, formations, ateliers, hackathons, enfants et adultes, publics à besoins spécifiques.",
  },
];

export const experiences: Experience[] = [
  {
    period: "2023 →",
    title: "Prototypeur et développeur",
    org: "Fondation Octopus, Université de Vienne, association Climate Change Lab",
    items: [
      "Conception et fabrication d’outils et prototypes pour des chercheurs, des artisans, des artistes et des associations",
      "Développement logiciel",
      "Documentation technique et supports pédagogiques",
    ],
  },
  {
    period: "2023 →",
    title: "Intervenant – Ateliers et médiation",
    org: "Réseau du LabFab de Rennes, La Belle Déchette, Vélomix, Maisonmix, My Human Kit",
    items: [
      "Interventions lors de hackathons, où des équipes imaginent et conçoivent des prototypes en quelques jours",
      "Idéation et accompagnement à l’utilisation des machines",
    ],
  },
  {
    period: "2019–2022",
    title: "Coordinateur et fabmanager",
    org: "L’Atelier Commun, atelier associatif dédié à l’écologie et au réemploi",
    items: [
      "Gestion d’un atelier complet : impression 3D, CNC, découpe laser, électronique, bois, métal, textile et recyclage du plastique",
      "Animation des openlabs et accueil de publics très variés, professionnels et particuliers",
      "Coordination des projets et de la vie du lieu",
    ],
  },
  {
    period: "2012–2020",
    title: "Artiste plasticien",
    org: "IDLV, collectif d’artistes pluridisciplinaire",
    items: [
      "Installations entre écologie et numérique, ateliers et résidences",
    ],
  },
  {
    period: "2011–2017",
    title: "Animation et médiation",
    org: "",
    items: [
      { text: "Animateur périscolaire", org: "Mairie de Chantepie" },
      { text: "Animateur artistique", org: "Pool d’Art, Rennes" },
      { text: "Ambassadeur du tri", org: "Rennes Métropole" },
      { text: "Médiateur scientifique", org: "Espace des sciences de Rennes" },
    ],
  },
];

// 7 blocs, ordre du CV.
export const skills: Skill[] = [
  {
    title: "Fabrication numérique",
    text: "Impression 3D, découpe laser, CNC, réglage et entretien des machines",
  },
  {
    title: "Atelier",
    text: "Bois, métal, textile, réparation, mécanique cycle, recyclage des plastiques",
  },
  {
    title: "Conception",
    text: "Low-tech, éco-conception, design d’objet, design graphique, UX et UI, CAO, électronique, circuits imprimés, documentation",
  },
  {
    title: "Programmation",
    text: "Python, MicroPython, TypeScript, React, Next.js, Node.js, Tailwind, Three.js",
  },
  {
    title: "Animation",
    text: "Médiation, enfants et adultes, publics à besoins spécifiques, formation à l’utilisation des machines, outils et guides pédagogiques",
  },
  {
    title: "Gestion de lieu",
    text: "Fonctionnement associatif, coordination et gestion de projet, comptabilité, accueil des publics",
  },
  {
    title: "Langues",
    text: "Français, anglais usuel",
  },
];

export const education: Education[] = [
  { title: "Développeur web", place: "Le Wagon, Rennes", year: "2022" },
  { title: "L3 Géographie, aménagement", place: "Rennes 2", year: "2011" },
  { title: "LP Énergie et environnement", place: "Clermont-Ferrand", year: "2010" },
  { title: "DUT Génie thermique", place: "IUT de Lorient", year: "2009" },
  { title: "Bac STI génie énergétique", place: "Rennes", year: "2007" },
  { title: "BAFA", place: "", year: "2007" },
];

// « À côté » : 7 entrées (le CV en affiche 7).
export const aside: string[] = [
  "La Belle Déchette",
  "My Human Kit",
  "La Petite Rennes",
  "Photographie",
  "Escalade",
  "Kayak",
  "Randonnée",
];
