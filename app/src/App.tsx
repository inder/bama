import { useEffect, useMemo, useState } from 'react';
import './styles/app.css';
import { loadDataset } from './data';
import type { Person, Position, Relationship, InfluenceEvent, Pattern } from './types';
import { QUARTERS } from './utils/snapshot';
import { NARRATIVES, QUARTER_TITLES } from './utils/narratives';
import { QuarterSlide } from './components/QuarterSlide';
import { PersonPanel } from './components/PersonPanel';
import { FilterBar } from './components/FilterBar';
import { SuccessionTable } from './components/SuccessionTable';
import { Patterns } from './components/Patterns';

interface Dataset {
  people: Person[];
  positions: Position[];
  relationships: Relationship[];
  events: InfluenceEvent[];
  patterns: Pattern[];
}

export default function App() {
  const [data, setData] = useState<Dataset | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [weightThreshold, setWeightThreshold] = useState(5);
  const [lineageFilter, setLineageFilter] = useState('all');

  useEffect(() => {
    loadDataset().then(setData).catch((e) => console.error(e));
  }, []);

  const personById = useMemo(
    () => (data ? new Map(data.people.map((p) => [p.id, p])) : new Map()),
    [data]
  );

  if (!data) {
    return (
      <div style={{ padding: 80, textAlign: 'center', fontFamily: 'serif', color: '#555' }}>
        Loading the Biden ecosystem dataset…
      </div>
    );
  }

  const selected = selectedId ? personById.get(selectedId) ?? null : null;

  return (
    <div>
      <header className="masthead">
        <span>The Biden Ecosystem · 2020–2025</span>
        <span className="brand">A Network Analysis</span>
        <span>Quarterly snapshots · cited sources</span>
      </header>

      <div className="lede">
        <div className="kicker">Network Analysis · 17 Quarters</div>
        <h1>The Politburo and the Pipeline: Mapping Biden's Inner Circle</h1>
        <div className="deck">
          A four-year network of who actually sat closest to the President — quarter by quarter,
          edge by cited edge — from inauguration through the withdrawal and the end of the term.
        </div>
        <div className="byline">
          Compiled from White House and federal agency records, Democratic National Committee
          announcements, and contemporaneous reporting. Every relationship and every influence shift
          stores its citation URL; uncited claims were excluded.
        </div>
        <p>
          The visualization that follows is structured as 17 quarterly slides, each pairing a
          short editorial reading of what changed that quarter with an interactive network of who
          was actually in place. Click any node to read a profile — bio, prior-administration
          ancestry, and every cited relationship to the rest of the network. Use the filter bar to
          isolate strong ties only, or to surface a single ancestral lineage (Obama, Clinton, the
          Obama-Biden VP era, or no prior administration).
        </p>
        <p>
          The analytical claim of the piece is that the Biden White House was less an Obama
          continuation and more a Biden creation — the inner circle was overwhelmingly drawn from
          the Senate and VP years, not the Obama West Wing — and that across four years a small,
          almost-invariant group of advisors held the most consistent influence regardless of
          their formal titles. The patterns section at the end synthesizes these findings.
        </p>
      </div>

      <FilterBar
        weightThreshold={weightThreshold}
        setWeightThreshold={setWeightThreshold}
        lineageFilter={lineageFilter}
        setLineageFilter={setLineageFilter}
      />

      <div className="section">
        <SuccessionTable positions={data.positions} people={data.people} />
      </div>

      {QUARTERS.map((q) => (
        <QuarterSlide
          key={q.id}
          quarter={q}
          title={QUARTER_TITLES[q.id] ?? q.label}
          narrative={NARRATIVES[q.id] ?? ''}
          people={data.people}
          positions={data.positions}
          relationships={data.relationships}
          events={data.events}
          weightThreshold={weightThreshold}
          lineageFilter={lineageFilter}
          onSelect={(id) => setSelectedId(id)}
        />
      ))}

      <Patterns patterns={data.patterns} />

      <footer className="footer">
        <p>
          <strong>Sourcing rules.</strong> Position holders, dates, and prior-administration roles
          come from White House, federal agency, and Congress sources where available. Relationship
          edges between people, and any inferred shifts in influence not visible from titles alone,
          come from cited contemporaneous reporting (The Washington Post, The New York Times,
          Politico, Axios, CNN, NPR, CBS News) and on-the-record interviews. Every edge stores its
          source URL; an edge without one was excluded from the dataset rather than filled in.
        </p>
        <p>
          <strong>Methodology.</strong> Quarterly snapshots compute "who is in place" by querying
          position tenures against the last day of each quarter. Edges are filtered to pairs where
          both endpoints are present. The weight scale is illustrative — 10 marks family or
          forty-year aide relationships; 5–7 marks documented same-administration co-service;
          lower marks indicate looser political alliance. Two-tier confidence is shown throughout:
          patterns and findings are tagged either as data-derived or as inference from named
          reporting.
        </p>
        <p>
          Built as a self-hosted React + Vite app. Data lives as static JSON; no backend.
        </p>
      </footer>

      {selected && (
        <PersonPanel
          person={selected}
          people={data.people}
          positions={data.positions}
          relationships={data.relationships}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
