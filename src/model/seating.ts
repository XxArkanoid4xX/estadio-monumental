import * as T from 'three';
import { INVENTORY, type Seat } from '../data/inventory.ts';
import { SECTORS, type SectorId } from './layout.ts';
import { mergedBoxes } from './mesh.ts';

const quiet = new T.Color('#e5e3da'), dark = new T.Color('#424745');
const reserved = new T.Color('#595b56'), available = new T.Color('#c3d1a4');
const selected = new T.Color('#d9fa69'), concreteMark = new T.Color('#d3cfc1');

export function createSeating() {
  const group = new T.Group(), transform = new T.Object3D();
  const material = new T.MeshStandardMaterial({ roughness: .78 });
  const chair = mergedBoxes([
    { size: [.425, .085, .41], position: [0, .43, .014] },
    { size: [.425, .38, .078], position: [0, .61, -.189], pitch: -.15 },
    { size: [.28, .42, .15], position: [0, .21, -.098] },
  ]);
  const overviewChair = new T.BoxGeometry(.432, .42, .089).translate(0, .57, -.174);
  const mark = new T.BoxGeometry(.42, .045, .31).translate(0, .223, -.04);
  const groups = SECTORS.map(sector => {
    const seats = INVENTORY.get(sector.id)!;
    const detailed = new T.InstancedMesh(sector.chairs ? chair : mark, material, seats.length);
    const overview = sector.chairs ? new T.InstancedMesh(overviewChair, material, seats.length) : null;
    const initialBrightness = (seat: Seat) => {
      if (!sector.chairs) return concreteMark;
      const level = seat.row + sector.first;
      const hash = Math.imul(seat.number + level * 227 + sector.edge * 9211, 0x6a09e667);
      const shade = (Math.imul(hash ^ (hash >>> 13), 0x85ebca6b) >>> 0) / 4294967296;
      return shade < (level < 16 ? .94 - (level - 1) * .057 : .026) ? dark : quiet;
    };
    for (const [i, seat] of seats.entries()) {
      transform.position.set(...seat.position);
      transform.rotation.y = seat.yaw;
      transform.updateMatrix();
      detailed.setMatrixAt(i, transform.matrix);
      detailed.setColorAt(i, available);
      overview?.setMatrixAt(i, transform.matrix);
      overview?.setColorAt(i, initialBrightness(seat));
    }
    detailed.computeBoundingSphere();
    detailed.visible = false;
    detailed.receiveShadow = true;
    group.add(detailed);
    if (overview) {
      overview.computeBoundingSphere();
      overview.receiveShadow = true;
      group.add(overview);
    }
    return { sector, seats, detailed, overview };
  });
  let last: SectorId | null = null, lastIndex = -1;
  function setSelection(active: SectorId | null, current: Seat | null, lookingFromSeat: boolean) {
    for (const { sector, seats, detailed, overview } of groups) {
      const isActive = active === sector.id;
      const changedSector = last !== active && (last === sector.id || isActive);
      detailed.visible = isActive;
      if (overview) overview.visible = !isActive;
      if (!isActive) continue;
      const currentIndex = current ? seats.indexOf(current) : -1;
      if (changedSector) {
        seats.forEach((seat, i) => detailed.setColorAt(i, seat.available ? available : reserved));
      } else if (lastIndex >= 0) {
        detailed.setColorAt(lastIndex, seats[lastIndex].available ? available : reserved);
      }
      if (currentIndex >= 0 && !lookingFromSeat) detailed.setColorAt(currentIndex, selected);
      if (detailed.instanceColor) detailed.instanceColor.needsUpdate = true;
      lastIndex = currentIndex;
    }
    if (!active) lastIndex = -1;
    last = active;
  }

  function pick(raycaster: T.Raycaster, sector: SectorId) {
    const entry = groups.find(group => group.sector.id === sector);
    if (!entry) return undefined;
    const { detailed, seats } = entry;
    const hit = raycaster.intersectObject(detailed, false)[0];
    return hit?.instanceId === undefined ? undefined : seats[hit.instanceId];
  }

  return { group, setSelection, pick };
}
