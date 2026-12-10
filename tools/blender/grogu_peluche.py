# Grogu de peluche (día 21): felpa verde menta, orejotas con el centro rosado, ojos negros grandes y brillantes,
# arruguitas bordadas en la frente, y su batica color salmón con cuello y puños de borrego blanco.
# Nodos: grogu (todo horneado en una sola textura).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from personajes import *
from mathutils import noise

empezar(21)


def felpa(n):
    """Felpa de peluche (minky): pelito cortico y suave, con arruguitas; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 360, 3, 0.6)                       # el pelito
    g = n.ruido(p, 9, 3)                              # la felpa peinada distinto
    w = n.ruido(n.escala(p, (1, 1, 0.7)), 20, 3)      # arruguitas del relleno
    c = n.mezcla(n.mapa(g, 0.35, 0.65), n.hsv(n.tinte, v=0.95), n.hsv(n.tinte, s=0.95, v=1.05))
    c = n.mezcla(n.mapa(f, 0.3, 0.7, 0.09, 0), c, n.hsv(n.tinte, s=1.05, v=0.85))
    c = n.mezcla(n.mapa(n.ao(0.07, 10), 0.88, 0.3, 0, 0.6), c, n.hsv(n.tinte, s=1.2, v=0.5))
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.012), 0.28), c, n.hsv(n.tinte, s=0.85, v=1.22))
    return dict(color=c, rug=0.92, altura=n.mate('ADD', n.mate('MULTIPLY', f, 0.25), w), fuerza=0.003)


def borrego_claro(n):
    """Borrego blanco de peluche: ricitos con sombras suaves (que no se vea gris)."""
    p = n.pos
    d = n.ruido(p, 16, 3)
    q = n.vec('ADD', p, n.escala(n.comb(n.mate('SUBTRACT', d, 0.5), n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (3, 5, 1)), 16, 3), 0.5), 0), 0.09))
    v1 = n.voronoi(q, 30, 'F1')
    v2 = n.voronoi(q, 70, 'F1')
    h = n.mate('ADD', n.mate('SUBTRACT', 1.0, v1), n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, v2), 0.5))
    f = n.ruido(p, 240, 3)
    c = n.mezcla(n.mapa(h, 0.7, 1.25), n.hsv(n.tinte, s=1.3, v=0.95), n.tinte)
    c = n.mezcla(n.mapa(f, 0.5, 0.7, 0, 0.3), c, n.hsv(n.tinte, s=0.6, v=1.04))
    c = n.mezcla(n.mapa(n.ao(0.05, 10), 0.8, 0.25, 0, 0.35), c, n.hsv(n.tinte, s=2.0, v=0.8))
    return dict(color=c, rug=0.96, altura=n.mate('ADD', h, n.mate('MULTIPLY', f, 0.15)), fuerza=0.011)


FELPA = material('felpa', felpa, 0.0)
BORREGO = material('borrego', borrego_claro, 0.0)
OJO = material('ojo', liso(0.05, var=0.0, hueco=0.0), 0.0)
HILO = material('hilo', liso(0.7, var=0.15, grano=400, hueco=0.25), 0.0)

MENTA = C('#8fcfb5')
MENTA_HILO = C('#76a896')
SALMON = C('#f08a68')
ROSA = C('#f6c3c3')
BLANCO = C('#ffffff')

m = Malla('grogu')

# ---------- La batica (salmón), con la base aplanada donde se sienta ----------
v, f = blob([
    ((0, 0.01, 0.12), (0.29, 0.25, 0.13), None),
    ((0, 0.0, 0.3), (0.255, 0.22, 0.18), None),
    ((0, 0.0, 0.46), (0.185, 0.16, 0.11), None),
], 0.007)
v = [Vector((p.x, p.y, max(0.0, p.z))) for p in v]
CUERPO = reducir((v, f), 0.45)
m.poner(CUERPO, FELPA, tinte=SALMON, var=0.3)
cuerpo = Cara(CUERPO)
# costura del frente, de arriba abajo, y el ruedo
m.poner(cuerpo.linea([(0.0, 0.5), (0.004, 0.38), (0.0, 0.24), (-0.003, 0.1), (0.0, 0.012)], 0.0034, -0.0006, 8, 8, 0.6), FELPA, tinte=C('#e98e6e'), var=0.3)

# ---------- Cabeza y orejas, de una sola pieza ----------
HZ = 0.11   # la cabeza va sobre la batica, que ahora es más alta
OREJA = []
for s in (-1, 1):
    for i in range(9):
        t = i / 8
        x = s * (0.19 + 0.33 * t)
        z = HZ + 0.695 + 0.045 * t - 0.03 * math.sin(math.pi * t)  # se cae un poquito y levanta la punta
        y = 0.012 + 0.03 * t
        OREJA.append(((x, y, z), (0.08 * (1 - 0.55 * t), 0.028 * (1 - 0.45 * t), 0.1 * (1 - 0.8 * t) + 0.008), (0.0, s * 0.12, -s * 0.06)))
CABEZA = reducir(blob([
    ((0, 0.0, HZ + 0.655), (0.235, 0.2, 0.195), None),     # cráneo
    ((0, -0.03, HZ + 0.585), (0.165, 0.135, 0.085), None),  # cachetes y barbilla
] + OREJA, 0.006), 0.5)
m.poner(CABEZA, FELPA, tinte=MENTA, var=0.5)
cara = Cara(CABEZA)

# centro rosado de las orejas (se ve de frente)
for s in (-1, 1):
    cont = []
    for i in range(40):
        a = TAU * i / 40
        t = 0.5 + 0.5 * math.cos(a)                    # 0 junto a la cabeza, 1 en la punta
        x = s * (0.25 + 0.24 * t)
        z = HZ + 0.702 + 0.03 * t - 0.022 * math.sin(math.pi * t) + math.sin(a) * 0.058 * (1 - t) ** 0.8
        cont.append((x, z))
    m.poner(cara.calca(densificar(cont, 0.008), 0.0016, 0.0016, 7), FELPA, tinte=ROSA, var=0.7)

# ---------- Ojos negros grandes, con sus brillos ----------
OJOS = [(-0.094, HZ + 0.668, 0.22), (0.094, HZ + 0.668, -0.22)]   # (x, z, inclinación)
for (x, z, inc) in OJOS:
    rx, rz = 0.058, 0.047
    domo = lambda a, b, x=x, z=z: 0.0015 + 0.006 * max(0.0, 1 - ((a - x) / rx) ** 2 - ((b - z) / rz) ** 2)
    m.poner(cara.calca(ovalo(x, z, rx, rz, 56, 2.0, inc), borde=0.003, fn=domo, anillos=12), OJO, tinte=C('#141416'), var=0.0)
    m.poner(cara.calca(ovalo(x + 0.02, z + 0.014, 0.014, 0.012, 28), borde=0.0005, fn=lambda a, b: domo(a, b) + 0.0008, anillos=5), OJO, tinte=C('#ffffff'), var=0.0)
    m.poner(cara.calca(ovalo(x - 0.022, z - 0.016, 0.0055, 0.005, 18), borde=0.0005, fn=lambda a, b: domo(a, b) + 0.0008, anillos=3), OJO, tinte=C('#f2f2f2'), var=0.0)
    # párpado de arriba, cosido
    arco = []
    for a in range(20, 165, 12):
        u, w = rx * 1.08 * math.cos(math.radians(a)), rz * 1.16 * math.sin(math.radians(a))
        arco.append((x + u * math.cos(inc) - w * math.sin(inc), z + u * math.sin(inc) + w * math.cos(inc)))
    m.poner(cara.linea(arco, 0.0032, 0.0012, 3, 8, 0.3), HILO, tinte=MENTA_HILO)

# ---------- Arruguitas bordadas en la frente, naricita y sonrisa ----------
ARRUGAS = [
    [(-0.165, 0.705), (-0.13, 0.728), (-0.09, 0.735), (-0.05, 0.725)],     # cejas
    [(0.165, 0.705), (0.13, 0.728), (0.09, 0.735), (0.05, 0.725)],
    [(-0.035, 0.735), (-0.04, 0.77), (-0.036, 0.8), (-0.03, 0.825)],       # la «U» del medio
    [(0.035, 0.735), (0.04, 0.77), (0.036, 0.8), (0.03, 0.825)],
    [(-0.07, 0.83), (-0.02, 0.845), (0.02, 0.845), (0.07, 0.83)],
    [(-0.15, 0.77), (-0.115, 0.785), (-0.08, 0.79)],                        # arruguitas de los lados
    [(0.15, 0.77), (0.115, 0.785), (0.08, 0.79)],
]
for a in ARRUGAS:
    m.poner(cara.linea([(x, z + HZ) for x, z in a], 0.0032, 0.0006, 7, 8, 0.4), HILO, tinte=MENTA_HILO)
PN, NN = cara.en(0, HZ + 0.628)
m.poner(esfera(1, 0.026, 0.014, 0.016, 24, 14), FELPA, T(*(PN - NN * 0.004)), tinte=MENTA, var=0.5)
for s in (-1, 1):
    q, _ = cara.en(s * 0.008, HZ + 0.622)
    m.poner(esfera(1, 0.0032, 0.002, 0.0026, 10, 6), HILO, T(*q), tinte=C('#5f8f7c'))
m.poner(cara.linea([(x, z + HZ) for x, z in [(-0.034, 0.6), (-0.018, 0.588), (0.0, 0.585), (0.018, 0.588), (0.034, 0.6)]], 0.003, 0.0004, 7, 8, 0.4), HILO, tinte=C('#5f8f7c'))


# ---------- Cuello y puños de borrego (ricitos de verdad en la forma) ----------
def borrego_anillo(R_, r, M, seg=56, lados=14, rizo=0.22):
    v, f = anillo(R_, r, seg, lados)
    out = []
    for p in v:
        c = Vector((p.x, p.y, 0)).normalized() * R_
        d = p - c
        k = 1 + rizo * (noise.noise(p * (34 / max(R_, 0.06) * 0.17)) + 0.4 * noise.noise(p * 90))
        out.append(c + d * k)
    return out, f


m.poner(borrego_anillo(0.172, 0.066, None, 64, 16), BORREGO, T(0, -0.004, 0.535) @ R('X', -0.16), tinte=BLANCO, var=0.2)

# ---------- Bracitos: manga, puño de borrego y manito verde ----------
for s in (-1, 1):
    P = catmull([(s * 0.18, 0.0, 0.485), (s * 0.258, -0.04, 0.39), (s * 0.29, -0.1, 0.3)], 6)
    m.poner(tubo(P, [0.068 - 0.006 * i / (len(P) - 1) for i in range(len(P))], 20), FELPA, tinte=SALMON, var=0.3)
    d = (P[-1] - P[-2]).normalized()
    Mp = Matrix.Translation(P[-1] + d * 0.004) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    v, f = borrego_anillo(0.062, 0.026, None, 40, 10, 0.24)
    m.poner((v, f), BORREGO, Mp, tinte=BLANCO, var=0.2)
    mano = reducir(blob([((0, 0, 0.06), (0.044, 0.036, 0.058), None), ((s * -0.034, -0.014, 0.04), (0.017, 0.016, 0.03), (0, s * -0.5, 0))], 0.004), 0.5)
    m.poner(mano, FELPA, Mp, tinte=MENTA, var=0.5)

ob = m.objeto(40)
bb = [min(p[i] for p in m.v) for i in range(3)], [max(p[i] for p in m.v) for i in range(3)]
print('caja', [round(a, 3) for a in bb[0]], [round(a, 3) for a in bb[1]], flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.1), (0.6, 0.25), (2.8, 0.2)]
if VISTA:
    vistas('grogu', 1.0, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.5), radio=2.7)
    vistas('grogu-cara', 0.9, [(0.25, 0.1)], lado=640, muestras=48, centro=(0, -0.1, 0.77), radio=1.0)
else:
    desplegar([ob], 0.0012)
    guardar_blend('grogu-peluche')
    fin = hornear('grogu-peluche', [ob], 2048, luz=False, ao_dist=0.08, sombra=0.45)
    poner_final([ob], fin)
    exportar('grogu-peluche')
    vistas('grogu-final', 1.0, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.5), radio=2.7)
    vistas('grogu-final-cara', 0.9, [(0.25, 0.1)], lado=640, muestras=48, centro=(0, -0.1, 0.77), radio=1.0)
