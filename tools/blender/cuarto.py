# Partes y materiales que comparten las cosas del cuarto (frasco de notas, radio y medias).
from comun import *
from personajes import liso, satin, tabla


def C(h):
    return hexa(h)[:3]


def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


# ---------- Cintas y moños ----------
def cinta(P, lados, grosor=0.006, comba=0.0, cruz=6):
    """Cinta de tela a lo largo de los puntos P. lados = medio ancho (vector) en cada punto."""
    P = [Vector(p) for p in P]
    n = len(P)
    v, f = [], []
    for i in range(n):
        t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        l = Vector(lados[i])
        nn = t.cross(l).normalized()
        for s in (1, -1):
            for k in range(cruz + 1):
                u = -1 + 2 * k / cruz
                if s < 0:
                    u = -u
                v.append(P[i] + l * u + nn * (comba * (1 - u * u) + s * grosor / 2))
    m = (cruz + 1) * 2
    for i in range(n - 1):
        for k in range(m):
            k2 = (k + 1) % m
            f.append([i * m + k, i * m + k2, (i + 1) * m + k2, (i + 1) * m + k])
    f.append([k for k in range(m)][::-1])
    f.append([(n - 1) * m + k for k in range(m)])
    return v, f


def mono(m, mat, M, e=1.0, tinte=(1, 1, 1), ancho=0.07, vuelo=0.3, colas=0.34, abre=0.3, grosor=0.008, pasos=9, cruz=6):
    """Moño de satín mirando a -Y, con el nudo en el origen. ancho = medio ancho de la cinta."""
    M = M @ S(e)
    for s in (-1, 1):
        # lazo: sale del nudo hacia arriba, da la vuelta y regresa por abajo
        P = catmull([(0, -0.012, 0.004), (s * 0.1, -0.035, 0.075), (s * vuelo * 0.72, -0.05, 0.125), (s * vuelo, -0.035, 0.07), (s * vuelo * 0.92, -0.02, -0.012), (s * 0.12, -0.02, -0.028), (0, -0.008, -0.006)], pasos)
        n = len(P)
        L = []
        for i in range(n):
            t = i / (n - 1)
            w = ancho * (0.42 + 0.58 * math.sin(math.pi * min(1, max(0, t * 1.02))) ** 0.7)
            L.append(Vector((s * 0.12 * math.sin(math.pi * t), 1, 0.18 * math.cos(math.pi * t))).normalized() * w)
        m.poner(cinta(P, L, grosor, 0.006, cruz), mat, M, tinte=tinte, var=0.3)
        # cola: cae con una onda y termina en pico
        Q = catmull([(0, -0.016, -0.006), (s * 0.06, -0.04, -0.07), (s * (0.06 + abre * 0.4), -0.034, -colas * 0.5), (s * (0.06 + abre * 0.7), -0.05, -colas * 0.8), (s * (0.05 + abre), -0.036, -colas)], pasos)
        n = len(Q)
        L = []
        for i in range(n):
            t = i / (n - 1)
            w = ancho * (0.4 + 0.6 * suave(t * 2.4))
            L.append(Vector((1, s * 0.42 * math.sin(t * 5.2), s * 0.5)).normalized() * w)
        v, f = cinta(Q, L, grosor, 0.008, cruz)
        k = (cruz + 1) * 2  # vértices por fila: el pico en V de la punta
        for j in range(k):
            fila = (n - 1) * k + j
            u = -1 + 2 * (j if j <= cruz else k - 1 - j) / cruz
            v[fila] = v[fila] + (Q[-2] - Q[-1]).normalized() * (0.03 * (1 - abs(u)))
        m.poner((v, f), mat, M, tinte=tinte, var=0.7)
    # nudo con sus pliegues
    nudo = esfera(1, 0.047, 0.034, 0.05, 20 if pasos > 6 else 14, 14 if pasos > 6 else 10)
    v = [Vector((p.x * (1 + 0.06 * math.cos(p.z * 190)), p.y, p.z)) for p in nudo[0]]
    m.poner((v, nudo[1]), mat, M @ T(0, -0.03, 0), tinte=tinte, var=0.5)


# ---------- Tejido (necesita el atributo `tejido` = (vuelta, fila, 0) en cada vértice) ----------
def poner_coordenadas(ob, coords, nombre='tejido'):
    a = ob.data.attributes.new(nombre, 'FLOAT_VECTOR', 'POINT')
    a.data.foreach_set('vector', [x for c in coords for x in (c[0], c[1], c[2] if len(c) > 2 else 0.0)])


def punto(n, uv, columnas=1.0, filas=1.0):
    """Punto jersey: columnas de «V». Devuelve (relieve 0–1, sombra de los huecos)."""
    u, v, _ = n.sep(uv)
    u = n.mate('MULTIPLY', u, columnas)
    v = n.mate('MULTIPLY', v, filas)
    a = n.mate('ABSOLUTE', n.mate('SUBTRACT', n.mate('FRACT', u), 0.5))     # 0 en el centro de la columna, 0,5 en el borde
    r = n.mate('SUBTRACT', n.mate('FRACT', n.mate('SUBTRACT', v, n.mate('MULTIPLY', a, 1.15))), 0.5)
    x = n.mate('MULTIPLY', n.mate('SUBTRACT', a, 0.25), 3.7)
    y = n.mate('MULTIPLY', r, 2.05)
    d = n.mate('ADD', n.mate('MULTIPLY', x, x), n.mate('MULTIPLY', y, y))
    h = n.mate('SQRT', n.mate('MAXIMUM', n.mate('SUBTRACT', 1.0, d), 0.0))
    return h


def lana(columnas, filas, relieve=0.012, fibra=260):
    """Lana tejida; el color va en el tinte."""
    def fn(n):
        uv = n.atributo('tejido', 'Vector')
        p = n.pos
        h = punto(n, uv, columnas, filas)
        f = n.ruido(p, fibra, 3, 0.6)
        g = n.ruido(p, 5, 3)
        c = n.mezcla(n.mapa(g, 0.35, 0.65), n.hsv(n.tinte, v=0.92), n.hsv(n.tinte, s=0.97, v=1.06))
        c = n.mezcla(n.mapa(h, 0.5, 0.0, 0, 0.72), c, n.hsv(n.tinte, s=1.12, v=0.36))
        c = n.mezcla(n.mapa(f, 0.52, 0.72, 0, 0.3), c, n.hsv(n.tinte, s=0.75, v=1.35))
        c = n.mezcla(n.mapa(n.ao(0.12, 10), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.1, v=0.4))
        return dict(color=c, rug=0.94, altura=n.mate('ADD', h, n.mate('MULTIPLY', f, 0.22)), fuerza=relieve)
    return fn


def borrego(n):
    """Felpa de borrego (ricitos); el color va en el tinte."""
    p = n.pos
    d = n.ruido(p, 16, 3)
    q = n.vec('ADD', p, n.escala(n.comb(n.mate('SUBTRACT', d, 0.5), n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (3, 5, 1)), 16, 3), 0.5), 0), 0.09))
    v1 = n.voronoi(q, 26, 'F1')
    v2 = n.voronoi(q, 62, 'F1')
    h = n.mate('ADD', n.mate('SUBTRACT', 1.0, v1), n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, v2), 0.5))
    f = n.ruido(p, 240, 3)
    c = n.mezcla(n.mapa(h, 0.7, 1.25), n.hsv(n.tinte, s=1.25, v=0.84), n.hsv(n.tinte, s=0.95, v=1.04))
    c = n.mezcla(n.mapa(f, 0.5, 0.7, 0, 0.3), c, n.hsv(n.tinte, s=0.7, v=1.1))
    c = n.mezcla(n.mapa(n.ao(0.05, 10), 0.8, 0.25, 0, 0.5), c, n.hsv(n.tinte, s=1.5, v=0.55))
    return dict(color=c, rug=0.96, altura=n.mate('ADD', h, n.mate('MULTIPLY', f, 0.15)), fuerza=0.02)


def papel(n):
    """Papel artesanal; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 70, 5, 0.65)
    g = n.ruido(p, 260, 2)
    c = n.mezcla(n.mapa(f, 0.35, 0.65), n.hsv(n.tinte, v=0.94), n.hsv(n.tinte, s=0.92, v=1.03))
    c = n.mezcla(n.mapa(n.ao(0.04, 10), 0.85, 0.2, 0, 0.6), c, n.hsv(n.tinte, s=1.5, v=0.55))
    return dict(color=c, rug=0.88, altura=n.mate('ADD', n.mate('MULTIPLY', f, 0.6), n.mate('MULTIPLY', g, 0.4)), fuerza=0.0016)


def carton(n):
    """Cartulina kraft."""
    p = n.pos
    f = n.ruido(p, 46, 6, 0.65)
    v = n.ruido(n.escala(p, (1, 1, 5)), 120, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#b98a58', '#d3a873')
    c = n.mezcla(n.mapa(v, 0.6, 0.72, 0, 0.4), c, '#8f6238')
    c = n.mult(c, n.tinte)
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.85, 0.3, 0, 0.5), c, '#5c3c20')
    return dict(color=c, rug=0.9, altura=f, fuerza=0.0015)


def cuerda(n):
    """Cordel de yute (la torsión va en la geometría)."""
    p = n.pos
    f = n.ruido(p, 120, 4)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#9a7446', '#d9b684')
    c = n.mult(c, n.tinte)
    c = n.mezcla(n.mapa(n.ao(0.012, 8), 0.85, 0.3, 0, 0.6), c, '#4f361c')
    return dict(color=c, rug=0.92, altura=f, fuerza=0.002)


def brilla(n):
    """Bombillito: la intensidad va en la variación."""
    return dict(color=n.tinte, rug=0.3, emision=n.tinte, emfuerza=n.mapa(n.var, 0, 1, 0.0, 14.0))


def cordel(m, mat, P, r=0.008, hebras=2, vueltas=9.0, lados=6, tinte=(1, 1, 1)):
    """Cordel torcido de varias hebras a lo largo de P."""
    P = [Vector(p) for p in P]
    n = len(P)
    largo = [0.0]
    for a, b in zip(P, P[1:]):
        largo.append(largo[-1] + (b - a).length)
    for h in range(hebras):
        Q = []
        for i in range(n):
            t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
            ref = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            u = t.cross(ref).normalized()
            w = t.cross(u)
            a = TAU * h / hebras + largo[i] * vueltas / (r * 8)
            Q.append(P[i] + (u * math.cos(a) + w * math.sin(a)) * r * 0.55)
        m.poner(tubo(Q, r * 0.62, lados), mat, tinte=tinte, var=rnd())


def corazon(e=1.0, seg=40):
    """Contorno de corazón en XY, de alto ~e."""
    out = []
    for i in range(seg):
        t = TAU * i / seg
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        out.append((x * e / 30, (y + 2.5) * e / 30))
    return out[::-1]
