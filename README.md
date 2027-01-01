# Nivrutti Dandekar – Portfolio

Portfolio site for UI/UX and product designer Nivrutti Dandekar.
Live at <https://nivruttidandekar.vercel.app>.

Built with Next.js (App Router), React and TypeScript, with GSAP, Lenis and
Framer Motion for animation. Styling is plain CSS in `src/app/globals.css`.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Where things are

| Path | What it holds |
|---|---|
| `src/data/projects.ts` | All project content: text, tags, categories, images |
| `src/lib/site.ts` | Site URL, name, default description, page metadata helper |
| `src/components/Home.tsx` | Homepage |
| `src/components/ProjectsArchive.tsx` | `/projects` grid and filters |
| `src/components/CaseStudy.tsx` | Case study layout used by `/projects/[id]` |
| `public/assets/images/projects/` | Project images |
| `archive-static-portfolio/` | The old static HTML site, for reference only |

## Adding a project

1. Put its images in `public/assets/images/projects/`.
2. Add an entry to `projects` in `src/data/projects.ts`. Use `**text**` for bold in list items.
3. Point another project's `nextProjectId` at it.

The page, its search description and its social preview are generated from that entry.
