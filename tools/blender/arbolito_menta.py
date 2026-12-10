# Arbolito de menta (día 19): un pino tupido, de agujas, adornado con dulces de menta: chupetes en espiral,
# mentas de remolino, bolas rojas y blancas, bastones de caramelo y una menta grande en la punta.
# Nodos: arbolito (agujas, ramas y tronco, con el color en los vértices: nítidas a cualquier distancia) ·
# dulces (los adornos, con su textura horneada).
# Las agujas llevan normales «de copa» (hacia afuera del cono): así el árbol se ilumina como un volumen y no
# como miles de triangulitos sueltos.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tejidos import *
from materas import gltf
from mathutils.kdtree import KDTree

empezar(19)
ALTO = 1.16          # la punta del pino (la menta de arriba sube un poco más)
R_BASE = 0.46        # radio de la falda de abajo
ARRIBA = Vector((0, 0, 1))
DORADO = 2.39996     # ángulo dorado: las ramas de cada piso se corren para no quedar alineadas

# (verdes oscuros y algo oliva: en el juego, con su luz, el pino se ve como el original; más claros se ve menta)
HONDO = Vector(hexa('#0d1607')[:3])
VERDE = Vector(hexa('#1f3014')[:3])
CLARO = Vector(hexa('#3b4c1f')[:3])
BROTE = Vector(hexa('#726929')[:3])     # puntas nuevas, más claritas
CAFE = Vector(hexa('#4b3323')[:3])


def radio(z):
    """Hasta dónde llegan las ramas que salen a la altura z."""
    t = min(1.0, max(0.0, z / ALTO))
    return R_BASE * (1 - t) ** 0.92 + 0.015


def marco(d):
    """Dos direcciones perpendiculares a d."""
    ref = ARRIBA if abs(d.z) < 0.9 else Vector((1, 0, 0))
    e1 = d.cross(ref).normalized()
    return e1, d.cross(e1).normalized()


def curva(o, d, L, sube=0.0, cae=0.0, n=None):
    """Línea desde o hacia d, de largo L: cae con el peso (cae) y levanta la punta (sube)."""
    n = n or max(3, int(L / 0.012))
    P, p = [o.copy()], o.copy()
    for i in range(n):
        t = (i + 0.5) / n
        dd = (d + ARRIBA * (sube * t ** 2 - cae * t)).normalized()
        p = p + dd * (L / n)
        P.append(p.copy())
    return P


def normal_copa(p):
    """Normal suave del follaje: hacia afuera del eje y un poco hacia arriba (la ladera del cono)."""
    r = Vector((p.x, p.y, 0))
    k = min(1.0, r.length / 0.06)
    r = r.normalized() if r.length > 1e-6 else Vector((0, 0, 0))
    return (r * k + ARRIBA * (0.45 + 0.8 * (1 - k))).normalized()


# ---------- La copa: un cono con faldas (cada piso abre hacia abajo) ----------
PISOS = 7


def falda(z):
    """0 arriba de cada piso, 1 en su borde de abajo."""
    p = max(0.0, (ALTO * 0.96 - z) / (ALTO * 0.96) * PISOS)
    return p - math.floor(p)


def contorno(z, az):
    """Radio de la copa en la altura z y la dirección az (hasta las puntas de las agujas)."""
    if z > ALTO:
        return 0.0
    r = radio(z) * (0.8 + 0.2 * falda(z) ** 1.4)
    return r * (1 + 0.05 * math.sin(5 * az + 3 * z) + 0.035 * math.sin(9 * az - 7 * z + 1.3))


def ladera(z, az):
    """Normal de la copa (hacia afuera) y la dirección que baja por ella."""
    h = 0.01
    dr = (contorno(z + h, az) - contorno(z - h, az)) / (2 * h)
    out = Vector((math.cos(az), math.sin(az), 0))
    n = (out - ARRIBA * dr).normalized()
    baja = (out * dr - ARRIBA).normalized()
    baja = (baja - n * baja.dot(n)).normalized()
    return n, baja


# Ramitas: repartidas parejo sobre la copa (filas a lo alto, cada una con tantas como quepan a la vuelta),
# nacen un poco adentro y salen hacia afuera y hacia abajo, con la punta levantada.
RAMITAS = []   # (puntos, qué tan honda está: 0 afuera, 1 adentro)
TALLOS = []


def ramitas(hondo, paso, largo, z0=0.02):
    z = z0
    fila = 0
    while z < ALTO - 0.03:
        r = max(0.02, contorno(z, 0.0))
        n = max(3, round(TAU * r / paso))
        fase = rnd(0, TAU)
        for k in range(n):
            az = fase + TAU * (k + rnd(-0.3, 0.3)) / n
            zz = z + rnd(-0.3, 0.3) * paso * 0.8
            nrm, baja = ladera(zz, az)
            c = contorno(zz, az)
            o = Vector((math.cos(az) * c, math.sin(az) * c, zz)) - nrm * hondo * rnd(0.85, 1.15)
            o.z = max(0.012, o.z)
            f = falda(zz)
            beta = math.radians(rnd(28, 48) + 30 * f ** 2)     # al borde de cada falda cuelgan más
            lado = baja.cross(nrm)
            d = (nrm * math.cos(beta) + baja * math.sin(beta) + lado * rnd(-0.35, 0.35)).normalized()
            esc = min(1.0, 0.5 + 0.5 * r / 0.2)
            P = curva(o, d, largo * rnd(0.85, 1.15) * esc, sube=0.28, cae=0.06)
            for p in P:
                p.z = max(0.006, p.z)
            RAMITAS.append((P, hondo))
        z += paso * 0.82 * (0.6 + 0.4 * min(1.0, r / 0.2))
        fila += 1


ramitas(0.105, 0.075, 0.11)       # capa de adentro (más oscura)
ramitas(0.06, 0.047, 0.115)       # capa de afuera
# la guía de la punta, derechita, y su coronita
RAMITAS.append((curva(Vector((0, 0, ALTO - 0.2)), ARRIBA, 0.21, n=16), 0.0))
for i in range(6):
    az = TAU * i / 6 + 0.3
    d = Vector((math.cos(az) * 0.55, math.sin(az) * 0.55, 0.8)).normalized()
    RAMITAS.append((curva(Vector((0, 0, ALTO - 0.12 + rnd(-0.02, 0.02))), d, 0.075, sube=0.2), 0.0))
# ramas grandes por dentro (se asoman entre las ramitas): del tronco al borde de cada falda
for i in range(PISOS):
    zb = ALTO * 0.96 * (1 - (i + 1) / PISOS) + 0.03
    for k in range(5 + i // 2):
        az = rnd(0, TAU)
        c = contorno(zb + 0.02, az) * 0.86
        TALLOS.append(curva(Vector((0, 0, zb + 0.07)), Vector((math.cos(az), math.sin(az), -0.25)).normalized(), c, cae=0.12))

# ---------- Materiales de los dulces ----------
def coords(n):
    return n.sep(n.atributo('tejido', 'Vector'))


def m_menta(n):
    """Menta de remolino: cuñas rojas que giran, con el centro blanco."""
    x, y, _ = coords(n)
    r = n.vec('LENGTH', n.comb(x, y, 0))
    th = n.mate('ARCTAN2', y, x)
    s = n.mate('FRACT', n.mate('ADD', n.mate('MULTIPLY', th, 8 / TAU), n.mate('MULTIPLY', r, 0.55)))
    rojo = n.mate('MINIMUM', n.mapa(s, 0.02, 0.06), n.mapa(s, 0.47, 0.43))
    rojo = n.mate('MULTIPLY', rojo, n.mapa(r, 0.1, 0.17))
    azucar = n.ruido(n.escala(n.pos, 1.0), 900, 2)
    col = n.mezcla(rojo, '#fbf6ef', '#d0172b')
    col = n.mezcla(n.mapa(azucar, 0.55, 0.75, 0, 0.08), col, '#ffffff')
    return dict(color=col, rug=0.2, altura=n.mate('MULTIPLY', azucar, 0.25), fuerza=0.0008, sss=0.05, sssradio=(1, 0.3, 0.3), sssescala=0.01)


def m_chupete(n):
    """Chupete en espiral: rojo, blanco y rosado."""
    x, y, _ = coords(n)
    r = n.vec('LENGTH', n.comb(x, y, 0))
    th = n.mate('ARCTAN2', y, x)
    s = n.mate('FRACT', n.mate('SUBTRACT', n.mate('MULTIPLY', th, 3 / TAU), n.mate('MULTIPLY', r, 2.3)))
    col = n.rampa(s, [(0.0, '#d9203a'), (0.3, '#d9203a'), (0.34, '#fff8f2'), (0.63, '#fff8f2'), (0.67, '#f38fb2'),
                      (0.96, '#f38fb2'), (1.0, '#d9203a')])
    col = n.mezcla(n.mapa(r, 0.07, 0.0), col, '#fff8f2')
    return dict(color=col, rug=0.16, sss=0.05, sssradio=(1, 0.35, 0.4), sssescala=0.01)


def m_baston(n):
    """Bastón de caramelo: una franja roja ancha y una delgadita, en espiral."""
    s, a, _ = coords(n)
    f = n.mate('FRACT', n.mate('ADD', n.mate('MULTIPLY', s, 34), a))
    ancha = n.mate('MINIMUM', n.mapa(f, 0.02, 0.05), n.mapa(f, 0.36, 0.33))
    fina = n.mate('MINIMUM', n.mapa(f, 0.52, 0.55), n.mapa(f, 0.62, 0.59))
    col = n.mezcla(n.mate('MAXIMUM', ancha, fina), '#fbf6ef', '#cf1b2c')
    return dict(color=col, rug=0.18)


def m_bola(color, rug):
    def fn(n):
        brillo = n.ruido(n.pos, 260, 3)
        return dict(color=n.hsv(color, v=n.mapa(brillo, 0.3, 0.7, 0.94, 1.04)), rug=rug)
    return fn


def m_oro(n):
    return dict(color=n.hsv('#d8b25e', v=n.mapa(n.ruido(n.pos, 300, 3), 0.3, 0.7, 0.85, 1.1)), rug=0.3, metal=1.0)


def m_palito(n):
    fibra = n.ruido(n.escala(n.pos, (1, 1, 0.2)), 500, 3)
    return dict(color=n.mezcla(n.mapa(fibra, 0.4, 0.7, 0, 0.25), '#f6f1e6', '#d8cdb8'), rug=0.75)


MENTA = material('menta', m_menta, 0.0)
CHUPETE = material('chupete', m_chupete, 0.0)
BASTON = material('baston', m_baston, 0.0)
ROJA = material('bola-roja', m_bola('#c4142c', 0.12), 0.0)
BLANCA = material('bola-blanca', m_bola('#f2eee8', 0.28), 0.0)
ORO = material('oro', m_oro, 0.0)
PALITO = material('palito', m_palito, 0.0)


# ---------- Piezas de los dulces ----------
def disco(R, h, seg=36, an=6):
    """Pastilla redonda de canto redondeado (eje Z); coords = posición local / R."""
    rr = R - h / 2
    perfil = [(0.0, -h / 2), (rr * 0.5, -h / 2)]
    for i in range(an + 1):
        a = -math.pi / 2 + math.pi * i / an
        perfil.append((rr + h / 2 * math.cos(a), h / 2 * math.sin(a)))
    perfil += [(rr * 0.5, h / 2), (0.0, h / 2)]
    v, f = torno(perfil, seg)
    return v, f, [(p.x / R, p.y / R, p.z / R) for p in v]


def tubo_c(P, r, lados=10):
    """Tubo con coordenadas (largo recorrido, vuelta 0–1) para las franjas del bastón."""
    v, f = tubo(P, r, lados)
    s, acum = [0.0], 0.0
    for a, b in zip(P, P[1:]):
        acum += (Vector(b) - Vector(a)).length
        s.append(acum)
    c = [(s[i], k / lados, 0.0) for i in range(len(P)) for k in range(lados)]
    return v, f, c


def base_en(p, afuera):
    """Matriz con Z hacia «afuera» (la cara del adorno) y X horizontal."""
    z_ = afuera.normalized()
    x_ = ARRIBA.cross(z_)
    x_ = x_.normalized() if x_.length > 1e-6 else Vector((1, 0, 0))
    y_ = z_.cross(x_)
    M = Matrix((x_, y_, z_)).transposed().to_4x4()
    M.translation = p
    return M


dulces = MallaT('dulces')
ESTORBOS = []   # (centro, hacia afuera, radio de lado, cuánto se mete hacia adentro): ahí no van agujas


def estorbo(c, afuera, r, atras):
    ESTORBOS.append((c.copy(), afuera.normalized(), r, atras))


def afuera_en(az, inclina=0.3):
    return Vector((math.cos(az), math.sin(az), inclina)).normalized()


def punto_copa(z, az, hundir):
    rr = max(0.02, contorno(z, az) - hundir)
    return Vector((math.cos(az) * rr, math.sin(az) * rr, z))


def chupete(z, az):
    R, h = 0.056 * rnd(0.9, 1.08), 0.017
    out = afuera_en(az + rnd(-0.15, 0.15), rnd(0.15, 0.45))
    c = punto_copa(z, az, 0.006)
    M = base_en(c, out) @ R_('Z', rnd(0, TAU))
    v, f, cc = disco(R, h)
    dulces.poner((v, f, cc), CHUPETE, M)
    # el palito sale por debajo y se mete entre las ramas
    pie = c - Vector((0, 0, R * 0.92)) - out * 0.004
    fin = pie + (Vector((0, 0, -1)) * 0.7 - out * 0.7).normalized() * 0.085
    dulces.poner(tubo([pie + Vector((0, 0, R * 0.5)), pie, fin], 0.0042, 8), PALITO)
    estorbo(c, out, R + 0.006, h + 0.012)


def menta(z, az, R=None, out=None, c=None):
    R = R or 0.034 * rnd(0.9, 1.1)
    h = R * 0.42
    out = out or afuera_en(az + rnd(-0.2, 0.2), rnd(0.1, 0.5))
    c = c or punto_copa(z, az, 0.004)
    M = base_en(c, out) @ R_('Z', rnd(0, TAU))
    v, f, cc = disco(R, h)
    dulces.poner((v, f, cc), MENTA, M)
    estorbo(c, out, R + 0.005, h + 0.012)


R_ = R  # (R también es el radio de los discos)


def bola(z, az, mat, r):
    out = afuera_en(az, 0.2)
    c = punto_copa(z, az, r * 0.55)
    dulces.poner(esfera(r, seg=20, an=11), mat, T(*c))
    # tapita dorada y argolla
    arriba = c + Vector((0, 0, r * 0.93))
    dulces.poner(cilindro(r * 0.26, r * 0.2, 12, bisel=0.001), ORO, T(*(arriba - Vector((0, 0, r * 0.04)))))
    dulces.poner(anillo(r * 0.16, r * 0.04, 10, 4), ORO, T(*(arriba + Vector((0, 0, r * 0.3)))) @ R_('Z', az) @ R_('X', math.pi / 2))
    estorbo(c, out, r + 0.005, r * 0.9)


def baston(z, az):
    """Bastón colgado de una rama: el gancho arriba y el palo hacia abajo."""
    out = afuera_en(az, 0.0)
    c = punto_copa(z, az, 0.0)
    lado = Vector((-math.sin(az), math.cos(az), 0))
    r_g, L = 0.017, 0.1
    gira = rnd(-0.35, 0.35)
    lado = (lado * math.cos(gira) + out * math.sin(gira)).normalized()
    P = []
    for i in range(13):  # gancho: media vuelta
        a = math.pi * i / 12
        P.append(c + lado * (-r_g * math.cos(a)) + Vector((0, 0, r_g * math.sin(a))))
    P = P[::-1]
    for i in range(1, 9):  # el palo baja siguiendo la ladera de la copa
        P.append(P[-1] + Vector((0, 0, -L / 8)) + out * (L / 8 * 0.42))
    dulces.poner(tubo_c(P[::-1], 0.0062), BASTON)
    for p in P[::3]:
        estorbo(p, out, 0.012, 0.012)


# ---------- Dónde va cada dulce: repartidos sin chocar ----------
puestos = []


def lugar(r, z0=0.14, z1=ALTO - 0.2, intentos=400):
    for _ in range(intentos):
        z_ = rnd(z0, z1)
        az = rnd(0, TAU)
        p = punto_copa(z_, az, 0)
        if all((p - q).length > r + rq + 0.018 for q, rq in puestos):
            puestos.append((p, r))
            return z_, az
    return None


for _ in range(12):
    s = lugar(0.06)
    if s:
        chupete(*s)
for _ in range(8):
    s = lugar(0.04, 0.25, ALTO - 0.25)
    if s:
        baston(*s)
for _ in range(18):
    s = lugar(0.037)
    if s:
        menta(*s)
for _ in range(30):
    s = lugar(0.03, 0.1, ALTO - 0.12)
    if s:
        bola(s[0], s[1], ROJA, 0.03 * rnd(0.85, 1.1))
for _ in range(18):
    s = lugar(0.026, 0.1, ALTO - 0.12)
    if s:
        bola(s[0], s[1], BLANCA, 0.026 * rnd(0.85, 1.1))

# La menta grande de la punta, de frente, con su piecito dorado
R_PUNTA = 0.074
C_PUNTA = Vector((0, -0.012, ALTO + R_PUNTA - 0.022))
menta(0, 0, R_PUNTA, Vector((0, -1, 0)), C_PUNTA)
dulces.poner(cilindro(0.016, 0.03, 20, r2=0.011, bisel=0.002), ORO, T(0, -0.004, ALTO - 0.04))
print('PUNTA', gltf(C_PUNTA - Vector((0, R_PUNTA * 0.42 / 2 + 0.006, 0))), flush=True)  # delante del centro de la menta (para su brillo)

kd = KDTree(len(ESTORBOS))
for i, e in enumerate(ESTORBOS):
    kd.insert(e[0], i)
kd.balance()
ALCANCE = 0.1


def tapa_adorno(p):
    for _, i, _ in kd.find_range(p, ALCANCE):
        c, out, r, atras = ESTORBOS[i]
        v = p - c
        a = v.dot(out)
        if a > -atras and (v - out * a).length < r:
            return True
    return False


# ---------- Agujas ----------
hojas = Malla('arbolito', hoja=True)
NORMALES = []
n_agujas = 0


def poner(v, f, cols, nrms):
    hojas.poner((v, f), HOJA, tinte=cols)
    NORMALES.extend(nrms)


def agujas(P, hondo, k=4, paso=0.0088, largo=0.04, abre=50):
    global n_agujas
    S = [0.0]
    for a, b in zip(P, P[1:]):
        S.append(S[-1] + (b - a).length)
    L = S[-1]
    if L < 0.01:
        return
    brote = rnd() < 0.4
    tono = rnd(0.86, 1.12)
    v, f, cols, nrms = [], [], [], []
    m = max(2, int(L / paso))
    seg = 0
    for j in range(m):
        s = (j + 0.5) * L / m
        while seg < len(S) - 2 and S[seg + 1] < s:
            seg += 1
        t = (s - S[seg]) / max(1e-9, S[seg + 1] - S[seg])
        A = P[seg].lerp(P[seg + 1], t)
        d = (P[seg + 1] - P[seg]).normalized()
        u = s / L
        az = math.atan2(A.y, A.x)
        prof = min(1.0, Vector((A.x, A.y)).length / max(0.03, contorno(A.z, az))) * (1 - max(0.0, hondo - 0.07) * 3)
        c_base = HONDO.lerp(VERDE, prof ** 1.2) * tono
        c_punta = VERDE.lerp(CLARO, prof ** 1.4) * tono
        if brote and prof > 0.8 and u > 0.72:
            c_punta = c_punta.lerp(BROTE, (u - 0.72) / 0.28 * 0.75)
        lg = largo * (1 - 0.5 * u ** 2.4) * rnd(0.9, 1.1)
        e1, e2 = marco(d)
        fase = j * DORADO
        collar = [A + (e1 * math.cos(fase + TAU * q / k) + e2 * math.sin(fase + TAU * q / k)) * 0.0034 for q in range(k)]
        idx = [None] * k
        for q in range(k):
            a = fase + TAU * (q + 0.5) / k + rnd(-0.18, 0.18)
            rdir = e1 * math.cos(a) + e2 * math.sin(a)
            ang = math.radians(abre + rnd(-9, 9))
            nd = (d * math.cos(ang) + rdir * math.sin(ang) - ARRIBA * 0.08).normalized()
            b0, b1 = collar[q], collar[(q + 1) % k]
            punta = (b0 + b1) * 0.5 + nd * lg
            if tapa_adorno(punta) or tapa_adorno((b0 + b1) * 0.5 + nd * (lg * 0.5)):
                continue
            for qq in (q, (q + 1) % k):
                if idx[qq] is None:
                    idx[qq] = len(v)
                    v.append(collar[qq])
                    cols.append(tuple(c_base))
                    nrms.append(normal_copa(collar[qq]))
            it = len(v)
            v.append(punta)
            cols.append(tuple(c_punta))
            nc = (normal_copa(punta) + nd * 0.3).normalized()
            nrms.append(nc)
            cara = [idx[q], idx[(q + 1) % k], it]
            if (b1 - b0).cross(punta - b0).dot(nc) < 0:
                cara = cara[::-1]
            f.append(cara)
            n_agujas += 1
    if f:
        poner(v, f, cols, nrms)


HOJA = material_vertices('agujas', 0.85)
for P, hondo in RAMITAS:
    agujas(P, hondo)

# tronco y tallos de las ramas grandes
tr = [Vector((0, 0, z_)) for z_ in (0.0, 0.2, 0.5, 0.8, ALTO - 0.12)]
v, f = tubo(tr, [0.03, 0.026, 0.018, 0.011, 0.005], 10)
poner(v, f, [tuple(CAFE * 0.8)] * len(v), [normal_copa(p) for p in v])
for E in TALLOS:
    rs = [0.0062 * (1 - 0.65 * i / (len(E) - 1)) for i in range(len(E))]
    v, f = tubo(E, rs, 4, tapas=False)
    poner(v, f, [tuple(CAFE * 0.65)] * len(v), [normal_copa(p) for p in v])
# relleno oscuro por dentro (para que entre las ramas no se vea el otro lado)
filas = []
for i in range(14):
    z_ = 0.05 + (ALTO - 0.26) * i / 13
    filas.append([(contorno(z_, TAU * k / 28) * 0.6, z_, TAU * k / 28) for k in range(28)])
v = [Vector((math.cos(a) * r, math.sin(a) * r, z_)) for fila in filas for (r, z_, a) in fila]
f = [[i * 28 + k, i * 28 + (k + 1) % 28, (i + 1) * 28 + (k + 1) % 28, (i + 1) * 28 + k] for i in range(13) for k in range(28)]
poner(v, f, [tuple(HONDO * 0.85)] * len(v), [normal_copa(p) for p in v])

ob = hojas.objeto(None)
me = ob.data
me.normals_split_custom_set_from_vertices([tuple(x) for x in NORMALES])
if '_viento' in me.attributes:
    me.attributes.remove(me.attributes['_viento'])
ob_dulces = dulces.objeto(40)
print('agujas', n_agujas, 'vertices', len(me.vertices), 'adornos', len(ESTORBOS), flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.12), (0.7, 0.3), (2.8, 0.25)]
if VISTA:
    vistas('arbolito', 1.3, TOMAS, lado=720, muestras=48, centro=(0, 0, 0.62), radio=3.1)
    vistas('arbolito-cerca', 1.3, [(0.3, 0.15)], lado=720, muestras=48, centro=(0, -0.2, 0.7), radio=1.1)
else:
    desplegar([ob_dulces], 0.0015)
    guardar_blend('arbolito-menta')
    fin = hornear('arbolito-menta', [ob_dulces], 2048, luz=False, ao_dist=0.05, sombra=0.45)
    poner_final([ob_dulces], fin)
    color_vertices([ob], material_vertices('arbolito-agujas', 0.85, True, 'Color'))
    exportar('arbolito-menta')
    vistas('arbolito-final', 1.3, TOMAS, lado=720, muestras=48, centro=(0, 0, 0.62), radio=3.1)
    vistas('arbolito-final-cerca', 1.3, [(0.3, 0.15)], lado=720, muestras=48, centro=(0, -0.2, 0.7), radio=1.1)
