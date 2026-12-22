# Site web de services environnementaux

[English](README.md) · [Français](README.fr.md) · [Português](README.pt-BR.md)

Application full stack pour une activité brésilienne de conseil en environnement et d’ingénierie forestière. Elle réunit un catalogue public adaptatif et une interface d’administration pour gérer le contenu et les demandes de devis. L’interface est en portugais du Brésil.

**Site en ligne :** [celadon-bonbon-4451ba.netlify.app](https://celadon-bonbon-4451ba.netlify.app/) · **Dépôt :** [GitHub](https://github.com/xandinnhot/environmental-services-website)

![Capture locale de la page d’accueil sur ordinateur](artifacts/portfolio/home-desktop.png)

[Accueil sur mobile](artifacts/portfolio/home-mobile.png) · [Catalogue sur ordinateur](artifacts/portfolio/services-desktop.png) · [Formulaire sur mobile](artifacts/portfolio/service-request-mobile.png)

## Fonctionnalités

- Dix pages de services, des rubriques pour les projets et les articles, et un formulaire de devis qui peut présélectionner un service.
- Espace d’administration pour la gestion du contenu, la modération des commentaires et le suivi des demandes de devis. Le tableau de bord et les écritures exigent un compte Supabase autorisé.
- Politiques PostgreSQL de sécurité au niveau des lignes, stockage privé des médias, validation des formulaires et gestion des statuts de publication.
- Navigation adaptative, commandes accessibles au clavier, polices hébergées localement et métadonnées pour le référencement.

## Architecture

Next.js App Router et React servent le site public et l’espace d’administration. Les Server Actions TypeScript valident les écritures avec Zod et utilisent Supabase Auth, PostgreSQL et Storage. Le dépôt contient les migrations SQL, des tests PostgreSQL isolés avec PGlite et des tests navigateur avec Playwright.

| Dossier                      | Rôle                                              |
| ---------------------------- | ------------------------------------------------- |
| `src/app/(publico)`          | Pages publiques, demandes de devis et articles    |
| `src/app/admin`, `src/lib`   | Autorisation, administration et accès aux données |
| `supabase/migrations`        | Schéma, rôles et politiques d’accès               |
| `tests`, `.github/workflows` | Tests et configuration d’intégration continue     |
| `artifacts/portfolio`        | Captures d’une compilation locale de production   |

## Exécution locale

Utilisez Node.js 24 et npm depuis la racine du projet.

```sh
npm ci
npm run dev
```

Le catalogue initial fonctionne avec les réglages locaux par défaut. Une instance Supabase configurée active la connexion, l’envoi de formulaires et la gestion du contenu. [Accueil](http://127.0.0.1:3000/) · [Connexion](http://127.0.0.1:3000/admin/login) · [Configuration de Supabase](docs/OPERATIONS.pt-BR.md)

## Vérifications

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright utilise Edge sous Windows et Chromium sous Linux. Sous Linux, installez le navigateur avec `npx playwright install --with-deps chromium`. Le scénario navigateur authentifié exige une instance Supabase locale isolée et un compte de test. Le rapport indique les vérifications effectivement exécutées.

## Portfolio et publication

Les captures présentent le design existant et le catalogue local. L’image d’accueil est illustrative. L’autorisation de la cliente de publier son nom, ses textes et les visuels reste à confirmer. La configuration de GitHub et de l’hébergement est prête pour une revue locale. [Étude de cas](docs/CASE-STUDY.md) · [Audit](docs/AUDIT.md) · [Rapport de validation](docs/PORTFOLIO-REPORT.pt-BR.md) · [Préparation de la publication](docs/RELEASE.md)
