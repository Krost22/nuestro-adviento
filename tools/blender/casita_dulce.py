# Casita de dulce (día 18): casita de galleta de jengibre con ventanas de glaseado rojo, el techo con escamas de
# glaseado rojo, glaseado blanco que chorrea por los aleros (con chispitas de colores), y gomitas y dulces en el
# caballete. En los lados, una ventanita redonda arriba, un zigzag rojo bajo el techo y una guirnalda de glaseado.
#
#   blender -b --factory-startup --python tools/blender/casita_dulce.py [-- --vista]
#
# El frente (-Y) es una pared larga con dos ventanas; los lados (±X) son los de pico. Nodo: casita-dulce.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(18)
W, D, HW, SUBE = 0.74, 0.56, 0.4, 0.3     # ancho (x), fondo (y), alto de las paredes y lo que sube el techo
G = 0.032                                  # grueso de la galleta de las paredes
GT = 0.034                                 # grueso de las tapas del techo
VUELO, VUELO_L = 0.065, 0.045              # lo que sale el techo adelante/atrás y a los lados
ANG = math.atan2(SUBE, D / 2)
LS = math.hypot(D / 2, SUBE) + VUELO / math.cos(ANG)   # largo de cada tapa del techo (del caballete al alero)
U_MAX = W / 2 + VUELO_L
ROJO = C('#e0262c')
BLANCO = C('#fbf8f2')
CHISPAS = [C('#d8232f'), C('#2e9b48'), C('#fbf7ef'), C('#d9b25c'), C('#2e9b48')]


# ---------- Materiales ----------
def m_jengibre(n):
    """Galleta de jengibre clarita, más tostada en los bordes, con poritos."""
    p = n.pos
    f = n.ruido(p, 18, 6, 0.6)
    poro = n.voronoi(p, 90, 'F1')
    c = n.rampa(f, [(0.3, '#c8a36c'), (0.55, '#d8b886'), (0.78, '#e4c898')])
    c = n.mezcla(n.mapa(poro, 0.14, 0.05, 0, 0.35), c, '#a77443')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.03), 0.6), c, '#b07a40')
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.3, 0, 0.5), c, '#7a4e22')
    return dict(color=c, rug=0.82, altura=n.mate('ADD', f, n.mate('MULTIPLY', poro, 0.6)), fuerza=0.004)


def m_glase(n):
    """Glaseado real: liso, con un brillito; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 60, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7, 0, 0.12), n.tinte, n.hsv(n.tinte, v=0.9))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, 0.4), c, n.hsv(n.tinte, s=1.1, v=0.6))
    return dict(color=c, rug=0.32, altura=f, fuerza=0.0008)


def m_gomita(n):
    """Gomita cubierta de azúcar: granitos que brillan; el color va en el tinte."""
    p = n.pos
    grano = n.voronoi(p, 260, 'F1')
    c = n.mezcla(n.mapa(grano, 0.25, 0.0, 0, 0.45), n.tinte, n.hsv(n.tinte, s=0.55, v=1.15))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, 0.4), c, n.hsv(n.tinte, s=1.1, v=0.55))
    return dict(color=c, rug=n.mapa(grano, 0.0, 0.3, 0.25, 0.6), altura=n.mate('MULTIPLY', grano, -1), fuerza=0.0015)


def m_caramelo(n):
    """Dulce duro, brillante; el color va en el tinte."""
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, 0.4), n.tinte, n.hsv(n.tinte, s=1.1, v=0.55))
    return dict(color=c, rug=0.12, altura=n.ruido(n.pos, 30, 2), fuerza=0.0004)


GALLETA = material('galleta', m_jengibre, 0.01)
GLASE = material('glase', m_glase, 0.003)
GOMITA = material('gomita', m_gomita, 0.004)
CARAMELO = material('caramelo', m_caramelo, 0.002)

m = Malla('casita-dulce')


def manga(pts, r, tinte, pasos=4, lados=7, temblor=0.14):
    """Una línea de glaseado hecha con la manga: un tubo que se engorda y adelgaza un poquito."""
    P = catmull(pts, pasos) if len(pts) > 2 else [Vector(p) for p in pts]
    semilla = rnd(0, 100)
    radios = [r * (1 + temblor * noise.noise(Vector((i * 0.35, semilla, 0)))) for i in range(len(P))]
    m.poner(tubo(P, radios, lados), GLASE, tinte=tinte, var=0.4)


def chispas(puntos, r=0.0055):
    for p in puntos:
        m.poner(mover(esfera(r, seg=8, an=6), T(*p)), GLASE, tinte=random.choice(CHISPAS), var=0.5)


# ---------- Paredes de galleta ----------
for s in (-1, 1):  # las largas (adelante y atrás)
    m.poner(mover(caja(W, G, HW), T(0, s * (D / 2 - G / 2), HW / 2)), GALLETA, var=0.3)
d2 = D / 2 - G
z_lado = HW + SUBE * G / (D / 2)                     # donde las paredes de pico tocan el techo, en su borde
PICO = [(-d2, 0), (d2, 0), (d2, z_lado), (0, HW + SUBE), (-d2, z_lado)]
A_LADO = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # del dibujo (y, z) a la pared de lado
for s in (-1, 1):
    m.poner(mover(placa(PICO, G), T(s * (W / 2 - G / 2), 0, 0) @ A_LADO), GALLETA, var=0.3)


# ---------- Ventanas de glaseado rojo ----------
def ventana(centro, eje_u, eje_v, ancho, alto, r=0.0055):
    """Marco con su cruz (cuatro vidrios), en la cara de una pared: eje_u de lado, eje_v hacia arriba."""
    c = Vector(centro)
    u, v = Vector(eje_u) * ancho / 2, Vector(eje_v) * alto / 2
    esquinas = [c - u - v, c + u - v, c + u + v, c - u + v]
    for a, b in zip(esquinas, esquinas[1:] + esquinas[:1]):
        manga([a.lerp(b, k / 6) for k in range(7)], r, ROJO, pasos=2)
    manga([c - u * 0.94, c, c + u * 0.94], r * 0.9, ROJO, pasos=3)
    manga([c - v * 0.94, c, c + v * 0.94], r * 0.9, ROJO, pasos=3)


for s in (-1, 1):
    for x in (-0.17, 0.17):
        ventana((x, s * (D / 2 + 0.004), 0.19), (1, 0, 0), (0, 0, 1), 0.13, 0.12)
    xf = s * (W / 2 + 0.004)
    for y in (-0.11, 0.11):
        ventana((xf, y, 0.17), (0, 1, 0), (0, 0, 1), 0.1, 0.1)
    # la ventanita redonda del pico
    zc, rc = HW + SUBE * 0.4, 0.048
    manga([(xf, math.cos(a) * rc, zc + math.sin(a) * rc) for a in [TAU * i / 24 for i in range(25)]], 0.006, ROJO, pasos=2)
    manga([(xf, -rc * 0.95, zc), (xf, 0, zc), (xf, rc * 0.95, zc)], 0.005, ROJO, pasos=3)
    manga([(xf, 0, zc - rc * 0.95), (xf, 0, zc), (xf, 0, zc + rc * 0.95)], 0.005, ROJO, pasos=3)
    # zigzag rojo bajo el techo, siguiendo el pico
    for lado_ in (-1, 1):
        pts = []
        for k in range(11):
            t = k / 10
            y = lado_ * d2 * (1 - t) * 0.9
            z = HW + SUBE * (1 - abs(y) / (D / 2)) - 0.065
            pts.append((xf, y, z + (0.016 if k % 2 else -0.004)))
        manga(pts, 0.005, ROJO, pasos=3)
    # guirnalda de glaseado blanco con chispitas, a lo ancho del pico
    pts = [(xf + s * 0.004, y, HW - 0.01 + 0.014 * math.sin(y * 34)) for y in [-d2 + 2 * d2 * k / 16 for k in range(17)]]
    manga(pts, 0.012, BLANCO, pasos=3)
    chispas([Vector(p) + Vector((s * 0.012, rnd(-0.01, 0.01), rnd(-0.008, 0.012))) for p in pts[1:-1] for _ in range(2)])
# glaseado en las esquinas
for sx in (-1, 1):
    for sy in (-1, 1):
        manga([(sx * (W / 2 + 0.002), sy * (D / 2 + 0.002), z) for z in (0.01, HW * 0.5, HW - 0.01)], 0.008, BLANCO, pasos=4)


# ---------- El techo ----------
def marco_techo(s):
    """Tapa del techo: s = -1 la de adelante, 1 la de atrás. (u, v, w): u a lo ancho, v del caballete al alero,
    w hacia afuera."""
    baja = Vector((0, s * math.cos(ANG), -math.sin(ANG)))
    afuera = Vector((0, s * math.sin(ANG), math.cos(ANG)))
    eje_u = Vector((s, 0, 0))  # (para que la base quede derecha: u, v, w en ese orden)
    M = Matrix((eje_u, baja, afuera)).transposed().to_4x4()
    M.translation = Vector((0, 0, HW + SUBE))
    return M


def en_techo(M, u, v, w=GT):
    return M @ Vector((u, v, w))


for s in (-1, 1):
    M = marco_techo(s)
    m.poner(mover(caja(2 * U_MAX, LS + 0.012, GT), M @ T(0, (LS + 0.012) / 2 - 0.012, GT / 2)), GALLETA, var=0.3)
    # escamas de glaseado rojo, de abajo hacia arriba
    r = 0.045
    v_ = LS - 0.035
    fila = 0
    while v_ > 0.12:
        n_ = int(2 * U_MAX / (2 * r)) + 2
        for k in range(n_):
            uc = -U_MAX + (k + 0.5 * (fila % 2)) * 2 * r
            pts = []
            for i in range(9):
                a = math.pi * i / 8
                u = uc + r * math.cos(a)
                if abs(u) > U_MAX - 0.012:
                    continue
                pts.append(en_techo(M, u, v_ - r + r * math.sin(a) * 0.96, GT + 0.002))
            if len(pts) >= 3:
                manga(pts, 0.0055, ROJO, pasos=2)
        v_ -= r
        fila += 1
    # glaseado blanco gordito en el alero, chorreando, con chispitas
    alero = [en_techo(M, u, LS - 0.004, GT * 0.55) + Vector((0, 0, 0.004 * math.sin(u * 40))) for u in [-U_MAX + 2 * U_MAX * k / 30 for k in range(31)]]
    manga(alero, 0.022, BLANCO, pasos=3, lados=10)
    for k in range(19):
        u = -U_MAX + 0.04 + (2 * U_MAX - 0.08) * min(1.0, max(0.0, (k + rnd(-0.3, 0.3)) / 18))
        p = en_techo(M, u, LS + 0.004, GT * 0.2)
        largo = rnd(0.025, 0.075)
        manga([p, p - Vector((0, 0, largo * 0.5)), p - Vector((0, 0, largo))], 0.011, BLANCO, pasos=3)
        m.poner(mover(esfera(0.0125, seg=12, an=8), T(*(p - Vector((0, 0, largo))))), GLASE, tinte=BLANCO, var=0.4)
    chispas([en_techo(M, rnd(-U_MAX + 0.02, U_MAX - 0.02), LS - rnd(0.0, 0.024), GT + 0.016) for _ in range(46)])
    # glaseado por los bordes de los lados del techo
    for su in (-1, 1):
        borde = [en_techo(M, su * (U_MAX - 0.008), v, GT * 0.85) for v in [0.0, LS * 0.35, LS * 0.7, LS - 0.01]]
        manga(borde, 0.016, BLANCO, pasos=4, lados=9)
        chispas([en_techo(M, su * (U_MAX - 0.008 - rnd(0, 0.012)), rnd(0.03, LS - 0.03), GT + 0.016) for _ in range(9)])

# el caballete: glaseado rojo encima y blanco a los lados
cab = [Vector((x, 0, HW + SUBE + GT * 1.05)) for x in [-U_MAX + 2 * U_MAX * k / 20 for k in range(21)]]
manga(cab, 0.022, ROJO, pasos=3, lados=10, temblor=0.2)
for s in (-1, 1):
    M = marco_techo(s)
    manga([en_techo(M, u, 0.03, GT * 0.9) for u in [-U_MAX + 2 * U_MAX * k / 20 for k in range(21)]], 0.011, BLANCO, pasos=3)


# ---------- Gomitas y dulces ----------
def gomita(p, normal, r, tinte):
    perfil = [(0, 0), (r, 0), (r * 1.02, r * 0.18), (r * 0.94, r * 0.55), (r * 0.72, r * 0.9), (r * 0.38, r * 1.1), (0, r * 1.15)]
    eje = Vector(normal).normalized()
    giro = eje.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(mover(torno(perfil, 28), T(*p) @ giro), GOMITA, tinte=tinte, var=0.5)


def caramelo(p, normal, r, tinte):
    m.poner(mover(esfera(r, seg=24, an=14), T(*(Vector(p) + Vector(normal).normalized() * r * 0.8))), CARAMELO, tinte=tinte, var=0.5)


COLORES = [C('#e8353a'), C('#f5d03f'), C('#2fa84a'), C('#3d7fe0'), C('#e8353a'), C('#f5d03f'), C('#2fa84a')]
for k, u in enumerate([-0.3, -0.15, 0.0, 0.15, 0.3]):
    p = Vector((u + rnd(-0.01, 0.01), 0, HW + SUBE + GT * 1.6))
    if k % 2:
        caramelo(p, (0, 0, 1), 0.062, COLORES[k + 1])
    else:
        gomita(p - Vector((0, 0, 0.01)), (0, 0, 1), 0.07, COLORES[k])
for s, cuales in ((-1, [(-0.2, 0.17, 0), (0.1, 0.13, 2), (0.27, 0.27, 1), (-0.02, 0.33, 3), (-0.31, 0.33, 1)]), (1, [(0.15, 0.18, 2), (-0.22, 0.26, 0), (0.3, 0.33, 3)])):
    M = marco_techo(s)
    afuera = M.to_3x3() @ Vector((0, 0, 1))
    for u, v, c in cuales:
        p = en_techo(M, u, v, GT + 0.003)
        if c in (1, 3):
            caramelo(p, afuera, 0.056, COLORES[c])
        else:
            gomita(p, afuera, 0.066, COLORES[c])

ob = m.objeto(40)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.18), (0.7, 0.45), (1.5708, 0.12)]
if VISTA:
    vistas('casita', 0.8, TOMAS, lado=640, muestras=32, centro=(0, 0, 0.38), radio=2.6)
else:
    desplegar([ob], 0.0012)
    guardar_blend('casita-dulce')
    fin = hornear('casita-dulce', [ob], 2048, luz=False, ao_dist=0.05, sombra=0.45)
    poner_final([ob], fin)
    exportar('casita-dulce')
    vistas('casita-final', 0.8, TOMAS[:2], lado=640, muestras=48, centro=(0, 0, 0.38), radio=2.6)
