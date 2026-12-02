# Authoring practice games

This is one person's training app. Quizzes are source files. Coding agents may change the definitions, datasets, components and gameplay to implement the requested practice experience.

## Keep it concise

- UI copy should help the player navigate, answer or understand feedback. Use short labels and remove redundant descriptions, badges and instructions.
- Prefer direct, readable code. Reuse existing components and logic. Add abstractions only when they make the code simpler.
- Keep README text, descriptions and comments brief.

## Start with the learning task

Identify what the player sees, what they must recall or select, how to judge the response and what to review afterward. Inspect the shipped formats in `src/formats` and definitions in `src/quizzes`. Reuse a format when its interaction fits. Change an existing format when the requested variation belongs on the same board. When the mechanics need a different board or input model, implement a new format for that request. For a future crossword, for example, design the grid and clue interaction when the crossword is requested.

## Worked examples

- **Country atlas.** Geography definitions pair a region with a typing or clicking interaction. The region controls the roster and map asset. Typing accepts a country's aliases and highlights its stable ID. Clicking uses the same shapes to judge the selected ID. To change accepted names, update the data generator, regenerate the checked-in data, and exercise ambiguous prefixes and repeats.
- **Periodic table.** Chemistry shares one board across its quizzes. Name → symbol sets `prompt: "name"`, `cell: "symbol"` and `showNumber: true`. The reverse swaps the first two fields. The family mode uses `cell: "family"`, checks a family ID, and reveals the prompted element in its own cell. Add related table variants by extending this definition and renderer together. Keep element IDs stable and expose only the intended fields in the cell and its accessible label.

## Integrate a quiz

1. Give the definition a stable slug, subject, title and mode. Add it to the catalog in `src/quizzes/index.ts` and expose it on the appropriate topic page. Each definition resolves at `/quiz/<slug>`.
2. Keep domain behavior with its format. The shared player handles the active round, completion, review and replay. A genuinely different game may extend the player contract to suit its mechanics.
3. Give reviewable items stable IDs. Preserve saved quiz slugs and IDs when changing labels. Completed rounds use one local-storage entry per round. Retry scores are separate from full-round personal bests.
4. Keep runtime assets in the project. Record the source and license for new data in the README.
5. For click-based games, advance immediately and leave persistent correct/incorrect feedback on the board. Mark the prompted item red on a miss. Keep the clicked distractor’s identity out of live feedback. Leave the clicked distractor available and prevent completed items from being selected again. Avoid native text selection on boards and preserve keyboard focus. Check a correct answer, an incorrect or skipped answer where applicable, early finish, full completion and a retry after reload. Check both phone and desktop layouts. Run `npm run check`, `npm run typecheck` and `npm run build`.

Deploy only when requested.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
