# Session context — restore from this file

This document is a self-contained dump of the conversation, design decisions,
architecture, and current state of the **Biden ecosystem network visualization**
project, sufficient for either you or a fresh Claude session to pick up cold.

It was generated at the end of a single Claude Code session on the branch
`claude/biden-network-visualization-6mW9S` of `inder/bama`.

---

## 1. Original task

The session was opened with a system instruction to build a network
visualization of the Biden administration's ecosystem on the branch
`claude/biden-network-visualization-6mW9S`. The repository was initially empty
except for a one-line `README.md`. Node 22 / npm 10 was available; Playwright
1.56.1 was preinstalled at `/opt/node22/bin/playwright` with Chromium at
`/opt/pw-browsers/chromium-1194/`. No GitHub MCP write access was needed for
the build itself; the remote `origin` is reachable for `git push`.

The user's framing was that the visualization should look and read like a
piece of editorial journalism (NYT/Bloomberg house style), not a technical
diagram. The analytical thesis was that the Biden White House was less an
Obama continuation and more a Biden creation.

## 2. Decisions agreed at the start

These were established explicitly in the conversation before any code was
written:

- **Tiered sourcing.** Government records (whitehouse archives, agency bios,
  congress.gov) for positions, dates, and prior-administration roles. Cited
  journalism (WaPo, NYT, Politico, Axios, CNN, NPR, CBS) for relationship
  edges and inferred influence shifts. Memoirs and on-the-record interviews
  for the same. Edges without a defensible citation URL would be **excluded**,
  not filled in.

- **~50 figures.** Inner circle, senior staff/comms, full Senate-confirmed
  cabinet plus key cabinet-rank roles (DNI, CIA, UN, USTR, EPA, SBA, OMB,
  Climate Envoy), and the DNC's chair tier. The final dataset has 53 people.

- **One pass: data and app together.** No data-first phase followed by a
  separate UI phase.

- **Quarterly snapshots, not monthly.** 17 quarters Q1 2021 → Q1 2025 was
  judged sufficient to render the influence-shift narrative without inviting
  per-month fabrication.

- **Influence-shift claims restricted to documented events.** Klain → Zients,
  the post-debate tightening, the withdrawal pivot, the Tanden rehabilitation
  arc, etc. — only inflection points with cited reporting. No "X's influence
  quietly grew" without a source.

- **Two-tier confidence labelling.** Patterns are tagged `data-derived`
  (verifiable from the positions and prior-admin data alone) or `inference`
  (drawn from cited reporting). The UI surfaces this tag.

- **Self-hosted React + Vite, no backend.** All data is static JSON in the
  app's public directory.

## 3. Roster (53 figures)

**Core / family**: Joseph R. Biden Jr., Jill Biden, Kamala Harris, Anthony
Bernal (Jill's CoS, named in 2024 reporting as part of the inner Politburo).

**Inner circle**: Ron Klain, Jeff Zients, Anita Dunn, Mike Donilon, Steve
Ricchetti, Bruce Reed, Jen O'Malley Dillon, Annie Tomasini, Catherine Russell,
Ted Kaufman, Antony Blinken, Jake Sullivan, Susan Rice, Neera Tanden, Brian
Deese, Lael Brainard.

**Press / comms / public engagement**: Jen Psaki, Karine Jean-Pierre, Kate
Bedingfield, Ben LaBolt, Cedric Richmond.

**Cabinet (Senate-confirmed)**: Janet Yellen, Lloyd Austin, Merrick Garland,
Deb Haaland, Tom Vilsack, Gina Raimondo, Marty Walsh, Julie Su, Xavier
Becerra, Marcia Fudge, Pete Buttigieg, Jennifer Granholm, Miguel Cardona,
Denis McDonough, Alejandro Mayorkas.

**Cabinet-rank / special**: Avril Haines, William Burns, Linda
Thomas-Greenfield, Katherine Tai, Cecilia Rouse, Jared Bernstein, Isabel
Guzman, Shalanda Young, Michael Regan, John Kerry.

**DNC**: Jaime Harrison, Sam Cornale, Mary Beth Cahill.

The deliberately-omitted-but-mentioned: **Bob Bauer** (Biden's lawyer,
described in reporting as a tier-2 advisor adjacent to the Politburo).
Excluded because his role doesn't have a corresponding gov-listed position
to anchor the dates.

## 4. Architecture

```
bama/
├── README.md
├── docs/
│   ├── README.md              ← screenshot tour
│   ├── SESSION-CONTEXT.md     ← THIS FILE
│   └── screenshots/           ← 8 PNGs from headless Chromium
└── app/
    ├── index.html
    ├── package.json
    ├── tsconfig.{,app,node}.json
    ├── vite.config.ts
    ├── eslint.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── data/
    │       ├── people.json         ← 53 figures with bios + priorAdmin + citations
    │       ├── positions.json      ← 37 positions with succession tenures
    │       ├── relationships.json  ← 51 weighted, typed, cited edges
    │       ├── events.json         ← 25 cited influence inflection points
    │       └── patterns.json       ← 11 cross-cutting findings (data-derived | inference)
    ├── scripts/
    │   └── screenshots.cjs    ← Playwright capture script
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css           (base reset)
        ├── data.ts             (fetch loader)
        ├── types.ts            (TS types for the dataset)
        ├── styles/app.css      (editorial NYT-style CSS)
        ├── utils/
        │   ├── snapshot.ts     (QUARTERS array, presentPersonsInQuarter, eventsInQuarter)
        │   ├── narratives.ts   (QUARTER_TITLES + NARRATIVES — user-edited; preserve)
        │   └── genealogy.ts    (lineagesFor, hasLineage, peopleByLineage)
        └── components/
            ├── FilterBar.tsx
            ├── SuccessionTable.tsx
            ├── QuarterSlide.tsx
            ├── NetworkGraph.tsx       (react-force-graph-2d wrapper)
            ├── PersonPanel.tsx        (slide-over with bio, ancestry, edges)
            └── Patterns.tsx
```

### Key data-shape decisions

- **`Person.priorAdmin`** is an array of `{ admin, role, startYear, endYear,
  citation? }`. Admin enum is `obama | clinton | carter | obama-biden-vp |
  other`. Carrying multi-administration history per person is the basis of
  the lineage filter.
- **`Position.tenures`** is the succession chain. Each tenure has a
  `personId`, dates, optional `confirmed` and `reportsTo`, and a citation.
  The component `presentPersonsInQuarter` walks tenures and tests against the
  last day of the quarter.
- **`Relationship`** has `source`, `target`, `type`, `weight (0–10)`,
  `description`, `citation`, optional `startYear`. Weight rubric: 10 family /
  forty-year aide; 8–9 multi-decade aide / co-architect; 5–7 co-administration
  service; 3–4 weaker political ally. Default UI threshold is 5.
- **`InfluenceEvent.direction`** is `rising | falling | pivot | departure |
  arrival`. Each event lists `personIds` and a citation.
- **`Pattern.evidenceType`** is `data-derived | inference`. Citations array.

### Key UI decisions

- **17 quarter slides** (Q1 2021 → Q1 2025), each with editorial title from
  `QUARTER_TITLES` + narrative paragraph from `NARRATIVES` + per-quarter event
  list with source links + force-directed network filtered to that quarter.
- **Sticky filter bar** with edge-weight slider (default 5) and lineage select
  (all / Obama-Biden VP / Obama / Clinton / no prior admin).
- **Network graph**: force-directed, 1440px-rendered approximate width 720px
  in column layout. Nodes colored by `layer` (inner=#14213d navy,
  support=#4d6a91 dusty blue, cabinet=#6e7a3a olive, dnc=#8a3a3a brick).
  Node radius scales with weighted degree. Labels use last name with `Jr./III`
  stripped, special-casing Jill Biden ("Jill") and O'Malley Dillon
  ("O'Malley Dillon") so the two Bidens are distinguishable.
- **Hide isolated nodes**: people with no qualifying edges that quarter are
  omitted from the graph, since the editorial intent is the relational
  ecosystem (the org chart is in the succession table). Caveat to the reader
  is in the legend.
- **Person panel**: slide-over scrim with bio, lineage pills, prior-admin
  roles, position tenures, every cited relationship, citations.
- **Patterns section**: 11 findings, tag color-coded (navy `data-derived`,
  amber `inference`).

## 5. Sourcing notes / honest caveats

- Citation URLs are real-world canonical pages (Biden whitehouse archives,
  state.gov 2021–2025 paths, treasury.gov, dol.gov, dhs.gov, cia.gov, etc.,
  plus DNC, plus journalism URLs verified via WebSearch where I had specific
  doubt). I did **not** WebFetch every URL to confirm a 200. Agency leadership
  pages occasionally move after administration handoffs; the
  `2021-2025.state.gov` and `bidenwhitehouse.archives.gov` URLs are the most
  durable.
- Where Wikipedia is the most defensible single source for a multi-sourced
  biographical fact (e.g. Donilon advising Biden since 1981), I cite
  Wikipedia rather than fabricate a primary URL I'm not confident in. This is
  honest tertiary-source labelling, not source-laundering.
- The 51-edge relationship dataset is intentionally conservative. It could be
  roughly doubled with another pass of journalism searches (Politico's Biden
  inner circle profiles, NYT's "Inside the Withdrawal" series, Tapper &
  Thompson's *Original Sin*).
- The "Politburo" cluster (Donilon, Ricchetti, Reed, Bernal) is sourced to a
  single Axios scoop dated 2024-07-12. Strengthening it to multiple
  independent reports would harden the inference.
- I did not include sub-cabinet figures, ambassadors beyond UN, or White
  House office heads below DPC/NEC level. The roster stops at the senior
  layer because adding 200 more thinly-cited figures would dilute the
  relational signal.

## 6. Build / run

```bash
cd app
npm install            # 154 packages including react-force-graph-2d, d3-force
npm run dev            # http://localhost:5173
npm run build          # static output to app/dist (verified passing, ~401KB JS gzip 129KB)
npm run lint
```

To regenerate screenshots from the running dev server:

```bash
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers \
  /opt/node22/bin/node scripts/screenshots.cjs
```

The script uses the system-installed Playwright (`/opt/node22/lib/...`) via
`NODE_PATH` so we avoid local install of the chromium binary. On a normal
desktop, just `npm install -D playwright && npx playwright install chromium`
and remove the NODE_PATH header from the script.

## 7. Conversation history (compressed)

Approximate turn-by-turn:

1. **System** opened with task on branch
   `claude/biden-network-visualization-6mW9S`. Repo had just `README.md`.
2. **Assistant** outlined three high-level tradeoff axes (sourcing rigor,
   scope, build phasing) and asked the user to pick.
3. **User** selected: tiered sourcing, ~50 figures, one-pass build.
4. **Assistant** confirmed plan with caveats: every citation URL stored;
   uncited edges dropped (not flagged); quarterly snapshots not monthly;
   influence claims tied to specific cited events.
5. Repo verified clean. Vite + React + TS scaffolded into `app/`, with
   `react-force-graph-2d` and `d3-force` installed.
6. Data files written sequentially: `people.json`, `positions.json`,
   `relationships.json` (preceded by one batch of WebSearches to anchor
   the strongest Donilon / Klain / Sullivan-Blinken / Ricchetti citations),
   `events.json`, `patterns.json`. Anthony Bernal added mid-stream after
   Politburo reporting was confirmed.
7. Types, utilities (snapshot, narratives, genealogy), CSS, and React
   components written. (Some component files appeared to have been created in
   sub-turns that were context-compressed before the full conversation
   visible to the assistant; those files were re-read and verified rather
   than rewritten.)
8. **User edit**: `narratives.ts` was modified to add a `QUARTER_TITLES`
   record giving each quarter slide a short editorial title. Assistant wired
   it into `QuarterSlide` via `App.tsx`.
9. `npm run build` passed clean. Cross-reference check confirmed no orphan
   IDs across the five JSON files.
10. Commit `342a03f` with the full app. Push to origin succeeded.
11. **Stop hook**: index.html title was still "app". Fixed → commit
    `a9a60fb` → push.
12. **User**: "Can I see the app?" Assistant started dev server. **User**:
    "I don't have access to your localhost." Assistant offered three options:
    pull and run locally, deploy to a static host, or take screenshots.
    **User chose screenshots.**
13. Local Playwright install failed (no network for browser download).
    System Playwright + Chromium was found at `/opt/pw-browsers/`. Wrote
    `scripts/screenshots.cjs` using `NODE_PATH` to require the system
    `playwright`.
14. First screenshot pass revealed graph layout problems: isolated cabinet
    nodes drifting to the canvas edges, legend overlapping the cluster,
    labels too small. Fixes applied: hide nodes with no edges; default
    threshold 5; bigger labels with white pill background; legend moved to
    bottom-left, smaller, `pointer-events: none`; stronger d3 charge; fixed
    `Jr.` suffix grabbing for Biden's label; special-cased Jill and
    O'Malley Dillon names. Re-screenshot. Result: legible relational
    structure, visible Politburo cluster around Biden in 2024.
15. `docs/README.md` written as a screenshot tour. Commit `c754613` →
    push. Tree clean.
16. **User**: "Push to GitHub. Also upload the prompt and everything in your
    context to GitHub." → this file.

## 8. Open follow-ups

In rough priority order if you want to keep going:

1. **Citation verification pass.** Run a script that HEAD-checks every URL in
   the five JSON files; replace any 404s with archive.org snapshots or
   alternate primary sources.
2. **Expand relationships.** Target ~100 cited edges total. Particular gaps:
   Harris's staff (Tina Flournoy, Lorraine Voles, Sheila Nix); cabinet
   pairings (Yellen-Brainard at Treasury/Fed; Buttigieg-Landrieu on
   infrastructure); the Klain-Zients 2020 transition co-chair partnership.
3. **Add Bob Bauer** as a tier-2 advisor; his role is well-documented in
   *Original Sin* and Politico/NYT coverage of the special counsel response.
4. **Static deploy.** A GitHub Actions workflow that builds `app/` and
   publishes `app/dist/` to GitHub Pages would let `inder/bama` be browsed
   live without a local checkout.
5. **Quarter timeline navigation.** A sticky strip with the 17 quarter chips
   that scrollspies the active section; clicking jumps to that quarter.
6. **Person-centric view.** Click a node, then optionally enter a
   "person-centric" mode that shows only that person's edges across all
   quarters, with a small chart of their tenures.
7. **Lineage view as a separate section.** A genealogy diagram showing how
   the inner circle traces back to Carter / Clinton / Obama / Biden VP eras.
   Currently this is implicit in the lineage pills only.
8. **Print/export.** A "print this issue" stylesheet so the editorial
   structure prints cleanly to PDF.

## 9. Branch state at end of session

```
* claude/biden-network-visualization-6mW9S
  c754613  Improve network graph readability and add screenshot tour
  a9a60fb  Set page title to "The Biden Ecosystem — A Network Analysis"
  342a03f  Build Biden ecosystem network visualization
  408599e  Initial commit
```

`origin` tracking is set; all three feature commits have been pushed.

## 10. To restore from desktop

```bash
git clone <inder/bama remote URL>
cd bama
git checkout claude/biden-network-visualization-6mW9S
cd app
npm install
npm run dev          # http://localhost:5173
```

If the citation pass or relationship expansion is the next priority, point a
fresh Claude session at this file (`docs/SESSION-CONTEXT.md`) and the data
files; the schema in `app/src/types.ts` is authoritative.
