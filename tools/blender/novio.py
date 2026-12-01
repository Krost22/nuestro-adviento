# El novio: esmoquin negro, corbatín rojo, flor en la solapa y el anillo en la mano.
# Nodos: cuerpo · cabeza (vacío en el cuello) → cabeza-malla · brazo-der (hombro) → brazo-der-malla
#        brazo-izq (hombro, el del anillo) → brazo-izq-malla · pierna-izq (cadera, la que levanta) → pierna-izq-malla
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from personajes import *

empezar(27)
CUELLO = Vector((0, 0, 0.68))
INCL = math.radians(7.5)
MH = T(*CUELLO) @ R('Y', INCL) @ T(*(-CUELLO))  # la cabeza va inclinada hacia su lado, muerto de la risa
FLORES = material_vertices('flores', 0.5)
ESC = 0.000814


def dib(px, py):
    """Punto del dibujo (recorte del novio) → (x, z) del modelo, con la cabeza derecha."""
    x, z = (px - 545) * ESC, (1545 - py) * ESC - CUELLO.z
    return x * math.cos(INCL) - z * math.sin(INCL), x * math.sin(INCL) + z * math.cos(INCL) + CUELLO.z


# ---------- Cabeza ----------
FILAS = [(0.666, 0.004, 0.004), (0.671, 0.08, 0.076), (0.686, 0.138, 0.13), (0.715, 0.192, 0.174), (0.757, 0.229, 0.2), (0.81, 0.243, 0.211), (0.865, 0.243, 0.212), (0.92, 0.236, 0.208),
         (0.98, 0.225, 0.203), (1.04, 0.207, 0.193), (1.09, 0.176, 0.17), (1.13, 0.13, 0.13), (1.155, 0.078, 0.078), (1.166, 0.004, 0.004)]
CRANEO = apilada(FILAS, 84, 2.12, 72)
cara = Cara(CRANEO)
OJOS = [(-0.114, 0.887), (0.112, 0.887)]
RUBOR = [MH @ cara.en(s * 0.16, 0.802)[0] for s in (-1, 1)]
PARPADO = [MH @ cara.en(x, z + 0.023)[0] for x, z in OJOS]
PIEL = material('piel', piel('#ffc793', '#f09272', [(q, 0.039, 0.025, '#f08079', 0.62, 0.3) for q in RUBOR] + [(q, 0.047, 0.037, '#ffe3b8', 0.8, 0.28) for q in PARPADO]), 0.0)
LISO = material('liso', liso(0.3), 0.0)
BOCA = material('boca', liso(0.35, var=0.15), 0.0)
PELO = material('pelo', pelo('#121417', '#24282c', '#6a727a', 1.125, 0.04, 0.4), 0.0)
PANO = material('pano', tela(560, 0.001, (0.74, 0.87), pliegue=1.2), 0.003)
SOLAPA = material('solapa', liso(0.44, var=0.2), 0.002)
CAMISA = material('camisa', tela(700, 0.0007, (0.62, 0.74)), 0.002)
SEDA = material('seda', liso(0.32, var=0.35, grano=26), 0.0)
CUERO = material('cuero', liso(0.17, var=0.25), 0.002)
ORO = material('oro', liso(0.2, 1.0, 0.1), 0.001)
GEMA = material('gema', liso(0.04, var=0.05), 0.0)

cab = Malla('cabeza-malla')
cab.poner(CRANEO, PIEL)
TRAZO = C('#47281a')
for (x, z) in OJOS:  # ojos cerrados de felicidad
    cab.poner(cara.linea([(x - 0.047, z - 0.017), (x - 0.035, z + 0.004), (x - 0.013, z + 0.0185), (x + 0.013, z + 0.0185), (x + 0.035, z + 0.004), (x + 0.047, z - 0.017)], 0.0052, 0.0012, 7, 9, 0.45), LISO, tinte=TRAZO)
bx, bz = -0.004, 0.808
arriba_ = [(bx - 0.06 + 0.12 * i / 14, bz + 0.034 - 0.011 * math.sin(math.pi * i / 14)) for i in range(15)]
abajo_ = [(bx + 0.0605 * math.cos(a) * (0.94 + 0.06 * abs(math.cos(a))), bz + 0.03 - 0.066 * math.sin(a) ** 0.82) for a in [math.pi * (i + 1) / 22 for i in range(21)]]
contorno = arriba_ + abajo_
cab.poner(cara.calca(contorno, 0.0012, 0.002, 8), BOCA, tinte=C('#a8242a'))
lengua = [(bx + 0.037 * math.cos(a), bz - 0.0165 + 0.017 * math.sin(a) * (1.05 if math.sin(a) > 0 else 0.9)) for a in [TAU * i / 32 for i in range(32)]]
cab.poner(cara.calca(lengua, borde=0.003, fn=lambda a, b: 0.0022 + 0.003 * max(0, 1 - ((a - bx) / 0.037) ** 2 - ((b - bz + 0.0165) / 0.018) ** 2), anillos=6), BOCA, tinte=C('#f27f78'))
cab.poner(cara.linea(contorno + contorno[:1], 0.0036, 0.0012, 2, 8, 1.0), LISO, tinte=C('#4d1c17'))
p, n_ = cara.en(-0.004, 0.868)
cab.poner(esfera(1, 0.026, 0.017, 0.0148, 26, 16), LISO, T(*(p + n_ * 0.004)), tinte=C('#f0734f'))
for s in (-1, 1):  # orejas
    ME = T(s * 0.254, 0.012, 0.82) @ R('Z', s * 0.28) @ R('Y', s * 0.12)
    cab.poner(esfera(1, 0.044, 0.03, 0.061, 30, 20), PIEL, ME)
    oreja = []
    for i in range(22):  # el borde de la oreja
        a = math.radians(-118 + 236 * i / 21)
        oreja.append(ME @ Vector((s * math.cos(a) * 0.034, -0.02, math.sin(a) * 0.049)))
    cab.poner(tubo(oreja, [0.0105 * math.sin(math.pi * (0.12 + 0.76 * i / 21)) for i in range(22)], 10), PIEL)


# ---------- Pelo: corto, con capul y puntas disparadas ----------
def afuera(p):
    return (p - Vector((0, 0.02, max(0.84, min(0.99, p.z))))).normalized()


cab.poner(esfera(1, 0.25, 0.224, 0.21, 52, 32), PELO, T(0, 0.034, 0.978), var=0.4)
cab.poner(esfera(1, 0.24, 0.138, 0.165, 44, 26), PELO, T(0, 0.088, 0.862), var=0.3)


def mecha(pts, an, gr, var=None, est=6, amp=0.05, lados=20):
    cab.poner(mechon([Vector(p) for p in pts], an, gr, afuera, lados, 7, est, amp, rnd(0, TAU)), PELO, var=rnd(0.2, 0.8) if var is None else var)


def frente(lista, raiz, an, gr, offs):
    """Mechón del capul: se apoya sobre la frente (puntos del dibujo) y nace en la coronilla."""
    pts = [raiz]
    for (px, py), o in zip(lista, offs):
        x, z = dib(px, py)
        q, nn = cara.en(x, z, o)
        pts.append(q)
    mecha(pts, an, gr, None, 7, 0.04, 22)


# capul, de atrás hacia adelante
frente([(395, 130), (372, 215), (352, 280), (343, 330)], (-0.05, -0.02, 1.185), [0.04, 0.056, 0.056, 0.036, 0.003], [0.02, 0.026, 0.026, 0.018, 0.003], [0.012, 0.016, 0.015, 0.006])
frente([(800, 160), (815, 240), (832, 325), (832, 392)], (0.07, -0.02, 1.178), [0.04, 0.058, 0.056, 0.038, 0.003], [0.02, 0.027, 0.027, 0.02, 0.003], [0.012, 0.016, 0.015, 0.006])
frente([(735, 130), (748, 205), (715, 256), (648, 299)], (0.05, -0.02, 1.19), [0.04, 0.06, 0.06, 0.038, 0.003], [0.02, 0.028, 0.028, 0.02, 0.003], [0.014, 0.019, 0.018, 0.007])
frente([(660, 118), (682, 195), (640, 252), (566, 300)], (0.03, -0.02, 1.195), [0.042, 0.066, 0.07, 0.044, 0.003], [0.022, 0.03, 0.03, 0.021, 0.003], [0.016, 0.023, 0.021, 0.009])
frente([(545, 112), (548, 182), (488, 246), (392, 305)], (0.0, -0.02, 1.196), [0.044, 0.07, 0.078, 0.054, 0.003], [0.022, 0.031, 0.032, 0.024, 0.003], [0.018, 0.026, 0.024, 0.011])
frente([(455, 118), (440, 190), (405, 245), (372, 290)], (-0.03, -0.02, 1.192), [0.04, 0.058, 0.06, 0.04, 0.003], [0.02, 0.028, 0.028, 0.02, 0.003], [0.015, 0.02, 0.018, 0.008])


def lado(pts, y, an, gr):
    """Mechón que se dispara hacia un lado (puntos del dibujo)."""
    mecha([(dib(px, py)[0], yy, dib(px, py)[1]) for (px, py), yy in zip(pts, y)], an, gr)


# patillas
lado([(330, 250), (296, 330), (284, 400), (281, 468)], [-0.1, -0.11, -0.098, -0.09], [0.03, 0.04, 0.03, 0.003], [0.02, 0.024, 0.018, 0.003])
lado([(850, 300), (868, 390), (870, 470), (860, 546)], [-0.1, -0.11, -0.098, -0.09], [0.03, 0.04, 0.03, 0.003], [0.02, 0.024, 0.018, 0.003])
# puntas de los lados
lado([(380, 190), (292, 268), (238, 312), (192, 328)], [-0.02, -0.035, -0.045, -0.06], [0.05, 0.058, 0.04, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(330, 250), (262, 340), (228, 410), (205, 440)], [0.02, 0.01, 0.0, -0.01], [0.05, 0.06, 0.042, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(300, 330), (240, 420), (200, 468), (158, 500)], [0.06, 0.055, 0.05, 0.045], [0.05, 0.056, 0.04, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(295, 440), (262, 520), (255, 575), (262, 605)], [0.11, 0.11, 0.105, 0.1], [0.05, 0.052, 0.034, 0.003], [0.03, 0.03, 0.02, 0.003])
lado([(800, 190), (880, 285), (930, 372), (988, 430)], [-0.02, -0.035, -0.045, -0.06], [0.05, 0.058, 0.04, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(840, 270), (900, 370), (925, 440), (945, 480)], [0.02, 0.01, 0.0, -0.01], [0.05, 0.06, 0.042, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(860, 380), (915, 480), (940, 550), (975, 612)], [0.06, 0.055, 0.05, 0.045], [0.05, 0.056, 0.042, 0.003], [0.03, 0.03, 0.022, 0.003])
lado([(850, 500), (868, 600), (862, 655), (840, 678)], [0.11, 0.11, 0.105, 0.1], [0.05, 0.052, 0.034, 0.003], [0.03, 0.03, 0.02, 0.003])
# puntas de arriba
lado([(545, 150), (508, 104), (476, 78), (466, 30)], [0.02, 0.01, 0.0, -0.005], [0.055, 0.054, 0.038, 0.003], [0.036, 0.034, 0.026, 0.003])
lado([(690, 130), (770, 140), (826, 176), (860, 146)], [0.02, 0.01, 0.0, -0.005], [0.055, 0.05, 0.036, 0.003], [0.036, 0.03, 0.022, 0.003])
lado([(470, 140), (420, 150), (385, 172), (372, 160)], [0.06, 0.05, 0.05, 0.05], [0.045, 0.04, 0.026, 0.003], [0.03, 0.026, 0.018, 0.003])
# capas de la coronilla hacia los lados y atrás
for k in range(13):
    fi = math.radians(-12 + 204 * k / 12)
    c_, s_ = math.cos(fi), math.sin(fi)
    z0 = 0.9 + 0.03 * math.sin(k * 2.3)
    mecha([(c_ * 0.02, 0.03 + s_ * 0.02, 1.183), (c_ * 0.13, 0.03 + s_ * 0.115, 1.155), (c_ * 0.215, 0.03 + s_ * 0.192, 1.07), (c_ * 0.252, 0.03 + s_ * 0.225, z0 + 0.07), (c_ * 0.272, 0.03 + s_ * 0.244, z0 - 0.02)],
          [0.03, 0.06, 0.066, 0.046, 0.003], [0.016, 0.022, 0.024, 0.02, 0.003])
for capa, (zr, zt, n_l, rr) in enumerate([(0.97, 0.745, 11, 0.256), (0.9, 0.69, 10, 0.247)]):
    for k in range(n_l):
        fi = math.radians(16 + 148 * (k + 0.5 * (capa % 2)) / (n_l - 1 + 0.5))
        c_, s_ = math.cos(fi), math.sin(fi)
        zz = zt + 0.02 * math.sin(k * 2.7 + capa)
        fl = 0.018 if k % 2 else 0.006
        mecha([(c_ * (rr - 0.03), 0.03 + s_ * (rr - 0.055), zr), (c_ * rr, 0.03 + s_ * (rr - 0.028), zr - 0.07), (c_ * (rr - 0.004), 0.03 + s_ * (rr - 0.034), zz + 0.065), (c_ * (rr - 0.02 + fl), 0.03 + s_ * (rr - 0.05 + fl), zz)],
              [0.04, 0.056, 0.044, 0.003], [0.022, 0.026, 0.022, 0.003])

cab.v = [MH @ q for q in cab.v]
e_cab = vacio('cabeza', CUELLO)
ob_cab = cab.objeto(60, e_cab, CUELLO)
ob_cab.location = (0, 0, 0)

# ---------- Saco ----------
NEGRO = C('#33343b')
NEGRO2 = C('#26272d')
cu = Malla('cuerpo')
SW = [(0.28, 0.157), (0.3, 0.157), (0.36, 0.147), (0.42, 0.134), (0.48, 0.123), (0.53, 0.117), (0.58, 0.114), (0.615, 0.11), (0.642, 0.098), (0.662, 0.076), (0.68, 0.052)]
SD = [(0.28, 0.122), (0.3, 0.123), (0.36, 0.116), (0.42, 0.107), (0.48, 0.098), (0.53, 0.093), (0.58, 0.089), (0.615, 0.082), (0.642, 0.07), (0.662, 0.058), (0.68, 0.047)]

ORILLA = [(0.348, -0.008), (0.385, -0.02), (0.418, -0.024), (0.445, -0.021), (0.486, -0.012)]  # (z, x) de la orilla del delantero


def saco(a, z, e=0.0):
    ex = 2 / 2.25
    c_, s_ = math.cos(a), math.sin(a)
    p = Vector((math.copysign(abs(c_) ** ex, c_) * (tabla(SW, z) + e), math.copysign(abs(s_) ** ex, s_) * (tabla(SD, z) + e), z))
    if s_ < 0:  # el delantero de un lado monta sobre el otro: un escalón en la orilla que se pierde hacia el costado
        d = p.x - tabla(ORILLA, z)
        p.y -= 0.0055 * suave((d + 0.004) / 0.005) * (1 - suave((d - 0.008) / 0.075)) * suave((0.496 - z) / 0.02)
    return p


def ruedo(a):
    x = math.cos(a) * 0.157
    z = 0.292 + 0.03 * suave(abs(x) / 0.15)
    if math.sin(a) < 0:
        z += 0.062 * math.exp(-((x + 0.004) / 0.026) ** 2)
    return z


SG, NF = 200, 60
v, f = [], []
for j in range(NF + 1):
    for i in range(SG):
        a = TAU * i / SG
        v.append(saco(a, ruedo(a) + (0.68 - ruedo(a)) * j / NF))
for e, dz in ((-0.006, 0.0), (-0.01, 0.02), (-0.02, 0.06)):
    fila = []
    for i in range(SG):
        a = TAU * i / SG
        fila.append(saco(a, ruedo(a) + dz, e))
    v = fila + v
for j in range(NF + 3):
    for i in range(SG):
        f.append([j * SG + i, j * SG + (i + 1) % SG, (j + 1) * SG + (i + 1) % SG, (j + 1) * SG + i])
f.append([(NF + 3) * SG + i for i in range(SG)])
SACO = (v, f)
cu.poner(SACO, PANO, tinte=NEGRO, var=0.5)
pecho = Cara(([p for p in v[3 * SG:]], [c for c in [[j * SG + i, j * SG + (i + 1) % SG, (j + 1) * SG + (i + 1) % SG, (j + 1) * SG + i] for j in range(NF) for i in range(SG)]]))
# camisa
camisa = densificar([(-0.054, 0.662), (-0.049, 0.612), (-0.012, 0.482), (0.0, 0.482), (0.041, 0.612), (0.05, 0.662)])
cu.poner(pecho.calca(camisa, 0.0016, 0.001, 10, centro=(-0.004, 0.6)), CAMISA, tinte=C('#f7f6f3'))
for x in (-0.0175, 0.0085):
    cu.poner(pecho.linea([(x, 0.64), (x + 0.0006, 0.58), (x + (0.004 if x < 0 else -0.004), 0.515)], 0.0011, 0.0016, 6, 6, 0.8), CAMISA, tinte=C('#dcdcda'))
for z in (0.588, 0.537):
    q, nn = pecho.en(-0.0045, z, 0.0016)
    M = Matrix.Translation(q) @ nn.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    cu.poner(torno([(0.0066, 0), (0.0064, 0.0016), (0.0052, 0.0026), (0.0044, 0.0018), (0, 0.0016)], 20), SEDA, M, tinte=C('#a9adb2'))
# la orilla del delantero que monta sobre el otro
cu.poner(pecho.linea([(x, z) for z, x in ORILLA[::-1]], 0.0021, 0.0008, 8, 8, 0.7), PANO, tinte=NEGRO2, var=0.5)
q, nn = pecho.en(0.0, 0.42, 0.0012)
M = Matrix.Translation(q) @ nn.to_track_quat('Z', 'Y').to_matrix().to_4x4()
cu.poner(torno([(0.0125, -0.002), (0.0128, 0.002), (0.0112, 0.0042), (0.009, 0.0034), (0.0075, 0.0022), (0, 0.0022)], 28), SEDA, M, tinte=C('#17181b'))
for (a, b) in ((-0.0022, 0.0022), (0.0022, 0.0022), (-0.0022, -0.0022), (0.0022, -0.0022)):
    cu.poner(esfera(0.0012, seg=8, an=5), SEDA, M @ T(a, b, 0.0024), tinte=C('#060607'))
# solapas
for s in (-1, 1):
    mi = (lambda pts: pts) if s < 0 else (lambda pts: [(-x - 0.006, z) for x, z in pts])
    sol = densificar(mi([(-0.05, 0.617), (-0.036, 0.562), (-0.0125, 0.479), (-0.036, 0.506), (-0.066, 0.545), (-0.0905, 0.588), (-0.0945, 0.606), (-0.07, 0.609)]), 0.007)
    cue = densificar(mi([(-0.049, 0.667), (-0.053, 0.622), (-0.072, 0.6145), (-0.089, 0.6115), (-0.088, 0.634), (-0.077, 0.652), (-0.06, 0.667)]), 0.007)
    cu.poner(pecho.calca(sol, 0.0085, 0.009, 9), SOLAPA, tinte=NEGRO2)
    cu.poner(pecho.calca(cue, 0.0095, 0.01, 8), SOLAPA, tinte=NEGRO2)
    for contorno_ in (sol, cue):
        cu.poner(pecho.linea(contorno_ + contorno_[:1], 0.0013, 0.0088 if contorno_ is sol else 0.0098, 1, 6, 1.0), SOLAPA, tinte=C('#3a3b42'))
# cuello del saco por detrás
cue_ = []
for i in range(25):
    a = math.radians(-8 + 196 * i / 24)
    cue_.append((math.cos(a) * 0.064, math.sin(a) * 0.057 - 0.006, 0.668 + 0.01 * math.sin(a)))
cu.poner(tubo(cue_, [0.011 + 0.002 * math.sin(math.pi * i / 24) for i in range(25)], 10), SOLAPA, tinte=NEGRO2)
# bolsillos
for (x, z, rx, rz) in ((-0.103, 0.407, 0.026, 0.0115), (0.1, 0.407, 0.026, 0.0115), (0.078, 0.532, 0.021, 0.0075)):
    cu.poner(pecho.calca(ovalo(x, z, rx, rz, 44, 5, 0.06 if x > 0 else -0.06), 0.0036, 0.004, 6), PANO, tinte=C('#3a3b43'))
    cu.poner(pecho.linea([(x - rx, z + rz + 0.001), (x, z + rz + 0.0016), (x + rx, z + rz + 0.001)], 0.0017, 0.002, 6, 6, 0.8), SOLAPA, tinte=NEGRO2)
# camisa: cuello
cu.poner(torno([(0.047, 0.652), (0.0495, 0.664), (0.0485, 0.684), (0.0455, 0.686), (0.0425, 0.68), (0.042, 0.655)], 48), CAMISA, tinte=C('#f7f6f3'))
for s in (-1, 1):
    punta_ = [(s * 0.006, 0.678), (s * 0.028, 0.684), (s * 0.052, 0.672), (s * 0.05, 0.646), (s * 0.034, 0.632)]
    cu.poner(mover(placa(punta_, 0.005), T(0, -0.054, 0) @ R('X', math.pi / 2)), CAMISA, tinte=C('#f7f6f3'))
cu.poner(apilada([(0.63, 0.05, 0.046), (0.66, 0.043, 0.041), (0.7, 0.041, 0.04), (0.75, 0.043, 0.042)], 40, 2.0, 12), PIEL)
# corbatín rojo
ROJO = C('#c31622')
BT = Vector((-0.003, -0.081, 0.634))
for s in (-1, 1):
    v, f = [], []
    NX, NA_ = 18, 28
    for i in range(NX + 1):
        t = i / NX
        x = 0.008 + 0.064 * t
        h = 0.0165 + 0.0205 * suave(t / 0.85) - 0.003 * suave((t - 0.85) / 0.15)
        g = 0.013 + 0.006 * math.sin(math.pi * min(1, t * 1.1)) - 0.008 * suave((t - 0.75) / 0.25)
        for k in range(NA_):
            a = TAU * k / NA_
            pl = 1 - 0.2 * (1 - t) ** 1.2 * max(0, math.cos(a * 2 + 0.2)) ** 3  # pliegues que salen del nudo
            v.append(Vector((s * (x + 0.006 * t * math.cos(math.sin(a) * math.pi) * 0.6), math.cos(a) * g * pl, math.copysign(abs(math.sin(a)) ** 0.75, math.sin(a)) * h)))
    for i in range(NX):
        for k in range(NA_):
            f.append([i * NA_ + k, i * NA_ + (k + 1) % NA_, (i + 1) * NA_ + (k + 1) % NA_, (i + 1) * NA_ + k])
    f.append([k for k in range(NA_)])
    f.append([NX * NA_ + k for k in range(NA_)])
    cu.poner((v, f), SEDA, T(*BT) @ R('Z', s * -0.22), tinte=ROJO)
cu.poner(apilada([(-0.0185, 0.008, 0.006), (-0.017, 0.0135, 0.012), (-0.009, 0.0165, 0.0165), (0.0, 0.0172, 0.0178), (0.009, 0.0165, 0.0165), (0.017, 0.0135, 0.012), (0.0185, 0.008, 0.006)], 32, 2.6, 30), SEDA, T(BT.x, BT.y - 0.006, BT.z), tinte=C('#b3121d'))
cu.poner(mover(anillo(0.052, 0.0062, 44, 8), T(0, 0, 0.664)), SEDA, tinte=ROJO)

# ---------- Pantalón ----------
GRIS = C('#2e2f35')
cu.poner(esfera(1, 0.132, 0.1, 0.06, 40, 20), PANO, T(0, 0.002, 0.318), tinte=GRIS, var=0.5)


def pierna(m, pts, radios):
    tb, _ = extremidad(pts, radios, 0, 36, 10)
    m.poner(tb, PANO, tinte=GRIS, var=0.5)
    P = catmull([Vector(p) for p in pts], 10)
    d = (P[-1] - P[-2]).normalized()
    M = Matrix.Translation(P[-1]) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(mover(anillo(radios[-1], 0.0032, 40, 8), M), PANO, tinte=NEGRO2, var=0.5)
    return P[-1], d


def zapato(m, M):
    filas = [(0.008, 0.046, 0.066), (0.02, 0.047, 0.067), (0.034, 0.045, 0.062), (0.048, 0.041, 0.051), (0.06, 0.038, 0.042), (0.074, 0.037, 0.038), (0.084, 0.034, 0.035)]
    cy = lambda z: -0.012 + 0.018 * suave((z - 0.02) / 0.04)
    m.poner(apilada(filas, 56, 2.3, 34, cy), CUERO, M, tinte=C('#1d1d21'))
    sue = [(x, y - 0.012) for x, y in ovalo(0, 0, 0.0505, 0.0705, 56, 2.35)]
    m.poner(placa(sue, 0.011), CUERO, M @ T(0, 0, 0.0055), tinte=C('#0c0c0e'))
    m.poner(placa([(x * 0.62, y * 0.34 + 0.034) for x, y in ovalo(0, 0, 0.07, 0.07, 30, 3)], 0.006), CUERO, M @ T(0, 0, -0.001), tinte=C('#0c0c0e'))
    up = Cara(apilada(filas, 56, 2.3, 34, cy))
    for z in (0.042, 0.053, 0.064):  # cordones
        m.poner(up.linea([(-0.014, z - 0.002), (0, z + 0.002), (0.014, z - 0.002)], 0.0021, 0.0012, 5, 6, 0.7), CUERO, M, tinte=C('#3a3a40'))
    m.poner(up.linea([(-0.04, 0.02), (-0.026, 0.034), (0, 0.039), (0.026, 0.034), (0.04, 0.02)], 0.0013, 0.0008, 6, 6, 0.7), CUERO, M, tinte=C('#35353b'))


fin_, d = pierna(cu, [(-0.055, 0.0, 0.335), (-0.06, 0.0, 0.265), (-0.05, -0.002, 0.16), (-0.036, 0.0, 0.066)], [0.076, 0.073, 0.056, 0.049])
zapato(cu, T(-0.035, -0.004, 0))
ob_cu = cu.objeto(50)

CAD = Vector((0.058, 0, 0.33))
pi = Malla('pierna-izq-malla')
fin_, d = pierna(pi, [(0.056, 0.0, 0.335), (0.073, 0.004, 0.268), (0.105, 0.02, 0.2), (0.132, 0.05, 0.152), (0.147, 0.078, 0.122)], [0.076, 0.073, 0.063, 0.053, 0.048])
zapato(pi, T(*fin_) @ R('Y', -0.5) @ R('X', 0.72) @ T(0, -0.012, -0.07))
e_pi = vacio('pierna-izq', CAD)
ob_pi = pi.objeto(50, e_pi, CAD)
ob_pi.location = (0, 0, 0)


# ---------- Brazos ----------
def brazo(nombre, s, fin_xz):
    H = Vector((s * 0.088, 0, 0.632))
    m = Malla(nombre + '-malla')
    fx, fz = fin_xz
    P = [(s * 0.07, 0, 0.64), (s * 0.105, -0.002, 0.618), (s * 0.15, -0.006, 0.578), (s * (0.15 + (fx - 0.15) * 0.55), -0.014, 0.578 + (fz - 0.578) * 0.55), (s * fx, -0.022, fz)]
    tb, _ = extremidad(P, [0.04, 0.051, 0.05, 0.0475, 0.0485], 0, 36, 8)
    # arruguitas en el codo
    tb = ([q + Vector((0, 0, 0.0022 * math.sin(q.x * 230) * math.exp(-((abs(q.x) - 0.19) / 0.045) ** 2))) for q in tb[0]], tb[1])
    m.poner(tb, PANO, tinte=NEGRO, var=0.5)
    C_ = catmull([Vector(p) for p in P], 8)
    d = (C_[-1] - C_[-2]).normalized()
    M = Matrix.Translation(C_[-1]) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(mover(anillo(0.0475, 0.0034, 44, 8), M), PANO, tinte=NEGRO2, var=0.5)
    m.poner(torno([(0.0, -0.012), (0.0435, -0.012), (0.0445, 0.008), (0.0435, 0.0165), (0.0405, 0.0175), (0.038, 0.013), (0.0, 0.012)], 44), CAMISA, M, tinte=C('#f7f6f3'))
    for k in range(3):  # botones de la manga
        a = math.pi * 1.5 if s > 0 else math.pi * 1.5
        m.poner(esfera(0.0042, 1, 1, 0.6, 12, 8), SEDA, M @ R('Z', 1.2 * s) @ T(0.0485, 0, -0.012 - k * 0.0115) @ R('Y', math.pi / 2), tinte=C('#17181b'))
    mano, centro = extremidad([C_[-1] - d * 0.02, C_[-1] + d * 0.006, C_[-1] + d * 0.018], [0.03, 0.03, 0.03], 0.0525, 36, 5)
    m.poner(mano, PIEL)
    return m, H, centro, d


bd, HD, _, _ = brazo('brazo-der', -1, (0.283, 0.478))
e_bd = vacio('brazo-der', HD)
ob_bd = bd.objeto(50, e_bd, HD)
ob_bd.location = (0, 0, 0)
bi, HI, MANO, d = brazo('brazo-izq', 1, (0.272, 0.474))
# el anillo, orgullosamente grande
anillo_boda(bi, ORO, GEMA, MANO, 0.0525, (0.9, -0.23, -0.33), (0.12, -0.66, 0.74))
e_bi = vacio('brazo-izq', HI)
ob_bi = bi.objeto(50, e_bi, HI)
ob_bi.location = (0, 0, 0)

# ---------- Flor en la solapa ----------
fl = Malla('flor', hoja=True)
q, nn = pecho.en(0.066, 0.572, 0.02)
for (a, L) in ((2.75, 0.044), (3.5, 0.04), (0.25, 0.044), (-0.5, 0.038), (-1.5, 0.034)):
    hoja(fl, FLORES, q - nn * 0.003, Vector((math.cos(a), -0.15, math.sin(a))), nn, L, 0.52)
flor(fl, FLORES, q, nn + Vector((0, 0, 0.1)), 0.036, C('#fffdf7'), C('#f6cf4a'), C('#f1f1ec'), 5, 0.22, 0.3)
ob_fl = fl.objeto(None)

print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas_figura('novio', 1.24, centro=(0, 0, 0.62))
    vistas('novio-cara', 1.24, [(0.0, 0.02), (0.55, 0.1)], centro=(0, 0, 0.88), radio=1.5, tono='Standard', fondo='#f2e9ec')
else:
    tex = [ob_cab, ob_cu, ob_bd, ob_bi, ob_pi]
    desplegar(tex, 0.0014)
    guardar_blend('novio')
    fin = hornear('novio', tex, 2048, luz=False, ao_dist=0.2, sombra=0.3)
    poner_final(tex, fin)
    ob_fl.data.attributes.remove(ob_fl.data.attributes['_viento'])
    color_vertices([ob_fl], material_vertices('novio-flores', 0.5, True, 'Color'))
    exportar('novio')
    vistas_figura('novio-final', 1.24, centro=(0, 0, 0.62))
    vistas('novio-final-cara', 1.24, [(0.0, 0.02)], centro=(0, 0, 0.88), radio=1.5, tono='Standard', fondo='#f2e9ec')
