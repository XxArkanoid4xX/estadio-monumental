# Estadio Monumental 3D

Explorador independiente del Estadio Monumental David Arellano en Macul, Santiago de Chile. El visitante puede recorrer el recinto, comparar tribunas, localizar una localidad de demostración y mirar la cancha desde su propia posición en el modelo.

## Experiencia

- Vista orbital, aérea y de tribuna. Giro, desplazamiento, zoom, pantalla completa y restablecimiento de cámara. Hay controles para mouse, teclado y pantalla táctil.
- Nueve sectores seleccionables desde la escena, el plano y la lista. El plano usa la geometría del modelo y distingue Océano de Rapa Nui en la tribuna poniente. Las etiquetas sobre el modelo se pueden mostrar al explorar el recinto.
- 21.596 localidades generadas con código, sector, fila, número, disponibilidad y precio de demostración. Se pueden elegir desde las gradas, por fila y bloque o mediante un código como `RN-04-010`.
- Cámara a altura aproximada de una persona sentada, giro desde la localidad y confirmación simulada. La selección se conserva al volver a la vista general.
- Comparación entre las dos últimas perspectivas visitadas con altura estimada de observación y distancia horizontal al borde más cercano de la cancha.
- Iluminación diurna y nocturna con focos, graderías escalonadas, fachada de Marathon, cubierta de poniente, pantallas de cabecera y terreno de juego sin pista atlética.

| Tribuna o galería | Ubicación relativa | Localidades de demostración |
| --- | --- | ---: |
| Océano | Poniente | 2.824 |
| Rapa Nui | Poniente, detrás de Océano | 2.004 |
| Cordillera | Oriente | 4.900 |
| Arica | Norte | 3.168 |
| Magallanes | Sur | 3.048 |
| Tucapel | Norponiente | 1.380 |
| Galvarino | Nororiente | 1.446 |
| Lautaro | Suroriente | 1.446 |
| Caupolicán | Surponiente | 1.380 |

## Investigación arquitectónica

- El plano de abonados de Colo-Colo fija la posición relativa de Océano, Rapa Nui, Cordillera y los cuatro codos. Magallanes se incluye como la galería sur documentada en mapas históricos, además de Arica al norte. El documento de abonos distingue Rapa Nui como sector con numeración. Todos los códigos de la aplicación, incluidos los de Rapa Nui, son de demostración. [Plano de abonados de Colo-Colo, p. 3](https://www.colocolo.cl/assets/documents/abonados.pdf) · [Plano histórico de sectores y accesos, Cooperativa](https://www.cooperativa.cl/noticias/site/artic/20100210/asocfile/20100210131023/mapa_entradas.pdf)
- La cancha se modela a escala de 105 × 68 m según la medida publicada para competición internacional. La memoria anual informa una capacidad de referencia de 47.174 personas. El aforo habilitado se determina por evento y la cifra no equivale al inventario de esta aplicación. [Dimensiones publicadas por La Tercera](https://www.latercera.com/el-deportivo/noticia/esta-mas-chica-la-cancha-del-monumental-la-duda-que-quedo-tras-el-triunfo-de-colo-colo-sobre-la-serena/?outputType=base-amp-type) · [Memoria Blanco y Negro S.A., 2019](https://s3.amazonaws.com/statics.wp.colocolo/wp-content/uploads/2020/04/16114835/MEMORIA-BLANCO-Y-NEGRO-S.A.-2019.pdf#page=34)
- Las fotografías aéreas, interiores y exteriores guiaron la planta redondeada con los cuatro codos, el desnivel de la cancha, los accesos de gradería, los volúmenes bajos de circulación alrededor del estadio, las dos torres de fachada con paños vidriados y los módulos curvos de cubierta en Rapa Nui. Las hileras combinan concreto, peldaños amarillos y butacas claras y oscuras en las tribunas. Las posiciones de demostración de los codos y galerías se representan sobre bancos de concreto. [Vista aérea, La Tercera](https://www.latercera.com/el-deportivo/noticia/las-primeras-luces-del-nuevo-estadio-de-colo-colo/HUNVLPP6MVH7JAMU3WTXZEDEMY/) · [Aérea complementaria, Meganoticias](https://www.meganoticias.cl/deportes/445108-remodelacion-nuevo-estadio-monumental-colo-colo-inversion-fecha-centenario-evg-15-04-2024.html) · [Interior, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Colo-Colo_v_Palestino_20200128_02.jpg) · [Fachada de Marathon, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fachada_Estadio_Monumental,_2016-12-21.jpg)
- La escena representa ocho torres en celosía, un marcador en la cabecera sur y una pantalla en la cabecera norte. La distribución exacta de focos, los soportes de pantallas y el contenido mostrado son interpretaciones del modelo. [Iluminación, 24 Horas](https://www.24horas.cl/deportes/futbol-nacional/colo-colo-muestra-como-luce-el-estadio-monumental-tras-cambio-en-la-iluminacion-4629054) · [Pantallas y galerías, T13](https://www.t13.cl/noticia/deportes/copa-america-2015-los-7-pendientes-del-estadio-monumental) · [Historia del estadio, Colo-Colo](https://www.colocolo.cl/estadio)

Los enlaces anteriores son fuentes de referencia. La geometría, texturas y señalética se generan en el proyecto. Las alturas, pendientes, filas, pasos, contornos, accesos y volúmenes se aproximan a partir de imágenes y requieren validación con planos del recinto. Las perspectivas orientan al visitante respecto del modelo. No se garantiza visibilidad ni ubicación física.

## Arquitectura

Se utiliza Vite, React 19, TypeScript y Three.js con OrbitControls. La escena se carga como un módulo independiente. Los elementos estáticos se agrupan en pocos lotes de geometría, las butacas usan instancias y el sector activo recibe geometría detallada. Se dibujan fotogramas cuando cambia la cámara, el tamaño o la escena. En equipos táctiles se limita la densidad de píxeles y se desactivan los mapas de sombras. El proyecto usa fuentes locales y no requiere API ni base de datos.

| Ruta | Responsabilidad |
| --- | --- |
| `src/model` | Plano paramétrico, cancha, graderías, cubiertas, accesos, asientos e iluminación |
| `src/data` | Inventario, disponibilidad y búsqueda de localidades |
| `src/view` | Motor WebGL, navegación orbital, picking y cámaras |
| `src/ui` | Estado de selección, visor y panel de sectores y localidades |
| `tests` | Pruebas de datos, geometría, cámara, estado y recorridos en Chromium |

## Ejecución local

Requisitos: Node.js 24 y npm.

```powershell
npm ci
npm run dev
```

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

Con la previsualización activa en el puerto 4173, ejecuta las pruebas de navegador en otra ventana de PowerShell.

```powershell
npx playwright install chromium
npm run test:browser
```

`MONUMENTAL_URL` puede apuntar a otra compilación o al sitio publicado. `MONUMENTAL_EVIDENCE` guarda capturas en el directorio que indiques. `MONUMENTAL_CHROMIUM` permite usar un Chromium instalado.

## Despliegue y alcance

`vercel.json` configura Vite, instalación reproducible con `npm ci` y compilación con `npm run build` hacia `dist`. El proyecto es estático y no necesita variables de entorno. La rama de producción es `main`.

La selección vive en la sesión de la página. La confirmación es una demostración sin pagos ni reservas. Los accesos exteriores se representan de forma visual y su uso efectivo depende de la operación del recinto y del partido.

## Luz del partido y entorno

El simulador usa SunCalc y la hora civil de Chile para calcular altitud, azimut, amanecer y atardecer. El extremo norte está aproximadamente a 9,57° al este del norte verdadero, medido sobre el polígono de la cancha. Se trazan cinco rayos desde la altura de los ojos para estimar la incidencia de la cubierta y las gradas. Dos proyectores generan sombras cacheadas en modo noche. Las intensidades son visuales. [Cancha en OpenStreetMap](https://www.openstreetmap.org/way/52100765).

La calzada, aceras y volúmenes urbanos agregados al frente de Marathon representan el acceso de forma orientativa. La numeración de las localidades sigue el inventario de demostración. [Referencia del club](https://www.colocolo.cl/museo).
