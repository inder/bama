export type Layer = 'inner' | 'support' | 'cabinet' | 'dnc';

export type Confidence = 'documented' | 'reported' | 'inferred';

export interface Citation {
  url: string;
  source: string;
  date?: string;
}

export type PriorAdmin = 'obama' | 'clinton' | 'carter' | 'obama-biden-vp' | 'other';

export interface PriorAdminConnection {
  admin: PriorAdmin;
  role: string;
  startYear?: number;
  endYear?: number;
  citation?: Citation;
}

export interface Person {
  id: string;
  name: string;
  layer: Layer;
  bio: string;
  priorAdmin: PriorAdminConnection[];
  citations: Citation[];
}

export interface PositionTenure {
  personId: string;
  startDate: string;
  endDate?: string;
  confirmed?: boolean;
  reportsTo?: string;
  notes?: string;
  citation: Citation;
}

export interface Position {
  id: string;
  title: string;
  category: 'inner' | 'cabinet' | 'dnc' | 'whstaff';
  tenures: PositionTenure[];
}

export type RelationshipType =
  | 'mentor'
  | 'longtime-aide'
  | 'former-colleague'
  | 'family'
  | 'campaign-manager'
  | 'co-architect-policy'
  | 'rival'
  | 'political-ally'
  | 'spouse'
  | 'donor-relationship';

export interface Relationship {
  source: string;
  target: string;
  type: RelationshipType;
  weight: number;
  description: string;
  citation: Citation;
  startYear?: number;
}

export type InfluenceDirection = 'rising' | 'falling' | 'pivot' | 'departure' | 'arrival';

export interface InfluenceEvent {
  date: string;
  personIds: string[];
  direction: InfluenceDirection;
  summary: string;
  citation: Citation;
}

export interface Pattern {
  id: string;
  title: string;
  finding: string;
  evidenceType: 'data-derived' | 'inference';
  citations?: Citation[];
}

export interface QuarterSnapshot {
  quarter: string;
  label: string;
  startDate: string;
  endDate: string;
  presentPersonIds: string[];
  events: InfluenceEvent[];
  narrative: string;
}

export interface Dataset {
  people: Person[];
  positions: Position[];
  relationships: Relationship[];
  events: InfluenceEvent[];
  patterns: Pattern[];
}
