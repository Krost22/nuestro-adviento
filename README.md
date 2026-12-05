<div align="center">

# 🎁 Nuestro *Adviento*

**Un calendario de adviento en 3D, hecho a mano, con un regalo jugable para cada día de diciembre.**

Cartagena · Diciembre 2026

[![Abrir el calendario](https://img.shields.io/badge/Abrir_el_calendario-e8799f?style=for-the-badge&logo=githubpages&logoColor=white)](https://krost22.github.io/nuestro-adviento/)
&nbsp;
![Three.js](https://img.shields.io/badge/Three.js-2a1520?style=for-the-badge&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-2a1520?style=for-the-badge&logo=vite&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-2a1520?style=for-the-badge&logo=greensock&logoColor=white)

<img src="docs/img/cuarto.webp" alt="El cuarto: la caja de regalo sobre la mesa, con velas, chocolate y el árbol" width="100%" />

</div>

---

## ✨ Qué es

Una caja de regalo sobre una mesa navideña. Adentro hay **24 cajitas**, una por día del 1 al 24 de diciembre. Cada una se abre en su fecha y trae un **minijuego** hecho a la medida: con nuestras fotos, nuestros lugares de Cartagena y los muñecos de crochet.

<div align="center">
<img src="docs/img/caja.webp" alt="La caja abierta con las 24 cajitas numeradas" width="100%" />
</div>

- 🗓️ **Una cajita por día.** Se abre con la fecha y la hora de Colombia (del servidor, así que adelantar el reloj del celular no sirve).
- 🎮 **24 minijuegos distintos.** Se arrastra, se raspa, se inclina el celular, se traza, se sopla… cada día un gesto nuevo.
- 🧶 **Una colección.** Cada regalo abierto suma una pieza 3D de crochet a la mesa de la colección.
- 🔤 **Una frase secreta.** Cada día deja una letra; el 24 se ordenan solas y dicen dónde está el regalo de verdad.
- 💾 **Nada se pierde.** Cuando un día pasa, su regalo queda abierto solo y su pieza aparece en la colección (se puede volver a jugar cuando quiera). El regalo de hoy sí lo abre ella.
- 📱 **Hecho para el celular**, y también se ve bien en el computador.

## 🎄 Los regalos

<div align="center">
<img src="docs/img/regalos.webp" alt="Seis de los minijuegos: el rompecabezas con Mishy, los balcones, la polaroid, las velitas, el mapa y la maquinita" width="100%" />
</div>

| | | | |
|---|---|---|---|
| **1** · El hilo rojo | **7** · Noche de las Velitas | **13** · Ordena nuestra historia | **19** · Palabra de menta |
| **2** · Tres bolas de la suerte | **8** · ¿Dónde fue? | **14** · Constelación E ♥ V | **20** · Fotomatón gatuno |
| **3** · El gatito saboteador | **9** · Lluvia de perritos | **15** · Nuestra aventura pixel | **21** · Abrázalo |
| **4** · Ni mucho ni poquito | **10** · Al ritmo de nuestra canción | **16** · Arma el pesebre | **22** · Dale cuerda |
| **5** · Balcones de memoria | **11** · ¿Quién de los dos? | **17** · Me quiere… ¡mucho! | **23** · ¿Dónde quedó el corazón? |
| **6** · Polaroid al sol | **12** · Tráela a la orilla | **18** · Decora la casita | **24** · Sigue el hilo rojo |

## 🚀 Probarlo en el computador

Hace falta [Node.js](https://nodejs.org) 20 o más nuevo.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Desde el celular, en el mismo wifi, usa la dirección *Network* que aparece.

- **Laboratorio:** `http://localhost:5173/laboratorio.html?dia=5` abre un minijuego suelto.
- **Pruebas automáticas:** `npm run probar` juega los regalos en un Chrome sin ventana y avisa si algo falla.

## 🔧 Menú de prueba

En la página publicada, el **engranaje** de arriba a la derecha pide una contraseña y deja:

- abrir cualquier regalo aunque no sea su día,
- desbloquear todos (simula el 24 de diciembre) o simular otra fecha,
- borrar el progreso de ese navegador.

Solo dura mientras la pestaña esté abierta. Lo que se prueba se guarda en ese navegador, así que mejor probar en uno que no sea el de ella.

## 🌐 Publicar

Cada vez que se sube algo a `main`, GitHub Actions lo construye y lo publica en GitHub Pages solo (`.github/workflows/deploy.yml`).
La primera vez: **Settings → Pages → Source: GitHub Actions**.

## ✏️ Cambiar textos y fotos

Cada minijuego tiene sus textos al principio de su archivo, en `src/gifts/d01.js` … `d24.js`. La lista de lo que falta, día por día, está en [TEXTOS-PENDIENTES.md](TEXTOS-PENDIENTES.md). Las fotos livianas van en `src/gifts/fotos/`.

## 📚 Más

| Documento | Qué tiene |
|---|---|
| [docs/GUIA.md](docs/GUIA.md) | Guía técnica: el kit de los regalos, la escena, el sonido, la calidad gráfica y dónde se cambia cada cosa |
| [REGALOS.md](REGALOS.md) | El diseño de los 24 regalos |
| [PLAN-AAA.md](PLAN-AAA.md) | El plan para llevar cada minijuego a su mejor versión |
| [PLAN.md](PLAN.md) | El plan original del calendario |

<div align="center">
<br />

Hecho con 💗, hilo rojo y mucho crochet.

</div>
