# Refonte graphique « style CV » : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objectif :** donner au site public l'identité visuelle du CV et le réorganiser pour des structures et des recruteurs (accueil « Profil + savoir-faire », champs Structure et Rôle sur les projets).

**Architecture :**
- Les couleurs et les polices du CV deviennent des variables du thème Tailwind 4, déclarées dans `globals.css`.
- Une petite bibliothèque de composants de présentation est créée : titre de section numéroté, carte, pilule, pied de page, fiche projet.
- Tous les textes du CV sont regroupés dans un seul module de contenu.
- Chaque page est ensuite refaite avec ces briques.
- Deux colonnes facultatives, `structure` et `role`, sont ajoutées à `posts`. Elles passent par l'API admin et sont affichées par un helper testé.

**Stack technique :** Next.js 16 (App Router), React 19, Tailwind 4, Prisma 7 / PostgreSQL, framer-motion, zod 4, Vitest (ajouté pour les helpers purs).

**Spec :** `docs/superpowers/specs/2026-12-08-refonte-graphique-cv-design.md`

## Contraintes globales

- Couleurs : beige `#efebe4`, carte `#f4f2ef`, page `#ffffff`, texte `#1f1e1b`, secondaire `#6b675e`, intermédiaire `#3d3a33`, accent `#e2462c`.
- Polices : Inter (avec l'axe `opsz` pour le rendu « Display » en 800) et JetBrains Mono (500/600), via `next/font/google`. Josefin Sans et Lexend sont retirées.
- Style plat : aucune ombre portée, aucun dégradé. Rayon des cartes ≈ 12 px, bord `1px` en `#1f1e1b`.
- Titre de section : `Titre` + `/ 0N` en mono rouge + filet pointillé rouge jusqu'au bord.
- Le rouge ne sert jamais au texte courant. Il est réservé au mono (dates, numéros, sous-titre), au texte en gras ou en grand, et aux tirets de liste.
- Les URL ne changent pas : `/`, `/projets`, `/projets?tag=…`, `/about`, `/contact`, `/posts/[slug]`. La navigation affiche « Projets · Parcours · Contact ».
- Les textes du profil sont repris mot pour mot du CV (`CV quentin orhant.pdf`).
- Le style de l'admin ne change pas. Seuls les deux champs sont ajoutés au formulaire.
- Commits sans ligne d'attribution Claude. Ne pas committer un fichier dont la seule différence est CRLF/LF.
- Prérequis pour vérifier : base locale démarrée (`DATABASE_URL` sur le port 5433, voir `Quickstart.md`).

## Points à surveiller en revue

1. **Projet sans structure, sans rôle ou sans date :** la fiche ne doit afficher ni séparateur « · » orphelin ni ligne vide. Testé dans la tâche 1 (`formatProjectMeta`).
2. **Aucun projet mis en avant :** l'accueil affiche quand même 4 réalisations, les 4 premières selon l'ordre. Testé dans la tâche 1 (`selectFeatured`).
3. **Base injoignable :** l'accueil affiche malgré tout le profil, « Ce que je fais » et le parcours. Seule la section Réalisations disparaît. Vérifié dans la tâche 6, étape 4.
4. **Utilisateur avec `prefers-reduced-motion` :** le sous-titre s'affiche directement, sans défilement de caractères. Vérifié dans la tâche 4, étape 3.
5. **Champ Structure vidé dans l'admin :** la chaîne vide est enregistrée comme `null` et non comme `""`. Testé dans la tâche 2 (schéma zod).

---

## Fichiers

| Fichier | Rôle |
|---|---|
| `vitest.config.ts` (créé) | Configuration de Vitest, alias `@/` vers `src/` |
| `src/lib/projectMeta.ts` (créé) | `formatProjectMeta`, `selectFeatured` |
| `src/lib/projectMeta.test.ts` (créé) | Tests des helpers |
| `src/lib/validations.test.ts` (créé) | Tests des champs `structure` et `role` |
| `src/content/cv.ts` (créé) | Tous les textes du CV, typés |
| `src/components/ui/SectionTitle.tsx` (créé) | Titre `/ 0N` + filet pointillé |
| `src/components/ui/Pill.tsx` (créé) | Pilule (lien, bouton ou span), variantes `default`, `ink`, `accent` |
| `src/components/ui/Button.tsx` (créé) | Bouton-lien rond, variantes `solid`, `outline` |
| `src/components/ui/ProjectMeta.tsx` (créé) | Ligne mono rouge issue de `formatProjectMeta` |
| `src/components/Footer.tsx` (créé) | Pied de page unique |
| `src/components/Portrait.tsx` (créé) | Photo ronde + cercle pointillé rouge |
| `src/components/ScrambleText.tsx` (créé, remplace `AnimatedTagline.tsx`) | Animation de lettres |
| `src/components/HomeHero.tsx` (créé, remplace `HeroContent.tsx`) | En-tête beige de l'accueil |
| `src/components/Header.tsx`, `ProjectCard.tsx`, `ProjectsSection.tsx` | Restylés |
| `src/components/HomeCategorySection.tsx`, `BustViewer3D.tsx`, `AnimatedTagline.tsx`, `HeroContent.tsx` | Supprimés |
| `public/portrait-quentin.png`, `public/cv-quentin-orhant.pdf` | Photo extraite du CV, CV déplacé depuis la racine |

---

### Tâche 1 : Vitest et helpers d'affichage des projets

**Fichiers :**
- Créer : `vitest.config.ts`, `src/lib/projectMeta.ts`, `src/lib/projectMeta.test.ts`
- Modifier : `package.json` (devDependency `vitest`, script `"test": "vitest run"`)

**Interfaces :**
- Produit :
  - `type ProjectMetaInput = { structure?: string | null; role?: string | null; date?: Date | string | null }`
  - `formatProjectMeta(input: ProjectMetaInput): string | null`
  - `selectFeatured<T extends { featured: boolean }>(posts: T[], max = 4): T[]`

- [ ] **Étape 1 : installer Vitest.** Lancer `npm i -D vitest`. Créer `vitest.config.ts` avec `resolve.alias: { "@": path.resolve(__dirname, "src") }` et `test.environment: "node"`. Ajouter le script `test`.
- [ ] **Étape 2 : écrire les tests qui échouent** dans `src/lib/projectMeta.test.ts` :

```ts
import { describe, it, expect } from "vitest";
import { formatProjectMeta, selectFeatured } from "./projectMeta";

describe("formatProjectMeta", () => {
  it("joint structure · année · rôle", () => {
    expect(formatProjectMeta({ structure: "Fondation Octopus", role: "Conception et fabrication", date: new Date("2024-05-01") }))
      .toBe("Fondation Octopus · 2024 · Conception et fabrication");
  });
  it("ignore les champs vides sans séparateur orphelin", () => {
    expect(formatProjectMeta({ structure: "  ", role: null, date: "2026-01-10" })).toBe("2026");
    expect(formatProjectMeta({ structure: "IDLV", role: "", date: null })).toBe("IDLV");
  });
  it("renvoie null quand rien n'est renseigné", () => {
    expect(formatProjectMeta({})).toBeNull();
  });
  it("ignore une date invalide", () => {
    expect(formatProjectMeta({ structure: "X", date: "pas une date" })).toBe("X");
  });
});

describe("selectFeatured", () => {
  const p = (id: number, featured: boolean) => ({ id, featured });
  it("garde les mis en avant dans l'ordre, au plus max", () => {
    expect(selectFeatured([p(1,false),p(2,true),p(3,true),p(4,true),p(5,true),p(6,true)]).map(x=>x.id)).toEqual([2,3,4,5]);
  });
  it("retombe sur les premiers projets si aucun n'est mis en avant", () => {
    expect(selectFeatured([p(1,false),p(2,false),p(3,false),p(4,false),p(5,false)]).map(x=>x.id)).toEqual([1,2,3,4]);
  });
  it("gère une liste vide", () => {
    expect(selectFeatured([])).toEqual([]);
  });
});
```

- [ ] **Étape 3 : vérifier l'échec.** Lancer `npm test`. Résultat attendu : FAIL, module `./projectMeta` introuvable.
- [ ] **Étape 4 : implémenter les deux fonctions** dans `src/lib/projectMeta.ts`.
  - `formatProjectMeta` : prendre l'année avec `getFullYear()` d'une `Date` valide, `trim()` chaque texte, filtrer les valeurs vides, joindre avec `" · "`.
  - `selectFeatured` : prendre les `featured` ; si la liste est vide, prendre `posts` ; puis `slice(0, max)`.
- [ ] **Étape 5 : vérifier le succès.** Lancer `npm test`. Résultat attendu : 7 tests passent.
- [ ] **Étape 6 : committer.** `git add vitest.config.ts src/lib/projectMeta*.ts package.json package-lock.json && git commit -m "Ajoute Vitest et les helpers d'affichage des projets"`

---

### Tâche 2 : champs `structure` et `role` sur les projets

**Fichiers :**
- Modifier :
  - `prisma/schema.prisma` (modèle `Post` : `structure String?`, `role String?`)
  - `src/lib/validations.ts`
  - `src/lib/posts.ts`, avec `getPosts()` qui renvoie en plus `structure`, `role`, `date`
  - `src/app/api/admin/posts/route.ts:93-102`, `src/app/api/admin/posts/[id]/route.ts:146-157`
  - `src/app/admin/components/PostForm.tsx`, `src/app/admin/posts/[id]/page.tsx`
  - la route `src/app/api/admin/posts/export`, si elle liste les champs explicitement
- Créer : `src/lib/validations.test.ts`

**Interfaces :**
- Produit : les éléments renvoyés par `getPosts()` gagnent `structure: string | null`, `role: string | null` et `date: Date | null`. `postSchema` accepte `structure` et `role`.

- [ ] **Étape 1 : écrire les tests qui échouent** dans `src/lib/validations.test.ts` :

```ts
import { describe, it, expect } from "vitest";
import { postSchema } from "./validations";

describe("postSchema structure/role", () => {
  it("accepte structure et rôle", () => {
    const r = postSchema.parse({ structure: "Fondation Octopus", role: "Prototypage" });
    expect(r.structure).toBe("Fondation Octopus");
    expect(r.role).toBe("Prototypage");
  });
  it("convertit la chaîne vide en null", () => {
    const r = postSchema.parse({ structure: "", role: "" });
    expect(r.structure).toBeNull();
    expect(r.role).toBeNull();
  });
  it("refuse plus de 200 caractères", () => {
    expect(() => postSchema.parse({ structure: "x".repeat(201) })).toThrow();
  });
});
```

- [ ] **Étape 2 : vérifier l'échec.** Lancer `npm test`. Résultat attendu : FAIL, `structure` est `undefined`.
- [ ] **Étape 3 : ajouter `structure` et `role` à `postSchema`.** Même forme que `slug` : `z.string().max(200, "… 200 caractères").optional().nullable().transform(v => v === "" ? null : v)`. Lancer `npm test`. Résultat attendu : tous les tests passent.
- [ ] **Étape 4 : mettre à jour la base locale.**
  - Ajouter les deux colonnes dans `schema.prisma`.
  - Lancer `npm run db:push` puis `npx prisma generate`.
  - Résultat attendu : « Your database is now in sync ». Aucune perte de données annoncée : si Prisma en annonce une, arrêter.
- [ ] **Étape 5 : faire passer les champs dans l'API et l'admin.**
  - **API :** dans `POST`, `structure: validatedData.structure || null` (et de même pour `role`). Dans `PUT`/`PATCH`, `...(validatedData.structure !== undefined && { structure: validatedData.structure })` (et de même pour `role`).
  - **Admin :** dans `PostForm`, deux `<input type="text">` « Structure (pour qui) » et « Rôle », placés juste après le champ date, au style existant du formulaire. Les ajouter à l'interface `Post`, à `formData` et au type de `admin/posts/[id]/page.tsx`.
  - **`getPosts()` :** renvoyer `structure`, `role` et `date`.
- [ ] **Étape 6 : vérifier.**
  - Lancer `npm test && npm run lint && npm run build`. Résultat attendu : succès.
  - Avec `npm run dev`, ouvrir `/admin`, éditer un projet, saisir « Fondation Octopus » / « Conception et fabrication », enregistrer, recharger : les valeurs sont conservées.
  - Vider la Structure puis enregistrer : `psql … -c "select structure from posts where id=…"` doit renvoyer NULL.
- [ ] **Étape 7 : committer.** `git commit -m "Ajoute les champs Structure et Rôle aux projets"`

---

### Tâche 3 : thème du CV (couleurs, polices, prose, métadonnées)

**Fichiers :**
- Modifier : `src/app/globals.css`, `src/app/layout.tsx`

**Interfaces :**
- Produit :
  - classes Tailwind `bg-paper` (#efebe4), `bg-card` (#f4f2ef), `text-ink` / `border-ink` (#1f1e1b), `text-muted` (#6b675e), `text-ink-soft` (#3d3a33), `text-accent` / `bg-accent` / `border-accent` (#e2462c) ;
  - familles `font-sans` (Inter) et `font-mono` (JetBrains Mono), utilitaire `font-display` (Inter 800, `font-variation-settings: "opsz" 32`, `letter-spacing: -0.04em`) ;
  - classe CSS `.dash-list` (puces « – » rouges).

- [ ] **Étape 1 : vérifier l'API de `next/font`.** Consulter la doc via Context7 (`next/font/google`, option `axes` d'Inter, variables CSS) avant d'écrire le code.
- [ ] **Étape 2 : mettre à jour `layout.tsx`.**
  - Remplacer Josefin Sans et Lexend par `Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" })` et `JetBrains_Mono({ subsets: ["latin"], weight: ["500","600"], variable: "--font-mono" })`.
  - Passer `theme-color` à `#efebe4`.
  - Titre et descriptions : « Quentin Orhant · Fabmanager, maker et développeur ». La description reprend la première phrase de l'intro du CV.
- [ ] **Étape 3 : réécrire `globals.css`.**
  - Variables et `@theme inline` reprenant les valeurs des contraintes globales.
  - Supprimer les règles Josefin, ainsi que le `!important` sur `header *`, `nav *` et `[class*="tag"]`.
  - `.prose` : liens en `accent` soulignés, `blockquote` avec bordure gauche `accent` non italique, `ul` avec puces « – » rouges (même règle que `.dash-list`), `code` en `font-mono` sur `bg-card`, images avec `rounded-xl` et bord `ink`.
  - `::selection` sur fond `#e2462c33`, `:focus-visible` en accent.
- [ ] **Étape 4 : vérifier.** Lancer `npm run build`. Résultat attendu : succès. Avec `npm run dev`, les pages s'affichent en Inter et l'onglet Réseau ne charge plus Josefin ni Lexend.
- [ ] **Étape 5 : committer.** `git commit -m "Thème du CV : couleurs, Inter et JetBrains Mono"`

---

### Tâche 4 : composants communs et animation de lettres

**Fichiers :**
- Créer :
  - `src/components/ui/SectionTitle.tsx`
  - `src/components/ui/Pill.tsx`
  - `src/components/ui/Button.tsx`
  - `src/components/ui/ProjectMeta.tsx`
  - `src/components/Footer.tsx`
  - `src/components/Portrait.tsx`
  - `src/components/ScrambleText.tsx`
- Modifier : `src/components/Header.tsx`, `src/components/ProjectCard.tsx`
- Supprimer : `src/components/AnimatedTagline.tsx`, qui n'est plus importé après la tâche 6. Le supprimer dans cette tâche si `HeroContent` est supprimé en même temps, sinon dans la tâche 6.
- Ajouter : `public/portrait-quentin.png`, la photo extraite du PDF (520×520). La copier depuis `/tmp/claude-1000/-home-quentin-code-quentinorh-portfolio-next/8932bd83-d9e8-4d14-86b0-0bc6732b56b4/scratchpad/pdfimg/photo-cv.png`. Si le fichier a disparu, la ré-extraire du PDF : c'est l'unique image XObject, en FlateDecode RGB 520×520.

**Interfaces :**
- Consomme : `formatProjectMeta`, `ProjectMetaInput` (tâche 1), les classes du thème (tâche 3).
- Produit :
  - `SectionTitle({ title: string; index?: number; as?: "h2" | "h3"; action?: React.ReactNode })` : affiche `/ 01` avec deux chiffres.
  - `Pill({ children, href?, onClick?, variant?: "default" | "ink" | "accent", active?: boolean })` :
    - `default` : bord `ink`, fond transparent ;
    - `ink` : fond noir, texte blanc ;
    - `accent` : fond rouge, texte blanc.
  - `Button({ href: string; variant?: "solid" | "outline"; children; download?: boolean })`
  - `ProjectMeta({ meta: ProjectMetaInput; className? })` : ne rend rien si `formatProjectMeta` renvoie `null`.
  - `Footer()` : nom en Inter gras, puis en mono le téléphone `06 76 54 43 11`, le mail `quentin.orhant@mailo.fr` en `mailto:`, `quentino.io` et `Saint-Germain-sur-Ille (35)`. Fond `paper`, trait `ink` en haut.
  - `Portrait({ size?: number; priority?: boolean })` : `next/image` sur `/portrait-quentin.png`, rond, `outline: 1.5px dashed` accent, `outline-offset: 8px`, alt « Portrait de Quentin Orhant ».
  - `ScrambleText({ text: string; className?: string; duration?: number /* défaut 900 ms */ })` :
    - joue l'animation une seule fois, avec des caractères de défilement mono uniquement (`"#%&*+=<>/\\_-|"`, pas d'emoji) ;
    - texte réel en `sr-only`, animation en `aria-hidden` ;
    - si `useReducedMotion()` de framer-motion renvoie vrai, affiche le texte directement ;
    - réserve la largeur pour éviter tout décalage de mise en page.
  - `ProjectCard` : props existantes plus `meta?: ProjectMetaInput`. Image 4/3 avec `rounded-lg`, titre en Inter gras, `ProjectMeta` en dessous. Carte en `bg-card`, `border border-ink`, `rounded-xl`. Au survol : titre en accent, image `scale-[1.03]`, aucune ombre ni translation.
  - `Header` : fond `paper` à 90 % avec flou, trait `ink` en bas.
    - À gauche, le logo `logoQ.png` puis « Quentin Orhant » en Inter gras.
    - Liens « Projets » (`/projets`), « Parcours » (`/about`), « Contact » (`/contact`) en `font-mono` 13 px. Le lien actif est en accent avec un soulignement pointillé.

- [ ] **Étape 1 : créer les composants** selon les interfaces ci-dessus et y faire pointer `Header` et `ProjectCard`.
- [ ] **Étape 2 : vérifier.** Lancer `npm run lint && npm run build`. Résultat attendu : succès.
- [ ] **Étape 3 : vérifier `ScrambleText` avec mouvement réduit.**
  - Avec `npm run dev`, activer l'émulation `prefers-reduced-motion: reduce` dans les DevTools (Rendering) et recharger `/` après la tâche 6 (ou une page de test temporaire).
  - Résultat attendu : le texte apparaît d'emblée et la largeur de la ligne ne bouge jamais pendant l'animation normale.
- [ ] **Étape 4 : committer.** `git commit -m "Composants communs au style du CV"`

---

### Tâche 5 : textes du CV

**Fichiers :**
- Créer : `src/content/cv.ts`

**Interfaces :**
- Produit :

```ts
export const profile: { name: string; roles: string[]; tagline: string; intro: string; phone: string; email: string; site: string; location: string; cvPdf: "/cv-quentin-orhant.pdf" };
export const services: { title: string; tags: string; text: string }[];          // 3 cartes « Ce que je fais »
export const experiences: { period: string; title: string; org: string; items: (string | { text: string; org: string })[] }[];
export const skills: { title: string; text: string }[];                          // 7 blocs, ordre du CV
export const education: { title: string; place: string; year: string }[];
export const aside: string[];                                                    // « À côté »
```

- [ ] **Étape 1 : remplir le module.**
  - Textes mot pour mot du CV pour `intro`, `experiences` (5 entrées, de « 2023 → » à « 2011–2017 »), `skills` (7 blocs : Fabrication numérique, Atelier, Conception, Programmation, Animation, Gestion de lieu, Langues), `education` (6 entrées) et `aside` (8 entrées).
  - `roles: ["Fabmanager", "Maker", "Développeur"]`.
  - `tagline` : « Je conçois, fabrique et transmets, de l'atelier jusqu'au code, avec une approche d'éco-conception. »
  - `services` : les trois cartes de la spec, section Contenus, dans l'ordre Faire vivre un atelier, Prototyper, Développer.
- [ ] **Étape 2 : déplacer le PDF.** `git mv` n'est pas possible puisque le fichier n'est pas suivi : lancer `mv "CV quentin orhant.pdf" public/cv-quentin-orhant.pdf`.
- [ ] **Étape 3 : vérifier.** Lancer `npx tsc --noEmit`. Résultat attendu : aucune erreur. `ls public/cv-quentin-orhant.pdf` doit trouver le fichier.
- [ ] **Étape 4 : committer.** `git add src/content/cv.ts public/cv-quentin-orhant.pdf && git commit -m "Textes et PDF du CV"`

---

### Tâche 6 : accueil « Profil + savoir-faire »

**Fichiers :**
- Créer : `src/components/HomeHero.tsx`
- Modifier : `src/app/page.tsx`
- Supprimer : `src/components/HeroContent.tsx`, `src/components/HomeCategorySection.tsx`, `src/components/AnimatedTagline.tsx` (s'il n'a pas déjà été supprimé)

**Interfaces :**
- Consomme : `profile`, `services`, `experiences` (tâche 5) ; `SectionTitle`, `Button`, `Portrait`, `ScrambleText`, `ProjectCard`, `Footer` (tâche 4) ; `selectFeatured` (tâche 1) ; `getPosts()` avec `structure`, `role`, `date` (tâche 2).

- [ ] **Étape 1 : créer `HomeHero`**, en composant client.
  - Section en `bg-paper` avec `border-b border-ink` en bas.
  - Grille sur deux colonnes à partir de `md` (texte | `Portrait` de 200 px). Sur mobile, le portrait de 140 px passe au-dessus.
  - Le `h1` contient `profile.name` en `font-display`, `text-5xl` / `md:text-7xl`.
  - Sous le nom, `ScrambleText` affiche `profile.roles.join(" · ")` en `font-mono text-accent`.
  - Ensuite `profile.tagline` en `text-lg text-ink`, puis `Button solid` « Me contacter » (`/contact`) et `Button outline download` « CV (PDF) » (`profile.cvPdf`).
  - Enfin, une ligne de coordonnées en `font-mono text-sm`, avec le téléphone en `tel:` et le mail en `mailto:`.
- [ ] **Étape 2 : réécrire `page.tsx`.**
  - Ordre des blocs : `Header`, `HomeHero`, puis trois sections et `Footer`.
  - **« Ce que je fais » (index 1) :** les 3 `services` en cartes `bg-card border-ink rounded-xl`, avec le titre en gras, `tags` en mono rouge et le texte.
  - **« Réalisations » (index 2) :**
    - `selectFeatured(posts)` en `ProjectCard` avec `meta`, en grille de 1, `sm:2` ou `lg:4` colonnes ;
    - `action` du `SectionTitle` : lien mono « Tous les projets → » vers `/projets` ;
    - section entière masquée si `posts` est vide.
  - **« Parcours » (index 3) :**
    - les `experiences`, en lignes avec la période en mono rouge dans une colonne de 7rem, le titre en gras et l'organisme en `text-muted` ;
    - pas de puces ;
    - lien « Parcours complet → » vers `/about`.
  - Garder le `try/catch` existant autour de `getPosts()`.
  - Supprimer le bloc « Configure DATABASE_URL ».
- [ ] **Étape 3 : vérifier.**
  - Lancer `npm run lint && npm run build`. Résultat attendu : succès.
  - Avec `npm run dev`, faire une capture de `/` à 1440 px et à 390 px. La comparer à la maquette C et à `public/cv-quentin-orhant.pdf` : même palette, motifs `/ 0N` et pointillés présents, pas de débordement horizontal à 390 px.
- [ ] **Étape 4 : vérifier avec la base injoignable.**
  - Lancer `DATABASE_URL=postgresql://x@localhost:1/x npm run dev` et ouvrir `/`.
  - Résultat attendu : en-tête, « Ce que je fais », « Parcours » et pied de page s'affichent ; aucune section Réalisations ; pas de page d'erreur.
- [ ] **Étape 5 : committer.** `git commit -m "Accueil : profil, savoir-faire, réalisations, parcours"`

---

### Tâche 7 : page Projets

**Fichiers :**
- Modifier : `src/app/projets/page.tsx`, `src/components/ProjectsSection.tsx`

- [ ] **Étape 1 : restyler la page.**
  - Supprimer le bandeau `pt-24` et le pied de page copié ; utiliser `Footer`.
  - Ajouter un en-tête de page en `bg-paper` avec `border-b border-ink`, un `h1` « Projets » en `font-display` et une ligne mono `{n} projets`.
  - **`ProjectsSection` :**
    - `SectionTitle` avec le titre courant (« Tous les projets » ou le tag) ;
    - filtres en `Pill` : « Tous » en variante `ink` quand il est actif, tag actif en `accent`, les autres en `default` ;
    - retirer les icônes SVG des filtres ;
    - garder la logique de filtre et `initialTag` ;
    - passer `meta={{ structure, role, date }}` à `ProjectCard`, et ajouter ces champs au type `Post` de la page.
  - État vide au même style : carte `bg-card`, `Pill` « Voir tous les projets ».
- [ ] **Étape 2 : vérifier.**
  - Lancer `npm run build`. Résultat attendu : succès.
  - `/projets?tag=<un tag existant>` arrive filtré ; un clic sur « Tous » remet tout ; la fiche s'affiche sur un projet renseigné en tâche 2.
- [ ] **Étape 3 : committer.** `git commit -m "Page Projets au style du CV"`

---

### Tâche 8 : page projet

**Fichiers :**
- Modifier : `src/app/posts/[slug]/page.tsx`

- [ ] **Étape 1 : restyler la page.**
  - Garder la structure en deux colonnes et la bannière mobile.
  - `h1` en `font-display` (sans `uppercase`). En dessous, `ProjectMeta` avec `{ structure: post.structure, role: post.role, date: post.date }` en `text-sm`.
  - Tags en `Pill default` liés à `/projets?tag=…`, sans icône.
  - Images de la galerie en `rounded-xl border border-ink`.
  - « Sources » via `SectionTitle` (sans index), liens en mono accent.
  - Remplacer le pied de page par `Footer`.
  - Ajouter un lien mono « ← Tous les projets » au-dessus du titre.
- [ ] **Étape 2 : vérifier.**
  - Lancer `npm run build`. Résultat attendu : succès.
  - Un projet avec Structure et Rôle affiche « Structure · AAAA · Rôle » ; un projet sans aucun des trois n'affiche aucune ligne vide.
  - La description HTML (liens, listes, images) respecte le nouveau `.prose`.
- [ ] **Étape 3 : committer.** `git commit -m "Page projet au style du CV, avec fiche structure et rôle"`

---

### Tâche 9 : page Parcours (`/about`) et retrait du buste 3D

**Fichiers :**
- Modifier : `src/app/about/page.tsx`, `package.json`
- Supprimer : `src/components/BustViewer3D.tsx`, `public/lowpoly.glb`, `public/lowpoly.stl`

- [ ] **Étape 1 : réécrire la page** comme un CV complet, à partir de `src/content/cv.ts`.
  - `metadata` : titre « Parcours · Quentin Orhant ».
  - En-tête en `bg-paper` avec `border-b border-ink` : `Portrait` de 180 px à droite, `h1` avec le nom en `font-display`, rôles en mono accent, `intro`, `Button outline download` « Télécharger le CV ».
  - Sous l'en-tête, deux colonnes à partir de `lg` (`2fr | 1fr`), séparées par un filet vertical pointillé accent comme sur le CV.
  - **Colonne gauche :** `SectionTitle` « Expériences » (1). Pour chaque expérience : période en mono accent dans une colonne de 7rem, titre en gras, organisme en `text-muted`, puis les `items` en `.dash-list`. Les items de type `{ text, org }` s'affichent sous la forme `text` suivi de ` – org` en `text-muted`.
  - **Colonne droite :**
    - « Compétences » (2) : les 7 blocs, titre en gras et texte ;
    - « Formation » (3) : titre en gras et année en mono accent alignée à droite, lieu en mono `text-muted` ;
    - « À côté » (4) : les entrées de `aside` en `Pill`.
  - Utiliser `Footer`.
- [ ] **Étape 2 : retirer le buste 3D.**
  - Supprimer `BustViewer3D.tsx`, `lowpoly.glb` et `lowpoly.stl`.
  - Lancer `npm uninstall three @react-three/fiber @react-three/drei @types/three`.
  - `grep -rn "three\|lowpoly" src public/*.html` ne doit rien renvoyer, à l'exception de `public/plasticolor.html`. Si ce fichier charge three.js depuis un CDN, c'est hors périmètre.
- [ ] **Étape 3 : vérifier.**
  - Lancer `npm run lint && npm run build`. Résultat attendu : succès.
  - Faire une capture de `/about` à 1440 px et à 390 px, et la comparer page à page au PDF du CV. Les textes doivent être identiques.
- [ ] **Étape 4 : committer.** `git commit -m "Page Parcours reprenant le CV ; retrait du buste 3D et de three.js"`

---

### Tâche 10 : page Contact

**Fichiers :**
- Modifier : `src/app/contact/page.tsx`

- [ ] **Étape 1 : restyler la page.**
  - En-tête en `bg-paper` avec `border-b border-ink` et le `h1` « On discute ? » en `font-display`.
  - Phrase d'accroche existante, en adaptant « Vous avez un projet en tête, une question » pour inclure aussi une proposition de poste : « Un projet, un poste à pourvoir, une question : écrivez-moi. »
  - Carte en `bg-card border-ink rounded-xl`, avec trois lignes séparées par des filets pointillés :
    - Email (`mailto:`) ;
    - Téléphone (`tel:0676544311`) ;
    - Localisation « Saint-Germain-sur-Ille (35) ».
  - Chaque ligne a un libellé en mono `text-muted` et une valeur en Inter gras.
  - `Button outline download` « CV (PDF) ». Utiliser `Footer`.
- [ ] **Étape 2 : vérifier.** Lancer `npm run build`. Résultat attendu : succès. Les liens `mailto:` et `tel:` sont corrects.
- [ ] **Étape 3 : committer.** `git commit -m "Page Contact au style du CV"`

---

### Tâche 11 : vérification finale et PR

- [ ] **Étape 1 : lancer les vérifications.** `npm test && npm run lint && npm run build`. Résultat attendu : tout passe.
- [ ] **Étape 2 : passe visuelle.**
  - Faire des captures à 1440 px et à 390 px de `/`, `/projets`, `/projets?tag=…`, une page projet, `/about` et `/contact`.
  - Contrôler :
    - aucune ombre ;
    - aucun texte courant en rouge ;
    - motifs `/ 0N` présents ;
    - pas de défilement horizontal sur mobile ;
    - navigation clavier visible (`focus-visible`).
  - Contrôler aussi que `/admin` fonctionne toujours.
- [ ] **Étape 3 : rédiger la PR** (sans attribution Claude).
  - Résumé de la refonte et captures.
  - **Étape de déploiement obligatoire :** lancer `npx prisma db push` sur la base Heroku. C'est additif : deux colonnes nullables `structure` et `role` sur `posts`.
  - Rappel : renseigner Structure et Rôle des projets mis en avant dans l'admin.
