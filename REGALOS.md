# 🎁 Plan de los 24 regalos

Aquí planeamos qué hay detrás de cada cajita del calendario. Cada regalo es interactivo (ella hace algo con el dedo o con el celular), se conecta con la pieza de la colección de ese día y no repite ni el tipo ni el gesto del regalo anterior.

**Cómo usar este documento:** cambia lo que quieras. Marca el estado de cada regalo en la tabla de resumen: 💡 idea · ✅ aprobado · 🛠️ en construcción · 🎁 listo. Si alguno no te convence, el [banco de ideas](#banco-de-ideas-de-repuesto) tiene reemplazos.

Esta lista reemplaza la tabla de la sección 7 de [PLAN.md](PLAN.md). Cuando la aprobemos, se actualizan los títulos, las descripciones y las pistas en `src/data/days.js`.

**Calidad AAA:** el plan para que los 24 sean excepcionales, con la misma premisa de cada uno, está en [PLAN-AAA.md](PLAN-AAA.md). Ahí están la investigación, la rúbrica con nota, las mejoras comunes del kit, los cuatro actos y el momento firma de cada día, y el calendario.

## Reglas

- **Interactivo siempre.** Nada de solo leer: ella raspa, arrastra, gira, agita, dibuja o juega.
- **Ninguno igual al anterior.** Dos días seguidos nunca tienen el mismo tipo ni el mismo gesto.
- **Conectado con su pieza.** Cada regalo tiene que ver con la pieza que aparece ese día en la colección (`src/data/collection.js`).
- **Corto.** De 1 a 3 minutos. Los días especiales (7, 16 y 24) pueden durar un poco más.
- **Celular primero.** En vertical, con una mano, en iPhone (Safari) y Android (Chrome); también funciona con mouse. Ver [Celular: lo que investigué](#celular-lo-que-investigué).
- **Siempre hay plan B.** Si un regalo usa el sensor de movimiento o la cámara y ella no da permiso, se puede hacer con el dedo.
- **Se puede repetir.** Si vuelve a abrir un regalo, puede jugarlo otra vez o saltar directo al mensaje.
- **Cierra igual que hoy.** Al terminar sale la tarjeta "Guardar en la caja" con la pista de mañana (ya existe).

**Tipos:**

| Tipo | Qué es |
|---|---|
| 🎮 Juego | Tiene un reto: armar, encontrar, atrapar, responder |
| ✨ Experiencia | Una escenita alrededor de la pieza del día |
| 📸 Recuerdo | Fotos y momentos de ustedes |
| 💌 Mensaje | Cartas y tu voz |
| 🎁 Sorpresa | Algo escondido que ella destapa |
| 🎨 Crear | Ella hace algo propio: decorar, tomarse una foto |
| 🎵 Música | Una canción o una melodía que ella hace sonar |
| 🕯️ Tradición | Navidad colombiana: Velitas y Novena |

## Los 24 de un vistazo

Tamaño: S = sencillo · M = medio · L = grande. Así quedaron los juegos después del laboratorio (la lista vive en `src/gifts/catalog.js`; las secciones de abajo describen la primera idea de cada uno). Los 24 ya se abren dentro del calendario: 🛠️ quiere decir que el juego está hecho y le falta el contenido de verdad ([ver abajo](#contenido-que-falta)).

| Día | Regalo | Tipo | Gesto | Pieza del día | Tamaño | Estado |
|---|---|---|---|---|---|---|
| 1 | El hilo rojo | 💌 Mensaje | jalar | Muñequito rojo | S | 🛠️ |
| 2 | Tres bolas de la suerte | 🎁 Sorpresa | raspar | Bolas con nombres | M | 🛠️ |
| 3 | El gatito saboteador | 🎮 Juego | arrastrar | Mishy | M | 🛠️ |
| 4 | Ni mucho ni poquito | ✨ Experiencia | inclinar | Matera sonriente | S | 🛠️ |
| 5 | Balcones de memoria | 🎮 Juego | tocar | Casa con balcón y el novio | M | 🛠️ |
| 6 | Polaroid al sol | 📸 Recuerdo | agitar | Palmera | S | 🛠️ |
| 7 | Lleva la llama | 🕯️ Tradición | trazar | Velitas | M | 🛠️ |
| 8 | ¿Dónde fue? | 📸 Recuerdo | tocar | Torre del Reloj | L | 🛠️ |
| 9 | Lluvia de perritos | 🎮 Juego | arrastrar | Yoshi | M | 🛠️ |
| 10 | Al ritmo de nuestra canción | 🎵 Música | tocar con dos pulgares | Manillas yin‑yang | L | 🛠️ |
| 11 | ¿Quién de los dos? | 🎮 Juego | deslizar | Maquinita arcade | M | 🛠️ |
| 12 | Tráela a la orilla | ✨ Experiencia | inclinar | Amor en una botella | M | 🛠️ |
| 13 | Dentro del reloj | 🎮 Juego | tocar | Relojes de pareja | L | 🛠️ |
| 14 | Constelación E ♥ V | ✨ Experiencia | trazar | Cactus E ♥ V | S | 🛠️ |
| 15 | Kirby se traga la Navidad | 🎮 Juego | mantener | Kirby tejido | L | 🛠️ |
| 16 | Arma el pesebre | 🕯️ Tradición | arrastrar | Pesebre | M | 🛠️ |
| 17 | Me quiere… ¡mucho! | 🎁 Sorpresa | jalar | Oso flor | S | 🛠️ |
| 18 | Decora la casita | 🎨 Crear | dibujar | Casita de dulce | M | 🛠️ |
| 19 | Palabra de menta | 🎮 Juego | tocar | Arbolito de menta | M | 🛠️ |
| 20 | Fotomatón gatuno | 🎨 Crear | cámara | Nintendo Switch Lite | L | 🛠️ |
| 21 | Abrázalo | 💌 Mensaje | mantener | Grogu de peluche | S | 🛠️ |
| 22 | Dale cuerda | 🎵 Música | girar | Manillas de corazón y la prometida | M | 🛠️ |
| 23 | La garrita | 🎁 Sorpresa | apuntar y jalar | Regalitos | M | 🛠️ |
| 24 | Sigue el hilo rojo | 💌 Mensaje | trazar | Muñequito morado | L | 🛠️ |

En total: 6 juegos, 3 experiencias, 3 recuerdos, 3 mensajes, 3 sorpresas, 2 de crear, 2 de música y 2 de tradición. Los que piden permiso (movimiento: 4, 6, 12 y opcional el 9; cámara: 20) quedan separados entre sí.

**Qué cambió respecto a la lista anterior:**

- **Se quedan, ahora atados a su pieza:** la carta (1), el raspa y gana (2, ahora en la bola plateada), el rompecabezas (3), la memoria (5), la Polaroid (6), las Velitas (7), el mapa (8), atrapa gatitos (9), la canción (10), el quiz (11), la botella (12), la constelación (14), la aventura pixel (15), la Novena (16), la sopa de letras (19), el fotomatón (20), la carta de voz (21), la caja de música (22) y la Nochebuena (24).
- **Nuevos:** riega la matera (4, en vez de la galleta de la fortuna), nuestro tiempo (13: la línea del tiempo pasa a los relojes, en vez de las burbujas), deshoja la flor (17), decora la casita (18) y desenvuelve los regalitos (23).
- **Los fuegos artificiales** pasan al 24. **La galleta de la fortuna y las burbujas** quedan en el banco de ideas.

## Cada regalo

### 1 · Carta de bienvenida: jala el hilo rojo
**💌 Mensaje · jalar · S** · Pieza: tu muñequito rojo (ella)

- **Cómo es:** un sobre con sello de cera. Del sello sale un hilo rojo; ella lo jala hacia abajo y el sello se rompe en pedacitos. La carta sube, se despliega y se escribe sola, con letra a mano.
- **Al final:** la carta explica cómo funciona el calendario (un regalo por día, la colección, las pistas). Al guardarla, el hilo vuela hasta su muñeco en la mesa de la colección: ahí arranca la historia del hilo rojo que ya está hecha.
- **Preparar:** el texto de la carta. Unas 120 palabras caben sin desplazar; si es más larga, se desplaza con el dedo.
- **En celular:** si en 4 segundos no ha jalado, una manito le muestra cómo. Tocar el sello también lo abre. Letra de la carta de 18 px o más.
- **Pista (se ve el día antes):** «Mañana empieza todo con unas palabras… ✉️»
- **Versión AAA (24 nov):** en cuatro actos.
  1. El moño: la lana cruje al tensarse y se suelta con un latigazo.
  2. El hilo: cada vuelta suena y el ovillo crece.
  3. La carta: el sello se agrieta, la carta se escribe con pluma y queda el corazoncito de cera, que es el secreto.
  4. Su muñeco: el muñeco rojo en 3D. Ella le amarra el hilo a la mano y el hilo dibuja un corazón.

  El detalle está en [PLAN-AAA.md](PLAN-AAA.md#día-1--el-hilo-rojo).

### 2 · Tres bolas de la suerte (raspa y gana)
**🎁 Sorpresa · raspar · M** · Pieza: bolas con nombres

- **Cómo es:** un boleto de lotería navideña de dos caras, y una moneda de la suerte que llega rodando para rasparlo.
  1. **Tres bolas plateadas** cuelgan de una guirnalda y se mecen cuando las raspa. Debajo de cada una hay un corazón. La última tiene doble capa: plata y después oro.
  2. **¡Premio mayor!** Con tres corazones llueven monedas que rebotan, y ella las puede empujar con el dedo.
  3. **La franja dorada:** al rasparla sale el vale.
  4. **Las virutas:** quedan regadas sobre el boleto, como en uno de verdad, y ella las barre con el dedo.
  5. **El sello:** mantiene presionado un sello de madera y el vale queda sellado ("VÁLIDO ♥").
  6. **El reverso:** el boleto se voltea y trae un premio extra. Ella raspa una ventana de escarcha y aparecen las bolas con nombres de la colección (la foto del modelo 3D). Al tocarlas, suenan.
- **Al final:** el vale, para cobrarlo en persona. Nunca pierde: todo lo que hay en el boleto es para ella.
- **Preparar:** `VALE` (el premio), `PIE` (la letra pequeña) y `SELLO` (lo que dice el sello), arriba de `src/gifts/d02.js`.
- **En celular:** se raspa sobre canvas 2D. Lo raspado se mide en una cuadrícula pequeña y no en toda la imagen, así va fluido en celulares viejos. El sonido del raspado sigue la velocidad del dedo, y en Android vibra suave al raspar.
- **Pista:** «Prepara la uña: vas a tener que raspar 🪙»
- **Versión AAA (24 nov):**
  - música que sube con cada corazón;
  - el pico de la doble capa: se congela un instante, va en cámara lenta, late y llueven las monedas;
  - monedas que suenan en escala al empujarlas;
  - en el reverso, las bolas en 3D: se giran para leer todos los nombres.

  Secreto: dos toques rápidos a la moneda la lanzan al aire. El detalle está en [PLAN-AAA.md](PLAN-AAA.md#día-2--tres-bolas-de-la-suerte).

### 3 · El gatito regó nuestra foto
**🎮 Juego · arrastrar · M** · Pieza: Mishy

- **Cómo es:** una foto de ustedes en un marco. Entra corriendo Mishy, la tumba y las piezas se riegan. Ella arrastra cada pieza a su lugar; cuando está cerca, encaja sola.
- **Al final:** la foto completa cobra vida (se acerca despacio y brilla), y el gatito vuelve y se acuesta encima.
- **Preparar:** ✅ lista: ustedes dos en crochet con el helado (`Puzzle Images/crochet con helado.jpg`, en el juego como `src/gifts/fotos/d03-rompecabezas.webp`).
- **En celular:** 12 piezas grandes (3 × 4) que no hay que girar, porque con el dedo es incómodo. Las piezas sueltas esperan abajo, al alcance del pulgar.
- **Pista:** «Mañana hay piezas que encajan… como nosotros 🧩»
- **Versión AAA (24 nov):**
  - la foto está en sepia y se va pintando al armarla;
  - las piezas suenan a cartón y cada una sube una nota;
  - el imán crece si le cuesta, y el gatito no molesta si ella va lenta;
  - las travesuras se anuncian antes;
  - al final, una ola de color cubre la foto, el gatito se duerme encima y aparece el gatito 3D de la colección;
  - el récord solo se nombra si lo supera.

  Secreto: 10 caricias y se pone panza arriba. El detalle está en [PLAN-AAA.md](PLAN-AAA.md#día-3--el-gatito-saboteador).

### 4 · Riega la matera
**✨ Experiencia · inclinar · S** · Pieza: matera sonriente

- **Cómo es:** la matera de la carita está seca y seria. Arriba aparece una regadera; ella inclina el celular y cae el agua. La matera se va poniendo feliz: sonríe, se sonroja y le sale una florecita. Si la riega de más, se ríe y dice "¡ya, ya!".
- **Al final:** la matera le dice un mensaje corto.
- **Preparar:** el mensaje.
- **En celular:** es el primer regalo con sensor de movimiento. En iPhone sale antes un botón "Activar movimiento", porque Safari pide permiso. Si no lo da o no hay sensor, la regadera se arrastra con el dedo.
- **Pista nueva:** «Mañana alguien tiene sed 💧»
- **Versión AAA (24 nov):**
  - inclinar con el centro calibrado (la posición en que ella sostiene el celular);
  - la tierra se moja y la cara parpadea;
  - dos giros: el sol seca la tierra y llega una mariposa a la que hay que regar suavecito;
  - las flores abren con notas de un acorde y la zona feliz se agranda si se pasa;
  - al final, la matera de la colección en 3D: si le hace cosquillas, se ríe.

  Secreto: tocarla 5 veces seguidas. El detalle está en [PLAN-AAA.md](PLAN-AAA.md#día-4--ni-mucho-ni-poquito).

### 5 · Memoria de balcones
**🎮 Juego · tocar · M** · Pieza: casa con balcón

- **Cómo es:** una fachada de Cartagena con 12 balcones de madera y buganvilla. Ella toca un balcón, se abren las persianas y aparece una foto o un chiste interno. Hay que encontrar las 6 parejas.
- **Al final:** se encienden todas las ventanas y en el balcón grande aparece un mensaje.
- **Preparar:** 6 fotos o chistes internos (texto corto con emoji). Pueden ser mitad y mitad.
- **En celular:** cuadrícula de 3 × 4 con balcones de 80 px o más. Sin reloj ni presión.
- **Pista:** «¿Qué tan buena es tu memoria? 🃏»
- **Versión AAA (26 nov):** tres casas de Cartagena (la rosada, la amarilla de la colección y la lila). Las persianas se abren en 3D; cada pareja (foto y frase) se junta en una postal, tiende una guirnalda y hace crecer la buganvilla, y el cielo pasa del atardecer a la noche. El último recuerdo está detrás del balcón grande, que se abre con una serenata de guitarra; después las ventanas se encienden en ola y ustedes bailan en el balcón. Al final, la casa 3D. Pista sola tras 3 intentos sin pareja. Secreto: tocar un farol 3 veces (luciérnagas). Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-5--balcones-de-memoria).
- **El novio (1 dic):** después de la casa llega el novio en 3D, con el anillo en la mano (hoy fue «el día que te lo pedí»). Queda en la colección en un pedestal al frente, entre la matera y la casa, mirando la cúpula vacía de la novia, que llega el día 22.

### 6 · Polaroid de playa
**📸 Recuerdo · agitar · S** · Pieza: palmera

- **Cómo es:** de una cámara instantánea sale una Polaroid en blanco. Ella agita el celular y la foto se va revelando con colores cálidos de playa. La palmera de al lado se mece con cada sacudida.
- **Al final:** la foto con un pie escrito a mano y el botón "Guardar foto".
- **Preparar:** 1 foto (de playa o la que quieras) y su pie de foto.
- **En celular:** usa el sensor de movimiento; en iPhone puede volver a pedir permiso. Plan B: frotar la foto con el dedo.
- **Pista:** «Mañana vas a tener que agitar algo 📸»
- **Versión AAA (26 nov):** obturador con recorrido y flash, el motorcito, revelado por etapas (azulada, sombras, colores y grano) con la palmera 3D de la colección que se mece y suelta sus cocos; el sol sale de detrás de la palmera con un coro. La brisa voltea la foto y por detrás se escribe una nota; la foto queda colgada del hilo rojo. Secreto: agitar muy fuerte (o frotar muy rápido) tumba un coco que se abre con dos pitillos. Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-6--polaroid-al-sol).

### 7 · Noche de las Velitas
**🕯️ Tradición · trazar · M** · Pieza: velitas

- **Cómo es:** es de noche, en un andén con faroles de papel y velitas apagadas. Ella toma la llama de un fósforo y la lleva con el dedo de vela en vela. Cada vela encendida ilumina un pedazo de la escena y muestra un deseo o un agradecimiento. Con todas encendidas se forma un corazón de luz; ella mantiene el dedo en la última, pide un deseo y un farolito sube al cielo.
- **Al final:** un mensaje de Noche de Velitas. Idea extra: que desde ese día haya más velitas encendidas en el cuarto.
- **Preparar:** de 8 a 10 frases cortas (deseos o agradecimientos).
- **En celular:** la llama prende la vela si el dedo pasa cerca (unos 40 px); si levanta el dedo, la llama se queda donde iba.
- **Pista:** «Mañana es una noche muy colombiana 🕯️»
- **Versión AAA (26 nov):** se raspa el fósforo; la llama se inclina al revés del dedo y nunca se apaga. Cada vela revela casas y gente y suma una capa al villancico (10 velas, 10 capas). La cámara sube, se ve el corazón y toda la calle se enciende en ola. El deseo se pide sobre las velitas 3D de la colección y los farolitos forman E ♥ V en el cielo. Secreto: tocar la luna (sale guiñando). Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-7--lleva-la-llama-noche-de-las-velitas).

### 8 · Nuestro mapa de Cartagena
**📸 Recuerdo · tocar · M** · Pieza: Torre del Reloj

- **Cómo es:** un mapa ilustrado del Centro Histórico con las murallas, la Torre del Reloj, Getsemaní y el mar. Hay pines de corazón en los lugares de ustedes. Al tocar uno, el mapa se acerca y se abre una tarjeta con foto, recuerdo y fecha. Un coche de caballos va de pin en pin, en el orden de su historia.
- **Al final:** cuando visitó todos, la Torre del Reloj da la hora y aparece un mensaje.
- **Preparar:** de 5 a 8 lugares, cada uno con nombre, foto, una o dos líneas de recuerdo y la fecha aproximada.
- **En celular:** el mapa lo dibujamos nosotros (no Google Maps, que pide claves y más internet). Se mueve con un dedo y se acerca con dos. Las tarjetas salen desde abajo.
- **Pista:** «Mañana recorremos la ciudad 🗺️»
- **Versión AAA (26 nov):** mapa pintado (acuarela, murallas, olas y barquitos) con la Torre del Reloj de la colección. El pin se arrastra y brilla más entre más cerca; al segundo intento se acomoda solo. (7 dic: se quitó el giro de "¿A dónde vamos después?"; ahora son seis lugares, todos con foto de verdad). El coche de caballos tiende el hilo rojo, que termina en un corazón, y la Torre 3D da la hora. Secreto: tocar el mar 5 veces (delfín). Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-8--dónde-fue).

### 9 · Lluvia de perritos
**🎮 Juego · arrastrar · M** · Pieza: Yoshi

- **Cómo es:** caen perritos (canela como Yoshi, blanquitos con mancha y negros) y ella los atrapa con una canasta rosa. Los huesitos dan puntos extra; los jabones (¡baño no!) los asustan y quitan. Dura un minuto.
- **Al final:** su puntaje, su récord y un mensaje. Puede volver a jugar.
- **Preparar:** el mensaje final.
- **En celular:** la canasta sigue al dedo en cualquier parte de la pantalla, no hay que atinarle. Si ya dio permiso de movimiento, puede jugar inclinando. Va a la misma velocidad a 30, 60 o 120 cuadros por segundo.
- **Pista:** «Mañana llueven perritos 🐶»
- **Versión AAA (26 nov):** cuatro oleadas de 15 s (llovizna con paragüitas, pepinos con el primero en cámara lenta, lluvia dorada con la música al doble y el gatito naranja gigante de la colección). Combo musical y dos montañas de gatos. La canasta crece si se escapan muchos, el récord y el premio solo aparecen si te gana. Secreto: tres gatos negros seguidos (modo noche). Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-9--lluvia-de-perritos).
- **Con Yoshi (4 dic):** los gatitos pasaron a ser perritos y el gigante del final es Yoshi, el perrito de la casa, modelado en Blender como Mishy (`tools/blender/yoshi.py`): pinscher canela, orejas dobladas, collar rojo con huesitos y su hueso de juguete. Es la pieza del día 9 en la colección; al tocarlo cierra los ojitos, saca la lengua, mueve la cola y da la patita. Los ovillos son huesitos y los pepinos, jabones.

### 10 · Nuestra canción
**🎵 Música · girar · M** · Pieza: manillas yin‑yang

- **Cómo es:** un tocadiscos cuyo vinilo tiene de etiqueta el yin‑yang de las manillas. Ella arrastra el brazo para poner la aguja y le da vuelta al disco con el dedo para que arranque. Suena "nuestra canción" y van saliendo recuerdos en los momentos de la letra. Si gira el disco al revés, se rebobina con sonido de DJ.
- **Al final:** el yin‑yang se separa en las dos manillas y aparece un mensaje.
- **Preparar:** la canción, de 4 a 6 frases y el segundo en que sale cada una.
- **En celular:** si entró sin sonido, el regalo le pide activarlo con un toque. Audio en M4A o MP3.
- **Ojo con los derechos:** la página es pública. Mejor un pedazo corto (30 a 45 s) con un botón "Escúchala completa" que abra Spotify o YouTube, o una versión tuya cantada o tocada, que además es más personal.
- **Pista:** «Mañana suena algo que conoces muy bien 🎶»
- **Versión AAA (26 nov):** poner la aguja y 4 toquecitos al ritmo (calibración escondida de la latencia, se guarda), un carril y luego dos, el puente con notas largas a dos pulgares (un abrazo, con latido) y el coro con las manillas 3D de la colección. Las notas falladas las toca bajito "el otro lado" y tras 6 fallos seguidos entra la ayuda. Secreto: girar el disco al revés (rebobina). Falta decidir la canción. Detalle en [PLAN-AAA.md](PLAN-AAA.md#día-10--al-ritmo-de-nuestra-canción).

### 11 · Quiz arcade: ¿cuánto me conoces?
**🎮 Juego · tocar · M** · Pieza: maquinita arcade

- **Cómo es:** la pantalla de una maquinita arcade dice "INSERT COIN" y ella toca para meter la moneda. Son de 8 a 10 preguntas sobre ti con 3 o 4 opciones, tres vidas en corazones de 8 bits y sonidos de videojuego (el motor de sonido ya tiene `chiptune`).
- **Al final:** una tabla de récords con su nombre de primera y un premio.
- **Preparar:** las preguntas con sus respuestas (alguna con trampa graciosa) y el premio.
- **En celular:** respuestas en botones grandes abajo. Letra pixel solo en los títulos; las preguntas en letra normal para que se lean bien.
- **Pista:** «Mañana hay examen sorpresa ❓»
- **Versión AAA (26 nov):** todo pasa dentro de la maquinita: la pantalla de tubo se prende al meter la moneda de la suerte, las tarjetas se inclinan y se lanzan, hay redoble antes de cada respuesta y, si no coinciden, sale un comentario tuyo. La última, "¿Quién quiere más al otro?", daña la máquina: empate. Ella escribe sus iniciales con el joystick junto a las tuyas. Secreto: joystick en círculos (la maquinita baila). Faltan las preguntas reales con tu respuesta y tu comentario, y tus iniciales (`MIS_INICIALES`).

### 12 · Mensaje en una botella
**✨ Experiencia · inclinar · M** · Pieza: amor en una botella

- **Cómo es:** el mar Caribe al atardecer y una botella flotando a lo lejos. Ella inclina el celular para que las olas la traigan a la orilla. En la arena, jala el corcho hacia arriba (cuesta un poquito) y ¡pop!: sale un papel enrollado que se desenrolla deslizando hacia abajo.
- **Al final:** la carta (o la foto) que venía en la botella.
- **Preparar:** el mensaje o la foto.
- **En celular:** el mismo sensor y el mismo plan B del día 4 (arrastrar la botella). El mar es 2D, con olas suaves, y pesa muy poco.
- **Pista:** «Algo viene flotando por el mar 🌊»
- **Versión AAA (26 nov):** la botella de la colección flota desde el inicio; inclinar con centro calibrado. Arrecifes con corrientes y medusas que brillan, una tormenta con relámpagos suaves y después delfines. En la orilla aparecen las huellas de quien la esperaba; corcho con tensión y espuma, la carta a mano y la botella 3D. Las corrientes ayudan si se atasca. Secreto: tocar una medusa (canta una nota). Falta tu carta de verdad.

### 13 · Dentro del reloj
**🎮 Juego · tocar · L** · Pieza: relojes de pareja

- **Desde el 7 dic:** ella abre la tapa (grabada con E ♥ V), los engranajes arrancan y la cámara se mete en el reloj. Adentro están los novios de la colección: la caja del reloj es una rueda de hámster y ellos corren solitos, de la mano. La cámara se queda con ellos (siempre están abajo) y lo que gira es el reloj, con la esfera de fondo.
- **La carrera:** con un toque saltan los tornillos y engranajes del camino y alcanzan las estrellas altas; las bajitas se atrapan corriendo. Si chocan, se les cae una estrella. Son 31 estrellas en unos 40 segundos y la rueda acelera poco a poco. La primera vez la carrera se frena antes del primer engranaje hasta que ella toca.
- **¿Quién ganó? (momento firma):** se voltean hacia la cámara y sobre cada uno cuenta su marcador. Él tiene todas menos una (30): si ella juntó las 31 gana, salta con el ramo y sale «¡Felicidades!». Si no: «Jeje, vuélvelo a intentar… esta vez gané yo 😜», con botones de revancha y seguir. Al final, los relojes de verdad de la colección.
- **Secreto:** tocar 3 veces la corona del reloj cerrado hace correr las manecillas al revés.
- **Pista nueva:** «Mañana nos metemos dentro de un reloj ⌚»

Lo de abajo es la versión anterior (el relojero de los engranajes):

- **Cómo era (desde el 5 dic, reemplaza a «Ordena nuestra historia»):** un reloj de bolsillo en 3D detenido. Ella abre la tapa (grabada con E ♥ V y la fecha en que empezó todo) y los engranajes caen a una bandeja de terciopelo. Cada engranaje es un momento de su historia y solo encaja en su eje: la silueta de sus huecos está grabada en la platina. Al encajarlo sale el recuerdo con su foto y fecha, y los que ya quedan unidos al barrilete (el del corazón) se mueven como queriendo arrancar.
- **Giro:** con el último engranaje arranca el volante, suena el tic-tac, el reloj se da la vuelta y las manecillas corren desde el día que se conocieron hasta hoy, con el contador de días y los momentos pasando.
- **Al final (momento firma):** llega el otro reloj, lila; los segunderos se buscan, se alinean y laten juntos como un corazón (con vibración de latido). Después se ven los relojes de verdad de la colección. Mensaje: «Mi tiempo favorito es contigo».
- **Sin frustración:** si un engranaje no va en un eje, vuelve solito a la bandeja; al segundo intento brilla su eje, y si pasa un rato sin moverse, brilla el eje de uno que falta. El engranaje sube por encima del dedo para que se vea dónde cae.
- **Secreto:** tocar 5 veces el barrilete hace andar el reloj al revés («el día antes de conocernos»).
- **Preparar:** la fecha en que empezó todo y los 6 momentos (título, emoji, mes y año; foto si hay).
- **Pista nueva:** «Mañana arreglamos un reloj ⌚»

### 14 · Constelación E ♥ V
**✨ Experiencia · trazar · S** · Pieza: cactus E ♥ V

- **Cómo es:** el cielo de la ventana de Cartagena. Algunas estrellas brillan más; ella las une con el dedo (la siguiente late para guiarla) y se van formando la E, el corazón y la V.
- **Al final:** la constelación se enciende, pasa una estrella fugaz y aparecen la fecha especial y un mensaje. Las estrellas sueltas se pueden tocar y cada una dice algo.
- **Preparar:** la fecha, el mensaje y, si quieres, frases para las estrellas sueltas.
- **En celular:** mucha tolerancia al unir (unos 40 px). Un toque deshace la última línea.
- **Pista:** «Mañana mira al cielo ✨»

### 15 · Kirby se traga la Navidad
**🎮 Juego · mantener · L** · Pieza: Kirby tejido (es el protagonista, en 3D)

- **Cómo es:** Cartagena de noche y apagada: la Torre del Reloj, la palmera y la casa del balcón de la colección. Ella mantiene el dedo en el cielo y Kirby aspira hacia donde apunta: estrellas, bolas y bastones, corazones y regalitos. Con la panza llena suelta el dedo, y Kirby escupe una estrella que prende la siguiente luz.
- **Al final:** baja un regalo gigante; Kirby se lo traga inflándose hasta no poder más, lo escupe al cielo y estalla en fuegos con «¡Feliz Navidad, mi amor!». Tocar a Kirby lo hace saltar.
- **Sin frustración:** nada se pierde, lo que flota vuelve a pasar, y si se queda quieta un par de cosas bajan solas a la boca.
- **Pista:** «Mañana alguien tiene mucha hambre de Navidad ⭐» (antes del 15 cambio, decía «Mañana eres la heroína de un videojuego 🕹️»)

### 16 · Empieza la Novena: arma el pesebre
**🕯️ Tradición · arrastrar · M** · Pieza: pesebre

- **Cómo es:** un pesebre vacío con su estrella. Abajo están las figuras: María, José, la mula, el buey, pastores y ovejitas (el Niño Dios llega el 24). Ella arrastra cada figura a su sombra; cada una enciende una lucecita y dice una frase.
- **Al final:** suena un villancico tradicional en caja de música (por ejemplo "Tutaina" o "Los peces en el río") y arranca la Novena.
- **Extra opcional:** un aguinaldo por día, del 16 al 24, para jugar en persona (pajita en boca, sí y no, tres pies…).
- **Preparar:** de 6 a 8 frases, una por figura.
- **En celular:** arrastrar y soltar con imán, figuras grandes, todo cabe en vertical.
- **Pista:** «Mañana empieza la Novena 🌟»

### 17 · Deshoja la flor
**🎁 Sorpresa · tocar · S** · Pieza: oso flor

- **Cómo es:** una flor gigante con la carita del oso en el centro: "¿me quiere o no me quiere?". Ella toca los pétalos y cada uno se suelta girando con una frase: "me quiere…", "…mucho", "…más que ayer"… La flor tiene trampa: el último pétalo siempre dice "¡ME QUIERE!".
- **Al final:** el oso sonríe, llueven pétalos y la flor vuelve a crecer.
- **Preparar:** de 10 a 14 frases cortas. Pueden ser razones por las que la quieres.
- **En celular:** se puede tocar cualquier pétalo, en cualquier orden.
- **Pista nueva:** «Mañana una flor tiene algo que decirte 🌸»

### 18 · Decora la casita
**🎨 Crear · dibujar · M** · Pieza: casita de dulce

- **Cómo es:** una casita de jengibre sin decorar. Ella escoge el glaseado (blanco o rosado) y dibuja con el dedo en el techo y las ventanas; después pone gomitas y dulces tocando donde quiera. Hay botón de deshacer.
- **Al final:** la casita se ilumina, cae nieve y ella puede guardar la foto de su casita.
- **Preparar:** nada (o un mensaje).
- **En celular:** el trazo sale suave aunque el dedo vaya rápido, porque se rellenan los puntos entre movimientos. Se guarda con el menú de compartir.
- **Pista nueva:** «Mañana toca decorar con buen pulso 🍬»

### 19 · Sopa de letras de menta
**🎮 Juego · deslizar · M** · Pieza: arbolito de menta

- **Cómo es:** una sopa de letras decorada como dulces de menta. Ella desliza el dedo sobre las letras para encontrar palabras que solo ustedes entienden. Cada palabra encontrada se vuelve un bastón de caramelo y se cuelga en el arbolito.
- **Al final:** el arbolito lleno se enciende.
- **Preparar:** de 8 a 10 palabras de máximo 8 letras (apodos, lugares, chistes) y, si quieres, lo que significa cada una.
- **En celular:** cuadrícula de 8 × 10 con letras de 36 px o más. La selección se endereza sola: horizontal, vertical o diagonal.
- **Pista:** «Mañana hay palabras escondidas 🔤»

### 20 · Fotomatón gatuno
**🎨 Crear · cámara · L** · Pieza: Nintendo Switch Lite rosada (el gatito negro sigue de anfitrión dentro del juego)

- **Cómo es:** se abre la cámara frontal y ella se pone stickers: orejitas de gato, bigotes, gorro navideño y un marco rosa que dice "Nuestro Adviento · 20 dic". Los mueve con un dedo y los agranda o gira con dos. Luego hay una cuenta regresiva 3, 2, 1 con el gatito negro en la esquina, y ¡foto!
- **Al final:** la foto, para guardarla o mandártela.
- **Preparar:** nada (opcional: el texto del marco).
- **En celular:** sin reconocimiento de la cara, que pesa unos 15 MB y va lento en celulares viejos: ella misma acomoda los stickers. Si no da permiso de cámara, puede escoger una foto de la galería. Se guarda con el menú de compartir.
- **Pista:** «Mañana te sale cola y orejas 🐾»

### 21 · Abrázalo: carta de voz
**💌 Mensaje · mantener · S** · Pieza: Grogu de peluche

- **Cómo es:** el peluche aparece con frío y sueño. "Abrázalo": ella pone el pulgar encima y lo mantiene. Mientras lo abraza, el peluche se pone feliz y suena tu voz. Si suelta, la voz se pausa y el peluche hace pucheros; al volver a abrazarlo, sigue.
- **Al final:** el peluche se queda dormido y aparece el texto de la carta para releerla.
- **Preparar:** grabar de 1 a 2 minutos en un lugar callado, y el texto.
- **En celular:** si entró sin sonido, el regalo le pide activarlo con un toque. Audio en M4A o MP3 (más o menos 1 MB). La pantalla no se apaga mientras suena, y mantener el dedo no abre el menú del iPhone. También se puede tocar una sola vez, para quien no quiera mantener.
- **Pista nueva:** «Mañana alguien necesita un abrazo (y tiene algo que decirte) 🧸»

### 22 · Caja de música
**🎵 Música · girar · M** · Pieza: manillas de corazón

- **Cómo es:** una caja de música con dos muñequitos que llevan las manillas de corazón. Ella gira la manivela con el dedo: mientras gira, suena la melodía y la pareja baila. Si gira más rápido, la música va más rápido.
- **Al final:** los corazones de las manillas se juntan, brillan y aparece un mensaje.
- **Preparar:** la melodía: un villancico tradicional o una propia. Si es una canción con derechos, mejor dejarla para el día 10.
- **En celular:** sirve girar en círculos en cualquier parte de la pantalla. La melodía la toca el motor de sonido, sin descargar audio.
- **Pista:** «Mañana hay que darle cuerda a algo 🎠»
- **Versión con los novios (1 dic):** la caja de música es 3D (lacada, con molduras doradas, la tapa abierta con su espejo y, en la vitrina del frente, el cilindro con púas que pellizca el peine). En la base giratoria espera el novio junto a una cúpula vacía; con la primera vuelta de la manivela la cúpula sube y llega la novia. Bailan: lento cabecean dormidos, rápido se marean, y al ritmo justo él da pataditas y ella alza el ramo. Al final se juntan al frente, se toman de la mano y sus corazones se unen. La novia queda en la colección junto a él. Si no hay 3D, bailan dos figuritas planas.
- **Manivela más fácil (22 dic):** la de la caja quedaba de perfil y pegada al borde, así que girarla era incómodo. Ahora hay una manivela grande de frente, abajo y al centro, con la perilla pegada al dedo (la de la caja se mueve con ella). También sirven los círculos en cualquier parte y los toquecitos, y al soltarla sigue con el impulso. El medidor de arriba se cambió por un aro alrededor: se llena con la cuerda y se pone verde al ritmo justo, que ahora es más amplio. Si se queda quieta, un dedito muestra el gesto.

### 23 · La garrita
**🎁 Sorpresa · apuntar y jalar · M** · Pieza: regalitos

- **Cómo es:** una máquina de garra de feria llena de cosas de su colección (Kirby, Grogu y su muñequito rojo) y, adelante, los tres regalitos de la pieza: dorado, carmesí y plateado. Ella mueve la garra con el dedo y aprieta ¡YA! La garra baja justo donde se ve: si queda centrada atrapa el regalito y lo suelta por el hueco; si queda de lado, se le resbala; si la mueve rápido, se mece; y si agarra un peluche, este protesta y se vuelve a caer.
- **Desenvolver:** cada regalito sale por la puertica de premios. Ella jala el moño hacia arriba (la cinta tiene tensión) hasta que la tapa sale volando, y de adentro sube un vale como tiquete de feria, que queda guardado en el tablero.
- **Al final:** con los tres, la máquina da un premio extra: una cajita con la llavecita que brilla (la pista para mañana). Los vales se cobran en la vida real: un regalo sorpresa el 24, un helado de Yogu y un matrimonio en 2027.
- **Preparar:** ✅ los 3 vales. Falta la frase de la llavecita.
- **En celular:** la garra sigue el dedo en cualquier parte del vidrio. Con cada fallo perdona más, aparece una mira y al final se va sola hacia el regalito; si no jala el moño, la tapa se abre sola.
- **Secreto:** tocar 3 veces el letrero prende el modo feria.
- **Pista (la vio el 22):** «Mañana hay que tener buen ojo… y desenvolver 🎀»
- **Cambio (23 dic):** reemplaza al juego de las tres cajas que se revolvían (no tenía gracia, porque cada caja era distinta y nunca se perdía de vista el corazón, y los regalos se veían mal al moverse rápido).

### 24 · Nochebuena: sigue el hilo rojo
**💌 Mensaje · trazar · L** · Pieza: tu muñequito morado (tú)

- **Cómo es:** vuelve el hilo rojo del día 1 y se pierde serpenteando por la pantalla. Ella lo sigue con el dedo, y el hilo pasa por recuerdos de los 23 días (la bola, el gatito, las velitas, la botella, los relojes…) que se encienden a su paso. Al final del hilo estás tú, tu muñeco morado, y el hilo se amarra.
- **Al final:** la carta final (o un video), fuegos artificiales que escriben su nombre sobre Cartagena y la pista para encontrar el regalo de verdad. Después sigue el gran final de la colección, que ya está hecho. Idea extra: que esa noche llegue el Niño Dios al pesebre.
- **Preparar:** la carta final o el video, la pista del regalo físico y el nombre para los fuegos artificiales.
- **En celular:** el trazo perdona si el dedo se sale un poco del hilo. Si hay video: MP4 con `playsinline` (si no, el iPhone lo abre en su propio reproductor) y de máximo unos 20 MB; si pesa más, mejor un enlace.
- **Pista:** «Mañana es el regalo más grande de todos 🎄»
- **Revisión (23 dic):** al final del hilo ya no hay muñecos dibujados con figuras: la espera su muñequito morado de verdad (la foto del modelo 3D, parado y con la mano estirada hacia ella) y el rojo llega caminando a darle la mano; ahí se amarra el hilo. Después se sueltan, se voltean, dan unos pasitos y se abrazan de verdad (animado con los huesos de los muñecos en 3D: él por los hombros, ella por la cintura, cachete con cachete) y se quedan meciéndose; tocando a los dos mientras se abrazan, se dan un besito. El momento de los dos en 3D tiene su propio fondo y el morado resalta en un círculo más oscuro. Los fuegos artificiales ahora son sobre Cartagena de noche: la ciudad amurallada con sus casitas de balcón, San Pedro Claver, la Torre del Reloj y la catedral, palmeras, Bocagrande al fondo con sus ventanas y el reflejo en la bahía; hay estallidos redondos, anillos, sauces dorados y un corazón, y el mensaje se escribe con chispas. La carta sale sobre los fuegos (que siguen suaves detrás), con la fecha arriba y la firma «Te Amo, tu Amorcito», y la tarjeta final dice «Ahora sí: ve a buscar tu regalo 🎁».

## Cómo se arma cada regalo

Todos comparten una base, para que cada uno sea rápido de hacer y se comporte igual:

```
src/gifts/
  kit.js          lo común: arrastrar con imán, pedir permiso de movimiento, vibrar,
                  guardar o compartir una imagen, pantalla encendida, chispas, sonidos
  d01.js … d24.js un archivo por regalo: export default async function (capa, kit) { … }
  assets/d03/     fotos y audio de cada día
```

- **Se descarga solo al abrirse.** El regalo de hoy se puede bajar en segundo plano después de que carga la página, para que abra al instante.
- **Va en una capa 2D encima del cuarto** (HTML, CSS y Canvas, animado con GSAP como el resto). Así carga rápido, el texto se ve nítido y no compite con el 3D.
- **El cuarto se pausa mientras el regalo está abierto.** Ahorra batería y memoria, que en iPhone es justa.
- **Al terminar** aparece la tarjeta que ya existe ("Guardar en la caja" con la pista de mañana).
- **Para probar un día** se usa `?fecha=2026-12-NN`, que ya existe.

## Celular: lo que investigué

Revisé el estado actual de cada cosa que necesitan los regalos en iPhone (Safari, iOS 26 y 27) y Android (Chrome). Las notas de Safari 27 (iOS 27, septiembre de 2026) no cambian nada de esta tabla.

| Qué | iPhone (Safari) | Android (Chrome) | Qué hacemos |
|---|---|---|---|
| Tocar, arrastrar, varios dedos | ✅ | ✅ | Es la base de todos los regalos. |
| Sonido | ✅ después del primer toque | ✅ | Ya resuelto: se activa al entrar y suena aunque el iPhone esté en silencio. |
| Inclinar y agitar (sensores) | ✅ pero pide permiso con un toque, y solo funciona en la página principal (no dentro de un iframe) | ✅ sin permiso | Botón "Activar movimiento" y plan B con el dedo. |
| Vibración | ❌ Safari no la tiene. Hay un truco no oficial (un interruptor oculto) que da un toquecito háptico | ✅ | Solo de adorno: ningún regalo depende de vibrar. |
| Cámara | ✅ (necesita HTTPS; GitHub Pages lo tiene) | ✅ | Día 20. Plan B: escoger una foto de la galería. |
| Reconocer la cara | ⚠️ se puede, pero son unos 15 MB y va pesado | ⚠️ igual | No usarlo: stickers que ella acomoda. |
| Micrófono | ⚠️ mientras está abierto, el sonido de la página pasa al auricular y se oye bajito; hay fallas reportadas en iOS 26 y 27 | ✅ | No usarlo: nada de "soplar". |
| Reconocimiento de voz | ⚠️ poco confiable | ✅ | No usarlo. |
| Guardar una foto | ✅ con el menú de compartir ("Guardar imagen") | ✅ | Botón "Guardar". Plan B: mantener presionada la imagen. |
| Pantalla completa | ❌ en iPhone (solo videos); ✅ en iPad | ✅ | No depender de eso. |
| Bloquear en vertical | ❌ | ⚠️ solo en pantalla completa | Diseñar en vertical, y que al girar el celular se acomode sin romperse. |
| Pantalla siempre encendida | ✅ (en Safari desde iOS 16.4; como app de inicio, desde 18.4) | ✅ | Días 15 y 21. |
| Guardado del progreso | ⚠️ si pasa una semana sin entrar, Safari puede borrar qué regalos abrió (como app de inicio cuenta aparte) | ✅ | Entrando a diario no pasa. Si se borra, los regalos siguen ahí y basta con abrirlos otra vez; si quieres, hacemos que los días pasados cuenten como abiertos. |
| 3D (WebGL) | ✅ pero con límite de memoria y de lienzos 3D | ✅ | Un solo lienzo 3D (el del cuarto). Los regalos van en 2D. |
| Modo ahorro de batería | ⚠️ las animaciones bajan a 30 cuadros por segundo | ⚠️ en algunos equipos | Todo se mueve según el tiempo, no según los cuadros. |

**Decisiones:**

1. **Vertical y con el pulgar.** Lo importante va en la mitad de abajo, con botones de al menos 44 px. Nada pegado al borde izquierdo, porque desde ahí Safari hace "atrás".
2. **Regalos en 2D** con HTML, CSS y Canvas, más GSAP, que ya está en el proyecto. Sin librerías de juegos: cada mecánica es sencilla.
3. **Permisos solo después de un toque**, con una pantallita que explica para qué son. Siempre hay plan B.
4. **Sin micrófono, sin voz, sin reconocimiento de cara.** Son lo que más falla en iPhone.
5. **Vibración solo de adorno:** `navigator.vibrate` en Android y el truco del interruptor en iPhone (si no funciona, no pasa nada).
6. **Fotos con el menú de compartir** (`navigator.share` con el archivo). En computador, se descargan.
7. **Evitar el teclado.** Si un regalo pide escribir, la letra va de 16 px o más; si no, el iPhone hace zoom.
8. **Animaciones por tiempo**, para que se vean igual en pantallas de 60, 90 o 120 Hz y en modo ahorro (30).
9. **Liviano.** Cada regalo baja solo cuando se abre, las fotos van en WebP de unos 1080 px y el audio en M4A o MP3.
10. **Que lo abra en Safari o Chrome**, no dentro de Instagram o WhatsApp, o desde la pantalla de inicio: desde iOS 26 cualquier página agregada ahí se abre como app, sin barras. La cámara hay que probarla también así, porque hay reportes de fallas en iOS 26.

**En el CSS de cada regalo:**

- `touch-action: none` en las zonas de juego (para que el dedo no mueva la página) y `manipulation` en los botones (sin zoom al tocar dos veces).
- `overscroll-behavior: none`, para que no se recargue al jalar hacia abajo.
- `user-select: none` y `-webkit-touch-callout: none`, para que mantener el dedo no seleccione texto ni abra menús.
- `100dvh` y `env(safe-area-inset-*)`, para respetar la muesca y la barra de abajo.
- `prefers-reduced-motion`: menos movimiento si ella lo tiene activado.

**Cómo probar cada regalo:** con `?fecha=2026-12-NN` en un iPhone real (en Safari y como app de inicio), en un Android real (Chrome) y en computador. Hay que probarlo también con el ahorro de batería activado, con los permisos negados (que funcione el plan B) y sin sonido.

## Contenido que falta

Los 24 juegos funcionan con textos y fotos de prueba. Cada archivo tiene su contenido al principio, debajo de un comentario `PROVISIONAL`: se cambia ahí sin tocar el resto. (Actualizado el 23 de noviembre.)

| Día | Archivo | Qué hay que poner |
|---|---|---|
| 1 | `src/gifts/d01.js` | `CARTA`: la carta de bienvenida |
| 2 | `src/gifts/d02.js` | `VALE` (el premio), `PIE` (la letra pequeña) y `SELLO` (lo que dice el sello) |
| 3 | `src/gifts/d03.js` | ✅ foto lista (crochet con el helado). Falta `RECORD`: tu tiempo en segundos (si te gana, le debes un helado; está en el mensaje final) |
| 4 | `src/gifts/d04.js` | `MENSAJE`: lo que dice la matera al final |
| 5 | `src/gifts/d05.js` | `PAREJAS`: 6 recuerdos (foto 📷 y frase) y `FINAL` |
| 6 | `src/gifts/d06.js` | `FOTO` 📷 y `PIE`: la foto de la Polaroid y lo que dice abajo |
| 7 | `src/gifts/d07.js` | `DESEOS`: 10 deseos o agradecimientos, uno por vela |
| 8 | `src/gifts/d08.js` | ✅ seis lugares con foto. Faltan el recuerdo y la fecha de los cuatro del medio (`LUGARES`) |
| 9 | `src/gifts/d09.js` | `RECORD` (ponlo alcanzable) y `PREMIO` si te gana |
| 10 | `src/gifts/d10.js` | `TEXTO_CANCION`, `LETREROS` (frases de la canción) y `FRASE_FINAL`. La melodía de prueba es Jingle Bells 🎵 |
| 11 | `src/gifts/d11.js` | `PREGUNTAS`: 8 preguntas, cada una con tu respuesta (`'tu'` o `'yo'`) |
| 12 | `src/gifts/d12.js` | `CARTA`: la carta de la botella (unas 60 palabras) |
| 13 | `src/gifts/d13.js` | ✅ nada obligatorio. Si quieres, los textos del resultado (ver TEXTOS-PENDIENTES.md) |
| 14 | `src/gifts/d14.js` | `FRASES` de las estrellas sueltas, `FECHA` especial y `MENSAJE` |
| 15 | `src/gifts/d15.js` | `RECORD` y `PREMIO` |
| 16 | `src/gifts/d16.js` | `FRASES`: una por figura del pesebre |
| 17 | `src/gifts/d17.js` | `FRASES`: 12 pétalos; el último es la trampa ("¡ME QUIERE!") |
| 18 | `src/gifts/d18.js` | `MENSAJE`, `TITULO`, `MENSAJE_FIN` y `PIE` |
| 19 | `src/gifts/d19.js` | `PALABRAS`: 3 palabras (de 5 a 7 letras) y qué significa cada una |
| 20 | `src/gifts/d20.js` | `TITULO` y `PIE` del marco |
| 21 | `src/gifts/d21.js` | `CARTA`: lo que dice tu voz (unas 75 palabras) y tu voz grabada 🎙️ |
| 22 | `src/gifts/d22.js` | `MENSAJE` final |
| 23 | `src/gifts/d23.js` | ✅ `VALES` listos. Falta `PISTA_LLAVE`: lo que dice la llavecita |
| 24 | `src/gifts/d24.js` | ✅ `CARTA` lista. Falta confirmar `TEXTO_FUEGOS` (lo que escriben los fuegos artificiales; hoy «TE AMO») |
| 24 | `src/gifts/catalog.js` | `SECRETO`: la frase con el escondite del regalo de verdad. Las letras se reparten solas entre los días 1 y 23 |
| — | `src/config.js` | `devKey`: cámbiala por una clave tuya antes de publicar |

📷 🎵 🎙️ **Fotos, canción y voz:** hoy los juegos dibujan fotos de prueba y la voz del 21 está simulada. Cuando tengas los archivos (fotos en JPG de unos 1080 px, audio en M4A o MP3), hay que conectarlos en el código de esos días (3, 5, 6, 8, 10, 13 y 21).

**En la vida real:** los vales para cobrar (2, 23 y, si te gana el récord, 3, 9 y 15), el regalo físico escondido (24) y, si los hacemos, los aguinaldos de la Novena (16 a 24).

## Calendario de trabajo

Hoy es 12 de noviembre y el primer regalo se abre el martes 1 de diciembre. Se puede publicar por tandas: cada regalo solo tiene que estar listo antes de su día.

| Cuándo | Qué |
|---|---|
| 12 – 18 nov | Base común (capa, kit, permisos, compartir) y días 1, 2 y 3 |
| 19 – 25 nov | Días 4, 5, 6 y 7 |
| 26 – 30 nov | Días 8 a 11, prueba completa en iPhone y Android, y publicar |
| 1 – 10 dic | Días 12 a 18 (el 15, que es grande, listo el 12) |
| 11 – 20 dic | Días 19 a 24 (el 24 listo el 20, para probarlo con calma) |

El contenido (fotos y textos) de cada tanda lo necesito unos 3 días antes de empezarla.

## Banco de ideas de repuesto

Para cambiar cualquier día. Antes de meter uno, revisar que no repita el tipo ni el gesto de los días vecinos.

| Idea | Tipo | Gesto | Cómo es |
|---|---|---|---|
| Galleta de la fortuna | 🎁 Sorpresa | tocar | Se rompe a toques y adentro hay una frase de ustedes |
| Burbujas | 🎮 Juego | tocar | Revienta burbujas y cada una es una razón por la que la quieres |
| Natilla y buñuelos | 🎮 Juego | girar y tocar | Revolver la natilla en círculos sin que se pegue y sacar los buñuelos en su punto |
| Alumbrado navideño | 🎮 Juego | trazar | Conectar las luces del mismo color sin cruzar cables, y se prende la calle |
| Ruleta de planes | 🎁 Sorpresa | girar | Gira la ruleta y sale un plan para cobrar contigo |
| Globo de nieve | 📸 Recuerdo | agitar | Agita y cae nieve sobre una foto de ustedes |
| Raspao cartagenero | 🎨 Crear | tocar | Arma su raspao con sabores y colores, y cada sabor trae un recuerdo |
| Paseo en coche de caballos | 📸 Recuerdo | deslizar | Recorre la ciudad amurallada deslizando y se detiene en sus lugares |
| Cápsula del tiempo 2027 | 💌 Mensaje | escribir | Escribe un deseo que queda sellado hasta el 1 de enero (usa teclado) |
| Adivina el villancico | 🎵 Música | tocar | La caja de música toca un villancico tradicional y ella adivina cuál es |
| Tarjeta para colorear | 🎨 Crear | tocar | Una ilustración de ustedes que se pinta tocando cada zona |
| Aguinaldos de la Novena | 🕯️ Tradición | — | Un reto diario del 16 al 24 para jugar en persona |

## Para decidir juntos

1. ¿Te gusta la lista, o cambiamos alguno por el banco de ideas?
2. ¿Cuándo tienes las fotos y los textos? Los de los días 1 a 7 son los primeros.
3. Privacidad: la página es pública, así que cualquiera que tenga el enlace y sepa buscar puede ver las fotos y los textos. ¿Los ciframos con una pregunta que solo ella sabe (PLAN.md, sección 9)?
4. "Nuestra canción": ¿un pedazo con enlace, o una versión tuya?
5. ¿Qué vales van a haber en la vida real (días 2, 11 y 23)?
6. ¿Cómo será la búsqueda del regalo físico del 24?
7. El quiz del 11: ¿es sobre ti o sobre los dos?
8. ¿Hacemos los aguinaldos de la Novena?

## Fuentes

- Vibración en Safari (no implementada): [informe del W3C](https://w3c.github.io/vibration/reports/implementation.html) · el truco del interruptor: [WebHaptics](https://azukiazusa.dev/blog/ios-safari-web-haptics.md)
- Permiso de sensores: [MDN, `DeviceMotionEvent.requestPermission`](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) · falla dentro de iframes en iOS 26: [WebKit 301294](https://bugs.webkit.org/show_bug.cgi?id=301294)
- Pantalla completa en iPhone: [caniuse](https://caniuse.com/mdn-api_element_requestfullscreen) · bloqueo de orientación: [caniuse](https://caniuse.com/wf-screen-orientation-lock)
- Borrado a los 7 días en Safari: [Search Engine Land](https://searchengineland.com/what-safaris-7-day-cap-on-script-writeable-storage-means-for-pwa-developers-332519)
- En iOS 26 todo lo de la pantalla de inicio abre como app: [MacRumors](https://www.macrumors.com/2025/06/18/safari-changes-on-ios-26/) · fallas de cámara ahí: [foros de Apple](https://developer.apple.com/forums/thread/801146)
- Pantalla encendida en apps de inicio desde 18.4: [notas de Safari 18.4](https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes)
- 30 cuadros por segundo en modo ahorro: [WebKit 215745](https://bugs.webkit.org/show_bug.cgi?id=215745)
- Memoria y lienzos 3D en iPhone: [foros de Apple](https://developer.apple.com/forums/thread/741327)
- Micrófono y sonido por el auricular: [WebKit 326286](https://bugs.webkit.org/show_bug.cgi?id=326286) · fallas en iOS 26: [foros de Apple](https://developer.apple.com/forums/thread/802555)
- Peso del reconocimiento de cara: [foro de Three.js](https://discourse.threejs.org/t/best-production-ready-face-tracking-solution-for-three-js-webar-on-ios-android-browsers/94064)
- Compartir archivos: [web.dev, Web Share](https://web.dev/articles/web-share)
- Reconocimiento de voz en iPhone: [foros de Apple](https://developer.apple.com/forums/thread/699881)
- Safari 27: [notas de la versión](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes)
