# MAE Studio: guía de la web

Sitio: https://jhonbiomae.github.io/MAE/ (GitHub Pages, rama `main`, carpeta raíz).
HTML, CSS y JS sin compilación ni dependencias. Lo que se sube a `main` queda publicado.

**Este repo es público.** Aquí y en los commits no va nada privado: contraseñas, claves, precios sin anunciar, enlaces de videos no listados, datos personales ni planes internos.

## Reglas de trabajo

1. Antes de empezar: `git pull --ff-only`. Nunca trabajar sobre una copia vieja.
2. Nunca `git push --force`.
3. Mostrar el borrador (capturas) y esperar el "súbela" de Jhon antes de hacer push.
4. Si cambia cualquier css o js, subir `?v=N` al mismo número en **todas** las páginas (los iconos y `mae.jpg` también lo llevan).
5. Todo texto nuevo va en inglés, español y francés.
6. Añadir una línea al registro del final en cada subida.
7. Después de subir, dar el número del commit y una lista corta de cambios.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | Portada: texto de entrada, filtro (All / Architecture / Music / Art) y proyectos |
| `about/`, `index/` | Sobre el estudio; lista de todos los proyectos |
| `teshima/`, `bruderklaus/`, `vals/`, `caixaforum/`, `louvre/` | Proyectos de arquitectura |
| `bruderklaus/capilla.js`, `capilla.json` | La capilla en 3D hecha de puntos que se vuelven reales (`live/salon/pagina.js`): se gira, se corta y se entra. La forma (planta, vacío, óculo, puerta) está en el JSON, en metros, y sale del modelo esquemático de MAE Studio |
| `caixaforum/caixa.js` | CaixaForum en 3D hecho de puntos que se vuelven reales (`live/salon/pagina.js`): se gira, se corta (alzado y planta, con sótano), se pasa por debajo y se sube al vestíbulo. Planta y alturas, en metros, dentro del mismo archivo |
| `louvre/marly.js` | La Cour Marly en 3D hecha de puntos que se vuelven reales (`live/salon/pagina.js`): se gira, se corta, se camina y se mueve el sol hasta la noche. Solo la cubierta (57,05 × 42,61 m) tiene medida real; lo demás está dibujado a ojo a partir del film |
| `vals/termas.js` | Las termas de Vals en 3D hechas de puntos que se vuelven reales (`live/salon/pagina.js`): se giran, se cortan, se caminan, se nada, se mueve el sol y se toca la piedra. Muros y piscinas medidos sobre la planta (58 m de largo), alturas sobre los cortes; el terreno es a ojo |
| `vals/espacios.js` | Los 12 espacios y los 5 puntos de piedra de las termas: textos de Mae en tres idiomas y su sitio en la planta |
| `teshima/gota.js`, `gota.json` | El Museo de Arte de Teshima en 3D hecho de puntos que se vuelven reales (`live/salon/pagina.js`): se gira, se corta, se construye con tierra, se camina y, al tocar el piso, nace una gota. El contorno y los dos huecos están deducidos de dos fotos aéreas y de los 40 × 60 m publicados; el terreno, el alto de la entrada, el café y las gotas son a ojo. El eje x pasa por los dos huecos. Textos con prefijo `ts_` y `ts3_` |
| `louvre/estatuas.js` | Las 14 estatuas de la Cour Marly: textos de Mae en tres idiomas, ficha del Louvre, pedestal, foto y crédito. Las fotos van en `louvre/estatuas/` |
| `2027/` | Video musical |
| `js/videos.js`, `media/videos/` | Los videos musicales. Se ven **solo** en la sección Música de la portada (`#music`), debajo de los proyectos; no salen en Todo. Cada uno es un `<a class="vid">` en `index.html` y tiene tres archivos: `nombre.mp4` (1280 px, con sonido), `nombre_p.mp4` (muestra de 5 segundos sin sonido) y `nombre.jpg`. `--r` es la proporción (ancho entre alto). Nombres en `js/i18n.js` con prefijo `vd_`. Solo música propia o con permiso. `videos/` solo redirige |
| `live/` | Mae en vivo: Mae Square, una reinterpretación de Times Square. La persona maneja a Mae; en las pantallas salen los videos de los artistas y cada canción es un edificio. Nada suena si la persona no lo pone. No usar marcas reales en los avisos |
| `live/artistas.js` | La lista de videos de las pantallas: de quién es cada uno, su enlace y su sitio en el mosaico |
| `live/shows.js`, `live/show.ics` | Los shows de Mae Square: cartel con cuenta regresiva en la torre y, a la hora, toda la plaza al ritmo de la canción, igual para todos (cada celular calcula el segundo según su reloj). Al cambiar la fecha, cambiarla en los dos archivos. Ensayo: `live/#ensayo` empieza a los 30 segundos. El sonido solo entra si la persona toca |
| `live/pantallas/` | `videos.mp4`, un solo mosaico de 1664×576 sin sonido con todos los videos, y `avisos.jpg`, una lámina de 2048×2048 con 12 avisos anchos (512×288, 4 por fila) y 12 altos (341×592, 6 por fila, desde y=864) |
| `live/ciudad.js` | El motor de la ciudad: plano, edificios, Mae, el carro, la música (una sola canción a la vez) y sus textos en tres idiomas |
| `live/pulso.js`, `live/pulso/` | El pulso ya medido de cada canción. La música suena directa desde el mp3, **nunca** a través de Web Audio (puede cortar o aplastar el golpe en celulares); las luces siguen estos archivos. Al agregar una canción: `python3 herramientas/pulso.py` |
| `live/estadio/` | Estadio Mae: el escenario propio. La persona elige puesto (pista, grada, arriba, escenario), sube su luz, hace la ola y empieza el concierto. El escenario es una tornamesa gigante: Mae hace de DJ en el centro del disco, que gira a 33 vueltas por minuto, enciende sus surcos con la canción y cuya aguja avanza según el segundo. Suenan las canciones de `temas.js` una tras otra. Se entra por el arco al sur de la ciudad o desde su portada. El público es dibujado, no son personas conectadas: no decir lo contrario. Una canción nueva necesita su ritmo en `RITMO` (golpes por minuto y segundo del primer golpe). En la tarima cabe después el video de un artista grabado en fondo verde |
| `live/estadio/pantallas/` | Los visuales del concierto: tres archivos por canción, con el nombre del mp3. `nombre.mp4` (1872×648, sin sonido, 48 segundos a 120 golpes por minuto, cortes cada 4; a la izquierda la pantalla central de 1152×648 y a la derecha las dos de los lados, de 360×648), `nombre-m.mp4` (el mismo a 1248×432, para el celular) y `nombre.jpg` (12 fotos del montaje, 2×6 de 780×270, por si el video tarda o no corre). La web cuadra los cortes con el golpe cambiando un poco la velocidad, **nunca** saltando en el video: con poca señal lo congela. Solo videos de música y Mae de DJ, nada de arquitectura ni marcas reales |
| `live/salon/` | El salón blanco: un espacio sin paredes donde los edificios filmados están a tamaño real (1:1), dibujados con contorno, aristas y ventanas en línea, y una trama de puntos que da la luz: el sol proyecta sombras de verdad (`SOL`, se calculan una vez por edificio) y adentro hay luz cálida (`LUCES`). Están a los lados de una avenida, como en una biblioteca, con estantes vacíos hasta el horizonte (`caja`), y al entrar llegan todos desde el fondo. De lejos flota su nombre: al tocarlo, Mae va hasta allá. A todos se puede entrar. Se llega por la puerta blanca de la ciudad (`SAL` en `ciudad.js`) y se sale por la negra. Música ambiente propia (`salon.mp3`, en bucle): solo suena si la persona entra con música o toca el botón, y se calla mientras hay un video. Los edificios están en `OBRAS` y los lugares libres en `VACIOS` (`salon.js`). Siempre con el nombre del arquitecto |
| `live/salon/*.bin`, `maquetas.json` | Los edificios ya hechos (puntos, blanco que tapa lo de atrás y plano por donde se camina), sacados del 3D de cada página. Al agregar un proyecto con 3D: `herramientas/maquetas.py` (instrucciones arriba del archivo) y una línea en `OBRAS` |
| `live/salon/real/`, `live/salon/real.js` | Los edificios en versión real. Cada uno pasa de dibujo (`o.re` 0) a real (1) cuando Mae está a menos de 18 m; se descarga al acercarse a 60 m y se suelta a 130 m (85 en celular). `real.js` dibuja CaixaForum, Cour Marly, Vals y Teshima: la luz viene calculada (`<edificio>_<grupo>.jpg`) y el material (ladrillo, piedra, hierro, pasto, agua) se dibuja en el momento, con número por material. `real.json` dice qué hay en cada `.malla`. Se hacen con Blender (`pip install bpy oidn tbb shapely mapbox_earcut contourpy`) en `herramientas/real/`: `saca.js` saca las medidas de cada página, `<edificio>.py` arma y calcula la luz (unos 20 minutos cada uno; `<edificio>.py v` da una vista rápida) y `empaca.py` lo deja en `real/`. La capilla va aparte, con texturas (`afuera`, `adentro`, `plomo`, `piso`, `bolas.json`): `real()` en `salon.js` y `herramientas/capilla_real/`. Las rutas de adentro hay que ajustarlas |
| `live/salon/pagina.js`, `live/salon/real/pag.json` | El mismo edificio real dentro de las cinco páginas de arquitectura (`MAE3D(gl, página, versión)`). Nace en puntos y se vuelve real de abajo hacia arriba; si no carga, se queda en puntos. Usa las mallas y el material del salón (`REAL_SH` en `real.js`), más la luz por partes, para que el sol se mueva: cielo `_c.jpg`, lámparas `_l.jpg`, rebote del sol a tres horas `_i.jpg` y por vértice `_f.bin`; la sombra del sol va en vivo. El relleno negro del corte, la gente y Mae los sigue dibujando cada página; el fuego de la capilla y la tierra de Teshima vuelven a puntos. El interior de CaixaForum (`caixa_int`) solo se usa aquí; sus muebles y cuadros son inventados. Se hace con `<edificio>.py sol`, `caixa_int.py`, `empaca_pag.py <edificio>` y, al final, `sep_vest.py` (marca en `real.json` los triángulos que la página se salta). Las rutas `/home/claude/…` de las herramientas hay que ajustarlas |
| `live/salon/pasea.js`, `cabeza.bin` | Al entrar a un edificio desde su página se camina con Mae, visto desde atrás, como en su mundo: cuerpo, paso, cámara que esquiva los muros y mandos (flechas o W A S D, Mayús para correr; en táctil, un círculo donde se apoya el pulgar izquierdo; arrastrar mira). Cada página dice por dónde se puede andar (`caminar`) y dónde choca la cámara (`tapa`). Usa `live/cuerpo.js`; `cabeza.bin` son los puntos de la cabeza sacados de `live/points.json` con `herramientas/cabeza.js`. La ropa y los pasos son los de `salon.js`: si cambian allá, cambiarlos también aquí |
| `live/cuerpo.js` | El cuerpo de Mae en 3D, compartido por la ciudad y el estadio. `ropa` 0 es la chaqueta violeta (ciudad) y 1 el outfit de leopardo (estadio). El salón blanco usa el mismo outfit y los mismos audífonos, con luz de día |
| `live/temas.js` | La lista de canciones, compartida por la ciudad y por la cabeza |
| `live/mae/` | La cabeza de Mae que se toca (lo que antes era `live/`). En la ciudad está encima de la torre. Los enlaces viejos `live/#cancion` llegan aquí |
| `world/` | El mundo de Mae: globo de puntos (WebGL) con los lugares visitados. `land.bin` son los puntos de tierra, hechos con Natural Earth (dominio público) |
| `work/` | Trabaja conmigo: lo que se puede encargar y cómo escribir. Enlazada desde los pies de página y desde `about/` |
| `css/site.css` | Estilos de todo el sitio |
| `js/i18n.js` | Textos EN / ES / FR y cambio de idioma |
| `js/plans.js`, `img/plan/puntos.json` | Planos vivos: los dibujos de la portada son puntos que estallan al pasar el cursor o el dedo, igual en computador y celular. Los puntos ya vienen hechos en el JSON; al agregar o cambiar un dibujo: `python3 herramientas/puntos.py` |
| `js/next.js` | Siguiente proyecto: al final de cada página, los puntos de su planta forman la planta del que sigue. Orden: Bruder Klaus, CaixaForum, Cour Marly, Vals, Teshima, 2027, Mae Live |
| `js/noche.js` | Modo noche: toda la web en negro, menos `live/`. Va en el `<head>` de todas las páginas, antes del css. Los ojos de Mae en la esquina devuelven la luz |
| `js/sala.js` | La sala secreta: tres toques en los ojos de Mae, en `about/`. Enciende el modo noche |
| `img/logo-mae.svg` | Logotipo de la cabecera |
| `img/plan/` | Dibujo negro de cada proyecto en la portada (PNG, 1400 × 1120) |
| `img/w/` | Fotogramas que aparecen al pasar el cursor |
| `img/bk/` | Dibujos y productos de Bruder Klaus |
| `media/` | Videos alojados en la página y sus portadas |
| `fonts/` | Anton e Inter Tight |

## Diseño

- Blanco y negro. El color solo aparece en Arte y Música (y dentro de los films y las fotos). Excepciones: los Mae del globo de `world/` son fucsia `#f2008c`, el del video 2027, igual que los puntos para tocar en `louvre/` y `vals/`, el agua de `vals/` y `teshima/` es azul, la tierra de `teshima/` es café, el fuego de la capilla es naranja y los ojos de Mae son luz cálida.
- Colores siempre con las variables de `css/site.css` (`--paper`, `--ink`…): así el modo noche funciona solo. Los dibujos y lienzos en negro sobre blanco se invierten con `filter`.
- Logotipo: `img/logo-mae.svg`, con las letras propias de MAE. Lo pone `css/site.css` en la cabecera y toma su color. No deformarlo ni cambiar el espacio entre letras.
- Anton para los títulos de sección; Inter Tight para lo demás.
- Portada: cuatro proyectos por fila en escritorio, dos en móvil. Al pasar el cursor el dibujo estalla en puntos, como con el dedo, y debajo de cada uno va siempre su nombre y "by [autor]", igual en computador y celular. No aparece ninguna foto.
- Planos vivos: los dibujos de la portada son puntos negros. Sin WebGL, o si la persona pidió menos movimiento, se ven las imágenes fijas.
- El título de `2027/` usa las letras propias de MAE, dibujadas en SVG dentro de la página. El alfabeto completo no está en el repo a propósito: no añadirlo sin permiso de Jhon.
- `live/` es la excepción: fondo negro. Dentro de `live/`, el salón blanco es todo blanco y negro; el único color es Mae, con el outfit del concierto, y la luz cálida dentro de los edificios. De lejos los edificios son dibujo; toman sus materiales y colores reales solo cuando Mae se acerca.
- En las cinco páginas de arquitectura el 3D también lleva sus materiales y colores reales; el corte y la planta van rellenos en negro (blanco en modo noche) y la gente es de puntos.
- Los edificios no son de MAE. Cada página de arquitectura lleva el crédito "Architecture: X. Film: MAE Studio."

## Textos

- **La web habla como Mae, en primera persona:** "soy Mae", "fui", "te cuento". Nunca "Mae, nuestro personaje". Tono tranquilo y cercano, de tú (en francés, *tu*); sin posar. Se le pueden dar reacciones propias, pero los datos de las obras deben ser reales. Los textos `alt` y `aria` sí describen a Mae en tercera persona.
- En la portada se dice siempre que los edificios son de sus autores.
- El HTML lleva el texto en inglés y una clave: `data-i="clave"`. También existen `data-i-alt`, `data-i-aria` y `data-i-title`.
- La misma clave debe existir en `en`, `es` y `fr` dentro de `js/i18n.js`.
- Usar un prefijo propio por proyecto (`bk_`, `vals_`, `cx_`, `m07_`). `lv_` ya lo comparten Cour Marly y Mae Live: comprobar que la clave no exista antes de añadir una.

## Agregar un proyecto

1. Copiar la carpeta de un proyecto parecido:
   - `louvre/`: video vertical alojado en la página.
   - `2027/`: video horizontal alojado en la página. Antes se llamaba 2007: `2007/` es solo una redirección y `#2007` abre la canción 2027. No borrarlos. El 2007 de Bruder Klaus es el año real de la capilla: no cambiarlo.
   - `vals/`: video de YouTube.
   - `bruderklaus/`: con dibujos y productos.
2. Cambiar título, descripción, datos, crédito, video e historia.
3. Poner el dibujo en `img/plan/` (negro sobre blanco; después `python3 herramientas/puntos.py`), el fotograma en `img/w/` (para compartir y para `world/`) y el video con su portada en `media/`. GitHub no acepta archivos de más de 100 MB; conviene quedarse por debajo de 30 MB.
4. Añadir los textos en los tres idiomas en `js/i18n.js`.
5. En `index.html`, copiar un `<a class="tile">` y cambiar:
   - `href`: la carpeta.
   - `data-cat`: `architecture`, `music`, `art` o varias separadas por un espacio.
   - `data-by`: el autor.
   - `data-k`: la clave del nombre corto.
   - La imagen y los textos de `cap`.
6. Añadir la línea en `index/index.html`.
7. Enlazarlo en la cadena de "siguiente": el `<a class="next">` del proyecto anterior y el del nuevo.
8. Ponerlo en `world/`, en las pantallas de Mae Square (`live/artistas.js`) y, si tiene 3D, en el salón blanco (`live/salon/`).
9. Subir `?v=` y revisar en escritorio, móvil y los tres idiomas.
- Si el proyecto es un edificio, cambiar también el número donde está escrito: `pu1` en `js/i18n.js` y `about/index.html` (Sobre mí, "Camina conmigo por cinco edificios", que lleva al salón blanco: el edificio tiene que estar ya en el salón) y los textos de `live/salon/salon.js` y `live/salon/index.html`.

## Agregar un lugar en world/

En `world/index.html`, con el mismo `data-k` en los dos:

1. Copiar un `<button class="pin">`: en `data-ll` van latitud y longitud (`"34.49,134.09"`), y en el `span` la clave del nombre de la ciudad. La clase `l` pone el nombre a la izquierda si choca con otro.
2. Copiar un `<a class="card">`: enlace, fotograma y claves del nombre y los datos.
3. Añadir el nombre de la ciudad en los tres idiomas (prefijo `w_`).
4. La vista inicial encuadra Europa occidental (`EUROPA` y `ZE`). Si hay lugares en otros continentes, revisar esa vista.

## Agregar el video de un artista en las pantallas de live/

1. Los videos van juntos en `live/pantallas/videos.mp4` (el celular abre uno solo). Rehacer el mosaico con ffmpeg a partir de `media/`: los horizontales en pedazos de 512×288 y los verticales en 320×576, 20 fps, unos 40 segundos, sin audio, menos de 6 MB. Recortar los subtítulos.
2. En `live/artistas.js`, añadir su línea con nombre, título, enlace y su pedazo `[x, y, ancho, alto]`; si el mosaico crece, cambiar `MOSAICO`.
3. 2027 se queda de primero: es el principal. Solo se ponen artistas con permiso escrito.

## Agregar una canción en live/

1. Poner el mp3 en `live/`, con nombre en minúsculas, sin espacios ni tildes: `mi-cancion.mp3`.
2. En `live/temas.js`, añadir una línea a la lista `TEMAS`. La ciudad tiene cuatro edificios, uno por cada una de las cuatro primeras canciones; para un quinto hay que darle sitio (`SI`), alto (`AL`) y forma (`edificio`) en `live/ciudad.js`:

   ```js
   ['Mi canción','mi-cancion',2,[50,53,55,57,60],[.50,.20,1.15],[.50,.78,1.0],'Artista'],
   ```

   En orden:
   - Nombre que se ve.
   - Archivo sin `.mp3`. También es su enlace: `live/mae/#mi-cancion`.
   - Forma con que abre: 0 Mae, 1 Secciones, 2 Galaxia, 3 Onda.
   - Cinco notas MIDI que combinan con la canción, de grave a aguda.
   - Color A y color B (los del edificio también), en rojo, verde y azul. 1 es el máximo normal; un poco más da brillo.
3. Comprobar que suena, que los toques combinan y que los botones caben en móvil y en ventanas de 830 a 1100 px.

Solo música propia o con permiso.

## Ver el sitio en local

`python3 -m http.server` en la raíz y abrir `http://localhost:8000/`. Mae Live no funciona si se abre el archivo directamente.

## Registro

| Versión | Fecha | Qué cambió |
|---|---|---|
| v59 | 2027-01-02 | Trabaja conmigo: el segundo lugar en los AI Design Awards, debajo de la presentación; el 3D ya no se describe como hecho de puntos |
| v58 | 2027-01-02 | Sobre mí: se quitan las cifras y entran tres enlaces (Camina, Explora, Escucha) al salón blanco, a la ciudad y a la música |
| v57 | 2027-01-01 | En los cinco edificios se camina con Mae, de cuerpo entero y visto desde atrás, como en su mundo. Se quitan las flechas de la pantalla: en celular sale un círculo para el pulgar y en computador se usan las flechas del teclado |
| v56 | 2027-01-01 | Las cinco páginas de arquitectura muestran el edificio real: nace en puntos y se vuelve real, con sol y sombras, noche, corte, planta y recorrido por dentro. CaixaForum estrena interior: vestíbulo, salas, café y auditorio |
| v55 | 2026-12-31 | Salón blanco: los cinco edificios pasan de dibujo a real cuando Mae se acerca. CaixaForum con ladrillo, hierro oxidado y jardín vertical; Cour Marly con piedra, estatuas y cielo de vidrio; Vals con piedra, agua y lámparas; Teshima con concreto blanco, pasto y gotas |
| v54 | 2026-12-31 | Salón blanco: biblioteca de edificios. Avenida y caminos, edificios alineados que llegan desde el horizonte, estantes hasta el infinito y un dibujo mucho más definido: contornos, aristas y ventanas en línea, sombras del sol y luz cálida adentro. La capilla Bruder Klaus pasa de dibujo a real, capa por capa, cuando Mae se acerca |
| v53 | 2026-12-30 | Salón blanco: música ambiente propia. Se elige entrar con música o en silencio, y un botón la prende o la apaga |
| v52 | 2026-12-30 | Salón blanco: Mae va mucho más rápido, los nombres se ven más pequeños de lejos y Mae lleva el abrigo de leopardo y los audífonos del concierto |
| v51 | 2026-12-30 | El salón blanco dentro del mundo de Mae: puerta blanca en la ciudad y cinco edificios en 3D a tamaño real (CaixaForum, Cour Marly, Vals, Bruder Klaus y Teshima), con el nombre flotando de lejos, su video en pantalla grande y entrada a pie. Teshima también sale en las pantallas de Mae Square |
| v50 | 2026-12-30 | Proyecto nuevo: Museo de Arte de Teshima, con el film en inglés, el museo en 3D hecho de puntos, su planta en la portada y su lugar en el mundo de Mae |
| v49 | 2026-12-27 | Estadio Mae: los visuales se ven siempre, también con poca señal, y las pantallas muestran solo los videos de música y Mae de DJ. Portada: en iPhone ya no faltan dibujos, y en computador el cursor hace estallar los puntos igual que el dedo, sin foto |
| v48 | 2026-12-25 | Los videos musicales pasan a la sección Música de la portada; la página aparte solo redirige |
| v47 | 2026-12-25 | Página nueva `videos/` con once videos musicales. Estadio Mae: un montaje propio en las pantallas para cada canción, sin arquitectura, y lista para elegir canción |
| v46 | 2026-12-25 | Estadio Mae: Mae de DJ casi real en las pantallas gigantes, y el Mae de la tornamesa con el mismo outfit |
| v45 | 2026-12-25 | Estadio Mae: Mae de DJ sobre una tornamesa gigante, con público, pantallas en directo, cuatro puestos, luz propia y ola. Puerta en la ciudad |
| v44 | 2026-12-25 | La música suena directa, sin compresor ni correcciones de tiempo repetidas; las luces siguen un pulso ya medido |
| v43 | 2026-12-25 | Primer show en Mae Square, "Your Chaos, Your Music": cartel con cuenta regresiva en la torre, recordatorio para el calendario y show sincronizado por reloj |
| v42 | 2026-12-25 | Página nueva `work/` (Trabaja conmigo) en tres idiomas, enlazada desde `about/` y los pies de página |
| v41 | 2026-12-25 | El video 2007 se llama 2027: video corregido, póster, portada, título, textos, canción, pantallas y avisos de Mae Square. La página pasa a `2027/`; `2007/` redirige y `#2007` sigue abriendo la canción |
| v40 | 2026-12-24 | Mae se ve mejor en Mae Square: cuerpo sólido con luz y sombra, chaqueta violeta, piel negra brillante, ojos más encendidos y una luz que lo sigue por el suelo |
| v39 | 2026-12-24 | Mae en vivo es Mae Square, una reinterpretación de Times Square: pantallas gigantes con los videos de los artistas (por ahora 2027 y las películas de los edificios), avisos, escalera roja y taxis |
| v38 | 2026-12-24 | Ciudad musical: si falla la descarga o el dibujo, lo intenta de nuevo sola, dice la causa y gasta menos memoria en el celular |
| v37 | 2026-12-24 | Ciudad musical: silencio hasta que la persona pone una canción y siempre una sola; más grande, con calles en circuito y la cabeza en una glorieta central |
| v36 | 2026-12-24 | Mae en vivo es una ciudad musical: se maneja a Mae, cada canción es un edificio que se toca, hay un carro con radio y la cabeza queda en la plaza (`live/mae/`) |
| v35 | 2026-12-24 | Termas de Vals en 3D: se camina y se nada, agua azul, la piedra se toca (5 puntos) y Mae explica 12 espacios |
| v34 | 2026-12-24 | Cour Marly: los puntos para tocar las estatuas son fucsia, laten y se ven desde más lejos |
| v33 | 2026-12-24 | Cour Marly: foto de Hipómenes; las 14 estatuas ya tienen foto real |
| v32 | 2026-12-24 | Cour Marly: al acercarse a cada estatua, Mae cuenta su historia; los cuatro corredores pasan al nivel de arriba, como en el Louvre. Sobre mí: pista para el modo noche |
| v31 | 2026-12-24 | La sala secreta en Sobre mí y el modo noche para toda la web |
| v30 | 2026-12-24 | Cour Marly: planta nueva en la portada, sacada del modelo en 3D |
| v29 | 2026-12-24 | Al final de cada proyecto, la planta se transforma en la del siguiente |
| v28 | 2026-12-24 | Capilla: modo Fuego. Se arman los 112 troncos, suben las 24 capas, arde y queda el vacío |
| v27 | 2026-12-24 | Cour Marly: patio en 3D hecho de puntos, con el sol que se mueve, noche, corte, planta y recorrido a pie |
| v26 | 2026-12-24 | CaixaForum: edificio en 3D hecho de puntos, con corte, planta, plaza cubierta y escalera |
| v25 | 2026-12-24 | Portada: la foto del proyecto sale limpia, sin marco de puntos. Toda la web habla en primera persona, como Mae. Capilla: corte en planta, caminar por dentro y alrededor, zoom y aviso de girar más claro |
| v24 | 2026-12-24 | Bruder Klaus: capilla en 3D hecha de puntos, para girarla, cortarla y entrar |
| v23 | 2026-12-24 | El mundo de Mae: los Mae del globo en fucsia |
| v22 | 2026-12-24 | Página nueva: El mundo de Mae (`world/`), con enlace en la cabecera de todas las páginas |
| v21 | 2026-12-24 | CaixaForum: planta baja real en la portada, redibujada de los planos de Herzog & de Meuron (Revista Arquitectura COAM n.º 352, 2008). Si WebGL se apaga, se ven los dibujos fijos |
| v20 | 2026-12-24 | Iconos de pestaña y de celular con la M de MAE; logotipo nuevo en la gorra de la foto de About |
| v19 | 2026-12-24 | Logotipo nuevo en la cabecera, con las letras propias de MAE |
| v18 | 2026-12-24 | 2027: el título usa las letras propias de MAE y se arma pieza por pieza |
| v17 | 2026-12-24 | Portada: planos vivos, hechos de puntos. Nuevo `CLAUDE.md` |
| v16 | 2026-12-24 | Mae Live: la instrucción ya no tapa los botones en ventanas medianas |
| v15 | 2026-12-24 | Páginas nuevas: 2027 y Mae Live, con cuatro canciones |
| v14 | 2026-12-23 | Portada: dibujos más pequeños, cuatro por fila; nombre grande abajo |
| v13 | 2026-12-23 | Cour Marly: crédito a Michel Macary e historia corregida |
| v1 a v12 | 2026-12-22 | Primera versión: portada, About, Index y cuatro proyectos de arquitectura |
