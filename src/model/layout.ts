export type SectorId = 'rapa-nui' | 'oceano' | 'cordillera' | 'caupolican' | 'tucapel' | 'galvarino' | 'lautaro' | 'arica' | 'magallanes';
export type Point = [number, number, number];
type PlanPoint = [number, number];

export interface Sector {
  id: SectorId;
  name: string;
  code: string;
  side: string;
  kind: string;
  price: number;
  edge: number;
  first: number;
  rows: number;
  blocks: number;
  chairs: boolean;
}

export const SECTORS: Sector[] = [
  { id: 'oceano', name: 'Océano', code: 'OC', side: 'Poniente', kind: 'Tribuna', price: 21000, edge: 7, first: 0, rows: 19, blocks: 6, chairs: true },
  { id: 'rapa-nui', name: 'Rapa Nui', code: 'RN', side: 'Poniente', kind: 'Tribuna cubierta', price: 34000, edge: 7, first: 19, rows: 12, blocks: 6, chairs: true },
  { id: 'cordillera', name: 'Cordillera', code: 'CO', side: 'Oriente', kind: 'Tribuna', price: 15000, edge: 3, first: 0, rows: 32, blocks: 7, chairs: true },
  { id: 'arica', name: 'Arica', code: 'AR', side: 'Norte', kind: 'Galería', price: 7500, edge: 1, first: 0, rows: 32, blocks: 4, chairs: false },
  { id: 'magallanes', name: 'Magallanes', code: 'MA', side: 'Sur', kind: 'Galería', price: 7500, edge: 5, first: 0, rows: 31, blocks: 4, chairs: false },
  { id: 'tucapel', name: 'Tucapel', code: 'TU', side: 'Norponiente', kind: 'Codo', price: 10000, edge: 0, first: 0, rows: 29, blocks: 3, chairs: false },
  { id: 'galvarino', name: 'Galvarino', code: 'GA', side: 'Nororiente', kind: 'Codo', price: 10000, edge: 2, first: 0, rows: 30, blocks: 3, chairs: false },
  { id: 'lautaro', name: 'Lautaro', code: 'LA', side: 'Suroriente', kind: 'Codo', price: 10000, edge: 4, first: 0, rows: 30, blocks: 3, chairs: false },
  { id: 'caupolican', name: 'Caupolicán', code: 'CA', side: 'Surponiente', kind: 'Codo', price: 10000, edge: 6, first: 0, rows: 29, blocks: 3, chairs: false },
];

export const SECTOR_BY_ID = new Map(SECTORS.map(sector => [sector.id, sector]));
export const FIELD = { width: 68, length: 105 } as const;
export const ROW_DEPTH = 0.78;
export const ROW_RISE = 0.36;
export const CROSS_AISLE = 19;
export const CONCOURSE_WIDTH = 1.06;
export const PLAZA_LEVEL = 8.5;

const rimFront: PlanPoint[] = [[-42,-45], [-25,-61], [25,-61], [42,-45], [42,45], [25,61], [-25,61], [-42,45]];
const rimGrowth: PlanPoint[] = [[-.98,-.40], [-.50,-1], [.50,-1], [.98,-.40], [.98,.40], [.50,1], [-.50,1], [-.98,.40]];
const curvature = [2.2, 2.6, 2.2, 1.2, 2.2, 2.6, 2.2, 1.2];

export function rim(edge: number, t: number, depth: number, y: number): Point {
  const next = (edge + 1) % 8;
  const a = rimFront[edge], b = rimFront[next], u = rimGrowth[edge], v = rimGrowth[next];
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  const bow = Math.sin(Math.PI * t) * (curvature[edge] + depth * (edge % 2 === 0 ? .115 : .014));
  return [
    a[0] + dx * t + (u[0] + (v[0] - u[0]) * t) * depth + dz / len * bow,
    y,
    a[1] + dz * t + (u[1] + (v[1] - u[1]) * t) * depth - dx / len * bow,
  ];
}

export function rowDepth(row: number) {
  return row * ROW_DEPTH + (row >= CROSS_AISLE ? CONCOURSE_WIDTH : 0);
}

export function rowHeight(edge: number, row: number) {
  const slope = edge === 7 ? .33 : edge === 1 ? .279 : edge === 5 ? .303 : ROW_RISE;
  return 1.06 + row * slope + (row >= CROSS_AISLE ? .34 : 0);
}

export function edgeWidth(edge: number, depth: number) {
  const a = rim(edge, 0, depth, 0), b = rim(edge, 1, depth, 0);
  return Math.hypot(b[0] - a[0], b[2] - a[2]);
}

export function rowBlocks(sector: Sector, localRow: number) {
  const depth = rowDepth(sector.first + localRow);
  const width = edgeWidth(sector.edge, depth + ROW_DEPTH / 2);
  const halfAisle = .79 / width;
  return Array.from({ length: sector.blocks }, (_, index) => ({
    start: index / sector.blocks + halfAisle,
    end: (index + 1) / sector.blocks - halfAisle,
    width,
  }));
}
