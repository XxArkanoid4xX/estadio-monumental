import { rim, rowBlocks, rowDepth, rowHeight, ROW_DEPTH, SECTORS, type Point, type SectorId } from '../model/layout.ts';

export interface Seat {
  id: string;
  sector: SectorId;
  row: number;
  number: number;
  block: number;
  position: Point;
  yaw: number;
  price: number;
  available: boolean;
}

function isAvailable(index: number, row: number, edge: number) {
  return (index * 43 + row * 19 + edge * 17) % 29 > 4;
}

export const INVENTORY = new Map(SECTORS.map(sector => {
  const seats: Seat[] = [];
  for (let row = 0; row < sector.rows; row++) {
    const level = row + sector.first;
    const depth = rowDepth(level);
    const height = rowHeight(sector.edge, level);
    let number = 0;
    rowBlocks(sector, row).forEach((block, blockIndex) => {
      const count = Math.floor((block.end - block.start) * block.width / (sector.chairs ? .57 : .56));
      for (let index = 0; index < count; index++) {
        const t = block.start + (block.end - block.start) * (index + .5) / count;
        const position = rim(sector.edge, t, depth + ROW_DEPTH * .65, height);
        const inner = rim(sector.edge, t, depth - 2, height);
        number += 1;
        seats.push({
          id: [sector.code, String(row + 1).padStart(2, '0'), String(number).padStart(3, '0')].join('-'),
          sector: sector.id, row: row + 1, number, block: blockIndex,
          position, yaw: Math.atan2(inner[0] - position[0], inner[2] - position[2]),
          price: sector.price, available: isAvailable(number, row, sector.edge),
        });
      }
    });
  }
  return [sector.id, seats] as const;
}));

export const TOTAL_SEATS = [...INVENTORY.values()].reduce((sum, seats) => sum + seats.length, 0);
export const SEATS_BY_ID = new Map([...INVENTORY.values()].flat().map(seat => [seat.id, seat]));

export function findSeat(id: string) {
  const parts = id.trim().toUpperCase().match(/^([A-Z]{2})[\s-]+(\d{1,2})[\s-]+(\d{1,3})$/);
  if (!parts) return undefined;
  return SEATS_BY_ID.get([parts[1], parts[2].padStart(2, '0'), parts[3].padStart(3, '0')].join('-'));
}
