# Nagrik

A bite-sized lesson app for building civic sense and learning the everyday rules people in India are expected
to follow, for everyone's safety and peace of mind.

You travel a road of kilometre-stone lessons. Each lesson is seven quick questions; every answer comes with the
rule, the human reason behind it, and the law or authority it rests on.

## What it covers

Eight stretches, 24 lessons, 168 questions:

1. On the road
2. On foot and in transit
3. Clean streets
4. Quiet and clean air
5. Shared spaces
6. Emergencies and helping
7. Digital good sense
8. Citizen's rights and duties

Question types: multiple choice, true or false, "what would you do?" scenarios, fill the blank, match the pairs
and put in order. Three wrong answers ("challans") end a lesson; missed questions return in a revision round.
Points, stars, a daily goal and a day streak keep the habit going.

## Run it

There is no build step and no dependency to install. Serve the folder with any static web server:

```
python -m http.server 8765
```

Then open http://localhost:8765. Opening `index.html` straight from disk also works in most browsers.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | Styles, light and dark themes |
| `app.js` | Lesson path, quiz engine, progress |
| `content.js` | All lessons and questions |
| `tools/validate-content.js` | Checks the content format and reports what changed |
| `law-updates.md` | Log of legal checks and corrections |
| `.claude/commands/update-laws.md` | Instructions for the weekly legal check, run with Claude Code |

Progress is saved in the browser's local storage. When the page runs as a Claude artifact it also saves to the
signed-in viewer's private record; on any other host that part is skipped.

## Editing content

`content.js` sets `window.NAGRIK_CONTENT = { units: [...] }`. Each unit has an `id`, `title`, `blurb` and
`lessons`; each lesson has a `title` and `questions`. A question has a `type`, `prompt`, `explain` and `source`,
plus:

- `mcq`: 4 `options`, `answer` is the index of the correct one
- `scenario`: 3 `options`, `answer`
- `fill`: a `prompt` with one `___`, 3 or 4 `options`, `answer`
- `tf`: `answer` is 0 for true, 1 for false
- `match`: 4 `pairs` of `{ left, right }`
- `order`: 4 `steps` in the correct order

Saved progress is keyed by unit id and lesson position, so change questions in place; do not reorder or remove
lessons. After any edit, run:

```
node tools/validate-content.js content.js
```

## Accuracy

The content summarises central laws and widely accepted good practice in India, checked against official sources
such as India Code, the e-Gazette, ministry sites and PIB. `law-updates.md` records what was checked, what
changed and what could not be confirmed. Fines and local rules differ between states and cities, and laws change.
This is a learning aid, not legal advice. If you spot an error, please open an issue with a link to the official
source.

## Rights

Copyright (c) 2026 Nagrik contributors. All rights reserved. The source is published for reading and review;
no licence to reuse, modify or redistribute it is granted.
