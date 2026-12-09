# Refonte graphique du portfolio dans le style du CV

Date : 2026-12-08 · Branche : `refonte-graphique-cv`

## Intention

Quentin a un nouveau CV (`CV quentin orhant.pdf` à la racine). Le site doit reprendre son identité visuelle et, surtout, **rendre son profil et son projet professionnel lisibles** pour des **structures** (labos, fondations, associations, collectivités) et des **recruteurs**. Le grand public passe au second plan.

Double objectif : rester ouvert aux prestations en indépendant **et** se montrer recrutable. Le métier visé en priorité est **fabmanager**, sans se fermer aux métiers de prototypiste ou de développeur.

Idée directrice : le site est un « CV augmenté ». Le CV résume, le site apporte la preuve (projets, photos, documentation).

## Objectifs

- Un recruteur comprend en moins de 10 secondes qui est Quentin, ce qu'il sait faire et comment le contacter.
- Le site et le CV sont visuellement de la même famille et disent la même chose (mêmes textes).
- Les projets se lisent comme des références professionnelles : pour qui, quel rôle, quand.
- Le CV est téléchargeable en PDF depuis l'accueil.

## Hors périmètre

- L'admin garde son style actuel. Seuls deux champs sont ajoutés au formulaire de projet.
- Pas de nouveau contenu rédactionnel au-delà de celui du CV.
- Pas de mode sombre ni de version anglaise.

## Ce qui serait un échec

- Un site joli mais aussi flou qu'avant sur le métier visé.
- Un site qui ressemble à un CV figé, sans les projets qui en font la preuve.
- Une régression : projets ou images qui ne s'affichent plus, URL existantes cassées (`/projets`, `/about`, `/contact`, `/posts/[slug]`).

## Identité visuelle (extraite du PDF)

| Rôle | Valeur |
|---|---|
| Fond « en-tête » | `#efebe4` (beige) |
| Fond des cartes | `#f4f2ef` |
| Fond de page | `#ffffff` |
| Texte | `#1f1e1b` |
| Texte secondaire | `#6b675e` |
| Texte intermédiaire | `#3d3a33` |
| Accent | `#e2462c` (rouge-orangé) |

- **Typographies :** Inter Display ExtraBold pour le nom et les grands titres (Inter avec l'axe `opsz`), Inter Regular pour le texte, JetBrains Mono Medium/SemiBold pour les métadonnées : sous-titre, dates, coordonnées, numéros de section.
- **Motifs :**
  - titre de section en Inter gras, suivi de `/ 01` en mono rouge puis d'un filet pointillé rouge jusqu'au bord ;
  - séparation en trait noir plein sous l'en-tête beige ;
  - cartes arrondies (rayon ≈ 12 px), bord noir de 1 px, fond `#f4f2ef` ;
  - tags en pilule à bord noir ;
  - photo ronde entourée d'un cercle pointillé rouge ;
  - listes à tirets « – » rouges ;
  - dates en mono rouge dans une colonne à gauche.
- Pas d'ombres portées ni de dégradés : le CV est plat et graphique.

## Approches envisagées (structure de l'accueil)

Trois maquettes ont été montrées :

- **A · Le CV en ligne :** l'accueil reproduit le CV. Très clair, mais fait « document ».
- **B · La galerie d'abord :** en-tête court, puis la grille de projets. Visuel, mais le profil se lit mal, ce qui va contre l'objectif.
- **C · Profil + savoir-faire :** profil, puis « Ce que je fais », puis réalisations choisies, puis parcours.

**Choix de Quentin : C.** C'est la seule qui affiche le métier visé (fabmanager) en premier tout en laissant les autres métiers visibles.

Pour la mise en œuvre, une seule voie raisonnable a été retenue : centraliser d'abord les couleurs et typographies (thème Tailwind 4) et créer quelques composants communs, puis refaire chaque page. Restyler page par page sans base commune reproduirait la dette actuelle : couleurs écrites en dur partout et pied de page copié trois fois.

## Décisions prises avec Quentin

1. **Accueil en structure C.** Ordre, de haut en bas :
   - **En-tête beige :** navigation ; nom en très grand ; sous-titre mono rouge « Fabmanager · Maker · Développeur » ; phrase d'accroche ; boutons « Me contacter » (plein, noir) et « CV (PDF) » (contour) ; photo ronde dans le cercle pointillé à droite ; ligne de coordonnées en mono ; trait noir.
   - **Ce que je fais / 01 :** trois cartes, avec fabmanager en premier.
   - **Réalisations / 02 :** projets mis en avant (`featured`), en cartes avec image, titre et fiche (structure · année · rôle), plus un lien vers « tous les projets ».
   - **Parcours / 03 :** expériences du CV en version courte, avec un lien vers la page Parcours.
   - **Pied de page.**
2. **Nouveaux champs `structure` et `role` sur les projets.** Texte libre, facultatifs, modifiables dans l'admin, affichés sur les cartes et les pages projet seulement s'ils sont remplis.
3. **L'animation de lettres est conservée.** Elle s'applique désormais au sous-titre mono « Fabmanager · Maker · Développeur » au lieu de « entre écologie et numérique ». Elle est jouée une seule fois au chargement et plus courte (≈ 1 s). Le jeu de caractères qui défilent passe à des glyphes mono (pas d'emoji), pour que la largeur ne saute pas.
4. **Le buste 3D est remplacé par la photo du CV**, plus professionnelle. Elle est extraite du PDF (520 × 520 px) et placée dans `public/`.

## Pages

| Route | Contenu |
|---|---|
| `/` | Accueil en structure C (ci-dessus). |
| `/projets` | Titre « Projets / NN » avec le filet pointillé, filtres en pilules (« Tous » noir plein, tag actif rouge plein), grille de cartes au style CV avec fiche. Le comportement des filtres et `?tag=` ne change pas. |
| `/posts/[slug]` | Même mise en page en deux colonnes. Sous le titre, une fiche en mono : structure · année · rôle. Tags en pilules à bord noir. Texte en Inter, `.prose` ré-harmonisé (liens et citations en rouge, tirets rouges). Les sources apparaissent dans une section titrée. |
| `/about` (libellé de navigation « Parcours ») | L'équivalent complet du CV : photo dans le cercle, intro, Expériences / 01 (frise des dates en mono rouge), Compétences / 02 (les 7 blocs du CV), Formation / 03, À côté / 04 (pilules), bouton « Télécharger le CV ». |
| `/contact` | Même en-tête beige ; coordonnées en mono ; carte de contact au style CV. |

Navigation : « Projets · Parcours · Contact ». Les routes ne changent pas : on garde les URL existantes et leur référencement.

## Contenus

- Intro, expériences, compétences, formation et « À côté » sont **repris mot pour mot du CV**.
- Phrase d'accroche de l'accueil (proposition, modifiable) : « Je conçois, fabrique et transmets, de l'atelier jusqu'au code, avec une approche d'éco-conception. »
- Trois cartes « Ce que je fais » (proposition, tirée des compétences du CV) :
  1. **Faire vivre un atelier :** gestion de lieu, machines (impression 3D, découpe laser, CNC), formation et accueil des publics.
  2. **Prototyper :** du cahier des charges à l'objet : électronique, PCB, firmware, boîtier, documentation.
  3. **Développer :** sites et outils web, Python/MicroPython, TypeScript, React, Next.js.
- Métadonnées (title, description, Open Graph) : réalignées sur « Fabmanager · Maker · Développeur ».

## Contraintes techniques

- Next.js 16 (App Router), Tailwind 4 (`@theme` dans `globals.css`), Prisma 7, PostgreSQL, images Cloudinary.
- Polices chargées via `next/font/google`, à la place de Josefin Sans et Lexend.
- **Base de données :**
  - ajout de `structure String?` et `role String?` au modèle `Post` (colonnes nullables, purement additives) ;
  - en local : `npm run db:push` sur la base de dev (port 5433) ;
  - en production (Heroku) : `prisma db push` au déploiement. C'est une étape manuelle de Quentin, à rappeler dans la PR.
- **Fichiers touchés par les nouveaux champs :** `prisma/schema.prisma`, client généré, `src/lib/validations.ts`, `src/lib/posts.ts`, `src/app/api/admin/posts/route.ts`, `src/app/api/admin/posts/[id]/route.ts`, `src/app/admin/components/PostForm.tsx`, `src/app/admin/posts/[id]/page.tsx`, `src/app/posts/[slug]/page.tsx`.
- **Suppression du buste 3D :** `BustViewer3D.tsx` et les dépendances `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` (utilisées uniquement là). `public/lowpoly.glb` et `.stl` ne servent plus et seront supprimés.
- Le PDF du CV est servi depuis `public/` sous un nom sans espace (ex. `public/cv-quentin-orhant.pdf`). La copie à la racine du dépôt est déplacée, pas dupliquée.
- **Accessibilité :**
  - contraste du rouge `#e2462c` sur blanc ≈ 3,9:1. Il est réservé aux textes en mono de petite taille et non essentiels (dates, numéros), ou alors utilisé en gras ou en grand. Le texte courant reste en `#1f1e1b` ou `#6b675e` ;
  - l'animation respecte `prefers-reduced-motion` (texte affiché directement) ;
  - le texte animé reste lisible par les lecteurs d'écran (vrai texte en `sr-only`, animation en `aria-hidden`).
- Responsive : sur mobile, la photo passe au-dessus du nom ; les grilles passent à 1 colonne (2 colonnes à partir de `sm`).

## Laissé à l'appréciation de la personne qui construit

- Le découpage exact en composants (par exemple `SectionTitle`, `Card`, `Pill`, `Footer`, `PageHeader`, `ProjectMeta`).
- Les espacements fins, les tailles typographiques responsives et les états de survol, dans l'esprit plat du CV (pas d'ombre ; au survol, le bord ou le titre passe en rouge).
- Le texte exact du jeu de caractères de l'animation.

## Points tranchés sans Quentin (à vérifier en relisant)

- **Année affichée sur les fiches :** année du champ `date` existant. Si `date` est vide, rien ne s'affiche. Pas de champ « période » (2023–2026) pour l'instant.
- **Réalisations de l'accueil :** les projets `featured = true`, dans l'ordre `order_number`, au maximum 4. Si aucun projet n'est mis en avant, on prend les 4 premiers.
- **Libellé « Parcours »** pour la page `/about`, sans changer l'URL.
- **Photographie :** reste un tag et un filtre de la page Projets, mais ne fait plus partie des sections de l'accueil.
- **Qualité de la photo :** la version extraite du PDF fait 520 px. Si Quentin a l'original en meilleure définition, on le remplacera.
