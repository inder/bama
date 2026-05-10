import { useMemo, useRef, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { Person, Relationship, Layer } from '../types';
import { lineagesFor } from '../utils/genealogy';

interface Props {
  people: Person[];
  relationships: Relationship[];
  presentIds: Set<string>;
  weightThreshold: number;
  lineageFilter: string;
  onSelect: (id: string) => void;
  height: number;
  width: number;
}

const LAYER_COLOR: Record<Layer, string> = {
  inner: '#14213d',
  support: '#4d6a91',
  cabinet: '#6e7a3a',
  dnc: '#8a3a3a',
};

export function NetworkGraph(props: Props) {
  const { people, relationships, presentIds, weightThreshold, lineageFilter, onSelect, height, width } = props;
  const graphRef = useRef<any>(null);

  const data = useMemo(() => {
    const presentPeople = people.filter((p) => presentIds.has(p.id));
    const idSet = new Set(presentPeople.map((p) => p.id));
    const filteredRels = relationships.filter(
      (r) => idSet.has(r.source) && idSet.has(r.target) && r.weight >= weightThreshold
    );
    const degree = new Map<string, number>();
    for (const r of filteredRels) {
      degree.set(r.source, (degree.get(r.source) ?? 0) + r.weight);
      degree.set(r.target, (degree.get(r.target) ?? 0) + r.weight);
    }
    const lineageOk = (p: Person) => {
      if (lineageFilter === 'all') return true;
      const lns = lineagesFor(p);
      if (lineageFilter === 'none') return lns.includes('none');
      return lns.includes(lineageFilter as any);
    };
    const candidate = presentPeople.filter(lineageOk);
    // Hide nodes with no qualifying edges — the editorial point of the graph is the
    // relational ecosystem, not the org chart (which is shown in the succession table).
    const connected = new Set<string>();
    for (const r of filteredRels) {
      connected.add(r.source);
      connected.add(r.target);
    }
    const nodes = candidate
      .filter((p) => connected.has(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        layer: p.layer,
        val: 5 + Math.sqrt(degree.get(p.id) ?? 0) * 1.6,
        color: LAYER_COLOR[p.layer],
        lineages: lineagesFor(p),
      }));
    const hiddenCount = candidate.length - nodes.length;
    const visibleIds = new Set(nodes.map((n) => n.id));
    const links = filteredRels
      .filter((r) => visibleIds.has(r.source) && visibleIds.has(r.target))
      .map((r) => ({
        source: r.source,
        target: r.target,
        type: r.type,
        weight: r.weight,
        width: 0.6 + r.weight / 4,
        color: `rgba(20,33,61,${0.18 + (r.weight / 10) * 0.55})`,
      }));
    return { nodes, links, hiddenCount };
  }, [people, relationships, presentIds, weightThreshold, lineageFilter]);

  useEffect(() => {
    const g = graphRef.current;
    if (!g) return;
    g.d3Force('charge')?.strength(-220);
    g.d3Force('link')?.distance((l: any) => 90 - l.weight * 4);
    const t = setTimeout(() => g.zoomToFit(600, 40), 600);
    return () => clearTimeout(t);
  }, [data]);

  return (
    <ForceGraph2D
      ref={graphRef}
      graphData={data}
      width={width}
      height={height}
      backgroundColor="#ffffff"
      nodeRelSize={4}
      cooldownTicks={120}
      enableNodeDrag={true}
      onNodeClick={(n: any) => onSelect(n.id)}
      linkColor={(l: any) => l.color}
      linkWidth={(l: any) => l.width}
      linkDirectionalParticles={0}
      nodeCanvasObjectMode={() => 'after'}
      nodeCanvasObject={(node: any, ctx, globalScale) => {
        const parts = node.name.replace(/,/g, '').split(' ');
        const skip = new Set(['Jr.', 'Jr', 'Sr.', 'Sr', 'III', 'II', 'IV']);
        let label = parts[parts.length - 1];
        for (let i = parts.length - 1; i >= 0; i--) {
          if (!skip.has(parts[i])) { label = parts[i]; break; }
        }
        if (node.id === 'jill-biden') label = 'Jill';
        if (node.id === 'omalley-dillon') label = "O'Malley Dillon";
        const fontSize = Math.max(10, 13 / globalScale);
        ctx.font = `600 ${fontSize}px -apple-system, Helvetica, Arial, sans-serif`;
        const r = node.val ?? 6;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(node.x - tw / 2 - 3, node.y + r + 2, tw + 6, fontSize + 4);
        ctx.fillStyle = '#222';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, node.x, node.y + r + 4);
      }}
    />
  );
}
