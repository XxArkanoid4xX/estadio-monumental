import type { Seat } from '../data/inventory.ts';
import { rim, rowDepth, rowHeight, SECTOR_BY_ID, type Point, type SectorId } from '../model/layout.ts';

export type ViewMode = 'overview' | 'aerial' | 'sector' | 'location' | 'seat';
export interface Pose { position: Point; target: Point }

export function seatPose(seat: Seat): Pose {
  const [x, y, z] = seat.position;
  return { position: [x + Math.sin(seat.yaw) * .12, y + 1.16, z + Math.cos(seat.yaw) * .12], target: [0, 1.07, 0] };
}

export function sectorCenter(id: SectorId, fraction = .5): Point {
  const sector = SECTOR_BY_ID.get(id)!;
  const row = sector.first + Math.floor(sector.rows * .54);
  return rim(sector.edge, fraction, rowDepth(row), rowHeight(sector.edge, row));
}

export function viewPose(mode: ViewMode, aspect: number, sector: SectorId | null, seat: Seat | null): Pose {
  if (mode === 'seat' && seat) return seatPose(seat);
  const narrow = aspect < 1.04 ? Math.max(1, 1.15 / Math.max(.58, aspect)) : 1;
  if (mode === 'aerial') return { position: [0, 250 * narrow, -.45], target: [0, 2.6, 0] };
  if (mode === 'location' && seat) {
    const [x, y, z] = seat.position;
    return { position: [x + Math.sin(seat.yaw) * 10 * narrow, y + 11 * narrow, z + Math.cos(seat.yaw) * 10 * narrow], target: [x, y + .45, z] };
  }
  if (mode === 'sector' && sector) {
    const [x, y, z] = sectorCenter(sector);
    const radial = Math.hypot(x, z);
    const distance = (Math.abs(x) > Math.abs(z) ? 74 : 62) * narrow;
    return { position: [x - x / radial * distance, y + 49 * narrow, z - z / radial * distance], target: [x, y, z] };
  }
  return { position: [-146 * narrow, 150 * narrow, -182 * narrow], target: [-7, 1.5, -11] };
}
