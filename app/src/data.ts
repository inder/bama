import type { Person, Position, Relationship, InfluenceEvent, Pattern } from './types';

const BASE = `${import.meta.env.BASE_URL}data`;

export async function loadDataset() {
  const [people, positions, relationships, events, patterns] = await Promise.all([
    fetch(`${BASE}/people.json`).then((r) => r.json() as Promise<Person[]>),
    fetch(`${BASE}/positions.json`).then((r) => r.json() as Promise<Position[]>),
    fetch(`${BASE}/relationships.json`).then((r) => r.json() as Promise<Relationship[]>),
    fetch(`${BASE}/events.json`).then((r) => r.json() as Promise<InfluenceEvent[]>),
    fetch(`${BASE}/patterns.json`).then((r) => r.json() as Promise<Pattern[]>),
  ]);
  return { people, positions, relationships, events, patterns };
}
