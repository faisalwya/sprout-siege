# Sprout Siege

Pixel-art tower defense. Bugs march a trail toward the Great Sprout; you plant
garden-themed towers to stop them. Owner: Faisal.

Full context lives in `SPROUT-SIEGE-BRIEF.md`. Read it before any design
change. `README.md` lists which file decides what. When files disagree:
Faisal's message in the session wins, then this file for process, the brief
for design, the roadmap for scope. Brief section 3 decisions 1 to 14
(settled) and section 4 (rejected ideas) are closed: do not re-propose
anything listed there without a new reason. Decisions 15 to 21 are taste
calls about the v34 look: Faisal can reopen them whenever he likes, so
build on them without hard-coding them as permanent.

## Layout

| Path | What |
|---|---|
| `index.html` | The current build. This is what gets deployed. |
| `versions/sprout-siege-vN.html` | Every numbered version, kept so any can be reverted to. |
| `labs/` | Throwaway mockups used to settle visual questions. |
| `tools/smoke.js` | Headless test: plays all 15 waves in Chromium, fails on any error. |
| `tools/sim.js` | Balance simulator: plays the campaign headless with simple players and reports how far they get; tries changes side by side with `--try`. `npm run sim`. |
| `tools/sprite/` | Sprite pass tools: cleanup, contact sheet, master palette, and their own test (`npm run sprite:test`). See its `README.md`. |
| `assets/` | Art source as PNG sheets, inlined into `index.html` by the embed script. Arrives with roadmap C4. |
| `SPROUT-SIEGE-BRIEF.md` | Design brief, decisions, lessons, version map. |
| `WORKFLOW.md` | Plain-language guide to syncing, branches and avoiding conflicts. |
| `ROADMAP.md` | The four pillars, and what each upcoming version contains and when it's done. |
| `docs/roadmap-history.md` | Roadmap sections of shipped versions, moved out of the roadmap. |
| `docs/tower-session-kit.md` | The one page Faisal takes to the external tower design session, with its pictures in `docs/tower-kit/`. |
| `docs/sprite-framework.md` | How image-model sprites get into the game: pilot, cleanup, gates, checklist. |
| `docs/playtest-notes.md` | Log of real runs: how each ended, what felt good, annoyed, confused. When Faisal reports a run, add a row. |
| `docs/review-2026-11-17.md` | Whole-project review: where each pillar stands, proposals, best practices, pitfalls. A snapshot. |

## Hard constraints

- **One self-contained HTML file is what ships.** No dependencies, no
  external requests: the game never loads a file from `assets/` or anywhere
  else. Art is char-row sprites or data URIs inside the file.
- **One build step is allowed: the embed script** (15 Nov 2026). Art may
  live as PNG sheets in `assets/`; a small script inlines them into
  `index.html` as data URIs. Nothing else gets a build step. The script
  arrives with roadmap C4; see brief decision 25.
- **Primary target: iPhone 15 Pro, landscape** (852x393 pt, DPR 3). Desktop
  must stay usable.
- **Pixel art at 2x** (since v34): game logic runs in 320x144 units with
  16-unit tiles; art is drawn on a 640x288 canvas (`ART_RES=2`), so a tile is
  32 art pixels. Integer-scaled where it costs under 5% of size.
- **Art may be drawn in code or imported** (15 Nov 2026). Image-model
  sprites (ChatGPT, Claude) are allowed as the actual art once cleaned up to
  the 2x pixel grid and embedded in the file (char-rows or data URIs, never
  a link). Animations become frame strips. Hand-drawn touch-ups are a late
  nice-to-have. See brief decision 18 and `docs/sprite-framework.md`.
- **All in-play UI is painted on the canvas.** No DOM over the playfield.
- **No em dashes** anywhere: UI copy, comments, docs, commit messages.

## Sync with GitHub (every session)

Faisal is new to git: run the git commands yourself, explain in plain words,
and follow `WORKFLOW.md`.

- **Start:** fetch and pull `main` before touching anything. If the working
  copy has uncommitted changes or has diverged, stop and tell Faisal before
  doing anything else.
- **One change in flight.** If an unmerged branch or open PR touches
  `index.html`, say so before starting new edits to it. Art is not a
  parallel track: anything that touches `index.html` queues, sprites
  included.
- **Versions go through a branch.** Any change to `index.html` is made on a
  branch named `vN-short-name`, previewed, and merged by Faisal through a pull
  request, whether the session is local or in the cloud. Doc-only edits may
  go straight to `main`.
- **Finish:** commit and push. Never leave work only in a local copy or a
  cloud container.
- Never force push, rewrite pushed history, or delete `.git`.
- On a conflict, show both sides and ask which to keep. Don't pick silently.

## Making a new version (every time)

0. "Make vN" means build the vN section of `ROADMAP.md`. Do only what it
   lists; note anything else you spot under a later version instead. Name
   the pillar (Look, Play, Feel, Tech) and the open question the version
   answers; cleanup or preparation that answers none says so and stays
   small.
1. Edit `index.html`.
2. Bump the version label: `const VERSION` near the top of the script.
3. Run `npm test`. It must print all PASS. Then look at the screenshots in
   `tools/out/`: render before judging, never reason about pixels blind.
4. Copy `index.html` to `versions/sprout-siege-vN.html`.
5. Update the brief: version map row, and any decision that was settled or
   rejected along the way.
6. Tick the version's box in `ROADMAP.md` and move its section to
   `docs/roadmap-history.md`.
7. Commit as `vN: one-line summary`. In the pull request, attach or describe
   the screenshots so Faisal can review from his phone.

## Gotchas that have each cost a version

- A crash can hide behind valid syntax. Always run the smoke test.
- The 3x5 `GLYPH` table has digits, A to Z and `+ - / % ? : . , !`. Anything
  else draws blank: add a glyph before using it. Measure text with `textW()`.
- Grass colour is per season (`P5_PAL[..].g1`). Never reuse it for foliage
  or anything that must stand out from the ground.
- In the background painter, a pixel past the canvas edge must be dropped,
  not wrapped (`lp()` checks bounds). Wrapping put a map 2 pine behind the
  dock on the opposite edge.
- A sprite canvas carries its scale in `_s` (2 for native 2x art). The
  `drawImage` wrapper divides by it when called with only a position, so
  callers keep using game units; size sprites with `gw()`/`gh()`, not
  `.width`. A 2x sprite without `_s` draws at double size.
- The smoke test taps in game units: it divides the canvas size by
  `ART_RES` before mapping. If the art scale changes, export it to the test.
- Don't use `globalCompositeOperation='source-atop'` over an opaque
  background; it tints a square.
- Plot geometry (`BED_*`, `TOWER_DY`, `PIP_Y`) is the single source of truth
  for spacing, tap targets and button keep-out. Change it together with the
  drawn footing and feedback soil, never separately.
- Buttons are hit-tested from `G.btns` and drawn last. Guard clause order in
  `doAction` matters.

## Testing on a phone

`index.html` on `main` is what deploys: GitHub Pages serves it at
https://faisalwya.github.io/sprout-siege/ and Netlify at
https://sprout-siege.netlify.app, so merging a pull request puts it live on
both. Before merging, publish the branch's `index.html` as a private Claude
artifact and send Faisal the link so he can play it on his iPhone. After
merging, test on the real iPhone through the live URL, not a local file.
