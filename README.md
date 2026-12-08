# XR Lab

An interactive XR learning platform for a nine-member university research team. All seven Week 01 lessons are available. Weeks 02–04 remain on the roadmap.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Build the production bundle with `npm run build` and serve it with `npm run preview`.

With the dev server running, run `npm run smoke` to check routes, interactive demos, study tools, lesson completion, assessment feedback, notebook persistence, and mobile layout. The test uses an installed Chrome browser via Playwright Core; set `XR_TEST_BROWSER_CHANNEL` if your browser channel differs. To test the GitHub Pages build, run `npm run build` and `npm run preview` in one terminal, then in PowerShell run `$env:XR_TEST_URL='http://127.0.0.1:4173/XR-Lab/'; npm run smoke` in another.

## Architecture

- `src/content/registry.ts` is the central lesson and week registry.
- `src/content/lesson01.ts` contains Lesson 01 as typed content blocks, separate from the rendering UI.
- `src/content/questions.ts` contains the 15 assessment questions and explanations.
- `src/content/week01.ts` contains Lessons 02–07; `src/content/week01Questions.ts` contains their four-question assessments.
- `src/pages/Lesson.tsx` routes Lesson 01 to its preserved page and Lessons 02–07 to `src/pages/LessonWeek01.tsx`. The new page renders text, video placeholders, activities, checks, and references.
- `src/demos/Demos.tsx`, `src/demos/PlacementDemo.tsx`, and `src/demos/ModeDemo.tsx` contain the interactive simulations. The room and seat models load on demand.
- `src/components/YouTubeBlock.tsx` loads lesson videos only after a learner presses Play.
- `src/lib/storage.ts` handles browser-local progress, scores, checklist items, and notebook data.
- `src/styles.css` contains the base layouts; `src/refresh.css` defines the color palette, page accents, and interaction states.
- `src/components/Reveal.tsx` provides scroll entrance motion and respects reduced-motion preferences.
- `src/readability.css` sets the larger site-wide text scale. Lesson readers can choose 100–130% text size with the A- / A+ controls; that preference is saved in LocalStorage.

There is no account or backend. Data is stored in this browser's LocalStorage. Clearing browser data or switching devices will remove that progress. The storage hook and lesson registry provide clear integration points for a future account and content service.

## Adding a lesson

1. Add metadata to `lessons` in `src/content/registry.ts` and set `available: true` when it is ready.
2. Create a content file following `src/content/week01.ts`. Divide it into sections with stable IDs and typed blocks. Keep Lesson 01 in its own file and page.
3. Import the new content file in the registry and set the metadata entry's `content` field. The lesson route reads that registry entry without further changes.
4. Add lesson-specific objectives to its registry entry and assessment questions to a content file. Wire the question set into `src/pages/Lesson.tsx` before setting the lesson available.

Lessons 02–07 contain labeled video placeholders. Replace a `{ type: 'video-placeholder', title, prompt }` block in `src/content/week01.ts` with `{ type: 'youtube', id: 'VIDEO_ID', title, caption }` once you choose a video. Use only the ID after `youtu.be/` and before any `?` in the URL.

`docs/LESSON_TEMPLATE.md` provides a copyable content outline.

## Assets and attribution

The images in `public/images` are original AI-generated editorial assets produced for this project with OpenAI image generation. They are conceptual visuals, not documentation of actual devices or research results. Technical diagrams and demo illustrations are original code and CSS assets. DM Sans and Poppins are bundled locally under the SIL Open Font License. See `docs/ASSET_MANIFEST.md` for the full manifest.

## Accessibility and performance

The site uses semantic headings, labeled controls, keyboard-operable buttons, readable contrast, and reduced-motion preferences. The 3D models load only when requested, and both 3D demos show a static explanation when WebGL is unavailable. The deployed seat model is a small extract from the user-provided source scene.
