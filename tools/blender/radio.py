# Radio antigua de villancicos (en la mesa): mueble rosado de baquelita, rejilla de tela, dial con luz y perillas doradas.
# Nodos: radio (mueble) · dial (el vidrio iluminado, con su propio material) · aguja (se desliza en X sobre el dial)
#        perilla-izq / perilla-der (giran sobre su eje, hacia -Y de Blender) · antena
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(52)
W, H, D = 0.78, 0.5, 0.31   # medio ancho, medio alto, medio fondo
Z0 = 0.07                   # patas
ZC = Z0 + H
FY = -D                     # cara del frente


# ---------- Materiales ----------
def m_baquelita(n):
    """Baquelita esmaltada: pareja, con un jaspe muy suave y las aristas un poco gastadas."""
    p = n.pos
    g = n.ruido(p, 3.2, 5, 0.6, 1.2)
    f = n.ruido(p, 34, 3)
    c = n.mezcla(n.mapa(g, 0.38, 0.64, 0, 0.5), n.tinte, n.hsv(n.tinte, h=0.495, s=1.12, v=0.9))
    c = n.mezcla(n.mapa(n.ao(0.07, 12), 0.9, 0.3, 0, 0.6), c, n.hsv(n.tinte, h=0.49, s=1.3, v=0.42))
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.014), n.mapa(f, 0.42, 0.62, 0, 0.4)), c, n.hsv(n.tinte, s=0.55, v=1.12))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.2, 0.3), altura=n.ruido(p, 9, 2), fuerza=0.0025)


def m_rejilla(n):
    """Tela de parlante: trama en espiga con hilos dorados."""
    p = n.pos
    x, y, z = n.sep(p)
    k = 330
    a = n.mate('SINE', n.mate('MULTIPLY', x, k))
    b = n.mate('SINE', n.mate('MULTIPLY', z, k))
    # el tafetán: se alternan los hilos que pasan por encima
    ced = n.mate('MULTIPLY', n.mate('SINE', n.mate('MULTIPLY', x, k / 2)), n.mate('SINE', n.mate('MULTIPLY', z, k / 2)))
    h = n.mate('ADD', n.mate('MULTIPLY', n.mapa(ced, -1, 1, 0, 1), n.mapa(a, -1, 1, 0.3, 1)), n.mate('MULTIPLY', n.mapa(ced, 1, -1, 0, 1), n.mapa(b, -1, 1, 0.3, 1)))
    oro = n.mapa(n.mate('SINE', n.mate('MULTIPLY', n.mate('ADD', x, z), 62)), 0.8, 0.95)
    oro2 = n.mapa(n.mate('SINE', n.mate('MULTIPLY', n.mate('SUBTRACT', x, z), 62)), 0.8, 0.95)
    o = n.mate('MAXIMUM', oro, oro2)
    f = n.ruido(p, 12, 3)
    c = n.mezcla(n.mapa(f, 0.35, 0.65), '#e6cfae', '#f6e6cb')
    c = n.mezcla(n.mate('MULTIPLY', o, 0.8), c, '#c08f43')
    c = n.mezcla(n.mapa(h, 0.5, 0.0, 0, 0.55), c, '#6d4a2c')
    c = n.mezcla(n.mapa(n.ao(0.06, 12), 0.95, 0.35, 0, 0.75), c, '#5c3820')
    return dict(color=c, rug=0.85, altura=h, fuerza=0.004)


def m_oro(n):
    p = n.pos
    f = n.ruido(p, 40, 4)
    c = n.mezcla(n.mapa(f, 0.35, 0.7), n.tinte, n.hsv(n.tinte, s=1.1, v=0.82))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.25, 0, 0.75), c, '#4a2d10')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.006), 0.5), c, '#ffe7ae')
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.24, 0.36), metal=0.72, altura=f, fuerza=0.0012)


def m_dial(n):
    """Fondo del dial: crema iluminado por dentro, más fuerte en el centro y oscuro en las orillas."""
    p = n.pos
    x, y, z = n.sep(p)
    d = n.vec('LENGTH', n.escala(n.vec('SUBTRACT', p, (DX, 0, DZ)), (1 / (DW * 1.15), 0, 1 / (DH * 1.5))))
    f = n.ruido(p, 20, 3)
    c = n.mezcla(n.mapa(d, 0.0, 1.0), '#ffe7b4', '#e0a252')
    c = n.mult(c, n.rampa(f, [(0.3, 0.92), (0.7, 1.0)]))
    return dict(color=c, rug=0.5, emision=c, emfuerza=1.0)


def m_impreso(n):
    return dict(color=n.tinte, rug=0.5, emision=n.tinte, emfuerza=0.25)


BAQ = material('baquelita', m_baquelita, 0.012)
REJ = material('rejilla', m_rejilla, 0.0)
ORO = material('oro', m_oro, 0.004)
NEGRO = material('hueco', liso(0.9, 0.0, 0.1), 0.002)
HULE = material('hule', liso(0.7, 0.0, 0.15), 0.004)
SATIN = material('satin', satin('#8c1d2c', (0.28, 0.4)), 0.003)
HOJA = material('hoja', liso(0.36, 0.0, 0.25), 0.002)
BAYA = material('baya', liso(0.12, 0.0, 0.15), 0.002)
CROMO = material('cromo', m_oro, 0.002)

ROSA = C('#e98aa3')
DX, DZ, DW, DH = 0.39, ZC + 0.145, 0.25, 0.135
ROSA2 = C('#c65f7f')
CREMA = C('#fbeedd')
DORADO = C('#eeb956')


# ---------- Mueble ----------
def losa(w, h, r, seg=10):
    """Rectángulo de esquinas redondas (contorno en XZ)."""
    out = []
    for cx, cz, a0 in [(w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)]:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            out.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    return out


def mueble(w, h, r, y0, y1, canto, seg=10, n=7):
    """Cuerpo con las aristas del frente y de atrás bien redondas."""
    filas = []
    for i in range(n + 1):
        a = math.pi / 2 * i / n
        filas.append((canto * (1 - math.sin(a)), y0 + canto * (1 - math.cos(a))))
    for i in range(n + 1):
        a = math.pi / 2 * i / n
        filas.append((canto * (1 - math.cos(a)), y1 - canto * (1 - math.sin(a))))
    v, f = [], []
    k = None
    for d, y in filas:
        c = losa(w - d, h - d, max(0.02, r - d), seg)
        k = len(c)
        v += [Vector((x, y, z)) for x, z in c]
    for j in range(len(filas) - 1):
        for i in range(k):
            i2 = (i + 1) % k
            f.append([j * k + i, (j + 1) * k + i, (j + 1) * k + i2, j * k + i2])
    f.append([i for i in range(k)])
    f.append([(len(filas) - 1) * k + i for i in range(k)][::-1])
    return v, f


M0 = T(0, 0, ZC)
m = Malla('radio')
m.poner(mueble(W, H, 0.2, -D, D, 0.085), BAQ, M0, tinte=ROSA, var=0.5)
# franja dorada que da la vuelta al mueble (dos filetes)
for y in (-0.185, -0.155):
    v, f = [], []
    c = losa(W + 0.004, H + 0.004, 0.203, 12)
    k = len(c)
    for dy, dn in [(-0.009, -0.004), (-0.006, 0.006), (0.006, 0.006), (0.009, -0.004)]:
        v += [Vector((x * (1 + dn / W), y + dy, z * (1 + dn / H))) for x, z in c]
    for j in range(3):
        for i in range(k):
            f.append([j * k + i, (j + 1) * k + i, (j + 1) * k + (i + 1) % k, j * k + (i + 1) % k])
    m.poner((v, f), ORO, M0, tinte=DORADO, var=0.5)

# marco crema del frente
FRT = R('X', math.pi / 2)
def frente(contorno, grosor, y, mat, huecos=(), tinte=(1, 1, 1), var=0.5, suave=True):
    m.poner(placa(contorno, grosor, huecos), mat, T(0, y, ZC) @ FRT, tinte=tinte, var=var, suave=suave)


# el parlante: ventana redonda a la izquierda, con rejilla hundida
PX, PZ, PR = -0.315, -0.02, 0.335
DX, DZ, DW, DH = 0.39, ZC + 0.145, 0.25, 0.135
circ = [(PX + math.cos(TAU * i / 72) * PR, PZ + math.sin(TAU * i / 72) * PR) for i in range(72)]
dial = [(DX + x, (DZ - ZC) + z) for x, z in losa(DW, DH, 0.06, 8)]
panel = losa(W - 0.075, H - 0.075, 0.13, 12)
frente(panel, 0.03, FY - 0.002, BAQ, [circ[::-1], dial[::-1]], CREMA)
# filete dorado alrededor del panel
v, f = [], []
k = len(panel)
for j in range(8):
    a = TAU * j / 8
    pts = agrandar(panel, math.cos(a) * 0.009)
    v += [Vector((x, FY - 0.012 + math.sin(a) * 0.009, z)) for x, z in pts]
kk = len(v) // 8
for j in range(8):
    for i in range(kk):
        f.append([j * kk + i, ((j + 1) % 8) * kk + i, ((j + 1) % 8) * kk + (i + 1) % kk, j * kk + (i + 1) % kk])
m.poner((v, f), ORO, M0, tinte=DORADO, var=0.5)


def aro(cx, cz, r, perfil, mat, tinte, seg=72):
    """Aro torneado mirando al frente: perfil = [(radio, cuánto sale)…]."""
    m.poner(torno(perfil[::-1], seg), mat, T(cx, FY, ZC + cz) @ FRT, tinte=tinte, var=0.5)


# fondo del parlante (tela combada) y su aro dorado
v, f = [], []
tela_ = torno([(PR * 1.02, 0.001), (PR * 0.85, 0.005), (PR * 0.6, 0.009), (PR * 0.3, 0.0115), (0, 0.012)], 64)
m.poner(tela_, REJ, T(PX, FY - 0.001, ZC + PZ) @ FRT, var=0.5)
aro(PX, PZ, PR, [(PR - 0.028, 0.0), (PR - 0.026, 0.02), (PR - 0.014, 0.034), (PR + 0.008, 0.036), (PR + 0.02, 0.028), (PR + 0.026, 0.01)], ORO, DORADO)
# cuatro barras art déco que cruzan la rejilla y un sol de rayos en el centro
for i, dz in enumerate((-0.16, -0.055, 0.055, 0.16)):
    ln = math.sqrt(PR ** 2 - dz ** 2) - 0.02
    m.poner(caja(ln * 2, 0.022, 0.026, 0.008, 3), BAQ, T(PX, FY - 0.016, ZC + PZ + dz), tinte=CREMA, var=0.5)
    m.poner(caja(ln * 2, 0.008, 0.007, 0.002, 1), ORO, T(PX, FY - 0.028, ZC + PZ + dz), tinte=DORADO, var=0.5)
m.poner(placa(corazon(0.2, 48), 0.03), BAQ, T(PX, FY - 0.026, ZC + PZ) @ FRT, tinte=ROSA2, var=0.5)
v, f = [], []
ct = corazon(0.2, 64)
for j in range(8):
    a = TAU * j / 8
    v += [Vector((x, FY - 0.04 + math.sin(a) * 0.007, z)) for x, z in [(PX + p[0], PZ + p[1]) for p in agrandar(ct, math.cos(a) * 0.007)]]
kk = len(v) // 8
for j in range(8):
    for i in range(kk):
        f.append([j * kk + i, ((j + 1) % 8) * kk + i, ((j + 1) % 8) * kk + (i + 1) % kk, j * kk + (i + 1) % kk])
m.poner((v, f), ORO, M0, tinte=DORADO, var=0.5)

# marco del dial
v, f = [], []
for (d_, y) in [(-0.004, 0.012), (-0.004, -0.02), (0.006, -0.032), (0.022, -0.032), (0.03, -0.022), (0.032, -0.006)]:
    v += [Vector((DX + x, FY + y, (DZ - ZC) + z)) for x, z in losa(DW + d_, DH + d_, 0.06 + d_, 8)]
kk = len(v) // 6
for j in range(5):
    for i in range(kk):
        f.append([j * kk + i, (j + 1) * kk + i, (j + 1) * kk + (i + 1) % kk, j * kk + (i + 1) % kk])
m.poner((v, f), ORO, M0, tinte=DORADO, var=0.5)

# placa con el nombre, debajo del dial
frente([(DX + x, -0.065 + z) for x, z in losa(0.175, 0.038, 0.038, 8)], 0.01, FY - 0.0195, ORO, tinte=DORADO)
frente([(DX + x, -0.065 + z) for x, z in losa(0.166, 0.029, 0.029, 8)], 0.006, FY - 0.0235, BAQ, tinte=C('#b02a4c'))
m.poner(letras('Navidad', 0.05, 0.004, 0.0008), HULE, T(DX, FY - 0.0285, ZC - 0.066) @ FRT, tinte=C('#fff3e2'))

# asiento de las perillas
for x in (0.235, 0.545):
    aro(x, -0.26, 0, [(0, 0.016), (0.108, 0.016), (0.115, 0.024), (0.124, 0.024), (0.13, 0.015)], ORO, DORADO, 48)
    for k in range(11):  # rayitas alrededor
        a = math.radians(215 - 250 * k / 10)
        m.poner(caja(0.006, 0.004, 0.016 if k % 5 else 0.024, 0.001, 1), NEGRO, T(x + math.cos(a) * 0.15, FY - 0.0175, ZC - 0.26 + math.sin(a) * 0.15) @ R('Y', math.pi / 2 - a), tinte=C('#8a5a34'))

# patas de caucho con aro dorado
for x in (-0.55, 0.55):
    for y in (-0.18, 0.18):
        m.poner(cilindro(0.062, 0.075, 24, 0.075, 0.012), HULE, T(x, y, 0), tinte=C('#4a2b22'))
        m.poner(mover(anillo(0.075, 0.009, 28, 8), T(x, y, 0.066)), ORO, tinte=DORADO)

# manija de arriba: cuero con puntas doradas
for s in (-1, 1):
    m.poner(cilindro(0.045, 0.03, 24, 0.036, 0.008), ORO, T(s * 0.36, 0.0, Z0 + 2 * H - 0.004), tinte=DORADO)
    m.poner(tubo(catmull([(s * 0.36, 0, Z0 + 2 * H), (s * 0.36, 0, Z0 + 2 * H + 0.07), (s * 0.335, 0, Z0 + 2 * H + 0.115)], 6), [0.022] * 13, 12), ORO, tinte=DORADO)
mz = [(x, 0, Z0 + 2 * H + 0.12 + 0.03 * math.cos(x / 0.36 * math.pi / 2)) for x in [-0.345 + 0.69 * i / 28 for i in range(29)]]
m.poner(tubo(mz, [0.03 + 0.007 * math.cos(p[0] / 0.36 * math.pi / 2) for p in mz], 16, forma=lambda i, a: 1 + (0.06 if i % 2 else 0)), BAQ, tinte=ROSA2, var=0.4)

# parte de atrás: tapa con rendijas
for k in range(9):
    m.poner(caja(0.62, 0.02, 0.016, 0.006, 1), NEGRO, T(0, D + 0.0, ZC - 0.2 + k * 0.05), tinte=C('#3a1d24'))

# ramita de acebo con moño en la esquina
ESQ = T(-W + 0.16, -0.25, Z0 + 2 * H - 0.05) @ R('Z', 0.35)


def hoja_acebo(M, L=0.17):
    v, f = [], []
    N_ = 12
    for j in range(N_ + 1):
        t = j / N_
        an = L * 0.23 * math.sin(math.pi * min(1, max(0.02, t))) ** 0.7
        an *= 1 + 0.42 * (1 if j % 3 == 1 else (-0.35 if j % 3 == 2 else 0)) * (0.2 < t < 0.96)
        for s in (-1, -0.5, 0, 0.5, 1):
            v.append(Vector((s * an, L * t, 0.02 * abs(s) * (1 + 0.5 * (j % 3 == 1)) + 0.03 * math.sin(math.pi * t))))
    for j in range(N_):
        for i in range(4):
            q = j * 5 + i
            f.append([q, q + 1, q + 6, q + 5])
    w = [p + Vector((0, 0, -0.005)) for p in v]
    o = len(v)
    m.poner((v + w, f + [[i + o for i in c][::-1] for c in f]), HOJA, M, tinte=C(['#1f6a3a', '#2c7f47', '#18592f'][int(rnd(0, 2.99))]))


for a, e in [(0.35, 1.0), (1.45, 0.9), (-0.75, 0.95), (2.5, 0.85), (-1.9, 0.8)]:
    hoja_acebo(ESQ @ R('Z', a) @ R('X', 0.12) @ T(0, 0.03, 0.02), 0.2 * e)
for x, y, z in [(0.0, 0.0, 0.055), (0.045, -0.02, 0.05), (-0.03, -0.035, 0.05), (0.015, 0.035, 0.05)]:
    m.poner(esfera(0.033, seg=20, an=14), BAYA, ESQ @ T(x, y, z), tinte=C('#cf1f2f'))
    m.poner(esfera(0.007, seg=8, an=5), NEGRO, ESQ @ T(x + 0.008, y - 0.012, z + 0.0285), tinte=C('#3a0d10'))
mono(m, SATIN, T(-W + 0.17, FY - 0.03, Z0 + 2 * H - 0.07) @ R('Y', -0.12), 0.56, C('#d6293d'), ancho=0.075, vuelo=0.28, colas=0.34, abre=0.24)
ob = m.objeto(38)

# ---------- Dial iluminado ----------
DI = material('dial', m_dial, 0.0)
IMP = material('impreso', m_impreso, 0.0)
d = Malla('dial')
d.poner(placa(losa(DW, DH, 0.058, 8), 0.004), DI, T(DX, FY - 0.004, DZ) @ FRT)


def imp(forma, x, z, color, M=Matrix.Identity(4)):
    d.poner(forma, IMP, T(DX + x, FY - 0.0075, DZ + z) @ FRT @ M, tinte=C(color))


ROJO, CAFE = '#a3203a', '#5b2c18'
for dz in (0.045, -0.02):
    imp(placa(rect(-DW + 0.03, -0.0016, DW - 0.03, 0.0016), 0.001), 0, dz, CAFE)
for k in range(31):
    x = -DW + 0.035 + (2 * DW - 0.07) * k / 30
    g = k % 5 == 0
    imp(placa(rect(-0.0014, 0, 0.0014, 0.026 if g else 0.014), 0.001), x, 0.045, CAFE)
    if k % 3 == 0:
        imp(placa(rect(-0.0014, -0.016, 0.0014, 0), 0.001), x, -0.02, CAFE)
for k, t in enumerate(['54', '60', '70', '80', '100', '120', '160']):
    imp(letras(t, 0.034, 0.001, 0.0004), -DW + 0.035 + (2 * DW - 0.07) * k / 6, 0.092, CAFE)
for x, t, c in [(-0.15, 'Cartagena', ROJO), (0.065, 'Belén', CAFE), (0.185, 'Polo Norte', ROJO)]:
    imp(letras(t, 0.027 if t != 'Polo Norte' else 0.022, 0.001, 0.0003), x, 0.014, c)
for x, t, c in [(-0.17, 'Novena', CAFE), (-0.03, 'Velitas', ROJO), (0.12, 'Villancicos', CAFE)]:
    imp(letras(t, 0.027, 0.001, 0.0003), x, -0.062, c)
imp(placa(corazon(0.05, 30), 0.001), 0, -0.1, ROJO)
ob_d = d.objeto(30)

# ---------- Aguja ----------
e_ag = vacio('aguja', (DX, FY - 0.016, DZ))
ag = Malla('aguja-malla')
ag.poner(caja(0.0075, 0.006, DH * 1.82, 0.0018, 1), HULE, T(DX, FY - 0.016, DZ), tinte=C('#d41f34'))
ob_ag = ag.objeto(38, e_ag, (DX, FY - 0.016, DZ))
ob_ag.location = (0, 0, 0)


# ---------- Perillas ----------
def perilla(nombre, x):
    pos = Vector((x, FY - 0.024, ZC - 0.26))
    e = vacio(nombre, pos)
    p = Malla(nombre + '-malla')
    M = T(*pos) @ FRT
    def estria(r, z, seg=96):
        return [Vector((math.cos(TAU * i / seg) * r * (1 + 0.028 * (1 if i % 4 < 2 else -1)), math.sin(TAU * i / seg) * r * (1 + 0.028 * (1 if i % 4 < 2 else -1)), z)) for i in range(seg)]
    filas = [estria(0.1, 0.0), estria(0.104, 0.01), estria(0.1, 0.07), estria(0.092, 0.082)]
    v = [q for fila in filas for q in fila]
    f = [[j * 96 + i, j * 96 + (i + 1) % 96, (j + 1) * 96 + (i + 1) % 96, (j + 1) * 96 + i] for j in range(3) for i in range(96)]
    f.append([3 * 96 + i for i in range(96)])
    p.poner((v, f), BAQ, M, tinte=CREMA, var=0.5)
    p.poner(torno([(0.088, 0.078), (0.09, 0.086), (0.084, 0.092), (0.076, 0.09), (0.06, 0.083), (0.0, 0.08)], 56), ORO, M, tinte=DORADO, var=0.5)
    p.poner(caja(0.008, 0.052, 0.006, 0.002, 1), HULE, M @ T(0, 0.05, 0.088), tinte=C('#a3203a'))
    o = p.objeto(34, e, pos)
    o.location = (0, 0, 0)
    return o


ob_pi, ob_pd = perilla('perilla-izq', 0.235), perilla('perilla-der', 0.545)

# ---------- Antena ----------
AP = Vector((0.6, 0.2, Z0 + 2 * H - 0.05))
e_an = vacio('antena', AP, rot=(0, 0, 0))
an = Malla('antena-malla')
MA = T(*AP)
an.poner(esfera(0.04, seg=24, an=14), ORO, MA @ T(0, 0, 0.04), tinte=DORADO)
for i, (z0, z1, r) in enumerate([(0.05, 0.42, 0.017), (0.42, 0.76, 0.0125), (0.76, 1.04, 0.008)]):
    an.poner(torno([(r * 0.8, z0), (r, z0 + 0.008), (r, z1 - 0.012), (r * 0.9, z1 - 0.004), (r * 0.6, z1)], 18), CROMO, MA, tinte=C('#f3d9a2'))
an.poner(esfera(0.026, seg=20, an=14), ORO, MA @ T(0, 0, 1.055), tinte=DORADO)
ob_an = an.objeto(40, e_an, AP)
ob_an.location = (0, 0, 0)
e_an.rotation_euler = (0.12, 0.5, 0)
print('triangulos', triangulos(), flush=True)

TOMAS = [(-0.4, 0.28), (0.35, 0.35)]
if VISTA:
    vistas('radio', 1.2, TOMAS, centro=(0.05, 0, 0.68), radio=4.2)
    vistas('radio-cerca', 1.2, [(0.05, 0.12)], centro=(0.1, -0.2, 0.62), radio=2.4)
    vistas('radio-atras', 1.2, [(2.7, 0.3)], centro=(0.05, 0, 0.68), radio=4.2)
else:
    tex = [ob, ob_ag, ob_pi, ob_pd, ob_an]
    desplegar(tex, 0.0012)
    desplegar([ob_d], 0.002)
    guardar_blend('radio')
    e_ag.location.y -= 3  # la aguja se hornea aparte, para que no deje su sombra en el dial
    fin = hornear('radio', [ob, ob_pi, ob_pd, ob_an, ob_ag], 2048, luz=False, ao_dist=0.2, sombra=0.45)
    bpy.context.view_layer.update()
    fin_d = hornear('radio-dial', [ob_d], 1024, luz=False, ao_dist=0.08, sombra=0.25)
    e_ag.location.y += 3
    poner_final(tex, fin)
    poner_final([ob_d], fin_d)
    exportar('radio')
    vistas('radio-final', 1.2, TOMAS, centro=(0.05, 0, 0.68), radio=4.2)
    vistas('radio-final-cerca', 1.2, [(0.05, 0.12)], centro=(0.1, -0.2, 0.62), radio=2.4)
