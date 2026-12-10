# Manillas yin-yang (día 10): dos manillas de macramé, una blanca con su esfera negra y una negra con su esfera
# blanca (howlita, con vetas grises). Cada una es un tejido de nudo cobra alrededor de dos hilos de alma, con la
# esfera al frente y el nudo corredizo atrás, de donde salen las dos puntas con su nudito.
#
#   blender -b --factory-startup --python tools/blender/manillas_yin_yang.py [-- --vista | --rapido]
#
# Quedan acostadas una al lado de la otra (la blanca a la izquierda), con las esferas al frente (-Y), como el modelo
# anterior: el juego las escala a 0,8 de ancho y las pone en su cojín (ver `bracelets` en src/collection/pieces.js).
# Nodos: manilla-blanca · manilla-negra (cada una con su esfera). El tejido está en macrame.py.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from macrame import *

empezar(10)

RX, RY = 0.41, 0.44     # radios del recorrido (centro del tejido)
CX = 0.47               # cada manilla a cada lado del centro
R_ESFERA = 0.075
LIBRE = 0.012           # hilo pelado entre el último nudo y la esfera
BLANCO = hexa('#f7f5f0')[:3]
NEGRO = hexa('#1d1b1f')[:3]


# ---------- Materiales ----------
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
        tejer(m, rec, s0, s1, hilo, HILO)

    # Hilo pelado que entra a la esfera, a cada lado
    for s0, s1 in ((R_ESFERA * 0.6, ini + 0.006), (fin - 0.006, L - R_ESFERA * 0.6)):
        alma(m, rec, s0, s1, hilo, HILO)

    nudo_corredizo(m, rec, atras0, atras1, hilo, HILO)

    # Las dos puntas, cada una con su nudito
    def nudito(m, punta, d):
        m.poner(mover(esfera(R_HILO * 1.9, seg=12, an=7), T(*(punta + d * 0.008))), HILO, tinte=hilo)
    puntas(m, rec, atras0, atras1, (hilo, hilo), HILO, nudito)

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
