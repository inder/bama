import type { Person, Position } from '../types';

interface Props {
  positions: Position[];
  people: Person[];
}

export function SuccessionTable({ positions, people }: Props) {
  const personById = new Map(people.map((p) => [p.id, p]));
  const innerPositions = positions.filter((p) => p.category === 'inner' || p.category === 'whstaff');
  return (
    <div className="succession">
      <h3 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 8px 0' }}>
        Inner-circle position succession, 2021–2025
      </h3>
      <p style={{ fontSize: 13, color: '#555', margin: '0 0 16px 0' }}>
        Each row is one position. People in <strong>bold</strong> are the holder; gaps are vacancies.
      </p>
      <table className="succession-table">
        <thead>
          <tr>
            <th>Position</th>
            <th>Holders</th>
          </tr>
        </thead>
        <tbody>
          {innerPositions.map((pos) => (
            <tr key={pos.id}>
              <td>{pos.title}</td>
              <td>
                {pos.tenures.map((t, i) => {
                  const p = personById.get(t.personId);
                  return (
                    <div key={i}>
                      <span className="person"><strong>{p?.name ?? t.personId}</strong></span>
                      <span style={{ color: '#777', marginLeft: 8 }}>
                        {t.startDate} – {t.endDate ?? 'Jan 2025'}
                      </span>
                      {t.notes && <span style={{ color: '#777', marginLeft: 6 }}>· {t.notes}</span>}
                    </div>
                  );
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
