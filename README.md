# XR Lab

An interactive four-week introduction to immersive technology and XR research, built for a nine-member university research team.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Build the production bundle with `npm run build` and serve it with `npm run preview`.

With the dev server running, run `npm run smoke` to check routes, lesson completion, assessment feedback, and notebook persistence. The test uses an installed Chrome browser via Playwright Core; set `XR_TEST_BROWSER_CHANNEL` if your browser channel differs.

## Architecture

- `src/content/registry.ts` is the central lesson and week registry.
- `src/content/lesson01.ts` contains Lesson 01 as typed content blocks, separate from the rendering UI.
- `src/content/questions.ts` contains the 15 assessment questions and explanations.
- `src/pages/Lesson.tsx` renders the reusable content blocks: text, diagrams, demos, comparison tables, case studies, activities, callouts, and references.
- `src/demos/Demos.tsx` contains the interactive simulations and React Three Fiber room.
- `src/lib/storage.ts` handles browser-local progress, scores, checklist items, and notebook data.
- `src/styles.css` contains the base layouts; `src/refresh.css` defines the color palette, page accents, and interaction states.
- `src/components/Reveal.tsx` provides scroll entrance motion and respects reduced-motion preferences.
- `src/readability.css` sets the larger site-wide text scale. Lesson readers can choose 100–130% text size with the A- / A+ controls; that preference is saved in LocalStorage.

There is no account or backend. Data is stored in this browser's LocalStorage. Clearing browser data or switching devices will remove that progress. The storage hook and lesson registry provide clear integration points for a future account and content service.

## Adding a lesson

1. Add metadata to `lessons` in `src/content/registry.ts` and set `available: true` when it is ready.
2. Create a content file following `src/content/lesson01.ts`. Divide it into sections with stable IDs and typed blocks.
3. Import the new content file in the registry and set the metadata entry's `content` field. The lesson route reads that registry entry without further changes.
4. Add assessment questions in a separate content file if the lesson needs a knowledge check.

`docs/LESSON_TEMPLATE.md` provides a copyable content outline.

## Assets and attribution

The images in `public/images` are original AI-generated editorial assets produced for this project with OpenAI image generation. They are conceptual visuals, not documentation of actual devices or research results. Technical diagrams and demo illustrations are original code and CSS assets. DM Sans and Poppins are bundled locally under the SIL Open Font License. See `docs/ASSET_MANIFEST.md` for the full manifest.

## Accessibility and performance

The site uses semantic headings, labeled controls, keyboard-operable buttons, readable contrast, and reduced-motion preferences. The 3D demonstration is loaded only on the lesson route and has a static explanation when WebGL is unavailable. The room uses simple geometry and lights to remain usable on modest laptops.
