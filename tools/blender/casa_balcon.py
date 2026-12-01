# Casa colonial del centro histórico de Cartagena (día 5): portada de piedra y portón con estoperoles, ventanas
# de reja, balcón corrido de madera con tejadillo, techo de teja y buganvilla.
# Nodos: casa (malla con textura) · plantas (buganvilla, materas y corona, con color en los vértices)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from partes import *

empezar(31)
K = Cartagena()
MURO = C('#f6c24a')
MURO2 = C('#f9cf68')
CREMA = C('#fff4df')
ZOCALO = C('#b4543a')
MAD = C('#8a5230')
MADO = C('#6f3f24')
HOJA = material_vertices('plantas', 0.5)
m = Malla('casa')
pl = Malla('plantas', hoja=True)


def m_gato(n):
    p = n.pos
    x, y, z = n.sep(p)
    raya = n.mate('SINE', n.mate('ADD', n.mate('MULTIPLY', z, 330), n.mate('MULTIPLY', n.ruido(p, 34, 2), 9)))
    f = n.ruido(p, 190, 3)
    c = n.mezcla(n.mapa(raya, 0.2, 0.75, 0, 0.75), '#f2a24d', '#c8692a')
    c = n.mezcla(n.mapa(n.var, 0.5, 0.51), c, '#fff3e2')
    c = n.mult(c, n.rampa(f, [(0.3, 0.8), (0.7, 1.0)]))
    return dict(color=c, rug=0.85, altura=f, fuerza=0.002)


def m_loza(n):
    c = n.mezcla(n.mapa(n.ruido(n.pos, 30, 3), 0.4, 0.7, 0, 0.15), n.tinte, '#c9b8a0')
    c = n.mezcla(n.mapa(n.ao(0.015, 8), 0.8, 0.3, 0, 0.5), c, n.hsv(n.tinte, v=0.5))
    return dict(color=c, rug=0.22)


def m_barro(n):
    p = n.pos
    r = n.ruido(p, 50, 4)
    c = n.rampa(r, [(0.3, '#b0542f'), (0.55, '#cf7247'), (0.75, '#e09a70')])
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, 0.6), c, '#4f2413')
    return dict(color=c, rug=0.82, altura=r, fuerza=0.002)


GATO = material('gato', m_gato, 0.0)
LOZA = material('loza', m_loza, 0.002)
BARRO = material('barro', m_barro, 0.002)

# ---------- Calle y andén ----------
G0 = 0.02
R0, Y0 = 0.502, -0.284
a0 = math.asin(Y0 / R0)
cont = [(math.cos(a) * R0, math.sin(a) * R0) for a in [a0 + (math.pi - 2 * a0) * i / 96 for i in range(97)]]
m.poner(placa(cont, G0), K.adoquin, T(0, 0, G0 / 2))
m.poner(placa(agrandar(cont, 0.004), 0.011, [agrandar(cont, -0.01)]), K.labrada, T(0, 0, 0.017), tinte=(0.9, 0.87, 0.84))
X, YF, YA = 0.385, -0.135, 0.305
AND = 0.036
an = [(-X - 0.018, YF - 0.085), (X + 0.018, YF - 0.085), (X + 0.018, YA - 0.02), (X + 0.004, YA + 0.004), (-X - 0.004, YA + 0.004), (-X - 0.018, YA - 0.02)]
m.poner(placa(an, AND - 0.004), K.labrada, T(0, 0, (AND + 0.004) / 2), tinte=(0.95, 0.9, 0.84))

# ---------- Muros ----------
Z1, ZT = 0.49, 0.955  # piso del balcón y altura del muro
EF = 0.03             # grosor de la fachada
bloque(m, K.enlucido, -X, X, YF + EF, YA, AND, ZT, tinte=MURO)
PUERTA = (0.0, 0.17, 0.32)
VENT_B = [(-0.262, 0.1, 0.125, 0.2), (0.262, 0.1, 0.125, 0.2)]           # x, ancho, z, alto
PUERTAS_A = [(-0.225, 0.118, 0.27), (0.0, 0.118, 0.27), (0.225, 0.118, 0.27)]  # x, ancho, alto
fach = [(-X, AND), (PUERTA[0] - PUERTA[1] / 2, AND), (PUERTA[0] - PUERTA[1] / 2, AND + PUERTA[2]), (PUERTA[0] + PUERTA[1] / 2, AND + PUERTA[2]), (PUERTA[0] + PUERTA[1] / 2, AND), (X, AND), (X, ZT), (-X, ZT)]
huecos = [rect(x - w / 2, z, x + w / 2, z + h) for x, w, z, h in VENT_B] + [rect(x - w / 2, Z1 + 0.012, x + w / 2, Z1 + 0.012 + h) for x, w, h in PUERTAS_A]
pared(m, K.enlucido, fach, YF, YF + EF, huecos, tinte=MURO)
planta = [(-X, YF), (X, YF), (X, YA), (-X, YA)]
# zócalo, esquinas y cornisa
for (x0, x1, y0, y1) in [(-X - 0.006, -0.135, YF - 0.006, YF + 0.004), (0.135, X + 0.006, YF - 0.006, YF + 0.004), (-X - 0.006, X + 0.006, YA - 0.004, YA + 0.006), (-X - 0.006, -X + 0.004, YF - 0.006, YA + 0.006), (X - 0.004, X + 0.006, YF - 0.006, YA + 0.006)]:
    bloque(m, K.enlucido, x0, x1, y0, y1, AND - 0.004, 0.105, tinte=ZOCALO)
    bloque(m, K.blanco, x0 - 0.002, x1 + 0.002, y0 - 0.002, y1 + 0.002, 0.105, 0.112, tinte=CREMA)
for sx in (-1, 1):
    for yy, s in ((YF, -1), (YA, 1)):
        bloque(m, K.blanco, sx * (X - 0.028), sx * (X + 0.004), yy - 0.004 * -s if s < 0 else yy - 0.028, yy + 0.028 if s < 0 else yy + 0.004, 0.112, ZT - 0.03, 0.002, tinte=CREMA)
moldura(m, K.blanco, planta, [(0.0, ZT - 0.06), (0.006, ZT - 0.058), (0.006, ZT - 0.046), (0.012, ZT - 0.04), (0.012, ZT - 0.03), (0.022, ZT - 0.02), (0.024, ZT - 0.008), (0.034, ZT), (0.034, ZT + 0.006), (0.0, ZT + 0.008)], tinte=CREMA)
moldura(m, K.blanco, planta, [(0.0, Z1 - 0.03), (0.005, Z1 - 0.029), (0.007, Z1 - 0.018), (0.005, Z1 - 0.012), (0.0, Z1 - 0.011)], tinte=CREMA)


# ---------- Tejas ----------
def media_teja(L, r0, r1, g=0.0028, seg=7, cobija=True, dentro=True):
    """Teja de barro: media caña que se angosta. Eje Y (de abajo hacia arriba), lomo hacia +Z."""
    v, f = [], []
    n_ = seg + 1
    for (y, r) in ((0, r0), (L * 0.5, (r0 + r1) / 2), (L, r1)):
        for capa in (0, 1):
            rr = r - (g if capa else 0)
            for i in range(n_):
                a = math.pi * i / seg
                v.append(Vector((math.cos(a) * rr, y, math.sin(a) * rr * 0.82 * (1 if cobija else -1))))
    fila = 2 * n_
    for k in range(2):
        for i in range(seg):
            a, b = k * fila + i, (k + 1) * fila + i
            f.append([a, b, b + 1, a + 1])
        for i in range(seg if dentro else 0):
            a, b = k * fila + n_ + i, (k + 1) * fila + n_ + i
            f.append([a, a + 1, b + 1, b])
    for i in range(seg):  # boca de la teja
        f.append([i, i + 1, n_ + i + 1, n_ + i])
    if not cobija:
        f = [c[::-1] for c in f]
    return v, f


def canal(L, r0, r1, seg=5):
    """La teja de abajo (boca arriba): solo se le ve la cara de adentro."""
    v = [Vector((math.cos(math.pi * i / seg) * r, y, -math.sin(math.pi * i / seg) * r * 0.82)) for y, r in ((0, r0), (L, r1)) for i in range(seg + 1)]
    return v, [[i, seg + 1 + i, seg + 2 + i, i + 1] for i in range(seg)]


def faldon(A, B, arriba, alto, limite, paso=0.0345, largo=0.072, solape=0.0555):
    """Cubre un agua del techo. A→B es el alero; `arriba` el vector pendiente; limite(v) → (u mínimo, u máximo)."""
    A, B = Vector(A), Vector(B)
    ex = (B - A).normalized()
    ey = Vector(arriba).normalized()
    ez = ex.cross(ey).normalized()
    M = Matrix((ex, ey, ez)).transposed().to_4x4()
    M.translation = A
    W_ = (B - A).length
    n_ = round(W_ / paso)
    p = W_ / n_
    filas = math.ceil(alto / solape)
    for c in range(n_ + 1):
        for q in range(filas):
            y = q * solape - 0.012
            for cob in (False, True):
                u = c * p + (0 if cob else p / 2)
                u0, u1 = limite(min(alto, y + 0.03))
                if u < u0 - 0.004 or u > u1 + 0.004 or u > W_ + 0.001:
                    continue
                L = min(largo, alto - y + 0.004)
                if L < 0.02:
                    continue
                if cob:
                    Mi = M @ T(u + rnd(-0.0012, 0.0012), y + rnd(-0.003, 0.003), 0.0105) @ R('Z', rnd(-0.03, 0.03)) @ R('X', -0.06)
                    m.poner(media_teja(L, 0.0155, 0.0125, dentro=q == 0), K.teja, Mi)
                else:
                    Mi = M @ T(u, y + rnd(-0.002, 0.002) - 0.004, 0.0125) @ R('X', -0.05)
                    m.poner(canal(L, 0.0145, 0.0165) if q else media_teja(L, 0.0145, 0.0165, 0.002, 5, False), K.teja, Mi, var=rnd(0.05, 0.45))
    return M


def caballete(A, B, r=0.02, largo=0.066, solape=0.05):
    """Fila de tejas sobre una cumbrera o limatesa (de A hacia B, subiendo)."""
    A, B = Vector(A), Vector(B)
    d = B - A
    L = d.length
    ey = d.normalized()
    ex = ey.cross(Vector((0, 0, 1))).normalized()
    ez = ex.cross(ey)
    M = Matrix((ex, ey, ez)).transposed().to_4x4()
    n_ = max(1, round(L / solape))
    for i in range(n_):
        Mi = M.copy()
        Mi.translation = A + ey * (i * L / n_ - 0.006)
        m.poner(media_teja(largo, r, r * 0.82, 0.003, 8), K.teja, Mi @ T(0, 0, 0.002) @ R('Z', rnd(-0.03, 0.03)) @ R('X', -0.05))


# techo a cuatro aguas
VO = 0.05
x0, x1, yf, ya = -X - VO, X + VO, YF - VO, YA + VO
ZA = ZT + 0.006   # altura del alero
ALT = 0.215       # altura de la cumbrera sobre el alero
pr = (ya - yf) / 2
cum0, cum1 = Vector((x0 + pr * 0.92, (yf + ya) / 2, ZA + ALT)), Vector((x1 - pr * 0.92, (yf + ya) / 2, ZA + ALT))
# entablado bajo las tejas
v = [Vector((x0, yf, ZA)), Vector((x1, yf, ZA)), Vector((x1, ya, ZA)), Vector((x0, ya, ZA)), cum0, cum1]
m.poner((v, [[0, 1, 5, 4], [1, 2, 5], [2, 3, 4, 5], [3, 0, 4], [3, 2, 1, 0]]), K.mx, tinte=MADO, var=0.4, suave=False)
for (a, b) in [((x0, yf), (x1, yf)), ((x1, yf), (x1, ya)), ((x1, ya), (x0, ya)), ((x0, ya), (x0, yf))]:
    A, B = Vector((*a, ZA - 0.006)), Vector((*b, ZA - 0.006))
    m.poner(tubo([A, B], 0.0085, 4), K.mx if a[1] == b[1] else K.my, tinte=MADO)
# canecillos bajo el alero
for i in range(17):
    x = -X + 0.02 + i * (2 * X - 0.04) / 16
    for y, s in ((YF, -1), (YA, 1)):
        bloque(m, K.my, x - 0.007, x + 0.007, min(y, y + s * 0.046), max(y, y + s * 0.046), ZA - 0.024, ZA - 0.004, 0.003, tinte=MADO)
for i in range(10):
    y = YF + 0.02 + i * (YA - YF - 0.04) / 9
    for x, s in ((-X, -1), (X, 1)):
        bloque(m, K.mx, min(x, x + s * 0.046), max(x, x + s * 0.046), y - 0.007, y + 0.007, ZA - 0.024, ZA - 0.004, 0.003, tinte=MADO)
hf = math.hypot(pr, ALT)
mx = pr * 0.92
hl = math.hypot(mx, ALT)
ANCHO, FONDO = x1 - x0, ya - yf
faldon((x0, yf, ZA), (x1, yf, ZA), (0, pr, ALT), hf, lambda q: (mx * q / hf, ANCHO - mx * q / hf))
faldon((x1, ya, ZA), (x0, ya, ZA), (0, -pr, ALT), hf, lambda q: (mx * q / hf, ANCHO - mx * q / hf))
faldon((x1, yf, ZA), (x1, ya, ZA), (-mx, 0, ALT), hl, lambda q: (pr * q / hl, FONDO - pr * q / hl))
faldon((x0, ya, ZA), (x0, yf, ZA), (mx, 0, ALT), hl, lambda q: (pr * q / hl, FONDO - pr * q / hl))
for a, b in [((x0, yf), cum0), ((x0, ya), cum0), ((x1, yf), cum1), ((x1, ya), cum1)]:
    caballete(Vector((*a, ZA + 0.012)), b + Vector((0, 0, 0.012)))
caballete(cum0 + Vector((-0.004, 0, 0.016)), cum1 + Vector((0.004, 0, 0.016)), 0.022)
for c in (cum0, cum1):  # remates de barro
    m.poner(torno([(0, 0), (0.02, 0), (0.018, 0.008), (0.008, 0.016), (0.013, 0.027), (0.015, 0.036), (0.01, 0.046), (0.003, 0.056), (0, 0.06)], 16), BARRO, T(c.x, c.y, c.z + 0.022))

# ---------- Portada y portón ----------
px, pw, ph = PUERTA
zp = AND
for s in (-1, 1):
    bx = s * (pw / 2 + 0.022)
    bloque(m, K.labrada, bx - 0.026, bx + 0.026, YF - 0.024, YF + 0.02, zp, zp + 0.05, 0.003)
    bloque(m, K.labrada, bx - 0.021, bx + 0.021, YF - 0.018, YF + EF, zp + 0.05, zp + ph - 0.016, 0.003)
    bloque(m, K.labrada, bx - 0.012, bx + 0.012, YF - 0.021, YF - 0.016, zp + 0.066, zp + ph - 0.032, 0.002, tinte=(0.94, 0.9, 0.86))
    for (d, z0, z1) in ((0.003, -0.016, -0.011), (0.0, -0.011, -0.005), (0.006, -0.005, 0.006)):
        bloque(m, K.labrada, bx - 0.022 - d, bx + 0.022 + d, YF - 0.019 - d, YF + 0.01, zp + ph + z0, zp + ph + z1, 0.0015)
XL = pw / 2 + 0.052
for (d, z0, z1) in ((0.0, 0.006, 0.03), (0.005, 0.03, 0.037), (0.012, 0.037, 0.045), (0.02, 0.045, 0.053)):
    bloque(m, K.labrada, -XL - d, XL + d, YF - 0.02 - d, YF + 0.01, zp + ph + z0, zp + ph + z1, 0.002)
bloque(m, K.labrada, -0.017, 0.017, YF - 0.032, YF, zp + ph - 0.004, zp + ph + 0.036, 0.004)  # clave
for x in (-0.085, 0.085):
    m.poner(torno([(0, -0.003), (0.0105, -0.003), (0.0115, 0), (0.008, 0.004), (0, 0.006)], 16), K.labrada, T(x, YF - 0.02, zp + ph + 0.0185) @ FRENTE)
bloque(m, K.labrada, -XL - 0.005, XL + 0.005, YF - 0.06, YF + 0.02, AND - 0.01, AND + 0.012, 0.004)  # escalón
# portón de dos hojas
YP = YF + 0.016
for s in (-1, 1):
    cx = s * pw / 4
    for i in range(5):
        xx = cx + (i - 2) * 0.0168
        bloque(m, K.mz, xx - 0.0078, xx + 0.0078, YP, YP + 0.012, zp + 0.012, zp + ph, 0.0012, tinte=MAD)
    for z0 in (0.018, 0.115, 0.212, 0.3):
        bloque(m, K.mx, cx - 0.04, cx + 0.04, YP - 0.004, YP + 0.002, zp + z0, zp + z0 + 0.014, 0.0015, tinte=MADO)
    for q in range(11):  # estoperoles
        for i in range(4):
            z = zp + 0.04 + q * 0.0265
            if z > zp + ph - 0.015:
                continue
            m.poner(torno([(0.0042, 0), (0.0036, 0.0022), (0.0018, 0.0036), (0, 0.004)], 10), K.bronce, T(cx + (i - 1.5) * 0.0205, YP - 0.0035, z) @ FRENTE)
# postigo y aldaba
for (a, b, c, d) in ((0.012, 0.016, 0.02, 0.2), (0.066, 0.07, 0.02, 0.2), (0.012, 0.07, 0.196, 0.2)):
    bloque(m, K.mz, a, b, YP - 0.006, YP, zp + c, zp + d, 0.001, tinte=MADO)
for s in (-1, 1):
    m.poner(torno([(0.009, 0), (0.009, 0.003), (0.004, 0.006), (0, 0.007)], 16), K.bronce, T(s * 0.026, YP - 0.004, zp + 0.175) @ FRENTE)
    m.poner(anillo(0.0095, 0.0017, 20, 6), K.bronce, T(s * 0.026, YP - 0.011, zp + 0.166) @ FRENTE)
bloque(m, K.mz, -0.004, 0.004, YP - 0.006, YP + 0.002, zp + 0.012, zp + ph, 0.001, tinte=MADO)

# corona navideña con moño rojo
zc, yc = zp + 0.235, YP - 0.014
for i in range(340):
    a = TAU * i / 340 * 5
    b = rnd(0, TAU)
    c = Vector((math.cos(a) * 0.034, 0, math.sin(a) * 0.034))
    n_ = (c.normalized() * math.cos(b) + Vector((0, -1, 0)) * abs(math.sin(b)))
    t = Vector((-math.sin(a), 0, math.cos(a)))
    d = (n_ * 0.8 + t * 0.7).normalized()
    o = Vector((0, yc, zc)) + c + n_ * 0.003
    w = d.cross(Vector((0, 1, 0.2))).normalized() * 0.0012
    q = o + d * rnd(0.011, 0.016)
    c1, c2 = C('#1f5a30'), mezclar(C('#3f8f45'), C('#83bd62'), rnd())
    pl.poner(([o - w, o + w, q], [[0, 1, 2]]), HOJA, tinte=[c1, c1, c2])
for i in range(9):
    a = TAU * i / 9 + 0.35
    if abs(a - math.pi * 1.5) < 0.5:
        continue
    m.poner(esfera(0.0042, seg=10, an=8), LOZA, T(math.cos(a) * 0.034, yc - 0.011, zc + math.sin(a) * 0.034), tinte=C('#d5122c'))
for s in (-1, 1):
    lazo = catmull([(0, yc - 0.014, zc - 0.034), (s * 0.012, yc - 0.018, zc - 0.026), (s * 0.02, yc - 0.015, zc - 0.034), (s * 0.012, yc - 0.013, zc - 0.041), (0, yc - 0.014, zc - 0.035)], 6)
    m.poner(tubo(lazo, 0.0026, 6), LOZA, tinte=C('#c50f28'))
    m.poner(tubo(catmull([(0, yc - 0.014, zc - 0.035), (s * 0.006, yc - 0.015, zc - 0.05), (s * 0.011, yc - 0.014, zc - 0.066)], 5), [0.0024] * 6 + [0.003] * 5, 6), LOZA, tinte=C('#c50f28'))
m.poner(esfera(0.0042, 1.1, 1, 1, 10, 8), LOZA, T(0, yc - 0.015, zc - 0.034), tinte=C('#c50f28'))

# ---------- Ventanas de reja (primer piso) ----------
for (x, w, z, h) in VENT_B:
    bloque(m, K.vidrio, x - w / 2 - 0.004, x + w / 2 + 0.004, YF + EF - 0.003, YF + EF + 0.001, z - 0.004, z + h + 0.004, tinte=C('#ffbe6a'), var=0.2)
    for s in (-1, 1):  # postigos entreabiertos adentro
        bloque(m, K.mz, x + s * w / 2 - s * 0.028, x + s * w / 2, YF + EF - 0.011, YF + EF - 0.005, z, z + h, 0.001, tinte=MAD)
    for q in (0.33, 0.66):
        bloque(m, K.mx, x - w / 2, x + w / 2, YF + EF - 0.008, YF + EF - 0.003, z + h * q - 0.002, z + h * q + 0.002, tinte=MADO)
    bloque(m, K.mz, x - 0.002, x + 0.002, YF + EF - 0.008, YF + EF - 0.003, z, z + h, tinte=MADO)
    W2 = w / 2 + 0.018
    # repisa: molduras que bajan hacia el muro
    for (d, z0, z1) in ((0.052, -0.012, 0.0), (0.046, -0.02, -0.012), (0.036, -0.03, -0.02), (0.026, -0.042, -0.03), (0.014, -0.056, -0.042)):
        bloque(m, K.blanco, x - W2 - d * 0.16, x + W2 + d * 0.16, YF - d, YF + 0.004, z + z0, z + z1, 0.002, tinte=CREMA)
    # reja de balaustres torneados
    for i in range(6):
        bx = x - W2 + 0.011 + i * (2 * W2 - 0.022) / 5
        m.poner(balaustre(h, 0.0062, 10), K.mz, T(bx, YF - 0.037, z), tinte=MAD)
    for s in (-1, 1):
        for yy in (YF - 0.022, YF - 0.008):
            m.poner(balaustre(h, 0.0055, 8), K.mz, T(x + s * (W2 - 0.011), yy, z), tinte=MAD)
    for zz in (z, z + h * 0.5, z + h - 0.008):
        bloque(m, K.mx, x - W2 + 0.003, x + W2 - 0.003, YF - 0.044, YF - 0.03, zz, zz + 0.008, 0.0015, tinte=MADO)
        for s in (-1, 1):
            bloque(m, K.my, x + s * (W2 - 0.011) - 0.006, x + s * (W2 - 0.011) + 0.006, YF - 0.044, YF, zz, zz + 0.008, 0.0015, tinte=MADO)
    # guardapolvo
    for (d, z0, z1) in ((0.05, 0.0, 0.009), (0.058, 0.009, 0.017), (0.05, 0.017, 0.023), (0.04, 0.023, 0.032), (0.028, 0.032, 0.043), (0.015, 0.043, 0.056)):
        bloque(m, K.blanco, x - W2 - d * 0.16, x + W2 + d * 0.16, YF - d, YF + 0.004, z + h + z0, z + h + z1, 0.002, tinte=CREMA)

# ---------- Puertas del balcón ----------
for (x, w, h) in PUERTAS_A:
    z = Z1 + 0.012
    bloque(m, K.vidrio, x - w / 2 - 0.004, x + w / 2 + 0.004, YF + EF - 0.004, YF + EF + 0.001, z, z + h + 0.004, tinte=C('#ffc878'), var=0.3)
    # hojas de vidrio con sus palillos
    for s in (-1, 1):
        a, b = (x, x + w / 2) if s > 0 else (x - w / 2, x)
        for (p0, p1) in ((a, a + 0.007), (b - 0.007, b)):
            bloque(m, K.mz, p0, p1, YF + EF - 0.012, YF + EF - 0.003, z, z + h, 0.001, tinte=MAD)
        bloque(m, K.mx, a, b, YF + EF - 0.013, YF + EF - 0.003, z, z + 0.07, 0.001, tinte=MAD)
        bloque(m, K.mx, a + 0.013, b - 0.013, YF + EF - 0.0155, YF + EF - 0.01, z + 0.012, z + 0.058, 0.002, tinte=MADO)
        for q in (0.36, 0.5, 0.64, 0.78, 0.97):
            bloque(m, K.mx, a, b, YF + EF - 0.011, YF + EF - 0.003, z + h * q, z + h * q + 0.006, tinte=MAD)
    # cortina recogida
    for s in (-1, 1):
        pts = [(x + s * (w / 2 - 0.016), YF + EF - 0.006, z + h), (x + s * (w / 2 - 0.02), YF + EF - 0.006, z + h * 0.7), (x + s * (w / 2 - 0.013), YF + EF - 0.006, z + h * 0.45), (x + s * (w / 2 - 0.018), YF + EF - 0.006, z + h * 0.26)]
        m.poner(tubo(catmull(pts, 6), [0.011 - 0.0003 * i if i < 12 else 0.007 + 0.0004 * (i - 12) for i in range(19)], 10, True, 0, lambda i, a: 1 + 0.16 * math.sin(a * 5)), LOZA, tinte=C('#fff2e4'))
    # marco
    cont_p = rect(x - w / 2, z, x + w / 2, z + h)
    m.poner(placa([(x - w / 2 - 0.015, z), (x + w / 2 + 0.015, z), (x + w / 2 + 0.015, z + h + 0.016), (x - w / 2 - 0.015, z + h + 0.016)], 0.014, [cont_p]), K.blanco, T(0, YF - 0.003, 0) @ FRENTE, tinte=CREMA)
    bloque(m, K.blanco, x - w / 2 - 0.022, x + w / 2 + 0.022, YF - 0.018, YF + 0.002, z + h + 0.016, z + h + 0.026, 0.002, tinte=CREMA)
    # contraventanas de celosía abiertas contra el muro
    for s in (-1, 1):
        wp = 0.05
        Mh = T(x + s * (w / 2 + 0.004), YF - 0.012, z) @ R('Z', s * -0.34) @ S(s, 1, 1)
        for (a, b, c, d) in ((0, 0.007, 0, h), (wp - 0.007, wp, 0, h)):
            bloque(m, K.mz, a, b, -0.005, 0.005, c, d, 0.001, M=Mh, tinte=MAD)
        for (c, d) in ((0, 0.012), (h * 0.5 - 0.005, h * 0.5 + 0.005), (h - 0.012, h)):
            bloque(m, K.mx, 0.004, wp - 0.004, -0.0045, 0.0045, c, d, 0.001, M=Mh, tinte=MAD)
        for (za, zb) in ((0.013, h * 0.5 - 0.006), (h * 0.5 + 0.006, h - 0.013)):
            nl = 11
            for q in range(nl):
                m.poner(caja(wp - 0.012, 0.0095, 0.0022), K.mx, Mh @ T(wp / 2, 0, za + (zb - za) * (q + 0.5) / nl) @ R('X', 0.62), tinte=MAD)

# ---------- Balcón ----------
BX, BY = 0.335, YF - 0.152
ZB = Z1
for i in range(27):  # tablas del piso
    xx = -BX + (i + 0.5) * 2 * BX / 27
    bloque(m, K.my, xx - BX / 27 + 0.0008, xx + BX / 27 - 0.0008, BY + 0.004, YF + 0.004, ZB - 0.004, ZB + 0.008, 0.001, tinte=MAD)
bloque(m, K.mx, -BX - 0.006, BX + 0.006, BY - 0.008, BY + 0.012, ZB - 0.022, ZB + 0.006, 0.003, tinte=MADO)
bloque(m, K.mx, -BX - 0.009, BX + 0.009, BY - 0.011, BY + 0.01, ZB + 0.004, ZB + 0.01, 0.002, tinte=MAD)
for s in (-1, 1):
    bloque(m, K.my, s * BX - 0.008, s * BX + 0.008, BY, YF + 0.002, ZB - 0.02, ZB + 0.004, 0.003, tinte=MADO)
for i in range(13):  # recortes decorativos bajo el borde
    xx = -BX + 0.02 + i * (2 * BX - 0.04) / 12
    m.poner(torno([(0, -0.016), (0.004, -0.013), (0.007, -0.006), (0.004, -0.002), (0.006, 0.0), (0, 0.001)], 10), K.mz, T(xx, BY - 0.001, ZB - 0.021), tinte=MAD)
# canes (ménsulas talladas)
perfil = [(0, 0), (0.148, 0), (0.148, -0.016), (0.14, -0.026), (0.128, -0.024), (0.12, -0.016), (0.106, -0.018), (0.096, -0.034), (0.08, -0.042), (0.062, -0.038), (0.052, -0.046), (0.044, -0.064), (0.028, -0.078), (0.012, -0.082), (0, -0.092)]
for xx in (-0.315, -0.189, -0.063, 0.063, 0.189, 0.315):
    if abs(xx) < 0.1:  # los del centro son más cortos para no tapar la portada
        pf = [(x, max(z, -0.03)) for x, z in perfil]
    else:
        pf = perfil
    m.poner(placa(pf, 0.022), K.my, T(xx, YF, ZB - 0.004) @ R('Z', -math.pi / 2) @ FRENTE, tinte=MAD)
# baranda
ZR0, ZR1 = ZB + 0.02, ZB + 0.135
POSTES = [-BX, -0.112, 0.112, BX]
bloque(m, K.mx, -BX, BX, BY - 0.004, BY + 0.01, ZR0 - 0.005, ZR0 + 0.004, 0.0015, tinte=MAD)
bloque(m, K.mx, -BX - 0.004, BX + 0.004, BY - 0.009, BY + 0.015, ZR1, ZR1 + 0.011, 0.003, tinte=MADO)
for s in (-1, 1):
    bloque(m, K.my, s * BX - 0.007, s * BX + 0.007, BY, YF, ZR0 - 0.005, ZR0 + 0.004, 0.0015, tinte=MAD)
    bloque(m, K.my, s * BX - 0.011, s * BX + 0.011, BY, YF, ZR1, ZR1 + 0.011, 0.003, tinte=MADO)
HB = ZR1 - ZR0 - 0.004
for a, b in zip(POSTES, POSTES[1:]):
    n_ = round((b - a) / 0.0265)
    for i in range(1, n_):
        m.poner(balaustre(HB, 0.0072, 10), K.mz, T(a + (b - a) * i / n_, BY + 0.003, ZR0 + 0.004), tinte=MAD)
for s in (-1, 1):
    for i in range(1, 6):
        m.poner(balaustre(HB, 0.0072, 10), K.mz, T(s * BX, BY + 0.003 + 0.149 * i / 6, ZR0 + 0.004), tinte=MAD)
# postes
ZP1 = ZB + 0.302
for xx in POSTES:
    M = T(xx, BY + 0.003, ZB + 0.008)
    m.poner(caja(0.019, 0.019, ZR1 - ZB, 0.002, 1, True), K.mz, M, tinte=MAD)
    L = ZP1 - ZR1 - 0.02
    prf = [(0, 0), (0.0095, 0), (0.0095, 0.01), (0.006, 0.014), (0.0072, 0.02), (0.0088, L * 0.3), (0.0085, L * 0.5), (0.006, L - 0.03), (0.0078, L - 0.026), (0.0078, L - 0.021), (0.006, L - 0.018), (0.0095, L - 0.008), (0.0095, L), (0, L)]
    m.poner(torno(prf, 14), K.mz, T(xx, BY + 0.003, ZR1 + 0.01), tinte=MAD)
    # zapata
    zap = [(-0.036, 0.016), (-0.036, 0.009), (-0.026, 0.006), (-0.018, -0.002), (0.018, -0.002), (0.026, 0.006), (0.036, 0.009), (0.036, 0.016)]
    m.poner(placa(zap, 0.016), K.mx, T(xx, BY + 0.003, ZP1 - 0.004) @ FRENTE, tinte=MADO)
bloque(m, K.mx, -BX - 0.016, BX + 0.016, BY - 0.006, BY + 0.012, ZP1 + 0.011, ZP1 + 0.026, 0.002, tinte=MADO)
for s in (-1, 1):
    bloque(m, K.my, s * BX - 0.008, s * BX + 0.008, BY, YF + 0.002, ZP1 + 0.011, ZP1 + 0.026, 0.002, tinte=MADO)
# tejadillo
ya_, yb_ = YF + 0.002, BY - 0.036
za_, zb_ = ZP1 + 0.088, ZP1 + 0.03
TX = BX + 0.03
v = [Vector((-TX, yb_, zb_)), Vector((TX, yb_, zb_)), Vector((TX, ya_, za_)), Vector((-TX, ya_, za_))]
v += [q - Vector((0, 0, 0.007)) for q in v]
m.poner((v, [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [3, 7, 4, 0]]), K.my, tinte=MAD, var=0.5, suave=False)
for i in range(15):  # viguitas
    xx = -TX + 0.012 + i * (2 * TX - 0.024) / 14
    A, B = Vector((xx, yb_ + 0.004, zb_ - 0.012)), Vector((xx, ya_, za_ - 0.012))
    m.poner(tubo([A, B], 0.0058, 4, True, 0), K.my, tinte=MADO)
lt = math.hypot(ya_ - yb_, za_ - zb_)
faldon((-TX, yb_, zb_), (TX, yb_, zb_), (0, ya_ - yb_, za_ - zb_), lt, lambda q: (0, 2 * TX), 0.0335, 0.06, 0.047)
bloque(m, K.blanco, -TX, TX, YF - 0.012, YF + 0.004, za_ + 0.014, za_ + 0.026, 0.004, tinte=CREMA)


# ---------- Ventanas de los lados y de atrás ----------
def ventana(F, w, h, z, luz=0.0):
    m.poner(placa(rect(-w / 2, 0, w / 2, h), 0.004), K.vidrio, F @ T(0, 0, z) @ FRENTE, tinte=C('#ffc070'), var=luz)
    m.poner(marco(rect(-w / 2, 0, w / 2, h), 0.013, 0.014), K.blanco, F @ T(0, -0.004, z) @ FRENTE, tinte=CREMA)
    for s in (-1, 1):
        cx = s * w / 4
        for (a, b, c, d) in ((-w / 4, -w / 4 + 0.006, 0, h), (w / 4 - 0.006, w / 4, 0, h)):
            bloque(m, K.mz, cx + a, cx + b, -0.009, -0.001, z + c, z + d, 0.001, M=F, tinte=MAD)
        for (c, d) in ((0, 0.009), (h * 0.5 - 0.004, h * 0.5 + 0.004), (h - 0.009, h)):
            bloque(m, K.mx, cx - w / 4 + 0.004, cx + w / 4 - 0.004, -0.008, -0.001, z + c, z + d, 0.001, M=F, tinte=MAD)
        nl = round(h / 0.0135)
        for q in range(nl):
            m.poner(caja(w / 2 - 0.011, 0.009, 0.0022), K.mx, F @ T(cx, -0.005, z + h * (q + 0.5) / nl) @ R('X', 0.62), tinte=MAD)
    bloque(m, K.blanco, -w / 2 - 0.022, w / 2 + 0.022, -0.024, 0.002, z - 0.016, z - 0.006, 0.002, M=F, tinte=CREMA)
    bloque(m, K.blanco, -w / 2 - 0.022, w / 2 + 0.022, -0.018, 0.002, z + h + 0.013, z + h + 0.022, 0.002, M=F, tinte=CREMA)


for s in (-1, 1):
    F = T(s * X, (YF + YA) / 2, 0) @ R('Z', s * math.pi / 2)
    for q in (-0.1, 0.1):
        ventana(F @ T(q, 0, 0), 0.095, 0.2, 0.6, 0.2)
    ventana(F @ T(-0.1, 0, 0), 0.095, 0.17, 0.2, 0.18)
    ventana(F @ T(0.1, 0, 0), 0.095, 0.17, 0.2, 0.18)
F = T(0, YA, 0) @ R('Z', math.pi)
for q in (-0.24, 0.0, 0.24):
    ventana(F @ T(q, 0, 0), 0.1, 0.2, 0.6, 0.2)
for q in (-0.24, 0.24):
    ventana(F @ T(q, 0, 0), 0.1, 0.17, 0.2, 0.18)
ventana(F, 0.12, 0.28, 0.05, 0.1)

# ---------- Faroles, placa, materas, gato ----------
for x in (-0.152, 0.152):
    farol(m, K, T(x, YF - 0.002, 0.315), 0.74)
    luz_punto((x, YF - 0.06, 0.285), '#ffc27a', 1.1, 0.014)
for x in (-0.112, 0.112):  # faroles colgantes del balcón
    Fx = T(x, YF - 0.088, ZP1 + 0.0)
    m.poner(tubo([(x, YF - 0.088, ZP1 + 0.045), (x, YF - 0.088, ZP1 + 0.0)], 0.0012, 5), K.hierro)
    F2 = T(x, YF - 0.088, ZP1 + 0.004) @ S(0.8)
    m.poner(torno([(0.004, 0.006), (0.0085, 0.002), (0.011, -0.004), (0.027, -0.016), (0.0285, -0.0185), (0, -0.0185)], 6, math.pi / 6), K.hierro, F2, suave=False)
    m.poner(torno([(0.0155, -0.062), (0.023, -0.0185)], 6, math.pi / 6), K.vidrio, F2, tinte=C('#ffcf7d'), var=0.85, suave=False)
    m.poner(torno([(0, -0.074), (0.006, -0.07), (0.0175, -0.0655), (0.0175, -0.062), (0.0155, -0.0605)], 6, math.pi / 6), K.hierro, F2, suave=False)
    for i in range(6):
        a = math.pi / 6 + TAU * i / 6
        m.poner(tubo([(math.cos(a) * 0.016, math.sin(a) * 0.016, -0.063), (math.cos(a) * 0.0238, math.sin(a) * 0.0238, -0.018)], 0.0015, 4), K.hierro, F2)
    luz_punto((x, YF - 0.088, ZP1 - 0.075), '#ffc27a', 1.3, 0.014)
for (x, w, h) in PUERTAS_A:
    luz_foco((x, YF + EF - 0.014, Z1 + 0.2), (x, YF - 0.3, Z1 - 0.02), '#ffc57a', 0.6, 100)
# la luz de la calle: dos faroles que no se ven, para que la fachada se lea de noche
for s in (-1, 1):
    luz_foco((s * 0.42, YF - 0.72, 0.7), (s * 0.08, YF, 0.4), '#ffd9ac', 7.0, 75, 0.06)
luz_foco((0, YF - 0.6, 0.16), (0, YF, 0.2), '#ffd0a0', 1.6, 90, 0.06)
# placa de cerámica: E ♥ V
PX_ = T(0.152, YF - 0.003, 0.215)
m.poner(caja(0.058, 0.005, 0.036, 0.002, 2), LOZA, PX_, tinte=C('#fbf6ee'))
m.poner(marco(rect(-0.0245, -0.0135, 0.0245, 0.0135), 0.0016, 0.0016), LOZA, PX_ @ T(0, -0.003, 0) @ FRENTE, tinte=C('#2d62a8'))
m.poner(mover(letras('E', 0.023, 0.0016, 0.0004), FRENTE), LOZA, PX_ @ T(-0.0145, -0.0032, 0.0004), tinte=C('#2d62a8'))
m.poner(mover(letras('V', 0.023, 0.0016, 0.0004), FRENTE), LOZA, PX_ @ T(0.0145, -0.0032, 0.0004), tinte=C('#2d62a8'))
cor = [(16 * math.sin(t) ** 3 * 0.00036, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * 0.00036) for t in [TAU * i / 28 for i in range(28)]]
m.poner(mover(placa(cor, 0.0018), FRENTE), LOZA, PX_ @ T(0, -0.0032, 0.0006), tinte=C('#d81e3f'))


def matera(x, y, z, e=1.0):
    M = T(x, y, z) @ S(e)
    m.poner(torno([(0, 0), (0.021, 0), (0.023, 0.004), (0.028, 0.036), (0.0325, 0.038), (0.033, 0.047), (0.029, 0.048), (0.027, 0.041), (0, 0.04)], 24), BARRO, M)


def flor(o, d, r, colores):
    """Flor de buganvilla: tres brácteas de papel."""
    d = Vector(d).normalized()
    u = d.cross(Vector((0.3, 0.2, 1))).normalized()
    w = d.cross(u)
    c = random.choice(colores)
    g0 = rnd(0, TAU)
    for k in range(3):
        a = g0 + TAU * k / 3
        rad = u * math.cos(a) + w * math.sin(a)
        lat = d.cross(rad).normalized()
        p0 = o
        p1 = o + rad * r * 0.6 + lat * r * 0.45 + d * r * 0.32
        p2 = o + rad * r * 1.05 + d * r * 0.62
        p3 = o + rad * r * 0.6 - lat * r * 0.45 + d * r * 0.32
        pm = o + rad * r * 0.6 + d * r * 0.16
        cb = mezclar(c, C('#ffd0e8'), 0.12)
        cp = mezclar(c, C('#7d0b4e'), rnd(0, 0.25))
        pl.poner(([p0, p1, p2, p3, pm], [[0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]]), HOJA, tinte=[mezclar(c, C('#6b0a45'), 0.4), cp, cb, cp, mezclar(c, C('#ff9fd2'), 0.15)])
    e = r * 0.16
    pc = o + d * r * 0.42
    pl.poner(([pc + u * e, pc + w * e, pc - u * e, pc - w * e, pc + d * e], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), HOJA, tinte=C('#fff6d8'))


def hojita(o, d, L, w=None, c1=C('#235a28'), c2=C('#6da845')):
    d = Vector(d).normalized()
    s_ = d.cross(Vector((rnd(-1, 1), rnd(-1, 1), 1))).normalized()
    n_ = s_.cross(d)
    w = w or L * 0.36
    p = [o, o + d * L * 0.42 + s_ * w - n_ * L * 0.0, o + d * L - n_ * L * 0.12, o + d * L * 0.42 - s_ * w, o + d * L * 0.45 - n_ * L * 0.1]
    k = rnd()
    c = mezclar(c1, c2, k)
    pl.poner((p, [[0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]]), HOJA, tinte=[mezclar(c, c1, 0.5), c, mezclar(c, c2, 0.5), c, mezclar(c, c1, 0.3)])


FUCSIA = [C('#e0218a'), C('#f2479f'), C('#c81577'), C('#ff6fb8'), C('#d81f94')]


def rama(pts, n_f, n_h, radio, grueso=0.004, densidad=None):
    cv = catmull(pts, 10)
    n_ = len(cv)
    pl.poner(tubo(cv, [grueso * (1 - 0.6 * i / n_) for i in range(n_)], 6), HOJA, tinte=C('#6b4a34'))

    def punto():
        t = rnd(0, 1) if densidad is None else densidad(rnd(0, 1))
        c = cv[min(n_ - 1, int(t * n_))]
        while True:
            q = Vector((rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)))
            if q.length < 1:
                break
        o = c + q * radio
        return o, (q + Vector((0, -0.5, 0.35))).normalized()
    for _ in range(n_h):
        o, d = punto()
        if abs(o.x) < X + 0.004 and o.y > YF - 0.006 and o.z < ZT:
            o.y = YF - rnd(0.008, 0.02)
        hojita(o, d, rnd(0.014, 0.024))
    for _ in range(n_f):
        o, d = punto()
        if abs(o.x) < X + 0.004 and o.y > YF - 0.008 and o.z < ZT:
            o.y = YF - rnd(0.012, 0.03)
        flor(o + d * 0.008, d, rnd(0.0105, 0.0145), FUCSIA)


# buganvilla: sube desde su matera por la esquina y se riega sobre el balcón
matera(-0.348, YF - 0.048, AND, 1.15)
rama([(-0.348, YF - 0.048, AND + 0.04), (-0.362, YF - 0.03, 0.16), (-0.35, YF - 0.036, 0.3), (-0.366, YF - 0.06, 0.42), (-0.355, BY + 0.03, 0.53), (-0.35, BY, 0.64)], 34, 60, 0.02, 0.0065)
rama([(-0.35, BY, 0.62), (-0.33, BY - 0.01, 0.7), (-0.3, BY - 0.012, 0.79), (-0.22, BY - 0.02, 0.835), (-0.13, BY - 0.018, 0.84)], 84, 90, 0.03)
rama([(-0.345, BY - 0.006, 0.62), (-0.3, BY - 0.016, 0.64), (-0.22, BY - 0.02, 0.635), (-0.15, BY - 0.02, 0.64)], 80, 84, 0.026)
rama([(-0.31, BY - 0.018, 0.63), (-0.315, BY - 0.026, 0.55), (-0.3, BY - 0.022, 0.47), (-0.305, BY - 0.018, 0.4)], 62, 60, 0.021)
rama([(-0.24, BY - 0.02, 0.63), (-0.235, BY - 0.028, 0.57), (-0.245, BY - 0.024, 0.515)], 34, 34, 0.017)
rama([(-0.3, BY - 0.012, 0.8), (-0.34, YF - 0.06, 0.87), (-0.37, YF - 0.02, 0.93), (-0.36, YF - 0.06, 0.985), (-0.3, YF - 0.05, 1.0)], 64, 66, 0.026)
rama([(-0.36, YF - 0.06, 0.6), (-0.4, YF - 0.0, 0.68), (-0.408, YF + 0.06, 0.74), (-0.408, YF + 0.12, 0.72)], 42, 46, 0.018)
# una mata más chica al otro lado
rama([(0.34, BY - 0.004, 0.632), (0.3, BY - 0.018, 0.634), (0.262, BY - 0.02, 0.63)], 30, 34, 0.018)
rama([(0.325, BY - 0.018, 0.63), (0.33, BY - 0.024, 0.56), (0.32, BY - 0.02, 0.5)], 28, 30, 0.015)
# materas del andén
for (x, e, tipo) in [(0.345, 1.1, 'palma'), (-0.17, 0.8, 'flor'), (0.17, 0.8, 'flor')]:
    y = YF - 0.052
    matera(x, y, AND, e)
    if tipo == 'palma':
        for i in range(15):
            a = TAU * i / 15 + rnd(-0.2, 0.2)
            L = rnd(0.075, 0.12)
            el = rnd(0.7, 1.35)
            o = Vector((x, y, AND + 0.046))
            d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)))
            lat = Vector((-math.sin(a), math.cos(a), 0))
            vs, cs = [], []
            for j in range(6):
                t = j / 5
                q = o + d * L * t + Vector((math.cos(a), math.sin(a), -0.6)) * (0.035 * t * t)
                w = 0.0085 * math.sin(math.pi * (0.1 + 0.88 * t)) ** 0.8
                for s in (-1, 1):
                    vs.append(q + lat * s * w + Vector((0, 0, 0.002)))
                    cs.append(mezclar(C('#1f5c2c'), C('#86bf55'), t))
            pl.poner((vs, [[j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2] for j in range(5)]), HOJA, tinte=cs)
    else:
        for i in range(42):
            q = Vector((rnd(-1, 1), rnd(-1, 1), rnd(0, 1))).normalized()
            o = Vector((x, y, AND + 0.042 * e)) + Vector((q.x * 0.024, q.y * 0.024, q.z * 0.028))
            hojita(o, q, rnd(0.014, 0.02), None, C('#2a6a2f'), C('#79b552'))
        for i in range(13):
            q = Vector((rnd(-1, 1), rnd(-1, 1), rnd(0.2, 1))).normalized()
            o = Vector((x, y, AND + 0.046 * e)) + Vector((q.x * 0.03, q.y * 0.03, q.z * 0.034))
            for k in range(5):
                a = TAU * k / 5
                u = q.cross(Vector((0.2, 0.1, 1))).normalized()
                w = q.cross(u)
                d = u * math.cos(a) + w * math.sin(a)
                pl.poner(([o, o + d * 0.0075 + w * 0.0, o + (u * math.cos(a + 0.6) + w * math.sin(a + 0.6)) * 0.0085 + q * 0.002], [[0, 1, 2]]), HOJA, tinte=[C('#fff3c9'), C('#ff5f6e') if x < 0 else C('#ffd9e6'), C('#f0384e') if x < 0 else C('#ff9fc0')])
# materas colgadas de la baranda
for x in (-0.02, 0.1, 0.215):
    matera(x, BY - 0.03, ZR1 - 0.04, 0.72)
    m.poner(tubo(catmull([(x, BY + 0.014, ZR1 + 0.012), (x, BY - 0.012, ZR1 + 0.014), (x, BY - 0.03, ZR1 - 0.006)], 5), 0.0014, 5), K.hierro)
    for i in range(34):
        q = Vector((rnd(-1, 1), rnd(-1, 1), rnd(-0.2, 1))).normalized()
        o = Vector((x, BY - 0.03, ZR1 - 0.006)) + Vector((q.x * 0.022, q.y * 0.022, q.z * 0.02))
        hojita(o, q + Vector((0, 0, -0.2)), rnd(0.013, 0.02), None, C('#2a6a2f'), C('#7fbb55'))
    for i in range(11):
        q = Vector((rnd(-1, 1), rnd(-1, 0.4), rnd(0, 1))).normalized()
        o = Vector((x, BY - 0.03, ZR1 - 0.002)) + q * 0.026
        u = q.cross(Vector((0.2, 0.1, 1))).normalized()
        w = q.cross(u)
        for k in range(6):
            a = TAU * k / 6
            d = u * math.cos(a) + w * math.sin(a)
            d2 = u * math.cos(a + 0.55) + w * math.sin(a + 0.55)
            cc = {-0.02: C('#ffffff'), 0.1: C('#ff6b7d'), 0.215: C('#ffc94f')}[x]
            pl.poner(([o, o + d * 0.0078, o + d2 * 0.0085 + q * 0.002], [[0, 1, 2]]), HOJA, tinte=[C('#ffd98a'), cc, mezclar(cc, (1, 1, 1), 0.25)])
# cable de las luces de Navidad (los bombillos los prende el juego)
cable = []
for a, b in zip(POSTES, POSTES[1:]):
    for i in range(13):
        t = i / 12
        cable.append(Vector((a + (b - a) * t, BY - 0.009, ZP1 + 0.004 - 0.052 * (4 * t * (1 - t)))))
m.poner(tubo(cable, 0.0014, 5), K.hierro)


# gatito en el andén
def gatito(M):
    mb = bpy.data.metaballs.new('g')
    mb.resolution = 0.0035
    mb.threshold = 0.6
    ob = bpy.data.objects.new('g', mb)
    bpy.context.scene.collection.objects.link(ob)
    for (p, r, s) in [((0, 0.004, 0.02), 0.026, (0.85, 1.0, 0.95)), ((0, -0.003, 0.036), 0.021, (0.82, 0.8, 1.1)), ((0, -0.008, 0.061), 0.0205, (1.02, 0.92, 0.9)), ((0, -0.021, 0.057), 0.009, (1.1, 0.8, 0.8)),
                      ((-0.008, -0.013, 0.018), 0.009, (0.8, 0.9, 2.0)), ((0.008, -0.013, 0.018), 0.009, (0.8, 0.9, 2.0)), ((-0.008, -0.02, 0.004), 0.008, (0.9, 1.2, 0.7)), ((0.008, -0.02, 0.004), 0.008, (0.9, 1.2, 0.7)),
                      ((-0.018, 0.0, 0.01), 0.012, (0.7, 1.2, 1.0)), ((0.018, 0.0, 0.01), 0.012, (0.7, 1.2, 1.0))]:
        e = mb.elements.new(type='ELLIPSOID')
        e.co = p
        e.radius = r * 1.55
        e.size_x, e.size_y, e.size_z = s
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    parte = ([v.co.copy() for v in me.vertices], [list(p.vertices) for p in me.polygons])
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    vr = []
    for c in parte[1]:
        q = sum((parte[0][i] for i in c), Vector()) / len(c)
        blanco = (q.y < -0.016 and q.z < 0.056 and abs(q.x) < 0.011) or (q.z < 0.006 and q.y < -0.01) or (q.y < -0.013 and q.z < 0.05 and abs(q.x) < 0.008)
        vr.append(0.9 if blanco else 0.2)
    m.poner(parte, GATO, M, var=vr)
    for s in (-1, 1):
        oreja = torno([(0.0075, 0), (0.0055, 0.006), (0.002, 0.0125), (0, 0.0135)], 10)
        m.poner(oreja, GATO, M @ T(s * 0.0105, -0.006, 0.0745) @ R('Y', s * 0.28) @ S(1, 0.6, 1), var=0.2)
        m.poner(esfera(0.0026, 1, 0.6, 1.2, 10, 8), LOZA, M @ T(s * 0.0072, -0.0235, 0.064), tinte=C('#1c2416'))
        m.poner(esfera(0.0008, seg=6, an=4), LOZA, M @ T(s * 0.0072 - 0.0006, -0.0252, 0.0652), tinte=C('#ffffff'))
    m.poner(esfera(0.0018, 1.2, 0.8, 0.8, 8, 6), LOZA, M @ T(0, -0.0285, 0.0598), tinte=C('#f08a98'))
    m.poner(tubo(catmull([(0.004, 0.02, 0.008), (0.022, 0.026, 0.006), (0.032, 0.012, 0.0055), (0.028, -0.006, 0.006), (0.02, -0.012, 0.007)], 7), [0.0056] * 24 + [0.005, 0.0046, 0.0042, 0.0036, 0.002], 8), GATO, M, var=0.2)
    m.poner(anillo(0.0118, 0.0019, 20, 6), LOZA, M @ T(0, -0.005, 0.0475) @ R('X', 0.25), tinte=C('#c8142e'))
    m.poner(esfera(0.0026, seg=10, an=8), K.bronce, M @ T(0, -0.0178, 0.0452))


gatito(T(0.092, YF - 0.062, AND) @ R('Z', 0.35) @ S(0.95))

obj = m.objeto(36)
op = pl.objeto(None)
print('triangulos', triangulos(), 'alto', cum0.z + 0.085, flush=True)

if VISTA:
    vistas('casa', 1.3, [(-0.4, 0.2), (0.5, 0.35), (2.6, 0.3)], centro=(0, 0, 0.62), radio=2.7)
    vistas('casa', 1.3, [(-0.3, 0.15)], centro=(0, 0, 0.62), radio=2.7, noche=True)
    vistas('casa-a', 1.3, [(-0.25, 0.18)], centro=(-0.1, -0.1, 0.66), radio=1.35)
    vistas('casa-b', 1.3, [(0.3, 0.12)], centro=(0.04, -0.1, 0.26), radio=1.25)
else:
    desplegar([obj], 0.0012)
    guardar_blend('casa-balcon')
    fin = hornear('casa-balcon', [obj], 2048, luz=True, ao_dist=0.22, sombra=0.32, tam_luz=2048, muestras_luz=1024, recorte=98.8)
    poner_final([obj], fin)
    op.data.attributes.remove(op.data.attributes['_viento'])
    color_vertices([op], material_vertices('casa-plantas', 0.5, True, 'Color'))
    exportar('casa-balcon')
    vistas('casa-final', 1.3, [(-0.4, 0.2), (2.6, 0.3)], centro=(0, 0, 0.62), radio=2.7)
    vistas('casa-final', 1.3, [(-0.3, 0.15)], centro=(0, 0, 0.62), radio=2.7, noche=True)
    vistas('casa-final-a', 1.3, [(-0.25, 0.18)], centro=(-0.1, -0.1, 0.66), radio=1.35)
    vistas('casa-final-b', 1.3, [(0.3, 0.12)], centro=(0.04, -0.1, 0.26), radio=1.25)
