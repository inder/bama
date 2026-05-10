interface Props {
  weightThreshold: number;
  setWeightThreshold: (n: number) => void;
  lineageFilter: string;
  setLineageFilter: (s: string) => void;
}

export function FilterBar({ weightThreshold, setWeightThreshold, lineageFilter, setLineageFilter }: Props) {
  return (
    <div className="filterbar">
      <label>
        Edge strength ≥ <strong>{weightThreshold}</strong>
        <input
          type="range"
          min={0}
          max={10}
          value={weightThreshold}
          onChange={(e) => setWeightThreshold(parseInt(e.target.value, 10))}
        />
      </label>
      <label>
        Lineage:
        <select value={lineageFilter} onChange={(e) => setLineageFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="obama-biden-vp">Obama-Biden VP era</option>
          <option value="obama">Obama administration</option>
          <option value="clinton">Clinton administration</option>
          <option value="none">No prior administration</option>
        </select>
      </label>
      <span style={{ marginLeft: 'auto', fontSize: 12, color: '#666' }}>
        Quarterly snapshots · {weightThreshold === 0 ? 'all' : `weight ≥ ${weightThreshold}`} edges shown
      </span>
    </div>
  );
}
