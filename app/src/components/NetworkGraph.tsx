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
    const nodes = presentPeople
      .filter(lineageOk)
      .map((p) => ({
        id: p.id,
        name: p.name,
        layer: p.layer,
        val: 4 + Math.sqrt(degree.get(p.id) ?? 0) * 1.5,
        color: LAYER_COLOR[p.layer],
        lineages: lineagesFor(p),
      }));
    const visibleIds = new Set(nodes.map((n) => n.id));
    const links = filteredRels
      .filter((r) => visibleIds.has(r.source) && visibleIds.has(r.target))
      .map((r) => ({
        source: r.source,
        target: r.target,
        type: r.type,
        weight: r.weight,
        width: 0.5 + r.weight / 5,
        color: `rgba(20,33,61,${0.15 + (r.weight / 10) * 0.55})`,
      }));
    return { nodes, links };
  }, [people, relationships, presentIds, weightThreshold, lineageFilter]);

  useEffect(() => {
    const g = graphRef.current;
    if (!g) return;
    g.d3Force('charge')?.strength(-130);
    g.d3Force('link')?.distance((l: any) => 80 - l.weight * 4);
    g.zoomToFit(400, 40);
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
        const label = node.name.split(' ').slice(-1)[0];
        const fontSize = 11 / globalScale;
        ctx.font = `${fontSize}px -apple-system, Helvetica, Arial, sans-serif`;
        ctx.fillStyle = '#222';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const r = node.val ?? 6;
        ctx.fillText(label, node.x, node.y + r + 1);
      }}
    />
  );
}
