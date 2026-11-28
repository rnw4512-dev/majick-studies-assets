# D669 source data

Run `node app/tools/extract-d669.mjs` from the repository root to regenerate these JSON files. The test compares the generated content against the frozen legacy files.

The catalog resolves through `current-site/courseManager.js` to the D669 seed and its complete question bank in `course-packs/d669-course.js`. Activity packs and video companions come from the D669 course packs and `lesson-activity-bank.js`. The document index points to seven supplied source transcriptions under `course-content/D669`. Supplemental Game Realm and hands-on banks are retained separately from course assessment data. Titles, question keys, answer explanations and provenance fields are copied without rewriting. Source URLs are retained as references, and nearby legacy asset paths remain provenance references rather than automatic art approvals.
