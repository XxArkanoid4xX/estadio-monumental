import type { Seat } from '../data/inventory.ts';
import { FIELD, SECTOR_BY_ID } from '../model/layout.ts';
import { seatPose } from '../view/poses.ts';

const measure = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 });

export function SeatComparison({ current, previous, onCompare }: {
  current: Seat;
  previous: Seat;
  onCompare: (seat: Seat) => void;
}) {
  return <section className="seat-comparison" aria-label="Comparar perspectivas">
    <h3>Comparar perspectivas</h3>
    <div className="comparison-options">
      {[current, previous].map(seat => {
        const [x, y, z] = seatPose(seat).position;
        const distance = Math.hypot(
          Math.max(0, Math.abs(x) - FIELD.width / 2),
          Math.max(0, Math.abs(z) - FIELD.length / 2),
        );
        const active = current.id === seat.id;
        return <button key={seat.id} type="button" aria-pressed={active}
          aria-label={'Ver perspectiva ' + seat.id} onClick={() => {
            if (active) return;
            onCompare(seat);
          }}>
          <strong>{SECTOR_BY_ID.get(seat.sector)?.name} <span>{seat.id}</span></strong>
          <span>Altura est. {measure.format(y)} m</span>
          <span>A la cancha ≈ {measure.format(distance)} m</span>
        </button>;
      })}
    </div>
  </section>;
}
