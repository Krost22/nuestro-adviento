# Kirby tejido (día 15): amigurumi a crochet, rosado y redondito, con su gorro de dormir verde tejido
# (borde amarillo enrollado y pompón), bracitos, pies rojos, y ojos, boquita y cachetes bordados.
# Nodos: kirby (todo lo horneado) · cara (los ojos, la boquita y los cachetes, con su propia textura para que se vean nítidos).
# Al terminar imprime el centro de la barriga y la boca (para knitKirby en pieces.js).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tejidos import *
from materas import material_calcomania, calcomania_png, objeto_uv, gltf

empezar(15)
CZ = 0.3                       # centro de la barriga
RX, RY, RZ = 0.27, 0.25, 0.245
Z_BORDE = 0.445                # el borde enrollado del gorro

LANA = material('lana', lana(1.0, 1.0, relieve=0.0032, fibra=700), 0.0)
POMPON = material('pompon', borrego, 0.0)

m = MallaT('kirby')
# barriga (un poquito achatada abajo, donde se sienta)
cuerpo = bolita(RX, RY, RZ, forma=lambda t, a: 1 - 0.05 * max(0.0, 0.35 - t) / 0.35)
m.poner(mover_coords(cuerpo, T(0, 0, CZ)), LANA, tinte=C('#f4a8b8'), var=0.2, coords=cuerpo[2])
# bracitos
for s in (-1, 1):
    b = bolita(0.07, 0.068, 0.082, punto=0.018, vuelta=0.017, seg=40, an=24)
    M = T(s * 0.262, -0.025, 0.29) @ R('Y', s * 0.5) @ R('X', 0.15)
    m.poner(mover_coords(b, M), LANA, tinte=C('#f2a3b3'), var=0.25, coords=b[2])
# pies rojos, con la punta un poco hacia afuera
for s in (-1, 1):
    p = bolita(0.098, 0.135, 0.064, punto=0.019, vuelta=0.018, seg=48, an=28, forma=lambda t, a: 1 - 0.18 * max(0.0, 0.3 - t) / 0.3)
    M = T(s * 0.118, -0.06, 0.062) @ R('Z', -s * 0.32) @ R('X', 0.12)
    m.poner(mover_coords(p, M), LANA, tinte=C('#c8202a'), var=0.3, coords=p[2])

# gorro de dormir: alto, tejido en franjas enrolladas, y la punta se dobla hacia la derecha con el pompón
camino = catmull([(0, 0.0, Z_BORDE - 0.01), (0, 0.0, 0.55), (0.004, 0.004, 0.66), (0.028, 0.01, 0.76), (0.085, 0.018, 0.836),
                  (0.165, 0.024, 0.876), (0.232, 0.028, 0.878)], 16)
L_ = len(camino)
largo = [0.0]
for a_, b_ in zip(camino, camino[1:]):
    largo.append(largo[-1] + (b_ - a_).length)
FRANJAS = 8
u_ = [x / largo[-1] for x in largo]
cortes = [min(range(L_), key=lambda i: abs(u_[i] * FRANJAS - j)) for j in range(1, FRANJAS)]  # los valles entre franjas
radios = [tabla([(0, 0.236), (0.12, 0.226), (0.35, 0.18), (0.55, 0.12), (0.75, 0.066), (0.9, 0.04), (1.0, 0.027)], u)
          * (1 + 0.065 * abs(math.sin(math.pi * u * FRANJAS)) ** 0.6) for u in u_]
gorro = cono_tejido(camino, radios, punto=0.02, vuelta=0.019, lados=56, cortes=cortes)
m.poner(gorro, LANA, tinte=C('#b4d283'), var=0.4, coords=gorro[2])
# borde enrollado: un tubo alrededor de la cabeza, con los puntos de canalé en vertical (y un número entero de
# puntos en la vuelta, para que empate atrás)
anillo_ = [Vector((math.cos(a) * 0.238, math.sin(a) * 0.238, Z_BORDE)) for a in [math.pi / 2 + TAU * i / 96 for i in range(97)]]
vuelta_ = sum((b_ - a_).length for a_, b_ in zip(anillo_, anillo_[1:]))
vuelta_ /= round(vuelta_ / 0.016)
v, f, c = cono_tejido(anillo_, [0.034] * len(anillo_), punto=0.012, vuelta=vuelta_, lados=24, tapa=False, cerrado=True)
m.poner((v, f), LANA, tinte=C('#fbd84c'), var=0.5, coords=[(b_, a_, 0.0) for a_, b_, _ in c])
# pompón
pp = bolita(0.047, 0.047, 0.047, seg=32, an=20, forma=lambda t, a: 1 + 0.08 * noise.noise(Vector((math.sin(math.pi * t) * math.cos(a) * 6, math.sin(math.pi * t) * math.sin(a) * 6, t * 6))))
m.poner(mover_coords(pp, T(*camino[-1]) @ T(0.022, 0.0, 0.004)), POMPON, tinte=C('#fde488'), var=0.5)

ob = m.objeto(40)

# ---------- La cara ----------
X0, X1, Z0, Z1 = -0.2, 0.2, 0.235, 0.435
CARA = material_calcomania('cara', calcomania_png('kirby'), rug=0.55)
P, f, uv = ovalo_frente(0, CZ, RX, RY, RZ, X0, X1, Z0, Z1, aire=0.0035)
ob_cara = objeto_uv('cara', P, f, uv, CARA)

print('BARRIGA', gltf((0, 0, CZ)), flush=True)
Z_BOCA = 0.272  # la boquita de la calcomanía (ver calcomanias.py)
print('BOCA', gltf((0, -RY * math.sqrt(1 - ((Z_BOCA - CZ) / RZ) ** 2), Z_BOCA)), flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.12), (0.7, 0.35), (2.9, 0.3)]
if VISTA:
    vistas('kirby', 0.8, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.44), radio=2.4)
    vistas('kirby-cerca', 0.8, [(0.35, 0.2)], lado=640, muestras=48, centro=(0, 0, 0.34), radio=1.0)
else:
    desplegar([ob], 0.0012)
    guardar_blend('kirby-tejido')
    ob_cara.hide_render = True
    fin = hornear('kirby-tejido', [ob], 2048, luz=False, ao_dist=0.08, sombra=0.4)
    ob_cara.hide_render = False
    poner_final([ob], fin)
    exportar('kirby-tejido')
    vistas('kirby-final', 0.8, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.44), radio=2.4)
