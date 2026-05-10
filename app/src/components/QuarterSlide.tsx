import { useEffect, useRef, useState } from 'react';
import type { Person, Position, Relationship, InfluenceEvent } from '../types';
import type { QuarterDef } from '../utils/snapshot';
import { eventsInQuarter, presentPersonsInQuarter } from '../utils/snapshot';
import { NetworkGraph } from './NetworkGraph';

interface Props {
  quarter: QuarterDef;
  title: string;
  narrative: string;
  people: Person[];
  positions: Position[];
  relationships: Relationship[];
  events: InfluenceEvent[];
  weightThreshold: number;
  lineageFilter: string;
  onSelect: (id: string) => void;
}

export function QuarterSlide(props: Props) {
  const { quarter, title, narrative, people, positions, relationships, events, weightThreshold, lineageFilter, onSelect } = props;
  const present = presentPersonsInQuarter(positions, quarter, people);
  const qEvents = eventsInQuarter(events, quarter);
  const personById = new Map(people.map((p) => [p.id, p]));

  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 700, h: 520 });
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (e) {
        const w = Math.max(360, Math.floor(e.contentRect.width));
        setSize({ w, h: Math.max(420, Math.min(620, Math.round(w * 0.65))) });
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="section" id={`quarter-${quarter.id}`}>
      <h2>
        <span className="quarter">{quarter.label}</span>
        <span className="title-text">{title}</span>
      </h2>
      <div className="quarter-grid">
        <div>
          <div className="narrative">
            {narrative.split(/\n\n+/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {qEvents.length > 0 && (
            <div className="events">
              <h4>Events this quarter</h4>
              {qEvents.map((e, i) => (
                <div className="event" key={i}>
                  <div className="date">{e.date}</div>
                  <div>
                    <span className={`arrow-${e.direction}`}></span>
                    {e.summary}{' '}
                    <a className="src" href={e.citation.url} target="_blank" rel="noreferrer">
                      {e.citation.source}
                    </a>
                    <div style={{ marginTop: 2, fontSize: 11, color: '#777' }}>
                      {e.personIds
                        .map((id) => personById.get(id)?.name)
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="viz" ref={containerRef} style={{ height: size.h }}>
          <div className="legend">
            <div><span className="swatch" style={{ background: '#14213d' }}></span>Inner circle</div>
            <div><span className="swatch" style={{ background: '#4d6a91' }}></span>Senior staff</div>
            <div><span className="swatch" style={{ background: '#6e7a3a' }}></span>Cabinet</div>
            <div><span className="swatch" style={{ background: '#8a3a3a' }}></span>DNC</div>
            <div style={{ marginTop: 4, opacity: 0.65, fontStyle: 'italic' }}>
              Showing only figures with cited edges this quarter.
            </div>
          </div>
          <NetworkGraph
            people={people}
            relationships={relationships}
            presentIds={present}
            weightThreshold={weightThreshold}
            lineageFilter={lineageFilter}
            onSelect={onSelect}
            width={size.w}
            height={size.h}
          />
        </div>
      </div>
    </section>
  );
}
