# La matera con nuestras iniciales (día 14): matera de cerámica azul cielo con "E ♥ V" pintado al frente,
# piedritas blancas de mármol y un cactus de bola con espinas blancas y un hijito que le sale por un lado.
# Nodos: matera (todo lo horneado) · iniciales (la calcomanía, con su propia textura para que se vea nítida).
# Al terminar imprime dónde quedó el corazón pintado y la punta del cactus (para initialsCactus en pieces.js).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from materas import *

empezar(14)

# ---------- La matera ----------
FUERA = [(0.18, 0.0), (0.192, 0.002), (0.198, 0.01), (0.199, 0.048), (0.203, 0.054), (0.21, 0.057), (0.222, 0.061), (0.233, 0.07),
         (0.24, 0.084), (0.244, 0.105), (0.248, 0.16), (0.256, 0.26), (0.264, 0.36), (0.27, 0.43), (0.272, 0.448)]
PERFIL = [(0, 0.006), (0.158, 0.006), (0.168, 0.0015)] + FUERA + [(0.27, 0.457), (0.265, 0.462), (0.259, 0.46), (0.255, 0.452),
                                                                  (0.253, 0.43), (0.249, 0.4), (0, 0.4)]
Z_PIEDRAS = 0.442
CX, CY = 0.02, 0.0           # centro del cactus grande
R_BOLA, Z_ANCHO, Z_PUNTA = 0.19, 0.52, 0.745
COSTILLAS = 14

CERAMICA = material('ceramica', ceramica('#aedcf2'), 0.0015)
PIEDRA = material('piedra', m_piedra_suelta(0.55), 0.002)
CACTUS = material('cactus', m_cactus, 0.002)
LANA = material('lana', m_lana, 0.0)
ESPINA = material('espina', m_espina, 0.0)

m = Malla('matera')
m.poner(torno(PERFIL, 96), CERAMICA, var=0.5)
piedritas(m, PIEDRA, 0.254, Z_PIEDRAS, ['#f4f3ef', '#e8e7e2', '#fbfbf9', '#dadad5', '#f1ede4'], e=0.03, n=190,
          evitar=[(CX, CY, R_BOLA + 0.006)], monton=0.016)


# ---------- El cactus de bola ----------
def r_bola(z):
    """Radio del cactus a la altura z: ancho abajo y la copa redondita."""
    if z <= Z_ANCHO:
        return R_BOLA * (0.9 + 0.1 * suave((z - 0.36) / (Z_ANCHO - 0.36)))
    t = min(1.0, (z - Z_ANCHO) / (Z_PUNTA - Z_ANCHO))
    return R_BOLA * max(0.0, 1 - t ** 2.3) ** (1 / 2.3)


def bola():
    cols = COSTILLAS * 6
    filas = 46
    z0 = 0.36
    v, f = [Vector((CX, CY, z0))], []
    anillos = []
    for j in range(filas):
        t = j / filas
        z = z0 + (Z_PUNTA - z0) * (1 - (1 - t) ** 1.25)  # más filas arriba, donde se cierra
        r = r_bola(z)
        fila = []
        for i in range(cols):
            a = TAU * i / cols
            k = 0.5 + 0.5 * math.cos(COSTILLAS * a)
            rr = r * (1 - 0.1 * (1 - k) ** 1.5)
            fila.append(len(v))
            v.append(Vector((CX + math.cos(a) * rr, CY + math.sin(a) * rr, z)))
        anillos.append(fila)
    tapa = len(v)
    v.append(Vector((CX, CY, Z_PUNTA - 0.006)))  # la punta, un poquito hundida
    for i in range(cols):
        j = (i + 1) % cols
        f.append([0, anillos[0][j], anillos[0][i]])
        f.append([anillos[-1][i], anillos[-1][j], tapa])
    for a, b in zip(anillos, anillos[1:]):
        for i in range(cols):
            j = (i + 1) % cols
            f.append([a[i], a[j], b[j], b[i]])
    return v, f


m.poner(bola(), CACTUS, tinte=C('#558f43'), var=0.0)
# areolas sobre las costillas, alternadas entre una costilla y la siguiente
for c in range(COSTILLAS):
    a = TAU * c / COSTILLAS
    z = Z_PIEDRAS + 0.02 + (0.022 if c % 2 else 0.0)
    while z < Z_PUNTA - 0.012:
        r = r_bola(z)
        dr = (r_bola(z + 0.002) - r_bola(z - 0.002)) / 0.004
        P = Vector((CX + math.cos(a) * r, CY + math.sin(a) * r, z))
        nrm = Vector((math.cos(a), math.sin(a), -dr)).normalized()
        e = 0.75 + 0.25 * min(1.0, r / R_BOLA)
        areola(m, LANA, ESPINA, P + nrm * 0.002, nrm, e=e, n_esp=11, largo=0.038, centrales=2)
        # paso a lo largo de la costilla (en la copa las areolas quedan más juntas)
        z += 0.04 / math.sqrt(1 + dr * dr)
# coronita de espinas cortas en la punta
for i in range(6):
    a = TAU * i / 6
    areola(m, LANA, ESPINA, (CX + math.cos(a) * 0.022, CY + math.sin(a) * 0.022, Z_PUNTA - 0.004), (math.cos(a) * 0.4, math.sin(a) * 0.4, 1), e=0.6,
           n_esp=7, largo=0.03, centrales=1)


# ---------- El hijito: un tallo delgado que sale por la izquierda y sube ----------
def tallo(P, radios, costillas=8):
    """Tallo con costillas a lo largo de P. Devuelve la malla y, para cada punto, su marco (centro, n, b, radio)."""
    P = [Vector(p) for p in P]
    n = len(P)
    tang = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]
    nor = (Vector((0, 1, 0)) - tang[0] * tang[0].y).normalized()
    marcos, v, f = [], [], []
    lados = costillas * 4
    for i in range(n):
        if i:
            nor = tang[i - 1].rotation_difference(tang[i]) @ nor
            nor = (nor - tang[i] * nor.dot(tang[i])).normalized()
        bi = tang[i].cross(nor)
        marcos.append((P[i], nor, bi, radios[i]))
        for k in range(lados):
            a = TAU * k / lados
            kk = 0.5 + 0.5 * math.cos(costillas * a)
            r = radios[i] * (1 - 0.12 * (1 - kk) ** 1.5)
            v.append(P[i] + (nor * math.cos(a) + bi * math.sin(a)) * r)
    for i in range(n - 1):
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, (i + 1) * lados + k2, (i + 1) * lados + k])
    # puntica redonda: media esfera al final
    ult = n - 1
    for th in (0.5, 0.9, 1.25):
        for k in range(lados):
            a = TAU * k / lados
            v.append(P[-1] + tang[-1] * radios[-1] * math.sin(th) + (nor * math.cos(a) + bi * math.sin(a)) * radios[-1] * math.cos(th))
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([ult * lados + k, ult * lados + k2, (ult + 1) * lados + k2, (ult + 1) * lados + k])
        ult += 1
    v.append(P[-1] + tang[-1] * radios[-1])
    for k in range(lados):
        f.append([ult * lados + k, ult * lados + (k + 1) % lados, len(v) - 1])
    f.append([k for k in range(lados)][::-1])
    return (v, f), marcos


dir_h = Vector((-0.86, 0.5, 0)).normalized()
base_h = Vector((CX, CY, 0.47)) + dir_h * (r_bola(0.47) - 0.02)
camino = catmull([base_h, base_h + dir_h * 0.05 + Vector((0, 0, 0.02)), Vector((-0.235, 0.13, 0.57)), Vector((-0.243, 0.122, 0.66)),
                  Vector((-0.236, 0.11, 0.74))], 6)
L_ = len(camino)
radios = [0.026 + 0.01 * suave(i / (L_ * 0.3)) - 0.004 * suave((i - L_ * 0.75) / (L_ * 0.25)) for i in range(L_)]
(hv, hf), marcos = tallo(camino, radios)
m.poner((hv, hf), CACTUS, tinte=C('#7db457'), var=0.35)
for c in range(8):
    for i in range(2 + (c % 2), L_, 2):
        Pm, nn, bb, r = marcos[i]
        a = TAU * c / 8
        d = nn * math.cos(a) + bb * math.sin(a)
        areola(m, LANA, ESPINA, Pm + d * (r + 0.0015), d, e=0.62, n_esp=8, largo=0.03, centrales=1)

ob = m.objeto(40)

# ---------- E ♥ V ----------
A, Z0, Z1 = 1.02, 0.085, 0.345  # la calcomanía cubre de -A a A (radianes) y de Z0 a Z1
INICIALES = material_calcomania('iniciales', calcomania_png('iniciales'))
ob_ini = calcomania_cilindro('iniciales', INICIALES, FUERA, A, Z0, Z1)

# Dónde quedó el corazón (el centro de la imagen, a la altura del corazón) y la punta del cactus
zc = Z0 + (Z1 - Z0) * (1 - 262 / 512)
rc = perfil_radio(FUERA, zc)
pend = (perfil_radio(FUERA, zc + 0.002) - perfil_radio(FUERA, zc - 0.002)) / 0.004
nrm = Vector((0, -1, -pend)).normalized()
print('CORAZON', gltf((0, -rc, zc)), 'normal', gltf(nrm), 'ancho', round(380 / 1024 * 2 * A * rc, 3), flush=True)
print('PUNTA', gltf((CX, CY, Z_PUNTA)), flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.15), (0.75, 0.45), (2.9, 0.3)]
if VISTA:
    vistas('cactus-iniciales', 0.76, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.38), radio=2.0)
    vistas('cactus-iniciales-cerca', 0.76, [(0.25, 0.25)], lado=640, muestras=48, centro=(-0.05, 0, 0.55), radio=0.8)
else:
    desplegar([ob], 0.0012)
    guardar_blend('cactus-matera-iniciales')
    ob_ini.hide_render = True
    fin = hornear('cactus-matera-iniciales', [ob], 2048, luz=False, ao_dist=0.05, sombra=0.4)
    ob_ini.hide_render = False
    poner_final([ob], fin)
    exportar('cactus-matera-iniciales')
    vistas('cactus-iniciales-final', 0.76, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.38), radio=2.0)
