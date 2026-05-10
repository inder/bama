import type { Person, Position, Relationship } from '../types';
import { lineagesFor } from '../utils/genealogy';

interface Props {
  person: Person;
  people: Person[];
  positions: Position[];
  relationships: Relationship[];
  onClose: () => void;
}

export function PersonPanel({ person, people, positions, relationships, onClose }: Props) {
  const personById = new Map(people.map((p) => [p.id, p]));
  const tenures = positions.flatMap((pos) =>
    pos.tenures
      .filter((t) => t.personId === person.id)
      .map((t) => ({ pos, tenure: t }))
  );
  const myEdges = relationships.filter((r) => r.source === person.id || r.target === person.id);
  const lineageLabel: Record<string, string> = {
    obama: 'Obama',
    'obama-biden-vp': 'Obama-Biden VP',
    clinton: 'Clinton',
    carter: 'Carter',
    other: 'Other',
    none: 'No prior administration',
  };
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="panel" role="dialog" aria-label={person.name}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <div className="role">{person.layer.toUpperCase()}</div>
        <h3>{person.name}</h3>
        <div className="bio">{person.bio}</div>

        <h4>Ancestral lineage</h4>
        <div>
          {lineagesFor(person).map((l) => (
            <span key={l} className={`lineage-pill lineage-${l}`}>{lineageLabel[l] ?? l}</span>
          ))}
        </div>

        {person.priorAdmin.length > 0 && (
          <>
            <h4>Prior administration roles</h4>
            <ul>
              {person.priorAdmin.map((p, i) => (
                <li key={i}>
                  <strong>{lineageLabel[p.admin] ?? p.admin}</strong> — {p.role}
                  {p.startYear && (
                    <span> ({p.startYear}{p.endYear ? `–${p.endYear}` : ''})</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        {tenures.length > 0 && (
          <>
            <h4>Position(s) under Biden</h4>
            <ul>
              {tenures.map((t, i) => (
                <li key={i}>
                  {t.pos.title} ({t.tenure.startDate}{t.tenure.endDate ? ` – ${t.tenure.endDate}` : ' – present'})
                  {t.tenure.notes && <em> — {t.tenure.notes}</em>}
                </li>
              ))}
            </ul>
          </>
        )}

        {myEdges.length > 0 && (
          <>
            <h4>Relationships</h4>
            <ul>
              {myEdges.map((e, i) => {
                const otherId = e.source === person.id ? e.target : e.source;
                const other = personById.get(otherId);
                if (!other) return null;
                return (
                  <li key={i}>
                    <strong>{other.name}</strong> — {e.type.replace(/-/g, ' ')} <em>(weight {e.weight})</em>
                    <div style={{ fontSize: 12, color: '#555' }}>{e.description}</div>
                    <a className="src" href={e.citation.url} target="_blank" rel="noreferrer" style={{ fontSize: 11 }}>
                      {e.citation.source}
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <h4>Citations</h4>
        <ul className="citations">
          {person.citations.map((c, i) => (
            <li key={i}>
              <a href={c.url} target="_blank" rel="noreferrer">
                {c.source}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
