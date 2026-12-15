import { useReducer, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, CircleHelp, MapPin, Move, X, ZoomIn } from 'lucide-react';
import '@fontsource/barlow-condensed/latin-700.css';
import { StadiumViewer } from './ui/StadiumViewer.tsx';
import { SeatPanel } from './ui/SeatPanel.tsx';
import { changeSelection, initialSelection } from './ui/selection.ts';
import './style.css';

function App() {
  const [state, dispatch] = useReducer(changeSelection, initialSelection);
  const help = useRef<HTMLDialogElement>(null);

  return <>
    <a href="#explorador" className="skip-link">Ir a la experiencia 3D</a>
    <header className="topbar">
      <a href="#" className="brand" aria-label="Monumental 3D, inicio"><span className="brand-mark"><img src="/monumental.svg" width="31" height="31" alt="" /></span><strong>Monumental<span> 3D</span></strong></a>
      <nav aria-label="Navegación principal">
        <a href="#explorador">Explorar</a>
        <a href="#localidades">Localidades</a>
      </nav>
      <button className="help-trigger" aria-label="Controles" onClick={() => help.current?.showModal()}><CircleHelp size={17} /><span>Controles</span></button>
    </header>
    <main className="page">
      <section className="intro" aria-labelledby="title">
        <div className="intro-heading">
          <p className="venue-location"><MapPin size={15} /> Macul, Santiago de Chile</p>
          <h1 id="title">Estadio Monumental<span>.</span></h1>
        </div>
        <div className="intro-copy"><span>David Arellano</span><p>Recorre el estadio, elige tu localidad y mira la cancha desde tu butaca.</p><ArrowDown aria-hidden="true" size={18} /></div>
      </section>
      <div className="workspace">
        <StadiumViewer state={state} dispatch={dispatch} />
        <SeatPanel state={state} dispatch={dispatch} />
      </div>
    </main>
    <footer className="site-footer"><span>Monumental 3D</span><p>Visualización independiente · Las localidades y perspectivas son aproximadas.</p></footer>
    <dialog ref={help} className="help-dialog" aria-labelledby="help-title">
      <div className="dialog-head"><h2 id="help-title">Controles del estadio</h2><button aria-label="Cerrar controles" onClick={() => help.current?.close()}><X size={19} /></button></div>
      <dl>
        <div><Move aria-hidden="true" size={18} /><dt>Girar</dt><dd>Arrastra con un dedo o con el mouse. También puedes usar las flechas con el modelo enfocado.</dd></div>
        <div><ZoomIn aria-hidden="true" size={18} /><dt>Acercar y desplazar</dt><dd>Usa la rueda o pellizca para acercar. Para desplazar, arrastra con dos dedos o con el botón derecho.</dd></div>
        <div><MapPin aria-hidden="true" size={18} /><dt>Elegir una localidad</dt><dd>Selecciona un sector y una butaca en el modelo o en el panel. Usa «Ver desde mi butaca» para mirar la cancha.</dd></div>
      </dl>
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
