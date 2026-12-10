# Flor con osito (día 17): un girasol tejido a crochet que en vez de semillas tiene la carita de un osito café
# (orejitas, hocico color crema, nariz bordada y ojitos de botón negro), con los pétalos amarillos alrededor, el
# cáliz verde atrás, y el tallo verde con dos hojas a media altura.
#
#   blender -b --factory-startup --python tools/blender/oso_flor.py [-- --vista]
#
# La flor mira al frente (-Y), un poquito hacia arriba; el tallo arranca en Z = 0 (el juego la siembra en su
# matera: ver flowerBear en src/collection/pieces.js). Nodo: oso-flor.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tejidos import *
from personajes import liso

empezar(17)

LANA = material('lana', lana(1.0, 1.0, relieve=0.0016, fibra=900), 0.0)
BOTON = material('boton', liso(0.08, 0.0, 0.04), 0.0004)
CAFE = C('#6a2219')
CREMA = C('#f2ebdf')
AMARILLO = C('#fcd03c')
VERDE = C('#1b9550')
CENTRO = Vector((0, -0.012, 0.88))   # el centro de la carita
MIRA = math.radians(12)              # la flor mira un poquito hacia arriba
M_FLOR = T(*CENTRO) @ R('X', -MIRA)

m = MallaT('oso-flor')


def tejido(parte, M, tinte, var=0.25):
    m.poner(mover_coords(parte, M), LANA, tinte=tinte, var=var, coords=parte[2])


# ---------- La flor ----------
# pétalos: dos vueltas de pétalos ovalados, un poco ahuecados y ondulados, como un volante de crochet
for vuelta, (n_, largo, ancho, dist, atras, gira) in enumerate(((12, 0.08, 0.046, 0.122, 0.024, 0.0), (12, 0.066, 0.042, 0.11, 0.01, 0.5))):
    for i in range(n_):
        a = TAU * (i + gira) / n_
        p = bolita(ancho, 0.011, largo / 2, punto=0.009, vuelta=0.008, seg=28, an=18,
                   forma=lambda t, a_: 1 - 0.25 * max(0.0, t - 0.6) / 0.4)
        ondula = 0.4 * math.sin(i * 2.3 + vuelta)
        M = M_FLOR @ R('Y', -a) @ T(0, atras, dist) @ R('X', -0.3 - 0.12 * vuelta + 0.12 * math.sin(i * 1.7)) @ R('Y', ondula)
        tejido(p, M, mezclar(AMARILLO, C('#f6c437'), 0.4 * (i % 2)), 0.4)
# el cáliz: un disco verde atrás, donde se agarra el tallo
caliz = bolita(0.112, 0.112, 0.03, punto=0.012, vuelta=0.011, seg=48, an=24)
tejido(caliz, M_FLOR @ T(0, 0.075, 0) @ R('X', math.pi / 2), VERDE)

# ---------- La carita del osito ----------
cabeza = bolita(0.1, 0.1, 0.086, punto=0.012, vuelta=0.011, seg=56, an=30)
tejido(cabeza, M_FLOR @ R('X', math.pi / 2), CAFE)
for s in (-1, 1):
    oreja = bolita(0.034, 0.034, 0.02, punto=0.009, vuelta=0.008, seg=28, an=16)
    tejido(oreja, M_FLOR @ T(s * 0.068, 0.006, 0.074) @ R('Y', s * 0.7) @ R('X', math.pi / 2), CAFE)
    adentro = bolita(0.02, 0.02, 0.008, punto=0.008, vuelta=0.007, seg=20, an=10)
    tejido(adentro, M_FLOR @ T(s * 0.07, -0.012, 0.077) @ R('Y', s * 0.7) @ R('X', math.pi / 2), mezclar(CAFE, CREMA, 0.45))
hocico = bolita(0.043, 0.036, 0.03, punto=0.009, vuelta=0.008, seg=36, an=18)
tejido(hocico, M_FLOR @ T(0, -0.075, -0.026) @ R('X', math.pi / 2 + 0.15), CREMA)
# nariz bordada y la rayita de la boca
m.poner(mover(esfera(0.014, sx=1.0, sy=0.55, sz=0.72, seg=20, an=12), M_FLOR @ T(0, -0.104, -0.012)), BOTON, tinte=C('#3a1c17'))
m.poner(tubo([M_FLOR @ Vector(p) for p in ((0, -0.106, -0.016), (0, -0.108, -0.03), (0, -0.104, -0.042))], 0.0028, 6), BOTON, tinte=C('#3a1c17'))
# ojitos de botón, brillantes
for s in (-1, 1):
    m.poner(mover(esfera(0.0125, sy=0.7, seg=24, an=14), M_FLOR @ T(s * 0.04, -0.082, 0.02)), BOTON, tinte=C('#0d0b0c'))

# ---------- El tallo y las hojas ----------
camino = catmull([(0, 0, 0), (0.004, 0.002, 0.22), (-0.002, 0.008, 0.46), (-0.006, 0.02, 0.66), (0, 0.04, 0.78), (0, 0.06, 0.84)], 10)
tallo = cono_tejido(camino, [0.0115] * len(camino), punto=0.006, vuelta=0.006, lados=12)
m.poner(tallo, LANA, tinte=VERDE, var=0.2, coords=tallo[2])


def hoja(largo, ancho, hueco=7.0):
    """Hoja de crochet: un óvalo aplanado con punta, ahuecado (los bordes suben hacia -Y). Base en el origen,
    punta hacia +Z."""
    v, f, c = bolita(ancho, 0.0075, largo / 2, punto=0.008, vuelta=0.0075, seg=36, an=24,
                     forma=lambda t, a: (1 - 0.45 * max(0.0, t - 0.55) / 0.45) * (1 - 0.3 * max(0.0, 0.2 - t) / 0.2))
    v = [Vector((p.x, p.y - hueco * p.x * p.x, p.z + largo / 2)) for p in v]
    return v, f, c


def base_hoja(z):
    i = min(range(len(camino)), key=lambda k: abs(camino[k].z - z))
    return camino[i]


for s, z, hacia, gira in ((-1, 0.4, (-1.0, -0.3, -0.6), 0.25), (1, 0.43, (1.0, -0.25, 0.2), -0.2)):
    d = Vector(hacia).normalized()
    arriba = Vector((0, -1.0, 0.6))  # la hoja se abre hacia el frente y arriba
    arriba = (arriba - d * arriba.dot(d)).normalized()
    x_ = d.cross(arriba)
    giro = Matrix((x_, -arriba, d)).transposed().to_4x4() @ R('Z', gira)
    tejido(hoja(0.17, 0.046), T(*base_hoja(z)) @ giro, mezclar(VERDE, C('#2aa65a'), 0.25 if s > 0 else 0.0), 0.3)

ob = m.objeto(40)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.12), (0.6, 0.25), (2.8, 0.2)]
if VISTA:
    vistas('oso-flor', 1.0, TOMAS, lado=640, muestras=32, centro=(0, 0, 0.5), radio=2.3)
    vistas('oso-flor-cerca', 1.0, [(0.3, 0.15)], lado=640, muestras=48, centro=(0, 0, 0.86), radio=1.0)
else:
    desplegar([ob], 0.0012)
    guardar_blend('oso-flor')
    fin = hornear('oso-flor', [ob], 2048, luz=False, ao_dist=0.06, sombra=0.4)
    poner_final([ob], fin)
    exportar('oso-flor')
    vistas('oso-flor-final', 1.0, TOMAS[:2], lado=640, muestras=48, centro=(0, 0, 0.5), radio=2.3)
    vistas('oso-flor-final-cerca', 1.0, [(0.3, 0.15)], lado=640, muestras=48, centro=(0, 0, 0.86), radio=1.0)
