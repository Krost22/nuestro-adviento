# Calcomanías de las materas. Se corre con python3 y Pillow (no con Blender); las piezas lo llaman solas.
#   iniciales: la E, el corazón y la V de la matera del día 14 (con la letra del sitio, Instrument Serif)
#   carita: los ojitos, los cachetes y la sonrisa de la matera del día 4
#   nombres: los cuatro nombres de las bolas plateadas del día 2 (con la letra a mano del sitio, Caveat), uno por fila
#   kirby: los ojos, la boquita y los cachetes del Kirby tejido del día 15
#   feliz: el «Merry Christmas» de la tapa del regalo dorado del día 23 (con la letra a mano del sitio, Caveat)
# Quedan en Models/blender/calcomania-<nombre>.png, con fondo transparente. Cada pieza dice qué parte de la
# matera cubre la imagen (ver cactus_iniciales.py y cactus_carita.py).
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
PROYECTO = os.path.dirname(os.path.dirname(AQUI))
SALIDA = os.path.join(PROYECTO, 'Models', 'blender')
LETRA = os.path.join(PROYECTO, 'trailer', 'fonts', 'InstrumentSerif-Italic.ttf')
A_MANO = os.path.join(PROYECTO, 'trailer', 'fonts', 'Caveat-VF.ttf')
NOMBRES = ['Alfonso', 'Valentina', 'Claudia', 'Eduardo']
K = 4  # se dibuja 4 veces más grande y luego se achica: bordes suaves


def guardar(nombre, capas, W, H):
    """capas: [(color, máscara)…] de abajo hacia arriba. El color de cada capa se corre un poco por fuera de su
    máscara, para que en los bordes semitransparentes no se cuele un color que no es."""
    rgb = Image.new('RGB', (W * K, H * K), capas[0][0])
    alfa = Image.new('L', (W * K, H * K), 0)
    for color, masc in capas:
        rgb.paste(color, (0, 0), masc.filter(ImageFilter.MaxFilter(4 * K + 1)))
        alfa = Image.composite(Image.new('L', alfa.size, 255), alfa, masc)
    for color, masc in capas:  # encima, el color exacto donde de verdad hay pintura
        rgb.paste(color, (0, 0), masc)
    im = rgb.resize((W, H), Image.LANCZOS)
    im.putalpha(alfa.resize((W, H), Image.LANCZOS))
    os.makedirs(SALIDA, exist_ok=True)
    ruta = os.path.join(SALIDA, f'calcomania-{nombre}.png')
    im.save(ruta)
    print('calcomanía', ruta)


def corazon(d, cx, cy, ancho, color=255):
    """Corazón clásico, centrado en (cx, cy), de ancho `ancho` (en pixeles del dibujo grande)."""
    s = ancho / 32
    pts = []
    for i in range(400):
        t = math.tau * i / 400
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * s, cy - (y + 2.5) * s))
    d.polygon(pts, fill=color)


def letra(d, texto, cx, cy, alto, fuente):
    """Escribe `texto` centrado en (cx, cy), con las mayúsculas de `alto` pixeles."""
    f = ImageFont.truetype(fuente, 100)
    x0, y0, x1, y1 = f.getbbox(texto)
    f = ImageFont.truetype(fuente, round(100 * alto / (y1 - y0)))
    x0, y0, x1, y1 = f.getbbox(texto)
    d.text((cx - (x0 + x1) / 2, cy - (y0 + y1) / 2), texto, font=f, fill=255)


def iniciales():
    """1024 × 512: cubre la matera de lado a lado por el frente (ver cactus_iniciales.py)."""
    W, H = 1024, 512
    tinta = Image.new('L', (W * K, H * K), 0)
    rojo = Image.new('L', (W * K, H * K), 0)
    d = ImageDraw.Draw(tinta)
    letra(d, 'E', 192 * K, 262 * K, 330 * K, LETRA)
    letra(d, 'V', 836 * K, 262 * K, 330 * K, LETRA)
    corazon(ImageDraw.Draw(rojo), 512 * K, 262 * K, 380 * K)
    guardar('iniciales', [('#17161d', tinta), ('#e1302b', rojo)], W, H)


def carita():
    """1024 × 768: cubre x de -0.168 a 0.168 y z de 0.115 a 0.367 de la matera (ver cactus_carita.py)."""
    W, H = 1024, 768
    X0, X1, Z1 = -0.168, 0.168, 0.367
    px = W / (X1 - X0) * K

    def P(x, z):
        return ((x - X0) * px, (Z1 - z) * px)

    def ovalo(d, x, z, rx, rz, fill=255):
        (a, b), (c, e) = P(x - rx, z + rz), P(x + rx, z - rz)
        d.ellipse((a, b, c, e), fill=fill)

    negro = Image.new('L', (W * K, H * K), 0)
    blanco = Image.new('L', (W * K, H * K), 0)
    rosa = Image.new('L', (W * K, H * K), 0)
    dn, db, dr = ImageDraw.Draw(negro), ImageDraw.Draw(blanco), ImageDraw.Draw(rosa)
    for s in (-1, 1):
        ex, ez = s * 0.073, 0.302
        ovalo(dn, ex, ez, 0.041, 0.046)                       # ojo
        ovalo(db, ex - 0.011, ez + 0.014, 0.0145, 0.0145)     # brillo grande
        ovalo(db, ex + 0.015, ez - 0.013, 0.0062, 0.0062)     # brillo chiquito
        ovalo(dr, s * 0.112, 0.196, 0.034, 0.03)               # cachete
    rosa = rosa.filter(ImageFilter.GaussianBlur(0.006 * px))  # cachetes difuminados
    # sonrisa: un arco con las puntas redondas
    cx, cz, R_, a0, a1, g = 0.0, 0.24, 0.06, 236, 304, 0.0068
    (a, b), (c, e) = P(cx - R_, cz + R_), P(cx + R_, cz - R_)
    dn.arc((a, b, c, e), 360 - a1, 360 - a0, fill=255, width=round(g * px))  # Pillow mide los ángulos al revés
    for ang in (a0, a1):
        t = math.radians(ang)
        ovalo(dn, cx + R_ * math.cos(t) - math.cos(t) * g / 2, cz + R_ * math.sin(t) - math.sin(t) * g / 2, g / 2, g / 2)
    guardar('carita', [('#f6b9c8', rosa), ('#141318', negro), ('#fbfbfd', blanco)], W, H)


def nombres():
    """1024 × 1024: cuatro filas de 1024 × 256, un nombre en cada una (en el orden de NOMBRES), en escarcha blanca."""
    import random
    random.seed(2)
    W, H = 1024, 1024
    tinta = Image.new('L', (W * K, H * K), 0)
    d = ImageDraw.Draw(tinta)
    for i, nombre in enumerate(NOMBRES):
        f = ImageFont.truetype(A_MANO, 100)
        f.set_variation_by_name('Bold')
        x0, y0, x1, y1 = f.getbbox(nombre)
        k = min(920 / (x1 - x0), 205 / (y1 - y0))
        f = ImageFont.truetype(A_MANO, round(100 * k * K))
        f.set_variation_by_name('Bold')
        x0, y0, x1, y1 = f.getbbox(nombre)
        cx, cy = W * K / 2, (i + 0.5) * 256 * K
        d.text((cx - (x0 + x1) / 2, cy - (y0 + y1) / 2), nombre, font=f, fill=255, stroke_width=round(1.5 * K), stroke_fill=255)
    # escarcha: puntitos más claros y otros apenas grises dentro de las letras
    brillo = Image.new('L', (W * K, H * K), 0)
    db = ImageDraw.Draw(brillo)
    for _ in range(26000):
        x, y, r = random.uniform(0, W * K), random.uniform(0, H * K), random.uniform(0.6, 1.6) * K
        db.ellipse((x - r, y - r, x + r, y + r), fill=255)
    gris = Image.composite(tinta, Image.new('L', tinta.size, 0), brillo)
    guardar('nombres', [('#fbfcfe', tinta), ('#d3dae5', gris)], W, H)


def kirby():
    """1024 × 512: cubre x de -0.2 a 0.2 y z de 0.235 a 0.435 de la barriga (ver kirby_tejido.py)."""
    W, H = 1024, 512
    X0, X1, Z1 = -0.2, 0.2, 0.435
    px = W / (X1 - X0) * K

    def caja_(x, z, rx, rz):
        return ((x - rx - X0) * px, (Z1 - z - rz) * px, (x + rx - X0) * px, (Z1 - z + rz) * px)

    negro = Image.new('L', (W * K, H * K), 0)
    azul = Image.new('L', (W * K, H * K), 0)
    blanco = Image.new('L', (W * K, H * K), 0)
    rosa = Image.new('L', (W * K, H * K), 0)
    for s in (-1, 1):
        ex, ez, rx, rz = s * 0.064, 0.338, 0.026, 0.054
        ImageDraw.Draw(negro).ellipse(caja_(ex, ez, rx, rz), fill=255)
        # el azul de abajo: lo que del ojo queda debajo de una curva
        m = Image.new('L', negro.size, 0)
        ImageDraw.Draw(m).ellipse(caja_(ex, ez - 0.062, rx * 1.5, rz * 0.95), fill=255)
        ojo = Image.new('L', negro.size, 0)
        ImageDraw.Draw(ojo).ellipse(caja_(ex, ez, rx * 0.86, rz * 0.9), fill=255)
        azul.paste(255, (0, 0), Image.composite(ojo, Image.new('L', ojo.size, 0), m))
        ImageDraw.Draw(blanco).ellipse(caja_(ex, ez + 0.022, rx * 0.56, rz * 0.4), fill=255)
        ImageDraw.Draw(rosa).ellipse(caja_(s * 0.148, 0.288, 0.03, 0.016), fill=255)
    # la boquita: media luna abierta, con la lengua asomada abajo
    boca = Image.new('L', negro.size, 0)
    ImageDraw.Draw(boca).pieslice(caja_(0, 0.279, 0.017, 0.017), 0, 180, fill=255)
    lengua = Image.new('L', negro.size, 0)
    ImageDraw.Draw(lengua).ellipse(caja_(0, 0.2655, 0.0095, 0.0058), fill=255)
    lengua = Image.composite(lengua, Image.new('L', lengua.size, 0), boca)
    azul = azul.filter(ImageFilter.GaussianBlur(0.0015 * px))
    rosa = rosa.filter(ImageFilter.GaussianBlur(0.004 * px))
    guardar('kirby', [('#f07ea4', rosa), ('#9e1d38', boca), ('#ec6f8c', lengua), ('#16141d', negro), ('#2f7ce6', azul),
                      ('#fbfbff', blanco)], W, H)


def feliz():
    """1024 × 256: «Merry Christmas» escrito a mano, en tinta gris oscura, centrado."""
    W, H = 1024, 256
    tinta = Image.new('L', (W * K, H * K), 0)
    d = ImageDraw.Draw(tinta)
    texto = 'Merry Christmas'
    f = ImageFont.truetype(A_MANO, 100)
    f.set_variation_by_name('Bold')
    x0, y0, x1, y1 = f.getbbox(texto)
    k = min(960 / (x1 - x0), 200 / (y1 - y0))
    f = ImageFont.truetype(A_MANO, round(100 * k * K))
    f.set_variation_by_name('Bold')
    x0, y0, x1, y1 = f.getbbox(texto)
    d.text((W * K / 2 - (x0 + x1) / 2, H * K / 2 - (y0 + y1) / 2), texto, font=f, fill=255)
    guardar('feliz', [('#37322e', tinta)], W, H)


if __name__ == '__main__':
    iniciales()
    carita()
    nombres()
    kirby()
    feliz()
