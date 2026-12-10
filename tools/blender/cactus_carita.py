# La matera con carita feliz (día 4): matera redonda de cerámica blanca con ojitos, cachetes y sonrisa,
# piedritas rosadas, un cactus orejas de conejo (paletas con motitas) y un corazón de piedra lila.
# Nodos: matera (todo lo horneado) · carita (la calcomanía, con su propia textura para que se vea nítida).
# Al terminar imprime dónde quedaron los cachetes (para smileCactus en pieces.js).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from materas import *

empezar(4)

# ---------- La matera ----------
FUERA = [(0.13, 0.0), (0.15, 0.002), (0.18, 0.012), (0.215, 0.035), (0.245, 0.07), (0.266, 0.115), (0.279, 0.17), (0.284, 0.225),
         (0.28, 0.28), (0.268, 0.335), (0.248, 0.385), (0.226, 0.425), (0.208, 0.452)]
PERFIL = [(0, 0.004), (0.12, 0.004)] + FUERA + [(0.203, 0.459), (0.197, 0.462), (0.191, 0.459), (0.19, 0.452), (0.195, 0.44),
                                               (0.205, 0.42), (0, 0.42)]
Z_PIEDRAS = 0.443

CERAMICA = material('ceramica', ceramica('#f6f6f4', '#e9eef2'), 0.0015)
PIEDRA = material('piedra', m_piedra_suelta(0.38), 0.002)
CACTUS = material('cactus', m_cactus, 0.002)
CORAZON = material('corazon', liso(0.28, 0.0, 0.08, 40, 0.3), 0.004)


def m_motas(n):
    """Las motitas de las orejas de conejo (gloquidios): amarillo crema, como algodón."""
    p = n.pos
    f = n.ruido(p, 900, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#e9dcaa', '#fbf4d8')
    return dict(color=c, rug=0.92, altura=f, fuerza=0.0004)


MOTAS = material('motas', m_motas, 0.0)

m = Malla('matera')
m.poner(torno(PERFIL, 96), CERAMICA, var=0.5)


# ---------- Orejas de conejo ----------
def pala(base, ancho, alto, grosor, giro=0.0, ladeo=0.0, incl=0.0, tinte='#86b55a', paso=0.0185, var=0.3):
    """Paleta ovalada (más angosta abajo) que nace en `base`. giro: hacia dónde mira (alrededor de Z);
    ladeo: se inclina a los lados; incl: hacia atrás. Lleva motitas por las dos caras."""
    a, b, c = ancho / 2, grosor / 2, alto / 2
    v, f = esfera(1.0, 1, 1, 1, 28, 18)
    v = [Vector((p.x * a * (0.86 + 0.14 * p.z), p.y * b * (1 - 0.25 * p.z * p.z), p.z * c)) for p in v]
    M = T(*base) @ R('Z', giro) @ R('Y', ladeo) @ R('X', incl) @ T(0, 0, c * 0.92)
    m.poner((v, f), CACTUS, M, tinte=C(tinte), var=var)
    # motitas en tresbolillo, en las dos caras
    fila = 0
    z = -c + paso * 0.8
    while z < c - paso * 0.4:
        x = -a + paso * (0.6 if fila % 2 else 1.1)
        while x < a:
            for s in (-1, 1):
                q = (x / (a * (0.86 + 0.14 * z / c))) ** 2 + (z / c) ** 2
                if q < 0.86:
                    y = s * b * math.sqrt(1 - q) * (1 - 0.25 * (z / c) ** 2)
                    nrm = Vector((x / a / a, y / b / b, z / c / c)).normalized()
                    P = M @ Vector((x, y, z))
                    d = (M.to_3x3() @ nrm).normalized()
                    q_ = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
                    m.poner(esfera(0.0046 * rnd(0.85, 1.15), 1, 1, 0.6, 6, 3), MOTAS, T(*(P + d * 0.0011)) @ q_, var=rnd())
            x += paso
        z += paso * 0.866
        fila += 1


pala((0.0, 0.035, 0.375), 0.215, 0.2, 0.05, giro=0.08, incl=-0.12, tinte='#5f9443', paso=0.017, var=0.0)    # la del centro, medio enterrada
pala((-0.06, 0.0, 0.5), 0.135, 0.235, 0.032, giro=0.3, ladeo=-0.3, tinte='#86b55a')                         # la grande de la izquierda
pala((0.022, 0.02, 0.52), 0.068, 0.17, 0.026, giro=-0.5, ladeo=0.1, incl=0.05, tinte='#93c062')              # la flaquita del medio
pala((0.085, 0.0, 0.5), 0.12, 0.15, 0.03, giro=-0.25, ladeo=0.78, tinte='#86b55a')                          # la de la derecha
pala((0.05, 0.095, 0.47), 0.09, 0.11, 0.026, giro=0.6, ladeo=0.4, incl=0.3, tinte='#7aab52', var=0.6)       # una chiquita atrás

# ---------- Corazón de piedra lila ----------
contorno = corazon(0.078, 48)
perfil_c = [(0.5, -0.012), (0.78, -0.0095), (0.93, -0.0055), (1.0, 0.0), (0.93, 0.0055), (0.78, 0.0095), (0.5, 0.012)]
m.poner(poligonal(perfil_c, lambda d: [(x * d, y * d) for x, y in contorno]), CORAZON,
        T(0.138, -0.072, Z_PIEDRAS + 0.03) @ R('Z', -0.3) @ R('X', math.pi / 2 - 0.42), tinte=C('#bda8ea'), var=0.5)

# ---------- Piedritas rosadas ----------
piedritas(m, PIEDRA, 0.192, Z_PIEDRAS, ['#ff52a8', '#ff6fb9', '#f23c9b', '#ff8bc8', '#ea3592'], e=0.024, n=200,
          evitar=[(0.0, 0.04, 0.085), (0.138, -0.072, 0.03)], monton=0.012)

ob = m.objeto(40)

# ---------- La carita ----------
X0, X1, Z0, Z1 = -0.168, 0.168, 0.115, 0.367  # lo que cubre la calcomanía (vista de frente)
CARITA = material_calcomania('carita', calcomania_png('carita'))
ob_car = calcomania_frente('carita', CARITA, FUERA, X0, X1, Z0, Z1)

for nombre, x, z in (('CACHETE izq', -0.112, 0.196), ('CACHETE der', 0.112, 0.196)):
    r = perfil_radio(FUERA, z)
    pend = (perfil_radio(FUERA, z + 0.002) - perfil_radio(FUERA, z - 0.002)) / 0.004
    y = -math.sqrt(r * r - x * x)
    nrm = Vector((x, y, -pend * r)).normalized()
    print(nombre, gltf((x, y, z)), 'normal', gltf(nrm), flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.15), (0.75, 0.5), (2.9, 0.3)]
if VISTA:
    vistas('cactus-carita', 0.66, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.34), radio=1.9)
    vistas('cactus-carita-cerca', 0.66, [(0.3, 0.35)], lado=640, muestras=48, centro=(0, 0, 0.42), radio=0.9)
else:
    desplegar([ob], 0.0012)
    guardar_blend('cactus-matera-carita')
    ob_car.hide_render = True
    fin = hornear('cactus-matera-carita', [ob], 2048, luz=False, ao_dist=0.05, sombra=0.4)
    ob_car.hide_render = False
    poner_final([ob], fin)
    exportar('cactus-matera-carita')
    vistas('cactus-carita-final', 0.66, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.34), radio=1.9)
