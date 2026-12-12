# Roadmap

Rewritten after the critique session (15 Nov 2026) from Faisal's decisions.
Each entry is one focused change, small enough to review on a phone. Work
them in order, **one at a time**: anything that touches `index.html` queues
behind whatever is in flight, art included. When an entry ships, tick its
box, move its section to `docs/roadmap-history.md` and move anything left
over to a later entry.

Shipped sections (v30 to v34) are in `docs/roadmap-history.md`.

**1.0 means:** four maps, one per season (spring, summer, autumn, winter),
with final art, balanced, progress saved, installable on iPhone, deployed.
Carried over from the old definition: played by five people. Not in 1.0:
more than one map per season, the theme switch, endless-mode tuning, audio
unless it is placed below before then.

---

## Decisions (Faisal, 15 Nov 2026)

1. **Four pillars, not eight:** Look, Play, Feel, Tech. Each holds one open
   question, and a version must answer one.
2. **Story is not a pillar or a version.** It is a half-page note written
   after the map 1 slice, grown out of playing it.
3. **1.0 is four maps, one per season.**
4. **Order:** copy fixes, sprite pilot (Gnome family, 7 stages), map 1
   finished as a vertical slice (all towers, bugs, the Sprout final), save
   and install, balance, maps 2 to 4.
5. **Art is no longer a parallel track.** Anything touching `index.html`
   queues: one change in flight.
6. **Embed script allowed.** Art lives as PNG sheets in `assets/` and a
   small script inlines them into `index.html` as data URIs. The shipped
   game stays one self-contained file.

**Added 16 Nov 2026** (pulse check, Faisal):

7. **The tower characters are open.** Gnome, Sprinkler, Zap Lamp and
   Beehive are placeholders, not the designs to refine. What each tower is
   gets settled in an external ChatGPT session, from `docs/tower-session-kit.md`.
8. **The four jobs are fixed:** workhorse, soaker, chainer, swarm, each
   leveling 1 to 3 and forking to 5. An idea that needs a different power
   comes back to a Code session first.
9. **One palette for every tower, on spring ground, for now.** The palette
   is set from the designs Faisal picks, not from today's towers. Season
   variations are a later pass.
10. **Explore first, produce second.** Level 1 ideas for the four jobs,
    tried in the game on the phone, before anyone draws 7 stages. The
    sprite plumbing (C4) waits until picks have survived that.

**Faisal's priorities** (15 Nov 2026) still stand and explain the order:
art, style and design first; UI and UX slight improvements; mechanics and
story later, with the story growing out of playtesting.

## Pillars

Every version names its pillar and the question it answers. When a question
is answered, write the answer in the brief and give the pillar its next
question. A version that answers nothing is cleanup or preparation: say so
in its entry and keep it small.

| Pillar | Covers | Open question now | Answered by |
|---|---|---|---|
| **Look** | Art rules (references, resolution, palettes, light, outlines, proportions) and all art: towers by stage, bugs, the Sprout, ground and props, UI skin, effects | Who are the four towers, and does image-model art of them hold up in the game on the phone? | The tower session, then v35 tower tryout |
| **Play** | Rules, towers and forks, economy, enemies, waves, map layouts, balance | Is one finished map fun to replay, challenging but fair? | v36 map 1 slice, then v38 balance |
| **Feel** | Controls, tap targets, feedback, readability, screens and copy, sound | Can you place and upgrade a tower without fighting the controls or guessing the numbers? | C3 |
| **Tech** | Engine, 2x rendering, art pipeline, file size, save, install, tests, deploy | Can art live as PNG sheets in `assets/` while the game ships as one file inside a size budget? | C4, once tower picks exist |

The four questions are worded by Claude from the decisions above. Faisal:
reword any that miss what you meant.

**Process** is the spine, not a pillar: branches, previews, numbered
versions, tests, these docs.

The old eight map across like this: Art direction and Art production are
Look; Game design and Level design are Play; UX and game feel and Audio are
Feel; Technical is Tech; World and story is the note in decision 2.

---

## Now

C0 to C4 were set by Faisal on 15 Nov; the order changed on 16 Nov (C4 on
hold, the tower session added). One at a time. The numbers for C3 and C4
(v34.2, v34.3) are Claude's suggestion; C1's is Faisal's.

**Order now:** C3, while Faisal holds the tower session; then the tower
tryout (v35); then C4 and the full stages for the picks that survive.

**Done:** C0 (docs, 15 Nov), C1 (v34.1, stale copy) and C2 (sprite tools,
`tools/sprite/`). Their sections are in `docs/roadmap-history.md`.

### C3: v34.2, placement snap and next-level stats [ ]

Feel. Answers: can you place and upgrade without fighting the controls or
guessing the numbers?

1. **Snap instead of refusing.** When a placement tap lands on a spot that
   is not legal, move it to the nearest legal spot within a few units and
   arm that. Only if nothing legal is that close does it refuse. "No room
   there" goes away for near misses.
2. **Next-level stats in the upgrade plaque,** so the price buys something
   you can read before you pay. It must still fit the two-line plaque band
   (brief decisions 11 and 12) on all three maps.

**Done when:** `npm test` all PASS, with a new check that a tap just
inside the trail edge arms a legal spot; plaque screenshots for all four
families checked; **Faisal plays the preview on his iPhone before
merging.**

### Tower session (Faisal, outside the repo) [ ]

Look. Not a version. Faisal explores in ChatGPT what each of the four
towers is, at level 1 only, using `docs/tower-session-kit.md` and the three
pictures in `docs/tower-kit/`. He brings back up to three PNGs per job, the
prompts that made them, and which he prefers.

**Done when:** there is at least one candidate picture for each of the four
jobs in a Code session.

### Order from 12 Dec 2026

Faisal accepted all seven proposals of the 17 Nov review (R1 to R7, from
`docs/review-2026-11-17.md`). This is the order now; it replaces the
"Order now" line above. Numbers from v36 on are provisional.

| # | Step | Who | Touches the game file |
|---|---|---|---|
| 1 | R1: three full runs, logged | Faisal | No |
| 2 | R2: balance simulator | Claude | No |
| 3 | Tower session | Faisal | No |
| 4 | v35: tower tryout | Both | Yes |
| 5 | v36: information and feedback (R3) | Claude | Yes |
| 6 | v37: sprite plumbing (was C4) | Claude | Yes |
| 7 | v38: first tower at all stages, and the bugs (R4); then decide R7 | Both | Yes |
| 8 | v39: the other three towers at all stages | Both | Yes |
| 9 | v40: map 1 slice finished, then the story note | Both | Yes |
| 10 | Five people play map 1 (R6) | Faisal | No |
| 11 | v41: save and install | Claude | Yes |
| 12 | v42: armor and balance, with the lives spiral (R5) | Both | Yes |
| 13 | v43: maps 2 to 4 | Both | Yes |

Steps 1 to 3 can happen in any order and at the same time: none touches
`index.html`.

### R1: Three full runs (Faisal) [ ]

Play. Not a version. Play three whole runs on the phone, from the title to
a win or a loss, and add a row per run to `docs/playtest-notes.md` (or say
"log a run" to Claude). Best before the tower session, so what you learn
can shape what you ask for.

**Done when:** three rows in the playtest notes.

### R2: Balance simulator [x]

Play. Answers part of "is it challenging but fair?" with numbers instead of
guesses. `tools/sim.js` plays the campaign headless many times with a few
kinds of simulated player and reports how far each gets, lives lost per
wave and gold left per map. It can also try a change without editing the
game ("what if starting gold were 170?"), so later balance decisions are
compared on numbers first. No game file touched. Was step 2 of the old
armor and balance version.

**Done when:** `npm run sim` prints a readable report; it has run on the
current game; the first numbers are written in the brief.

**Shipped** (12 Dec 2026): `tools/sim.js`, four simulated players, what-if
changes with `--try`, and `--fresh` to judge each map on its own. First
numbers are in the brief, section 5. Headlines: sensible play is roughly on
target; the map 1 boss gets through in every run; coins pile up on maps 2
and 3; the proposed armor change makes the game harder, not easier.

---

## After that, in order

Each is written up in full when it is next.

### v35: Tower tryout [ ]

Look. Answers: who are the four towers, and does image-model art of them
hold up in the game on the phone?

1. Clean Faisal's level 1 candidates with `tools/sprite/clean.js`, palette
   left loose (no lock yet), and make a contact sheet on spring ground.
2. Put the picks in as the four base towers, in numbered previews, and
   Faisal plays them on the phone. Levels 2 and 3 keep the same sprite and
   the forks keep today's art for now.
3. Faisal picks one design per job, or sends a job back for more ideas.
4. Lock the master palette from the picks.

If nothing imports cleanly after three tries on a design, the fallback is
the v34 route: keep the picture as reference and redraw it in code.

**Done when:** four level 1 towers Faisal is happy with are in a preview he
has played.

### v36: Information and feedback (R3) [ ]

Play and Feel. Answers: can you plan a wave, and do your actions feel like
they land? Small changes that change a run more than any sprite.

1. **Next wave** shown beside GO: the bugs it holds and how many.
2. **Bug traits** shown where you meet them: armored, cannot be slowed,
   boss. A word on the plaque or a small mark on the bug.
3. **A visible moment on level up** and on the fork: a burst, a pop in
   size, a sound that rises with the level.
4. **Clearer hits and deaths:** a flash and a small burst that read at
   phone size.

**Done when:** `npm test` all PASS; Faisal plays a run and the playtest
notes say whether planning got easier.

### v37: Sprite plumbing (was C4) [ ]

Tech. Answers: can art live as PNG sheets in `assets/` while the game ships
as one file inside a size budget? Waits for v35: if importing fails, most of
this would be wasted.

1. **Art chosen per stage:** L1, L2, L3, A4, A5, B4, B5 (today levels 1 to
   3 share one sprite and each fork has one).
2. **Sheet loader:** rows are stages, columns are frames.
3. **Frame timer** for idle and attack frames.
4. **Embed script:** inlines the PNG sheets in `assets/` into `index.html`
   as data URIs. The version routine in `CLAUDE.md` gains the step; the
   smoke test reports the file size against a budget (suggested: under
   500 KB).
5. **Proof:** tinted copies of today's sprites run through the whole path,
   so each stage is visibly a different sheet cell. No new art.

**Do not assume the tower canvas stays 36x48.** Canvas size and feet anchor
come from the sheet's data, per family or per stage.

**Done when:** `npm test` all PASS; a screenshot shows all 7 stages of one
family drawing from a sheet; `index.html` makes no external request and
its size is reported.

### v38: First tower at all stages, and the bugs (R4) [ ]

Look. The first picked tower drawn at every stage, following
`docs/sprite-framework.md` sections 3 and 5, played on the phone. The five
bugs redrawn at 2x in the same pass, with walk cycles and readable on the
grass (grub contrast is weak today): you watch bugs for most of a run.
Settle at the start: whether forks get a taller canvas than 36x48, and
which stages get idle motion.

**Then decide R7:** does every tower need 7 looks, or 3 (base and the two
forks) with a small added detail per level? Decide from how the first tower
felt to make and to play.

### v39: The other three towers at all stages [ ]

Look. One tower at a time, each played on the phone before the next, at
whatever number of looks R7 settled.

### v40: Map 1 as a vertical slice [ ]

Play and Look. Map 1 finished to 1.0 quality: all four towers, the bugs,
the Sprout final. Can be a run of numbered versions (v40, v40.1 and so on),
one in flight at a time. Answers: is one finished map fun to replay?

**Then the story note:** half a page, written after the slice is played.
What the Sprout is, why the bugs want it, what a year in the garden means.
Not a version.

**Then R6:** five people other than Faisal play map 1 from a link, each
with a row in `docs/playtest-notes.md`. Maps 2 to 4 wait for this.

### v41: Save and install [ ]

Tech.

1. **Save** to `localStorage` at each map start and on pause: map, wave,
   lives, gold, towers. A Continue button on the title screen. Wrap every
   storage call in try/catch.
2. **Web app manifest and icon** inlined as data URIs so the file stays
   self-contained and Add to Home Screen opens fullscreen.
3. **Add to Home Screen hint** for iPhone Safari users who are not
   installed yet.

### v42: Armor and balance, with the lives spiral (R5) [ ]

Play.

1. **Armor bug:** armor is a flat cut per hit, so small fast hits are
   gutted. Pollen Bloom loses 62% of its damage against the Grand Slug
   (armor 4), level 1 Sprinkler 44%. Proposal: armor becomes a percentage
   reduction (for example armor 4 = 30%). Show Faisal the before and after
   damage table before choosing.
2. **The lives spiral** (brief open item 12): a rough first map leaves the
   player weaker and poorer on the next. Compare in the simulator: a floor
   on arriving coins, a few lives back between maps, or lives reset per
   map with a score kept. Faisal picks by numbers, then by feel.
3. **Tune** with the cheapest levers first (enemy HP multiplier `m`,
   starting gold), then Deadeye range, checking each change in the
   simulator before the phone.
4. Faisal plays each map twice on the phone and says how it felt.

**Target:** a competent run finishes the last map with 8 to 15 lives left
(4 to 8 pods), challenging but fair.

### v43: Maps 2 to 4 [ ]

Play and Look. After R6. Summer and autumn brought up to the slice's
standard, and winter built (a palette exists, `WINTER_PAL`, but no map).
Layouts picked by Faisal from rendered mocks. Re-run the simulator after.

Then 1.0.

---

## The 17 Nov review proposals: accepted (12 Dec 2026)

All seven, as written in `docs/review-2026-11-17.md`. Where each landed in
the order above:

| # | Proposal | Lands in |
|---|---|---|
| R1 | Faisal plays three full runs and logs them | Step 1 |
| R2 | Build the balance simulator now | Step 2 |
| R3 | One version for information and feedback after the tryout | v36 |
| R4 | Bugs redrawn alongside the first tower's full stages | v38 |
| R5 | Soften the lives spiral, chosen with the simulator | v42 |
| R6 | Maps 2 to 4 wait for five outside players of map 1 | After v40 |
| R7 | Decide 7 looks or 3 per tower after the first full tower | End of v38 |

## Not placed in the order yet

From the old roadmap. Each needs a place (or a no) before 1.0; none starts
until Faisal slots it in.

| Item | Pillar | Was |
|---|---|---|
| UI kit at 2x: plates, buttons, price chips, icons, a 2x pixel font | Look | v38 |
| Tap areas at least 44 points, padded hit boxes (brief open item 8) | Feel | v38 |
| Bug outlines: re-test `BUG_OUTLINE` in play and settle | Look | v38 |
| Environment kit per season: trees, props, flowers | Look | art track 4 |
| Effects: shots, hits, placement mark (brief open item 6) | Look | art track 5 |
| Sound effects and music | Feel | parked |

## Later, after 1.0

- More maps per season (the garden year as 2 to 3 per season, or 12).
- `THEME` object (palette, sprites, names), then the theme switch (space
  and beyond).
- Hand-drawn touch-ups over the sprite pass: a late nice-to-have.
- ~~Sprout Lands pack.~~ Dropped: art is made for this game.
- Authored `plots` arrays predate the v32 maps; redo them if `'plots'` mode
  returns.
