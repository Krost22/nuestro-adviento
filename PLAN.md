# 🎁 Calendario de Adviento — Plan del proyecto

> Un calendario de adviento 3D con forma de caja de regalo rosa que se abre con una animación muy bonita. Está sobre una mesa decorada, en un cuarto acogedor con una ventana que da a Cartagena. Tiene 24 compartimentos de distintos tamaños, cada uno con un regalo interactivo sobre nuestra relación, y cada uno se desbloquea en su día.

Fecha del plan: **3 nov 2026** · Debe estar publicado: **30 nov 2026** (hay unas 4 semanas)

---

## 1. Decisión: ¿3D o 2D?

**3D con Three.js, y los regalos como capas mixtas (3D + HTML/Canvas 2D).**

| Criterio | 3D (Three.js) | 2D (CSS/Canvas) |
|---|---|---|
| "Abrir la caja" con profundidad, tapa, moño, compartimentos | ✅ Se ve espectacular | ⚠️ Se ve plano |
| Mirar alrededor (mesa, cuarto, ventana) | ✅ Natural con cámara orbital | ❌ Casi imposible |
| Decoraciones animadas (pareja patinando, gato) | ✅ | ⚠️ Solo sprites |
| Rendimiento en celular | ⚠️ Hay que cuidarlo | ✅ |
| Regalos tipo minijuego, carta, rompecabezas | ⚠️ Más trabajo en 3D | ✅ Más rápido en HTML/Canvas |

**Conclusión:** la escena (cuarto, mesa, caja, decoraciones) va en 3D. Cada regalo se abre como una **"experiencia"**: algunos son 3D dentro de la escena (tocadiscos, globo de nieve, velitas) y otros son una capa HTML/Canvas encima con transición suave (rompecabezas, rasca y gana, quiz, minijuegos). Así cada regalo usa lo que mejor le queda y el proyecto se puede terminar a tiempo.

### Tecnologías
- **Vite**: empaquetador; genera archivos estáticos para GitHub Pages.
- **Three.js**: escena 3D.
- **GSAP**: animaciones con curvas suaves (tapa, moño, cámara, cajones). Es mucho más fácil coreografiar con línea de tiempo que a mano.
- **Three.js postprocessing**: brillo suave (bloom) en luces y velitas, viñeta.
- **Howler.js**: sonidos y música (en iPhone el audio solo arranca después de un toque).
- **Modelos**: piezas sencillas hechas con código (la caja, cajones, mesa) + modelos low-poly gratuitos CC0 (Kenney, Quaternius, Poly Pizza) o hechos en Blender para lo especial (gatos, pareja). Se exportan a `.glb` comprimido (meshopt/Draco + texturas KTX2).
- **GitHub Actions**: publicación automática en GitHub Pages en cada `push`.

---

## 2. ¿Cuántos días?

- El estándar es **24 días (1 al 24 de diciembre)**; algunos llegan al 25.
- En Colombia hay dos fechas clave que vale la pena aprovechar:
  - **7 de diciembre, Noche de las Velitas** → regalo especial de velitas.
  - **16 al 24 de diciembre, Novena de Aguinaldos** → cada día de novena agrega una figura al **pesebre** de la mesa.
  - **24 de diciembre, Nochebuena** (la noche grande en Colombia) → el compartimento más grande, el regalo final.
- **Propuesta:** 24 compartimentos + una **sorpresa extra el 25** (por ejemplo, una carta "y ahora qué sigue").

---

## 3. La caja (pieza central)

### Diseño
Una caja de regalo grande y rosa, con moño de satín, sobre la mesa. Por dentro es como un **bento**: 24 cajoncitos y puertitas de **distintos tamaños** (1×1, 2×1, 1×2, 2×2 y uno grande de 3×2 para el 24). Los números no van en orden, para que ella tenga que buscar.

```
┌────┬────┬─────────┬────┐
│ 7  │ 13 │   24    │ 2  │
├────┼────┤ (grande)├────┤
│ 18 │ 1  │         │ 11 │
├────┴────┼────┬────┼────┤
│   16    │ 5  │ 20 │ 9  │
├────┬────┼────┴────┼────┤
│ 3  │ 22 │   12    │ 15 │
└────┴────┴─────────┴────┘   (ejemplo, se ajusta a 24)
```

Tipos de compartimento (para variar la animación):
- **Cajoncito** que se desliza hacia afuera.
- **Puertita** con bisagra que gira.
- **Cajita con tapa** que salta.
- **Sobre** con sello de cera rosa que se rompe.

### Animación de abrir la caja (coreografía con GSAP, unos 4 segundos)
1. La cámara se acerca despacio; brillitos alrededor del moño.
2. El moño **se desata**: las cintas se deslizan y caen hacia los lados (huesos animados o curvas).
3. La tapa **salta** un poquito, flota, gira y se aparta a un lado de la mesa.
4. Las 4 paredes **se abren como pétalos de flor** hacia afuera, con rebote suave.
5. Los compartimentos **suben** desde adentro con escalonado (uno tras otro), y se encienden lucecitas de los ya abiertos.
6. Sale confeti/pétalos rosados y suena un "ding" de caja de música.

**Cerrar** = la misma línea de tiempo al revés (`timeline.reverse()`), más rápida.

### Estados de cada compartimento
| Estado | Cómo se ve |
|---|---|
| 🔒 Bloqueado (futuro) | Candadito dorado, cinta cruzada. Al tocarlo tiembla y suena "clic-clic". Muestra cuántos días faltan. |
| ✨ Disponible hoy | Brilla y respira (pulso), partículas, el gato lo señala. |
| 🎁 Abierto | Puerta entreabierta, adentro queda un recuerdo pequeño (el regalo "en miniatura"). Se puede volver a abrir. |
| ⏰ Atrasado (día pasado sin abrir) | Disponible también, para que no se pierda nada si un día no entra. |

---

## 4. Restricción por día

- La fecha se calcula en **hora de Colombia (America/Bogota, UTC-5)**, sin importar dónde esté ella.
- Día N disponible si `hoy >= N de diciembre de 2026`. Antes del 1 de diciembre: pantalla de **cuenta regresiva** con la caja cerrada y el gato dormido encima.
- Los días pasados que no se abrieron se pueden abrir después (no se pierden).
- Lo que se abrió se guarda en el navegador (`localStorage`).
- **Anti-trampa ligera:** se toma la hora del servidor (cabecera `Date` de la respuesta de GitHub Pages) en vez del reloj del celular, para que cambiar la fecha del teléfono no funcione.
- **Modo de prueba** para ti: `?dev=CLAVE&fecha=2026-12-15` simula cualquier día.

> **Limitación:** GitHub Pages es estático, todo el código llega al navegador. Alguien que sepa programar podría ver los regalos futuros. Para ella no es un problema, pero ver la sección 9 (privacidad), donde se cifra el contenido.

---

## 5. Pistas del próximo regalo

Varias capas, para que haya intriga:
1. **Etiqueta colgante** en cada compartimento bloqueado con una pista corta o un acertijo ("Mañana vas a necesitar soplar 🕯️").
2. **El gatito mensajero**: un gato en la mesa que, al tocarlo, maúlla y dice la pista de mañana en un globo de texto (con estilo de diálogo de videojuego, el guiño a ti).
3. **Silueta**: al acercar la cámara al compartimento de mañana se ve una sombra borrosa de lo que hay adentro.
4. **Sonido**: al agitarlo suena distinto (campanita, papel, cascabel, música).
5. **Tamaño**: el tamaño del compartimento ya da una pista de qué tan grande es el regalo.
6. **Pista al cerrar el regalo de hoy**: una tarjetita "Mañana…".

---

## 6. La escena alrededor (para mirar y explorar)

### Cámara
- **Vista general**: cámara orbital con límites (no se puede atravesar la mesa ni salir del cuarto); en celular se arrastra con un dedo y se hace zoom con dos.
- **Tocar algo** (la caja, el gato, la ventana, una decoración) → la cámara viaja hacia allá con animación y muestra su interacción.
- **Botón "volver"** siempre visible.
- **Modo reposo**: si nadie toca por 30 s, la cámara gira despacio como una postal.

### El cuarto
- Noche, luces cálidas, guirnaldas de bombillitos rosados y dorados.
- **Ventana a Cartagena**: murallas, Torre del Reloj, balcones con buganvilla, el mar, luces de la ciudad, de vez en cuando pasa un coche de caballos. (Plano pintado con algo de profundidad y parallax).
- **Árbol de Navidad rosa** en la esquina: **cada regalo abierto agrega un adorno** al árbol. El 24 se pone la estrella. El cuarto va cambiando con el calendario.

### Decoraciones animadas en la mesa (todas sobre ustedes)
| Decoración | Animación |
|---|---|
| ❄️ **Globo de nieve** con una pareja patinando en hielo | Al tocarlo se agita y cae nieve; la pareja da vueltas |
| 🏰 **Murallas de Cartagena en miniatura** con una pareja sentada | Ven el atardecer; el cielo de la miniatura cambia de color; vuela una gaviota |
| 🐱 **Gatos** (los de ella, si tiene) | Duermen, mueven la cola, juegan con una bola de lana que rueda |
| 🎶 **Caja de música** | Pareja bailando que gira |
| 🕹️ **Mini máquina arcade** (tu guiño gamer) | La pantalla muestra un juego pixel; al tocarla salen corazones de 8 bits |
| 🚂 **Trencito** | Da vueltas a la caja |
| 🕯️ **Velitas** | Se encienden el 7 de diciembre y quedan prendidas |
| 🌟 **Pesebre** | Se arma del 16 al 24 (una figura por día de novena) |
| 📷 **Marco de fotos** | Pasa fotos de ustedes |

---

## 7. Los regalos (24 + 1)

> La lista vigente está en [REGALOS.md](REGALOS.md). Esta tabla quedó como la primera idea.

Cada regalo es un módulo con: `abrir()`, `cerrar()`, y su propio contenido. Se cargan solo cuando se abren, para que la página inicie rápido.

| Día | Tamaño | Regalo | Interacción |
|---|---|---|---|
| 1 | M | **Carta de bienvenida** | Sobre con sello de cera; se rompe, la carta se despliega y se escribe sola. Explica cómo funciona el calendario. |
| 2 | S | **Rasca y gana** | Raspa con el dedo y aparece un vale ("Vale por una cena donde tú quieras"). |
| 3 | M | **Rompecabezas** de una foto de ustedes | Piezas arrastrables; al completarlo se anima la foto. |
| 4 | S | **Galleta de la fortuna** | Se rompe tocándola; adentro hay una frase de ustedes. |
| 5 | M | **Memoria** (parejas de cartas) | Cartas con fotos y chistes internos. |
| 6 | S | **Polaroid** | Agita el celular y la foto se "revela" poco a poco. |
| **7** | **L** | **Noche de las Velitas** 🕯️ | Enciende velitas tocándolas (o soplando al micrófono para apagar y pedir un deseo). Se quedan prendidas en la mesa. |
| 8 | M | **Mapa de Cartagena** con pines | Cada pin es un lugar de ustedes (primera cita, etc.) con foto y recuerdo. |
| 9 | S | **Atrapa gatitos** | Minijuego corto: atrapar gatitos que caen en una canasta rosa. |
| 10 | M | **Tocadiscos 3D** | Pone "nuestra canción" con un vinilo girando y la letra/recuerdos. |
| 11 | S | **Quiz "¿Cuánto me conoces?"** | Preguntas divertidas, premio al final. |
| 12 | M | **Mensaje en una botella** | Una botella llega flotando por el mar del Caribe; se destapa. |
| 13 | S | **Burbujas** | Revientas burbujas y cada una dice una razón por la que la quieres. |
| 14 | M | **Constelación** | Une estrellas y forma algo de ustedes (iniciales, fecha). |
| 15 | L | **Aventura pixel art** | Juego corto estilo retro (original) donde ella es la protagonista y te busca. Tu guiño gamer, hecho para ella. |
| **16** | M | **Inicio de la Novena** 🌟 | Se abre el pesebre en la mesa; aparece la primera figura. |
| 17 | S | **Flor que crece** | Una buganvilla/rosa crece mientras la tocas. |
| 18 | M | **Línea del tiempo** | Deslizas por la historia de ustedes, mes a mes. |
| 19 | S | **Sopa de letras** | Palabras de su relación. |
| 20 | M | **Fotomatón** | Cámara del celular con orejitas de gato y marco rosa; se guarda la foto. |
| 21 | S | **Carta de voz** | Un tocadiscos/radio antigua con un audio tuyo. |
| 22 | M | **Caja de música** | Gira la manivela y la pareja baila. |
| 23 | M | **Fuegos artificiales** sobre Cartagena | Toca el cielo y explotan; al final escriben su nombre. |
| **24** | **XL** | **Nochebuena — el regalo final** | La caja grande: video o carta final + **pista para encontrar un regalo físico** en la vida real (búsqueda del tesoro). |
| 25 | — | **Extra** | Carta "lo que viene en 2027" + el árbol del cuarto completo. |

> Este orden es una propuesta. Lo ideal es mezclar tipos (no dos minijuegos seguidos) y dejar lo más emotivo para la Novena y el 24.
> **Idea:** unir algunos regalos digitales con **vales físicos** que ella reclama en persona.

### Base común para todos los regalos
- Transición de entrada: la cámara entra al compartimento → fundido a la capa del regalo.
- Al terminar: botón "Guardar en la caja" → el adorno vuela al árbol + pista de mañana.
- Todos funcionan en celular primero (táctil), y también con mouse.

---

## 8. Dirección de arte

- **Paleta**: rosados (palo de rosa, fucsia suave, rosa empolvado), dorado cálido, crema, y toques de azul noche (la ventana) y verde (árbol y buganvilla).
- **Estilo**: low-poly suave / "cozy", bordes redondeados, materiales mates con brillo leve en dorados y satín.
- **Luz**: cálida, sombras suaves, bloom ligero en luces y velitas.
- **Tipografía**: una manuscrita para cartas (tipo "Caveat" o "Dancing Script") y una redondeada para la interfaz (tipo "Nunito").
- **Sonido**: música navideña suave sin derechos de autor (lofi/caja de música), maullidos, papel, campanitas, botón para silenciar.
- **Cartagena**: buganvillas, balcones de colores, murallas, mar Caribe, atardecer. Navidad tropical (sin nieve real, salvo en el globo de nieve).

---

## 9. Privacidad (importante porque van fotos)

GitHub Pages es **público**: cualquiera con el enlace ve todo. Propuesta:
- **Pantalla de entrada con contraseña** que es parte de la experiencia: "¿Qué día nos conocimos?" (o un apodo que solo ella sabe).
- Las fotos, audios y textos de los regalos se **cifran** (AES) con esa contraseña al construir el proyecto; en el repositorio solo queda contenido cifrado. Sin la respuesta, no se ve nada.
- El repositorio se puede llamar algo neutro.

---

## 10. Estructura del proyecto

```
/
├─ index.html
├─ vite.config.js            # base: '/<nombre-repo>/'
├─ .github/workflows/deploy.yml
├─ public/
│  ├─ models/   (.glb comprimidos)
│  ├─ audio/
│  └─ content/  (fotos, audios cifrados)
├─ src/
│  ├─ main.js
│  ├─ scene/        # cuarto, mesa, luces, cámara, postprocesado
│  ├─ box/          # caja, layout bento, animación abrir/cerrar
│  ├─ decorations/  # globo de nieve, murallas, gatos, arcade, tren, pesebre...
│  ├─ calendar/     # lógica de fechas, bloqueo, guardado, pistas
│  ├─ gifts/        # un archivo por regalo (carga diferida)
│  │  ├─ GiftBase.js
│  │  ├─ day01-carta.js
│  │  └─ ...
│  ├─ ui/           # HUD, botones, globo de diálogo, pantalla de carga
│  └─ data/days.js  # configuración de los 24 días (tamaño, tipo, pista, contenido)
└─ tools/encrypt.js  # cifra el contenido personal antes de publicar
```

`data/days.js` es el único lugar donde se editan los textos, pistas y fotos, sin tocar el código:
```js
{ day: 7, size: 'L', kind: 'drawer', gift: 'velitas',
  hint: 'Mañana vas a necesitar soplar 🕯️', ornament: 'vela-dorada',
  content: { deseo: '...' } }
```

---

## 11. Rendimiento en celular (ella lo va a abrir ahí casi seguro)

- Límite: unos 100 objetos dibujados por cuadro, texturas máximo 1024 px, modelos comprimidos.
- Sombras horneadas (pintadas en las texturas) en vez de calculadas en tiempo real, excepto la de la caja.
- Calidad automática: si el celular va lento, se desactiva el bloom y se baja la resolución.
- Pantalla de carga bonita (el gato desenredando una bola de lana) con barra de progreso.
- Probar en iPhone y Android reales (permisos de movimiento y micrófono funcionan distinto en iPhone).

---

## 12. Cronograma (3 nov → 30 nov)

| Semana | Fechas | Objetivo | Resultado |
|---|---|---|---|
| **0** | 3–4 nov | Proyecto base | Vite + Three.js + GSAP, GitHub repo, publicación automática funcionando con un cubo de prueba |
| **1** | 5–11 nov | **Escena + caja** | Cuarto, mesa, luces, cámara con límites; la caja con 24 compartimentos de distintos tamaños; **animación de abrir/cerrar terminada** |
| **2** | 12–18 nov | **Sistema del calendario + primeros regalos** | Fechas Colombia, bloqueo, guardado, pistas, gato mensajero, base de regalos; regalos 1–8 |
| **3** | 19–25 nov | **Regalos + decoraciones** | Regalos 9–25; globo de nieve, murallas, gatos, arcade, árbol con adornos, pesebre, velitas |
| **4** | 26–30 nov | **Pulido y pruebas** | Sonido, cifrado/contraseña, pantalla de carga, rendimiento en celular, probar los 25 días con el modo de prueba, publicación final |
| 🎄 | **1 dic** | ¡Se abre el primer regalo! | |

> Si el tiempo se pone apretado: los regalos de la segunda quincena se pueden terminar **durante diciembre** (cada uno solo tiene que estar listo antes de su día), porque la publicación es automática.

---

## 13. Lo que necesito de ti (contenido personal)

1. **Nombres y apodos** que se dicen.
2. **¿Ella tiene gatos?** Nombres, colores y cómo son (para modelarlos parecidos).
3. **Fechas clave**: cuándo se conocieron, primera cita, aniversario.
4. **Lugares de Cartagena** importantes para ustedes (para el mapa y la miniatura).
5. **Fotos** (entre 20 y 40) y, si quieres, audios o videos cortos.
6. **"Nuestra canción"** (para el tocadiscos; como tiene derechos de autor, la pondríamos como enlace a Spotify/YouTube o un fragmento tuyo cantándola/tocándola).
7. **Chistes internos**, frases, cosas que solo ustedes entienden.
8. **¿Hay regalos físicos?** Para conectarlos con los vales y con la búsqueda del tesoro del 24.
9. **¿Qué celular tiene ella?** (iPhone o Android).
10. **¿24 o 25 días?** y **¿desde el 1 de diciembre?**
11. La **contraseña/pregunta** de entrada.

---

## 14. Primeros pasos concretos

1. Crear el proyecto Vite con Three.js y GSAP.
2. Crear el repositorio en GitHub y la acción de publicación en Pages.
3. Escena base: cuarto, mesa, luces cálidas, cámara orbital con límites.
4. Construir la caja bento con los 24 compartimentos de tamaños variados.
5. Coreografiar la animación de abrir/cerrar (la pieza estrella; se itera hasta que quede perfecta).
