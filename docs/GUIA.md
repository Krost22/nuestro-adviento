# 🛠️ Guía técnica de Nuestro Adviento

Calendario de adviento 3D (Three.js + GSAP). El plan completo está en [PLAN.md](../PLAN.md), el de los 24 regalos en [REGALOS.md](../REGALOS.md) y el plan para llevarlos a calidad AAA (investigación, rúbrica y plan por día) en [PLAN-AAA.md](../PLAN-AAA.md).

## Probar en tu computador

```bash
npm install
npm run dev
```

Abre la dirección que aparece (por ejemplo `http://localhost:5173`). Como usa `host: true`, también puedes abrirla desde tu celular si está en el mismo wifi (usa la dirección "Network").

### Simular otra fecha

- `?fecha=2026-12-15` → hace como si fuera el 15 de diciembre.
- `&reset=1` → borra los regalos abiertos, las piezas vistas y el final visto.
- `&abiertos=24` → marca como abiertos los regalos del 1 al 24 (sirve para ver la colección completa y el gran final).

Ejemplo para ver el gran final: `?fecha=2026-12-24&reset=1&abiertos=24`, luego toca **Colección** a la derecha. Quita `reset=1` de la dirección después, o se borra todo en cada recarga.

En la versión publicada esto solo funciona con la clave de `src/config.js`: `?dev=TU_CLAVE&fecha=2026-12-15`.

### Calidad gráfica

La calidad se elige sola según el equipo (alta en computador, media o baja en celular) y baja automáticamente si el equipo va lento. Para probar una en particular: `?calidad=alta`, `?calidad=media` o `?calidad=baja`.

- **Alta:** oclusión ambiental (N8AO), desenfoque de profundidad, bloom, aberración cromática, sombras de 4096 px.
- **Media:** igual, con menos muestras y sombras de 2048 px.
- **Baja:** sin oclusión ni desenfoque. Las piezas no llevan mapa de relieve y sus texturas de más de 1024 px se achican a 1024 al cargarlas (`src/collection/pieceModels.js`): con las 24 piezas la memoria de video de las texturas baja de unos 770 MB a unos 340 MB, y en la pantalla de un celular no se nota.

En el celular, cuando nadie toca la pantalla y nada se está moviendo (ni la cámara, ni la caja, ni el confeti), el cuarto se dibuja a 30 cuadros por segundo en vez de 60: la mitad del trabajo, menos batería y menos calor. Con cualquier toque vuelve a 60 (ver `frame` en `src/main.js`). Esos ratos a 30 no cuentan para bajar la calidad.

Para que vaya fluido: el vidrio se simula con reflejos (el vidrio con refracción obligaba a dibujar la escena dos veces), solo se recalculan las sombras de la mesa que se está mirando (30 veces por segundo), las cosas diminutas no proyectan sombra y las cajitas no se dibujan mientras la caja está cerrada.

### Los regalos (minijuegos)

Cada cajita abre su minijuego (`src/gifts/d01.js` … `d24.js`) en una capa encima del cuarto:

1. La cámara se acerca, la tapita salta y sale el rayo de luz.
2. Se abre el juego a pantalla completa (en computador, del tamaño de un celular sobre el cuarto desenfocado). Mientras tanto el cuarto deja de dibujarse y la música baja, para ahorrar batería.
3. Arriba siempre están ✕ (volver al cuarto), ↻ (empezar de nuevo) y el sonido. El botón "atrás" del celular también cierra el juego.
4. Al terminar sale la tarjeta final con la **letra secreta** del día y la **pista de mañana**. Ahí ya cuenta como abierto (se suma la pieza de la colección y el adorno del árbol). "Guardar en la caja" la devuelve al cuarto.
5. Si sale con ✕ antes de terminar, el regalo sigue pendiente y la tapita se vuelve a cerrar.

El regalo de hoy se descarga apenas carga la página, para que abra al instante. Si un regalo no baja (sin internet), sale la tarjeta sencilla del día.

**Letras secretas:** cada día gana una letra (`letraDelDia` en `src/gifts/catalog.js`). El 24 se ordenan solas y forman `SECRETO`, la frase que dice dónde está el regalo de verdad. Si la frase tiene menos de 23 letras, los últimos días dan un ♥.

**Laboratorio:** `http://localhost:5173/laboratorio.html` muestra los 24 juegos sueltos para probarlos y opinar (`?dia=5` abre uno directo). Ahí, la tarjeta final muestra además notas para ti, que ella nunca ve. El laboratorio no se publica.

**Contenido pendiente:** cada juego tiene sus textos al principio de su archivo, marcados con `PROVISIONAL`. La lista completa está en [REGALOS.md](../REGALOS.md#contenido-que-falta).

### El kit de los regalos

Todos los juegos reciben `k`, el kit común (`src/gifts/kit.js`). Además de lo básico (capa, toques, sonidos, tarjeta final), trae el **kit AAA** de [PLAN-AAA.md](../PLAN-AAA.md#4-fase-0-el-kit-aaa). Cada parte vive en su archivo de `src/gifts/kit/`:

| Qué | Para qué | Archivo |
|---|---|---|
| `k.fx.emit('chispa', x, y)`, `.spray`, `.rain`, `.ring`, `.one` | Partículas en un solo lienzo: chispa, brillo, corazón, estrella, flor, pétalo, copo, punto, anillo, gota, humo, moneda y confeti. `k.burst` y `k.rain` usan esto (los emoji conocidos se cambian por su dibujo) | `fx.js` |
| `k.juice.pop`, `.squash`, `.wobble`, `.shake`, `.hitstop`, `.slowmo`, `.ring`, `.float`, `.glow`, `.flash`, `.verb`, `.sweep`, `.firma` | Respuesta al tacto, verbo en grande, barrido entre actos y la receta del momento firma | `jugo.js` |
| `k.time` | Escala del tiempo (cámara lenta y pausa de impacto) para GSAP y `k.loop` a la vez; vuelve a 1 al cerrar | `tiempo.js` |
| `k.quality`, `k.onPause`, `k.onResume` | Calidad automática según los cuadros por segundo, "reducir movimiento" (o `?quieto=1`) y aviso al salir de la app | `tiempo.js` |
| `k.haptic('exito')`, `k.haptic.loop('ronroneo')` | Vibraciones con nombre: suave, toque, clic, éxito, golpe y latido. En iPhone se intenta el truco del interruptor; `k.buzz` sigue funcionando | `vibracion.js` |
| `k.material('papel').play(fuerza)`, `.loop()` | Sonidos por material (papel, cartón, madera, vidrio, metal, lana, tela, agua, cera, plástico, cerámica, hojas, tierra, campana, goma, bisagra, pop), nunca idénticos | `sonido.js` |
| `k.music({ key, mode, bpm, style })` | Música del día en 4 capas (`.level(n)`), remates en la tonalidad (`.sting('logro')`), `.duck()` y `.stop()`. Estilos: caja, navidad, juguete, noche, pixel | `sonido.js` |
| `k.cuerda(midi)`, `k.coro([midi…])`, `onStep` en `k.music` | Guitarra pulsada (Karplus-Strong), coro que canta "aah" e instrumentos propios a tiempo con la música (flauta, tiple, campanas…). Estilos nuevos: serenata y playa | `sonido.js` |
| `k.beat({ bpm })` → `.clock()`, `.now()`, `.tap(e)`, `.calibrar()` | Ritmo: lo que ella está oyendo (sin la latencia de salida) y su desfase de dedo y audífonos, medido con unos toques al ritmo y guardado | `kit.js` |
| `k.combo.hit()`, `.reset()` | Aciertos seguidos que suben por la pentatónica de la música del día | `sonido.js` |
| `k.teach({ verbo, objeto, mano, meta, alAtascarse })` | Enseñanza escalonada: verbo en grande, manito a los 4 s, la meta brilla a los 10 s y ayuda a los 20 s | `ayuda.js` |
| `k.assist.fail()`, `.progress()`, `.level`, `.pick()` | Ayuda invisible de 0 a 3 según el tiempo sin avanzar y los fallos | `ayuda.js` |
| `k.acts([...])` → `.go(i)`, `.saved` | Actos con puntitos de avance, barrido entre uno y otro y recuerdo de hasta dónde llegó | `actos.js` |
| `k.souvenir(lienzo)` | Guarda la miniatura de lo que ella hizo hoy (IndexedDB) para el día 24; sale en la tarjeta final | `recuerdos.js` |
| `k.tilt()` | Inclinar con centro calibrado, zona muerta y suavizado (después de `k.askMotion`) | `sensores.js` |
| `k.craft.fill`, `.pattern`, `.css` | Texturas hechas a mano: tejido, fieltro, papel, cartón, madera y tela | `manualidad.js` |
| `k.piece.photo()`, `.spin(el)`, `.viewer(el)` | La pieza real del día: foto (también de las piezas hechas en código), girarla con el dedo o el visor 3D en vivo con su gesto | `pieza.js`, `../model3d.js` |

**Banco del kit:** `http://localhost:5173/laboratorio.html?banco=1` (o el botón 🧰 del laboratorio) tiene un botón para cada parte del kit, para verla y oírla sin abrir un regalo.

**Pruebas automáticas:** con el servidor prendido (`npm run dev`), `npm run probar` abre los 24 en un Chrome sin ventana, como un celular, y revisa que no haya errores. Los días con bot en `tools/bots/dNN.mjs` se juegan completos hasta la tarjeta final. Opciones: `npm run probar -- 1 2 5-8 --tamaños=360x640,390x844,1280x800 --lento --quieto --capturas` (las capturas quedan en `tools/capturas/`). Cuando un juego cambie, su bot se actualiza con él.

### Cosas que se pueden tocar

Todo el cuarto reacciona al tocarlo. En computador, el cursor dice qué va a pasar.

| Objeto | Qué hace |
|---|---|
| Velas | Se soplan (humo) y se vuelven a encender |
| Mochis | Se aplastan como gelatina |
| Tazas | Saltan los malvaviscos y sale más vapor |
| Galletas de jengibre / estrella | Bailan / giran como moneda |
| Cuaderno | Se abre y muestra una nota |
| Lapicero, carrete, etiqueta, bastones | Escribe, gira, se voltea, giran |
| Ramas, piñas, acebo | Se sacuden, ruedan, se mueven |
| Lucecitas y guirnaldas | Una ola de luz las recorre |
| Lámpara colgante | Se mece y mueve la luz sobre la mesa |
| Ventana | Pasa una estrella fugaz |
| Cortinas y moños | Se mecen / rebotan |
| Apliques de pared | Se apagan y se encienden |
| Cuadro | Se balancea en su clavo |
| Árbol y regalos de abajo | Se sacude con ola de luces / se agitan |
| Frasco de notas | Salta el corcho y sale el papelito de hoy (uno por día); se pueden repasar los anteriores |
| Radio | Cambia de villancico: se mueven la aguja y la perilla, y le salen notas al ritmo; al final se apaga |
| Medias de V y E (en la ventana) | Se mecen y salta lo que se asoma, que cambia cada día |
| Base de la colección | Da una vuelta como caja de música |
| Cada pieza de la colección | Su propio gesto (los relojes se mandan un latido, Kirby se infla…) |
| Los muñecos | Jalan el hilo rojo; la ola llega al otro, que se voltea y saluda |

Los regalos del calendario tienen un "imán": si el dedo cae cerca de uno (no justo encima), se elige el más cercano.

### Los muñecos y el hilo rojo

Los dos muñecos de crochet están modelados en Blender (`tools/blender/munecos.py`), con huesos y su propia caminata. Caminan con esa animación; saludar, jalar el hilo, respirar y mirar alrededor se hacen moviendo los huesos en código. Se modelan y se hornean en T (así la sombra de un brazo no queda pintada en el cuerpo cuando el brazo se mueve para saludar o dar la mano), y después se les bajan los brazos y esa queda como su postura de reposo: el archivo ya no trae la pose en T. Las fotos de los muñecos dentro de los juegos (días 1, 23 y 24, y los recuerdos) usan el muñeco de la colección ya parado, con su lana; para el 24 se les estira un brazo y se toman de la mano, y el abrazo son cuadros dibujados en el celular con los huesos de los dos muñecos (`parejaAbrazo` en `src/gifts/model3d.js`): se sueltan, se voltean, dan unos pasitos y se abrazan.

- **Desde el día 1:** el hilo sale de la mano del muñeco rojo (ella) y se pierde enrollado dentro de la cúpula vacía donde llegará el morado (él). Al terminar de salir, la cúpula brilla: alguien la está esperando.
- **Al tocar un muñeco:** jala el hilo, una ola lo recorre y el otro se voltea y le saluda. Si él todavía no ha llegado, la cúpula vacía responde con un brillo.
- **El 24:** cuando aparece el morado, la punta del hilo se levanta, lo busca y se le amarra en la muñeca. Se saludan.
- **En el gran final:** caminan el uno hacia el otro, el hilo se levanta y forma un corazón brillante en el aire, un pulso de luz viaja por el hilo de ella hacia él y al final se amarra en un moñito entre los dos. Desde ahí se quedan juntos.

El script arma uno a la vez (`--cual=rojo` o `--cual=lila`) y lo deja en `Models/muneco-rojo.glb` o `Models/muneco-lila.glb`, con el esqueleto, la caminata y las texturas horneadas. Los huesos se llaman como los de Mixamo (`Hips`, `Spine`, `Head`, `LeftArm`…), que son los que busca `src/collection/dolls.js`. La versión para la página sale con el mismo optimizador de las demás piezas, que conserva los huesos y la caminata:

```bash
blender -b --factory-startup --python tools/blender/munecos.py -- --cual=rojo   # y --cual=lila
node --max-old-space-size=12000 tools/optimizar-modelos.mjs . muneco-rojo muneco-lila
```

### Efectos especiales

- **Partículas** (`src/fx/fireworks.js`): chispitas con destellos de 4 puntas, corazones que flotan, remolinos y fuentes. Los fuegos artificiales del final estallan de varias formas (redondos, aros, sauce dorado, crisantemo y corazones) e iluminan el cuarto con su color.
- **Destellos** (`src/fx/glints.js`): brillos que titilan solos en el árbol, las estrellas del cielo, la plata y las manillas.
- **Luz** (`src/fx/lightfx.js`): el rayo de luz que sale de cada regalo al abrirlo, las ondas de luz sobre la mesa y los destellos que iluminan de verdad.
- **Confeti** (`src/fx/confetti.js`): papelitos, corazones y lentejuelas metalizadas que planean al caer; cañones y lluvia en el gran final.
- **Llamas** (`src/scene/kit.js`): fuego hecho en un shader, blanco en el centro, azul en la mecha y ondulando hacia arriba.
- Las cajitas tienen papel estampado (rayas, lunares, cuadros, estrellitas) y el mantel es un vichy tejido hilo por hilo.

### Piezas con modelos 3D

Todos los modelos 3D de la página están hechos en Blender. Estas doce piezas eran modelos de Meshy AI y se rehicieron desde cero, con el modelo anterior como guía de forma, medidas y colores:

| Pieza | Script (`tools/blender/`) | Cómo es |
|---|---|---|
| Bolas con nombres (2) | `bolas_nombres.py` | Cuatro bolas de plata espejo apiladas, cada una con su coronita y un nombre escrito en escarcha |
| Matera sonriente (4) | `cactus_carita.py` | Matera blanca con carita, piedritas rosadas, cactus orejas de conejo y un corazón de piedra lila |
| Amor en una botella (12) | `amor_en_botella.py` | Botella de vidrio con arena rosada, conchitas y una carta adentro, tapa de corcho y nuestra foto colgada al frente |
| Relojes de pareja (13) | `relojes_pareja.py` | Uno plateado con correa blanca y otro de oro rosa con correa lila; las pantallas las enciende el juego |
| Cactus E ♥ V (14) | `cactus_iniciales.py` | Matera azul cielo con «E ♥ V», piedritas de mármol y un cactus de bola con su hijito |
| Kirby tejido (15) | `kirby_tejido.py` | Amigurumi rosado con gorro de dormir verde, pies rojos y la carita bordada |
| Oso flor (17) | `oso_flor.py` | Girasol tejido con la carita de un osito en el centro, su tallo y dos hojas |
| Casita de dulce (18) | `casita_dulce.py` | Casita de galleta con glaseado que chorrea, techo de escamas rojas y dulces en el caballete |
| Arbolito de menta (19) | `arbolito_menta.py` | Pino de agujas adornado con chupetes, mentas, bolas y bastones de caramelo |
| Grogu de peluche (21) | `grogu_peluche.py` | Felpa verde menta, orejotas, ojos grandes y su batica salmón con cuello de borrego |
| Manillas de corazón (22) | `manillas_corazon.py` | Una roja y una negra de macramé que se unen por un corazón dorado de imán |
| Regalitos (23) | `regalos.py` (`--cual=dorado`, `carmesi` o `plateado`) | La caja dorada que dice «Merry Christmas», la de cinta carmesí y la del moño azul |

Para cambiar una de día, se mueve su línea en `src/data/collection.js`. Varios scripts imprimen al final puntos que usa `src/collection/pieces.js` (dónde late el corazón del cactus, dónde brilla la menta del arbolito, el centro de cada pantalla de los relojes…): si se cambia la forma en Blender, hay que pasar esos números.

Cada original está en `Models/<nombre>.glb` (pesado: no se sube a GitHub) y su versión para la página en `src/collection/models/<nombre>.glb` (el mismo nombre). Solo se descargan los de las piezas que ya pueden aparecer ese día.

Las cinco más nuevas tienen su propio gesto al tocarlas:

| Pieza | Qué hace |
|---|---|
| Matera sonriente (4) | Le hacen cosquillas: se ríe, da saltitos y se sonroja |
| Relojes de pareja (13) | Están en un estuche; el reloj blanco se enciende con un corazón que late, el latido vuela hasta el lila y ese también se enciende |
| Cactus E ♥ V (14) | El corazón entre las iniciales late y al cactus le sale una flor rosada |
| Kirby tejido (15) | Toma aire, se infla, flota un ratico y lo suelta |
| Grogu de peluche (21) | Levita, da una vuelta en el aire y aterriza suave en su cojín |

En el gran final las pantallas de los relojes, el corazón del cactus y el rubor de la matera se encienden, y Grogu flota. Para hacerles campo salieron cinco piezas de formas simples (farol, banca del amor, faro, rueda de Chicago y carrusel); siguen en `src/collection/pieces.js`, así que se pueden volver a poner en cualquier día con su `type` (`lamp`, `bench`, `lighthouse`, `ferrisWheel`, `carousel`).

Y otras están modeladas en Blender; estas cuatro, con medidas y detalles de Cartagena:

| Pieza | Cómo es | Qué hace |
|---|---|---|
| Casa con balcón (5) | Casa colonial: portada de piedra y portón con estoperoles, ventanas de reja, balcón corrido con tejadillo, tejas una por una, buganvilla, placa E ♥ V, corona de Navidad y un gatito en el andén | Se prenden sus faroles y ventanas, y una ola recorre los bombillos del balcón |
| Palmera (6) | Cocotero con cada foliolo modelado, tronco anillado, arena con estrella de mar y conchas | Se mece con la brisa (y en el regalo del día 6 suelta sus tres cocos) |
| Velitas (7) | Cinco velas con su cera derretida sobre una rodaja de madera, con pino, canela, naranja y bayas | Se avivan: la cera se enciende por dentro |
| Torre del Reloj (8) | La muralla con sus tres arcos, la portada de piedra con su remate y la torre amarilla con sus cuatro relojes | Marca la hora de verdad; al tocarla da la vuelta completa y gira la veleta |

Cada una se arma con un script de `tools/blender/` (Blender 5.2, sin abrir la ventana), que deja el archivo editable en `Models/blender/<nombre>.blend` y el modelo con sus texturas horneadas en `Models/<nombre>.glb`:

```bash
blender -b --factory-startup --python tools/blender/casa_balcon.py            # también: palmera, velitas, torre_reloj
blender -b --factory-startup --python tools/blender/casa_balcon.py -- --vista  # solo fotos de prueba (tools/capturas), sin hornear
node tools/optimizar-modelos.mjs . casa-balcon                                 # la versión para la página
```

La luz de faroles, velas y ventanas también viene horneada (en el mapa emisivo), así que se ven prendidas sin gastar luces. Los nodos con nombre (`hora-0`, `copa`, `mecha-0`…) son los que el juego mueve: si se cambian en Blender, hay que conservar esos nombres.

**Mishy** (día 3, `tools/blender/mishy.py`) reemplaza al gatito blanco: atigrada, con pecho y patitas blancas, ojos verdes, su collar con placa y su ratoncito. Las rayas se pintan en la función `pintar`. Al tocarla cierra los ojos, se restriega, saluda con la patita y ronronea.

**Las manillas yin‑yang** (día 10, `tools/blender/manillas_yin_yang.py`) reemplazan a las de Meshy: dos manillas tejidas en macramé (nudo cobra, nudito por nudito), la blanca con una esfera de ónix negro y la negra con una de howlita blanca con sus vetas grises, cada una con su nudo corredizo y sus dos colitas. Nodos `manilla-blanca` y `manilla-negra`. Los colores del hilo y de las piedras están arriba del script (`BLANCO`, `NEGRO`, `m_onix`, `m_howlita`).

**Yoshi** (día 9, `tools/blender/yoshi.py`) es el perrito de la casa, hecho igual que Mishy: pinscher canela con las orejas grandes de punta doblada, ojos negros brillantes, collar rojo con huesitos y su hueso de juguete. Nodos: `cabeza` (con `oreja-izq`, `oreja-der`, `ojos-abiertos`, `ojos-cerrados` y `lengua`), `cola`, `pata-izq` y `juguete`. En la colección es el tipo `dog`; al tocarlo cierra los ojitos, saca la lengua, mueve la cola y da la patita (y ladra). En el día 9 caen perritos y él es el gigante del final.

**El pesebre** (día 16, `tools/blender/pesebre.py`) es también el del juego: ahí el establo y cada figura son fotos de este modelo (`pieceParts` en `src/gifts/model3d.js`), y los dibujos de antes quedaron de repuesto por si no carga. Trae, en fieltro: María, José con su vara florecida, el pastor con su mochila, la mula, el buey y tres ovejitas, en un establo de paja sobre musgo. La luz del farol, la de la estrella y la de la cuna vienen horneadas. La cuna está vacía: el Niño (nodo `nino`) aparece cuando ya se abrió el día 24 (`sync` en `nativity()`, `src/collection/pieces.js`). Cada figura cuelga de su propio nodo (`maria`, `jose`, `pastor`, `mula`, `buey`, `oveja-0`…`2`) para que se incline o salte, y `estrella` gira en la punta del techo. En la mesa cambia de puesto con los regalitos del 23, porque en el suyo quedaba tapado por la casa del balcón.

**La Nintendo Switch Lite rosada** (día 20, `tools/blender/switch_lite.py`) reemplaza al gatito negro de formas simples. Está hecha en milímetros, con las medidas de la de verdad, y recostada en un atril dorado sobre un corazón de cerámica; atrás dice «E ♥ V». Nodos: `atril` y `consola` (se levanta y gira), con `pantalla`, `stick-izq`, `stick-der`, `boton-a` y `boton-b` adentro. El color del plástico es `ROSA`, arriba del script. Lo que se ve en la pantalla lo dibuja `src/collection/consoleScreen.js`: en reposo, la portada con nosotros dos; al tocarla, una partida de 4 segundos con tres saltos y tres corazones (los tiempos de `JUMPS` van con el sonido `console` de `src/audio/engine.js`).

También están **la novia y el novio** (`tools/blender/novia.py` y `novio.py`, con las partes de personaje en `personajes.py`). Vienen en pose y con articulaciones para animarlos: nodos `cabeza`, `brazo-der` y `brazo-izq` en los dos, y `pierna-izq` en él (el ramo va con el brazo derecho de ella; el anillo, que es el mismo, con el izquierdo de cada uno). En la página son dos piezas extra de la colección (`NOVIOS` en `src/data/collection.js`): comparten un pedestal al frente de la mesa y se mueven por capas con `pose` (ver `weddingFigure` en `src/collection/pieces.js`). Él llega el día 5 y ella el 22, donde bailan en la caja de música.

**Las cosas del cuarto** que no dependen de los regalos también son de Blender: el frasco de notas (`frasco.py`; los papelitos caen con física de verdad), la radio (`radio.py`) y las medias (`medias.py`; el tejido sale punto por punto de un dibujo, y ahí se cambian las letras y los colores). Comparten `cuarto.py` (cintas, moños, lana, cordel) y en la página viven en `src/scene/keepsakes.js`. Estos tres modelos se descargan siempre.

Cómo se optimizan sin que se note (`tools/optimizar-modelos.mjs`): los modelos ya salen de Blender con los triángulos justos, así que no se les quita ninguno. Se rellena el fondo de las texturas (para que de lejos no se les meta negro en los bordes), la textura de color queda en WebP de 2048 px (2048 solo en Kirby, la casita y el regalito dorado, que de cerca lo necesitan; las demás piezas rehechas van en 1024 y se ven igual) y las de relieve, brillo y luz en 1024 px, y la geometría se comprime con meshopt. Se conservan los nombres de los nodos y los huesos y la caminata de los muñecos. Las agujas del arbolito traen su color en los vértices y se guardan con 8 bits por color: pesa 400 KB menos y se ve igual. Para volver a optimizarlos (por ejemplo, si cambias un modelo en `Models/`):

```bash
npm install --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
```

```bash
node --max-old-space-size=12000 tools/optimizar-modelos.mjs .
```

Para rehacer solo algunos, se ponen sus nombres al final (por ejemplo `… optimizar-modelos.mjs . kirby-tejido oso-flor`). Si alguna vez hace falta que pesen menos, en la lista `MODELS` del script se puede bajar `color: 2048` a `1024` (la textura de color es casi la mitad del peso).

### Sonido

Todo el sonido se genera en vivo con Web Audio: no hay archivos de audio que descargar (el motor completo pesa ~7 KB).

- **Música:** arranca con "Noche de paz" (Gruber, 1818) en caja de música, con acordes suaves. En la radio se cambia a otros cinco villancicos, todos de dominio público (`src/audio/songs.js`: notas, acordes, velocidad e instrumento de cada uno), o se apaga; se recuerda para la próxima vez. Baja sola durante el gran final.
- **Ambiente:** murmullo del cuarto, viento afuera y chasquidos de vela.
- **Efectos:** cada cosa tiene el suyo (las velas se soplan, el gato maúlla, la torre del reloj da la hora, la arcade suena a videojuego…). Suenan del lado de la pantalla donde está el objeto.
- **Al entrar** se elige "Entrar" o "Entrar sin sonido" (los navegadores exigen un toque para que suene). El botón de la esquina, o la tecla **M**, silencia o activa el sonido, y se recuerda para la próxima vez.
- En silencio el audio se pausa del todo, así no gasta batería. En iPhone suena aunque el teléfono esté en modo silencio, salvo que se elija "Entrar sin sonido".

Para cambiar un sonido: en `src/audio/engine.js`, cada efecto tiene un nombre (`blow`, `meow`, `dong`…). Los objetos del cuarto lo indican con `sound: 'nombre'` en `tableDecor.js` y `room.js`; las piezas de la colección, en `PIECE_SOUNDS` dentro de `src/main.js`.

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Pistas de los 24 regalos | `src/data/days.js` |
| Título, emoji y orden de los minijuegos; frase secreta del 24 | `src/gifts/catalog.js` |
| Cada minijuego y sus textos (arriba, `PROVISIONAL`) | `src/gifts/d01.js` … `d24.js` |
| Lo común de los minijuegos (tarjeta final, toques, sonido, permisos) | `src/gifts/kit.js`, `src/gifts/gifts.css` |
| Cómo se abre el minijuego dentro del calendario | `src/ui/player.js` |
| Año, zona horaria, texto de la tapa, clave de prueba | `src/config.js` |
| Orden y tamaño de los cajoncitos | `src/box/layout.js` |
| Animación de abrir/cerrar la caja | `src/box/GiftBox.js` |
| Cuarto, mesa, ventana, árbol, luces | `src/scene/room.js` |
| Postprocesado, cámara y niveles de calidad | `src/scene/stage.js`, `src/scene/quality.js` |
| Texturas y materiales de alta calidad | `src/scene/pbr.js` |
| Mantel con pliegues, cortinas, patas torneadas | `src/scene/geom.js` |
| Sistema de cosas tocables y sus animaciones | `src/scene/interactions.js` (registro), `src/scene/tableDecor.js` y `src/scene/room.js` (cada objeto) |
| Tamaño de los regalos | `CELL` en `src/box/layout.js` |
| Decoración de la mesa (velas, tazas, galletas…) | `src/scene/tableDecor.js` |
| Textos de los papelitos del frasco | `src/data/notas.js` |
| Frasco, radio y medias (lugar, gestos y lo que se asoma) | `src/scene/keepsakes.js`, `src/ui/nota.js` |
| Qué pieza de la colección da cada día (nombre y mensaje) | `src/data/collection.js` |
| Modelos de las piezas | `src/collection/pieces.js` |
| Mesa de la colección, la historia del hilo y la animación final | `src/collection/CollectionTable.js` |
| Muñecos con huesos (gestos, caminar, respirar) | `src/collection/dolls.js` |
| Cómo se ve el hilo de lana (grosor, color, brillo) | `src/collection/yarnThread.js` |
| Música, ambiente y efectos de sonido | `src/audio/engine.js` |
| Villancicos de la radio | `src/audio/songs.js` |

## Menú de prueba (en la página publicada)

El engranaje de arriba a la derecha pide una contraseña (`admin`, en `src/ui/debug.js`). Con ella se puede:
abrir cualquier regalo aunque no sea su día, desbloquear todos (simula el 24 de diciembre), simular otra fecha,
borrar el progreso de ese navegador y salir del modo prueba. Solo dura en esa pestaña: al cerrarla vuelve a la
fecha real. Lo que se prueba se guarda en ese navegador, así que conviene probar en el tuyo y no en el de ella.

El progreso de ella (regalos abiertos, piezas, recuerdos) vive en el `localStorage` de su navegador. Mientras la
dirección del sitio no cambie, se conserva aunque subas cambios. Igual, los regalos de los días que ya pasaron cuentan
siempre como abiertos (se calculan con la fecha en `src/calendar/calendar.js`, no dependen de lo guardado): así su
colección no queda incompleta si el celular borra los datos o lo abre desde otro navegador. El del día de hoy solo
cuenta cuando ella lo termina.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube este proyecto a la rama `main`.
2. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
3. Cada vez que subas cambios, `.github/workflows/deploy.yml` lo publica solo.
