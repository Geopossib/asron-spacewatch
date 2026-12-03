# ASRON SpaceWatch

Space news, launches, events and African space intelligence. Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

## Structure

- `src/lib/api/` data layer for Spaceflight News API and Launch Library 2 (cached for 1 hour, safe fallbacks)
- `src/data/` local JSON datasets
- `src/components/layout/` sidebar, header, theme toggle

## Status

Step 3 complete: all 9 pages built on live APIs. Calendar view for Events is still to come.
