# Case study · Environmental Services Website

## Challenge

An environmental engineering practice needed a website where prospective clients could understand the scope of each service and reach a relevant quote form. The application also needed a separate workflow for staff to manage service content, articles, moderation and inquiries.

## Implementation

The public site groups ten services into a catalog with dedicated URLs. The quote link carries the service selection into the form, reducing re-entry in that journey. The application offers a seed catalog and empty editorial states for local review without a database. Quote submission and administrative workflows are enabled through configuration of a dedicated Supabase instance.

The project uses Next.js App Router and TypeScript across the interface and server logic. Zod validates writes. The admin role is checked before protected operations, and PostgreSQL policies enforce table access. Draft and published statuses are distinct. Media is stored in a private bucket and served through an application route that checks public visibility or an authorized session.

The portfolio preparation preserved the existing layouts, navigation, colors and typography. The review runs the actual browser UI from a local production build and keeps the repeatable screenshot script alongside the app.

## Evidence

| Capability                | Evidence and scope                                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Front-end implementation  | Desktop and mobile captures, catalog navigation, ten service routes, responsive overflow checks across six viewport widths, and keyboard use of the mobile menu |
| Back-end design           | Versioned schema and policy tests with PGlite, including admin writes, draft visibility, comment moderation and persistence                                     |
| Verification and delivery | Local production build, Playwright smoke tests, dependency audit and a GitHub Actions workflow staged for future use                                            |
| Deployment boundary       | Authenticated flows with the complete Supabase stack, hosted CI and a Netlify preview still require their respective environments                               |

The project is presented as a technical case study. The available evidence covers implementation and local behavior. Business outcomes, analytics, customer testimonials and public release claims are outside the available evidence. The landing artwork is an illustrative asset. Client authorization must be verified before showing identifying content or screenshots publicly.

[Visual evidence](../README.md) · [Detailed validation and limitations](PORTFOLIO-REPORT.pt-BR.md) · [Technical audit](AUDIT.md)
