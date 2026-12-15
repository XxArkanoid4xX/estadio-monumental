import * as T from 'three';
import { CONCOURSE_WIDTH, rim, ROW_DEPTH, rowBlocks, rowDepth, rowHeight, SECTORS, type Sector } from './layout.ts';
import { MeshBatch, metal } from './mesh.ts';

const aisleYellow = '#c2a34b';
const treads = ['#a39e92', '#b3aca0', '#aaa699', '#bcb6a7'];

function rowSurface(batch: MeshBatch, edge: number, start: number, end: number, depth: number,
  width: number, height: number, color: string) {
  const steps = Math.max(1, Math.ceil((end - start) * 14));
  for (let i = 0; i < steps; i++) {
    const a = T.MathUtils.lerp(start, end, i / steps), b = T.MathUtils.lerp(start, end, (i + 1) / steps);
    batch.quad(rim(edge, b, depth, height), rim(edge, a, depth, height),
      rim(edge, a, depth + width, height), rim(edge, b, depth + width, height), color);
  }
}

function retainingWall(batch: MeshBatch, edge: number, at: number, bottom: number, top: number, color: string) {
  for (let i = 0; i < 20; i++) {
    const a = i / 20, b = (i + 1) / 20;
    batch.quad(rim(edge, a, at, bottom), rim(edge, b, at, bottom),
      rim(edge, b, at, top), rim(edge, a, at, top), color);
  }
}

function rail(batch: MeshBatch, edge: number, at: number, y: number, start = 0, end = 1, height = 1.04) {
  const count = Math.ceil((end - start) * 31);
  let last = rim(edge, start, at, y + height);
  for (let i = 0; i <= count; i++) {
    const t = T.MathUtils.lerp(start, end, i / count);
    const next = rim(edge, t, at, y + height);
    batch.beam(rim(edge, t, at, y), next, .027, '#424847');
    if (i) batch.beam(last, next, .026, '#a0a5a2');
    last = next;
  }
}

function buildSector(terraces: MeshBatch, details: MeshBatch, sector: Sector) {
  const { edge, first, rows } = sector;
  for (let localRow = 0; localRow < rows; localRow++) {
    const row = first + localRow;
    const d = rowDepth(row), y = rowHeight(edge, row);
    const prev = row === 0 ? .2 : rowHeight(edge, row - 1);
    const hasConcourse = rowDepth(row) - rowDepth(row - 1) > ROW_DEPTH + CONCOURSE_WIDTH / 2;
    rowSurface(terraces, edge, 0, 1, d, ROW_DEPTH + .018, y, treads[(row + edge) % treads.length]);
    retainingWall(terraces, edge, d, prev, y, row % 4 === 0 ? '#8f8a81' : '#9d998e');
    if (hasConcourse) {
      rowSurface(terraces, edge, 0, 1, d - CONCOURSE_WIDTH, CONCOURSE_WIDTH, prev, '#7a7b73');
      if (edge === 7) rail(details, edge, d - CONCOURSE_WIDTH + .24, prev, 0, 1, .83);
    }

    const blocks = rowBlocks(sector, localRow);
    const width = blocks[0].width;
    for (let aisle = 0; aisle <= sector.blocks; aisle++) {
      const t = aisle / sector.blocks;
      const start = Math.max(0, t - .63 / width);
      const end = Math.min(1, t + .63 / width);
      rowSurface(terraces, edge, start, end, d + .017, ROW_DEPTH - .048, y + .016, '#8b897b');
      rowSurface(terraces, edge, start, end, d + .027, .066, y + .024, aisleYellow);
      if (row % 3 === 0 && aisle > 0 && aisle < sector.blocks) {
        details.beam(rim(edge, t, d + .35, y), rim(edge, t, d + .35, y + .87), .028, '#969a94');
        details.beam(rim(edge, t, d + .35, y + .87), rim(edge, t, d + ROW_DEPTH * 2.8, y + 1.68), .031, '#939791');
      }
    }

    if (!sector.chairs) {
      for (const [index, block] of blocks.entries()) {
        const dark = row < 14 && (edge !== 1 && edge !== 5) ? 1 - row / 16 : 0;
        const color = dark > ((row * 11 + edge * 7 + index * 13) % 19) / 19 ? '#3e4444' : '#ddd7c8';
        rowSurface(terraces, edge, block.start, block.end, d + .40, .34, y + .20, color);
        for (let i = 0; i < 8; i++) {
          const a = T.MathUtils.lerp(block.start, block.end, i / 8);
          const b = T.MathUtils.lerp(block.start, block.end, (i + 1) / 8);
          terraces.quad(rim(edge, a, d + .40, y), rim(edge, b, d + .40, y),
            rim(edge, b, d + .40, y + .20), rim(edge, a, d + .40, y + .20), color);
        }
      }
    }
  }

  if (first === 0) {
    if (edge === 7) {
      rail(details, edge, -.48, .81, 0, .474, .94);
      rail(details, edge, -.48, .81, .526, 1, .94);
    } else rail(details, edge, -.48, .81, 0, 1, edge === 1 || edge === 5 ? 1.36 : .94);
    retainingWall(terraces, edge, -.18, -.1, .65, '#343a39');
  }
  if (sector.id !== 'oceano') {
    const last = first + rows - 1;
    const y = rowHeight(edge, last);
    rail(details, edge, rowDepth(last) + ROW_DEPTH, y);
  }
}

export function buildStands() {
  const terraces = new MeshBatch(), details = new MeshBatch();
  SECTORS.forEach(sector => buildSector(terraces, details, sector));
  const group = new T.Group();
  group.add(terraces.mesh(), details.mesh(metal, false));
  return group;
}

export function sectorHitMesh(sector: Sector, material: T.Material) {
  const hit = new MeshBatch();
  for (let row = 0; row < sector.rows; row++) {
    const level = sector.first + row;
    rowSurface(hit, sector.edge, .006, .994, rowDepth(level), ROW_DEPTH, rowHeight(sector.edge, level) + .05, '#ffffff');
  }
  const mesh = hit.mesh(material, false);
  mesh.visible = false;
  return mesh;
}
