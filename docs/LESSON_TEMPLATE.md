# New lesson template

Add metadata to `src/content/registry.ts`, then create `src/content/lessonXX.ts`:

```ts
import type { LessonSection } from './lesson01';

export const lessonXX: LessonSection[] = [
  {
    id: 'stable-section-id',
    eyebrow: '01 / Topic',
    title: 'A clear chapter title',
    lead: 'One sentence explaining why this matters.',
    blocks: [
      { type: 'text', heading: 'What is it?', body: ['Original paragraph.'] },
      { type: 'callout', heading: 'Keep in mind', body: 'A key distinction.' },
      { type: 'activity', heading: 'Try it', steps: ['First step.', 'Second step.'] },
      { type: 'references', heading: 'Further reading', items: [
        { label: 'Source title', url: 'https://example.org', note: 'Why this is useful.' }
      ] },
    ],
  },
];
```

Supported block types are `text`, `markdown`, `image`, `video`, `video-placeholder`, `youtube`, `diagram`, `demo`, `comparison`, `cases`, `activity`, `callout`, `expander`, `checkpoint`, and `references`. Use `{ type: 'video-placeholder', title: 'Suggested video', prompt: 'What learners should look for.' }` until a video is selected. For YouTube, use `{ type: 'youtube', id: 'VIDEO_ID', title: 'Video title', caption: 'Viewing prompt.' }`; the ID is the part after `youtu.be/` and before `?`. Import a Markdown file with `?raw` for the `markdown` block. The lightweight Markdown renderer supports paragraphs, third-level headings, and bold text. Store image assets locally and record their attribution in `docs/ASSET_MANIFEST.md`. Give each section a stable ID so the table of contents can link to it. Keep claims clear, distinguish research questions from findings, and cite primary sources where possible.
