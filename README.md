# Environmental Services Website

[English](README.md) · [Français](README.fr.md) · [Português](README.pt-BR.md)

A full-stack website for a Brazilian environmental engineering practice. It pairs a responsive public service catalog with an administrative area for managing content and quote requests. The application interface is in Brazilian Portuguese.

**Live site:** [celadon-bonbon-4451ba.netlify.app](https://celadon-bonbon-4451ba.netlify.app/) · **Repository:** [GitHub](https://github.com/xandinnhot/environmental-services-website)

![Local desktop screenshot of the environmental services home page](artifacts/portfolio/home-desktop.png)

[Mobile homepage](artifacts/portfolio/home-mobile.png) · [Desktop service catalog](artifacts/portfolio/services-desktop.png) · [Mobile quote form](artifacts/portfolio/service-request-mobile.png)

## Features

- Ten service pages, project and article listings, and a quote form that can open with a service preselected.
- Administrative routes for managing content, moderating comments and handling quote requests. The dashboard and write operations require an authorized Supabase account.
- PostgreSQL row-level security, a private media bucket, validated form input and controlled publication statuses.
- Responsive navigation, keyboard-accessible controls, locally hosted fonts and search metadata.

## Architecture

Next.js App Router and React serve the public site and admin interface. TypeScript Server Actions validate writes with Zod and call Supabase Auth, PostgreSQL and Storage. The repository includes SQL migrations, isolated PostgreSQL tests with PGlite and browser tests with Playwright.

| Path                         | Responsibility                                    |
| ---------------------------- | ------------------------------------------------- |
| `src/app/(publico)`          | Public routes, quote requests and editorial pages |
| `src/app/admin`, `src/lib`   | Authorization, administration and data access     |
| `supabase/migrations`        | Database schema, roles and access policies        |
| `tests`, `.github/workflows` | Verification and continuous integration           |
| `artifacts/portfolio`        | Browser screenshots from a local production build |

## Run locally

Use Node.js 24 and npm from the project root.

```sh
npm ci
npm run dev
```

Open the home page or admin sign-in on loopback. The initial service catalog runs with the default local settings. A configured Supabase instance enables sign-in, form submission and managed content. [Home](http://127.0.0.1:3000/) · [Admin sign-in](http://127.0.0.1:3000/admin/login) · [Supabase setup](docs/OPERATIONS.pt-BR.md)

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright uses Edge on Windows and bundled Chromium on Linux. On Linux, install the browser first with `npx playwright install --with-deps chromium`. The authenticated browser flow requires an isolated local Supabase instance and a synthetic admin account. See the report for the checks actually run.

## Portfolio and release status

The screenshots use the existing design and local catalog. The hero artwork is illustrative. Client approval for public use of the name, copy and assets is pending. The local repository and hosting configuration are ready for review before publication. [Case study](docs/CASE-STUDY.md) · [Security audit](docs/AUDIT.md) · [Validation report](docs/PORTFOLIO-REPORT.pt-BR.md) · [Release checklist](docs/RELEASE.md)
