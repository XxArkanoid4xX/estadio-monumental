import test from 'node:test';
import assert from 'node:assert/strict';
import { findSeat, INVENTORY, SEATS_BY_ID, TOTAL_SEATS } from '../src/data/inventory.ts';
import { FIELD, rim, rowBlocks, rowDepth, rowHeight, SECTORS, ROW_DEPTH } from '../src/model/layout.ts';
import { seatPose, viewPose } from '../src/view/poses.ts';
import { changeSelection, initialSelection } from '../src/ui/selection.ts';

test('el mapa contiene nueve sectores con sus codos, cabeceras y tribunas', () => {
  assert.equal(SECTORS.length, 9);
  assert.equal(SECTORS.find(sector => sector.id === 'arica')?.side, 'Norte');
  assert.equal(SECTORS.find(sector => sector.id === 'magallanes')?.side, 'Sur');
  assert.equal(SECTORS.find(sector => sector.id === 'galvarino')?.side, 'Nororiente');
  assert.equal(SECTORS.find(sector => sector.id === 'lautaro')?.side, 'Suroriente');
  assert.deepEqual(FIELD, { width: 68, length: 105 });
  for (let edge = 0; edge < 8; edge++) {
    const end = rim(edge, 1, 18, 8);
    const start = rim((edge + 1) % 8, 0, 18, 8);
    end.forEach((axis, index) => assert.ok(Math.abs(axis - start[index]) < 1e-8));
  }
});

test('cada localidad es única, permanece fuera de las escaleras y se apoya en su fila', () => {
  assert.equal(SEATS_BY_ID.size, TOTAL_SEATS);
  assert.ok(TOTAL_SEATS > 20000);
  for (const sector of SECTORS) {
    const seats = INVENTORY.get(sector.id)!;
    assert.ok(seats.some(seat => seat.available) && seats.some(seat => !seat.available));
    const perRow = Array.from({ length: sector.rows }, (_, i) => seats.filter(seat => seat.row === i + 1));
    for (const [row, rowSeats] of perRow.entries()) {
      const blocks = rowBlocks(sector, row);
      const level = row + sector.first;
      for (const [index, seat] of rowSeats.entries()) {
        assert.equal(seat.number, index + 1);
        assert.equal(seat.price, sector.price);
        const block = blocks[seat.block];
        const group = rowSeats.filter(part => part.block === seat.block);
        const t = block.start + (block.end - block.start) * (group.indexOf(seat) + .5) / group.length;
        assert.deepEqual(seat.position, rim(sector.edge, t, rowDepth(level) + ROW_DEPTH * .65, rowHeight(sector.edge, level)));
        if (index > 0) {
          const previous = rowSeats[index - 1];
          assert.ok(Math.hypot(seat.position[0] - previous.position[0], seat.position[2] - previous.position[2]) > .52);
        }
      }
    }
  }
});

test('la búsqueda tolera espacios y mayúsculas y exige coincidencia por localidad', () => {
  assert.equal(findSeat(' rn 4 10 ')?.id, 'RN-04-010');
  assert.equal(findSeat('co-04-010')?.sector, 'cordillera');
  assert.equal(findSeat('RN-04-000'), undefined);
  assert.equal(findSeat('RN-92-009'), undefined);
  assert.equal(findSeat('RN-04'), undefined);
});

test('las cámaras dependen de la localidad y la vista aérea se adapta a móviles', () => {
  const a = findSeat('RN-04-010')!, b = findSeat('CO-04-010')!;
  const pose = seatPose(a);
  assert.ok(Math.abs(pose.position[1] - a.position[1] - 1.16) < 1e-9);
  assert.notDeepEqual(pose.position, seatPose(b).position);
  assert.notDeepEqual(seatPose(a).position, seatPose(findSeat('RN-04-011')!).position);
  assert.ok(viewPose('aerial', .72, null, null).position[1] > viewPose('aerial', 1.5, null, null).position[1]);
});

test('el comparador alterna las dos perspectivas visitadas y conserva el estado de luz', () => {
  const first = findSeat('RN-04-010')!, second = findSeat('CO-04-010')!;
  let state = changeSelection(initialSelection, { type: 'seat', seat: first });
  state = changeSelection(state, { type: 'view', view: 'seat' });
  state = changeSelection(state, { type: 'seat', seat: second });
  assert.equal(state.lastPerspective, first, 'localizar una butaca todavía no registra una perspectiva');
  state = changeSelection(state, { type: 'view', view: 'seat' });
  state = changeSelection(state, { type: 'light', mode: 'night' });
  assert.equal(state.previousPerspective, first);
  state = changeSelection(state, { type: 'confirm' });
  const compared = changeSelection(state, { type: 'compare', seat: first });
  assert.equal(compared.view, 'seat');
  assert.equal(compared.sector, first.sector);
  assert.equal(compared.seat, first);
  assert.equal(compared.previousPerspective, second);
  assert.equal(compared.confirmed, false);
  assert.equal(compared.lighting, 'night');
  const back = changeSelection(compared, { type: 'compare', seat: second });
  assert.equal(back.seat, second);
  assert.ok(back.revision > compared.revision);
});

test('el estado conserva la butaca al navegar y bloquea confirmaciones sin disponibilidad', () => {
  const seat = findSeat('RN-04-010')!;
  assert.equal(seat.available, true);
  const location = changeSelection(initialSelection, { type: 'seat', seat });
  const look = changeSelection(location, { type: 'view', view: 'seat' });
  assert.equal(look.view, 'seat');
  const aerial = changeSelection(look, { type: 'view', view: 'aerial' });
  const night = changeSelection(aerial, { type: 'light', mode: 'night' });
  assert.equal(night.seat, seat);
  assert.equal(changeSelection(night, { type: 'confirm' }).confirmed, true);
  const unavailable = INVENTORY.get('arica')!.find(candidate => !candidate.available)!;
  assert.equal(changeSelection(changeSelection(night, { type: 'seat', seat: unavailable }), { type: 'confirm' }).confirmed, false);
  const switchSector = changeSelection(night, { type: 'sector', id: 'arica' });
  assert.equal(switchSector.seat, null);
  assert.equal(switchSector.sector, 'arica');
});
