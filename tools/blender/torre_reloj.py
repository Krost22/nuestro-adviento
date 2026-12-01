# Torre del Reloj de Cartagena (día 8): la muralla con sus tres arcos, la portada de piedra con su remate
# y la torre amarilla de dos cuerpos octagonales con su aguja.
# Nodos: torre (malla con textura) · esferas (relojes con luz) · numeros · hora-0…3 y minuto-0…3 (vacíos que giran) · veleta
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from partes import *

empezar(5)
K = Cartagena()
OCRE = C('#f3b43c')
OCRE2 = C('#f7c45a')
BLANCO = C('#fff6e6')
CAL = (1, 1, 1)
SUELO = 0.022
CY = 0.035  # centro de la torre (y)
m = Malla('torre')


def m_muralla(n):
    """Piedra por fuera; por la ciudad y dentro de los arcos, pañete ocre."""
    a = piedra(n)
    b = m_enlucido(n)
    x, y, z = n.sep(n.normal)
    px, py, pz = n.sep(n.pos)
    fuera = n.mate('MAXIMUM', n.mate('LESS_THAN', y, -0.5), n.mate('MAXIMUM', n.mate('GREATER_THAN', n.mate('ABSOLUTE', px), 0.449), n.mate('GREATER_THAN', pz, 0.545)))
    return dict(color=n.mezcla(fuera, b['color'], a['color']), rug=0.85,
                altura=n.mate('ADD', n.mate('MULTIPLY', a['altura'], fuera), n.mate('MULTIPLY', n.mate('MULTIPLY', b['altura'], 0.6), n.mate('SUBTRACT', 1, fuera))), fuerza=0.006)


MURALLA = material('muralla', m_muralla, 0.008)

# ---------- Plaza ----------
R0, Y0 = 0.492, -0.282
a0 = math.asin(Y0 / R0)
cont = [(math.cos(a) * R0, math.sin(a) * R0) for a in [a0 + (math.pi - 2 * a0) * i / 96 for i in range(97)]]
m.poner(placa(cont, SUELO), K.adoquin, T(0, 0, SUELO / 2))
cont2 = agrandar(cont, 0.004)
m.poner(placa(cont2, 0.012, [agrandar(cont, -0.012)]), K.labrada, T(0, 0, 0.0185), tinte=(0.9, 0.88, 0.86))

# ---------- Muralla con tres arcos ----------
W, YF, YA, HM = 0.45, -0.145, 0.2, 0.56
ARCOS = [(-0.305, 0.17, 0.3), (0.0, 0.19, 0.385), (0.305, 0.17, 0.3)]


def contorno_muralla(h):
    p = [(-W, 0)]
    for (x, w, alto) in ARCOS:
        r = w / 2
        p.append((x - r, 0))
        for i in range(17):
            a = math.pi * (1 - i / 16)
            p.append((x + math.cos(a) * r, alto - r + math.sin(a) * r))
        p.append((x + r, 0))
    return p + [(W, 0), (W, h), (-W, h)]


pared(m, MURALLA, contorno_muralla(HM - SUELO), YF, YA, tinte=OCRE, M=T(0, 0, SUELO))
# cordón y parapeto
for y, s in ((YF, -1), (YA, 1)):
    m.poner(tubo([(-W - 0.008, y + s * 0.004, HM - 0.03), (W + 0.008, y + s * 0.004, HM - 0.03)], 0.013, 12), K.labrada)
for x in (-W, W):
    m.poner(tubo([(x, YF - 0.004, HM - 0.03), (x, YA + 0.004, HM - 0.03)], 0.013, 12), K.labrada)
pa = [(-W + 0.004, YF + 0.004), (W - 0.004, YF + 0.004), (W - 0.004, YA - 0.004), (-W + 0.004, YA - 0.004)]
m.poner(placa(pa, 0.05, [agrandar(pa, -0.045)]), K.piedra, T(0, 0, HM + 0.02))
pb = agrandar(pa, 0.003)
m.poner(placa(pb, 0.012, [agrandar(pa, -0.05)]), K.labrada, T(0, 0, HM + 0.049), tinte=(0.92, 0.9, 0.86))
# marcos de piedra de los arcos laterales (dovelas)
for (x, w, alto) in (ARCOS[0], ARCOS[2]):
    n_ = 13
    r = w / 2
    for i in range(n_):
        a = math.pi * (i + 0.5) / n_
        g = 0.03 if i != n_ // 2 else 0.042
        M = T(x + math.cos(a) * (r + g / 2 - 0.002), YF - 0.002, SUELO + alto - r + math.sin(a) * (r + g / 2 - 0.002)) @ R('Y', -a)
        m.poner(caja(g, 0.022, math.pi * r / n_ * 1.02 + 0.003, 0.004, 1), K.labrada, M, tinte=mezclar((0.86, 0.84, 0.8), (1, 1, 1), rnd()))
    for s in (-1, 1):
        z = SUELO
        for k in range(6):
            h = (alto - r) / 6
            g = 0.034 if k % 2 else 0.026
            m.poner(caja(g, 0.022, h - 0.002, 0.004, 1), K.labrada, T(x + s * (r + g / 2 - 0.002), YF - 0.002, z + h / 2), tinte=mezclar((0.86, 0.84, 0.8), (1, 1, 1), rnd()))
            z += h
# por el lado de la ciudad: placas blancas y zócalo
for x in (-0.15, 0.15):
    bloque(m, K.blanco, x - 0.03, x + 0.03, YA - 0.002, YA + 0.005, 0.3, 0.345, 0.002, tinte=BLANCO)

# ---------- Portada de piedra ----------
PX, PY0 = 0.2, -0.205
w, alto = ARCOS[1][1], ARCOS[1][2]
r = w / 2
p = [(-PX, 0), (-r, 0)]
for i in range(21):
    a = math.pi * (1 - i / 20)
    p.append((math.cos(a) * r, alto - r + math.sin(a) * r))
p += [(r, 0), (PX, 0), (PX, HM - SUELO - 0.02), (-PX, HM - SUELO - 0.02)]
pared(m, K.labrada, p, PY0, YF + 0.01, M=T(0, 0, SUELO))
# arquivolta con dovelas y clave
n_ = 15
for i in range(n_):
    a = math.pi * (i + 0.5) / n_
    clave = i == n_ // 2
    g = 0.05 if clave else 0.032
    M = T(math.cos(a) * (r + g / 2 - 0.001), PY0 - (0.006 if clave else 0.003), SUELO + alto - r + math.sin(a) * (r + g / 2 - 0.001)) @ R('Y', -a)
    m.poner(caja(g, 0.026 if clave else 0.018, math.pi * r / n_ * (1.3 if clave else 1.06) + 0.003, 0.0035, 1), K.labrada, M, tinte=mezclar((0.86, 0.84, 0.8), (1, 1, 1), rnd()))
for s in (-1, 1):  # impostas
    bloque(m, K.labrada, s * r - 0.004 * s, s * (r + 0.034), PY0 - 0.01, PY0 + 0.01, SUELO + alto - r - 0.026, SUELO + alto - r - 0.012, 0.002)
    bloque(m, K.labrada, s * r - 0.002 * s, s * (r + 0.03), PY0 - 0.006, PY0 + 0.01, SUELO, SUELO + alto - r - 0.026, 0.002, tinte=(0.95, 0.93, 0.9))
# columnas pareadas sobre pedestal
ZC0, ZC1 = SUELO + 0.085, 0.455
for s in (-1, 1):
    bloque(m, K.labrada, s * 0.128, s * 0.215, PY0 - 0.04, PY0 + 0.01, SUELO, SUELO + 0.012, 0.002)
    bloque(m, K.labrada, s * 0.132, s * 0.211, PY0 - 0.036, PY0 + 0.01, SUELO + 0.012, ZC0 - 0.012, 0.003)
    bloque(m, K.labrada, s * 0.139, s * 0.204, PY0 - 0.038, PY0 - 0.034, SUELO + 0.024, ZC0 - 0.024, 0.002, tinte=(0.93, 0.9, 0.87))
    bloque(m, K.labrada, s * 0.128, s * 0.215, PY0 - 0.04, PY0 + 0.01, ZC0 - 0.012, ZC0, 0.002)
    for x in (0.151, 0.192):
        L = ZC1 - ZC0
        perfil = [(0.0, 0), (0.0195, 0), (0.0195, 0.006), (0.0185, 0.009), (0.0195, 0.013), (0.0175, 0.017), (0.0155, 0.02), (0.0155, L * 0.35), (0.0135, L - 0.036),
                  (0.0155, L - 0.032), (0.0155, L - 0.028), (0.0138, L - 0.025), (0.0138, L - 0.016), (0.0185, L - 0.01), (0.0195, L - 0.008)]
        m.poner(torno(perfil, 24), K.labrada, T(s * x, PY0 - 0.0165, ZC0))
        bloque(m, K.labrada, s * x - 0.0205, s * x + 0.0205, PY0 - 0.037, PY0 + 0.004, ZC1 - 0.008, ZC1, 0.0015)
    # nicho entre las columnas y el arco no hay campo: van estrías en la pilastra de atrás
# entablamento
for (d, z0, z1) in [(0.004, ZC1, ZC1 + 0.016), (0.008, ZC1 + 0.016, ZC1 + 0.026), (0.0, ZC1 + 0.026, ZC1 + 0.056), (0.01, ZC1 + 0.056, ZC1 + 0.064), (0.02, ZC1 + 0.064, ZC1 + 0.075), (0.03, ZC1 + 0.075, ZC1 + 0.086), (0.034, ZC1 + 0.086, ZC1 + 0.095)]:
    bloque(m, K.labrada, -PX - 0.012 - d, PX + 0.012 + d, PY0 - 0.034 - d, YF + 0.02, z0, z1, 0.002)
for i in range(11):  # triglifos y gotas
    x = -0.19 + i * 0.038
    for q in (-0.005, 0, 0.005):
        bloque(m, K.labrada, x + q - 0.0018, x + q + 0.0018, PY0 - 0.0375, PY0 - 0.03, ZC1 + 0.029, ZC1 + 0.054, 0.0)
    bloque(m, K.labrada, x - 0.008, x + 0.008, PY0 - 0.06, PY0 - 0.03, ZC1 + 0.0575, ZC1 + 0.064, 0.001)
ZE = ZC1 + 0.095

# Remate (frontón curvo con volutas)
der = catmull([(0.19, 0), (0.175, 0.022), (0.145, 0.05), (0.126, 0.09), (0.122, 0.13), (0.124, 0.165)], 8)
der = [(q.x, q.y) for q in [Vector((a[0], a[1], 0)) for a in der]]
tapa = [(0.136, 0.168), (0.136, 0.18)]
cup = [(math.cos(a) * 0.136, 0.18 + math.sin(a) * 0.088) for a in [math.pi * i / 22 for i in range(23)]]
perf = der + tapa + cup[1:-1]
perf = perf + [(-x, y) for x, y in (der + tapa)[::-1]]
pared(m, K.labrada, perf, PY0 - 0.012, PY0 + 0.048, M=T(0, 0, ZE))
orilla = [Vector((x, PY0 - 0.012, ZE + z)) for x, z in [(0.136, 0.18)] + cup[1:-1] + [(-0.136, 0.18)]]
for dy, rr in ((-0.004, 0.0105), (-0.016, 0.0075)):
    m.poner(tubo([q + Vector((q.x * 0.03, dy, 0.004)) for q in orilla], rr, 8), K.labrada)
for s in (-1, 1):
    cv = [Vector((s * x, PY0 - 0.012, ZE + z)) for x, z in der]
    m.poner(tubo([q + Vector((s * 0.002, -0.002, 0.002)) for q in cv], 0.0088, 8), K.labrada)
    bloque(m, K.labrada, s * 0.118, s * 0.146, PY0 - 0.024, PY0 + 0.05, ZE + 0.164, ZE + 0.18, 0.0025)
    # voluta
    pts, rad = [], []
    for i in range(40):
        t = i / 39
        a = t * TAU * 1.6 + math.pi * 0.5
        q = 0.024 * (1 - t) + 0.003
        pts.append((s * (0.185 - 0.006 + math.cos(a) * q * -1), PY0 - 0.018, ZE + 0.026 + math.sin(a) * q))
        rad.append(0.0068 * (1 - 0.6 * t))
    m.poner(tubo(pts, rad, 7), K.labrada)
    # pilastras del remate
    bloque(m, K.labrada, s * 0.088, s * 0.11, PY0 - 0.02, PY0, ZE, ZE + 0.164, 0.003)
    # pináculos con bola
    bx = s * 0.214
    bloque(m, K.labrada, bx - 0.018, bx + 0.018, PY0 - 0.036, PY0 + 0.0, ZE, ZE + 0.03, 0.003)
    m.poner(torno([(0, 0), (0.016, 0), (0.016, 0.004), (0.009, 0.01), (0.007, 0.016), (0.015, 0.026), (0.018, 0.036), (0.015, 0.047), (0.006, 0.054), (0.005, 0.058), (0.008, 0.064), (0.005, 0.07), (0, 0.074)], 18), K.labrada, T(bx, PY0 - 0.018, ZE + 0.03))
bloque(m, K.labrada, -0.136, 0.136, PY0 - 0.016, PY0 + 0.0, ZE + 0.164, ZE + 0.176, 0.002)
# panel con el escudo
hueco = arco(0.14, 0.135, 12, 0, 0.018)
m.poner(marco(hueco, 0.012, 0.014), K.labrada, T(0, PY0 - 0.014, ZE) @ FRENTE)
esc = [(0, -0.042), (0.016, -0.034), (0.026, -0.018), (0.028, 0.004), (0.026, 0.028), (0.012, 0.024), (0, 0.03), (-0.012, 0.024), (-0.026, 0.028), (-0.028, 0.004), (-0.026, -0.018), (-0.016, -0.034)]
m.poner(placa(esc, 0.012), K.labrada, T(0, PY0 - 0.016, ZE + 0.082) @ FRENTE, tinte=(1.0, 0.96, 0.9))
m.poner(placa([(x * 0.72, y * 0.72) for x, y in esc], 0.006), K.labrada, T(0, PY0 - 0.022, ZE + 0.082) @ FRENTE, tinte=(0.82, 0.76, 0.7))
m.poner(caja(0.005, 0.008, 0.044, 0.001, 1), K.labrada, T(0, PY0 - 0.025, ZE + 0.078))
m.poner(caja(0.03, 0.008, 0.005, 0.001, 1), K.labrada, T(0, PY0 - 0.025, ZE + 0.088))
for i in range(5):  # corona del escudo
    x = -0.02 + i * 0.01
    m.poner(esfera(0.0045, seg=10, an=8), K.labrada, T(x, PY0 - 0.018, ZE + 0.126 + 0.006 * math.cos((i - 2) * 0.8)))
bloque(m, K.labrada, -0.024, 0.024, PY0 - 0.023, PY0 - 0.01, ZE + 0.113, ZE + 0.12, 0.001)
# concha en lo alto del remate
for i in range(9):
    a = math.pi * (i + 0.5) / 9
    m.poner(tubo([(0, PY0 - 0.016, ZE + 0.196), (math.cos(a) * 0.02, PY0 - 0.023, ZE + 0.196 + math.sin(a) * 0.02), (math.cos(a) * 0.042, PY0 - 0.016, ZE + 0.196 + math.sin(a) * 0.042)], [0.002, 0.0065, 0.0075], 8), K.labrada)
m.poner(esfera(0.007, seg=12, an=8), K.labrada, T(0, PY0 - 0.022, ZE + 0.197))
# cruz sobre el remate
m.poner(torno([(0, 0), (0.014, 0), (0.012, 0.006), (0.006, 0.01), (0.009, 0.018), (0.004, 0.024), (0, 0.026)], 14), K.labrada, T(0, PY0 + 0.016, ZE + 0.262))

# ---------- Cuerpo bajo de la torre ----------
B, ZB0, ZB1 = 0.178, HM - 0.01, 0.868
bloque(m, K.enlucido, -B, B, CY - B, CY + B, ZB0, ZB1, tinte=OCRE)
cuad = [(-B, CY - B), (B, CY - B), (B, CY + B), (-B, CY + B)]
moldura(m, K.blanco, cuad, [(0.0, ZB1 - 0.05), (0.008, ZB1 - 0.048), (0.008, ZB1 - 0.036), (0.016, ZB1 - 0.03), (0.016, ZB1 - 0.02), (0.028, ZB1 - 0.01), (0.03, ZB1), (0.0, ZB1 + 0.006)], tinte=BLANCO)
moldura(m, K.blanco, cuad, [(0.0, 0.7), (0.007, 0.702), (0.007, 0.716), (0.0, 0.718)], tinte=BLANCO)
for sx in (-1, 1):
    for sy in (-1, 1):  # esquinas blancas
        bloque(m, K.blanco, sx * (B - 0.02), sx * (B + 0.004), CY + sy * (B - 0.02), CY + sy * (B + 0.004), ZB0, ZB1 - 0.04, 0.002, tinte=BLANCO)
        # bolitas en las esquinas de la cornisa
        m.poner(torno([(0, 0), (0.013, 0), (0.013, 0.006), (0.007, 0.012), (0.012, 0.022), (0.0135, 0.03), (0.009, 0.039), (0.003, 0.045), (0, 0.05)], 14), K.blanco, T(sx * (B - 0.004), CY + sy * (B - 0.004), ZB1 + 0.003), tinte=BLANCO)
for phi in (math.pi / 2, math.pi, -math.pi / 2):  # ventanitas con marco blanco
    F = T(0, CY, 0) @ R('Z', phi) @ T(0, -B, 0)
    v_ = arco(0.066, 0.11, 10, 0, 0.0)
    m.poner(placa(v_, 0.004), K.vidrio, F @ T(0, -0.001, 0.732) @ FRENTE, tinte=C('#ffb85c'), var=0.16)
    m.poner(marco(v_, 0.012, 0.014), K.blanco, F @ T(0, -0.004, 0.732) @ FRENTE, tinte=BLANCO)
    persianas(m, K.blanco, None, -0.033, 0.033, 0.735, 0.832, -0.005, 10, F, BLANCO, 0.003, 0.009, lambda z: 0.033 if z < 0.809 else math.sqrt(max(0, 0.033 ** 2 - (z - 0.809) ** 2)))
    m.poner(caja(0.004, 0.01, 0.108), K.blanco, F @ T(0, -0.007, 0.785), tinte=BLANCO)
    bloque(m, K.blanco, -0.05, 0.05, -0.016, 0.002, 0.722, 0.732, 0.002, M=F, tinte=BLANCO)

# hombros: de cuadrado a octágono
A1, C1 = 0.168, 0.092
oct1 = [(x, y + CY) for x, y in octo(A1, C1)]
base_oct = octo(A1 + 0.004, A1 + 0.002)
v, f = [], []
abajo = [(x, y + CY) for x, y in octo(B - 0.004, B - 0.012)]
arriba = [(x, y + CY) for x, y in octo(A1 + 0.012, C1 + 0.008)]
for q, z in ((abajo, ZB1 + 0.004), (arriba, ZB1 + 0.052)):
    v += [Vector((x, y, z)) for x, y in q]
for i in range(8):
    f.append([i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i])
f.append([8 + i for i in range(8)])
m.poner((v, f), K.enlucido, tinte=OCRE2, suave=False)

# ---------- Cuerpo del reloj ----------
Z1, Z2 = ZB1 + 0.05, 1.335


def columna_oct(contorno, z0, z1, mat, tinte):
    v = [Vector((x, y, z)) for z in (z0, z1) for x, y in contorno]
    n_ = len(contorno)
    f = [[i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i] for i in range(n_)]
    f.append([n_ + i for i in range(n_)])
    m.poner((v, f), mat, tinte=tinte, suave=False)


columna_oct(oct1, Z1 - 0.01, Z2, K.enlucido, OCRE)
moldura(m, K.blanco, oct1, [(0.0, Z1), (0.014, Z1 + 0.001), (0.014, Z1 + 0.013), (0.009, Z1 + 0.016), (0.009, Z1 + 0.024), (0.0, Z1 + 0.03)], tinte=BLANCO)
moldura(m, K.blanco, oct1, [(0.0, Z2 - 0.052), (0.005, Z2 - 0.051), (0.005, Z2 - 0.043), (0.0, Z2 - 0.042)], tinte=BLANCO)
moldura(m, K.blanco, oct1, [(0.0, Z2 - 0.03), (0.009, Z2 - 0.028), (0.009, Z2 - 0.018), (0.02, Z2 - 0.008), (0.02, Z2 + 0.0), (0.03, Z2 + 0.006), (0.031, Z2 + 0.014), (0.0, Z2 + 0.018)], tinte=BLANCO)
for (x, y) in oct1:  # aristas blancas
    d = Vector((x, y - CY, 0)).normalized()
    m.poner(caja(0.017, 0.017, Z2 - Z1 - 0.03), K.blanco, T(x - d.x * 0.0045, y - d.y * 0.0045, (Z1 + Z2) / 2) @ R('Z', math.atan2(d.y, d.x)), tinte=BLANCO)


def ventana_gotica(F, w, h, z, n_lamas, luz):
    v_ = ojiva(w, h, 8)
    m.poner(placa(v_, 0.004), K.vidrio, F @ T(0, 0.0, z) @ FRENTE, tinte=C('#ffb14e'), var=luz)
    m.poner(marco(v_, w * 0.17, 0.016), K.blanco, F @ T(0, -0.004, z) @ FRENTE, tinte=BLANCO)
    r_ = w / 2
    g = w
    cx_ = g - r_
    hh = math.sqrt(g * g - cx_ * cx_)

    def medio(zz):
        q = zz - z - (h - hh)
        if q <= 0:
            return r_
        return max(0.0, math.sqrt(max(0.0, g * g - q * q)) - cx_)
    persianas(m, K.blanco, None, -r_, r_, z + 0.004, z + h - 0.004, -0.004, n_lamas, F, BLANCO, 0.0028, h / n_lamas * 0.95, medio)
    m.poner(caja(w * 0.07, 0.012, h - 0.01), K.blanco, F @ T(0, -0.007, z + h / 2 - 0.003), tinte=BLANCO)
    bloque(m, K.blanco, -w * 0.72, w * 0.72, -0.016, 0.002, z - 0.012, z - 0.001, 0.002, M=F, tinte=BLANCO)


def cara(phi, a):
    return T(0, CY, 0) @ R('Z', phi) @ T(0, -a, 0)


diag = (A1 + C1) / math.sqrt(2)
for i in range(4):
    ventana_gotica(cara(math.pi / 4 + i * math.pi / 2, diag), 0.068, 0.215, Z1 + 0.075, 18, 0.28)
# relojes
ZR = Z1 + 0.185
RR = 0.0715
esf = Malla('esferas')
num = Malla('numeros')
ESFERA = material_liso('reloj-esfera', '#fff3d6', 0.4, 0, '#ffe3a6', 0.6)
TINTA = material_liso('reloj-tinta', '#2a1d16', 0.45)
ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
for i in range(4):
    phi = i * math.pi / 2
    F = cara(phi, A1)
    D = F @ T(0, 0, ZR) @ FRENTE
    m.poner(torno([(RR + 0.0135, 0.0), (RR + 0.0125, 0.008), (RR + 0.0085, 0.0135), (RR + 0.003, 0.0145), (RR - 0.002, 0.009), (RR - 0.003, 0.0)], 56), K.bronce, D)
    m.poner(torno([(RR + 0.0205, -0.002), (RR + 0.0195, 0.004), (RR + 0.0135, 0.004), (RR + 0.0125, -0.002)], 56), K.blanco, D, tinte=BLANCO)
    esf.poner(torno([(RR, 0.004), (RR * 0.9, 0.0045), (RR * 0.3, 0.0048), (0, 0.0048)], 56), ESFERA, D)
    for q in range(60):  # minutos
        an = TAU * q / 60
        g, L = (0.0022, 0.0075) if q % 5 == 0 else (0.0009, 0.0045)
        ro = RR * 0.945
        num.poner(([Vector((-g / 2, ro - L, 0)), Vector((g / 2, ro - L, 0)), Vector((g / 2, ro, 0)), Vector((-g / 2, ro, 0))], [[0, 1, 2, 3]]), TINTA, D @ T(0, 0, 0.0056) @ R('Z', -an))
    num.poner(torno([(RR * 0.966, 0.0), (RR * 0.95, 0.0004), (RR * 0.934, 0.0)], 56), TINTA, D @ T(0, 0, 0.0052))
    num.poner(torno([(RR * 0.59, 0.0), (RR * 0.58, 0.0003), (RR * 0.57, 0.0)], 48), TINTA, D @ T(0, 0, 0.0052))
    for q, tx in enumerate(ROM):
        an = TAU * q / 12
        num.poner(letras(tx, 0.0215, 0.0004, 0.0004), TINTA, D @ R('Z', -an) @ T(0, RR * 0.755, 0.0054) @ S(0.8, 1.0, 1))
    # frontoncito sobre el reloj
    wg, hg = C1 + 0.016, 0.07
    tri = [(-wg, 0), (wg, 0), (0, hg)]
    m.poner(placa(tri, 0.03), K.enlucido, F @ T(0, 0.002, Z2 + 0.014) @ FRENTE, tinte=OCRE)
    for s in (-1, 1):
        L = math.hypot(wg, hg)
        M = F @ T(s * wg / 2, -0.006, Z2 + 0.014 + hg / 2 + 0.004) @ R('Y', s * math.atan2(hg, wg))
        m.poner(caja(L + 0.012, 0.038, 0.009, 0.0015, 1), K.blanco, M, tinte=BLANCO)
        m.poner(caja(L + 0.002, 0.034, 0.006, 0.001, 1), K.blanco, M @ T(0, 0.001, -0.007), tinte=BLANCO)
    m.poner(torno([(0, 0), (0.008, 0), (0.005, 0.005), (0.0085, 0.013), (0.004, 0.02), (0, 0.024)], 12), K.blanco, F @ T(0, -0.006, Z2 + 0.014 + hg + 0.006), tinte=BLANCO)

# agujas (cada una cuelga de un vacío que el juego gira)
AGUJA = material_liso('reloj-aguja', '#1d1411', 0.35, 0.3)


def aguja(L, w):
    p = [(-w * 0.35, -L * 0.2), (w * 0.35, -L * 0.2), (w * 0.28, 0), (w * 0.36, L * 0.45), (w * 0.95, L * 0.6), (w * 0.34, L * 0.74), (0, L), (-w * 0.34, L * 0.74), (-w * 0.95, L * 0.6), (-w * 0.36, L * 0.45), (-w * 0.28, 0)]
    return mover(placa(p, 0.0012), FRENTE)


mh = Malla('aguja-hora')
mh.poner(aguja(0.041, 0.0078), AGUJA, T(0, -0.0012, 0))
mh.poner(mover(torno([(0.0046, 0), (0.0046, 0.0035), (0.003, 0.0045), (0, 0.0046)], 14), FRENTE), AGUJA)
oh = mh.objeto(35)
mm = Malla('aguja-minuto')
mm.poner(aguja(0.0615, 0.0056), AGUJA, T(0, -0.0032, 0))
om = mm.objeto(35)
for i in range(4):
    phi = i * math.pi / 2
    e = vacio(f'reloj-{i}', cara(phi, A1 + 0.0062) @ Vector((0, 0, ZR)), None, (0, 0, phi))
    for nombre, ob in (('hora', oh), ('minuto', om)):
        piv = vacio(f'{nombre}-{i}', (0, 0, 0), e)
        c = ob if i == 0 else ob.copy()
        if i:
            bpy.context.scene.collection.objects.link(c)
        c.name = f'aguja-{nombre}-{i}'
        c.parent = piv
        c.location = (0, 0, 0)

# techo hasta el segundo cuerpo
A2, C2 = 0.118, 0.0595
oct2 = [(x, y + CY) for x, y in octo(A2, C2)]
v = [Vector((x, y, z)) for q, z in (([(x, y + CY) for x, y in octo(A1 + 0.012, C1 + 0.006)], Z2 + 0.014), ([(x, y + CY) for x, y in octo(A2 + 0.012, C2 + 0.006)], Z2 + 0.062)) for x, y in q]
f = [[i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i] for i in range(8)] + [[8 + i for i in range(8)]]
m.poner((v, f), K.enlucido, tinte=OCRE2, suave=False)

# ---------- Segundo cuerpo ----------
Z3, Z4 = Z2 + 0.05, Z2 + 0.295
columna_oct(oct2, Z3, Z4, K.enlucido, OCRE)
moldura(m, K.blanco, oct2, [(0.0, Z3 + 0.005), (0.012, Z3 + 0.006), (0.012, Z3 + 0.018), (0.006, Z3 + 0.021), (0.006, Z3 + 0.027), (0.0, Z3 + 0.03)], tinte=BLANCO)
moldura(m, K.blanco, oct2, [(0.0, Z4 - 0.03), (0.007, Z4 - 0.028), (0.007, Z4 - 0.018), (0.016, Z4 - 0.009), (0.016, Z4 - 0.002), (0.024, Z4 + 0.004), (0.025, Z4 + 0.011), (0.0, Z4 + 0.014)], tinte=BLANCO)
for (x, y) in oct2:
    d = Vector((x, y - CY, 0)).normalized()
    m.poner(caja(0.012, 0.012, Z4 - Z3 - 0.03), K.blanco, T(x - d.x * 0.003, y - d.y * 0.003, (Z3 + Z4) / 2) @ R('Z', math.atan2(d.y, d.x)), tinte=BLANCO)
diag2 = (A2 + C2) / math.sqrt(2)
for i in range(8):
    ventana_gotica(cara(i * math.pi / 4, A2 if i % 2 == 0 else diag2), 0.05, 0.142, Z3 + 0.052, 13, 0.3)
# corona de piquitos
A3, C3 = A2 + 0.008, C2 + 0.004
diag3 = (A3 + C3) / math.sqrt(2)
for i in range(8):
    F = cara(i * math.pi / 4, A3 if i % 2 == 0 else diag3)
    wg = C3 if i % 2 == 0 else (A3 - C3) / math.sqrt(2)
    hg = 0.052
    m.poner(placa([(-wg, 0), (wg, 0), (0, hg)], 0.016), K.enlucido, F @ T(0, 0.004, Z4 + 0.011) @ FRENTE, tinte=OCRE2)
    for s in (-1, 1):
        L = math.hypot(wg, hg)
        m.poner(caja(L + 0.008, 0.024, 0.008, 0.0015, 1), K.blanco, F @ T(s * wg / 2, 0.001, Z4 + 0.011 + hg / 2 + 0.003) @ R('Y', s * math.atan2(hg, wg)), tinte=BLANCO)

# ---------- Aguja ----------
Z5, Z6 = Z4 + 0.012, Z4 + 0.42
A4, C4, A5, C5 = 0.104, 0.0425, 0.019, 0.0079
abajo, arriba = octo(A4, C4), octo(A5, C5)
FILAS = 10
v, f = [], []
for k in range(FILAS + 1):
    t = k / FILAS
    for (x0, y0), (x1, y1) in zip(abajo, arriba):
        v.append(Vector((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + CY, Z5 + (Z6 - Z5) * t)))
for k in range(FILAS):
    for i in range(8):
        f.append([k * 8 + i, k * 8 + (i + 1) % 8, (k + 1) * 8 + (i + 1) % 8, (k + 1) * 8 + i])


def m_aguja(n):
    d = m_enlucido(n)
    x, y, z = n.sep(n.pos)
    fr = n.mate('FRACT', n.mate('MULTIPLY', z, 34))
    linea = n.mapa(n.mate('ABSOLUTE', n.mate('SUBTRACT', fr, 0.5)), 0.42, 0.48)
    d['color'] = n.mezcla(n.mate('MULTIPLY', linea, 0.45), d['color'], n.hsv(n.tinte, s=1.1, v=0.5))
    d['altura'] = n.mate('SUBTRACT', n.mate('MULTIPLY', d['altura'], 0.5), n.mate('MULTIPLY', linea, 0.8))
    return d


AGUJA_M = material('aguja', m_aguja, 0.004)
m.poner((v, f), AGUJA_M, tinte=OCRE2, suave=False)
for (x0, y0), (x1, y1) in zip(abajo, arriba):  # nervios blancos
    m.poner(tubo([(x0, y0 + CY, Z5), (x1, y1 + CY, Z6)], [0.0072, 0.0038], 8), K.blanco, tinte=BLANCO)
incl = math.atan2(A4 - A5, Z6 - Z5)
for i in range(8):  # respiraderos
    card = i % 2 == 0
    t = 0.22 if card else 0.5
    a_ = A4 + (A5 - A4) * t
    if not card:
        a_ = ((A4 + C4) + ((A5 + C5) - (A4 + C4)) * t) / math.sqrt(2)
    F = cara(i * math.pi / 4, a_) @ T(0, 0, Z5 + (Z6 - Z5) * t) @ R('X', -incl)
    w_, h_ = (0.036, 0.072) if card else (0.017, 0.036)
    v_ = ojiva(w_, h_, 6, 0, -h_ / 2)
    m.poner(marco(v_, w_ * 0.2, 0.01), K.blanco, F @ T(0, -0.002, 0) @ FRENTE, tinte=BLANCO)
    m.poner(placa(v_, 0.003), K.vidrio, F @ T(0, -0.0005, 0) @ FRENTE, tinte=C('#ffb14e'), var=0.2)
    nl = 8 if card else 5
    for q in range(nl):
        zz = -h_ / 2 + h_ * (q + 0.5) / nl * 0.86
        ww = w_ * (1 if q < nl * 0.6 else 1 - (q - nl * 0.6) / nl * 1.6)
        m.poner(caja(ww, h_ / nl * 0.95, 0.002), K.blanco, F @ T(0, -0.0035, zz) @ R('X', 0.62), tinte=BLANCO)
# collarín y bola
m.poner(torno([(0.0, -0.006), (0.024, -0.006), (0.027, 0.0), (0.027, 0.006), (0.02, 0.011), (0.013, 0.02), (0.011, 0.03), (0.014, 0.036), (0.011, 0.041), (0.009, 0.048), (0, 0.05)], 24), K.blanco, T(0, CY, Z6), tinte=BLANCO)
m.poner(esfera(0.0165, seg=24, an=16), K.bronce, T(0, CY, Z6 + 0.062))
m.poner(cilindro(0.0028, 0.16, 8, 0.0018), K.bronce, T(0, CY, Z6 + 0.07))
ZV = Z6 + 0.12
for a, l in ((0, 'E'), (math.pi / 2, 'N'), (math.pi, 'O'), (-math.pi / 2, 'S')):
    M = T(0, CY, ZV) @ R('Z', a)
    m.poner(tubo([(0, 0, 0), (0.034, 0, 0)], 0.0016, 6), K.bronce, M)
    m.poner(mover(letras(l, 0.026, 0.003), FRENTE), K.bronce, M @ T(0.046, 0, 0) @ R('Z', -a))
m.poner(esfera(0.005, seg=12, an=8), K.bronce, T(0, CY, ZV))
# veleta (gira)
ev = vacio('veleta', (0, CY, Z6 + 0.185))
vel = Malla('flecha')
vel.poner(tubo([(-0.062, 0, 0), (0.06, 0, 0)], 0.0018, 6), K.bronce)
vel.poner(mover(placa([(0.056, -0.011), (0.082, 0), (0.056, 0.011)], 0.003), FRENTE), K.bronce)
vel.poner(mover(placa([(-0.074, -0.015), (-0.04, -0.011), (-0.034, 0), (-0.04, 0.011), (-0.074, 0.015), (-0.066, 0)], 0.003), FRENTE), K.bronce)
# un gallito
gallo = [(-0.02, 0.004), (0.012, 0.004), (0.021, 0.014), (0.02, 0.026), (0.028, 0.029), (0.02, 0.034), (0.016, 0.042), (0.01, 0.038), (0.004, 0.026), (-0.006, 0.02), (-0.016, 0.034), (-0.028, 0.036), (-0.032, 0.024), (-0.026, 0.012)]
vel.poner(mover(placa(gallo, 0.003), FRENTE), K.bronce)
vel.poner(cilindro(0.0026, 0.012, 8), K.bronce, T(0, 0, -0.008))
ov = vel.objeto(35, ev)
ZT = Z6 + 0.185 + 0.045

# ---------- Faroles y luces ----------
for x in (-0.115, 0.115):
    p_ = farol(m, K, T(x, PY0 - 0.002, 0.36), 0.8)
for x in (-0.43, 0.43):
    p_ = farol(m, K, T(x * 0.98, YF - 0.001, 0.36), 0.8)
for (x, w_, al) in ARCOS:
    luz_punto((x, 0.03, SUELO + al * 0.72), '#ffdcae', 0.5 if x else 0.75, 0.02)
for x in (-0.115, 0.115, -0.42, 0.42):
    yb = PY0 if abs(x) < 0.2 else YF
    luz_punto((x, yb - 0.06, 0.315), '#ffc27a', 0.6, 0.015)
for s in (-1, 1):  # reflectores al remate
    luz_foco((s * 0.19, PY0 - 0.16, ZE - 0.02), (s * 0.05, PY0, ZE + 0.2), '#ffcb88', 2.4, 60)
for i in range(4):  # y al cuerpo del reloj
    phi = math.pi / 4 + i * math.pi / 2
    d = Vector((math.sin(phi), -math.cos(phi), 0))
    luz_foco(Vector((0, CY, ZB1 + 0.012)) + d * 0.235, Vector((0, CY, Z2)) + d * 0.13, '#ffcf8f', 3.0, 80)
for i in range(4):
    phi = i * math.pi / 2
    d = Vector((math.sin(phi), -math.cos(phi), 0))
    luz_foco(Vector((0, CY, ZB1 + 0.02)) + d * 0.245, Vector((0, CY, Z2 - 0.06)) + d * 0.14, '#ffcf8f', 2.2, 70)
    luz_foco(Vector((0, CY, Z2 + 0.025)) + d * 0.17, Vector((0, CY, Z4)) + d * 0.1, '#ffb3b0', 1.8, 80)
for i in range(8):  # la aguja, rosada como en diciembre
    phi = i * math.pi / 4 + 0.2
    d = Vector((math.sin(phi), -math.cos(phi), 0))
    luz_foco(Vector((0, CY, Z4 + 0.05)) + d * 0.145, Vector((0, CY, Z6)) + d * 0.0, '#ff8fb4', 1.5, 60)

# la luz de la plaza, para que la muralla y la portada se lean de noche
for s in (-1, 1):
    luz_foco((s * 0.55, -0.95, 0.75), (s * 0.1, YF, 0.36), '#ffd9ac', 8.0, 70, 0.06)
for s in (-1, 1):
    luz_foco((s * 1.0, 0.75, 0.9), (s * 0.1, CY, 0.5), '#ffd0b0', 5.0, 70, 0.06)

obj = m.objeto(35)
oe = esf.objeto(35)
on = num.objeto(None)
print('triangulos', triangulos(), 'alto', ZT, flush=True)

if VISTA:
    vistas('torre', ZT, [(-0.4, 0.12), (0.5, 0.3), (2.6, 0.2)], centro=(0, 0, 1.12), radio=4.1)
    vistas('torre', ZT, [(-0.3, 0.1)], centro=(0, 0, 1.12), radio=4.1, noche=True)
    vistas('torre-a', ZT, [(-0.35, 0.25)], centro=(0, 0, 0.5), radio=1.9)
    vistas('torre-b', ZT, [(0.35, 0.1)], centro=(0, 0, 1.35), radio=1.9)
else:
    tex = [obj, ov]
    desplegar(tex, 0.0015)
    guardar_blend('torre-reloj')
    fin = hornear('torre-reloj', tex, 2048, luz=True, ao_dist=0.25, sombra=0.36, tam_luz=2048, muestras_luz=1024, recorte=98.5)
    poner_final(tex, fin)
    for o in (oe, on, oh, om):
        for nombre in ('var', 'tinte'):
            if nombre in o.data.attributes:
                o.data.attributes.remove(o.data.attributes[nombre])
    exportar('torre-reloj')
    vistas('torre-final', ZT, [(-0.4, 0.12), (2.6, 0.2)], centro=(0, 0, 1.12), radio=4.1)
    vistas('torre-final', ZT, [(-0.3, 0.1)], centro=(0, 0, 1.12), radio=4.1, noche=True)
    vistas('torre-final-a', ZT, [(-0.35, 0.25)], centro=(0, 0, 0.5), radio=1.9)
    vistas('torre-final-b', ZT, [(0.35, 0.1)], centro=(0, 0, 1.35), radio=1.9)
