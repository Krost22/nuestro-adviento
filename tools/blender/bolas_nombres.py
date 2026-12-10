# Bolas plateadas con nombres (día 2): cuatro bolas de navidad de plata espejo, apiladas (tres abajo y una
# encima), cada una con su coronita, su argollita y un nombre escrito a mano en escarcha blanca.
# Nodos: bolas (todo lo horneado) · nombres (los cuatro nombres, con su propia textura para que se lean nítidos).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from materas import *

empezar(2)
R_ = 0.22   # radio de cada bola
TRI = 0.44  # lado del triángulo de las tres de abajo (se tocan)
d_ = TRI / math.sqrt(3)
ARRIBA = math.sqrt((2 * R_) ** 2 - d_ ** 2)


def m_plata(n):
    """Plata espejo, con un velo muy suave para que no sea un espejo perfecto."""
    p = n.pos
    f = n.ruido(p, 6, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#d7dbe2', '#eceff4')
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.07, 0.13), metal=1.0, altura=f, fuerza=0.0003)


def m_corona(n):
    """La coronita: metal plateado un poco más opaco, con estrías."""
    p = n.pos
    f = n.ruido(p, 120, 3)
    c = n.mezcla(n.mapa(n.ao(0.01, 8), 0.9, 0.4, 0, 0.6), '#c9ced6', '#6d727b')
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.22, 0.34), metal=1.0, altura=f, fuerza=0.0004)


PLATA = material('plata', m_plata, 0.0)
CORONA = material('corona', m_corona, 0.002)

# centros: tres abajo (dos al frente y una atrás) y una encima
BOLAS = [
    # centro, hacia dónde mira el nombre, hacia dónde sale la coronita
    (Vector((0, 0, R_ + ARRIBA)), Vector((0, -1, 0.42)), Vector((0.08, 0.15, 1))),                 # Alfonso, la de arriba
    (Vector((-TRI / 2, -d_ / 2, R_)), Vector((-0.42, -0.9, 0.12)), Vector((-0.8, 0.42, 0.55))),  # Valentina
    (Vector((TRI / 2, -d_ / 2, R_)), Vector((0.42, -0.9, 0.12)), Vector((0.8, 0.42, 0.55))),     # Claudia
    (Vector((0, d_, R_)), Vector((0, 1, 0.2)), Vector((0.55, 0.62, 0.65))),                       # Eduardo, la de atrás
]

m = Malla('bolas')
for c, _, arriba in BOLAS:
    m.poner(esfera(R_, 1, 1, 1, 64, 40), PLATA, T(*c), var=rnd())
    q = Vector((0, 0, 1)).rotation_difference(arriba.normalized()).to_matrix().to_4x4()
    M = T(*c) @ q @ T(0, 0, R_ - 0.012)
    # coronita estriada: un cilindro con canales y el borde de abajo abierto en puntas
    perfil = [(0, 0.05), (0.034, 0.05), (0.043, 0.046), (0.047, 0.036), (0.047, 0.006), (0.052, 0.0), (0.044, -0.006)]
    v, f = torno(perfil, 48)
    v = [Vector((p.x * (1 - 0.06 * (0.5 + 0.5 * math.cos(16 * math.atan2(p.y, p.x)))), p.y * (1 - 0.06 * (0.5 + 0.5 * math.cos(16 * math.atan2(p.y, p.x)))), p.z)) for p in v]
    m.poner((v, f), CORONA, M, var=rnd())
    # argollita de alambre
    m.poner(anillo(0.02, 0.0042, 28, 8), CORONA, M @ T(0, 0, 0.066) @ R('X', math.pi / 2), var=rnd())
    # el alambre que la sujeta (dos patitas que entran a la corona)
    for s in (-1, 1):
        m.poner(tubo([(s * 0.012, 0, 0.044), (s * 0.016, 0, 0.052)], 0.0028, 6), CORONA, M, var=rnd())
ob = m.objeto(40)

# ---------- Los nombres ----------
NOMBRES_MAT = material_calcomania('nombres', calcomania_png('nombres'), rug=0.5)
LON = 1.0                      # media anchura del nombre, en radianes alrededor de la bola
LAT = LON * (256 / 1024)       # media altura (la imagen de cada nombre es de 1024 × 256)
P, uv, f = [], [], []
nu, nv = 40, 12
for k, (c, hacia, _) in enumerate(BOLAS):
    fw = hacia.normalized()
    der = fw.cross(Vector((0, 0, 1))).normalized() * -1
    if der.length < 0.5:
        der = Vector((1, 0, 0))
    up = der.cross(fw).normalized() * -1
    base = len(P)
    for j in range(nv + 1):
        la = -LAT + 2 * LAT * j / nv
        for i in range(nu + 1):
            lo = -LON + 2 * LON * i / nu
            d = fw * (math.cos(la) * math.cos(lo)) + der * (math.cos(la) * math.sin(lo)) + up * math.sin(la)
            P.append(c + d * (R_ + 0.0012))
            uv.append((i / nu, 1 - (k + 1 - j / nv) * 0.25))
    for j in range(nv):
        for i in range(nu):
            a = base + j * (nu + 1) + i
            f.append([a, a + 1, a + nu + 2, a + nu + 1])
ob_n = objeto_uv('nombres', P, f, uv, NOMBRES_MAT)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.2), (0.8, 0.4), (3.0, 0.3)]
if VISTA:
    vistas('bolas', 0.92, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.42), radio=2.5)
else:
    desplegar([ob], 0.0012)
    guardar_blend('bolas-plateadas')
    ob_n.hide_render = True
    fin = hornear('bolas-plateadas', [ob], 2048, luz=False, ao_dist=0.08, sombra=0.35)
    ob_n.hide_render = False
    poner_final([ob], fin)
    exportar('bolas-plateadas')
    vistas('bolas-final', 0.92, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.42), radio=2.5)
