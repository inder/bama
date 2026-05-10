import type { Person } from '../types';

export type AncestralLineage = 'obama' | 'clinton' | 'obama-biden-vp' | 'carter' | 'other' | 'none';

export function lineagesFor(person: Person): AncestralLineage[] {
  if (!person.priorAdmin || person.priorAdmin.length === 0) return ['none'];
  return Array.from(new Set(person.priorAdmin.map((p) => p.admin))) as AncestralLineage[];
}

export function hasLineage(person: Person, lineage: AncestralLineage): boolean {
  return lineagesFor(person).includes(lineage);
}

export function peopleByLineage(people: Person[], lineage: AncestralLineage): Person[] {
  return people.filter((p) => hasLineage(p, lineage));
}
