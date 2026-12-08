# Manillas yin-yang (día 10): dos manillas de macramé, una blanca con su esfera negra y una negra con su esfera
# blanca (howlita, con vetas grises). Cada una es un tejido de nudo cobra alrededor de dos hilos de alma, con la
# esfera al frente y el nudo corredizo atrás, de donde salen las dos puntas con su nudito.
#
#   blender -b --factory-startup --python tools/blender/manillas_yin_yang.py [-- --vista | --rapido]
#
# Quedan acostadas una al lado de la otra (la blanca a la izquierda), con las esferas al frente (-Y), como el modelo
# anterior: el juego las escala a 0,8 de ancho y las pone en su cojín (ver `bracelets` en src/collection/pieces.js).
# Nodos: manilla-blanca · manilla-negra (cada una con su esfera).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

empezar(10)

RX, RY = 0.41, 0.44     # radios del recorrido (centro del tejido)
CX = 0.47               # cada manilla a cada lado del centro
W, H = 0.056, 0.036     # ancho y alto del tejido
R_HILO = 0.0068         # grosor del hilo de los nudos
PASO = 0.0122           # un medio nudo cada tanto (cada lado tiene su nudito cada dos)
R_ESFERA = 0.075
LIBRE = 0.012           # hilo pelado entre el último nudo y la esfera
LARGO_NUDO = 0.08       # el nudo corredizo de atrás
BLANCO = hexa('#f7f5f0')[:3]
NEGRO = hexa('#1d1b1f')[:3]


# ---------- Materiales ----------
def m_hilo(n):
    """Hilo encerado: fibra fina, cada medio nudo con su tono y un brillito de cera."""
    p = n.pos
    fibra = n.ruido(p, 900, 3, 0.6)
    hebra = n.ruido(n.escala(p, (1, 1, 2.2)), 320, 2)
    c = n.mult(n.tinte, n.rampa(fibra, [(0.28, 0.84), (0.72, 1.0)]))
    c = n.mult(c, n.mapa(n.var, 0, 1, 0.93, 1.0))
    rug = n.mapa(hebra, 0.3, 0.7, 0.42, 0.6)
    return dict(color=c, rug=rug, altura=n.mate('ADD', fibra, n.mate('MULTIPLY', hebra, 0.6)), fuerza=0.0009)


def m_onix(n):
    """La esfera negra: ónix pulido, con nubes apenas visibles."""
    nube = n.ruido(n.pos, 26, 5, 0.6)
    c = n.rampa(nube, [(0.35, '#0b0a0c'), (0.65, '#1b191d')])
    return dict(color=c, rug=n.mapa(nube, 0.3, 0.7, 0.2, 0.3), altura=nube, fuerza=0.0004)


def m_howlita(n):
    """La esfera blanca: howlita, blanca con unas cuantas vetas grises irregulares, unas gruesas y otras finitas."""
    def ruido_vec(v, escala, det):
        rn = n.nodo('ShaderNodeTexNoise')
        n.une(rn.inputs['Vector'], v)
        rn.inputs['Scale'].default_value = escala
        rn.inputs['Detail'].default_value = det
        return rn.outputs['Color']
    p = n.pos
    q = n.vec('ADD', p, n.escala(n.vec('SUBTRACT', ruido_vec(p, 7, 6), (0.5, 0.5, 0.5)), 0.09))
    borde = n.voronoi(q, 13, 'DISTANCE_TO_EDGE')
    grosor = n.mapa(n.ruido(p, 9, 3), 0.35, 0.7, 0.002, 0.016)       # unas vetas gruesas, otras casi nada
    gruesa = n.mapa(n.mate('DIVIDE', borde, grosor), 0.6, 1.0, 1, 0)
    gruesa = n.mate('MULTIPLY', gruesa, n.mapa(n.ruido(p, 5, 2), 0.38, 0.55, 0, 1))  # algunas se pierden
    q2 = n.vec('ADD', q, n.escala(n.vec('SUBTRACT', ruido_vec(p, 22, 3), (0.5, 0.5, 0.5)), 0.03))
    fina = n.mapa(n.voronoi(q2, 31, 'DISTANCE_TO_EDGE'), 0.0, 0.009, 0.5, 0)
    fina = n.mate('MULTIPLY', fina, n.mapa(n.ruido(p, 8, 2), 0.4, 0.6, 0, 1))
    vena = n.mate('MAXIMUM', gruesa, fina)
    nube = n.ruido(p, 16, 4)
    base = n.rampa(nube, [(0.35, '#ebe8e3'), (0.7, '#f8f7f4')])
    c = n.mezcla(n.mate('MULTIPLY', vena, 0.85), base, n.rampa(gruesa, [(0.2, '#8d8883'), (0.9, '#56514d')]))
    return dict(color=c, rug=n.mapa(vena, 0, 1, 0.28, 0.42), altura=n.mate('MULTIPLY', vena, -1), fuerza=0.0005)


HILO = material('hilo', m_hilo, 0.0025)
ONIX = material('onix', m_onix, 0)
HOWLITA = material('howlita', m_howlita, 0)


# ---------- Formas ----------
def lazo(puntos, r, lados=5):
    """Tubo cerrado (un aro de hilo) que pasa por los puntos."""
    P = [Vector(p) for p in puntos]
    n = len(P)
    v, f = [], []
    for i in range(n):
        t = (P[(i + 1) % n] - P[i - 1]).normalized()
        c = sum(P, Vector()) / n
        nor = (P[i] - c)
        nor = (nor - t * nor.dot(t)).normalized()
        bi = t.cross(nor)
        for k in range(lados):
            a = TAU * k / lados
            v.append(P[i] + (nor * math.cos(a) + bi * math.sin(a)) * r)
    for i in range(n):
        for k in range(lados):
            i2, k2 = (i + 1) % n, (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, i2 * lados + k2, i2 * lados + k])
    return v, f


def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


class Recorrido:
    """El óvalo de la manilla, medido por largo (s = 0 en la esfera, al frente)."""

    def __init__(self, cx):
        self.cx = cx
        pts = [self._xy(TAU * i / 2000) for i in range(2001)]
        self.largos = [0.0]
        for a, b in zip(pts, pts[1:]):
            self.largos.append(self.largos[-1] + (b - a).length)
        self.L = self.largos[-1]

    def _xy(self, t):
        a = -math.pi / 2 + t  # empieza al frente (-Y) y da la vuelta en sentido contrario al reloj
        return Vector((self.cx + RX * math.cos(a), RY * math.sin(a), 0))

    def _t(self, s):
        s %= self.L
        lo, hi = 0, len(self.largos) - 1
        while hi - lo > 1:
            m = (lo + hi) // 2
            if self.largos[m] <= s:
                lo = m
            else:
                hi = m
        k = (s - self.largos[lo]) / max(1e-9, self.largos[hi] - self.largos[lo])
        return TAU * (lo + k) / 2000

    def altura(self, s):
        """Centro del tejido: acostado en la mesa, pero sube hacia el centro de la esfera y en el nudo corredizo."""
        d = min(s % self.L, self.L - s % self.L)  # distancia a la esfera
        sube = (R_ESFERA - H / 2) * (1 - suave((d - R_ESFERA) / 0.32))
        d2 = abs(s % self.L - self.L / 2)          # distancia al nudo corredizo
        sube += H * 0.3 * (1 - suave((d2 - LARGO_NUDO / 2) / 0.1))
        return H / 2 + sube

    def marco(self, s):
        """Centro, adelante (tangente), afuera y arriba en el punto s."""
        t = self._t(s)
        p = self._xy(t)
        p.z = self.altura(s)
        e = 0.002
        q = self._xy(self._t(s + e))
        q.z = self.altura(s + e)
        o = self._xy(self._t(s - e))
        o.z = self.altura(s - e)
        T = (q - o).normalized()
        U = T.cross(Vector((0, 0, 1))).normalized()
        V = U.cross(T).normalized()
        return p, T, U, V


def barrido(pts, ancho_eje, r_ancho, r_alto, lados=6, tapas=True):
    """Tubo de sección ovalada: r_ancho a lo largo de ancho_eje (el largo de la manilla) y r_alto de través."""
    n = len(pts)
    v, f = [], []
    for i in range(n):
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        A = (ancho_eje - t * ancho_eje.dot(t)).normalized()
        B = t.cross(A)
        for k in range(lados):
            a = TAU * k / lados
            v.append(pts[i] + A * (math.cos(a) * r_ancho[i]) + B * (math.sin(a) * r_alto[i]))
    for i in range(n - 1):
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, (i + 1) * lados + k2, (i + 1) * lados + k])
    if tapas:
        f.append(list(range(lados))[::-1])
        f.append([(n - 1) * lados + k for k in range(lados)])
    return v, f


# El lóbulo de un medio nudo visto de frente (u: de través, del centro al borde; v: alto), en fracciones de
# medio ancho y medio alto. Arranca arriba pasado el centro, da la vuelta por el borde y vuelve por debajo.
LOBULO = [(-0.3, 0.55), (0.15, 0.98), (0.6, 0.95), (0.93, 0.62), (1.04, 0.0), (0.93, -0.62), (0.6, -0.95), (0.15, -0.98), (-0.3, -0.55)]
GORDO = [0.85, 1.02, 1.1, 1.24, 1.36, 1.24, 1.1, 1.02, 0.85]   # más gordo en el borde, donde queda el nudo


def medio_nudo(m, rec, s, k, tinte, a=W / 2, b=H / 2, r=R_HILO):
    """Un medio nudo cobra: el hilo da la vuelta por un borde (ahí se ve el nudito) y el siguiente por el otro."""
    p, Tg, U, V = rec.marco(s)
    lado = 1 if k % 2 == 0 else -1
    a_, b_ = a - r * 0.9, b - r * 0.55
    pts = []
    for j, (u, v) in enumerate(LOBULO):
        # arriba va un poquito adelante y abajo un poquito atrás: el hilo cruza en diagonal
        pts.append(p + U * (lado * u * a_) + V * (v * b_) + Tg * (v * PASO * 0.18))
    m.poner(barrido(pts, Tg, [r * 1.3 * g for g in GORDO], [r * 1.08 * g for g in GORDO]), HILO, tinte=tinte)


def alma(m, rec, s0, s1, tinte, abre=0.0):
    """Los dos hilos de alma por dentro del tejido (y pelados donde no hay nudos)."""
    n = max(2, int(abs(s1 - s0) / 0.012))
    for lado in (-1, 1):
        pts = []
        for i in range(n + 1):
            p, Tg, U, V = rec.marco(s0 + (s1 - s0) * i / n)
            pts.append(p + U * lado * (W * 0.16 + abre))
        m.poner(tubo(pts, R_HILO * 0.75, 6, tapas=False), HILO, tinte=tinte)


def manilla(nombre, cx, hilo, piedra):
    rec = Recorrido(cx)
    m = Malla(nombre)
    L = rec.L
    ini = R_ESFERA + LIBRE                 # el tejido empieza después de la esfera…
    fin = L - (R_ESFERA + LIBRE)           # …y termina antes de volver a ella
    atras0 = L / 2 - LARGO_NUDO / 2
    atras1 = L / 2 + LARGO_NUDO / 2

    # Tejido de los dos lados, hasta el nudo corredizo
    for s0, s1 in ((ini, atras0), (atras1, fin)):
        cuantos = int((s1 - s0) / PASO)
        paso = (s1 - s0) / cuantos
        for k in range(cuantos + 1):
            medio_nudo(m, rec, s0 + k * paso, k, hilo)
        alma(m, rec, s0 - 0.004, s1 + 0.004, hilo)

    # Hilo pelado que entra a la esfera, a cada lado
    for s0, s1 in ((R_ESFERA * 0.6, ini + 0.006), (fin - 0.006, L - R_ESFERA * 0.6)):
        alma(m, rec, s0, s1, hilo)

    # El nudo corredizo: más grueso, porque abraza los dos extremos
    cuantos = int(LARGO_NUDO / PASO)
    paso = LARGO_NUDO / cuantos
    for k in range(cuantos + 1):
        medio_nudo(m, rec, atras0 + k * paso, k, hilo, a=W / 2 * 1.22, b=H / 2 * 1.55)
    # Por dentro pasan los dos extremos, uno al lado del otro
    alma(m, rec, atras0 - 0.01, atras1 + 0.01, hilo, abre=W * 0.12)

    # Las dos puntas: salen del nudo corredizo, una por cada lado, y terminan en un nudito
    for lado, s_sale, sentido in ((-1, atras1, 1), (1, atras0, -1)):
        pts = []
        for i in range(9):
            u = i / 8
            p, Tg, U, V = rec.marco(s_sale + sentido * (0.004 + u * 0.06))
            # se acuestan al lado del tejido, ya en la mesa, y se abren un poquito
            p = p + U * lado * (W * 0.62 + 0.014 * u * u)
            p.z = H / 2 * (1 - u) + R_HILO * 1.1 * u + (rec.altura(s_sale) - H / 2) * (1 - u)
            pts.append(p)
        for h in (-1, 1):
            p0, Tg0, U0, V0 = rec.marco(s_sale)
            m.poner(tubo([q + U0 * h * R_HILO * 0.8 for q in pts], R_HILO * 0.8, 6), HILO, tinte=hilo)
        punta = pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.008
        m.poner(mover(esfera(R_HILO * 1.9, seg=12, an=7), T(*punta)), HILO, tinte=hilo)

    # La esfera, ensartada en el hilo
    p, Tg, U, V = rec.marco(0)
    p.z = R_ESFERA
    giro = Matrix((U, Tg, V)).transposed().to_4x4()
    m.poner(mover(esfera(R_ESFERA, seg=40, an=20), T(*p) @ giro), piedra, var=0.5)
    return m.objeto(angulo=None)


ob_blanca = manilla('manilla-blanca', -CX, BLANCO, ONIX)
ob_negra = manilla('manilla-negra', CX, NEGRO, HOWLITA)
print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas('manillas', 0.2, [(0.0, 1.45), (-0.35, 0.55), (0.6, 0.4)], centro=(0, 0, 0.05), radio=2.6)
    vistas('manillas-cerca', 0.2, [(-0.2, 0.5)], centro=(CX, -RY + 0.05, 0.06), radio=0.75)
    vistas('manillas-nudo', 0.2, [(2.9, 0.6)], centro=(-CX, RY, 0.03), radio=0.6)
else:
    objs = [ob_blanca, ob_negra]
    desplegar(objs, margen=0.0015)
    guardar_blend('manillas-yin-yang')
    fin = hornear('manillas-yin-yang', objs, 2048, luz=False, ao_dist=0.03, sombra=0.5)
    poner_final(objs, fin)
    exportar('manillas-yin-yang')
    vistas('manillas-final', 0.2, [(0.0, 1.45), (-0.35, 0.55)], centro=(0, 0, 0.05), radio=2.6)
    vistas('manillas-final-cerca', 0.2, [(-0.2, 0.5)], centro=(CX, -RY + 0.05, 0.06), radio=0.75)
