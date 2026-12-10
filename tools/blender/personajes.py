# Partes y materiales para los personajes (la novia y el novio).
from comun import *
from comun import _imagen, _pixeles, _salida, _solo, _guardar
from mathutils.bvhtree import BVHTree


def C(h):
    return hexa(h)[:3]


def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def tabla(pares, x):
    """Interpola suave en una tabla [(x, valor)…] (ordenada por x)."""
    if x <= pares[0][0]:
        return pares[0][1]
    if x >= pares[-1][0]:
        return pares[-1][1]
    for i in range(len(pares) - 1):
        if pares[i][0] <= x <= pares[i + 1][0]:
            p0 = pares[max(0, i - 1)][1]
            p1, p2 = pares[i][1], pares[i + 1][1]
            p3 = pares[min(len(pares) - 1, i + 2)][1]
            t = (x - pares[i][0]) / max(1e-9, pares[i + 1][0] - pares[i][0])
            return 0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)


# ---------- Formas ----------
def apilada(filas, seg=64, exp=2.2, n_filas=None, cy=None):
    """Cuerpo hecho de óvalos apilados: filas = [(z, medio ancho, medio fondo)…]; exp > 2 lo hace más cuadrado."""
    if n_filas:
        c = catmull([Vector(f) for f in filas], max(1, round(n_filas / (len(filas) - 1))))
        filas = [(p.x, max(1e-4, p.y), max(1e-4, p.z)) for p in c]
    v, f = [], []
    e = 2 / exp
    for (z, w, d) in filas:
        y0 = cy(z) if cy else 0.0
        for i in range(seg):
            a = TAU * i / seg
            c_, s_ = math.cos(a), math.sin(a)
            v.append(Vector((math.copysign(abs(c_) ** e, c_) * w, y0 + math.copysign(abs(s_) ** e, s_) * d, z)))
    n = len(filas)
    for j in range(n - 1):
        for i in range(seg):
            f.append([j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i])
    f.append([i for i in range(seg)][::-1])
    f.append([(n - 1) * seg + i for i in range(seg)])
    return v, f


def extremidad(puntos, radios, mano=0.0, lados=24, pasos=8, aplasta=1.0):
    """Brazo o pierna: tubo suave que puede terminar en una mano redonda."""
    P = catmull(puntos, pasos)
    n0 = len(radios) - 1
    R_ = [tabla([(i / n0, r) for i, r in enumerate(radios)], k / (len(P) - 1)) for k in range(len(P))]
    if mano > 0:
        # la mano es una bola que nace de la muñeca
        d = (P[-1] - P[-2]).normalized()
        rm = R_[-1]
        ini = math.asin(min(0.99, rm / mano))
        c = P[-1] + d * (mano * math.cos(ini))
        Q, RQ = [], []
        for k in range(1, 15):
            a = ini + (math.pi - ini) * k / 14
            Q.append(c - d * (mano * math.cos(a)))
            RQ.append(max(0.0004, mano * math.sin(a)))
        # cuello suave entre la muñeca y la bola
        for k in range(1, 4):
            R_[-k] += (mano * 0.06) / k
        P += Q
        R_ += RQ
        centro = c
    else:
        centro = P[-1]
    return tubo(P, R_, lados), centro


def mechon(puntos, anchos, gruesos, hacia, lados=16, pasos=7, estrias=5, amp=0.05, giro=0.0):
    """Mechón de pelo: tubo aplastado cuya cara mira hacia afuera. `hacia(p)` da la dirección de afuera en cada punto."""
    P = catmull(puntos, pasos)
    n = len(P)
    W = [tabla([(i / (len(anchos) - 1), a) for i, a in enumerate(anchos)], k / (n - 1)) for k in range(n)]
    G = [tabla([(i / (len(gruesos) - 1), a) for i, a in enumerate(gruesos)], k / (n - 1)) for k in range(n)]
    v, f = [], []
    for i in range(n):
        t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        nn = hacia(P[i])
        nn = (nn - t * nn.dot(t)).normalized()
        u = nn.cross(t)
        for k in range(lados):
            a = TAU * k / lados
            r = 1 + amp * math.cos(estrias * a + giro + i * 0.04)
            v.append(P[i] + u * (math.cos(a) * max(0.0006, W[i]) * r) + nn * (math.sin(a) * max(0.0005, G[i]) * r))
    for i in range(n - 1):
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, (i + 1) * lados + k2, (i + 1) * lados + k])
    f.append([k for k in range(lados)][::-1])
    f.append([(n - 1) * lados + k for k in range(lados)])
    return v, f


class Cara:
    """Superficie sobre la que se pegan cosas (los rasgos en la cara, las solapas en el saco), mirando desde el frente."""

    def __init__(self, parte, lado=-1):
        self.arbol = BVHTree.FromPolygons([tuple(p) for p in parte[0]], parte[1])
        self.lado = lado

    def en(self, x, z, off=0.0):
        p, n, _, _ = self.arbol.ray_cast(Vector((x, 3 * self.lado, z)), Vector((0, -self.lado, 0)))
        if p is None:
            p, n, _, _ = self.arbol.find_nearest(Vector((x, 0.12 * self.lado, z)))
        if n.y * self.lado < 0:
            n = -n
        return p + n * off, n

    def calca(self, contorno, off=0.002, borde=0.0, anillos=9, fn=None, centro=None):
        """Parche que sigue la superficie. borde > 0 le da canto (para que se vea grueso)."""
        area = sum(contorno[i][0] * contorno[(i + 1) % len(contorno)][1] - contorno[(i + 1) % len(contorno)][0] * contorno[i][1] for i in range(len(contorno)))
        if area < 0:
            contorno = contorno[::-1]
        n = len(contorno)
        cx = sum(p[0] for p in contorno) / n if centro is None else centro[0]
        cz = sum(p[1] for p in contorno) / n if centro is None else centro[1]
        o = (lambda x, z: off) if fn is None else fn
        v, f = [self.en(cx, cz, o(cx, cz))[0]], []
        for r in range(1, anillos + 1):
            t = r / anillos
            for (x, z) in contorno:
                a, b = cx + (x - cx) * t, cz + (z - cz) * t
                v.append(self.en(a, b, o(a, b))[0])
        if borde > 0:
            for (x, z) in contorno:
                v.append(self.en(x, z, o(x, z) - borde)[0])
        for i in range(n):
            f.append([0, 1 + i, 1 + (i + 1) % n])
        for r in range(anillos - 1 + (1 if borde > 0 else 0)):
            for i in range(n):
                a, b = 1 + r * n, 1 + (r + 1) * n
                f.append([a + i, b + i, b + (i + 1) % n, a + (i + 1) % n])
        return v, f

    def linea(self, puntos, radio, off=0.0, pasos=8, lados=8, punta=0.25):
        """Trazo redondeado sobre la superficie (pestañas, boca, costuras). Se afina en las puntas."""
        P2 = catmull([Vector((x, 0, z)) for x, z in puntos], pasos)
        P = [self.en(p.x, p.z, off)[0] for p in P2]
        n = len(P)
        R_ = []
        for i in range(n):
            t = i / (n - 1)
            k = min(1, t / 0.22, (1 - t) / 0.22)
            R_.append(radio * (punta + (1 - punta) * math.sin(k * math.pi / 2)))
        return tubo(P, R_, lados)


def ovalo(cx, cz, rx, rz, n=40, exp=2.0, inclina=0.0):
    e = 2 / exp
    out = []
    for i in range(n):
        a = TAU * i / n
        x, z = math.copysign(abs(math.cos(a)) ** e, math.cos(a)) * rx, math.copysign(abs(math.sin(a)) ** e, math.sin(a)) * rz
        out.append((cx + x * math.cos(inclina) - z * math.sin(inclina), cz + x * math.sin(inclina) + z * math.cos(inclina)))
    return out


def densificar(contorno, paso=0.008):
    """Agrega puntos en los lados largos de un contorno (para que el parche siga bien la superficie)."""
    out = []
    n = len(contorno)
    for i in range(n):
        a, b = Vector(contorno[i]), Vector(contorno[(i + 1) % n])
        k = max(1, round((b - a).length / paso))
        out += [tuple(a.lerp(b, j / k)) for j in range(k)]
    return out


# ---------- El anillo (el mismo para los dos) ----------
def anillo_boda(m, oro, gema, mano, radio, eje, diamante):
    """Aro de oro con diamante y su corona de piedritas, puesto alrededor de una mano redonda.
    eje: hacia dónde mira el aro (más o menos como el brazo) · diamante: hacia dónde queda la piedra."""
    nr = Vector(eje).normalized()
    cen = mano - nr * 0.006
    rr = math.sqrt(radio ** 2 - 0.006 ** 2) + 0.0022
    MA = Matrix.Translation(cen) @ nr.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(mover(anillo(rr, 0.0058, 72, 14), MA @ S(1, 1, 1.25)), oro, tinte=C('#f2bb3c'), var=0.5)
    arr = Vector(diamante)
    arr = (arr - nr * arr.dot(nr)).normalized()
    MG = Matrix.Translation(cen + arr * (rr + 0.003)) @ arr.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(torno([(0, -0.004), (0.011, -0.004), (0.013, 0.001), (0.016, 0.006), (0.0145, 0.0075), (0, 0.004)], 24), oro, MG, tinte=C('#f2bb3c'), var=0.5)
    m.poner(torno([(0, -0.001), (0.0145, 0.009), (0.0142, 0.0115), (0.0085, 0.0175), (0, 0.0178)], 8), gema, MG, tinte=C('#f3fbff'), suave=False, var=0.5)
    for k in range(8):
        a = TAU * (k + 0.5) / 8
        m.poner(esfera(0.0044, seg=8, an=6), gema, MG @ R('Z', a) @ T(0.0185, 0, 0.0045), tinte=C('#f7fcff'), suave=False, var=0.5)
        if k % 2 == 0:
            m.poner(tubo([(0.0135, 0, 0.002), (0.0162, 0, 0.0095), (0.0135, 0, 0.0135)], [0.0022, 0.002, 0.0018], 6), oro, MG @ R('Z', a + TAU / 16), tinte=C('#f2bb3c'), var=0.5)


# ---------- Flores (color en los vértices) ----------
def flor(m, mat, o, d, r, petalo, centro, borde=None, n=5, abre=0.2, giro=None, corazon=0.2):
    """Flor de cinco pétalos redondos, abierta hacia d."""
    o, d = Vector(o), Vector(d).normalized()
    u = d.cross(Vector((0.31, 0.2, 1))).normalized()
    w = d.cross(u)
    g0 = rnd(0, TAU) if giro is None else giro
    borde = borde or petalo
    for k in range(n):
        a = g0 + TAU * k / n
        rad = u * math.cos(a) + w * math.sin(a)
        lat = d.cross(rad)
        NJ, NI = 8, 4
        vs, cs = [], []
        for j in range(NJ + 1):
            t = j / NJ
            # pétalo redondo: angosto en la base y ancho cerca de la punta
            an = r * (0.1 + 0.29 * suave(t / 0.55)) * math.sqrt(max(0.0, 1 - max(0.0, (t - 0.55) / 0.46) ** 2))
            alto = r * (abre * t ** 1.4 - 0.16 * t ** 4) + r * 0.03 * (k % 2)
            for i in range(NI + 1):
                s = i / NI * 2 - 1
                vs.append(o + rad * (r * (0.1 + 0.9 * t - 0.07 * s * s * t)) + lat * (an * s) + d * (alto + 0.05 * r * s * s * t))
                c = mezclar(centro, petalo, suave(t / 0.42))
                cs.append(mezclar(c, borde, suave((t - 0.62) / 0.38) * 0.7))
        fs = []
        for j in range(NJ):
            for i in range(NI):
                q = j * (NI + 1) + i
                fs.append([q, q + 1, q + NI + 2, q + NI + 1])
        m.poner((vs, fs), mat, tinte=cs)
    M = Matrix.Translation(o + d * r * 0.1) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.poner(esfera(r * corazon, 1, 1, 0.75, 10, 6), mat, M, tinte=mezclar(centro, C('#d98a18'), 0.35))
    for k in range(6):
        a = TAU * k / 6
        m.poner(esfera(r * corazon * 0.3, seg=5, an=3), mat, M @ T(math.cos(a) * r * corazon * 0.62, math.sin(a) * r * corazon * 0.62, r * corazon * 0.62), tinte=mezclar(centro, (1, 1, 1), 0.25))


def hoja(m, mat, o, d, arriba, L, ancho=0.42, oscuro=None, claro=None):
    """Hoja verde con nervio."""
    oscuro, claro = oscuro or C('#1f6a35'), claro or C('#5aa653')
    o, d = Vector(o), Vector(d).normalized()
    arriba = Vector(arriba)
    nn = (arriba - d * arriba.dot(d)).normalized()
    lat = d.cross(nn)
    vs, cs = [], []
    N_ = 7
    for j in range(N_ + 1):
        t = j / N_
        an = L * ancho * 0.5 * math.sin(math.pi * (0.04 + 0.96 * t) ** 0.85) if j < N_ else 0.0004
        for i, s in enumerate((-1, -0.5, 0, 0.5, 1)):
            vs.append(o + d * (L * t) + lat * (an * s) + nn * (abs(s) * an * 0.4 - L * 0.22 * t * t))
            cs.append(mezclar(oscuro, claro, 0.25 + 0.5 * abs(s) + 0.2 * t))
    fs = []
    for j in range(N_):
        for i in range(4):
            q = j * 5 + i
            fs.append([q, q + 1, q + 6, q + 5])
    m.poner((vs, fs), mat, tinte=cs)


# ---------- Materiales ----------
def piel(base, sombra, manchas=()):
    """Piel de muñeco de vinilo. manchas = [(centro 3D, radio x, radio z, color, fuerza, suavidad)…] (rubor, párpados)."""
    def fn(n):
        p = n.pos
        f = n.ruido(p, 9, 3)
        c = n.mezcla(n.mapa(f, 0.35, 0.65, 0, 0.3), base, n.hsv(base_(n, base), s=1.05, v=0.97))
        c = n.mezcla(n.mapa(n.ao(0.12, 12), 0.85, 0.25, 0, 0.6), c, sombra)
        x, y, z = n.sep(n.normal)
        c = n.mezcla(n.mapa(z, -0.25, -0.95, 0, 0.45), c, sombra)  # lo que mira hacia abajo, más rosado
        for (q, rx, rz, color, fuerza, blando) in manchas:
            d = n.vec('LENGTH', n.escala(n.vec('SUBTRACT', p, tuple(q)), (1 / rx, 0.25 / rx, 1 / rz)))
            c = n.mezcla(n.mapa(d, 1 + blando, 1 - blando, 0, fuerza, True), c, color)
        return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.46, 0.56), altura=n.ruido(p, 220, 2), fuerza=0.0006)
    return fn


def base_(n, color):
    r = n.nodo('ShaderNodeRGB')
    r.outputs[0].default_value = hexa(color) if isinstance(color, str) else (*color[:3], 1)
    return r.outputs[0]


def liso(rug=0.3, metal=0.0, var=0.12, grano=60, hueco=0.35):
    """Material liso con el color en el tinte."""
    def fn(n):
        f = n.ruido(n.pos, grano, 3)
        c = n.mezcla(n.mapa(f, 0.3, 0.7, 0, var), n.tinte, n.hsv(n.tinte, v=0.82))
        c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.3, 0, hueco), c, n.hsv(n.tinte, s=1.1, v=0.5))
        return dict(color=c, rug=rug, metal=metal, altura=f, fuerza=0.0004)
    return fn


def iris(centros, claro, oscuro, radio):
    """Ojo: anillos del iris alrededor de cada centro."""
    def fn(n):
        p = n.pos
        d = None
        for q in centros:
            e = n.vec('LENGTH', n.escala(n.vec('SUBTRACT', p, tuple(q)), (1.22, 0.2, 1.0)))
            d = e if d is None else n.mate('MINIMUM', d, e)
        c = n.rampa(n.mate('DIVIDE', d, radio), [(0.0, claro), (0.2, oscuro), (0.3, oscuro), (0.42, '#5a4030'), (0.8, '#6a4d3a'), (1.0, '#3c281d')])
        return dict(color=c, rug=0.1)
    return fn


def tela(hilo=520, relieve=0.0012, rug=(0.78, 0.9), brillo=1.06, pliegue=0.0):
    """Tela tejida (el color va en el tinte): trama fina y bordes un poco más claros."""
    def fn(n):
        p = n.pos
        x, y, z = n.sep(p)
        t1 = n.mate('SINE', n.mate('MULTIPLY', n.mate('ADD', n.mate('ADD', x, y), z), hilo))
        t2 = n.mate('SINE', n.mate('MULTIPLY', n.mate('SUBTRACT', n.mate('ADD', x, y), z), hilo))
        trama = n.mate('ADD', n.mate('MULTIPLY', t1, 0.5), n.mate('MULTIPLY', t2, 0.25))
        f = n.ruido(p, 22, 4)
        c = n.mezcla(n.mapa(f, 0.35, 0.65), n.hsv(n.tinte, v=0.9), n.hsv(n.tinte, v=brillo))
        c = n.mezcla(n.mapa(trama, -0.6, 0.6, 0.12, 0), c, n.hsv(n.tinte, v=0.72))
        c = n.mezcla(n.mapa(n.ao(0.05, 10), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.1, v=0.45))
        c = n.mezcla(n.mate('MULTIPLY', n.borde(0.008), 0.35), c, n.hsv(n.tinte, s=0.8, v=1.7))
        alt = n.mate('ADD', n.mate('MULTIPLY', trama, 0.3), n.mate('MULTIPLY', n.ruido(p, 260, 2), 0.5))
        if pliegue:
            alt = n.mate('ADD', alt, n.mate('MULTIPLY', n.ruido(n.escala(p, (1, 1, 0.5)), 17, 3), pliegue))
        return dict(color=c, rug=n.mapa(f, 0.3, 0.7, rug[0], rug[1]), altura=alt, fuerza=relieve)
    return fn


def satin(sombra='#c9d6da', rug=(0.3, 0.42)):
    """Satín blanco de novia: sombras azuladas en los pliegues."""
    def fn(n):
        p = n.pos
        f = n.ruido(n.escala(p, (1, 1, 0.3)), 14, 4)
        c = n.mezcla(n.mapa(f, 0.35, 0.68, 0, 0.35), n.tinte, n.hsv(n.tinte, s=1.3, v=0.96))
        c = n.mezcla(n.mapa(n.ao(0.1, 12), 0.92, 0.35, 0, 0.75), c, sombra)
        return dict(color=c, rug=n.mapa(f, 0.3, 0.7, rug[0], rug[1]), altura=n.mate('ADD', n.mate('MULTIPLY', f, 0.6), n.mate('MULTIPLY', n.ruido(p, 400, 2), 0.3)), fuerza=0.0018)
    return fn


def pelo(oscuro, medio, claro, brillo_z, ancho=0.06, rug=0.42, hebra=(46, 46, 7)):
    """Pelo esculpido: hebras finas y una banda de brillo a la altura brillo_z."""
    def fn(n):
        p = n.pos
        x, y, z = n.sep(p)
        h = n.ruido(n.escala(p, hebra), 7, 5, 0.6, 0.25)
        g = n.ruido(p, 6, 3)
        c = n.mezcla(n.mapa(h, 0.3, 0.7), oscuro, medio)
        c = n.hsv(c, v=n.mapa(n.var, 0, 1, 0.9, 1.1))
        banda = n.mapa(n.mate('ABSOLUTE', n.mate('SUBTRACT', z, n.mate('ADD', brillo_z, n.mate('MULTIPLY', n.mate('SUBTRACT', g, 0.5), 0.05)))), ancho, 0.0, 0, 1, True)
        c = n.mezcla(n.mate('MULTIPLY', banda, n.mapa(h, 0.35, 0.65, 0.12, 0.42)), c, claro)
        c = n.mezcla(n.mapa(n.ao(0.035, 10), 0.85, 0.25, 0, 0.85), c, n.hsv(base_(n, oscuro), v=0.4))
        return dict(color=c, rug=n.mapa(h, 0.3, 0.7, rug - 0.06, rug + 0.1), altura=h, fuerza=0.0028)
    return fn


def vistas_figura(nombre, alto, tomas=None, lado=900, centro=None, radio=2.35):
    vistas(nombre, alto, tomas or [(0.0, 0.03), (0.7, 0.12), (-0.7, 0.12), (math.pi, 0.1)], lado=lado, centro=centro or (0, 0, alto / 2), radio=radio, tono='Standard', fondo='#f2e9ec')


# ---------- Pelaje pintado: color calculado punto por punto sobre la textura ----------
def mapa_posicion(objs, lado):
    """Para cada punto de la textura, dónde queda en el modelo (H, W, 3) y la variación de su parte (H, W). También, dónde hay algo."""
    sc = bpy.context.scene
    mats = []
    for o in objs:
        for m in o.data.materials:
            if m not in mats:
                mats.append(m)
    _solo(objs)
    for m in mats:
        t = m.node_tree
        if 'H_POS' not in t.nodes:
            g = t.nodes.new('ShaderNodeNewGeometry')
            v = t.nodes.new('ShaderNodeVectorMath')
            v.operation = 'MULTIPLY_ADD'
            v.inputs[1].default_value = (0.5, 0.5, 0.5)
            v.inputs[2].default_value = (0.5, 0.5, 0.5)
            t.links.new(g.outputs['Position'], v.inputs[0])
            e = t.nodes.new('ShaderNodeEmission')
            e.name = 'H_POS'
            t.links.new(v.outputs[0], e.inputs['Color'])
            a = t.nodes.new('ShaderNodeAttribute')
            a.attribute_name = 'var'
            f = t.nodes.new('ShaderNodeEmission')
            f.name = 'H_VAR'
            c = t.nodes.new('ShaderNodeCombineColor')
            t.links.new(a.outputs['Fac'], c.inputs[0])
            c.inputs[1].default_value = 1.0
            t.links.new(c.outputs[0], f.inputs['Color'])
    bk = sc.render.bake
    bk.use_clear, bk.margin, bk.use_selected_to_active, bk.target = True, 0, False, 'IMAGE_TEXTURES'
    sc.cycles.use_denoising = False
    out = []
    for cual, muestras in (('H_POS', 4), ('H_VAR', 1)):
        _salida(mats, cual)
        im = _imagen(cual, lado, False, True)
        for m in mats:
            t = m.node_tree
            nd = t.nodes.get('DESTINO') or t.nodes.new('ShaderNodeTexImage')
            nd.name = 'DESTINO'
            nd.image = im
            t.nodes.active = nd
            for x in t.nodes:
                x.select = x == nd
        sc.cycles.samples = muestras
        bpy.ops.object.bake(type='EMIT')
        out.append(_pixeles(im))
    _salida(mats, 'BSDF')
    return out[0][..., :3] * 2 - 1, out[1][..., 0], out[1][..., 1] > 0.5


def ruido3(P, escala, semilla=0):
    """Ruido suave (0 a 1) para una lista de puntos (N, 3)."""
    q = P * escala + semilla * 17.31
    i = np.floor(q).astype(np.int64)
    f = q - i
    f = f * f * (3 - 2 * f)
    r = np.zeros(len(P))
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = ((i[:, 0] + dx) * 374761393 + (i[:, 1] + dy) * 668265263 + (i[:, 2] + dz) * 1274126177) & 0xFFFFFFFF
                h = ((h ^ (h >> 13)) * 1103515245) & 0xFFFFFFFF
                h = (h ^ (h >> 16)) & 0xFFFF
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                r += w * h / 65535
    return r


def fbm(P, escala, octavas=3, semilla=0):
    r, a, s = 0.0, 0.5, 0.0
    for k in range(octavas):
        r = r + a * ruido3(P, escala * 2 ** k, semilla + k)
        s += a
        a *= 0.5
    return r / s


def escalon(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def a_linea(U, V, pts, radios):
    """Distancia con signo (negativa adentro) de los puntos (U, V) a un trazo de grosor variable."""
    d = np.full(U.shape, 9.0)
    n = len(pts) - 1
    for k in range(n):
        (x0, y0), (x1, y1) = pts[k], pts[k + 1]
        dx, dy = x1 - x0, y1 - y0
        t = np.clip(((U - x0) * dx + (V - y0) * dy) / max(1e-12, dx * dx + dy * dy), 0, 1)
        r0, r1 = radios[k] if hasattr(radios, '__len__') else radios, radios[k + 1] if hasattr(radios, '__len__') else radios
        d = np.minimum(d, np.hypot(U - x0 - dx * t, V - y0 - dy * t) - (r0 + (r1 - r0) * t))
    return d


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


# ---------- Formas blandas (metabolas): partes que se funden sin costura ----------
def blob(elementos, res=0.005, umbral=0.6):
    """elementos: [(centro, semiejes (x, y, z), giro (x, y, z)[, resta])…]: elipsoides que se funden sin costura;
    con resta=True el elipsoide se come la forma (para hundir un borde). Devuelve la superficie (vértices, caras)."""
    mb = bpy.data.metaballs.new('blob')
    mb.resolution = mb.render_resolution = res
    mb.threshold = umbral
    for e in elementos:
        co, ejes, giro = e[:3]
        el = mb.elements.new(type='ELLIPSOID')
        el.co = Vector(co)
        g = max(ejes)
        el.radius = g / 0.575  # con rigidez 2 y umbral 0,6 la superficie queda a ~57 % del radio (medido)
        el.size_x, el.size_y, el.size_z = (x / g for x in ejes)
        el.stiffness = 2.0
        if giro:
            el.rotation = Euler(giro).to_quaternion()
        el.use_negative = len(e) > 3 and bool(e[3])
    ob = bpy.data.objects.new('blob', mb)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    v = [x.co.copy() for x in me.vertices]
    f = [list(p.vertices) for p in me.polygons]
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    return v, f


def reducir(parte, ratio):
    """Menos triángulos en una superficie suave (la textura horneada guarda el detalle fino)."""
    me = bpy.data.meshes.new('r')
    me.from_pydata([tuple(p) for p in parte[0]], [], parte[1])
    ob = bpy.data.objects.new('r', me)
    bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('d', 'DECIMATE')
    md.ratio = ratio
    md.use_collapse_triangulate = True
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m2 = ev.to_mesh()
    v = [x.co.copy() for x in m2.vertices]
    f = [list(q.vertices) for q in m2.polygons]
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob)
    bpy.data.meshes.remove(me)
    return v, f


guardar_imagen = _guardar
