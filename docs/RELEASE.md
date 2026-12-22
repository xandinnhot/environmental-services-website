# GitHub and hosting handoff

## GitHub repository

The prepared local repository uses `main` and places the application at the repository root. The proposed repository name is `environmental-services-website`.

- Description: Full-stack environmental services website with Next.js, TypeScript, Supabase and Playwright.
- Suggested topics: `nextjs`, `typescript`, `supabase`, `postgresql`, `playwright`, `full-stack`.
- The repository is `xandinnhot/environmental-services-website` on `main`, with commit `fd4f12a` pushed. It remains private pending the final visibility confirmation.
- The requester confirmed client authorization for portfolio presentation. The public case study describes the work as a client project and does not disclose the family relationship. The workspace has no separate license file establishing rights to client copy, identity or imagery; the npm metadata's ISC label does not license those assets.
- GitHub Actions completed successfully on the hosted Linux runner. The read-only workflow installed locked dependencies, checked types and lint, ran unit and PGlite tests, built production and ran the browser suite on Chromium. It has no deploy job or service credentials.

## Hosting

The connected Netlify account already has the matching environmental services site live at [celadon-bonbon-4451ba.netlify.app](https://celadon-bonbon-4451ba.netlify.app/). Its Netlify app shows a dropped-files production version published on December 8, and its live home page contains the expected Raquel Graffin site. The URL shown in the supplied 404 screenshot, `incredible-semolina-0c6020.netlify.app`, still returns Netlify's not-found page and was not listed in the connected account. No deployment or replacement was performed during this portfolio preparation.

The live app currently has no GitHub source connection. For a future Git-linked deployment from this repository, use Netlify's hosted Linux build with the prepared `netlify.toml`. Leave **Base directory** empty, set **Build command** to `npm run build` and **Publish directory** to `.next`. The config uses Node.js 24. A Netlify GitHub connection and preview should be checked before replacing the existing production version.

1. Preserve the current working production site while setting up a Git-linked preview. Verify build and server logs before replacing production traffic.
2. For the full platform, use a dedicated Supabase project. Review migrations, Auth redirect allowlists, RLS, Storage and retention. Keep `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET` and optional SMTP credentials in the host's secret manager. The publishable Supabase key and project URL use the corresponding `NEXT_PUBLIC_*` variables.
3. Confirm the official HTTPS origin, `/admin/auth` callback and provider ingress behavior. Keep `ALLOW_INDEXING=false` during review. Page indexing settings affect search crawlers. Use hosting access controls for private review.
4. In staging, exercise public navigation, private-route redirects, admin login and recovery, quote creation and review, drafts and publication, comments and private media. Verify backups and retention before accepting real requests.

[Netlify Next.js documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Link an existing Netlify project](https://docs.netlify.com/build/git-workflows/repo-permissions-linking/) · [GitHub Actions for Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
