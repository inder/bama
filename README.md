# The Biden Ecosystem — A Network Analysis (2020–2025)

An interactive React visualization of the Biden administration's inner circle,
senior staff, cabinet, and Democratic Party leadership across the full term —
quarter by quarter, with cited sources for every position, relationship, and
influence shift.

## Run locally

```bash
cd app
npm install
npm run dev      # http://localhost:5173
npm run build    # static build into app/dist
```

## Data

All data lives as static JSON in `app/public/data/`:

- `people.json` — 53 figures with bios, prior-administration roles, citations
- `positions.json` — 37 positions with full succession tenures and dates
- `relationships.json` — 51 weighted, typed, cited edges between people
- `events.json` — 25 cited influence inflection points
- `patterns.json` — 11 cross-cutting findings, tagged data-derived vs inference

## Sourcing rules

- Position holders, dates, and prior-administration roles are sourced from
  White House, federal agency, and Congress records where available.
- Relationship edges and inferred shifts in influence (where formal title
  doesn't change) are sourced to specific journalism URLs (Washington Post,
  Axios, CNN, NPR, CBS News, etc.) or to memoirs and on-the-record interviews.
- Every edge stores its citation URL. Edges without a defensible source were
  excluded rather than filled in.

## What's in the visualization

- 17 quarterly slides (Q1 2021 → Q1 2025), each with editorial narrative and
  an interactive force-directed network of who was actually in place.
- Filter the network by edge weight (0–10) and ancestral lineage (Obama,
  Clinton, Obama-Biden VP era, no prior administration).
- Click any node to see the person's full profile, ancestral connections, and
  cited relationships.
- A succession table at the top shows the full chain for each inner-circle
  position across the term.
- A patterns section at the end synthesizes findings across four years.
