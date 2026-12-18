# Rules for coding agents working in this repository

## Who does what

- Claude writes and reviews the app code, cuts and fits art, and is the only one who releases.
- Other agents (ChatGPT/Codex) may open pull requests. Keep each PR to one subject.
- Only one AI edits at a time. While Claude is running a sprint, do not merge app PRs.

## Releasing

- Releasing to Aetheria is Claude's job only, after Claude has reviewed every change on `main`.
  Do not edit `rnw4512-dev/Aetheria` (its `sync-upstream.yml`, `UPSTREAM_COMMIT`, `README.md` or `app/`)
  and do not run its publish workflows. Its release workflow refuses approvals that were not reviewed.

## Code

- App code lives in `app/`. Run `npm run check`, `npm test`, `npm run format:check` and, for UI work,
  `npm run test:browser` before opening a PR. `npm run format` fixes formatting.
- Courses are data: add course content under `app/src/core/` and register it in `app/src/core/courses.ts`.
  Screens take a `Course`; do not copy a screen for a new course.
- `current-site/` is frozen. Never delete or reset learner saves. Never commit secrets.
