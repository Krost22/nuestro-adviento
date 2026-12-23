# 🌟 Plan de calidad AAA: los 24 regalos

Este plan sube los 24 minijuegos de "funcionan" a "excepcionales" **sin cambiar su premisa**: cada día conserva su idea, su gesto y su pieza de la colección. Lo que cambia es cómo se sienten: más fases, más respuesta al dedo, más sonido, la pieza real en el momento clave y un final que se recuerde.

Se apoya en lo que dicen los estudios y los creadores de juegos premiados ([sección 2](#2-lo-que-dice-la-investigación)). Con eso arma una rúbrica con nota ([sección 3](#3-la-rúbrica-cómo-se-califica-cada-regalo)), mejoras comunes que suben a los 24 de una vez ([sección 4](#4-fase-0-el-kit-aaa)) y un plan para cada día ([sección 6](#6-plan-por-regalo)). Escrito el 24 de noviembre de 2026; complementa a [REGALOS.md](REGALOS.md), que sigue siendo la lista de los regalos y su contenido.

**Cómo se usa:** antes de dar un regalo por terminado, se juega completo, se califica con la rúbrica y se revisa su lista de "imprescindible". Meta: **90/100 o más** en cada uno, sin ningún criterio por debajo de 8.

## Índice

1. [Qué significa "AAA" aquí](#1-qué-significa-aaa-aquí)
2. [Lo que dice la investigación](#2-lo-que-dice-la-investigación)
3. [La rúbrica: cómo se califica cada regalo](#3-la-rúbrica-cómo-se-califica-cada-regalo)
4. [Fase 0: el kit AAA](#4-fase-0-el-kit-aaa)
5. [Biblia de arte, movimiento, sonido y vibración](#5-biblia-de-arte-movimiento-sonido-y-vibración)
6. [Plan por regalo](#6-plan-por-regalo)
7. [La huella de cada regalo en el cuarto](#7-la-huella-de-cada-regalo-en-el-cuarto)
8. [Calendario](#8-calendario)
9. [Cómo se prueba](#9-cómo-se-prueba)
10. [Riesgos y lo que hay que decidir](#10-riesgos-y-lo-que-hay-que-decidir)
11. [Fuentes](#11-fuentes)

## 1. Qué significa "AAA" aquí

En la industria, AAA quiere decir presupuesto enorme. Aquí quiere decir otra cosa: **una sola jugadora, en su celular, un regalo por día, de 2 a 4 minutos**. No se trata de tamaño sino de pulido, coherencia, emoción y cero roces. Es la liga de *Florence*: un juego corto de una historia de amor que ganó el Apple Design Award de 2018 y el BAFTA a mejor juego móvil de 2019 por la intensidad de lo que hace sentir, no por su tamaño.

Tres reglas que no cambian (son las que pediste):

1. **Ella nunca pierde.** Nada de frustración y nunca se le muestran premios que no escogió.
2. **Cada día usa su pieza real**: el modelo 3D de la colección o la pieza hecha en código, con su estilo de crochet.
3. **Largos y con mucha interacción**: varias fases que responden al dedo, no un solo gesto.

Para saber qué califica como "sobresaliente", la referencia más cercana a este proyecto son los Apple Design Awards, que premian apps y juegos en seis categorías: diversión y encanto (*Delight and Fun*), interacción, imagen (*Visuals and Graphics*), innovación, inclusión e impacto social. La rúbrica de la sección 3 cubre las seis; el "impacto social" aquí es el impacto en ella.

## 2. Lo que dice la investigación

### 2.1 La sensación al tacto ("jugo")

**Lo que dicen.** La *sensación de juego* (*game feel*) es lo que se siente al controlar algo: respuesta, peso, ritmo. En la charla *Juice it or lose it* (2012), Martin Jonasson y Petri Purho toman un Breakout soso y lo vuelven irresistible solo con respuesta abundante: estelas, colores, sacudidas, animaciones con curvas y caras que parpadean. En *The Art of Screenshake* (2013), Jan Willem Nijman de Vlambeer le hace 30 retoques pequeños a un juego de naves aburrido, entre ellos la **pausa de impacto** (congelar unos milisegundos al golpear), la **permanencia** (que lo que pasó deje marcas en pantalla) y la cámara lenta.

**El límite.** El estudio más grande sobre esto (Kao, 2020, con 3.018 jugadores) comparó el mismo juego sin jugo, con jugo medio, alto y extremo. Sin jugo y con jugo extremo, la gente jugó menos, la pasó peor y lo hizo peor. **El punto óptimo es medio-alto, nunca extremo.**

**Lo que tomamos:**
- Cada toque responde en el mismo cuadro, con imagen, sonido y (en Android) vibración.
- Pausa de impacto de 40 a 80 ms solo en los golpes importantes.
- Permanencia: lo que ella hace se queda (virutas, pétalos, glaseado, gatos atrapados).
- Jugo medio-alto, y todo lo que sacude se apaga con "reducir movimiento".

### 2.2 Una mecánica que signifique algo

**Lo que dicen.**
- *Florence* (Mountains, de Ken Wong, el de *Monument Valley*) cuenta un amor casi sin palabras. Cada capítulo es un minijuego cuyo gesto refuerza ese momento de la relación, y los primeros enseñan a jugar al mismo tiempo que presentan a los personajes.
- En *It Takes Two* (juego del año 2021), Josef Fares pregunta primero a dónde va la historia de la pareja y después qué mecánica haría vivir eso. Casi cada nivel trae una mecánica nueva que no se repite. Por ejemplo, cuando la pareja perdió la atracción, eso se volvió un imán partido en dos. Fares dice que prototipar es fácil; **pulir es lo difícil**.
- En *What Remains of Edith Finch*, cada historia tiene su propia mecánica. Ian Dallas: "empezamos por la experiencia y vamos hacia afuera". La clave fue mantener cada mecánica simple.

**Lo que tomamos:** cada regalo tiene una frase de "lo que ella hace = lo que significa" (está en cada día de la sección 6). Los 24 gestos ya son distintos, como en *It Takes Two*. Ahora se trata de que cada uno sea simple y profundo: varias fases sobre el mismo gesto.

### 2.3 Enseñar jugando

**Lo que dicen.**
- Nintendo diseña los niveles de *Super Mario 3D Land* y *3D World* en cuatro tiempos, tomados del *kishōtenketsu*: presentar, desarrollar, girar, cerrar. Lo describe Koichi Hayashida.
- *WarioWare* da toda la instrucción en una o dos palabras ("¡Atrapa!", "¡Salta!").
- La guía de Apple para enseñar en juegos pide enseñar un paso a la vez, dejar actuar pronto y dar ayuda en contexto.
- Toca Boca lo resume así: "un buen juguete no necesita instrucciones".

**Lo que tomamos:**
- Cada regalo se arma en **cuatro actos: presenta, desarrolla, giro y cierre**.
- La primera instrucción es un verbo en grande y un objeto que invita al gesto.
- La manito aparece solo si ella no hace nada en 4 segundos.
- Nada de párrafos de instrucciones.

### 2.4 Sin frustración, sin aburrirse

**Lo que dicen.**
- Jenova Chen (*flOw*, *Journey*) llevó la teoría del *flujo* de Csikszentmihalyi a los juegos: el reto debe ir a la par de la habilidad, y mejor si la jugadora lo regula sin darse cuenta.
- *Unpacking* no tiene puntajes, ni tiempo, ni forma de perder, y es de los juegos más queridos de los últimos años.
- *Celeste*, siendo difícil, ayuda en secreto:
  - *tiempo de coyote*: todavía se puede saltar un instante después de salirse del borde;
  - salto guardado: si se toca justo antes de caer, salta al aterrizar;
  - gravedad más suave en la punta del salto;
  - corrección de esquinas.
- Su modo de ayuda visible es opcional, y lo renombraron de "modo trampa" a "modo asistido" para no juzgar.

**Lo que tomamos:**
- Ayuda invisible siempre encendida: imanes, márgenes generosos y ventanas de tiempo anchas.
- Ayuda escalonada cuando se atasca: más ayuda cuanto más tiempo lleve sin avanzar.
- Nunca hay "perdiste": un error da risa, no castigo.

### 2.5 El pico y el final

**Lo que dicen.** Por la regla pico-final (Kahneman), una experiencia se recuerda por su momento más intenso y por cómo terminó. En juegos casuales, Gutwin y su equipo (CHI 2016) cambiaron solo el orden de los momentos, en juegos por lo demás idénticos, y la experiencia reportada cambió. Además, las ganas de volver a jugar dependen de ese recuerdo.

**Lo que tomamos:**
- Cada regalo diseña su **momento firma**: cámara lenta, la música entra completa y aparece la pieza real.
- Cada regalo **cierra arriba**: los últimos 20 segundos son los mejores, nunca un final que se apaga.

### 2.6 Sonido que se toca

**Lo que dicen.**
- *Unpacking* tiene más de 14.000 sonidos de foley. Cada objeto suena distinto según la superficie y según la velocidad con que se pone, y cuando chocan dos materiales manda el más blando.
- En *Assemble with Care* (ustwo), la meta fue que algo digital se sintiera físico. El pegante suena como alguien revolviendo una carbonara.
- La música de juegos se adapta de dos maneras:
  - por **capas** que se suman o se quitan según la intensidad;
  - por **tramos** que se encadenan.
- Los **remates** (*stingers*) se escriben en la tonalidad de la música para no chocar.
- *Rhythm Heaven* se diseñó para jugarse oyendo. Juntar el sonido con el gesto hizo que el ritmo se sintiera justo.

**Lo que tomamos:**
- Paletas de sonidos por material, con variaciones y según la velocidad del dedo (`k.noiseLoop` ya existe).
- Música del día en capas que suben con el progreso.
- Remates en la tonalidad.
- Medio segundo de silencio antes del momento firma.

### 2.7 Vibración con sentido

**Lo que dicen.** Apple diseña su respuesta táctil con tres principios:
- **causalidad**: se nota qué la produjo;
- **armonía**: sonido, imagen y vibración van juntos;
- **utilidad**: solo cuando aporta.

Distingue golpes cortos (*transitorios*) de vibraciones continuas. Un estudio de la Universidad de Waterloo encontró que los adornos de vibración mejoran la experiencia en juegos.

**En la web:**
- Android vibra con `navigator.vibrate`.
- En iPhone, Safari 18 le dio vibración al interruptor `<input type="checkbox" switch>`, y algunos lo activaban por código. Según los reportes, ese truco dejó de funcionar en iOS 26.5, pero un toque real de ella sobre un interruptor sí vibra.

**Lo que tomamos:**
- Seis vibraciones con nombre, siempre junto a un sonido.
- En iPhone, probar interruptores ocultos debajo de los toques directos de ella.
- Ningún regalo depende de vibrar.

### 2.8 Animación con vida

**Lo que dicen.** Los 12 principios de animación de Disney se adaptan a los juegos:
- **anticipación** antes de cada acción;
- **aplastar y estirar**, que según cuánto se usa dice de qué material es algo;
- **continuidad**: el pelo, las cintas y los hilos siguen moviéndose después;
- **exageración**.

**Lo que tomamos:** anticipación de 0,1 a 0,2 s antes de toda acción grande, rebote al tocar, y curvas de movimiento según el material ([sección 5](#5-biblia-de-arte-movimiento-sonido-y-vibración)).

### 2.9 Para el pulgar

**Lo que dicen.**
- Steven Hoober observó a más de 1.300 personas con su celular: el 75 % toca solo con el pulgar, y la precisión cae hacia las esquinas.
- Para usarlo con una mano, Parhi y su equipo (2006) recomiendan blancos de 9,2 mm para un toque suelto y 9,6 mm para toques seguidos. Eso es unos 56 px en un iPhone.
- El mínimo de Apple es 44 puntos.

**Lo que tomamos:**
- Lo principal se juega en los dos tercios de abajo.
- Botones de 44 px o más, y de 56 px o más en lo que se toca muchas veces seguidas.
- Nunca se pide alcanzar las esquinas de arriba.

### 2.10 Accesible y cómodo

**Lo que dicen.** Las Game Accessibility Guidelines piden lo básico:
- que el color nunca sea la única pista;
- buen contraste;
- subtítulos para lo hablado;
- no usar destellos.

Para el movimiento, piden no exigir una sincronía precisa para avanzar, o dar una alternativa.

**Lo que tomamos:**
- Color y forma juntos.
- Textos de 16 px o más.
- Subtítulos para tu voz.
- Nada que destelle más de 3 veces por segundo.
- "Reducir movimiento" respetado en todo.
- En los juegos de ritmo y salto (10, 15 y 22), ayuda automática.
- Todo sensor tiene su plan B con el dedo (ya existe).

### 2.11 Sensores y ritmo en el celular

**Lo que dicen.**
- **Inclinar:** los estudios calibran la posición neutra (la que la persona tiene cómoda), ponen una zona muerta alrededor y deciden si la inclinación mueve la posición o la velocidad.
- **Ritmo en el navegador:**
  - las notas se programan con el reloj del audio (`AudioContext.currentTime`), no con el de la pantalla;
  - se resta la latencia de salida (`outputLatency`, en Safari desde la 18.4), que con audífonos Bluetooth se nota;
  - se calibra con unos toques al ritmo, como hace *Rhythm Quest*.

**Lo que tomamos:** `k.tilt`, con calibración, zona muerta y suavizado, y `k.beat`, con reloj de audio, latencia y calibración escondida ([sección 4](#4-fase-0-el-kit-aaa)).

### 2.12 Hecho para una persona

**Lo que dicen.**
- Josh Wardle hizo *Wordle* para su pareja. Una sola palabra al día crea escasez, se juega en unos 3 minutos y no tiene nada de sobra.
- Jesse Schell, en *The Art of Game Design*, define la diversión como "placer con sorpresas".
- El marco MDA (Hunicke, LeBlanc y Zubek) nombra ocho tipos de diversión: sensación, fantasía, narrativa, reto, compañía, descubrimiento, expresión y relajo.

**Lo que tomamos:**
- Uno por día convierte cada regalo en un evento.
- Cada regalo trae al menos un **secreto** que premia la curiosidad.
- Los 24 reparten bien los tipos de diversión (ver la tabla de la sección 6), para que ningún día se sienta igual al anterior.

## 3. La rúbrica: cómo se califica cada regalo

Diez criterios de 0 a 10. **Sobresaliente: 90 o más y ningún criterio por debajo de 8.** Para publicarlo, mínimo 85.

| # | Criterio | Cómo se ve un 10 | Se apoya en |
|---|---|---|---|
| 1 | **Claridad** | Se entiende en 5 segundos sin leer: un verbo, un objeto que invita, manito solo si hace falta | WarioWare, Toca Boca, Celia Hodent (señales y respuesta) |
| 2 | **Respuesta al tacto** | Todo toque responde en el mismo cuadro con imagen, sonido y vibración; pausa de impacto en lo importante; jugo medio-alto | Jonasson y Purho, Nijman, Kao |
| 3 | **Ritmo y fases** | Cuatro actos con un giro; 2 a 4 minutos (los días especiales, hasta 6); sin esperas muertas ni relleno | Kishōtenketsu, It Takes Two |
| 4 | **Pico y final** | Un momento firma que se recuerda y un final que cierra arriba, con algo que se queda | Regla pico-final |
| 5 | **La pieza real** | La pieza del día aparece, protagoniza un momento clave y combina con su crochet | La premisa del proyecto |
| 6 | **Significado** | La mecánica dice algo de ustedes y el contenido es real (fotos, voz, textos) | Florence, Edith Finch |
| 7 | **Arte y animación** | Todo combina: materiales, luz, anticipación, rebotes; nada de emoji como dibujo principal | 12 principios, Apple (imagen) |
| 8 | **Sonido, música y vibración** | Materiales con variación, música del día con capas, mezcla limpia, silencio a tiempo, vibración con sentido | Unpacking, música adaptativa, Apple |
| 9 | **Sin frustración y accesible** | No se pierde, ayuda invisible y escalonada, plan B para sensores, textos y botones grandes, "reducir movimiento" | Celeste, Unpacking, Game Accessibility Guidelines |
| 10 | **Técnica** | 60 cuadros por segundo (30 en ahorro de batería sin romperse), cero errores, de 360 × 640 a computador, pausa y retoma | Pruebas de la sección 9 |

**Cómo poner la nota de cada criterio:**
- **10:** como un juego premiado.
- **8:** muy bueno, con detalles por pulir.
- **6:** funciona, pero se siente de prueba.
- **4:** le falta una fase, la pieza o el sonido.
- **2:** no cumple.

## 4. Fase 0: el kit AAA

Lo que más rinde es mejorar una vez el kit común (`src/gifts/kit.js`) para que los 24 lo usen. Estas son las piezas, en orden de prioridad.

> **Estado (24 de noviembre):** las mejoras 1 a 15 están hechas (en `src/gifts/kit/`) y documentadas en el [README](README.md#el-kit-de-los-regalos). La 16 (ritmo) quedó hecha el 26 de noviembre: `k.beat` en `kit.js`.
> - Los 24 juegos ya ganan sin tocarlos: `k.burst` y `k.rain` usan las partículas nuevas, y `k.buzz` usa las vibraciones nuevas.
> - Los días 1 y 2 ya guardan su recuerdo para el 24.
> - Se prueba todo en el **Banco del kit** (`laboratorio.html?banco=1`) y con `npm run probar`: los 24 abren sin errores, y los días 1 y 2 se juegan completos por bot en 360 × 640, 390 × 844 y computador, también con el procesador lento y con "reducir movimiento".
> - Desde ahora, cada regalo que se mejore usa el kit y suma su bot en `tools/bots/`.

| # | Mejora | Qué hace | API propuesta | Prioridad |
|---|---|---|---|---|
| 1 | Partículas en lienzo | Reemplaza `k.burst` y `k.rain`, que hoy crean un `<span>` con emoji por partícula. Un lienzo por regalo, partículas recicladas y dibujadas una vez (chispa con brillo, polvo, pétalo, confeti de papel, copo, moneda, corazón), física simple y brillo aditivo. Hasta 400 en pantalla; baja solo si el celular sufre | `k.fx.emit('chispa', x, y, { n, fuerza, color })`, `k.fx.rain('pétalo')` | Antes del 27 nov |
| 2 | Jugo | `pop` (rebote), `squash` (aplastar según el golpe), `shake` (sacudida suave, máx. 6 px), `hitstop` (pausa de impacto), `slowmo` (cámara lenta global), `ring` (onda), `float` ("+3" que sube), `glow` (halo que respira en lo que se puede tocar) | `k.juice.*` (la cámara lenta usa `gsap.globalTimeline.timeScale` y una escala de tiempo que lee `k.loop`) | Antes del 27 nov |
| 3 | Sonido por material | Papel, cartón, madera, vidrio, metal, lana, tela, agua, cera, plástico y campana: de 3 a 6 variaciones cada uno, con tono y volumen al azar, según la velocidad del dedo. Lo continuo usa `k.noiseLoop` | `k.material('papel').play(velocidad)` | Antes del 27 nov |
| 4 | Vibraciones con nombre | Toque, clic, éxito, golpe, latido y ronroneo (tabla en la sección 5), siempre junto a un sonido | `k.haptic('latido')` | Antes del 27 nov |
| 5 | Enseñanza escalonada | Al entrar, el verbo en grande 1,2 s y el objeto que invita. A los 4 s sin intentar, la manito; a los 10 s, la meta brilla; a los 20 s, el paso avanza un poco solo | `k.teach({ verbo, objeto, gesto, meta })` | Antes del 27 nov |
| 6 | Ayuda invisible | Cuenta el atasco (tiempo sin avanzar y fallos seguidos) y da un nivel de 0 a 3: imanes más grandes, ventanas de tiempo más anchas, todo más lento, metas que brillan y, en el nivel 3, el paso se completa con gracia. Ella nunca ve un "fallaste" | `k.assist.level`, `k.assist.fail()`, `k.assist.progress()` | Antes del 27 nov |
| 7 | Actos | Cada regalo es una lista de actos con nombre. Entre uno y otro hay transición (barrido de luz, cambio de cielo) e indicador de puntos (como el del día 1). Se guarda en qué acto va: si cierra, retoma desde ahí | `k.acts([...])` | Antes del 27 nov |
| 8 | Recuerdos para el 24 | Al terminar, cada regalo guarda una miniatura de lo que hizo ella (su casita, su tira de fotos, su Polaroid, su puntaje) para el camino del día 24. **Tiene que existir desde el día 1.** Se guarda en IndexedDB; si Safari lo borra, el 24 usa dibujos por defecto | `k.souvenir(lienzo)` | Antes del 27 nov |
| 9 | Pruebas automáticas | Un script por regalo que lo juega completo en 360 × 640, 390 × 844 y computador, con el procesador 4 veces más lento, con "reducir movimiento" y sin sonido. Falla si hay errores o si no llega a la tarjeta final. Los que usé para probar los días 1 y 2 sirven de base (hoy están fuera del proyecto; se traen a `tools/`) | `tools/probar-dia.mjs N` | Antes del 27 nov |
| 10 | La pieza real | `photo`: hoy solo existe para los modelos GLB (`modelPhoto`); hay que sumar las piezas hechas en código de `src/collection/pieces.js` (gatitos, casa, palmera, velitas, torre, maquinita, pesebre). `spin`: 24 vistas para girarla con el dedo (unos 6 MB a 256 px, se libera al cerrar). `viewer`: visor 3D real y pequeño para el momento firma; con el cuarto pausado cabe un segundo lienzo 3D chico, que se libera al terminar | `k.piece.photo(día)`, `k.piece.spin(día)`, `k.piece.viewer(día, el)` | Antes del 1 dic |
| 11 | Música del día en capas | Cada regalo declara tonalidad, tempo y cuatro capas (base, ritmo, melodía, brillo). El juego sube capas con el progreso, toca remates en la tonalidad y baja la música sola cuando hay voz o momento firma. Sin archivos: un secuenciador con el reloj del audio | `k.music({ tono, bpm, capas })`, `.level(n)`, `.sting('logro')`, `.duck()` | Antes del 1 dic |
| 12 | Escalas y combos | Aciertos seguidos suben notas en la escala del día (pentatónica, para que nunca suene mal). Al fallar, vuelve a empezar sin ningún sonido feo | `k.combo.hit()`, `k.combo.reset()` | Antes del 1 dic |
| 13 | Texturas hechas a mano | Punto de crochet (las "V" del tejido), fieltro, papel, cartón, madera y tela, generados una vez, para que lo dibujado en 2D combine con las piezas tejidas | `k.craft.fill(ctx, forma, 'tejido', color)` | Antes del 1 dic |
| 14 | Calidad automática y pausa | Mide los cuadros por segundo los primeros 2 s y baja partículas, sombras y resolución si hace falta. Respeta "reducir movimiento". Al salir de la app, pausa bucles, música y sensores, y retoma igual | `k.quality`, evento `visibilitychange` | Antes del 1 dic |
| 15 | Inclinar | La posición en que ella sostiene el celular es el centro; zona muerta de unos 3°; suavizado; la inclinación da velocidad | `k.tilt({ zonaMuerta, suavizado })` | Antes del 28 nov (para el día 4) |
| 16 | Ritmo | Reloj del audio con programación anticipada, compensación de `outputLatency` y calibración escondida con 4 toques | `k.beat({ bpm })`, `k.beat.calibrar()` | Antes del 8 dic (para el día 10) |

**Receta del momento firma** (todos los regalos la usan):
1. Medio segundo de silencio y la música baja.
2. Cámara lenta al 30 % durante 0,6 a 1,2 s, con un acercamiento suave.
3. La pieza real aparece o hace su gesto, con luz encima.
4. Entra la música completa, vibra el latido y salen partículas grandes.
5. Todo vuelve a velocidad normal con un rebote.

**La tarjeta final** (ya existe) suma la miniatura del recuerdo que ella creó y el botón de guardar imagen cuando aplica.

## 5. Biblia de arte, movimiento, sonido y vibración

Para que los 24 se sientan del mismo estudio, aunque cada uno sea distinto.

### Arte

- **Hecho a mano.** Los regalos se ven como objetos de manualidad: lana, crochet, fieltro, papel, cartón, cera, vidrio y madera. Lo dibujado en 2D usa las texturas de `k.craft` para combinar con las piezas tejidas.
- **La pieza manda.** Cuando aparece la pieza real, el resto le cede el protagonismo: el fondo se oscurece y la luz queda encima de ella.
- **Luz.** Cálida, desde arriba a la izquierda (igual que en `modelPhoto`), con sombras de contacto suaves bajo todo lo que se toca.
- **Color.** El color del día (columna `color` de `catalog.js`), más crema y el rosa del calendario. Máximo tres colores fuertes por pantalla.
- **Emoji.** Solo en la burbuja de texto o como chispas, nunca como el dibujo principal de un objeto. Hoy varios regalos los usan así (por ejemplo, los recuerdos del camino del día 24): se reemplazan por dibujos o fotos de las piezas.
- **Letra.** Serif para títulos; Caveat para lo escrito a mano; letra normal de 16 px o más para las instrucciones; letra pixel solo en los días 11 y 15.
- **El hilo rojo.** Aparece escondido en cada regalo: un hilito en una esquina, en un moño, en la cuerda de una Polaroid. Es la firma del mes y lleva al día 24.

### Movimiento

| Qué | Curva (GSAP) | Duración |
|---|---|---|
| Respuesta al toque | Inmediata, con rebote | 80–150 ms |
| Anticipación antes de una acción grande | `power2.in` hacia atrás | 100–200 ms |
| Juguetes y cosas blandas | `back.out(1.7)` o `elastic.out(1, 0.5)` | 250–600 ms |
| Papel y tela | `power2.out` | 300–500 ms |
| Cosas pesadas (cajas, sellos) | `power3.in` al caer y rebote corto | 150 ms + 300 ms |
| Ambiente (flotar, respirar) | `sine.inOut` en bucle | 2–4 s |
| Transición entre actos | Barrido de luz o cambio de cielo | 600–900 ms |

### Sonido

- **Niveles:** voz a 0 dB, efectos a −6 dB y música a −14 dB. La música baja 8 dB cuando habla la voz y en el momento firma.
- **Variación:** ningún sonido repetido sale idéntico (tono ±1 semitono, volumen ±10 %).
- **Tonalidad y tempo:** cada regalo elige los suyos, y todos los remates y combos van en esa tonalidad.
- **Silencio:** medio segundo antes del momento firma.

### Vibración

Patrones para `navigator.vibrate` (Android); en iPhone, el experimento del interruptor (sección 2.7).

| Nombre | Patrón (ms) | Cuándo |
|---|---|---|
| Toque | 8 | Tocar algo que se puede usar |
| Clic | 12 | Encajar, cada diente de una manivela, cada vuelta |
| Éxito | 15, 40, 15 | Acertar, completar un paso |
| Golpe | 35 | Romper, sellar, caer algo pesado |
| Latido | 20, 90, 30 (se repite) | Momento firma, abrazos |
| Ronroneo | 6, 24 en bucle | Mientras acaricia o abraza |

## 6. Plan por regalo

> **Estado (24 de noviembre): Fase 1 hecha.** Los días 1 a 4 ya tienen lo de "imprescindible" y lo de "para el 90+" de su plan. Cada uno tiene:
> - sus cuatro actos con música en capas;
> - enseñanza escalonada, ayuda invisible y su secreto;
> - su momento firma;
> - la pieza real en 3D en el cierre (el muñeco con el hilo amarrado a su mano, las bolas que se giran para leer los nombres, el gatito y la matera en su medallón);
> - su recuerdo para el 24.
>
> **Estado (26 de noviembre): Fase 2 hecha.** Los días 5 a 10 también tienen lo de "imprescindible" y lo de "para el 90+", y la mejora 16 del kit (ritmo) está lista. Al kit se sumaron además una cuerda de guitarra, un coro, una flauta, los estilos de música "serenata" y "playa", el material "bisagra" y `onStep` para sumar instrumentos propios a la música del día (README).
>
> **Fase 3 en curso (26 de noviembre):** los días 11 y 12 ya están hechos con su bot; el día 3 ya usa la foto de verdad (ustedes en crochet con el helado).
>
> Sus bots (`tools/bots/d01.mjs` a `d12.mjs`) los juegan completos en 360 × 640, 390 × 844 y computador, también con el procesador lento y con "reducir movimiento". Falta probarlos en un celular de verdad y ponerles el contenido real.

**Hoy** es una estimación a ojo del 24 de noviembre, antes de calificar en serio con la rúbrica. **Esfuerzo:** S, medio día; M, un día; L, un día y medio a dos. **Listo a más tardar:** la víspera de su día; lo ideal es dos días antes, para probarlo con calma en el celular.

| Día | Regalo | Gesto | Tipos de diversión | Hoy | Esfuerzo | Listo a más tardar |
|---|---|---|---|---|---|---|
| 1 | El hilo rojo | jalar | narrativa, sensación | ~70 | M | 30 nov |
| 2 | Tres bolas de la suerte | raspar | sensación, descubrimiento | ~80 | S | 30 nov |
| 3 | El gatito saboteador | arrastrar | reto, fantasía | ~65 | M | 30 nov |
| 4 | Ni mucho ni poquito | inclinar | sensación, relajo | ~60 | M | 30 nov |
| 5 | Balcones de memoria | tocar | descubrimiento, narrativa | ~40 | L | 4 dic |
| 6 | Polaroid al sol | agitar | sensación, narrativa | ~45 | M | 5 dic |
| 7 | Lleva la llama | trazar | narrativa, relajo | ~70 | M | 6 dic |
| 8 | ¿Dónde fue? | tocar | descubrimiento, narrativa | ~45 | L | 7 dic |
| 9 | Lluvia de perritos | arrastrar | reto, sensación | ~55 | M | 8 dic |
| 10 | Al ritmo de nuestra canción | dos pulgares | reto, sensación | ~60 | L | 9 dic |
| 11 | ¿Quién de los dos? | deslizar | compañía, reto | ~55 | M | 10 dic |
| 12 | Tráela a la orilla | inclinar | sensación, narrativa | ~65 | M | 11 dic |
| 13 | Dentro del reloj | tocar | narrativa, descubrimiento | ~40 | L | 12 dic |
| 14 | Constelación E ♥ V | trazar | expresión, narrativa | ~50 | M | 13 dic |
| 15 | Kirby se traga la Navidad | mantener y apuntar | fantasía, logro | ~65 | M | 15 dic |
| 16 | Arma el pesebre | arrastrar | narrativa, relajo | ~55 | M | 15 dic |
| 17 | Me quiere… ¡mucho! | jalar | sensación, narrativa | ~65 | S | 16 dic |
| 18 | Decora la casita | dibujar | expresión | ~45 | L | 17 dic |
| 19 | Palabra de menta | tocar | reto, descubrimiento | ~60 | M | 18 dic |
| 20 | Fotomatón gatuno | cámara | expresión, compañía | ~55 | L | 19 dic |
| 21 | Abrázalo | mantener | narrativa, relajo | ~45 | M | 20 dic |
| 22 | Dale cuerda | girar | sensación, relajo | ~50 | M | 21 dic |
| 23 | La garrita | apuntar y jalar | descubrimiento, sensación | ~55 | M | 22 dic |
| 24 | Sigue el hilo rojo | trazar | narrativa, descubrimiento | ~70 | L | 23 dic (ideal: el 20) |

Cada día sigue la misma plantilla:
- **Significa:** la frase de lo que ella hace = lo que quiere decir.
- **Hoy:** lo que ya está bien y lo que le falta.
- **Los cuatro actos.**
- **Momento firma.**
- **Tacto:** imagen, sonido y vibración.
- **La pieza.**
- **Sin frustración.**
- **Secreto.**
- **Qué entra:**
  - *imprescindible*: para llegar a 85;
  - *para el 90+*;
  - *si sobra tiempo*.

### Día 1 · El hilo rojo
`jalar` · pieza: muñequito rojo (`muneco-rojo.glb`)

- **Significa:** la leyenda del hilo rojo: dos personas destinadas a encontrarse están unidas por un hilo. El día 1 ella lo desata; el 24 la lleva hasta ti.
- **Hoy:** seis pasos bien resueltos y un hilo con física de verdad. Le falta música propia, sonido de lana y un pico claro. Además, la carta es texto plano y el muñeco una foto quieta.
- **Los cuatro actos:**
  1. *Presenta.* El sobre llega con una brisa. Al jalar el moño, el nudo se aprieta antes de ceder (anticipación) y la lana cruje con un roce que sube con la tensión. Al soltarse: pausa de impacto de 60 ms y latigazo con estela.
  2. *Desarrolla.* Cada vuelta del desenrollado toca una nota de la melodía del calendario. El ovillo crece en la esquina y se queda ahí.
  3. *Giro.* El sello de cera se agrieta con cada toque, en grietas que se ramifican. Al tercero estalla en pedazos con física y queda un corazoncito de cera.
  4. *Cierre.* La carta se escribe trazo a trazo con letra de mano (y, si quieres, con tu voz). Después ella le lleva el hilo al muñeco.
- **Momento firma:** el muñeco rojo aparece en el visor 3D y se puede girar. Al amarrarle el hilo todo va en cámara lenta, el hilo dibuja un corazón entre el ovillo y su mano y entra la música completa.
- **Tacto:** lana (roce según la tensión), cera (crujidos), papel (al desplegarse). Vibra un clic por vuelta y un golpe al romper el sello.
- **La pieza:** el muñeco rojo en el visor 3D, que salta cuando le amarran el hilo.
- **Sin frustración:**
  - tocar el moño también lo suelta;
  - si a los 12 s no ha desenrollado, cada vuelta cuenta doble;
  - la carta se lee de una vez tocándola (ya existe).
- **Secreto:** tocar 5 veces el corazón de cera hace que se derrita en una gota con forma de corazón.
- **Qué entra:**
  - *Imprescindible:* música en capas, sonido de lana y cera, pausa de impacto y el visor 3D en el cierre.
  - *Para el 90+:* la carta trazo a trazo y el momento firma en cámara lenta.
  - *Si sobra tiempo:* el hilito rojo escondido en los otros 23 regalos.

### Día 2 · Tres bolas de la suerte
`raspar` · pieza: bolas con nombres (`bolas-plateadas.glb`)

- **Significa:** "me gané la lotería contigo". Todo el boleto es premio.
- **Hoy:** recién rehecho, con seis momentos: la moneda que rueda, tres bolas que se mecen, la doble capa, la lluvia de monedas, la franja del vale, las virutas que se barren, el sello y la escarcha con la foto 3D. Le falta la música del día, un pico en la doble capa, el visor 3D y un secreto.
- **Los cuatro actos:** ya los tiene.
  1. *Presenta:* las bolas.
  2. *Desarrolla:* el premio, las virutas y el sello.
  3. *Giro:* la doble capa.
  4. *Cierre:* el reverso con la pieza.
- **Momento firma:** con dos corazones, latido y luces más rápidas. Al romper el oro, todo se congela 0,3 s, pasa a cámara lenta, el corazón late y estalla la lluvia de monedas con la música completa.
- **Tacto:**
  - Ya tiene el raspado continuo.
  - Falta que las monedas tintineen en escala ascendente cuando ella las empuja.
  - Falta un "clinc" de vidrio al tocar las bolas.
- **La pieza:** en el reverso, las bolas en el visor 3D. Al girarlas con el dedo lee todos los nombres, incluso el que queda escondido atrás.
- **Sin frustración:** ya cumple: nunca pierde.
- **Secreto:** dos toques rápidos a la moneda la lanzan al aire y cae de cara o sello con un dibujito de ustedes.
- **Qué entra:**
  - *Imprescindible:* música y el pico de la doble capa.
  - *Para el 90+:* el visor 3D y las monedas musicales.
  - *Si sobra tiempo:* el secreto y las bolas colgadas en el arbolito del cuarto.

### Día 3 · El gatito saboteador
`arrastrar` · pieza: gatito blanco (pieza hecha en código)

- **Significa:** lo que construimos juntos, con risas y caos de por medio.
- **Hoy:** 12 piezas con pestañas, tres travesuras, la foto que cobra vida y el gatito que se duerme encima. Le falta que el gatito sea el de la colección, que las piezas se sientan de cartón, más personalidad del gato y un final más grande.
- **Los cuatro actos:**
  1. *Presenta.* El gatito de la colección entra corriendo y tumba el cuadro. Las piezas vuelan con física y caen en la bandeja de abajo, al alcance del pulgar.
  2. *Desarrolla.* Al tocar una pieza, se levanta con sombra; al encajar, suena un clic de cartón y brilla su borde. La foto empieza en sepia y se pinta de color pieza por pieza.
  3. *Giro.* Las travesuras van creciendo, y cada una se anuncia antes: orejas hacia atrás, cola que se mueve. Primero se roba una pieza y hay que alcanzarlo. Después se acuesta en el tablero, y acariciarlo lo hace ronronear con vibración. Por último tumba dos piezas con la cola.
  4. *Cierre.* La foto completa se acerca y brilla; el gatito salta al marco y se duerme encima, respirando.
- **Momento firma:** la última pieza. Cámara lenta, la ola de color sale desde ahí y cubre la foto, y el gatito salta adentro del marco.
- **Tacto:** cartón (levantar, arrastrar, encajar), ronroneo (ruido grave con vibración continua) y maullidos con varias versiones.
- **La pieza:** el gatito blanco de la colección dibujado en sus poses: corre, se sienta y duerme.
- **Sin frustración:**
  - el imán crece después de dos intentos;
  - a los 20 s sin avanzar, el hueco de una pieza brilla;
  - si ella va lenta, el gatito no hace travesuras;
  - tu récord solo se menciona si ella lo supera.
- **Secreto:** acariciarlo 10 veces lo pone panza arriba.
- **Qué entra:**
  - *Imprescindible:* el gatito real, el cartón con sonido, el ronroneo y la foto de verdad.
  - *Para el 90+:* la foto de sepia a color, las travesuras anunciadas y el momento firma.
  - *Si sobra tiempo:* la foto colgada en el cuadro del cuarto (prometido).

### Día 4 · Ni mucho ni poquito
`inclinar` · pieza: matera sonriente (`cactus-matera-carita.glb`)

- **Significa:** cuidar con medida: ni mucho ni poquito.
- **Hoy:** foto 3D de la matera, regadera que se inclina, zona feliz y flores. Le falta mejor agua y más expresión en la cara. Además, la barra de "felicidad" es abstracta y el sensor no se calibra.
- **Los cuatro actos:**
  1. *Presenta.* "Sostén el celular como te quede cómodo": esa posición queda como la quieta (calibración escondida). La regadera vierte según cuánto inclina.
  2. *Desarrolla.* Gotas con salpicaduras y tierra que se oscurece donde cae el agua. La cara reacciona en vivo: parpadea, sonríe más, se sonroja. La barra se cambia por la cara misma.
  3. *Giro.* Sale un sol que seca la tierra, y la zona feliz se mueve. Después una mariposa se posa en una flor: hay que regar suavecito para no espantarla.
  4. *Cierre.* Las flores abren una por una, cada una con una nota de un acorde, y la matera dice tu mensaje.
- **Momento firma:** el florecimiento en cámara rápida, con las flores reventando en secuencia, la música subiendo y la carita feliz de cerca.
- **Tacto:** chorro que suena según cuánto sale, "plic" de gotas en la cerámica y gárgaras graciosas si se pasa. Vibración suave con cada gota grande.
- **La pieza:** la matera 3D con varias expresiones (foto del modelo más capas de cara animadas). Al final gira en el visor.
- **Sin frustración:**
  - pasarse da gárgaras y risa, no castigo;
  - la zona feliz se agranda si ella se pasa varias veces;
  - con el dedo funciona igual.
- **Secreto:** poner el celular boca abajo hace que la matera diga "¡ey, me mareo!".
- **Qué entra:**
  - *Imprescindible:* calibración, zona muerta y suavizado, el agua con salpicaduras y las caras.
  - *Para el 90+:* el sol, la mariposa y el florecimiento.
  - *Si sobra tiempo:* la matera con flores en el cuarto.

### Día 5 · Balcones de memoria
`tocar` · pieza: casa con balcón (pieza hecha en código)

- **Significa:** cada recuerdo tiene su pareja: una foto y lo que sentimos ese día.
- **Hoy:** 12 persianas verdes iguales sobre una fachada plana. Es el más flojo: se ve repetido y no cambia mientras se juega.
- **Los cuatro actos:**
  1. *Presenta.* Atardecer en una calle de Cartagena. La fachada está ilustrada con profundidad: balcones de madera con sombra, macetas, faroles y buganvilla. Al tocar un balcón, las persianas se abren en 3D con crujido de madera y bisagra.
  2. *Desarrolla.* Cada pareja tiende una guirnalda de luces entre los dos balcones, que se queda. Suena un acorde y la buganvilla crece de verdad, con flores que caen.
  3. *Giro.* El cielo pasa de tarde a noche con cada pareja. La última está detrás del balcón grande del centro, que se abre con una serenata.
  4. *Cierre.* Las ventanas se encienden en ola, de abajo hacia arriba, se ven siluetas bailando y tu mensaje aparece en el balcón grande.
- **Momento firma:** la ola de ventanas encendiéndose con la serenata.
- **Tacto:** madera (persianas), cerámica (macetas), hojas (buganvilla) y notas que suben con cada pareja.
- **La pieza:** la casa con balcón de la colección es la protagonista. Al final la fachada se convierte en la pieza, que gira.
- **Sin frustración:**
  - no se cuentan errores;
  - tras 3 fallos seguidos, la persiana correcta tiembla un poquito;
  - no hay reloj.
- **Secreto:** tocar el farol 3 veces lo prende, y llegan luciérnagas.
- **Qué entra:**
  - *Imprescindible:* fachada nueva, persianas en 3D, guirnaldas, la noche que avanza y fotos reales.
  - *Para el 90+:* la serenata y la ola de ventanas.
  - *Si sobra tiempo:* siluetas bailando.

### Día 6 · Polaroid al sol
`agitar` · pieza: palmera (pieza hecha en código)

- **Significa:** los recuerdos se avivan cuando los movemos.
- **Hoy:** cámara, Polaroid en blanco, agitar para revelar y una palmera con cocos. Le falta que la cámara se sienta de verdad y un giro. Además, el revelado es un fundido simple.
- **Los cuatro actos:**
  1. *Presenta.* Ella aprieta el obturador grande, que tiene recorrido, clic mecánico y un flash suave. La foto sale con el ruido del motorcito.
  2. *Desarrolla.* Agitar revela la foto por etapas, como la química de verdad: primero azulada, luego las sombras, al final los colores cálidos y el grano. La palmera se mece y caen cocos que rebotan en la arena.
  3. *Giro.* Una brisa voltea la foto y por detrás se está escribiendo una nota a mano. Ella la voltea deslizando.
  4. *Cierre.* La Polaroid se cuelga con un gancho en un hilo de fotos (el hilo rojo) y se puede guardar.
- **Momento firma:** cuando la foto termina de revelarse: destello de luz cálida, el sol sale de detrás de la palmera y entra el coro.
- **Tacto:** plástico de cámara, motor, aleteo del papel al agitar y el "tok" de los cocos. Vibra con cada sacudida.
- **La pieza:** la palmera de la colección, meciéndose con física.
- **Sin frustración:** agitar suave también sirve, y frotar con el dedo vale lo mismo.
- **Secreto:** agitar muy fuerte tumba un coco que ella puede abrir.
- **Qué entra:**
  - *Imprescindible:* el revelado por etapas, la cámara con recorrido, la palmera real y la foto real.
  - *Para el 90+:* el reverso con la nota.
  - *Si sobra tiempo:* la Polaroid en la mesa del cuarto (prometido).

### Día 7 · Lleva la llama (Noche de las Velitas)
`trazar` · pieza: velitas · día especial

- **Significa:** pasar la luz de una vela a otra, como los deseos que se comparten.
- **Hoy:** buena atmósfera, con velitas en forma de corazón, la llama que se lleva con el dedo, los deseos y el farolito. Le faltan tres cosas: que la llama se incline con el movimiento, que la luz transforme la escena y que la música crezca.
- **Los cuatro actos:**
  1. *Presenta.* Ella enciende el fósforo raspándolo, como la moneda del día 2. La llama se inclina al revés del dedo y titila.
  2. *Desarrolla.* Cada vela encendida alumbra su pedazo de andén, y la luz revela casas y personas. Cada una también suma un instrumento al villancico: 10 velas son 10 capas.
  3. *Giro.* La cámara sube y se ve que las velas forman un corazón. Desde ahí, toda la calle se enciende en ola, como en la tradición.
  4. *Cierre.* Ella mantiene el dedo para pedir un deseo, con latido en la vibración. Sube su farolito, seguido de cientos que forman "E ♥ V" en el cielo (anticipa el día 14).
- **Momento firma:** la cámara que sube y la calle entera encendiéndose.
- **Tacto:** el raspón del fósforo, las mechas que prenden y un viento suave.
- **La pieza:** las velitas de la colección. En el cuarto, desde hoy quedan prendidas (prometido).
- **Sin frustración:** si el dedo va muy rápido, la llama se achica y vuelve, nunca se apaga. Radio de encendido generoso.
- **Secreto:** tocar la luna la esconde en una nube, y sale guiñando.
- **Qué entra:**
  - *Imprescindible:* la llama con inercia, la luz que revela, las capas musicales y los deseos reales.
  - *Para el 90+:* la subida de la cámara y la ola.
  - *Si sobra tiempo:* los farolitos que forman las iniciales.

### Día 8 · ¿Dónde fue?
`tocar` · pieza: Torre del Reloj (pieza hecha en código)

- **Significa:** nuestra historia tiene lugares.
- **Hoy:** mapa de formas planas, pin, corazones por cercanía y coche de caballos. Le faltan tres cosas: que el mapa se sienta un lugar, que poner el pin no sea seco y una sorpresa.
- **Los actos** (7 dic: se quitó el giro del próximo viaje; quedan tres):
  1. *Presenta.* Un mapa ilustrado a mano: papel viejo, acuarela, murallas, el mar con olas y barquitos, y la Torre del Reloj de la colección en su sitio. Se mueve y se acerca con inercia.
  2. *Desarrolla.* La foto sale como postal. Al arrastrar el pin, brilla más mientras se acerca (frío o caliente). Al soltarlo, cae con rebote, suena un "tac" y sale una onda en el mapa.
  3. *Cierre.* El coche de caballos recorre todos los lugares en orden, trazando el hilo rojo, y la Torre da la hora de una fecha especial.
- **Momento firma:** al alejarse la cámara, el hilo del recorrido dibuja un corazón sobre la ciudad.
- **Tacto:** papel al desplazar, el pin al clavarse, cascos de caballo y campanadas.
- **La pieza:** la Torre del Reloj en el mapa, que da la hora al final.
- **Sin frustración:** el frío-caliente hace imposible perderse. Al segundo intento, el pin se acomoda solo con un "¡casi!".
- **Secreto:** tocar el mar 5 veces hace saltar un delfín.
- **Qué entra:**
  - *Imprescindible:* el mapa nuevo, el frío-caliente, el pin con física y los lugares reales.
  - *Para el 90+:* las seis fotos de verdad y el corazón final.
  - *Si sobra tiempo:* el mapa enrollado en el cuarto.

### Día 9 · Lluvia de perritos
`arrastrar` · pieza: Yoshi (modelado en Blender, tools/blender/yoshi.py)

> **4 dic:** ahora caen perritos (canela como Yoshi, blanquitos con mancha y negros). Los ovillos son huesitos, los pepinos son jabones (¡baño no!) y el gigante del final es Yoshi, la pieza 3D. Lo de abajo describe la versión con gatitos; la mecánica es la misma.

- **Significa:** alegría pura.
- **Hoy:** 45 segundos atrapando gatitos con la canasta, ovillos, pepinos y tu récord. Los gatitos son simples, y no hay combos ni oleadas ni se acumula lo atrapado.
- **Los cuatro actos** (oleadas de 15 s):
  1. *Presenta.* Lluvia suave de gatitos (blancos, naranjas y negros, como los de la colección) que caen con paragüitas y se mecen.
  2. *Desarrolla.* Entran los ovillos y los pepinos. El primer pepino cae en cámara lenta para enseñar.
  3. *Giro.* La "lluvia dorada": un gatito dorado y música al doble de velocidad.
  4. *Cierre.* Cae el gatito naranja gigante (la pieza) y la canasta crece para atraparlo.
- **Momento firma:** el gato gigante cayendo y la canasta que se estira para recibirlo.
- **Tacto:** cada gatito atrapado sube una nota en la escala (combo musical) y la canasta se aplasta al recibirlo. Los atrapados se apilan y se quedan: una montaña de gatos.
- **La pieza:** el gatito naranja de la colección es el gigante; los demás son sus versiones pequeñas.
- **Sin frustración:**
  - la canasta se agranda un poco si se le escapan muchos;
  - caen menos pepinos si va atrás;
  - el puntaje nunca baja de cero;
  - tu récord solo aparece si ella lo supera.
- **Secreto:** tres gatos negros seguidos activan el modo noche, con ojos que brillan.
- **Qué entra:**
  - *Imprescindible:* las oleadas, los combos musicales y la montaña de gatos.
  - *Para el 90+:* el gato gigante y la lluvia dorada.
  - *Si sobra tiempo:* el puntaje en la maquinita del cuarto (prometido).

### Día 10 · Al ritmo de nuestra canción
`tocar con dos pulgares` · pieza: manillas yin‑yang (`manillas-yin-yang.glb`)

- **Significa:** estar en sintonía.
- **Hoy:** tocadiscos y dos carriles; la nota suena si ella atina. Ya usa el reloj del audio. Le falta compensar la latencia (los audífonos Bluetooth la tienen), la canción de verdad, la sensación de estar tocando y un final con la pieza.
- **Los cuatro actos:**
  1. *Presenta.* "Pon la aguja": ella toca al ritmo 4 veces, que es la calibración escondida de la latencia, y arranca el disco.
  2. *Desarrolla.* Los primeros compases van en un solo carril, después en los dos. Cada racha de aciertos suma un instrumento.
  3. *Giro.* El puente trae notas largas en los dos carriles a la vez: mantener los dos pulgares es un abrazo.
  4. *Cierre.* El coro final con todo.
- **Momento firma:** en el coro final, el disco yin-yang se parte en las dos manillas 3D, que giran y se juntan con un clic.
- **Tacto:** el crepitar del vinilo y brillo con vibración corta en cada acierto. La ventana de acierto es generosa (±120 ms); el "perfecto", más estrecho, es solo de adorno.
- **La pieza:** las manillas yin-yang en el visor 3D.
- **Sin frustración:**
  - una nota fallada la toca suavecito "el otro lado", así la canción nunca se calla del todo;
  - la velocidad no sube;
  - después de varios fallos seguidos, entra la ayuda automática.
- **Secreto:** girar el disco al revés lo rebobina con sonido de DJ (estaba en la idea original).
- **Qué entra:**
  - *Imprescindible:* la latencia y la calibración, la canción decidida y las capas.
  - *Para el 90+:* las notas largas a dos pulgares y el visor 3D.
  - *Si sobra tiempo:* que la canción suene al tocar la pieza en el cuarto.

### Día 11 · ¿Quién de los dos?
`deslizar` · pieza: maquinita arcade (pieza hecha en código)

- **Significa:** qué tanto nos conocemos.
- **Hoy:** tarjetas que se deslizan a TÚ o YO y luego se revela tu respuesta. Le falta sentirse dentro de una maquinita, reacciones y un final de récord.
- **Los cuatro actos:**
  1. *Presenta.* La maquinita de la colección, con pantalla de tubo (líneas, curvatura y brillo). Ella mete la moneda (la del día 2) y suena el arranque.
  2. *Desarrolla.* Las tarjetas tienen física: se inclinan al arrastrarlas y se lanzan. Las caritas pixel reaccionan, y hay un redoble antes de cada respuesta.
  3. *Giro.* Con la última pregunta, "¿Quién quiere más al otro?", la máquina "se daña" y enciende los dos lados: empate.
  4. *Cierre.* La tabla de récords: ella escribe sus tres iniciales con el joystick, junto a las tuyas.
- **Momento firma:** el falso daño de la máquina y el empate con chispas.
- **Tacto:** botones arcade de clic hondo, el joystick, y música chiptune que suma capas con los aciertos seguidos.
- **La pieza:** la maquinita es el marco de todo el juego.
- **Sin frustración:** no hay vidas. Cuando no coinciden, sale un comentario tuyo con humor.
- **Secreto:** mover el joystick en círculos hace bailar a la máquina.
- **Qué entra:**
  - *Imprescindible:* la pantalla de tubo, la física de las tarjetas y las preguntas reales.
  - *Para el 90+:* el empate final y la tabla de iniciales.
  - *Si sobra tiempo:* el puntaje en la maquinita del cuarto (prometido).

### Día 12 · Tráela a la orilla
`inclinar` · pieza: amor en una botella (`amor-en-botella.glb`)

- **Significa:** un mensaje que viaja hasta ti.
- **Hoy:** un buen viaje en tres tramos, con rocas, viento, estrellas, corcho y carta. Le falta la botella real, la calibración, un mar más vivo y un cierre emotivo.
- **Los cuatro actos:**
  1. *Presenta.* Mar abierto al atardecer. La botella es la del modelo 3D, con su foto adentro, y flota con vaivén.
  2. *Desarrolla.* Los arrecifes tienen corrientes visibles (líneas de espuma) y medusas que brillan cuando oscurece.
  3. *Giro.* Llovizna y relámpagos suaves; después, la calma y unos delfines que la acompañan.
  4. *Cierre.* En la arena, jala el corcho (tensión y ¡pop! con espuma) y desenrolla la carta escrita con tu letra.
- **Momento firma:** la botella llega a la orilla al atardecer y aparecen huellas en la arena de alguien que la esperaba.
- **Tacto:** olas cuyo ruido sube con el viento, vidrio contra roca y el corcho. Vibra con cada golpe.
- **La pieza:** la botella 3D desde el primer segundo y, al final, en el visor.
- **Sin frustración:**
  - calibración y zona muerta;
  - las rocas empujan suave;
  - si va atascada, las corrientes la ayudan.
- **Secreto:** tocar una medusa la ilumina y canta una nota.
- **Qué entra:**
  - *Imprescindible:* la botella real, la calibración y la carta real.
  - *Para el 90+:* la tormenta, los delfines y las huellas.
  - *Si sobra tiempo:* la botella en la ventana del cuarto.

### Día 13 · Dentro del reloj

> **7 dic:** ahora es una carrera dentro del reloj (ver REGALOS.md, día 13): los novios corren de la mano en la caja del reloj, que gira como una rueda de hámster; con un toque saltan y juntan estrellas, y él tiene todas menos una. Lo de abajo son los planes anteriores.

> **5 dic:** el juego de ordenar cambió por «El relojero» (ver REGALOS.md, día 13): arreglar un reloj de bolsillo en 3D encajando engranajes, cada uno un momento; arranca, corre hasta hoy y los dos relojes laten juntos. Lo de abajo es el plan anterior.

`arrastrar y girar` · pieza: relojes de pareja (`relojes-pareja.glb`)

- **Significa:** nuestro tiempo, en orden, hasta hoy.
- **Hoy:** una lista plana para ordenar y un reloj para girar. Es de los más flojos en imagen.
- **Los cuatro actos:**
  1. *Presenta.* Las fotos se cayeron del reloj y quedan regadas en la mesa como Polaroids.
  2. *Desarrolla.* Ella las cuelga en orden en un hilo rojo con ganchitos. Cada una, al encajar, muestra su fecha con el golpe de una máquina de escribir. Si no va ahí, se mece de vuelta y muestra una pista de la época.
  3. *Giro.* El reloj 3D: al girar la corona, las manecillas corren y pasan los momentos en la pantalla, de sepia a color. Al llegar a hoy, sigue hacia "lo que viene", borroso.
  4. *Cierre.* Aparece el segundo reloj y los dos se sincronizan.
- **Momento firma:** los dos segunderos se alinean y empiezan a latir juntos como un corazón, con vibración de latido y el contador del tiempo juntos corriendo.
- **Tacto:** ganchos de ropa, papel, y el tic-tac de relojería con su escape mecánico.
- **La pieza:** los relojes de pareja en el visor 3D.
- **Sin frustración:** el orden se arregla con pistas, y nada se marca como error.
- **Secreto:** girar el reloj hacia atrás de "hoy" muestra, con humor, "el día antes de conocernos".
- **Qué entra:**
  - *Imprescindible:* la mesa con Polaroids, el hilo con ganchos, los relojes reales y los momentos reales.
  - *Para el 90+:* el viaje en el tiempo de sepia a color y la sincronía.
  - *Si sobra tiempo:* que el reloj del cuarto marque el tiempo juntos.

### Día 14 · Constelación E ♥ V
`trazar` · pieza: cactus E ♥ V (`cactus-matera-iniciales.glb`)

- **Significa:** nuestras iniciales escritas en el cielo.
- **Hoy:** cielo oscuro y estrellas que se unen. Le falta un cielo con profundidad, un trazo que brille y un final con la pieza.
- **Los cuatro actos:**
  1. *Presenta.* Cielo con degradado, vía láctea, titileo y la silueta de Cartagena con sus luces. Si ella ya dio permiso de movimiento, el cielo se mueve un poquito con el celular.
  2. *Desarrolla.* El trazo deja polvo de estrellas. Cada unión es una nota de una melodía que sube; al cerrar una letra, suena un acorde y la letra pulsa.
  3. *Giro.* El corazón no tiene puntos fijos: ella lo dibuja a mano y las estrellas se acomodan a su dibujo.
  4. *Cierre.* Pasa una estrella fugaz y ella mantiene el dedo para pedir un deseo.
- **Momento firma:** la constelación baja del cielo, se posa en el alféizar y se convierte en el cactus E ♥ V (visor 3D), que se enciende.
- **Tacto:** cristal fino en cada unión y campanitas al cerrar las letras. Vibra un clic por estrella.
- **La pieza:** el cactus E ♥ V en el visor 3D.
- **Sin frustración:** tolerancia amplia al unir, y un toque deshace la última línea.
- **Secreto:** dibujar una estrella fugaz con el dedo hace pasar otra.
- **Qué entra:**
  - *Imprescindible:* el cielo nuevo, el trazo brillante, la melodía y la fecha y el mensaje reales.
  - *Para el 90+:* el corazón a mano y el cactus.
  - *Si sobra tiempo:* la constelación en la ventana del cuarto (prometido).

### Día 15 · Kirby se traga la Navidad (rehecho el 15 dic; antes: Nuestra aventura pixel)

Lo de abajo es el plan del juego anterior, de plataformas. El nuevo está descrito al principio de `src/gifts/d15.js` y en REGALOS.md.

#### Antes: Nuestra aventura pixel
`tocar (un botón)` · pieza: Kirby tejido (`kirby-tejido.glb`)

- **Significa:** la aventura de llegar el uno al otro.
- **Hoy:** tres niveles de 22 s, salto corto y largo, charcos, palomas y corazones. Le falta sensación en el salto, variedad entre niveles y un final más grande.
- **Los cuatro actos** (cada nivel tiene, además, su propio presenta-desarrolla-giro-cierre):
  1. *Presenta.* Las murallas de día, con charcos.
  2. *Desarrolla.* La Torre del Reloj al atardecer, con palomas y coches.
  3. *Giro.* La playa de noche bajo la lluvia, con una sombrilla que la deja planear.
  4. *Cierre.* Te encuentra, y se abrazan en pixel.
- **Momento firma:** el reencuentro. La música pasa a una versión lenta, los dos personajes corren el último tramo y salen fuegos en pixel.
- **Tacto:**
  - el salto lleva las ayudas de *Celeste*: tiempo de coyote, salto guardado y gravedad más suave en la punta;
  - al caer, ella se aplasta un poco y levanta polvito;
  - la música chiptune va en capas.
- **La pieza:** al final, el Kirby tejido aparece como trofeo, en foto o en el visor 3D. Nunca es un personaje jugable: todo lo jugable es dibujo nuestro.
- **Sin frustración:** chocarse es un tropezón, nunca un "fin del juego". Tu récord solo aparece si ella lo supera.
- **Secreto:** hay un corazón escondido detrás de la Torre.
- **Qué entra:**
  - *Imprescindible:* las ayudas del salto y los tres niveles distintos.
  - *Para el 90+:* la sombrilla y el reencuentro.
  - *Si sobra tiempo:* ustedes dibujados con tu descripción.

### Día 16 · Arma el pesebre (empieza la Novena)
`arrastrar` · pieza: pesebre (`pesebre.glb`) · día especial

- **Significa:** armar la tradición juntos.
- **Hoy:** seis figuras SVG que van a su sombra, bombillos y "Noche de paz". Le faltan figuras que combinen con la pieza, sensación al colocarlas y un cierre de Novena.
- **Los cuatro actos:**
  1. *Presenta.* El pesebre vacío, de noche. Las figuras tienen textura de fieltro o de tejido, como la pieza.
  2. *Desarrolla.* Cada figura se levanta, planea y encaja con un "toc" de madera. Dice su frase y suma una voz a la caja de música.
  3. *Giro.* Las ovejitas se salen y ella las arrea de vuelta. Después sube la estrella a la punta, y la luz barre el pesebre.
  4. *Cierre.* "Noche de paz" completa y con armonía, cae nieve y arranca la Novena.
- **Momento firma:** la estrella que se enciende y la luz que baja hasta el pesebre.
- **Tacto:** fieltro, madera y paja. Una campanita por figura.
- **La pieza:** las figuras del pesebre de la colección.
- **Sin frustración:** imán grande, y las ovejas vuelven solas si ella no las arrea.
- **Secreto:** tocar la mula 3 veces la hace rebuznar.
- **Qué entra:**
  - *Imprescindible:* figuras con la textura de la pieza, la música en voces y las frases reales.
  - *Para el 90+:* las ovejitas y la estrella.
  - *Si sobra tiempo:* una figura por día en el pesebre del cuarto (prometido).

### Día 17 · Me quiere… ¡mucho!
`jalar` · pieza: oso flor (`oso-flor.glb`)

- **Significa:** la respuesta siempre es "me quiere".
- **Hoy:** bien encaminado: el oso flor en 3D y pétalos que se arrancan con frases. Le falta tensión al jalar, reacciones del oso y un final que crezca.
- **Los cuatro actos:**
  1. *Presenta.* Al jalar, el pétalo se estira con tensión y se suelta con un "pop". Cae girando, frenado por el aire.
  2. *Desarrolla.* Entre pétalo y pétalo, el oso reacciona: se sonroja, guiña, se ríe.
  3. *Giro.* El último pétalo es grande, dorado y está pegado: hay que jalarlo con dos dedos.
  4. *Cierre.* "¡ME QUIERE!" en gigante. Llueven pétalos y la flor vuelve a crecer en cámara rápida.
- **Momento firma:** el pétalo dorado que por fin se suelta, y la flor que renace.
- **Tacto:** crujido verde del tallo, pop suave del pétalo y la risita del oso. Vibra al soltar cada pétalo.
- **La pieza:** el oso flor en el visor 3D al final, abrazando.
- **Sin frustración:** cualquier pétalo, en cualquier orden. Si ella insiste con un dedo, el último también sale.
- **Secreto:** jalarle la nariz al oso lo hace estornudar pétalos.
- **Qué entra:**
  - *Imprescindible:* la tensión de los pétalos y las frases reales.
  - *Para el 90+:* el pétalo dorado a dos dedos.
  - *Si sobra tiempo:* pétalos en la mesa del cuarto.

### Día 18 · Decora la casita
`dibujar` · pieza: casita de dulce (`casita-dulce.glb`)

- **Significa:** hacer tuya nuestra casita.
- **Hoy:** una casita plana hecha en CSS, con glaseado y gomitas. Se ve muy lejos de la pieza 3D.
- **Los cuatro actos:**
  1. *Presenta.* La casita de la colección, "sin decorar", es el lienzo.
  2. *Desarrolla.*
     - Una manga pastelera con presión: si el dedo va más rápido, el glaseado sale más delgado.
     - El glaseado brilla.
     - Un salero de chispitas que se agita con el celular o se toca.
     - Gomitas que se aplastan al ponerlas.
  3. *Giro.* Ella conecta un cable y la casita se prende por dentro: ventanas encendidas y humo en la chimenea.
  4. *Cierre.* Cae nieve que se queda sobre su glaseado, y sale la foto con marco para guardar.
- **Momento firma:** las luces que se prenden por dentro con un acorde.
- **Tacto:** el glaseado suena según la presión, las chispitas como un sonajero y las gomitas blandas.
- **La pieza:** la casita 3D como base y, al final, girando en el visor.
- **Sin frustración:** se puede deshacer, no hay forma "correcta" y todo se ve bonito, porque el glaseado se suaviza solo.
- **Secreto:** poner una gomita en la chimenea saca humo rosado.
- **Qué entra:**
  - *Imprescindible:* la casita real como base, la manga con presión y las gomitas.
  - *Para el 90+:* las luces y la nieve que se queda.
  - *Si sobra tiempo:* que su decoración aparezca en la casita del cuarto.

### Día 19 · Palabra de menta
`tocar` · pieza: arbolito de menta (`arbolito-menta.glb`)

- **Significa:** nuestro idioma secreto.
- **Hoy:** tres palabras de 5 letras, teclado de caramelos y bastones en el arbolito. Le falta sensación en las teclas y en las fichas, pistas y un cierre.
- **Los cuatro actos:**
  1. *Presenta.* Las teclas de caramelo se hunden con crujido de envoltura, y las fichas giran en 3D al revisarse.
  2. *Desarrolla.* Colores de dulce (menta, caramelo, azúcar). Cada ficha suena con una nota más alta cuanto más cerca está.
  3. *Giro.* La tercera palabra es la más de ustedes, y al acertarla trae una foto o un recuerdo.
  4. *Cierre.* El arbolito 3D recibe sus tres bastones y se enciende.
- **Momento firma:** la tercera palabra: las fichas se voltean una por una, todo queda en menta y aparece el recuerdo.
- **Tacto:** envolturas, caramelo duro y campanitas.
- **La pieza:** el arbolito de menta 3D.
- **Sin frustración:**
  - acepta cualquier combinación de letras (no exige diccionario);
  - al tercer intento sale una pista bonita;
  - al sexto, la palabra se revela sola con su historia.
- **Secreto:** escribir TEAMO hace brillar el arbolito, y responde.
- **Qué entra:**
  - *Imprescindible:* las fichas que giran, las palabras reales y las pistas.
  - *Para el 90+:* la tercera palabra con su recuerdo.
  - *Si sobra tiempo:* los bastones en el árbol del cuarto.

### Día 20 · Fotomatón gatuno
`cámara` · pieza: Nintendo Switch Lite rosada (`switch-lite.glb`)

- **Significa:** jugar a ser gatos juntos.
- **Hoy:** cámara o galería, stickers y un marco. Le falta la experiencia de cabina.
- **Los cuatro actos:**
  1. *Presenta.* Ella entra a la cabina corriendo la cortina con el dedo.
  2. *Desarrolla.* Cuatro fotos seguidas, cada una con una pose que propone el gatito negro: sorpresa, beso, guiño y gato. Cada foto lleva cuenta 3-2-1, flash y obturador.
  3. *Giro.* En la última foto, el gatito negro se cuela.
  4. *Cierre.* La tira de cuatro fotos sale por la ranura. Ella le pone stickers y la guarda.
- **Momento firma:** la tira saliendo por la ranura con el motorcito.
- **Tacto:** la tela de la cortina, el obturador, la impresora y los stickers que se pegan con "pop".
- **La pieza:** la Switch Lite rosada sale al final, girando en el visor; si la toca, se prende el jueguito. El gatito negro es el anfitrión de la cabina (dibujado en el juego, no es la pieza).
- **Sin frustración:** sin cámara, usa la galería, y cualquier foto se puede repetir.
- **Secreto:** tocar al gatito lo hace cambiar de pose.
- **Qué entra:**
  - *Imprescindible:* la tira de cuatro fotos, las poses y la impresión.
  - *Para el 90+:* el gatito que se cuela.
  - *Si sobra tiempo:* su tira pegada en la pared del cuarto.

### Día 21 · Abrázalo
`mantener` · pieza: Grogu de peluche (`grogu-peluche.glb`)

- **Significa:** mantener el dedo es abrazar; si suelta, me quedo callado.
- **Hoy:** un oso dibujado, que no es la pieza del día, y una voz simulada.
- **Los cuatro actos:**
  1. *Presenta.* El peluche de la colección tiembla de frío entre copos de nieve.
  2. *Desarrolla.* Mientras ella lo abraza, el calor se expande desde su dedo, de azul a dorado, y los copos se derriten. Suena tu voz con subtítulos que se encienden palabra por palabra, y la música crece con el calor.
  3. *Giro.* A mitad de la carta se queda dormido, y ella lo arropa deslizando dos dedos para ponerle una cobija.
  4. *Cierre.* Duerme abrazado, y la carta queda para releer.
- **Momento firma:** la última frase de tu voz, con el peluche dormido y el latido en la vibración.
- **Tacto:** felpa (roce suave), un latido continuo mientras abraza y un viento frío que se apaga.
- **La pieza:** el Grogu de peluche de la colección: foto del modelo con capas animadas para los ojos y la respiración.
- **Sin frustración:** tocar una sola vez también funciona, y siempre hay subtítulos.
- **Secreto:** mecer el celular despacio lo duerme más rápido.
- **Qué entra:**
  - *Imprescindible:* la pieza real y tu voz real con subtítulos.
  - *Para el 90+:* el calor visible y la cobija.
  - *Si sobra tiempo:* Grogu dormido con su cobija en el cuarto.

### Día 22 · Dale cuerda
`girar` · pieza: manillas de corazón (`manillas-corazon.glb`)

- **Significa:** el cuidado constante hace bailar lo nuestro.
- **Hoy:** caja de música plana, manivela, el ritmo justo y los bailarines. Le falta ver el mecanismo, la pieza y un final que se pueda disfrutar.
- **Estado (1 de diciembre):** la caja ya es 3D, con el mecanismo visible (el cilindro con púas pellizca el peine) y los bailarines son la novia y el novio de la colección: él espera desde el día 5, ella llega con la primera vuelta y al final se toman de la mano. Faltan el trinquete, la cuerda que se tensa y la caja tocando sola.
- **Los cuatro actos:**
  1. *Presenta.* Una caja de madera y bronce con cúpula de vidrio. La manivela tiene trinquete: suena un clic por diente.
  2. *Desarrolla.* Se ve el cilindro con púas pellizcando el peine, así que la nota que suena también se ve. La cuerda se tensa en un indicador.
  3. *Giro.* Con la cuerda llena, ella suelta y la caja toca sola: los bailarines se lucen.
  4. *Cierre.* Las manillas de corazón de los bailarines se juntan y brillan.
- **Momento firma:** los dos corazones que se unen sobre la melodía que suena sola.
- **Tacto:** trinquete, peine metálico y madera. Vibra un clic por diente.
- **La pieza:** las manillas de corazón en el visor 3D al final.
- **Sin frustración:** el rango de ritmo es amplio. Si va muy rápido, los bailarines se marean con gracia, sin perder.
- **Secreto:** girar al revés hace sonar la melodía al revés.
- **Qué entra:**
  - *Imprescindible:* el mecanismo visible, el trinquete y la pieza.
  - *Para el 90+:* la caja tocando sola con la cuerda llena.
  - *Si sobra tiempo:* que la caja suene en el cuarto.

### Día 23 · La garrita
`apuntar y jalar` · pieza: regalitos (`regalo-carmesi.glb`, `regalo-dorado.glb`, `regalo-plateado.glb`)

- **Significa:** tener buen ojo para lo que importa (la pista del 22 lo anunciaba: «buen ojo… y desenvolver»).
- **Cambio (23 dic):** reemplaza al juego de las tres cajas que se revolvían, que no tenía gracia (cada caja era distinta, así que el corazón nunca se perdía de vista) y se veía mal al moverse rápido.
- **Los cuatro actos:**
  1. *Presenta.* Una máquina de garra de feria se prende y caen adentro Kirby, Grogu, su muñequito rojo y los tres regalitos (fotos de los modelos 3D).
  2. *Desarrolla.* Ella mueve la garra con el dedo (se mece si va rápido) y aprieta ¡YA!: centrada atrapa el regalito y lo suelta por el hueco; de lado se le resbala; si agarra un peluche, protesta y se cae.
  3. *Giro.* Cada regalito sale por la puertica: jala el moño hacia arriba con tensión, la tapa sale volando y sube un vale como tiquete de feria.
  4. *Cierre.* Con los tres, premio extra: una cajita con la llavecita, la pista para mañana.
- **Momento firma:** la llavecita que brilla dentro de la cajita del premio extra.
- **Tacto:** el motor de la garra, el clic del metal al cerrar, el botón que se hunde, la cinta que resiste y el cartón.
- **La pieza:** los tres regalos 3D, primero dentro de la máquina y al final en el visor.
- **Sin frustración:** la garra baja justo donde se ve; con cada fallo perdona más, aparece la mira y al final se va sola al regalito; si no jala el moño, la tapa se abre sola.
- **Secreto:** tocar 3 veces el letrero prende el modo feria.
- **Qué entra:**
  - *Imprescindible:* los regalitos reales en la máquina, la garra que se mece y los vales reales.
  - *Para el 90+:* la llavecita.
  - *Si sobra tiempo:* los regalitos bajo el árbol del cuarto.

### Día 24 · Sigue el hilo rojo
`trazar` · pieza: muñequito morado (`muneco-lila.glb`) · día especial

- **Significa:** todo el mes llevaba a ti.
- **Hoy:** el hilo con recuerdos, las letras que forman la frase secreta, los fuegos artificiales y la carta. Le falta que los recuerdos sean lo que ella hizo cada día, una música que lo junte todo y el reencuentro en 3D.
- **Los cuatro actos:**
  1. *Presenta.* El hilo rojo del día 1 baja por un mundo alto.
  2. *Desarrolla.* Pasa por los recuerdos de los 23 días, que son lo que ella hizo: su casita, su tira de fotos, la Polaroid, el vale sellado… Vienen de `k.souvenir` y cambian los emoji de hoy. Cada uno suena con el tema de su día, como un popurrí.
  3. *Giro.* Las letras que ganó suben, se ordenan y forman la frase secreta: dónde buscar el regalo de verdad.
  4. *Cierre.* Fuegos artificiales y tu carta final.
- **Momento firma:** los dos muñecos, el rojo y el morado, se encuentran en el visor 3D y el hilo se amarra entre los dos.
- **Tacto:** la lana del hilo, una campanita por recuerdo y los fuegos.
- **La pieza:** el muñeco morado y el muñeco rojo en el visor 3D.
- **Sin frustración:** el trazo perdona si el dedo se sale, y ella puede soltar y seguir.
- **Secreto:** tocar los dos muñecos hace que se den un beso.
- **Qué entra:**
  - *Imprescindible:* los recuerdos de ella, la frase secreta y la carta real.
  - *Para el 90+:* el popurrí y el reencuentro en 3D.
  - *Si sobra tiempo:* el Niño Dios llega al pesebre del cuarto.

## 7. La huella de cada regalo en el cuarto

Que lo que pasa en cada regalo deje marca en el cuarto 3D es "permanencia" a escala del mes: el cuarto se va llenando de lo que ella vivió. Es trabajo en la escena 3D (`src/scene/`, `src/collection/`), aparte de los regalos, y se hace en los huecos del calendario.

| Día | Huella en el cuarto | Estado |
|---|---|---|
| 1 | El hilo rojo vuela hasta el muñeco en la mesa de la colección | ✅ ya existe |
| 3 | La foto armada queda en el cuadro de la pared | Prometido |
| 6 | La Polaroid queda en la mesa, junto a las velas | Prometido |
| 7 | Las velas de la mesa quedan prendidas | Prometido |
| 9 y 11 | Su puntaje aparece en la pantalla de la maquinita | Prometido |
| 14 | La constelación queda en el cielo de la ventana | Prometido |
| 16 | Llega una figura por día al pesebre, y el Niño Dios en Nochebuena | Prometido |
| 2 | Las bolas plateadas cuelgan en el arbolito | Nuevo |
| 4 | La matera aparece con flores | Nuevo |
| 13 | El reloj marca el tiempo juntos | Nuevo |
| 19 | Los bastones cuelgan en el árbol | Nuevo |
| 20 | Su tira de fotos queda pegada en la pared | Nuevo |
| 21 | Grogu duerme con su cobija | Nuevo |
| 10 y 22 | La canción y la caja de música suenan al tocar la pieza | Nuevo |

## 8. Calendario

Hoy es martes 24 de noviembre y el primer regalo se abre el martes 1 de diciembre. Se publica por tandas: cada regalo tiene que quedar listo a más tardar la víspera de su día (lo ideal, dos días antes) y se sube apenas esté.

| Cuándo | Qué | Debe quedar listo (a más tardar) |
|---|---|---|
| 24 – 27 nov | **Fase 0:** el kit AAA, mejoras 1 a 15 de la sección 4, con los recuerdos para el 24 desde ya | — |
| 28 – 30 nov | Días 1 a 4; el 30, prueba completa en iPhone y Android y publicar | 1 a 4: 30 nov |
| 1 – 8 dic | Días 5 a 10 y la mejora 16 del kit (ritmo, para el 10) | 5: 4 dic · 6: 5 · 7: 6 · 8: 7 · 9: 8 · 10: 9 |
| 9 – 15 dic | Días 11 a 16 | 11: 10 dic · 12: 11 · 13: 12 · 14: 13 · 15: 14 · 16: 15 |
| 16 – 22 dic | Días 17 a 23 | 17: 16 dic · 18: 17 · 19: 18 · 20: 19 · 21: 20 · 22: 21 · 23: 22 |
| Por partes | Día 24, el gran final: el camino de recuerdos nace en la Fase 0 (mejora 8); la frase secreta, el popurrí y el reencuentro se hacen en los huecos; la carta real va de última | 24: 23 dic (ideal: el 20) |

**Ojo: el calendario queda justo.** Hacer todo lo de "para el 90+" en los 24 suma unos 24 días de trabajo, y hay unos 23. Por eso:
- Todo regalo llega primero a su lista **imprescindible** (85 o más).
- Lo de "para el 90+" se hace por orden de impacto: primero los días especiales (1, 7, 16 y 24) y los más flojos hoy (5, 8, 13 y 18).
- Lo de "si sobra tiempo" queda para los huecos.
- Si un regalo sale antes de lo previsto, el tiempo que sobra va al día 24: es el final de todo el mes y, por la regla pico-final, el que más pesa en el recuerdo.
- Las huellas en el cuarto van en paralelo, cuando haya tiempo.

El contenido de cada tanda (fotos, textos, voz, canción) hace falta unos 3 días antes de su fecha de trabajo.

## 9. Cómo se prueba

Un regalo está terminado cuando pasa todo esto:

1. **Script automático** (mejora 9 del kit) en 360 × 640, 390 × 844 y computador, con el procesador 4 veces más lento, con "reducir movimiento" y sin sonido: cero errores y llega a la tarjeta final.
2. **Prueba de los 5 segundos.** Alguien que no lo conoce (nunca ella) lo juega mientras uno mira en silencio. ¿Supo qué hacer en 5 segundos sin leer? Al final se le pregunta qué fue lo mejor (debería ser el momento firma) y si algo le molestó.
3. **Con una mano y de pie.** Todo se alcanza con el pulgar.
4. **Sin sonido.** Se entiende igual.
5. **Celular lento o en ahorro de batería.** No se rompe, aunque vaya a 30 cuadros por segundo.
6. **Dejarlo quieto 30 segundos.** La ayuda escalonada aparece.
7. **Rúbrica (sección 3):** 90 o más y nada por debajo de 8. La nota se anota en el botón "Opinar" del laboratorio.
8. **En celulares reales:** iPhone (en Safari y como app de inicio) y Android (Chrome), con permisos negados para ver el plan B.

## 10. Riesgos y lo que hay que decidir

**Riesgos:**
- **Tiempo:** ver el calendario; se corta por las listas de cada día, nunca por la calidad de lo que sí entra.
- **Memoria en iPhone con el visor 3D:** un solo visor, chico, que se crea al final y se libera al terminar. Hay que probarlo en el iPhone más viejo que haya.
- **Demasiado jugo:** medio-alto, nunca extremo (Kao, 2020), y todo se prueba también con "reducir movimiento".
- **Vibración en iPhone:** solo adorno. El truco por código dejó de funcionar en iOS 26.5, según los reportes; queda el experimento de los toques directos.
- **Contenido tarde:** los regalos funcionan con lo provisional, pero el criterio de "significado" depende de las fotos, textos y voz de verdad.
- **Derechos:**
  - la canción del día 10 (un pedazo con enlace o una versión tuya);
  - los personajes: en el 15 el Kirby tejido sale solo como trofeo, y el Grogu del 21 es el peluche de ustedes, que ya es una pieza de la colección.

**Lo que hay que decidir (tú):**
1. La canción del día 10: ¿un pedazo de la real, una versión tuya o un villancico?
2. Tu voz para el día 21: 1 a 2 minutos grabados en un lugar callado.
3. Las fotos y los textos de cada día (la lista completa está en [REGALOS.md](REGALOS.md#contenido-que-falta)).
4. ~~Día 8: ¿hay un lugar soñado para el giro de "a dónde vamos después"?~~ Se quitó el giro (7 dic).
5. Día 11: las iniciales de los dos para la tabla de récords.
6. Día 2: de quién son los cuatro nombres de las bolas, para el texto final.
7. ¿Hacemos las huellas en el cuarto (sección 7)?

## 11. Fuentes

**Sensación al tacto y jugo**
- Game feel: [Wikipedia](https://en.wikipedia.org/wiki/Game_feel)
- *Juice it or lose it* (Jonasson y Purho, 2012): [resumen y video](https://roblog.co.uk/2024/03/juicy-games/)
- *The Art of Screenshake* (Nijman, 2013): [Game Developer](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)
- Kao (2020), *The effects of juiciness in an action RPG*: [Entertainment Computing](https://doi.org/10.1016/j.entcom.2020.100359)
- Vibración como adorno en juegos: [Universidad de Waterloo](https://uwaterloo.ca/haptic-experience-lab/references/juicy-haptic-design-vibrotactile-embellishments-can-improve)

**Mecánicas con significado**
- Florence:
  - [TechCrunch (Apple Design Award)](https://techcrunch.com/2018/06/06/apple-design-award-winner-florence-breaks-new-ground-in-mobile-gaming/)
  - [Game Developer](https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love)
  - [Wikipedia](https://en.wikipedia.org/wiki/Florence_(video_game))
- It Takes Two:
  - [entrevista en Unreal Engine](https://www.unrealengine.com/developer-interviews/it-takes-two-lovingly-marries-story-and-gameplay-together)
  - [Game Informer](https://www.gameinformer.com/feature/2021/02/12/splitting-up-together)
- What Remains of Edith Finch:
  - [PC Gamer](https://www.pcgamer.com/the-making-of-what-remains-of-edith-finch)
  - [entrevista con Ian Dallas](https://gamingtrend.com/feature/interviews/interview-ian-dallas-talks-about-ambiguity-cut-features-and-magic-in-what-remains-of-edith-finch)

**Enseñar jugando**
- Kishōtenketsu en Mario:
  - [Engadget](https://www.engadget.com/2015/03/17/super-mario-3d-world-design/)
  - [Koichi Hayashida](https://en.wikipedia.org/wiki/Koichi_Hayashida)
- WarioWare:
  - [Wikipedia](https://en.wikipedia.org/wiki/WarioWare)
  - [Iwata Asks](https://iwataasks.nintendo.com/interviews/wii/warioware_smooth_moves/0/2)
- Apple, *Onboarding for Games*: [developer.apple.com](https://developer.apple.com/app-store/onboarding-for-games/)
- Toca Boca, juguete o juego:
  - [Toca Boca](https://tocaboca.helpshift.com/hc/en/16-other-toca-boca-apps/faq/28-a-digital-toy-or-a-game---what-is-the-difference)
  - [Kill Screen](https://www.killscreen.com/secret-smart-kids-entertainment-give-them-toy-not-game/)

**Sin frustración**
- Flow y dificultad (Jenova Chen):
  - [Engadget](https://www.engadget.com/2006-09-12-flow-in-games-an-interactive-thesis-on-dynamic-difficulty.html)
  - [Wikipedia](https://en.wikipedia.org/wiki/Jenova_Chen)
- Unpacking, sin forma de perder:
  - [GDC Vault](https://www.gdcvault.com/play/1029400/-Unpacking-Zen-Designing-a)
  - [Game Developer](https://www.gamedeveloper.com/design/unpacking-the-design-pillars-of-a-chill-puzzle-game)
- Celeste:
  - [Celeste & Forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/)
  - [modo asistido (Vice)](https://www.vice.com/en/article/celeste-difficulty-assist-mode)
- Canabalt (un botón):
  - [Game Developer](https://www.gamedeveloper.com/design/lessons-from-a-master-adam-saltsman)
  - [Tuning Canabalt](https://gamedeveloper.com/design/tuning-canabalt)

**Pico y final**
- Gutwin y otros (CHI 2016), *Peak-End Effects on Player Experience in Casual Games*: [ACM](https://dx.doi.org/10.1145/2858036.2858419)
- Regla pico-final: [Nielsen Norman Group](https://www.nngroup.com/articles/peak-end-rule/)

**Sonido y música**
- Unpacking:
  - [Game Developer](https://www.gamedeveloper.com/marketing/auditory-tales-from-the-making-of-zen-puzzler-unpacking)
  - [Audiokinetic](https://www.audiokinetic.com/en/blog/unpacking-the-fun-behind-the-foley)
  - [NME](https://www.nme.com/news/unpacking-features-over-14000-sound-effect-files-3087521)
- Assemble with Care:
  - [It's Nice That](https://www.itsnicethat.com/articles/nicer-tuesdays-november-2019-adrienne-law-ustwo-games-digital-121219)
  - [Engadget](https://www.engadget.com/2019-09-19-assemble-with-care-apple-arcade-ustwo-games.html)
- Música adaptativa:
  - [Winifred Phillips (GDC 2021)](https://www.gamedeveloper.com/game-platforms/hybrid-horizontal-vertical-structure-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-)
  - [Audiokinetic](https://www.audiokinetic.com/en/blog/how-to-use-interactive-music-to-score-gameplay/)
  - [Berklee (remates)](https://online.berklee.edu/takenote/?p=14985)
- Rhythm Heaven:
  - [Wikipedia](https://en.wikipedia.org/wiki/Rhythm_Heaven_(video_game))
  - [Iwata Asks](https://iwataasks.nintendo.com/interviews/ds/rhythm-heaven/0/2)

**Vibración**
- Apple, *Designing Audio-Haptic Experiences* (WWDC19): [video](https://developer.apple.com/videos/play/wwdc2019/810)
- Apple, Human Interface Guidelines, *Playing haptics*: [developer.apple.com](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)
- Vibración del interruptor en Safari:
  - [WebKit 285120](https://bugs.webkit.org/show_bug.cgi?id=285120)
  - [ios-haptics (estado en iOS 26.5)](https://unpkg.com/ios-haptics@3.1.1/README.md)

**Animación, pulgar y accesibilidad**
- Los 12 principios en juegos: [Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- Steven Hoober, dedos y pulgares: [UXmatters](https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php)
- Parhi, Karlson y Bederson (2006), tamaño de blancos para el pulgar: [ACM](https://dx.doi.org/10.1145/1152215.1152260)
- Game Accessibility Guidelines: [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/)
- Recursos de accesibilidad de Xbox: [Microsoft](https://learn.microsoft.com/gaming/accessibility/developer-resources)

**Sensores y ritmo**
- Control por inclinación:
  - [MacKenzie y Teather (GI 2014)](https://www.yorku.ca/mack/gi2014.html)
  - [calibración y zona muerta (Unity)](https://discussions.unity.com/t/input-acceleration-calibration/575554)
- Latencia de audio en la web: [web.dev](https://web.dev/articles/audio-output-latency)
- Calibración de latencia en *Rhythm Quest*: [devlog](https://ddrkirbyisq.medium.com/rhythm-quest-devlog-10-latency-calibration-fb6f1a56395c)

**Diseño y calificación**
- Wordle:
  - [NPR](https://www.npr.org/2022/01/12/1071840091)
  - [Wikipedia](https://en.wikipedia.org/wiki/Wordle)
- Jesse Schell, *The Art of Game Design*: [Routledge](https://www.routledge.com/The-Art-of-Game-Design-A-Book-of-Lenses-Third-Edition/Schell/p/book/9781315208435)
- Marco MDA (Hunicke, LeBlanc y Zubek, 2004): [PDF](https://users.cs.northwestern.edu/~hunicke/MDA.pdf)
- Celia Hodent, *The Gamer's Brain*:
  - [Routledge](https://www.routledge.com/The-Gamers-Brain-How-Neuroscience-and-UX-Can-Impact-Video-Game-Design/Hodent/p/book/9780367638184)
  - [Creative Bloq](https://www.creativebloq.com/features/how-neuroscience-and-ux-impacts-video-game-design)
- Apple Design Awards 2026: [Apple Newsroom](https://apple.com/ca/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards)
