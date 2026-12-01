# Palmera de coco sobre un montoncito de arena (día 6).
# Nodos: base (arena y tronco) · copa (vacío: de aquí se mece) → corazon, hojas, coco-0, coco-1, coco-2
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

empezar(11)
CENTRO = Vector((-0.03, 0.09, 0))
COPA = Vector((0.17, 0.05, 1.46))


# ---------- Materiales ----------
def m_tronco(n):
    p = n.pos
    x, y, z = n.sep(p)
    fibra = n.ruido(n.comb(n.mate('MULTIPLY', x, 5), n.mate('MULTIPLY', y, 5), z), 26, 6, 0.65)
    grieta = n.mapa(n.ruido(n.comb(n.mate('MULTIPLY', x, 9), n.mate('MULTIPLY', y, 9), n.mate('MULTIPLY', z, 0.7)), 16, 3), 0.52, 0.62)
    mancha = n.ruido(p, 7, 4)
    base = n.rampa(fibra, [(0.28, '#86705c'), (0.5, '#b89e82'), (0.72, '#dcc8a8')])
    base = n.mezcla(n.mapa(mancha, 0.5, 0.72, 0, 0.55), base, '#8f8272')
    base = n.hsv(base, v=n.mapa(n.var, 0.0, 1.0, 0.8, 1.12))
    base = n.mezcla(n.mate('MULTIPLY', grieta, 0.5), base, '#5d4636')
    base = n.mezcla(n.mapa(n.ao(0.03, 8), 0.75, 0.25, 0, 0.65), base, '#46311f')
    base = n.mezcla(n.mapa(z, 0.2, 0.02, 0, 0.55), base, '#7b6047')  # humedad cerca de la arena
    return dict(color=base, rug=n.mapa(fibra, 0.3, 0.7, 0.92, 0.72), altura=n.mate('SUBTRACT', fibra, n.mate('MULTIPLY', grieta, 0.6)), fuerza=0.0055)


def m_arena(n):
    p = n.pos
    g = n.ruido(p, 420, 2, 0.7)
    m = n.ruido(p, 6, 4)
    c = n.rampa(m, [(0.3, '#dcb278'), (0.55, '#f0cf99'), (0.75, '#fbe6bf')])
    c = n.mezcla(n.mapa(g, 0.62, 0.7, 0, 0.6), c, '#b07d4a')
    c = n.mezcla(n.mapa(n.ruido(p, 300, 1), 0.66, 0.7, 0, 0.8), c, '#fff8ea')
    c = n.mezcla(n.mapa(n.ao(0.07, 8), 0.85, 0.3, 0, 0.55), c, '#9c6f43')
    return dict(color=c, rug=0.93, altura=n.mate('ADD', n.mate('MULTIPLY', g, 0.5), n.ruido(p, 60, 4)), fuerza=0.006)


def m_fibra(n):
    p = n.pos
    f = n.ruido(n.escala(p, (30, 30, 5)), 3.4, 6, 0.7, 0.6)
    c = n.rampa(f, [(0.3, '#4b2e1a'), (0.52, '#8a5d34'), (0.74, '#c79a62')])
    c = n.hsv(c, v=n.mapa(n.var, 0, 1, 0.75, 1.15))
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.2, 0, 0.7), c, '#2c1a0e')
    return dict(color=c, rug=0.85, altura=f, fuerza=0.006)


def m_tallo(n):
    p = n.pos
    f = n.ruido(n.escala(p, (8, 8, 2)), 12, 4)
    c = n.mult(n.tinte, n.rampa(f, [(0.3, 0.72), (0.7, 1.0)]))
    return dict(color=c, rug=0.5, altura=f, fuerza=0.002)


def m_coco(n):
    p = n.pos
    x, y, z = n.sep(p)
    f = n.ruido(n.comb(n.mate('MULTIPLY', x, 3), n.mate('MULTIPLY', y, 3), n.mate('MULTIPLY', z, 0.8)), 30, 5)
    m = n.ruido(p, 16, 4)
    c = n.mezcla(n.mapa(m, 0.38, 0.62), n.tinte, n.hsv(n.tinte, h=0.48, s=1.05, v=0.82))
    c = n.mezcla(n.mapa(f, 0.56, 0.72, 0, 0.45), c, '#8a6234')
    c = n.mezcla(n.mapa(n.ruido(p, 70, 2), 0.64, 0.7, 0, 0.6), c, '#3f2813')
    return dict(color=c, rug=n.mapa(m, 0.3, 0.7, 0.34, 0.56), altura=f, fuerza=0.0025)


def m_concha(n):
    p = n.pos
    f = n.ruido(p, 40, 4)
    c = n.mezcla(n.mapa(f, 0.35, 0.65), n.tinte, n.hsv(n.tinte, v=1.15, s=0.6))
    c = n.mezcla(n.mapa(n.ao(0.015, 8), 0.8, 0.3, 0, 0.6), c, n.hsv(n.tinte, v=0.45, s=1.25))
    return dict(color=c, rug=0.38, altura=n.ruido(p, 150, 2), fuerza=0.002)


TRONCO = material('tronco', m_tronco, 0.004)
ARENA = material('arena', m_arena, 0)
FIBRA = material('fibra', m_fibra, 0.003)
TALLO = material('tallo', m_tallo, 0.003)
COCO = material('coco', m_coco, 0.003)
CONCHA = material('concha', m_concha, 0.002)
HOJA = material_vertices('hojas', 0.46)

# ---------- Arena ----------
base = Malla('base')
RA = 0.375


def alto_arena(x, y):
    d = math.hypot(x - CENTRO.x, y - CENTRO.y) / RA
    if d >= 1:
        return 0.0
    q = 1 - d * d
    h = 0.06 * q ** 0.9
    h += 0.008 * math.sin(x * 34 + 4 * math.sin(y * 9) + y * 14) * min(1, q * 2.2) * (1 - 0.6 * q)
    h += 0.014 * noise.noise(Vector((x * 6, y * 6, 3.3))) * min(1, q * 2)
    # se amontona contra el tronco
    t = math.hypot(x + 0.18, y - 0.1)
    h += 0.03 * math.exp(-(t / 0.11) ** 2)
    return max(0.0, h)


v, f = [Vector((CENTRO.x, CENTRO.y, alto_arena(CENTRO.x, CENTRO.y) + 0.012))], []
NA, NR = 120, 44
for r in range(1, NR + 1):
    q = (r / NR) ** 0.85
    for a in range(NA):
        an = TAU * a / NA
        borde = 1 + 0.035 * math.sin(an * 3 + 1) + 0.02 * math.sin(an * 7)
        x, y = CENTRO.x + math.cos(an) * q * RA * borde, CENTRO.y + math.sin(an) * q * RA * borde
        dx, dy = CENTRO.x + math.cos(an) * q * RA * 0.999, CENTRO.y + math.sin(an) * q * RA * 0.999
        z = alto_arena(dx, dy) + 0.012 * (1 - max(0, (q - 0.94) / 0.06) ** 2)
        v.append(Vector((x, y, max(0.0, z) if r < NR else -0.002)))
for a in range(NA):
    f.append([0, 1 + a, 1 + (a + 1) % NA])
for r in range(NR - 1):
    for a in range(NA):
        i, j = 1 + r * NA, 1 + (r + 1) * NA
        f.append([i + a, j + a, j + (a + 1) % NA, i + (a + 1) % NA])
base.poner((v, f), ARENA)

# ---------- Tronco con anillos ----------
EJE = catmull([(-0.19, 0.1, -0.01), (-0.15, 0.1, 0.12), (-0.07, 0.092, 0.36), (0.025, 0.08, 0.68), (0.105, 0.065, 1.03), (COPA.x - 0.01, COPA.y, 1.3), (COPA.x, COPA.y, COPA.z)], 40)
largos = [0.0]
for a, b in zip(EJE, EJE[1:]):
    largos.append(largos[-1] + (b - a).length)
LT = largos[-1]


def en_eje(s):
    s = max(0.0, min(LT, s))
    for i in range(len(EJE) - 1):
        if largos[i + 1] >= s:
            t = (s - largos[i]) / max(1e-9, largos[i + 1] - largos[i])
            return EJE[i].lerp(EJE[i + 1], t)
    return EJE[-1]


puntos, radios, nivel = [], [], []
s, k = 0.0, 0
while s < LT - 0.01:
    paso = rnd(0.03, 0.043) * (1.0 if s > 0.2 else 0.75)
    t = s / LT
    grueso = 0.05 - 0.017 * t + 0.045 * math.exp(-s / 0.06) + 0.008 * math.exp(-((s - 0.02) / 0.14) ** 2)
    labio = rnd(0.0018, 0.0042)
    for q, e in [(0.0, 0.0), (0.18, -0.0016), (0.45, -0.001), (0.72, 0.0006), (0.9, labio), (0.98, labio * 0.9)]:
        puntos.append(en_eje(s + paso * q))
        radios.append(grueso + e)
        nivel.append(k)
    s += paso
    k += 1
puntos.append(en_eje(LT + 0.001) + Vector((0, 0, 0.001)))
radios.append(0.036)
nivel.append(k)
LADOS = 30
azar = [rnd() for _ in range(k + 2)]
fase = [rnd(0, TAU) for _ in range(k + 2)]


def forma_tronco(i, a):
    return 1 + 0.016 * math.sin(a * 2 + fase[nivel[i]]) + 0.012 * math.sin(a * 5 + fase[nivel[i]] * 3) + 0.016 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, i * 0.35)))


tr = tubo(puntos, radios, LADOS, True, 0.0, forma_tronco)
# los anillos no son perfectos: cada uno sube y baja un poquito alrededor del tronco
for i in range(len(puntos)):
    for q in range(LADOS):
        a = TAU * q / LADOS
        tr[0][i * LADOS + q].z += 0.003 * math.sin(a + fase[nivel[i]]) + 0.0015 * math.sin(a * 3 + fase[nivel[i]] * 2)
vari = [azar[nivel[i]] for i in range(len(puntos) - 1) for _ in range(LADOS)] + [0.5, 0.5]
base.poner(tr, TRONCO, var=vari)
# raicitas que se agarran a la arena
for i in range(13):
    a = TAU * i / 13 + rnd(-0.15, 0.15)
    o = Vector((-0.18, 0.1, 0))
    d = Vector((math.cos(a), math.sin(a), 0))
    L = rnd(0.045, 0.085)
    pts = [o + d * 0.06 + Vector((0, 0, 0.085)), o + d * (0.088 + L * 0.3) + Vector((0, 0, 0.062)), o + d * (0.088 + L) + Vector((0, 0, 0.02))]
    for p in pts[1:]:
        p.z = max(p.z, alto_arena(p.x, p.y) + 0.002)
    pts[-1].z -= 0.02
    base.poner(tubo(catmull(pts, 5), [0.0115 - 0.0008 * j for j in range(11)], 7), TRONCO, var=rnd())


# ---------- Tesoros en la arena ----------
def sobre_arena(x, y, dz=0.0):
    return Vector((x, y, alto_arena(x, y) + 0.012 + dz))


def estrella(R_, r_, alto, n_ang=70, n_r=9):
    """Estrella de mar: cada brazo con su lomo."""
    v, f = [Vector((0, 0, alto))], []
    for j in range(1, n_r + 1):
        q = j / n_r
        for i in range(n_ang):
            a = TAU * i / n_ang
            t = abs(((a * 5 / TAU) % 1) - 0.5) * 2
            rad = r_ + (R_ - r_) * (t ** 1.7)
            cresta = max(0.0, 1 - ((1 - t) * 2.2)) * 0.45
            z = alto * (1 - q ** 2) * (0.62 + 0.38 * t) + alto * cresta * (1 - q) * 0.5
            z += 0.0016 * math.sin(i * 2.7 + j * 5) * (1 - q)
            v.append(Vector((math.cos(a) * rad * q, math.sin(a) * rad * q, z)))
    for i in range(n_ang):
        f.append([0, 1 + i, 1 + (i + 1) % n_ang])
    for j in range(n_r - 1):
        for i in range(n_ang):
            a, b = 1 + j * n_ang, 1 + (j + 1) * n_ang
            f.append([a + i, b + i, b + (i + 1) % n_ang, a + (i + 1) % n_ang])
    return v, f


ME = T(*sobre_arena(0.1, -0.1, -0.003)) @ R('X', 0.1) @ R('Z', 0.4)
base.poner(estrella(0.068, 0.022, 0.02), CONCHA, ME, tinte=hexa('#e8663c')[:3])
for i in range(5):  # puntitos en los brazos
    for q in (0.2, 0.42, 0.62, 0.8):
        a = TAU * i / 5
        p = Vector((math.cos(a) * 0.066 * q, math.sin(a) * 0.066 * q, 0.02 * (1 - q * q) + 0.0045 * (1 - q)))
        base.poner(esfera(0.0034 * (1.15 - q * 0.5), seg=8, an=6), CONCHA, ME @ T(*p), tinte=hexa('#ffd3a8')[:3])


def abanico(R_, n_c=9, n_a=60, n_r=10):
    """Concha de abanico, con sus costillas."""
    v, f = [], []
    for j in range(n_r + 1):
        q = j / n_r
        for i in range(n_a + 1):
            a = math.radians(-66) + math.radians(132) * i / n_a
            on = math.cos((i / n_a) * TAU * n_c)
            rad = R_ * q * (1 + 0.035 * on * q) * (1 - 0.1 * abs(math.sin(a)) ** 3)
            z = R_ * 0.42 * math.sin(math.pi * min(1, q * 0.94 + 0.04)) ** 0.8 * math.cos(a * 1.05) + 0.0035 * on * q * (R_ / 0.07)
            v.append(Vector((math.sin(a) * rad, math.cos(a) * rad, max(z, 0) + 0.001)))
    for j in range(n_r):
        for i in range(n_a):
            a = j * (n_a + 1) + i
            f.append([a, a + 1, a + n_a + 2, a + n_a + 1])
    return v, f


for (x, y, r, g, c) in [(-0.02, -0.15, 0.062, 2.6, '#f6a9b4'), (0.21, 0.02, 0.045, -0.7, '#fff0de'), (-0.24, -0.06, 0.04, 0.8, '#f2c38c')]:
    base.poner(abanico(r), CONCHA, T(*sobre_arena(x, y, -0.004)) @ R('Z', g) @ R('X', -0.15), tinte=hexa(c)[:3])
    for s_ in (-1, 1):
        base.poner(caja(r * 0.34, r * 0.16, r * 0.12, r * 0.04, 1), CONCHA, T(*sobre_arena(x, y, 0.0)) @ R('Z', g) @ T(s_ * r * 0.16, r * 0.04, 0), tinte=hexa(c)[:3])
pts, rad = [], []
for i in range(70):  # caracol
    t = i / 69
    a = t * TAU * 3.6
    r = 0.022 * (1 - t) ** 0.9
    pts.append((math.cos(a) * r, math.sin(a) * r, 0.052 * t ** 0.9))
    rad.append(0.0155 * (1 - t) ** 0.9 + 0.001)
base.poner(tubo(pts, rad, 12), CONCHA, T(*sobre_arena(0.15, 0.17, 0.012)) @ R('Z', 2.2) @ R('Y', 1.15), tinte=hexa('#f3dcc0')[:3])


# ---------- Cocos ----------
def coco(r):
    v, f = [], []
    seg, an = 36, 22
    for j in range(an + 1):
        ph = math.pi * j / an
        z = -math.cos(ph)
        for i in range(seg):
            a = TAU * i / seg
            tri = 1 + 0.075 * math.cos(3 * a) * math.sin(ph) ** 2
            q = math.sin(ph) ** 0.92 * tri * (1 - 0.1 * z)
            v.append(Vector((math.cos(a) * q * r, math.sin(a) * q * r, z * r * 1.16 - (0.05 * r if z > 0.95 else 0))))
    for j in range(an):
        for i in range(seg):
            f.append([j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i])
    return v, f


def caliz(m, M, r):
    """Los pétalos secos de donde cuelga el coco."""
    for i in range(6):
        a = TAU * i / 6 + (0.3 if i % 2 else 0)
        rr = r * (0.6 if i % 2 else 0.5)
        v, f = [], []
        for j in range(6):
            t = j / 5
            an = 0.52 * rr * (1 - t ** 2.2) + 0.001
            z = r * 1.13 - r * 0.28 * t * t
            for s_ in (-1, 0, 1):
                v.append(Vector((rr * t, s_ * an, z + (0.002 if s_ == 0 else 0) + 0.003)))
        for j in range(5):
            for q in range(2):
                f.append([j * 3 + q, (j + 1) * 3 + q, (j + 1) * 3 + q + 1, j * 3 + q + 1])
        m.poner((v, f), FIBRA, M @ R('Z', a), var=rnd(0.2, 0.7))
    m.poner(cilindro(r * 0.16, r * 0.3, 10), FIBRA, M @ T(0, 0, r * 1.08), var=0.2)


copa = vacio('copa', COPA)
# [ángulo, separación, bajada, radio, color, inclinación]
COCOS = [(-1.75, 0.083, -0.105, 0.057, '#b3a94a', 0.55), (-0.25, 0.088, -0.095, 0.054, '#c98d3c', 0.6), (2.75, 0.082, -0.098, 0.052, '#93b04a', 0.55)]
cocos, centros = [], []
for i, (a, d, dz, r, c, inc) in enumerate(COCOS):
    pos = Vector((math.cos(a) * d, math.sin(a) * d, dz))
    M = T(*(COPA + pos)) @ R('Z', a) @ R('Y', -inc) @ R('Z', rnd(0, TAU))
    m = Malla(f'coco-{i}')
    m.poner(coco(r), COCO, M, tinte=hexa(c)[:3])
    caliz(m, M, r)
    ob = m.objeto(40)
    ob.data.transform(T(*(-(COPA + pos))))
    ob.parent = copa
    ob.location = pos
    cocos.append(ob)
    centros.append((M @ Vector((0, 0, r * 1.2))) - COPA)

# un coco caído, medio enterrado
M = T(*sobre_arena(0.2, 0.2, 0.02)) @ R('Z', 1.0) @ R('Y', 1.1)
base.poner(coco(0.05), COCO, M, tinte=hexa('#a8743a')[:3])
caliz(base, M, 0.05)

# ---------- Corazón de la palmera: fibra, tallitos y cocos chiquitos ----------
cor = Malla('corazon')
cor.poner(torno([(0.03, -0.1), (0.042, -0.07), (0.05, -0.02), (0.05, 0.03), (0.036, 0.08), (0.016, 0.13), (0, 0.14)], 20), FIBRA)
for i in range(22):  # tela de fibra que abraza el cogollo
    a = rnd(0, TAU)
    z0 = rnd(-0.1, 0.0)
    pts = []
    for j in range(7):
        t = j / 6
        rr = 0.044 + 0.03 * t ** 2
        pts.append((math.cos(a + t * 0.5) * rr, math.sin(a + t * 0.5) * rr, z0 + 0.15 * t))
    cor.poner(tubo(pts, [0.009 * (1 - 0.7 * j / 6) for j in range(7)], 5), FIBRA)
for i, p in enumerate(centros):  # de aquí cuelga cada coco
    ini = Vector((math.cos(COCOS[i][0]) * 0.03, math.sin(COCOS[i][0]) * 0.03, 0.035))
    cor.poner(tubo(catmull([ini, ini.lerp(p, 0.55) + Vector((0, 0, 0.032)), p], 6), 0.0085, 8), TALLO, tinte=hexa('#b89a4c')[:3])
for i in range(11):  # cocos bebés en su racimo
    a = [0.75, 1.5, -2.6][i % 3] + rnd(-0.4, 0.4)
    ini = Vector((math.cos(a) * 0.03, math.sin(a) * 0.03, 0.03))
    fin = Vector((math.cos(a) * rnd(0.075, 0.12), math.sin(a) * rnd(0.075, 0.12), rnd(-0.12, -0.03)))
    cor.poner(tubo(catmull([ini, ini.lerp(fin, 0.5) + Vector((0, 0, 0.03)), fin], 5), 0.0035, 6), TALLO, tinte=hexa('#c9b05a')[:3])
    cor.poner(coco(rnd(0.016, 0.024)), COCO, T(*fin) @ R('Z', a) @ R('Y', rnd(0, 0.6)), tinte=hexa('#9aa84a')[:3])
corazon = cor.objeto(40)
corazon.parent = copa

# ---------- Hojas ----------
hojas = Malla('hojas', hoja=True)
VERDES = {'joven': ('#4f9a3c', '#a9cf5c'), 'plena': ('#2c7a36', '#6fae48'), 'vieja': ('#447a33', '#a9ad4c')}


def hoja(az, e0, caida, L, tono, giro=0.0, n_f=38, ancho=0.205):
    """Una hoja completa: raquis curvo y sus foliolos, cada uno con su nervio y su caída."""
    oscuro, claro = (hexa(c)[:3] for c in VERDES[tono])
    P = 18
    pts, dirs, p = [], [], Vector((0, 0, 0))
    lado = rnd(-0.16, 0.16)
    for i in range(P + 1):
        t = i / P
        ang = e0 - caida * t ** 1.35
        d = Vector((math.cos(ang), lado * t, math.sin(ang))).normalized()
        pts.append(p.copy())
        dirs.append(d)
        p = p + d * (L / P)
    M = T(math.cos(az) * 0.02, math.sin(az) * 0.02, 0.05 + 0.03 * math.sin(e0)) @ R('Z', az) @ R('X', giro)
    g = M.to_3x3().inverted() @ Vector((0, 0, -1))  # la gravedad, en el espacio de la hoja
    rad = [0.013 * (1 - i / P) ** 0.8 + 0.0016 for i in range(P + 1)]
    rad[0], rad[1] = 0.02, 0.0165
    cols = [mezclar(hexa('#b59a4a')[:3], hexa('#8fb04c')[:3], min(1, i / P * 1.6)) for i in range(P + 1) for _ in range(6)]
    hojas.poner(tubo(pts, rad, 6), HOJA, M, tinte=cols, viento=[(i / P) ** 1.6 for i in range(P + 1) for _ in range(6)])
    for lado_ in (-1, 1):
        for k_ in range(n_f):
            s = 0.15 + 0.84 * (k_ + rnd(-0.25, 0.25)) / (n_f - 1)
            s = min(0.995, max(0.12, s))
            x = s * P
            i = min(P - 1, int(x))
            o = pts[i].lerp(pts[i + 1], x - i)
            d = dirs[i].lerp(dirs[i + 1], x - i).normalized()
            lat = Vector((0, 1, 0))
            lat = (lat - d * lat.dot(d)).normalized()
            arriba = d.cross(lat).normalized()  # la cara de arriba de la hoja
            if arriba.dot(Vector((-math.sin(e0 - caida * s ** 1.35), 0, math.cos(e0 - caida * s ** 1.35)))) < 0:
                arriba = -arriba
            lat = lat * lado_
            largo = ancho * (math.sin(math.pi * (0.16 + 0.8 * s)) ** 0.55) * rnd(0.9, 1.06) * (1 if s < 0.9 else 0.8)
            abre = math.radians(66 - 40 * s + rnd(-5, 5))
            sube = math.radians(26 - 10 * s + rnd(-7, 7))
            dd = (d * math.cos(abre) + lat * (math.sin(abre) * math.cos(sube)) + arriba * (math.sin(abre) * math.sin(sube))).normalized()
            nn = (arriba - dd * arriba.dot(dd)).normalized()
            ww = dd.cross(nn).normalized()
            SEG = 5
            q = o.copy()
            vs, cs, vi = [], [], []
            anc = 0.0092 * rnd(0.88, 1.1) * (1 if s < 0.88 else 0.75)
            cae = rnd(0.75, 1.25) * (0.95 + 0.35 * (1 - s))
            quiebre = rnd() < 0.06
            for j in range(SEG + 1):
                t = j / SEG
                w = anc * (0.5 + 1.4 * t if t < 0.3 else 0.92 * (1 - ((t - 0.3) / 0.7) ** 2.1)) + 0.0004
                for s_ in (-1, 0, 1):
                    vs.append(q + ww * (s_ * w) + nn * (0.42 * w if s_ else 0))  # doblez en V
                    c = mezclar(oscuro, claro, min(1, 0.16 + 0.62 * t ** 1.2 + 0.2 * s + rnd(-0.06, 0.06)))
                    if s_ == 0:
                        c = mezclar(c, claro, 0.4)
                    if tono == 'vieja' and t > 0.72:
                        c = mezclar(c, hexa('#a5713a')[:3], (t - 0.72) / 0.28 * 0.85)
                    cs.append(c)
                    vi.append(min(1.0, s ** 1.6 * 0.85 + 0.28 * t * t))
                # el peso dobla cada foliolo hacia abajo
                dd = (dd + g * ((0.1 + 0.26 * t) * cae * (2.2 if quiebre and t > 0.5 else 1))).normalized()
                nn = (nn - dd * nn.dot(dd)).normalized()
                ww = dd.cross(nn).normalized()
                q = q + dd * (largo / SEG)
            fs = []
            for j in range(SEG):
                for e in range(2):
                    a_ = j * 3 + e
                    fs.append([a_, a_ + 3, a_ + 4, a_ + 1])
            hojas.poner((vs, fs), HOJA, M, tinte=cs, viento=vi)


# corona: abajo las viejas que cuelgan, en medio las plenas y arriba las jóvenes
for i in range(6):
    hoja(TAU * i / 6 + 0.85 + rnd(-0.1, 0.1), rnd(0.1, 0.26), rnd(1.35, 1.6), rnd(0.58, 0.65), 'vieja' if i in (0, 1) else 'plena', rnd(-0.2, 0.2))
for i in range(7):
    hoja(TAU * i / 7 + 0.5 + rnd(-0.14, 0.14), rnd(0.5, 0.68), rnd(1.35, 1.6), rnd(0.64, 0.7), 'plena', rnd(-0.22, 0.22))
for i in range(5):
    hoja(TAU * i / 5 + 0.2 + rnd(-0.2, 0.2), rnd(0.92, 1.1), rnd(1.25, 1.55), rnd(0.56, 0.62), 'joven', rnd(-0.2, 0.2), 34, 0.18)
hoja(0.4, 1.42, 0.5, 0.36, 'joven', 0.0, 22, 0.1)  # el cogollo, casi cerrado
obj_hojas = hojas.objeto(None)
obj_hojas.parent = copa

# Pasto a los pies
pasto = Malla('pasto', hoja=True)
for (cx, cy, nb) in [(-0.25, 0.04, 24), (-0.11, 0.2, 22), (-0.1, 0.01, 14), (0.24, 0.12, 18)]:
    for i in range(nb):
        a = rnd(0, TAU)
        o = sobre_arena(cx + rnd(-0.022, 0.022), cy + rnd(-0.022, 0.022), -0.008)
        L, w = rnd(0.05, 0.105), rnd(0.0032, 0.0052)
        d = Vector((math.cos(a), math.sin(a), 0))
        lat = Vector((-d.y, d.x, 0))
        vs, cs, vi = [], [], []
        for j in range(5):
            t = j / 4
            q = o + d * (L * 0.62 * t * t) + Vector((0, 0, L * t * (1 - 0.28 * t)))
            for s_ in (-1, 1):
                vs.append(q + lat * (s_ * w * (1 - t) ** 0.7))
                cs.append(mezclar(hexa('#2f6b2c')[:3], hexa('#a6c455')[:3], t))
                vi.append(t * t * 0.35)
        pasto.poner((vs, [[j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2] for j in range(4)]), HOJA, tinte=cs, viento=vi)
obj_pasto = pasto.objeto(None)

obj_base = base.objeto(40)
print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas('palmera', 1.95, centro=(0.05, 0.05, 0.95), radio=3.3)
    vistas('palmera-cerca', 1.95, [(-0.2, 0.2)], centro=(0.15, 0.05, 1.4), radio=1.9)
    vistas('palmera-base', 1.95, [(0.1, 0.5)], centro=(0, 0.05, 0.1), radio=1.4)
else:
    tex = [obj_base, corazon, *cocos]
    desplegar(tex)
    guardar_blend('palmera')
    fin = hornear('palmera', tex, 2048, luz=False, ao_dist=0.22, sombra=0.5)
    poner_final(tex, fin)
    color_vertices([obj_hojas, obj_pasto], material_vertices('palmera-hojas', 0.46, True, 'Color'))
    exportar('palmera')
    vistas('palmera-final', 1.95, [(-0.3, 0.25)], centro=(0.05, 0.05, 0.95), radio=3.3)
    vistas('palmera-final-cerca', 1.95, [(-0.2, 0.15)], centro=(0.15, 0.05, 1.35), radio=1.7)
    vistas('palmera-final-base', 1.95, [(0.1, 0.4)], centro=(0, 0.05, 0.15), radio=1.4)
