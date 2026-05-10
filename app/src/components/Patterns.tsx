import type { Pattern } from '../types';

interface Props {
  patterns: Pattern[];
}

export function Patterns({ patterns }: Props) {
  return (
    <section className="patterns">
      <div className="inner">
        <h2>Patterns across four years</h2>
        <p style={{ fontSize: 16, color: '#444', maxWidth: 760, margin: '0 0 24px 0', lineHeight: 1.55 }}>
          What the four years of data and reporting suggest about how this White House actually
          operated. Each finding is tagged as <strong>data-derived</strong> (verifiable from positions,
          dates, and prior-administration records) or <strong>inference</strong> (drawn from cited
          reporting). Every claim links to its source.
        </p>
        {patterns.map((pat) => (
          <div className="pattern" key={pat.id}>
            <div>
              <div className={`tag ${pat.evidenceType === 'inference' ? 'inferred' : ''}`}>
                {pat.evidenceType === 'inference' ? 'Inference' : 'Data-derived'}
              </div>
            </div>
            <div>
              <h3>{pat.title}</h3>
              <p>{pat.finding}</p>
              {pat.citations && pat.citations.length > 0 && (
                <div style={{ fontSize: 12 }}>
                  Sources:{' '}
                  {pat.citations.map((c, i) => (
                    <span key={i}>
                      <a href={c.url} target="_blank" rel="noreferrer">
                        {c.source}
                      </a>
                      {i < pat.citations!.length - 1 ? ' · ' : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
