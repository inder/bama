import type { InfluenceEvent, Person, Position, QuarterSnapshot } from '../types';

export interface QuarterDef {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
}

export const QUARTERS: QuarterDef[] = (() => {
  const out: QuarterDef[] = [];
  const starts: Array<[number, number]> = [];
  for (let y = 2021; y <= 2024; y++) {
    starts.push([y, 1], [y, 4], [y, 7], [y, 10]);
  }
  starts.push([2025, 1]);
  for (const [y, m] of starts) {
    const end = m + 2;
    const lastDay = new Date(y, end, 0).getDate();
    out.push({
      id: `${y}-Q${Math.floor((m - 1) / 3) + 1}`,
      label: `Q${Math.floor((m - 1) / 3) + 1} ${y}`,
      startDate: `${y}-${String(m).padStart(2, '0')}-01`,
      endDate: `${y}-${String(end).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
    });
  }
  return out;
})();

export function isActiveAt(startDate: string, endDate: string | undefined, asOf: string): boolean {
  if (asOf < startDate) return false;
  if (endDate && asOf > endDate) return false;
  return true;
}

function lastDayOf(quarter: QuarterDef): string {
  return quarter.endDate;
}

export function presentPersonsInQuarter(
  positions: Position[],
  quarter: QuarterDef,
  people: Person[]
): Set<string> {
  const present = new Set<string>();
  const asOf = lastDayOf(quarter);
  for (const pos of positions) {
    for (const t of pos.tenures) {
      if (isActiveAt(t.startDate, t.endDate, asOf)) {
        present.add(t.personId);
      }
    }
  }
  // Always include the President and First Lady so they anchor the network
  for (const p of people) {
    if (p.id === 'biden' || p.id === 'jill-biden') present.add(p.id);
  }
  return present;
}

export function eventsInQuarter(events: InfluenceEvent[], quarter: QuarterDef): InfluenceEvent[] {
  return events.filter((e) => e.date >= quarter.startDate && e.date <= quarter.endDate);
}

export function buildSnapshot(
  positions: Position[],
  events: InfluenceEvent[],
  people: Person[],
  quarter: QuarterDef,
  narrative: string
): QuarterSnapshot {
  const present = presentPersonsInQuarter(positions, quarter, people);
  return {
    quarter: quarter.id,
    label: quarter.label,
    startDate: quarter.startDate,
    endDate: quarter.endDate,
    presentPersonIds: Array.from(present),
    events: eventsInQuarter(events, quarter),
    narrative,
  };
}
