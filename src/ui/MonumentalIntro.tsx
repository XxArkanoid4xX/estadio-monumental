import { ArrowDown, MapPin } from 'lucide-react';

export function MonumentalIntro() {
  return <section className="intro" aria-labelledby="title">
    <img className="intro-image" src="/monumental-3d.jpg" width={1258} height={609}
      alt="Modelo del Monumental con sus codos, graderías y cubierta de poniente" fetchPriority="high" />
    <div className="intro-heading">
      <p className="venue-location"><MapPin size={15} aria-hidden="true" /> Macul, Santiago de Chile</p>
      <h1 id="title">Estadio <span>Monumental</span></h1>
      <p className="intro-description">Conoce el David Arellano y mira la cancha desde el lugar que elijas.</p>
      <div className="intro-actions">
        <a className="primary-button" href="#experiencia">Explorar estadio <ArrowDown size={15} aria-hidden="true" /></a>
        <a className="secondary-button" href="#localidades">Abrir plano de localidades</a>
      </div>
    </div>
  </section>;
}

export function MonumentalGuide() {
  return <section className="guide" id="guia" aria-labelledby="guide-title">
    <h2 id="guide-title">Tu vista, paso a paso</h2>
    <ol>
      <li><strong>Explora el recinto</strong><p>Arrastra para girar y pellizca o usa la rueda para acercar. Activa la vista aérea para ubicar cada sector.</p></li>
      <li><strong>Elige una localidad</strong><p>Selecciona un sector en el plano y filtra por fila y bloque. También puedes buscar un código, como RN-04-010.</p></li>
      <li><strong>Compara perspectivas</strong><p>Abre dos vistas desde sus localidades. Alterna entre ellas para comparar la altura y la distancia a la cancha.</p></li>
    </ol>
  </section>;
}
