# Pesebre de la Novena (día 16): establo de madera con techo de paja sobre musgo, y las figuras de fieltro del juego
# (src/gifts/d16.js), con los mismos colores: María, José, el pastor, la mula, el buey y las ovejitas.
# La cuna está con su paja y vacía: el Niño (nodo `nino`) lo muestra el juego cuando se abre el día 24.
#
# La luz del farol, la de la estrella y la de la cuna vienen horneadas en el mapa emisivo.
# Nodos: pesebre (musgo, establo y cuna) · maria, jose, pastor, mula, buey, oveja-0…2, nino (cada uno con su malla
#        adentro, para que se muevan) · estrella (gira en la punta del techo)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *
from partes import madera
from personajes import Cara, apilada, blob, reducir, ovalo, extremidad
from mathutils.bvhtree import BVHTree

empezar(16)
SUELO = 0.052              # altura del musgo
RX, RY = 0.52, 0.45        # la base es un óvalo
AL, CUMBRE = 0.41, 0.635   # altura de los aleros y de la cumbrera
FONDO, FRENTE_T = 0.335, -0.1  # hasta dónde llega el techo (y)


# ---------- Materiales ----------
def m_fieltro(n):
    """Fieltro grueso: fibras cortas en todas direcciones; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 260, 5, 0.72)
    g = n.ruido(p, 60, 4, 0.65, 0.8)
    c = n.mezcla(n.mapa(g, 0.32, 0.68), n.hsv(n.tinte, v=0.86), n.hsv(n.tinte, s=0.95, v=1.06))
    c = n.mezcla(n.mapa(f, 0.5, 0.72, 0, 0.4), c, n.hsv(n.tinte, s=0.72, v=1.3))
    c = n.mezcla(n.mapa(n.ao(0.035, 10), 0.85, 0.25, 0, 0.6), c, n.hsv(n.tinte, s=1.2, v=0.42))
    return dict(color=c, rug=0.95, altura=n.mate('ADD', f, n.mate('MULTIPLY', g, 0.8)), fuerza=0.0022)


def m_paja(n):
    """Paja: cada hebra con su tono (la variación) y vetas a lo largo."""
    p = n.pos
    f = n.ruido(p, 150, 4, 0.65)
    c = n.rampa(n.var, [(0.0, '#a9772f'), (0.3, '#c9963f'), (0.6, '#e0b35a'), (0.85, '#efcd7e'), (1.0, '#b78a44')])
    c = n.mult(c, n.rampa(f, [(0.28, 0.74), (0.7, 1.05)]))
    c = n.mezcla(n.mapa(n.ao(0.03, 10), 0.85, 0.2, 0, 0.75), c, '#5b3a15')
    return dict(color=c, rug=0.82, altura=f, fuerza=0.0016)


def m_musgo(n):
    """Musgo con un caminito de arena que llega a la cuna."""
    p = n.pos
    x, y, z = n.sep(p)
    r = n.ruido(p, 95, 5, 0.7)
    g = n.ruido(p, 9, 4)
    v = n.voronoi(p, 120)
    c = n.rampa(n.mate('ADD', n.mate('MULTIPLY', r, 0.6), n.mate('MULTIPLY', g, 0.4)), [(0.3, '#23401c'), (0.47, '#3f6a2a'), (0.6, '#638c38'), (0.74, '#93ad52')])
    c = n.mezcla(n.mapa(v, 0.1, 0.6, 0.35, 0), c, '#1c3416')
    borde = n.mate('ADD', n.mate('ABSOLUTE', n.mate('SUBTRACT', x, n.mate('MULTIPLY', n.mate('SINE', n.mate('MULTIPLY', y, 11)), 0.022))), n.mate('MULTIPLY', n.mate('SUBTRACT', n.ruido(p, 30, 4), 0.5), 0.06))
    ancho = n.mapa(y, -0.5, -0.2, 0.085, 0.06)
    camino = n.mate('MULTIPLY', n.mapa(n.mate('SUBTRACT', borde, ancho), 0.012, -0.012), n.mapa(y, -0.17, -0.22))
    arena = n.mezcla(n.mapa(r, 0.35, 0.65), '#c79f66', '#e8cd98')
    c = n.mezcla(camino, c, arena)
    c = n.mezcla(n.mapa(n.ao(0.06, 10), 0.88, 0.3, 0, 0.6), c, '#15240f')
    alt = n.mate('ADD', r, n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, v), 0.8))
    return dict(color=c, rug=0.95, altura=n.mate('MULTIPLY', alt, n.mapa(camino, 0, 1, 1.0, 0.25)), fuerza=0.006)


def m_oro(n):
    p = n.pos
    f = n.ruido(p, 240, 3)
    c = n.mezcla(n.mapa(f, 0.35, 0.7), n.hsv(n.tinte, v=0.88), n.hsv(n.tinte, s=0.85, v=1.12))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.25, 0, 0.5), c, '#6a4312')
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.28, 0.42), metal=0.35, altura=f, fuerza=0.001)


FIE = material('fieltro', m_fieltro, 0.0035)
HILO = material('hilo', liso(0.85, 0.0, 0.2, 200), 0.0)
RIZO = material('rizo', m_fieltro, 0.002)
CUENTA = material('cuenta', liso(0.12, 0.0, 0.02), 0.0)
PAJA = material('paja', m_paja, 0.0006)
MUSGO = material('musgo', m_musgo, 0.0)
MAD_X, MAD_Y, MAD_Z = (material('madera-' + e.lower(), madera(e), 0.003) for e in 'XYZ')
ORO = material('oro', m_oro, 0.002)
HIERRO = material('hierro', liso(0.5, 0.6, 0.2, 120), 0.001)
LUZ_F = material('luz-farol', brilla, 0.0)
CUERDA = material('cuerda', cuerda, 0.0)

MAD = C('#8d5a33')
MAD_O = C('#6b4226')
PIEL = C('#eebd90')
CREMA = C('#f6ecd9')


# ---------- Formas de fieltro ----------
class Capa:
    """Pieza de fieltro que envuelve un cuerpo y queda abierta al frente (manto, velo, capucha, pelo).
    filas: [(z, radio x, radio y, medio hueco en grados)…] de abajo hacia arriba."""

    def __init__(self, filas, grosor=0.018, n=26, seg=34, cy=0.0):
        P = catmull([Vector(f[:3]) for f in filas], max(1, round(n / (len(filas) - 1))))
        G = catmull([Vector((f[3], 0, 0)) for f in filas], max(1, round(n / (len(filas) - 1))))
        self.f = [(p.x, max(0.0015, p.y), max(0.0015, p.z), max(0.3, g.x)) for p, g in zip(P, G)]
        self.e, self.seg, self.cy = grosor, seg, cy

    def en(self, i, u, off=0.0):
        """Punto de la fila i, a u (0: borde izquierdo del hueco, 1: borde derecho, pasando por la espalda)."""
        i = max(0.0, min(len(self.f) - 1.0, i))
        a, b = self.f[int(i)], self.f[min(len(self.f) - 1, int(i) + 1)]
        z, rx, ry, g = (x + (y - x) * (i - int(i)) for x, y in zip(a, b))
        t = math.radians(-90 - g - (360 - 2 * g) * u)
        return Vector((math.cos(t) * (rx + off), self.cy + math.sin(t) * (ry + off), z))

    def fila(self, z):
        """En qué fila queda la altura z."""
        return next((i for i, a in enumerate(self.f) if a[0] >= z), len(self.f) - 1)

    def malla(self):
        v, f = [], []
        N_, S_ = len(self.f), self.seg
        for off in (0.0, -self.e):
            for i in range(N_):
                for j in range(S_ + 1):
                    v.append(self.en(i, j / S_, off if i < N_ - 1 else off * 0.6))
        m_ = S_ + 1
        o = N_ * m_
        for i in range(N_ - 1):
            for j in range(S_):
                a = i * m_ + j
                f.append([a, a + 1, a + m_ + 1, a + m_][::-1])
                f.append([o + a, o + a + 1, o + a + m_ + 1, o + a + m_])
        for i in range(N_ - 1):
            for j in (0, S_):
                a = i * m_ + j
                q = [a, a + m_, o + a + m_, o + a]
                f.append(q[::-1] if j == 0 else q)
        for i in (0, N_ - 1):
            for j in range(S_):
                a = i * m_ + j
                q = [a, a + 1, o + a + 1, o + a]
                f.append(q if i == 0 else q[::-1])
        return v, f

    def borde(self, hasta=1.0, dentro=0.0):
        """La orilla del hueco: sube por la izquierda, pasa por arriba y baja por la derecha."""
        N_ = len(self.f) - 1
        k = round(N_ * hasta)
        return [self.en(i, dentro, 0.002) for i in range(0, k + 1)], [self.en(i, 1 - dentro, 0.002) for i in range(k, -1, -1)]


def puntadas(m, M, P, color, largo=0.026, hueco=0.02, r=0.0048, off=0.0):
    """Costura a mano: puntaditas de hilo a lo largo de P."""
    P = [Vector(p) for p in P]
    L = [0.0]
    for a, b in zip(P, P[1:]):
        L.append(L[-1] + (b - a).length)

    def en(s):
        for i in range(len(L) - 1):
            if L[i + 1] >= s:
                return P[i].lerp(P[i + 1], (s - L[i]) / max(1e-9, L[i + 1] - L[i]))
        return P[-1]
    s = hueco / 2
    while s + largo < L[-1]:
        m.poner(tubo([en(s), en(s + largo * 0.5), en(s + largo)], [r * 0.6, r, r * 0.6], 4), HILO, M, tinte=color, var=0.5)
        s += largo + hueco


def parche(arbol, origen, hacia, arriba, contorno, off=0.006, anillos=5):
    """Recorte de fieltro pegado a una superficie, proyectado desde `origen` en la dirección `hacia`."""
    d = Vector(hacia).normalized()
    w = (Vector(arriba) - d * Vector(arriba).dot(d)).normalized()
    u = d.cross(w)
    o = Vector(origen)

    def en(a, b):
        q = o + u * a + w * b
        p, nrm, _, _ = arbol.ray_cast(q - d * 2, d)
        if p is None:
            p, nrm, _, _ = arbol.find_nearest(q)
        if nrm.dot(d) > 0:
            nrm = -nrm
        return p + nrm * off
    n = len(contorno)
    cx, cy = sum(p[0] for p in contorno) / n, sum(p[1] for p in contorno) / n
    v, f = [en(cx, cy)], []
    for r in range(1, anillos + 1):
        for (a, b) in contorno:
            t = r / anillos
            v.append(en(cx + (a - cx) * t, cy + (b - cy) * t))
    for i in range(n):
        f.append([0, 1 + i, 1 + (i + 1) % n])
    for r in range(anillos - 1):
        for i in range(n):
            a, b = 1 + r * n, 1 + (r + 1) * n
            f.append([a + i, b + i, b + (i + 1) % n, a + (i + 1) % n])
    nrm = (v[f[0][1]] - v[0]).cross(v[f[0][2]] - v[0])
    return (v, [c[::-1] for c in f]) if nrm.dot(d) > 0 else (v, f)


def arbol_de(parte):
    return BVHTree.FromPolygons([tuple(p) for p in parte[0]], parte[1])


# ---------- Personas (miden 1 de alto; M las pone en su sitio y a su tamaño) ----------
CUERPO = [(0.0, .245, .23), (0.02, .268, .25), (0.16, .25, .235), (0.36, .205, .19), (0.52, .165, .15), (0.6, .13, .12), (0.65, .08, .078), (0.69, .06, .06)]
CAB = Vector((0, 0, 0.8))


def persona(m, M, tunica, rostro=True, mejillas='#e58a78'):
    m.poner(apilada(CUERPO, 36, 2.1, 20), FIE, M, tinte=C(tunica), var=0.5)
    cabeza = mover(esfera(0.172, 1, 0.97, 1.02, 30, 18), Matrix.Translation(CAB))
    m.poner(cabeza, FIE, M, tinte=PIEL, var=0.5)
    cara = Cara(cabeza)
    for s in (-1, 1):
        p, nrm = cara.en(s * 0.06, 0.805, 0.0)
        m.poner(mover(esfera(0.0165, seg=14, an=10), Matrix.Translation(p)), CUENTA, M, tinte=C('#1b120e'))
        m.poner(mover(esfera(0.0048, seg=6, an=4), Matrix.Translation(p + Vector((-0.004, -0.0135, 0.0065)))), CUENTA, M, tinte=C('#ffffff'))
        m.poner(cara.calca(ovalo(s * 0.104, 0.757, 0.03, 0.023, 18), 0.0035, anillos=3), FIE, M, tinte=C(mejillas), var=0.5)
    m.poner(mover(esfera(0.0165, 1, 0.8, 0.9, 12, 8), Matrix.Translation(cara.en(0, 0.778, 0.003)[0])), FIE, M, tinte=C('#dfa27a'), var=0.5)
    return cara


def brazo(m, M, color, lado, codo, mano, r=0.039):
    P = [(lado * 0.125, 0.0, 0.565), codo, mano]
    d = (Vector(mano) - Vector(codo)).normalized()
    parte, _ = extremidad(P, [0.05, 0.056, 0.06, 0.064], 0.0, 16, 6)
    m.poner(parte, FIE, M, tinte=C(color), var=0.5)
    m.poner(mover(esfera(r, seg=16, an=12), Matrix.Translation(Vector(mano) + d * r * 0.55)), FIE, M, tinte=PIEL, var=0.5)
    return Vector(mano) + d * r * 0.55


def manto(m, M, capa, color, hilo, ribete=None, hasta=1.0):
    m.poner(capa.malla(), FIE, M, tinte=C(color), var=0.5)
    izq, der = capa.borde(hasta)
    if ribete:
        m.poner(tubo(izq + der[1 if hasta >= 1 else 0:], 0.0085, 7), HILO, M, tinte=C(ribete), var=0.5)
    n_ = len(capa.f) - 1
    for u in (0.045, 0.955):
        puntadas(m, M, [capa.en(i, u, 0.002) for i in range(0, round(n_ * min(hasta, 0.9)) + 1)], C(hilo))
    puntadas(m, M, [capa.en(1.1, u / 40, 0.002) for u in range(2, 39)], C(hilo))


def vara(m, M, P, r, color=MAD_O):
    m.poner(tubo(catmull(P, 6), r, 10, forma=lambda i, a: 1 + 0.07 * math.sin(i * 1.7 + a * 2)), MAD_Z, M, tinte=color)


def nuevo(nombre, x, y, giro, alto, z=None):
    """Un nodo propio para la figura, con el eje en sus pies."""
    z = SUELO - 0.004 if z is None else z
    e = vacio(nombre, (x, y, z))
    return e, Malla(nombre + '-malla'), Matrix.Translation((x, y, z)) @ R('Z', giro) @ S(alto)


FIGURAS = []


def cerrar(e, m, ang=42):
    o = m.objeto(ang, e, e.location)
    o.location = (0, 0, 0)
    FIGURAS.append(o)


def maria():
    e, m, M = nuevo('maria', -0.165, -0.085, 0.5, 0.262)
    cara = persona(m, M, '#f5f2fb')
    m.poner(cara.linea([(-0.036, 0.738), (0, 0.724), (0.036, 0.738)], 0.0058, 0.002, 5, 6), HILO, M, tinte=C('#a4473f'))
    # el pelo, que se asoma bajo el velo
    pelo = Capa([(0.74, .181, .176, 66), (0.82, .186, .18, 62), (0.89, .168, .163, 46), (0.94, .132, .128, 24), (0.965, .1, .098, 8)], 0.012, 12, 26)
    m.poner(pelo.malla(), FIE, M, tinte=C('#5a3420'), var=0.5)
    velo = Capa([(0.015, .296, .28, 40), (0.15, .278, .262, 38), (0.35, .232, .216, 34), (0.5, .196, .182, 33), (0.6, .174, .165, 38), (0.66, .17, .168, 50), (0.72, .192, .19, 62),
                 (0.8, .203, .2, 62), (0.88, .196, .193, 54), (0.94, .166, .163, 40), (0.985, .112, .11, 22), (1.008, .055, .054, 8), (1.014, .002, .002, 1)], 0.017, 26, 30)
    manto(m, M, velo, '#8fbbe6', '#ffffff', '#f1d27a')
    for s in (-1, 1):
        brazo(m, M, '#f5f2fb', s, (s * 0.17, -0.12, 0.45), (s * 0.035, -0.215, 0.5), 0.037)
    cerrar(e, m)


def jose():
    e, m, M = nuevo('jose', 0.17, -0.08, -0.5, 0.292)
    cara = persona(m, M, '#c08650')
    m.poner(cara.linea([(-0.03, 0.748), (0, 0.737), (0.03, 0.748)], 0.0056, 0.002, 5, 6), HILO, M, tinte=C('#8a3b2e'))
    pelo = Capa([(0.71, .18, .178, 84), (0.77, .192, .19, 80), (0.825, .196, .194, 68), (0.865, .193, .191, 52), (0.895, .184, .182, 30), (0.915, .174, .172, 8), (0.95, .148, .146, 2), (0.98, .102, .1, 1), (1.0, .045, .044, 1), (1.004, .002, .002, 1)], 0.018, 22, 28)
    m.poner(pelo.malla(), FIE, M, tinte=C('#4a2e18'), var=0.5)
    barba = [(-0.152, 0.79), (-0.142, 0.735), (-0.105, 0.675), (-0.05, 0.64), (0, 0.63), (0.05, 0.64), (0.105, 0.675), (0.142, 0.735), (0.152, 0.79),
             (0.122, 0.765), (0.08, 0.733), (0.035, 0.726), (0, 0.724), (-0.035, 0.726), (-0.08, 0.733), (-0.122, 0.765)]
    m.poner(cara.calca(barba, 0.02, 0.026, 5, centro=(0, 0.695)), FIE, M, tinte=C('#4a2e18'), var=0.5)
    capa = Capa([(0.03, .292, .276, 44), (0.18, .272, .256, 42), (0.38, .226, .21, 38), (0.52, .193, .178, 38), (0.6, .168, .155, 44), (0.645, .132, .125, 54), (0.675, .108, .106, 62)], 0.02, 24, 32)
    manto(m, M, capa, '#7a4b26', '#e8cfa4')
    brazo(m, M, '#c08650', 1, (0.2, -0.08, 0.45), (0.2, -0.175, 0.5))
    brazo(m, M, '#c08650', -1, (-0.18, -0.11, 0.45), (-0.06, -0.21, 0.47))
    vara(m, M, [(0.225, -0.215, 0.0), (0.212, -0.215, 0.3), (0.208, -0.213, 0.55), (0.222, -0.21, 0.82), (0.21, -0.21, 0.93)], 0.0155)
    # la vara de San José floreció: tres florecitas blancas
    for (x, y, z), g in (((0.21, -0.225, 0.95), 0.0), ((0.185, -0.2, 0.9), 1.1), ((0.238, -0.2, 0.885), 2.0)):
        for k in range(5):
            a = g + TAU * k / 5
            m.poner(esfera(0.021, 1, 0.45, 0.72, 8, 6), FIE, M @ T(x, y, z) @ R('Y', a) @ T(0.021, 0, 0), tinte=C('#fffaf0'), var=0.6)
        m.poner(esfera(0.011, seg=8, an=6), FIE, M @ T(x, y - 0.01, z), tinte=C('#f0b93c'), var=0.5)
    cerrar(e, m)


def pastor():
    e, m, M = nuevo('pastor', -0.372, -0.165, 0.75, 0.262)
    cara = persona(m, M, '#5f9e6a')
    m.poner(cara.linea([(-0.04, 0.742), (0, 0.722), (0.04, 0.742)], 0.0058, 0.002, 5, 6), HILO, M, tinte=C('#9c4638'))
    pelo = Capa([(0.78, .18, .177, 64), (0.86, .18, .177, 44), (0.92, .152, .15, 22), (0.95, .12, .118, 6)], 0.014, 10, 24)
    m.poner(pelo.malla(), FIE, M, tinte=C('#2b1a12'), var=0.5)
    capa = Capa([(0.1, .285, .268, 46), (0.22, .265, .25, 42), (0.4, .222, .206, 38), (0.53, .19, .175, 38), (0.6, .166, .154, 44), (0.65, .13, .124, 54)], 0.02, 20, 32)
    manto(m, M, capa, '#3f7a52', '#f2e3bd')
    gorro = Capa([(0.62, .176, .176, 62), (0.7, .19, .19, 66), (0.8, .203, .2, 62), (0.88, .196, .194, 50), (0.935, .168, .166, 34), (0.975, .122, .12, 16), (1.0, .062, .062, 5), (1.006, .002, .002, 1)], 0.017, 24, 32)
    manto(m, M, gorro, '#2f5e40', '#f2e3bd')
    # el cordón que aprieta la capucha
    for z, col in ((0.872, '#e9d3a0'), (0.895, '#c8483a')):
        m.poner(tubo([gorro.en(gorro.fila(z), u / 36, 0.007) for u in range(37)], 0.0105, 7), HILO, M, tinte=C(col), var=0.5)
    brazo(m, M, '#5f9e6a', -1, (-0.2, -0.08, 0.44), (-0.2, -0.175, 0.48))
    brazo(m, M, '#5f9e6a', 1, (0.2, -0.05, 0.42), (0.16, -0.18, 0.36))
    # cayado
    vara(m, M, [(-0.225, -0.215, 0.0), (-0.21, -0.215, 0.4), (-0.21, -0.215, 0.8), (-0.205, -0.22, 0.93), (-0.16, -0.235, 1.01), (-0.1, -0.245, 0.99), (-0.085, -0.245, 0.92)], 0.0165)
    # mochila tejida, terciada
    m.poner(tubo(catmull([(-0.1, -0.12, 0.6), (0.02, -0.2, 0.5), (0.15, -0.21, 0.38), (0.235, -0.12, 0.29)], 6), 0.0105, 6), HILO, M, tinte=C('#efe2c4'), var=0.5)
    MB = M @ T(0.262, -0.1, 0.2) @ R('Y', -0.16)
    bolsa = [(0.0, 0.0), (0.045, 0.004), (0.064, 0.03), (0.068, 0.07), (0.062, 0.105), (0.05, 0.12), (0.0, 0.12)]
    m.poner([Vector((p.x * 0.72, p.y, p.z)) for p in torno(bolsa, 22)[0]] and ([Vector((p.x * 0.72, p.y, p.z)) for p in torno(bolsa, 22)[0]], torno(bolsa, 22)[1]), FIE, MB, tinte=C('#efe2c4'), var=0.5)
    for z, col in ((0.034, '#6b3f25'), (0.058, '#b3543a'), (0.082, '#6b3f25')):
        rr = 0.0655 if z < 0.04 else 0.069 if z < 0.07 else 0.067
        m.poner(tubo([(math.cos(a) * rr * 0.72, math.sin(a) * rr, z) for a in [TAU * k / 20 for k in range(21)]], 0.0062, 6), HILO, MB, tinte=C(col), var=0.5)
    cerrar(e, m)


# ---------- Animales (el cuerpo mide ~1 de largo, mirando a -Y) ----------
def patas(m, M, puntos, r, alto, color, casco):
    for x, y in puntos:
        m.poner(torno([(0, 0.0), (r * 1.06, 0.0), (r * 1.12, 0.03), (r * 1.0, 0.09), (0, 0.09)], 14), FIE, M @ T(x, y, 0), tinte=C(casco), var=0.5)
        m.poner(torno([(0, 0.085), (r * 0.95, 0.085), (r * 0.9, alto * 0.45), (r * 1.15, alto * 0.8), (r * 1.2, alto), (0, alto)], 14), FIE, M @ T(x, y, 0), tinte=C(color), var=0.5)


def oreja(m, M, base, punta, ancho, color, adentro, hondo=0.35):
    """Oreja de fieltro: hoja doblada, con el forro de otro color."""
    a, b = Vector(base), Vector(punta)
    d = (b - a).normalized()
    lat = d.cross(Vector((0, -1, 0))).normalized()
    nn = lat.cross(d).normalized()
    if nn.y > 0:
        nn = -nn
    L = (b - a).length
    for k, col, g in ((1.0, color, 0.022), (0.66, adentro, 0.008)):
        v, f = [], []
        N_, S_ = 9, 6
        for cara_ in (0, 1):
            for i in range(N_ + 1):
                t = i / N_
                w = ancho * k * math.sin(math.pi * (0.12 + 0.88 * t) ** 0.8) ** 0.8 if i < N_ else 0.002
                for j in range(S_ + 1):
                    s = j / S_ * 2 - 1
                    v.append(a + d * (L * (t * k + (1 - k) * 0.3)) + lat * (w * s) - nn * (hondo * w * (1 - s * s)) + nn * ((0.012 if k < 1 else 0) - cara_ * g))
        q = S_ + 1
        o = (N_ + 1) * q
        for i in range(N_):
            for j in range(S_):
                p = i * q + j
                f.append([p, p + 1, p + q + 1, p + q])
                f.append([o + p, o + p + 1, o + p + q + 1, o + p + q][::-1])
            for j in (0, S_):
                p = i * q + j
                f.append([p, p + q, o + p + q, o + p] if j == 0 else [p, p + q, o + p + q, o + p][::-1])
        for i in (0, N_):
            for j in range(S_):
                p = i * q + j
                f.append([p, p + 1, o + p + 1, o + p][::-1] if i == 0 else [p, p + 1, o + p + 1, o + p])
        m.poner((v, f), FIE, M, tinte=C(col), var=0.5)


def mula():
    e, m, M = nuevo('mula', -0.205, 0.17, 0.92, 0.262, SUELO)
    cuerpo = reducir(blob([((0, 0.25, 0.5), (0.18, 0.19, 0.2), None), ((0, 0.02, 0.48), (0.175, 0.26, 0.2), None), ((0, -0.2, 0.53), (0.15, 0.17, 0.19), None),
                           ((0, -0.31, 0.68), (0.1, 0.12, 0.17), (0.5, 0, 0)), ((0, -0.38, 0.84), (0.095, 0.11, 0.16), (0.45, 0, 0)), ((0, -0.46, 0.95), (0.112, 0.15, 0.115), (0.45, 0, 0))], 0.03), 0.8)
    m.poner(cuerpo, FIE, M, tinte=C('#9a8676'), var=0.5)
    ar = arbol_de(cuerpo)
    hocico = mover(esfera(1, 0.092, 0.1, 0.085, 24, 16), T(0, -0.6, 0.865))
    m.poner(hocico, FIE, M, tinte=C('#dccdbb'), var=0.5)
    patas(m, M, [(-0.1, -0.2), (0.1, -0.2), (-0.11, 0.26), (0.11, 0.26)], 0.052, 0.42, '#8a7667', '#43342b')
    for s in (-1, 1):
        oreja(m, M, (s * 0.06, -0.42, 1.03), (s * 0.125, -0.4, 1.33), 0.052, '#8a7667', '#e9b7a6')
        p, nn, _, _ = ar.ray_cast(Vector((s * 1.0, -0.52, 0.985)), Vector((-s, 0, 0)))
        p = p or Vector((s * 0.1, -0.52, 0.985))
        m.poner(mover(esfera(0.023, seg=14, an=10), Matrix.Translation(p)), CUENTA, M, tinte=C('#1b120e'))
        m.poner(mover(esfera(0.007, seg=6, an=4), Matrix.Translation(p + Vector((s * 0.017, -0.01, 0.01)))), CUENTA, M, tinte=C('#ffffff'))
        m.poner(mover(esfera(0.011, 1, 0.6, 1.3, 8, 6), T(s * 0.034, -0.692, 0.895)), HILO, M, tinte=C('#6d5547'))
    m.poner(tubo(catmull([(-0.05, -0.682, 0.835), (0, -0.694, 0.822), (0.05, -0.682, 0.835)], 5), 0.0065, 6), HILO, M, tinte=C('#6d5547'))
    # crines: mechitas de fieltro oscuro por el lomo del cuello
    for i in range(11):
        t = i / 10
        y, z = -0.5 + 0.36 * t, 1.04 - 0.3 * t + 0.02 * math.sin(i * 2.1)
        m.poner(esfera(1, 0.026, 0.042, 0.055, 10, 7), FIE, M @ T(0.008 * (-1) ** i, y + 0.055, z) @ R('X', 0.6 + 0.2 * math.sin(i)), tinte=C('#54433a'), var=0.5)
    m.poner(tubo(catmull([(0, 0.42, 0.56), (0.01, 0.5, 0.46), (0.02, 0.5, 0.3)], 6), [0.022] * 8 + [0.02] * 5, 8), FIE, M, tinte=C('#8a7667'), var=0.5)
    m.poner(esfera(1, 0.036, 0.036, 0.075, 12, 9), FIE, M @ T(0.02, 0.5, 0.26), tinte=C('#54433a'), var=0.5)
    # mantica de rayas sobre el lomo
    for (y0, y1), col, off in (((-0.11, 0.19), '#b3402f', 0.012), ((-0.065, -0.025), '#f0c45a', 0.019), ((0.015, 0.06), '#f6ecd9', 0.019), ((0.1, 0.14), '#3f7a86', 0.019)):
        N_, K_ = 22, max(2, round((y1 - y0) / 0.03))
        v, f = [], []
        for cara_ in (0, 1):
            for i in range(N_ + 1):
                a = math.radians(-72 + 144 * i / N_)
                for j in range(K_ + 1):
                    y = y0 + (y1 - y0) * j / K_
                    d = Vector((math.sin(a), 0, math.cos(a)))
                    p, _, _, _ = ar.ray_cast(Vector((0, y, 0.48)) + d * 1.5, -d)
                    v.append((p or Vector((0, y, 0.48)) + d * 0.18) + d * (off - cara_ * 0.012))
        q = K_ + 1
        o = (N_ + 1) * q
        for i in range(N_):
            for j in range(K_):
                p_ = i * q + j
                f += [[p_, p_ + q, p_ + q + 1, p_ + 1][::-1], [o + p_, o + p_ + q, o + p_ + q + 1, o + p_ + 1]]
        for i in range(N_):
            f += [[i * q, i * q + q, o + i * q + q, o + i * q], [i * q + K_, i * q + q + K_, o + i * q + q + K_, o + i * q + K_][::-1]]
        for j in range(K_):
            f += [[j, j + 1, o + j + 1, o + j][::-1], [N_ * q + j, N_ * q + j + 1, o + N_ * q + j + 1, o + N_ * q + j]]
        m.poner((v, f), FIE, M, tinte=C(col), var=0.5)
    cerrar(e, m)


def buey():
    e, m, M = nuevo('buey', 0.212, 0.17, -0.92, 0.262, SUELO)
    cuerpo = reducir(blob([((0, 0.25, 0.46), (0.21, 0.2, 0.22), None), ((0, 0.0, 0.47), (0.22, 0.27, 0.225), None), ((0, -0.2, 0.54), (0.185, 0.18, 0.2), None),
                           ((0, -0.36, 0.66), (0.13, 0.14, 0.14), None), ((0, -0.46, 0.74), (0.142, 0.13, 0.135), (0.3, 0, 0))], 0.032), 0.8)
    m.poner(cuerpo, FIE, M, tinte=C('#8a5a36'), var=0.5)
    ar = arbol_de(cuerpo)
    hocico = mover(esfera(1, 0.118, 0.085, 0.08, 26, 16), T(0, -0.578, 0.672))
    m.poner(hocico, FIE, M, tinte=C('#f3e6d2'), var=0.5)
    patas(m, M, [(-0.125, -0.19), (0.125, -0.19), (-0.13, 0.25), (0.13, 0.25)], 0.06, 0.4, '#7a4d2d', '#3a2417')
    # manchas crema
    m.poner(parche(ar, (0, 0.14, 0.52), (-1, 0, -0.25), (0, 0, 1), ovalo(0, 0, 0.135, 0.1, 22, 2.3, 0.3), 0.008), FIE, M, tinte=C('#f3e6d2'), var=0.5)
    m.poner(parche(ar, (0, 0.02, 0.52), (1, 0, -0.3), (0, 0, 1), ovalo(0, 0, 0.11, 0.085, 20, 2.3, -0.4), 0.008), FIE, M, tinte=C('#f3e6d2'), var=0.5)
    m.poner(parche(ar, (0, -0.5, 0.82), (0, 1, -0.35), (0, 0, 1), ovalo(0, 0.01, 0.032, 0.062, 18), 0.008), FIE, M, tinte=C('#f3e6d2'), var=0.5)
    for s in (-1, 1):
        # cuernos
        m.poner(tubo(catmull([(s * 0.085, -0.42, 0.84), (s * 0.17, -0.425, 0.875), (s * 0.215, -0.44, 0.945), (s * 0.185, -0.455, 1.03)], 6), [0.03, 0.03, 0.029, 0.028, 0.027, 0.026, 0.025, 0.024, 0.023, 0.022, 0.021, 0.019, 0.017, 0.015, 0.013, 0.011, 0.009, 0.006, 0.003], 12), FIE, M, tinte=C('#f2e2bf'), var=0.5)
        oreja(m, M, (s * 0.12, -0.41, 0.79), (s * 0.275, -0.41, 0.74), 0.045, '#7a4d2d', '#e7b09a')
        p, _, _, _ = ar.ray_cast(Vector((s * 0.075, -2, 0.79)), Vector((0, 1, 0)))
        p = p or Vector((s * 0.075, -0.57, 0.79))
        m.poner(mover(esfera(0.023, seg=14, an=10), Matrix.Translation(p)), CUENTA, M, tinte=C('#1b120e'))
        m.poner(mover(esfera(0.007, seg=6, an=4), Matrix.Translation(p + Vector((-0.006, -0.02, 0.009)))), CUENTA, M, tinte=C('#ffffff'))
        m.poner(mover(esfera(0.015, 1.2, 0.5, 0.9, 8, 6), T(s * 0.042, -0.655, 0.695)), HILO, M, tinte=C('#7c5a45'))
    m.poner(tubo(catmull([(-0.05, -0.652, 0.645), (0, -0.664, 0.63), (0.05, -0.652, 0.645)], 5), 0.0068, 6), HILO, M, tinte=C('#7c5a45'))
    m.poner(tubo(catmull([(0, 0.43, 0.56), (-0.02, 0.5, 0.44), (-0.03, 0.49, 0.27)], 6), 0.018, 8), FIE, M, tinte=C('#7a4d2d'), var=0.5)
    m.poner(esfera(1, 0.034, 0.034, 0.065, 12, 9), FIE, M @ T(-0.03, 0.49, 0.235), tinte=C('#4a2c18'), var=0.5)
    # campana al cuello
    m.poner(tubo([(math.cos(a) * 0.148, -0.335 + math.sin(a) * 0.1, 0.585 + math.sin(a) * 0.075) for a in [TAU * k / 30 for k in range(31)]], 0.0135, 8), HILO, M, tinte=C('#b3402f'), var=0.5)
    m.poner(torno([(0, 0.07), (0.014, 0.068), (0.026, 0.05), (0.032, 0.02), (0.042, 0.0), (0.036, -0.002), (0, 0.006)][::-1], 18), ORO, M @ T(0, -0.452, 0.445), tinte=C('#e9b64a'))
    cerrar(e, m)


def oveja(i, x, y, giro, alto, collar=None):
    e, m, M = nuevo(f'oveja-{i}', x, y, giro, alto, SUELO - 0.002)
    m.poner(esfera(1, 0.2, 0.28, 0.19, 18, 12), RIZO, M @ T(0, 0.06, 0.42), tinte=C('#eadfca'), var=0.5)
    # lana: ricitos redondos repartidos por todo el cuerpo
    N_ = 66
    for k in range(N_):
        t = (k + 0.5) / N_
        fi = math.acos(1 - 2 * t)
        a = math.pi * (1 + 5 ** 0.5) * k
        d = Vector((math.cos(a) * math.sin(fi), math.sin(a) * math.sin(fi), math.cos(fi)))
        if d.y < -0.8 or d.z < -0.82:
            continue
        r = rnd(0.058, 0.076)
        m.poner(esfera(r, 1, 1, 0.92, 8, 5), RIZO, M @ T(0, 0.06, 0.42) @ T(d.x * 0.2, d.y * 0.275, d.z * 0.185) @ R('Z', k), tinte=mezclar(C('#f6eedf'), C('#e9dcc3'), rnd()), var=rnd())
    cab = mover(esfera(1, 0.098, 0.135, 0.11, 22, 15), T(0, -0.31, 0.56) @ R('X', 0.5))
    m.poner(cab, FIE, M, tinte=C('#4b3d37'), var=0.5)
    ar = arbol_de(cab)
    patas(m, M, [(-0.085, -0.1), (0.085, -0.1), (-0.085, 0.2), (0.085, 0.2)], 0.034, 0.32, '#4b3d37', '#2b211d')
    for j in range(7):
        a = TAU * j / 6
        q = (0, -0.24, 0.675) if j == 6 else (math.cos(a) * 0.05, -0.25 + math.sin(a) * 0.045, 0.655)
        m.poner(esfera(0.042, seg=9, an=7), RIZO, M @ T(*q), tinte=C('#f6eedf'), var=rnd())
    for s in (-1, 1):
        oreja(m, M, (s * 0.075, -0.26, 0.6), (s * 0.2, -0.27, 0.555), 0.034, '#4b3d37', '#d99a8c')
        p, _, _, _ = ar.ray_cast(Vector((s * 0.052, -2, 0.585)), Vector((0, 1, 0)))
        p = p or Vector((s * 0.05, -0.42, 0.58))
        m.poner(mover(esfera(0.0225, 1, 0.7, 1, 12, 8), Matrix.Translation(p)), CUENTA, M, tinte=C('#fffdf6'))
        m.poner(mover(esfera(0.0135, 1, 0.7, 1, 10, 7), Matrix.Translation(p + Vector((0, -0.0095, -0.002)))), CUENTA, M, tinte=C('#140d0a'))
    m.poner(tubo(catmull([(-0.028, -0.425, 0.49), (0, -0.437, 0.482), (0.028, -0.425, 0.49)], 4), 0.0055, 6), HILO, M, tinte=C('#e7b3a4'))
    if collar:
        m.poner(tubo([(math.cos(a) * 0.108, -0.215 + math.sin(a) * 0.05, 0.505 + math.sin(a) * 0.1) for a in [TAU * k / 24 for k in range(25)]], 0.013, 7), HILO, M, tinte=C(collar), var=0.5)
        m.poner(esfera(0.028, seg=14, an=10), ORO, M @ T(0, -0.3, 0.405), tinte=C('#e9b64a'))
    cerrar(e, m)


# ---------- Establo ----------
m = Malla('pesebre')


def tronco(a, b, r, mat=MAD_Z, tinte=MAD_O, lados=12):
    """Palo rollizo, con sus nudos."""
    a, b = Vector(a), Vector(b)
    P = [a.lerp(b, i / 8) + Vector((rnd(-1, 1), rnd(-1, 1), rnd(-1, 1))) * r * (0.1 if 0 < i < 8 else 0) for i in range(9)]
    m.poner(tubo(P, [r * (1 + rnd(-0.06, 0.06)) for _ in P], lados, forma=lambda i, g: 1 + 0.05 * math.sin(g * 3 + i)), mat, tinte=tinte, var=rnd())


def hebra(p, d, L, w, arriba=(0, 0, 1), var=None):
    """Una hebra de paja: tirita doblada."""
    d = Vector(d).normalized()
    n_ = (Vector(arriba) - d * Vector(arriba).dot(d)).normalized()
    u = d.cross(n_)
    p = Vector(p)
    v, f = [], []
    for i, (t, k) in enumerate(((0, 0.8), (0.5, 1.0), (1.0, 0.35))):
        c = p + d * (L * t) + n_ * (L * 0.045 * math.sin(math.pi * t))
        v += [c - u * (w * k / 2), c + n_ * (w * 0.32), c + u * (w * k / 2)]
    for i in range(2):
        o = i * 3
        f += [[o, o + 1, o + 4, o + 3][::-1], [o + 1, o + 2, o + 5, o + 4][::-1], [o + 2, o, o + 3, o + 5][::-1]]
    f += [[0, 1, 2], [6, 7, 8][::-1]]
    m.poner((v, f), PAJA, var=rnd() if var is None else var)


def base():
    # tabla ovalada y, encima, el musgo con sus lomitas
    ov = lambda k: [(math.cos(TAU * i / 72) * RX * k, math.sin(TAU * i / 72) * RY * k) for i in range(72)]
    m.poner(poligonal([(0.012, 0.0), (0.0, 0.008), (0.0, 0.02), (0.008, 0.027)], lambda d: ov(1 - d / RX)), MAD_X, tinte=MAD, var=0.4)
    N_, S_ = 16, 64
    v, f = [], []
    for j in range(N_ + 1):
        k = 1 - j / N_
        for i in range(S_):
            a = TAU * i / S_
            x, y = math.cos(a) * RX * 0.975 * k, math.sin(a) * RY * 0.975 * k
            h = SUELO
            orilla = suave((1 - k) / 0.13)
            h = 0.022 + (h - 0.022) * (0.25 + 0.75 * orilla)
            lom = noise.noise(Vector((x * 9, y * 9, 3))) * 0.012 + noise.noise(Vector((x * 24, y * 24, 8))) * 0.005
            plano = suave((abs(x) - 0.3) / 0.12) if y > -0.42 else 1.0  # donde van las figuras, casi plano
            h += lom * (0.25 + 0.75 * plano) * orilla
            v.append(Vector((x * (1 + 0.012 * math.sin(a * 13)), y * (1 + 0.012 * math.sin(a * 17)), h)))
    for j in range(N_):
        for i in range(S_):
            f.append([j * S_ + i, j * S_ + (i + 1) % S_, (j + 1) * S_ + (i + 1) % S_, (j + 1) * S_ + i])
    v += [Vector((math.cos(TAU * i / S_) * RX * 0.97, math.sin(TAU * i / S_) * RY * 0.97, 0.02)) for i in range(S_)]
    o = (N_ + 1) * S_
    for i in range(S_):
        f.append([o + i, o + (i + 1) % S_, (i + 1) % S_, i])
    f.append([o + i for i in range(S_)][::-1])
    m.poner((v, f), MUSGO, var=0.5)
    # matas de musgo por la orilla y detrás
    for k in range(58):
        a = rnd(0, TAU)
        rr = rnd(0.8, 0.95)
        x, y = math.cos(a) * RX * rr, math.sin(a) * RY * rr
        if y < -0.1 and abs(x) < 0.12:
            continue
        r = rnd(0.014, 0.03)
        m.poner(esfera(r, rnd(0.9, 1.3), rnd(0.9, 1.3), rnd(0.6, 0.85), 9, 6), MUSGO, T(x, y, SUELO - 0.004 - 0.02 * max(0, rr - 0.9) * 10), var=rnd())
    # piedritas a los lados del camino
    for k in range(16):
        s = -1 if k % 2 else 1
        y = -0.235 - 0.023 * (k // 2) + rnd(-0.005, 0.005)
        if y < -0.4:
            continue
        m.poner(esfera(rnd(0.008, 0.014), 1.2, 1, 0.7, 9, 6), HIERRO, T(s * (0.078 + rnd(0, 0.012)) + 0.022 * math.sin(y * 11), y, SUELO + 0.003) @ R('Z', rnd(0, 3)), tinte=mezclar(C('#b9ab98'), C('#8d857c'), rnd()))


def establo():
    z0 = SUELO - 0.01
    techo = lambda x: CUMBRE - (CUMBRE - AL) * abs(x) / 0.46
    # pared del fondo, tabla por tabla
    n_ = 13
    for i in range(n_):
        x = -0.36 + 0.72 * (i + 0.5) / n_
        alto = techo(x) - 0.016 - z0
        m.poner(caja(0.72 / n_ - 0.001, 0.016, alto, 0.003, 1), MAD_Z, T(x, 0.295 + rnd(-0.002, 0.002), z0 + alto / 2) @ R('Y', rnd(-0.006, 0.006)), tinte=mezclar(MAD, MAD_O, rnd(0, 0.7)))
    # media pared a los lados
    for s in (-1, 1):
        for k in range(3):
            m.poner(caja(0.014, 0.27, 0.05, 0.003, 1), MAD_Y, T(s * 0.365, 0.16, z0 + 0.04 + k * 0.058) @ R('X', rnd(-0.01, 0.01)), tinte=mezclar(MAD, MAD_O, rnd(0, 0.7)))
    # postes, vigas y la A del frente
    for x in (-0.365, 0.365):
        for y in (0.0, 0.29):
            tronco((x, y, z0), (x, y, techo(x) - 0.012), 0.0185)
        tronco((x, FRENTE_T + 0.03, techo(x) - 0.02), (x, 0.32, techo(x) - 0.02), 0.0145, MAD_Y)
    tronco((0, FRENTE_T + 0.005, CUMBRE - 0.024), (0, FONDO - 0.01, CUMBRE - 0.024), 0.016, MAD_Y)
    for y in (-0.005, 0.28):
        tronco((-0.4, y, AL + 0.03), (0.4, y, AL + 0.03), 0.0165, MAD_X)
        for s in (-1, 1):
            tronco((s * 0.44, y, techo(0.44) - 0.02), (s * 0.005, y, CUMBRE - 0.02), 0.0135, MAD_X)
    tronco((0, -0.005, AL + 0.03), (0, -0.005, CUMBRE - 0.03), 0.0125)
    for s in (-1, 1):
        tronco((s * 0.36, 0.0, AL - 0.075), (s * 0.27, -0.002, AL + 0.025), 0.0105, MAD_X)
    # techo: una lámina debajo y la paja por hileras, de abajo hacia arriba
    ang = math.atan2(CUMBRE - AL, 0.46)
    Ls = math.hypot(0.46, CUMBRE - AL) + 0.02
    for s in (-1, 1):
        u = Vector((s * math.cos(ang), 0, -math.sin(ang)))       # de la cumbre al alero
        nn = Vector((s * math.sin(ang), 0, math.cos(ang)))       # hacia afuera
        for k in range(9):
            d0 = Ls * (k + 0.5) / 9
            c = Vector((0, (FONDO + FRENTE_T) / 2, CUMBRE)) + u * d0 - nn * 0.004
            m.poner(caja(Ls / 9 - 0.003, FONDO - FRENTE_T - 0.02, 0.009, 0.002, 1), MAD_Y, Matrix.Translation(c) @ R('Y', ang * s), tinte=mezclar(MAD_O, MAD, rnd(0, 0.6)))
        filas = 9
        for k in range(filas):
            d0 = Ls * (1 - (k + 1) / filas) - 0.004
            n_h = 46
            for i in range(n_h):
                y = FRENTE_T + (FONDO - FRENTE_T) * (i + 0.5 + rnd(-0.45, 0.45)) / n_h
                p = Vector((0, y, CUMBRE)) + u * (d0 + rnd(-0.006, 0.006)) + nn * (0.011 + rnd(0, 0.005))
                hebra(p, u + Vector((0, rnd(-0.12, 0.12), 0)) + nn * (-0.035 + rnd(-0.03, 0.02)), rnd(0.085, 0.115), rnd(0.012, 0.019), nn)
        # orillas despelucadas, al frente y atrás
        for k in range(26):
            for y, sy in ((FRENTE_T, -1), (FONDO, 1)):
                p = Vector((0, y - sy * 0.012, CUMBRE)) + u * (Ls * rnd(0.02, 0.97)) + nn * rnd(-0.001, 0.009)
                hebra(p, u * rnd(0.5, 1.0) + Vector((0, sy * rnd(0.15, 0.5), 0)), rnd(0.035, 0.06), rnd(0.009, 0.013), nn)
    # caballete: manojos que cabalgan la cumbre, amarrados con cordel
    for k in range(44):
        y = FRENTE_T + (FONDO - FRENTE_T) * (k + 0.5) / 44
        for s in (-1, 1):
            hebra((-s * 0.012, y + rnd(-0.004, 0.004), CUMBRE + 0.026 + rnd(0, 0.004)), (s, rnd(-0.1, 0.1), -0.42), rnd(0.085, 0.11), rnd(0.013, 0.018), (s * 0.3, 0, 1))
    for y in (-0.05, 0.07, 0.19, 0.3):
        P = [(x, y, CUMBRE + 0.034 - abs(x) * 0.5 + 0.004) for x in [-0.085 + 0.17 * i / 14 for i in range(15)]]
        cordel(m, CUERDA, P, 0.0062, 2, 8.0, 5)
    # paja en el piso, más espesa adentro
    for k in range(210):
        a = rnd(0, TAU)
        x, y = rnd(-0.33, 0.33), rnd(-0.06, 0.27)
        if k % 3 == 0:
            x, y = rnd(-0.17, 0.17), rnd(-0.27, -0.05)
        hebra((x, y, SUELO + rnd(0.001, 0.008)), (math.cos(a), math.sin(a), rnd(-0.05, 0.12)), rnd(0.035, 0.07), rnd(0.005, 0.009))
    # fardo de heno, atrás a la derecha, y un rastrillo
    MF = T(0.315, 0.05, SUELO) @ R('Z', 0.2)
    m.poner(caja(0.085, 0.07, 0.075, 0.01, 2, True), PAJA, MF, var=0.45)
    for x in (-0.02, 0.022):
        m.poner(tubo([(x, math.cos(a) * 0.0365, 0.0375 + math.sin(a) * 0.04) for a in [TAU * k / 20 for k in range(21)]], 0.0026, 5), CUERDA, MF, tinte=(0.7, 0.6, 0.5))
    # farol en la viga del frente
    LF = Vector((0, -0.035, AL - 0.04))
    m.poner(tubo([(0, -0.02, AL + 0.032), (0, -0.034, AL + 0.026), (0, -0.035, AL + 0.006)], 0.0026, 6), HIERRO, tinte=C('#3a2f2a'))
    m.poner(torno([(0, 0.046), (0.004, 0.045), (0.008, 0.038), (0.021, 0.026), (0.021, 0.022), (0, 0.022)][::-1], 8), HIERRO, Matrix.Translation(LF), tinte=C('#3a2f2a'), suave=False)
    m.poner(torno([(0, -0.026), (0.02, -0.026), (0.02, -0.02), (0.015, -0.017), (0, -0.017)], 8), HIERRO, Matrix.Translation(LF), tinte=C('#3a2f2a'), suave=False)
    for k in range(4):
        a = TAU * (k + 0.5) / 4
        m.poner(cilindro(0.0016, 0.044, 6), HIERRO, Matrix.Translation(LF) @ T(math.cos(a) * 0.0165, math.sin(a) * 0.0165, -0.02), tinte=C('#3a2f2a'))
    m.poner(esfera(0.0115, 1, 1, 1.35, 14, 10), LUZ_F, Matrix.Translation(LF), tinte=C('#ffcf7a'), var=0.75)
    return LF


CUNA = Matrix.Translation((0, -0.175, SUELO)) @ R('Z', 0.0)


def cuna():
    L_, W_ = 0.15, 0.085
    for s in (-1, 1):
        # patas en X y las tablas inclinadas de los lados
        for k in (-1, 1):
            m.poner(caja(0.011, 0.012, 0.115, 0.002, 1), MAD_Z, CUNA @ T(s * (L_ / 2 - 0.012), 0, 0.05) @ R('X', k * 0.62), tinte=MAD_O)
        for k in range(2):
            m.poner(caja(L_, 0.0085, 0.03, 0.002, 1), MAD_X, CUNA @ T(0, s * (0.024 + k * 0.0165), 0.067 + k * 0.0235) @ R('X', -s * 0.62), tinte=mezclar(MAD, MAD_O, rnd(0, 0.5)))
    for s in (-1, 1):
        cont = [(-0.02, 0.05), (0.02, 0.05), (0.047, 0.097), (-0.047, 0.097)]
        m.poner(placa(cont, 0.008), MAD_Z, CUNA @ T(s * (L_ / 2 - 0.024), 0, 0) @ R('Z', math.pi / 2) @ R('X', math.pi / 2), tinte=MAD)
    m.poner(esfera(1, L_ / 2 - 0.022, 0.034, 0.02, 20, 10), PAJA, CUNA @ T(0, 0, 0.09), var=0.5)
    for k in range(70):
        a = rnd(0, TAU)
        p = CUNA @ Vector((rnd(-0.055, 0.055), rnd(-0.03, 0.03), 0.101 + rnd(-0.002, 0.006)))
        hebra(p, (math.cos(a), math.sin(a) * 0.7, rnd(-0.1, 0.3)), rnd(0.028, 0.05), rnd(0.004, 0.0065))
    for k in range(16):  # las que se salen por el borde
        s = -1 if k % 2 else 1
        p = CUNA @ Vector((rnd(-0.06, 0.06), s * 0.03, 0.102))
        hebra(p, (rnd(-0.6, 0.6), s, rnd(-0.35, 0.1)), rnd(0.026, 0.042), rnd(0.004, 0.006))


def nino():
    """El Niño envuelto en su cobijita (llega el 24)."""
    e = vacio('nino', CUNA @ Vector((0, 0, 0.1)))
    b = Malla('nino-malla')
    M = CUNA @ T(0.008, 0, 0.108) @ R('Z', math.pi / 2) @ R('X', -0.22) @ S(0.118)   # acostado, la cabeza a la izquierda
    # (en su sistema: a lo largo de Y, la cara hacia arriba)
    cuerpo = reducir(blob([((0, -0.28, 0.0), (0.16, 0.2, 0.13), None), ((0, 0.02, 0.02), (0.2, 0.24, 0.155), None)], 0.035), 0.9)
    b.poner(cuerpo, FIE, M, tinte=C('#fbf6ee'), var=0.5)
    for k, y in enumerate((-0.3, -0.16, -0.02)):
        b.poner(tubo([(math.cos(a) * (0.165 + 0.02 * k), y + 0.05 * math.sin(a * 1.0), 0.015 + math.sin(a) * (0.135 + 0.012 * k)) for a in [TAU * i / 28 for i in range(29)]], 0.0125, 7), HILO, M, tinte=C('#9cc3ea'), var=0.5)
    cab = mover(esfera(0.175, 1, 1, 0.97, 28, 18), T(0, 0.33, 0.055))
    b.poner(cab, FIE, M, tinte=PIEL, var=0.5)
    ar = arbol_de(cab)
    en = lambda x, y, off=0.0: (lambda h: h[0] + h[1] * off)(ar.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1))))
    for s in (-1, 1):
        b.poner(tubo([en(s * 0.065 + dx, 0.345 + dy, 0.002) for dx, dy in ((-0.025, 0.004), (-0.012, -0.008), (0.0, -0.012), (0.012, -0.008), (0.025, 0.004))], 0.0065, 6), HILO, M, tinte=C('#3a2417'))
        b.poner(parche(ar, (s * 0.1, 0.295, 0), (0, 0, -1), (0, 1, 0), ovalo(0, 0, 0.032, 0.025, 14), 0.004, 3), FIE, M, tinte=C('#f0988a'), var=0.5)
    b.poner(tubo([en(dx, 0.27 + dy, 0.002) for dx, dy in ((-0.032, 0.008), (-0.016, -0.003), (0, -0.007), (0.016, -0.003), (0.032, 0.008))], 0.006, 6), HILO, M, tinte=C('#a4473f'))
    b.poner(mover(esfera(0.015, seg=10, an=7), Matrix.Translation(en(0, 0.312, 0.003))), FIE, M, tinte=C('#e2a67e'), var=0.5)
    b.poner(tubo(catmull([(-0.02, 0.485, 0.13), (0.015, 0.47, 0.185), (0.03, 0.43, 0.2), (0.0, 0.42, 0.215)], 5), 0.017, 7), FIE, M, tinte=C('#6b4426'), var=0.5)
    # resplandor dorado detrás de la cabeza
    for k in range(9):
        a = math.radians(-80 + 160 * k / 8)
        d = Vector((math.sin(a), math.cos(a), 0))
        c = Vector((0, 0.33, 0.0)) + d * 0.225
        b.poner(caja(0.03, 0.12 if k % 2 == 0 else 0.085, 0.014, 0.004, 1), ORO, M @ Matrix.Translation(c) @ R('Z', -a), tinte=C('#f3c552'))
    b.poner(tubo([(math.sin(a) * 0.2, 0.33 + math.cos(a) * 0.2, 0) for a in [math.radians(-100 + 200 * k / 24) for k in range(25)]], 0.013, 7), ORO, M, tinte=C('#f3c552'))
    o = b.objeto(40, e, e.location)
    o.location = (0, 0, 0)
    FIGURAS.append(o)


# ---------- Estrella de Belén ----------
def estrella():
    c = Vector((0, FRENTE_T - 0.004, CUMBRE + 0.145))
    e = vacio('estrella', c)
    b = Malla('estrella-malla')
    n_, R1, R2, g = 5, 0.098, 0.044, 0.026
    v = [c + Vector((0, -g, 0)), c + Vector((0, g, 0))]
    for i in range(n_ * 2):
        a = math.pi / 2 + math.pi * i / n_
        r = R1 if i % 2 == 0 else R2
        v.append(c + Vector((math.cos(a) * r, 0, math.sin(a) * r)))
    f = []
    for i in range(n_ * 2):
        a, d = 2 + i, 2 + (i + 1) % (n_ * 2)
        f += [[0, d, a], [1, a, d]]
    b.poner((v, f), ORO, tinte=C('#ffd35a'), suave=False, var=0.5)
    o = b.objeto(20, e, c)
    o.location = (0, 0, 0)
    # el alambre que la sostiene va con el techo
    m.poner(tubo([(0, FRENTE_T + 0.02, CUMBRE + 0.01), (0, FRENTE_T + 0.012, CUMBRE + 0.06), c - Vector((0, 0, 0.04))], 0.0032, 6), HIERRO, tinte=C('#8a6a35'))
    return o, c


base()
LF = establo()
cuna()
ob_est, C_EST = estrella()
ob = m.objeto(52)
maria()
jose()
pastor()
mula()
buey()
oveja(0, 0.345, -0.15, -0.95, 0.185, '#b3402f')
oveja(1, 0.225, -0.285, -0.55, 0.15)
oveja(2, -0.215, -0.3, 0.6, 0.142, '#3f7a86')
nino()
bpy.context.view_layer.update()

# ---------- Luces (se hornean) ----------
luz_punto(LF, '#ffb868', 1.5, 0.014)
luz_punto((0, 0.14, AL - 0.02), '#ffb060', 0.9, 0.03)
luz_punto(CUNA @ Vector((0, -0.015, 0.19)), '#ffd08a', 0.5, 0.03)
luz_foco(C_EST + Vector((0, -0.16, 0.04)), (0, -0.17, 0.1), '#ffe2a6', 4.5, 82, 0.04)

for o in (ob, *FIGURAS):
    o.data.calc_loop_triangles()
    print('  ', o.name, len(o.data.loop_triangles), flush=True)
print('triangulos', triangulos(), flush=True)
# Puntos para las lucecitas del alero, en coordenadas del archivo glTF (x, z, -y): las usa nativity() en pieces.js
pts = []
for s in (-1, 1):
    for k in range(5):
        x = s * (0.05 + 0.1 * k)
        pts.append([round(x, 3), round(CUMBRE - (CUMBRE - AL) * abs(x) / 0.46 + 0.012 - 0.012 * (k % 2), 3), round(-FRENTE_T + 0.018, 3)])
print('LUCECITAS', pts, flush=True)
print('ESTRELLA', [round(x, 3) for x in (C_EST.x, C_EST.z, -C_EST.y)], 'CUNA', [0, round(SUELO + 0.1, 3), 0.175], flush=True)

TOMAS = [(0.0, 0.5), (-0.6, 0.35), (2.7, 0.35)]
if VISTA:
    vistas('pes', 0.9, TOMAS, centro=(0, 0, 0.33), radio=2.5, muestras=48)
    vistas('pes-noche', 0.9, [(0.0, 0.4)], centro=(0, 0, 0.33), radio=2.3, muestras=64, noche=True)
    vistas('pes-cerca', 0.9, [(0.0, 0.3), (-0.5, 0.35), (0.55, 0.35)], centro=(0, -0.1, 0.2), radio=1.35, muestras=64)
else:
    todo = [ob, ob_est]
    desplegar(todo, 0.001)
    desplegar(FIGURAS, 0.0012)
    guardar_blend('pesebre')
    ob_nino = FIGURAS[-1]
    e_nino = ob_nino.parent
    e_nino.location.z += 3  # el Niño no está siempre: que no deje su sombra en la cuna
    bpy.context.view_layer.update()
    fin = hornear('pesebre', todo, 2048, luz=True, ao_dist=0.12, sombra=0.42, tam_luz=1024, muestras_luz=1200, tope_luz=1.1)
    e_nino.location.z -= 3
    bpy.context.view_layer.update()
    fin_f = hornear('pesebre-figuras', FIGURAS, 2048, luz=True, ao_dist=0.06, sombra=0.35, tam_luz=1024, muestras_luz=1200, tope_luz=1.1)
    poner_final(todo, fin)
    poner_final(FIGURAS, fin_f)
    exportar('pesebre')
    vistas('pes-final', 0.9, TOMAS, centro=(0, 0, 0.33), radio=2.5, muestras=48)
    vistas('pes-final-noche', 0.9, [(0.0, 0.4)], centro=(0, 0, 0.33), radio=2.3, muestras=64, noche=True)
    vistas('pes-final-cerca', 0.9, [(0.0, 0.3)], centro=(0, -0.1, 0.2), radio=1.35, muestras=64)
