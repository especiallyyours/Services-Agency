# Rulas Informatics

Static Astro homepage for Vercel. Use Node 24 and npm. Run commands in the directory containing package.json.

## Live development

```sh
npm ci
npm run dev
```

Open http://localhost:4321 and keep the terminal open. Saving changes in src updates the browser. Local and cloud folders are separate copies unless you sync them through Git.

## Project map

- src/pages/index.astro assembles the homepage.
- src/components contains the header, desktop and mobile hero, platforms, services, work options, testimonials, contact, footer and panels.
- src/data contains service detail text, icons and testimonials. Update service teasers in Services.astro alongside their matching data-sheet entries.
- src/scripts/hero.ts handles GSAP motion and responsive connector paths. site.js retains the prototype's navigation, dialogs, Lenis and sticky card interactions.
- src/styles/site.css uses Tailwind utilities without a global reset. The original compiled Tailwind rules in sections.css are isolated in a shadow root to preserve the approved layout. Add new utility classes in the light DOM separately from that stylesheet.
- public/assets contains the locally hosted fonts and images.

## Verify

```sh
npm run build
npx playwright install chromium
npm test
npm run preview
```

The build checks Astro and TypeScript, then generates dist. Playwright runs Chromium in desktop and phone layouts. GitHub Actions runs checks on pushes and pull requests.

## Vercel

Push this folder as the repository root. In Vercel import the repository with the Astro preset and Node 24. vercel.json selects npm ci, npm run build and dist. No server adapter or secrets are required. Use a non-production branch for previews and check visibility settings before sharing. Use a commercial plan for Rulas Informatics. Review the first deployment on the assigned domain before connecting a production domain.

Before launch confirm image usage rights, service claims and testimonial approvals, company links, phone and email. Contact buttons use mailto and tel. No lead database or CMS is connected.

## Git workflow

Follow [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) for branches, pull requests and merging.
