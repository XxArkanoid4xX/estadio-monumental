import type { CSSProperties } from 'react';
import { FIELD, rim, rowDepth, ROW_DEPTH, SECTORS, type Sector, type SectorId } from '../model/layout.ts';

const bounds = { x: -91, z: -94, width: 182, length: 188 };
const width = FIELD.width / 2;
const length = FIELD.length / 2;

function makeOutline(sector: Sector) {
  const edge = (radius: number, reverse: boolean) =>
    Array.from({ length: 25 }, (_, index) => {
      const [x, , z] = rim(sector.edge, (reverse ? 24 - index : index) / 24, radius, 0);
      return `${x.toFixed(1)} ${z.toFixed(1)}`;
    });
  const front = rowDepth(sector.first);
  const back = rowDepth(sector.first + sector.rows - 1) + ROW_DEPTH;
  return `M ${[...edge(front, false), ...edge(back, true)].join(' L ')} Z`;
}

const shapes = SECTORS.map(sector => {
  const [x, , z] = rim(sector.edge, .5, rowDepth(sector.first + Math.floor(sector.rows / 2)), 0);
  const left = x + (sector.id === 'rapa-nui' ? -11 : sector.id === 'oceano' ? 8 : 0);
  return {
    sector,
    path: makeOutline(sector),
    label: {
      left: `${(left - bounds.x) / bounds.width * 100}%`,
      top: `${(z - bounds.z) / bounds.length * 100}%`,
    } satisfies CSSProperties,
  };
});

export function SeatPlan({ selected, choose }: { selected: SectorId | null; choose: (id: SectorId) => void }) {
  return <div className="seat-plan" role="group" aria-label="Plano de los nueve sectores">
    <svg viewBox={`${bounds.x} ${bounds.z} ${bounds.width} ${bounds.length}`} aria-hidden="true">
      <rect className="plan-grass" x={-width} y={-length} width={FIELD.width} height={FIELD.length} />
      <path className="plan-lines" d={`M${-width} 0H${width} M-20 ${-length}v16.5h40v-16.5 M-20 ${length}v-16.5h40v16.5`} />
      <circle className="plan-lines" cx="0" cy="0" r="9.15" />
      {shapes.map(({ sector, path }) => (
        <path key={sector.id} className="plan-stand-shape" data-active={selected === sector.id} d={path} />
      ))}
    </svg>
    {shapes.map(({ sector, label }) => (
      <button key={sector.id} className="plan-label" style={label}
        aria-label={sector.name + ' en el plano'} aria-pressed={selected === sector.id}
        title={sector.name} type="button" onClick={() => choose(sector.id)}>
        {sector.code}
      </button>
    ))}
  </div>;
}
