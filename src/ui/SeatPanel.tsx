import { useId, useState, type Dispatch, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, CircleHelp, MapPin, Search, ScanLine, Ticket, View } from 'lucide-react';
import { findSeat, INVENTORY, TOTAL_SEATS, type Seat } from '../data/inventory.ts';
import { SECTOR_BY_ID, SECTORS, type Sector, type SectorId } from '../model/layout.ts';
import type { Action, ExperienceState } from './selection.ts';
import { SeatPlan } from './SeatPlan.tsx';
import { SeatComparison } from './SeatComparison.tsx';

const integer = new Intl.NumberFormat('es-CL');
const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

interface PanelProps { state: ExperienceState; dispatch: Dispatch<Action> }

function revealViewer() {
  if (window.matchMedia('(max-width: 790px)').matches) {
    document.getElementById('explorador')?.scrollIntoView({ block: 'start' });
  }
}

function SeatSearch({ onFind }: { onFind: (seat: Seat) => void }) {
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState('');
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = new FormData(event.currentTarget).get('seat');
    const seat = findSeat(String(input));
    if (!seat) { setError('No encontramos esa localidad de demostración. Revisa el código.'); return; }
    setError('');
    setOpened(false);
    onFind(seat);
  }
  return <>
    <button className="search-trigger" onClick={() => { setOpened(!opened); setError(''); }} aria-expanded={opened}><Search size={16} /> Buscar por código</button>
    {opened && <form className="seat-search" onSubmit={search}>
      <label htmlFor="seat-code">Código de localidad</label>
      <div><input autoFocus id="seat-code" name="seat" placeholder="Ej. RN-04-010" required /><button type="submit" aria-label="Buscar localidad"><ArrowRight size={17} /></button></div>
      {error && <p role="alert">{error}</p>}
    </form>}
  </>;
}

function RowSeats({ sector, selected, onSeat }: { sector: Sector; selected: Seat | null; onSeat: (seat: Seat) => void }) {
  const seats = INVENTORY.get(sector.id)!;
  const [row, setRow] = useState(selected?.row ?? 1);
  const [block, setBlock] = useState<number | null>(null);
  const rowId = useId();
  const blockId = useId();
  const rowSeats = seats.filter(seat => seat.row === row && (block === null || seat.block === block));
  return <>
    <div className="location-filters">
      <div>
        <label htmlFor={rowId}>Fila</label>
        <select id={rowId} value={row} onChange={event => setRow(Number(event.target.value))}>
          {Array.from({ length: sector.rows }, (_, i) => <option key={i + 1} value={i + 1}>Fila {i + 1}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={blockId}>Bloque</label>
        <select id={blockId} value={block ?? ''} onChange={event => setBlock(event.target.value === '' ? null : Number(event.target.value))}>
          <option value="">Todos</option>
          {Array.from({ length: sector.blocks }, (_, i) => <option key={i} value={i}>Bloque {i + 1}</option>)}
        </select>
      </div>
    </div>
    <div className="seat-options" role="group" aria-label={'Asientos de la fila ' + row}>
      {rowSeats.map(seat => (
        <button key={seat.id} className={!seat.available ? 'unavailable-seat' : ''} aria-pressed={selected?.id === seat.id}
          aria-label={'Asiento ' + seat.number + ', ' + (seat.available ? 'disponible' : 'no disponible')}
          title={seat.id} onClick={() => onSeat(seat)}>
          {seat.number}
        </button>
      ))}
    </div>
    <div className="seat-legend"><span><i /> Disponible</span><span><i /> Seleccionado</span><span><i /> No disponible</span></div>
  </>;
}

function CurrentSeat({ seat, state, dispatch }: PanelProps & { seat: Seat }) {
  return <div className="current-seat">
    <div className="current-seat-title">
      <Ticket size={18} /><strong>{seat.id}</strong>
      <span className={seat.available ? 'seat-state available' : 'seat-state'}>{seat.available ? 'Disponible' : 'No disponible'}</span>
    </div>
    <dl>
      <div><dt>Fila</dt><dd>{seat.row}</dd></div>
      <div><dt>Asiento</dt><dd>{seat.number}</dd></div>
      <div><dt>Precio simulado</dt><dd>{currency.format(seat.price)}</dd></div>
    </dl>
    <button className="primary-button" onClick={() => {
      dispatch({ type: 'view', view: state.view === 'seat' ? 'location' : 'seat' });
      revealViewer();
    }}>
      {state.view === 'seat' ? <MapPin size={17} /> : <View size={17} />}
      {state.view === 'seat' ? 'Ver ubicación' : 'Ver desde mi butaca'}
    </button>
    {state.confirmed
      ? <p className="confirmation" role="status"><Check size={16} /> Selección de demostración confirmada</p>
      : <button className="secondary-button confirm-button" disabled={!seat.available} onClick={() => dispatch({ type: 'confirm' })}>Confirmar selección</button>}
  </div>;
}

function SectorList({ onSector }: { onSector: (id: SectorId) => void }) {
  return <div className="sector-list">
    {SECTORS.map(sector => <button className="sector-button" key={sector.id} onClick={() => onSector(sector.id)}>
      <span className="sector-code">{sector.code}</span>
      <span className="sector-name"><strong>{sector.name}</strong><small>{sector.side} · {sector.kind}</small></span>
      <ChevronRight aria-hidden="true" size={15} />
    </button>)}
  </div>;
}

export function SeatPanel({ state, dispatch }: PanelProps) {
  const sector = state.sector ? SECTOR_BY_ID.get(state.sector) : undefined;
  const seats = sector ? INVENTORY.get(sector.id)! : [];
  const onSeat = (seat: Seat) => dispatch({ type: 'seat', seat });
  const onSector = (id: SectorId) => dispatch({ type: 'sector', id });
  return <aside className="seat-panel" id="localidades" tabIndex={-1} aria-labelledby="panel-heading">
    <div className="panel-heading">
      {sector && <button className="back-button" onClick={() => dispatch({ type: 'clear' })}><ArrowLeft size={14} /> Todos los sectores</button>}
      <span className="panel-kicker"><ScanLine size={15} /> {sector ? sector.kind + ' · ' + sector.side : 'Plano interactivo'}</span>
      <h2 id="panel-heading">{sector ? sector.name : 'Sectores'}</h2>
      {sector
        ? <p>{integer.format(seats.length)} localidades de demostración · {currency.format(sector.price)}</p>
        : <p>{integer.format(TOTAL_SEATS)} localidades de demostración</p>}
    </div>
    <div className={'panel-body' + (sector ? ' active-sector' : '')}>
      <SeatPlan selected={state.sector} choose={onSector} />
      {sector ? <>
        {state.seat && <CurrentSeat seat={state.seat} state={state} dispatch={dispatch} />}
        {state.view === 'seat' && state.seat && state.previousPerspective && (
          <SeatComparison current={state.seat} previous={state.previousPerspective} onCompare={seat => {
            dispatch({ type: 'compare', seat });
            revealViewer();
          }} />
        )}
        <RowSeats key={sector.id + ':' + (state.seat?.row ?? 1)} sector={sector} selected={state.seat} onSeat={onSeat} />
        {!state.seat && <p className="panel-tip"><ArrowUpRight size={15} /> También puedes seleccionar una localidad directamente en el modelo.</p>}
        {!sector.chairs && <p className="panel-tip">La galería o el codo se representa con gradas de hormigón. Los números señalan posiciones simuladas en la grada.</p>}
      </> : <SectorList onSector={onSector} />}
    </div>
    <div className="panel-footer">
      <SeatSearch onFind={onSeat} />
      <p><CircleHelp size={14} /> Localidades, precios y disponibilidad de demostración.</p>
    </div>
  </aside>;
}
