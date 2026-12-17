import { useEffect, useMemo, useRef, useState, type Dispatch } from 'react';
import { Aperture, Box, Compass, Expand, Layers3, Minus, Moon, MoveUpRight, Plus, RotateCcw, Sun } from 'lucide-react';
import { SECTORS, SECTOR_BY_ID } from '../model/layout.ts';
import type { mountStadium } from '../view/engine.ts';
import type { ViewMode } from '../view/poses.ts';
import type { Action, ExperienceState } from './selection.ts';
import { currentMatchTime, readSun, type MatchTime, type SolarReading } from '../model/solar.ts';
import { SolarControls } from './SolarControls.tsx';

const viewNames: Record<ViewMode, string> = {
  overview: 'Vista general', aerial: 'Vista aérea', sector: 'Vista de tribuna',
  location: 'Ubicación de la butaca', seat: 'Vista desde tu butaca',
};

interface ViewerProps { state: ExperienceState; dispatch: Dispatch<Action> }

export function StadiumViewer({ state, dispatch }: ViewerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof mountStadium> | null>(null);
  const current = useRef(state);
  const stage = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [sceneKey, setSceneKey] = useState(0);
  const [labels, setLabels] = useState(false);
  const [clock, setClock] = useState<MatchTime | null>(null);
  const sun = useMemo(() => clock ? readSun(clock) : null, [clock]);
  const [sample, setSample] = useState<{ sun: SolarReading; seat: string; exposure?: string }>();
  useEffect(() => {
    if (status !== 'ready') return;
    const request = requestAnimationFrame(() => {
      const exposure = engine.current?.setSolar(sun ?? undefined, state.seat);
      if (sun && state.seat) setSample({ sun, seat: state.seat.id, exposure });
    });
    return () => cancelAnimationFrame(request);
  }, [status, state.seat, sun]);

  useEffect(() => {
    current.current = state;
    engine.current?.update(state);
  }, [state]);

  useEffect(() => {
    let active = true;
    const element = canvas.current!;
    import('../view/engine.ts').then(({ mountStadium }) => {
      if (!active) return;
      engine.current = mountStadium(element, {
        onSector: id => dispatch({ type: 'sector', id }),
        onSeat: seat => dispatch({ type: 'seat', seat }),
        onContextLost: () => setStatus('unavailable'),
      }, current.current);
      setStatus('ready');
    }).catch(error => {
      if (!active) return;
      setStatus('unavailable');
      console.warn('No se pudo iniciar la vista 3D.', error);
    });
    return () => { active = false; engine.current?.dispose(); engine.current = null; };
  }, [dispatch, sceneKey]);

  function chooseView(view: ViewMode) { dispatch({ type: 'view', view }); }
  const showLabels = labels && (state.view === 'aerial' || state.view === 'overview');
  const sector = state.sector ? SECTOR_BY_ID.get(state.sector) : null;

  return (
    <section ref={stage} id="explorador" className="viewer" data-mode={state.view} data-light={sun ? (sun.altitude < -4 ? 'night' : 'day') : state.lighting} aria-label="Explorador 3D">
      <div className="viewport" data-render={status}>
        <canvas ref={canvas} tabIndex={status === 'ready' ? 0 : -1} aria-label="Modelo 3D. Arrastra para girar, usa dos dedos o la rueda para acercar y las flechas del teclado para cambiar el ángulo." />
        <div data-marker-layer className="marker-layer" hidden={!showLabels}>
          {SECTORS.map(item => (
            <button type="button" key={item.id} data-sector-marker={item.id} onClick={() => dispatch({ type: 'sector', id: item.id })}>{item.name}</button>
          ))}
        </div>
        {status !== 'ready' && <div className="viewer-status" role="status">
          <Box size={28} />
          {status === 'loading' ? <p>Cargando el estadio…</p> : <>
            <p>La vista 3D no se pudo iniciar en este dispositivo.</p>
            <button className="secondary-button" onClick={() => { setStatus('loading'); setSceneKey(sceneKey + 1); }}>Volver a intentar</button>
          </>}
        </div>}
      </div>
      <div className="viewer-top">
        <div className="mode-status"><span className="active-dot" />{viewNames[state.view]}</div>
        <div className="light-control" aria-label="Iluminación">
          <button aria-label="Iluminación diurna" title="Día" aria-pressed={!clock && state.lighting === 'day'} onClick={() => { setClock(null); dispatch({ type: 'light', mode: 'day' }); }}><Sun size={16} /></button>
          <button aria-label="Iluminación nocturna" title="Noche" aria-pressed={!clock && state.lighting === 'night'} onClick={() => { setClock(null); dispatch({ type: 'light', mode: 'night' }); }}><Moon size={15} /></button>
        </div>
      </div>
      <SolarControls clock={clock} reading={sun} change={setClock} current={currentMatchTime} seatCode={state.seat?.id}
        exposure={sample?.sun === sun && sample?.seat === state.seat?.id ? sample?.exposure : undefined} />
      {state.view === 'seat' && state.seat && <div className="seat-view-label"><Aperture size={17} />{sector?.name} · Fila {state.seat.row}, asiento {state.seat.number}</div>}
      <div className="control-rail" aria-label="Controles de cámara">
        <button aria-label="Acercar" title="Acercar" disabled={status !== 'ready'} onClick={() => engine.current?.zoom(.83)}><Plus size={18} /></button>
        <button aria-label="Alejar" title="Alejar" disabled={status !== 'ready'} onClick={() => engine.current?.zoom(1.2)}><Minus size={18} /></button>
        <button aria-label="Restablecer cámara" title="Restablecer cámara" onClick={() => chooseView('overview')}><RotateCcw size={15} /></button>
        <button aria-label="Etiquetas de sectores" title="Etiquetas de sectores" aria-pressed={showLabels} disabled={state.view !== 'aerial' && state.view !== 'overview'} onClick={() => setLabels(!labels)}><Layers3 size={16} /></button>
        <button aria-label="Pantalla completa" title="Pantalla completa" hidden={!document.fullscreenEnabled} onClick={() => {
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
          else void stage.current?.requestFullscreen().catch(() => {});
        }}><Expand size={15} /></button>
      </div>
      <div className="viewer-bottom">
        <div className="view-tabs" aria-label="Vistas del recinto">
          <button aria-pressed={state.view === 'overview'} onClick={() => chooseView('overview')}><Box size={15} /> General</button>
          <button aria-pressed={state.view === 'aerial'} onClick={() => chooseView('aerial')}><Compass size={15} /> Aérea</button>
          {sector && state.view !== 'seat' && <button aria-pressed={state.view === 'sector'} onClick={() => chooseView('sector')}><MoveUpRight size={15} /> Sector</button>}
          {state.view === 'seat' && <button onClick={() => chooseView('location')}>Volver a la butaca</button>}
        </div>
        <span className="viewer-hint">{state.view === 'seat' ? 'Arrastra para mirar alrededor' : 'Arrastra para girar · desplaza para acercar'}</span>
      </div>
    </section>
  );
}
