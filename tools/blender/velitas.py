# Velitas de la Noche de las Velitas sobre una rodaja de madera (día 7).
# Nodos: velitas (malla con textura) · pino (ramitas) · mecha-0…4 (vacíos: ahí el juego prende cada llama)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

empezar(23)
CX, CY = 0.0, 0.09
RAD = 0.385
ALTO = 0.058


# ---------- Materiales ----------
def m_madera(n):
    p = n.vec('SUBTRACT', n.pos, (CX, CY, 0))
    x, y, z = n.sep(p)
    tw = n.ruido(p, 5, 3)
    r = n.vec('LENGTH', n.comb(n.mate('ADD', x, n.mate('MULTIPLY', n.mate('SUBTRACT', tw, 0.5), 0.07)), n.mate('ADD', y, n.mate('MULTIPLY', n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (3, 1, 0)), 5, 3), 0.5), 0.07)), 0))
    anillos = n.mate('SINE', n.mate('MULTIPLY', r, 560))
    anillos2 = n.mate('SINE', n.mate('MULTIPLY', r, 205))
    fino = n.ruido(n.escala(p, (1, 1, 1)), 90, 3)
    k = n.mate('ADD', n.mate('MULTIPLY', n.mate('ADD', anillos, 1), 0.28), n.mate('MULTIPLY', n.mate('ADD', anillos2, 1), 0.22))
    c = n.rampa(k, [(0.1, '#e0b27a'), (0.5, '#c98f55'), (0.9, '#8f5a2e')])
    c = n.mezcla(n.mapa(r, 0.14, 0.0, 0, 0.5), c, '#8a4f28')      # corazón más oscuro
    c = n.mezcla(n.mapa(r, 0.335, 0.36, 0, 0.8), c, '#edcf9e')     # albura clara junto a la corteza
    c = n.mult(c, n.rampa(fino, [(0.3, 0.8), (0.7, 1.0)]))
    # grietas radiales
    ang = n.mate('ARCTAN2', y, x)
    gr = n.ruido(n.comb(n.mate('MULTIPLY', ang, 4.0), n.mate('MULTIPLY', r, 1.2), 0), 3.2, 3, 0.6)
    g = n.mapa(gr, 0.685, 0.71, 0, 1)
    c = n.mezcla(n.mate('MULTIPLY', g, 0.85), c, '#3d2312')
    c = n.mezcla(n.mapa(n.ao(0.05, 8), 0.85, 0.35, 0, 0.6), c, '#4a2a15')
    return dict(color=c, rug=n.mapa(k, 0, 1, 0.5, 0.64), altura=n.mate('SUBTRACT', n.mate('ADD', n.mate('MULTIPLY', k, -0.35), n.mate('MULTIPLY', fino, 0.4)), g), fuerza=0.003)


def m_corteza(n):
    p = n.vec('SUBTRACT', n.pos, (CX, CY, 0))
    x, y, z = n.sep(p)
    ang = n.mate('MULTIPLY', n.mate('ARCTAN2', y, x), 0.39)
    u = n.comb(n.mate('MULTIPLY', ang, 1.0), n.mate('MULTIPLY', z, 0.35), n.mate('MULTIPLY', z, 0.1))
    v1 = n.voronoi(u, 26, 'DISTANCE_TO_EDGE')
    r = n.ruido(p, 40, 5)
    g = n.mapa(v1, 0.0, 0.16)
    c = n.rampa(r, [(0.3, '#3a2418'), (0.5, '#6b4731'), (0.72, '#96704f')])
    c = n.mezcla(n.mapa(g, 0.6, 0.0, 0, 0.8), c, '#20120b')
    c = n.mezcla(n.mapa(n.ruido(p, 9, 3), 0.58, 0.7, 0, 0.45), c, '#7f8a5a')  # un poquito de musgo
    return dict(color=c, rug=0.92, altura=n.mate('ADD', g, n.mate('MULTIPLY', r, 0.6)), fuerza=0.011)


def cera(n, dulce=0.75):
    p = n.pos
    f = n.ruido(p, 24, 4)
    c = n.mezcla(n.mapa(f, 0.35, 0.65), n.hsv(n.tinte, s=0.985, v=1.0), n.hsv(n.tinte, s=1.015, v=0.965))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.35, 0, 0.4), c, n.hsv(n.tinte, s=1.25, v=0.7))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.3, 0.46), altura=n.ruido(p, 18, 3), fuerza=0.004, sss=dulce, sssescala=0.075, sssradio=(1.0, 0.5, 0.28))


def m_liquida(n):
    c = n.hsv(n.tinte, s=1.2, v=0.92)
    return dict(color=c, rug=0.06, sss=0.8, sssescala=0.08, sssradio=(1.0, 0.5, 0.28), altura=n.ruido(n.pos, 30, 2), fuerza=0.0008)


def m_mecha(n):
    x, y, z = n.sep(n.pos)
    f = n.ruido(n.pos, 200, 3)
    c = n.rampa(f, [(0.3, '#15100e'), (0.7, '#3a2c26')])
    return dict(color=c, rug=0.95, altura=f, fuerza=0.002, emision=n.mult(n.tinte, '#ff5a1e'), emfuerza=n.mapa(n.var, 0.9, 1.0, 0, 5.0))


def m_canela(n):
    p = n.pos
    f = n.ruido(n.vec('MULTIPLY', n.atributo('tinte', 'Vector'), (1, 1, 1)), 5, 2)
    r = n.ruido(p, 60, 5, 0.7)
    c = n.rampa(r, [(0.3, '#6f3517'), (0.52, '#a85f2d'), (0.74, '#cc8a4e')])
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, 0.8), c, '#34160a')
    return dict(color=c, rug=0.74, altura=r, fuerza=0.005)


def m_cuerda(n):
    p = n.pos
    w = n.ruido(p, 160, 3)
    c = n.rampa(w, [(0.3, '#a88a58'), (0.7, '#e6cd9c')])
    return dict(color=c, rug=0.9, altura=w, fuerza=0.003)


NARANJA_C = Vector((0.015, -0.17, 0))


def m_naranja(n):
    # gajos de una rodaja de naranja seca (tinte = coordenadas locales u, v)
    uv = n.atributo('tinte', 'Vector')
    x, y, z = n.sep(uv)
    x = n.mate('SUBTRACT', n.mate('MULTIPLY', x, 2), 1)
    y = n.mate('SUBTRACT', n.mate('MULTIPLY', y, 2), 1)
    r = n.vec('LENGTH', n.comb(x, y, 0))
    a = n.mate('ARCTAN2', y, x)
    g = n.mate('ABSOLUTE', n.mate('SINE', n.mate('MULTIPLY', a, 5.0)))
    f = n.ruido(n.comb(n.mate('MULTIPLY', a, 5), n.mate('MULTIPLY', r, 1.4), 0), 5, 4)
    pulpa = n.rampa(f, [(0.3, '#c2560f'), (0.5, '#ee8a1e'), (0.72, '#ffb84a')])
    gajo = n.mate('MULTIPLY', n.mapa(g, 0.1, 0.24), n.mapa(r, 0.78, 0.73))
    gajo = n.mate('MULTIPLY', gajo, n.mapa(r, 0.07, 0.13))
    c = n.mezcla(gajo, '#f6dca4', pulpa)
    c = n.mezcla(n.mapa(r, 0.87, 0.92), c, '#d9690f')
    return dict(color=c, rug=n.mapa(gajo, 0, 1, 0.75, 0.35), altura=n.mate('ADD', n.mate('MULTIPLY', gajo, -0.6), n.mate('MULTIPLY', f, 0.4)), fuerza=0.005, sss=0.3, sssescala=0.03)


def m_baya(n):
    p = n.pos
    c = n.mezcla(n.mapa(n.ruido(p, 40, 3), 0.4, 0.65), '#c8102a', '#8e0a1e')
    return dict(color=c, rug=0.16)


def m_pina(n):
    p = n.pos
    f = n.ruido(p, 70, 4)
    c = n.rampa(f, [(0.3, '#5a3820'), (0.55, '#8d6039'), (0.75, '#b98a59')])
    c = n.mezcla(n.mapa(n.var, 0.85, 1.0, 0, 0.75), c, '#f2e6d4')  # puntas nevadas
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.75, 0.25, 0, 0.85), c, '#24120a')
    return dict(color=c, rug=0.8, altura=f, fuerza=0.003)


MADERA = material('madera', m_madera, 0.004)
CORTEZA = material('corteza', m_corteza, 0.003)
CERA = material('cera', cera, 0.0)
LIQUIDA = material('cera-liquida', m_liquida, 0.0)
MECHA = material('mecha', m_mecha, 0.0)
CANELA = material('canela', m_canela, 0.0015)
CUERDA = material('cuerda', m_cuerda, 0.0)
NARANJA = material('naranja', m_naranja, 0.002)
BAYA = material('baya', m_baya, 0.0)
PINA = material('pina', m_pina, 0.0015)
PINO = material_vertices('pino', 0.5)

m = Malla('velitas')


# ---------- Rodaja de madera ----------
def borde(a):
    return 1 + 0.02 * math.sin(a * 2 + 0.6) + 0.014 * math.sin(a * 5 + 2) + 0.012 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, 1.2)))


NA = 160
v, f = [Vector((CX, CY, ALTO))], []
filas = [(0.12, 0), (0.3, 0), (0.5, 0), (0.7, 0), (0.86, 0), (0.935, -0.0005)]
for q, dz in filas:
    for i in range(NA):
        a = TAU * i / NA
        R_ = RAD * borde(a) * q
        v.append(Vector((CX + math.cos(a) * R_, CY + math.sin(a) * R_, ALTO + dz)))
for i in range(NA):
    f.append([0, 1 + i, 1 + (i + 1) % NA])
for r in range(len(filas) - 1):
    for i in range(NA):
        a, b = 1 + r * NA, 1 + (r + 1) * NA
        f.append([a + i, b + i, b + (i + 1) % NA, a + (i + 1) % NA])
m.poner((v, f), MADERA)
# corteza: un anillo rugoso con volumen propio
v, f = [], []
perfil = [(0.93, ALTO - 0.001), (0.938, ALTO + 0.004), (0.962, ALTO + 0.005), (0.985, ALTO - 0.002), (1.0, ALTO * 0.78), (1.005, ALTO * 0.5), (1.0, ALTO * 0.22), (0.98, 0.003), (0.95, 0.0)]
for j, (q, z) in enumerate(perfil):
    for i in range(NA * 2):
        a = TAU * i / (NA * 2)
        rug_ = 0.0 if j in (0, len(perfil) - 1) else 0.012 * noise.noise(Vector((math.cos(a) * 16, math.sin(a) * 16, z * 18))) + 0.007 * noise.noise(Vector((math.cos(a) * 40, math.sin(a) * 40, z * 30)))
        R_ = RAD * (borde(a) * q + rug_)
        v.append(Vector((CX + math.cos(a) * R_, CY + math.sin(a) * R_, z + (0.0 if j in (0, 8, 7) else 0.004 * noise.noise(Vector((math.cos(a) * 22, math.sin(a) * 22, 5)))))))
NB = NA * 2
for j in range(len(perfil) - 1):
    for i in range(NB):
        f.append([j * NB + i, (j + 1) * NB + i, (j + 1) * NB + (i + 1) % NB, j * NB + (i + 1) % NB])
m.poner((v, f), CORTEZA)

# ---------- Velas ----------
# [x, y, radio, alto, color]
VELAS = [
    (0.0, 0.12, 0.074, 0.44, '#fff0d6'),
    (-0.2, 0.01, 0.066, 0.335, '#d8283a'),
    (0.2, 0.0, 0.064, 0.27, '#f59ab8'),
    (0.15, 0.295, 0.062, 0.36, '#fff6ea'),
    (-0.15, 0.3, 0.064, 0.3, '#c9a2e6'),
]


def vela(x, y, R_, H, color, idx):
    SEG, FIL = 88, 58
    goteo = []
    for i in range(random.choice((6, 7, 8))):
        largo = rnd(0.12, 0.62) * H
        goteo.append((TAU * i / 7 + rnd(-0.3, 0.3), rnd(0.085, 0.15), H - largo, rnd(0.009, 0.0135)))
    # dos goterones que llegan hasta la mesa
    for _ in range(2):
        goteo.append((rnd(0, TAU), rnd(0.11, 0.16), -0.02, rnd(0.009, 0.012)))
    entrada = rnd(0, TAU)  # por aquí se derramó más
    fase_ = rnd(0, 50)

    def rim(a):
        da = abs((a - entrada + math.pi) % TAU - math.pi)
        return 0.011 * noise.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, fase_))) - 0.016 * math.exp(-(da / 0.5) ** 2)

    def afuera(a, z):
        r = R_ * (1 + 0.012 * noise.noise(Vector((math.cos(a) * 1.5, math.sin(a) * 1.5, z * 9 + fase_))))
        for (ga, gw, gz, gt) in goteo:
            da = (a - ga + math.pi) % TAU - math.pi
            da += 0.12 * math.sin(z * 22 + ga * 7)
            t = (z - gz) / 0.016
            if t < -1.2:
                continue
            largo = max(0.0, min(1.0, (t + 1.2) / 1.2)) ** 0.6
            panza = 1 + 0.75 * math.exp(-((z - gz - 0.008) / 0.016) ** 2)
            ancho = gw * (0.8 + 0.35 * math.exp(-((z - gz - 0.006) / 0.02) ** 2) + 0.7 * max(0, (z - H + 0.06) / 0.06))
            r += gt * panza * largo * math.exp(-(da / ancho) ** 2)
        # charquito de cera en la base
        r += (0.013 + 0.012 * noise.noise(Vector((math.cos(a) * 1.8, math.sin(a) * 1.8, fase_ + 9)))) * math.exp(-z / 0.0075)
        return r

    v, f = [], []
    for j in range(FIL + 1):
        t = j / FIL
        # más filas abajo (charco) y arriba (borde)
        z0 = (t ** 1.25 if t < 0.5 else t ** 1.25)
        for i in range(SEG):
            a = TAU * i / SEG
            top = H + rim(a)
            z = top * z0
            r = afuera(a, z)
            if t > 0.93:  # el borde se redondea hacia adentro
                q = (t - 0.93) / 0.07
                r -= R_ * 0.1 * (1 - math.sqrt(max(0, 1 - q * q)))
            v.append(Vector((x + math.cos(a) * r, y + math.sin(a) * r, ALTO + z - 0.001)))
    for j in range(FIL):
        for i in range(SEG):
            f.append([j * SEG + i, j * SEG + (i + 1) % SEG, (j + 1) * SEG + (i + 1) % SEG, (j + 1) * SEG + i])
    f.append([i for i in range(SEG)][::-1])
    # por dentro: el hueco que va dejando la llama
    nivel = H - 0.026
    dentro = [(0.86, 0.002), (0.78, -0.004), (0.7, -0.013), (0.63, -0.0225)]
    base_fila = FIL * SEG
    for q, dz in dentro:
        ini = len(v)
        for i in range(SEG):
            a = TAU * i / SEG
            k_ = max(0.0, (q - 0.63) / 0.23)
            z = nivel + (H + rim(a) - nivel) * k_ ** 0.8 if q > 0.63 else nivel - 0.001
            r = R_ * q * (1 + 0.03 * noise.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, fase_ + 3))))
            v.append(Vector((x + math.cos(a) * r, y + math.sin(a) * r, ALTO + z)))
        for i in range(SEG):
            f.append([base_fila + i, base_fila + (i + 1) % SEG, ini + (i + 1) % SEG, ini + i])
        base_fila = ini
    tinte = hexa(color)[:3]
    m.poner((v, f), CERA, tinte=tinte)
    # cera derretida
    v2, f2 = [], []
    for q in (0.63, 0.45, 0.25, 0.1):
        for i in range(SEG):
            a = TAU * i / SEG
            r = R_ * (q + (0.008 if q == 0.63 else 0)) * (1 + 0.03 * noise.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, fase_ + 3))))
            # sube un poquito contra la pared y contra la mecha (menisco)
            men = 0.002 if q in (0.63, 0.1) else 0.0
            v2.append(Vector((x + math.cos(a) * r, y + math.sin(a) * r, ALTO + nivel + men)))
    for j in range(3):
        for i in range(SEG):
            f2.append([j * SEG + i, j * SEG + (i + 1) % SEG, (j + 1) * SEG + (i + 1) % SEG, (j + 1) * SEG + i])
    f2.append([3 * SEG + i for i in range(SEG)])
    m.poner((v2, f2), LIQUIDA, tinte=tinte)
    # mecha: trenzadita, negra y un poco doblada, con la punta encendida
    inc = rnd(0, TAU)
    pts = [Vector((x, y, ALTO + nivel - 0.004))]
    for q in range(1, 10):
        t = q / 9
        pts.append(Vector((x + math.cos(inc) * 0.0075 * t * t, y + math.sin(inc) * 0.0075 * t * t, ALTO + nivel + 0.047 * t)))
    tb = tubo(pts, [0.0046, 0.0044, 0.0042, 0.0042, 0.0041, 0.004, 0.0039, 0.0038, 0.0034, 0.0022], 8, True, 0.5, lambda i, a: 1 + 0.16 * math.sin(a * 2))
    m.poner(tb, MECHA, var=[0.2] * (8 * 7) + [1.0] * (len(tb[1]) - 56))
    vacio(f'mecha-{idx}', pts[-1] - Vector((0, 0, 0.012)))
    luz_punto(pts[-1] + Vector((0, 0, 0.055)), '#ffb35c', 0.55, 0.022)


for i, (x, y, R_, H, c) in enumerate(VELAS):
    vela(x, y, R_, H, c, i)
# gotas sueltas sobre la madera
for (x, y, r, c) in [(-0.11, -0.085, 0.016, 1), (-0.085, -0.06, 0.009, 1), (0.28, 0.1, 0.014, 2), (0.07, 0.22, 0.015, 0), (0.1, -0.09, 0.01, 2), (-0.25, 0.14, 0.013, 1)]:
    m.poner(torno([(0, 0), (r * 1.06, 0), (r, r * 0.12), (r * 0.7, r * 0.3), (r * 0.3, r * 0.38), (0, r * 0.4)], 18), CERA, T(x, y, ALTO - 0.0005), tinte=hexa(VELAS[c][4])[:3])


# ---------- Canela, naranja, piña de pino y bayas ----------
def canela(largo, r):
    """Astilla de canela: una lámina enrollada por los dos lados."""
    P = []
    for s_ in (1, -1):
        fila = []
        for i in range(26):
            t = i / 25
            a = t * TAU * 1.15
            q = r * (0.5 - 0.3 * t)
            fila.append((s_ * (r * 0.5 - q * math.cos(a) * 1.0), q * math.sin(a) + 0.0))
        P.append(fila)
    linea = P[1][::-1] + P[0][1:]
    g = 0.0022
    cont = []
    n_ = len(linea)
    for lado in (1, -1):
        rango = range(n_) if lado == 1 else range(n_ - 1, -1, -1)
        for i in rango:
            a, b = Vector(linea[max(0, i - 1)]), Vector(linea[min(n_ - 1, i + 1)])
            t = (b - a)
            t = t.normalized() if t.length > 0 else Vector((1, 0))
            cont.append((linea[i][0] - t.y * g * lado, linea[i][1] + t.x * g * lado))
    v, f = [], []
    CORTES = 14
    for j in range(CORTES + 1):
        z = largo * (j / CORTES - 0.5)
        e = 1 + 0.03 * math.sin(j * 1.3)
        for (x, y) in cont:
            rag = 0.004 * noise.noise(Vector((x * 120, y * 120, 1 if j == 0 else 2))) if j in (0, CORTES) else 0
            v.append(Vector((x * e, y * e, z + rag)))
    c = len(cont)
    for j in range(CORTES):
        for i in range(c):
            f.append([j * c + i, j * c + (i + 1) % c, (j + 1) * c + (i + 1) % c, (j + 1) * c + i])
    f.append([i for i in range(c)][::-1])
    f.append([CORTES * c + i for i in range(c)])
    return v, f


HAZ = T(-0.06, -0.165, ALTO) @ R('Z', 0.32)
for (dy, dz, gi, L) in [(-0.022, 0.0165, 0.2, 0.2), (0.016, 0.0165, 2.0, 0.215), (-0.003, 0.046, 3.6, 0.19)]:
    m.poner(canela(L, 0.034), CANELA, HAZ @ T(rnd(-0.008, 0.008), dy, dz) @ R('Y', math.pi / 2) @ R('Z', gi))
# cuerdita que amarra el haz y su moño
for k_ in range(4):
    x = -0.009 + k_ * 0.0058
    pts = []
    for i in range(25):
        a = TAU * i / 24
        # contorno redondeado alrededor de las tres astillas
        pts.append((x + 0.0015 * math.sin(a * 2), -0.003 + math.cos(a) * 0.043, 0.0295 + math.sin(a) * 0.034 * (1 if math.sin(a) > 0 else 0.85)))
    m.poner(tubo(pts, 0.0032, 6, False), CUERDA, HAZ)
for s_ in (-1, 1):
    lazo = catmull([(0, -0.004, 0.062), (s_ * 0.026, -0.016, 0.078), (s_ * 0.046, -0.012, 0.07), (s_ * 0.028, -0.002, 0.058), (0, -0.004, 0.06)], 7)
    m.poner(tubo(lazo, 0.0028, 6), CUERDA, HAZ)
    cola = catmull([(0, -0.004, 0.061), (s_ * 0.018, -0.032, 0.052), (s_ * 0.03, -0.054, 0.03), (s_ * 0.036, -0.062, 0.008)], 6)
    m.poner(tubo(cola, 0.0027, 6), CUERDA, HAZ)
m.poner(esfera(0.0058, 1.1, 1, 0.9, 10, 8), CUERDA, HAZ @ T(0, -0.005, 0.062))


def rodaja_naranja(r, g):
    v, f, tin = [], [], []
    SEG = 48
    anillos_ = [(0.0, 1), (0.25, 1), (0.5, 1), (0.75, 1), (0.9, 1), (0.97, 0.75), (1.0, 0.2), (1.0, -0.2), (0.97, -0.75), (0.9, -1), (0.5, -1), (0.0, -1)]
    for q, s_ in anillos_:
        for i in range(SEG):
            a = TAU * i / SEG
            onda_ = 0.006 * math.sin(a * 2 + 1) * q * q
            hund = -0.0016 * (1 if 0.2 < q < 0.8 else 0) * s_
            v.append(Vector((math.cos(a) * q * r, math.sin(a) * q * r, s_ * g / 2 + onda_ + hund)))
    for j in range(len(anillos_) - 1):
        for i in range(SEG):
            f.append([j * SEG + i, (j + 1) * SEG + i, (j + 1) * SEG + (i + 1) % SEG, j * SEG + (i + 1) % SEG])
    return v, f


def poner_naranja(M, r, g):
    v, f = rodaja_naranja(r, g)
    # cada cara guarda su lugar en la rodaja (para pintar los gajos)
    ini = len(m.f)
    m.poner((v, f), NARANJA, M)
    for k_, c in enumerate(f):
        cx = sum(v[i].x for i in c) / len(c)
        cy = sum(v[i].y for i in c) / len(c)
        m.tinte[ini + k_] = (0.5 + cx / r / 2, 0.5 + cy / r / 2, 0)


NARANJAS = [(T(0.12, -0.125, ALTO + 0.008) @ R('Z', 0.6) @ R('X', 0.06), 0.066), (T(0.175, -0.088, ALTO + 0.026) @ R('Z', 1.9) @ R('X', 0.45) @ R('Y', 0.2), 0.058)]


def pina_pino(M, r, alto):
    n_ = 64
    for i in range(n_):
        t = i / (n_ - 1)
        a = i * 2.39996
        rr = r * math.sin(math.pi * (0.1 + 0.86 * t)) ** 0.75 * (1 - 0.25 * t)
        z = alto * t
        w = 0.0165 * (1 - 0.55 * t) * (0.6 + 0.6 * math.sin(math.pi * min(1, t + 0.15)))
        L = w * 1.5
        sube = 0.15 + 1.1 * t
        Mi = M @ T(0, 0, z) @ R('Z', a) @ T(rr * 0.4, 0, 0) @ R('Y', -sube)
        v, f = [], []
        SEG = 6
        for j in range(SEG + 1):
            q = j / SEG
            an = w * (0.45 + 0.75 * q) * (math.sqrt(max(0.0, 1 - ((q - 0.72) / 0.28) ** 2)) if q > 0.72 else 1)
            x_ = rr * 0.6 * q + L * q
            gr = 0.0042 * (0.5 + q)
            v += [Vector((x_, -an, 0)), Vector((x_, 0, gr)), Vector((x_, an, 0)), Vector((x_, 0, -gr * 0.5))]
        for j in range(SEG):
            for e in range(4):
                f.append([j * 4 + e, j * 4 + (e + 1) % 4, (j + 1) * 4 + (e + 1) % 4, (j + 1) * 4 + e])
        f.append([SEG * 4 + e for e in range(4)])
        m.poner((v, [c[::-1] for c in f]), PINA, Mi, var=[0.3] * ((SEG - 1) * 4) + [0.98] * 5)
    m.poner(torno([(0, 0), (r * 0.35, 0.004), (r * 0.42, alto * 0.4), (r * 0.2, alto * 0.85), (0, alto)], 12), PINA, M, var=0.1)


pina_pino(T(-0.205, -0.142, ALTO + 0.028) @ R('Z', 0.4) @ R('Y', 1.2) @ T(0, 0, -0.04), 0.036, 0.085)
# bayas rojas
for (x, y, dz) in [(0.03, -0.205, 0), (0.052, -0.19, 0), (0.044, -0.212, 0.0), (0.245, -0.09, 0), (0.262, -0.104, 0), (-0.275, -0.06, 0), (-0.255, -0.075, 0), (0.3, 0.2, 0), (0.285, 0.185, 0), (-0.29, 0.21, 0), (-0.005, 0.39, 0), (0.016, 0.4, 0)]:
    r = rnd(0.0105, 0.0135)
    m.poner(esfera(r, seg=16, an=12), BAYA, T(x, y, ALTO + r * 0.95 + dz))
    m.poner(esfera(r * 0.2, seg=6, an=4), MECHA, T(x + r * 0.3, y - r * 0.3, ALTO + r * 1.85), var=0.0)

# ---------- Ramitas de pino ----------
pino = Malla('pino', hoja=True)


def ramita(o, az, L, curva=0.3, sube=0.1, n_=110):
    o = Vector(o)
    pts, d = [], Vector((math.cos(az), math.sin(az), sube))
    p = o.copy()
    for i in range(13):
        pts.append(p.copy())
        az2 = az + curva * i / 12
        d = Vector((math.cos(az2), math.sin(az2), sube - 0.22 * i / 12)).normalized()
        p = p + d * (L / 12)
    pino.poner(tubo(pts, [0.0048 * (1 - 0.6 * i / 12) for i in range(13)], 6), PINO, tinte=hexa('#6a4a2c')[:3])
    for i in range(n_):
        s_ = (i / n_) * 11.99
        k_ = int(s_)
        q = pts[k_].lerp(pts[min(12, k_ + 1)], s_ - k_)
        t = (pts[min(12, k_ + 1)] - pts[k_]).normalized()
        a = i * 2.4
        lat = t.cross(Vector((0, 0, 1))).normalized()
        up = lat.cross(t)
        rad_ = (lat * math.cos(a) + up * math.sin(a))
        dn = (t * 0.75 + rad_ * 0.8).normalized()
        if dn.z < -0.12:
            dn.z *= 0.2
            dn.normalize()
        ln = rnd(0.028, 0.042) * (1 - 0.35 * s_ / 12)
        w = dn.cross(Vector((rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)))).normalized()
        w2 = dn.cross(w)
        g = 0.0012
        b = [q + w * g, q - w * 0.5 * g + w2 * 0.87 * g, q - w * 0.5 * g - w2 * 0.87 * g]
        mid = [x + dn * ln * 0.6 + (x - q) * 0.25 for x in b]
        pu = q + dn * ln
        for z_ in (*b, *mid):
            z_.z = max(z_.z, ALTO + 0.0012)
        pu.z = max(pu.z, ALTO + 0.0015)
        c1, c2 = hexa('#1d5230')[:3], mezclar(hexa('#4f9a4c')[:3], hexa('#8cc06a')[:3], rnd())
        pino.poner(([*b, *mid, pu], [[0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5], [3, 4, 6], [4, 5, 6], [5, 3, 6]]), PINO, tinte=[c1] * 3 + [mezclar(c1, c2, 0.6)] * 3 + [c2])


for a in [((0.06, -0.2, ALTO + 0.012), 0.2, 0.2, 0.75, 0.06), ((0.02, -0.21, ALTO + 0.012), 2.9, 0.2, -0.5, 0.1), ((0.23, -0.06, ALTO + 0.014), 0.8, 0.17, 0.7, 0.05),
          ((-0.25, -0.1, ALTO + 0.014), 2.2, 0.2, -0.5, 0.05), ((-0.28, 0.12, ALTO + 0.012), 1.75, 0.17, -0.55, 0.05), ((0.28, 0.16, ALTO + 0.012), 1.5, 0.16, 0.55, 0.05),
          ((0.02, 0.4, ALTO + 0.012), 0.15, 0.17, -0.45, 0.04), ((0.0, 0.4, ALTO + 0.012), 3.0, 0.17, 0.45, 0.04), ((0.07, -0.03, ALTO + 0.012), -0.9, 0.12, 0.2, 0.05), ((-0.08, 0.0, ALTO + 0.012), -2.2, 0.1, 0.4, 0.05)]:
    ramita(*a)
obj_pino = pino.objeto(None)

# la naranja lleva sus propias coordenadas en el tinte, más finas que la cara: se subdivide en malla aparte
obj = m.objeto(42)
nar = Malla('naranja', hoja=True)
for M, r in NARANJAS:
    v, f = rodaja_naranja(r, 0.012)
    nar.poner((v, f), NARANJA, M, tinte=[(0.5 + p.x / r / 2, 0.5 + p.y / r / 2, 0) for p in v])
obj_nar = nar.objeto(42)
print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas('velitas', 0.6, [(-0.35, 0.4), (0.5, 0.6)], centro=(0, 0.09, 0.22), radio=1.9)
    vistas('velitas', 0.6, [(-0.2, 0.4)], centro=(0, 0.06, 0.2), radio=1.7, noche=True)
    vistas('velitas-cerca', 0.6, [(0.05, 0.6)], centro=(0, -0.1, 0.1), radio=0.9)
else:
    tex = [obj, obj_nar]
    desplegar(tex)
    guardar_blend('velitas')
    fin = hornear('velitas', tex, 2048, luz=True, ao_dist=0.18, sombra=0.5, tam_luz=1024, muestras_luz=1500, tope_luz=1.141)
    poner_final(tex, fin)
    if '_viento' in obj_nar.data.attributes:
        obj_nar.data.attributes.remove(obj_nar.data.attributes['_viento'])
    color_vertices([obj_pino], material_vertices('velitas-pino', 0.5, True, 'Color'))
    obj_pino.data.attributes.remove(obj_pino.data.attributes['_viento'])
    exportar('velitas')
    vistas('velitas-final', 0.6, [(-0.35, 0.4), (0.4, 0.6)], centro=(0, 0.08, 0.2), radio=1.8)
    vistas('velitas-final', 0.6, [(-0.2, 0.4)], centro=(0, 0.06, 0.2), radio=1.7, noche=True)
