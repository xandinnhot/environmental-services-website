# GitHub and hosting handoff

## GitHub repository

The prepared local repository uses `main` and places the application at the repository root. The proposed repository name is `environmental-services-website`.

- Description: Full-stack environmental services website with Next.js, TypeScript, Supabase and Playwright.
- Suggested topics: `nextjs`, `typescript`, `supabase`, `postgresql`, `playwright`, `full-stack`.
- Review the staged files before creating the first local commit. Set the commit identity to the developer's intended GitHub identity.
- After the developer approves the destination, use a private repository for review. Confirm client authorization and licensing terms before making the repository public or reusing any identifying content. The npm metadata has an ISC label. The workspace has no separate license file that establishes rights to client copy, identity or imagery.
- Enable GitHub Actions and verify the first run on the hosted Linux runner. The read-only workflow installs locked dependencies, checks types and lint, runs unit and PGlite tests, builds production and runs the browser suite on Chromium. It has no deploy job. It needs no service credentials.

## Hosting

Use Netlify's hosted Linux build with the prepared `netlify.toml`. For this repository layout, leave **Base directory** empty, set **Build command** to `npm run build` and **Publish directory** to `.next`. The config uses Node.js 24. Use a protected preview or approved access controls during review. The prior manual upload served source files and returned 404 at the home page. Replacement and removal of that deployment require a separate approved hosting action.

1. Confirm the intended project, visibility and approved content before attaching the GitHub repository. Verify build and server logs in a preview before enabling production traffic.
2. For the full platform, use a dedicated Supabase project. Review migrations, Auth redirect allowlists, RLS, Storage and retention. Keep `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET` and optional SMTP credentials in the host's secret manager. The publishable Supabase key and project URL use the corresponding `NEXT_PUBLIC_*` variables.
3. Confirm the official HTTPS origin, `/admin/auth` callback and provider ingress behavior. Keep `ALLOW_INDEXING=false` during review. Page indexing settings affect search crawlers. Use hosting access controls for private review.
4. In staging, exercise public navigation, private-route redirects, admin login and recovery, quote creation and review, drafts and publication, comments and private media. Verify backups and retention before accepting real requests.

[Netlify Next.js documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Link an existing Netlify project](https://docs.netlify.com/build/git-workflows/repo-permissions-linking/) · [GitHub Actions for Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
