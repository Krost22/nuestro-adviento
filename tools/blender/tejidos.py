# Partes tejidas a crochet o a dos agujas (Kirby, los muñecos): bolitas y tubos con su costura, para que los
# puntos sigan las vueltas del tejido. Cada vértice lleva en el atributo `tejido` (punto, vuelta): el material
# `lana` de cuarto.py dibuja ahí las «V» de los puntos.
from cuarto import *


class MallaT(Malla):
    """Malla que además guarda, para cada vértice, su lugar en el tejido (punto, vuelta)."""

    def __init__(self, nombre, hoja=False):
        super().__init__(nombre, hoja)
        self.coords = []

    def poner(self, parte, material, M=None, var=None, tinte=(1, 1, 1), suave=True, viento=None, coords=None):
        """parte: (vértices, caras) o (vértices, caras, coordenadas del tejido)."""
        if len(parte) == 3:
            coords = parte[2] if coords is None else coords
            parte = parte[:2]
        n = len(parte[0])
        self.coords += list(coords) if coords is not None else [(0.0, 0.0, 0.0)] * n
        return super().poner(parte, material, M, var, tinte, suave, viento)

    def objeto(self, angulo=38, padre=None, origen=(0, 0, 0)):
        ob = super().objeto(angulo, padre, origen)
        poner_coordenadas(ob, self.coords)
        return ob


def bolita(rx, ry, rz, punto=0.022, vuelta=0.02, seg=64, an=40, forma=None, desde=0.004, hasta=0.996):
    """Bola tejida en vueltas desde el polo de abajo hasta el de arriba (como el amigurumi, que arranca en un
    anillo mágico). forma(t, a) multiplica el radio (t: 0 abajo, 1 arriba; a: ángulo). desde/hasta recortan
    los polos (0 a 1). Devuelve (vértices, caras, coordenadas del tejido)."""
    v, f, c = [], [], []
    largo = math.pi * (rx + ry + rz * 2) / 4  # de polo a polo, más o menos
    N = max(6, round(math.pi * (rx + ry) / punto))  # puntos por vuelta
    filas = []
    for i in range(an + 1):
        t = desde + (hasta - desde) * i / an
        th = math.pi * t
        fila = []
        for j in range(seg + 1):  # la última columna repite la primera (la costura)
            a = math.pi / 2 + TAU * j / seg  # la costura queda atrás (+Y)
            k = forma(t, a) if forma else 1.0
            fila.append(len(v))
            v.append(Vector((math.sin(th) * math.cos(a) * rx * k, math.sin(th) * math.sin(a) * ry * k, -math.cos(th) * rz * k)))
            c.append((j / seg * N, t * largo / vuelta, 0.0))
        filas.append(fila)
    for a_, b_ in zip(filas, filas[1:]):
        for j in range(seg):
            q = [a_[j], a_[j + 1], b_[j + 1], b_[j]]
            f.append(q)
    if desde > 0:
        f.append(filas[0][:-1][::-1])
    if hasta < 1:
        f.append(filas[-1][:-1])
    return v, f, c


def cono_tejido(P, radios, punto=0.022, vuelta=0.02, lados=48, tapa=True, cortes=(), cerrado=False):
    """Tubo tejido a lo largo de P (como un gorro o un brazo), con costura. Devuelve (vértices, caras, coords).
    Las columnas de puntos bajan derechas, de punta a punta de cada franja: en `cortes` (índices de P) empieza una
    franja nueva con menos puntos por vuelta, como las vueltas de disminuir de un gorro (si no, en las partes
    angostas los puntos de un lado de la costura se tuercen). cerrado: P da la vuelta completa (como un borde
    enrollado) y la última sección empata con la primera."""
    P = [Vector(p) for p in P]
    n = len(P)
    tang = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]
    if cerrado:  # en el empate, la misma dirección a los dos lados
        tang[0] = tang[n - 1] = (P[1] - P[n - 2]).normalized()
    ref = Vector((0, 1, 0)) if abs(tang[0].y) < 0.9 else Vector((1, 0, 0))
    nor = (ref - tang[0] * ref.dot(tang[0])).normalized()
    marcos, largos = [], []
    largo = 0.0
    for i in range(n):
        if i:
            largo += (P[i] - P[i - 1]).length
            nor = tang[i - 1].rotation_difference(tang[i]) @ nor
            nor = (nor - tang[i] * nor.dot(tang[i])).normalized()
        marcos.append((nor, tang[i].cross(nor)))
        largos.append(largo)
    v, f, c = [], [], []
    m_ = lados + 1
    limites = [0] + sorted(k for k in set(cortes) if 0 < k < n - 1) + [n - 1]
    anillos = []
    for a, b in zip(limites, limites[1:]):
        N = max(6, round(TAU * sum(radios[a:b + 1]) / (b - a + 1) / punto))  # puntos por vuelta en esta franja
        primero = len(v) // m_
        for i in range(a, b + 1):
            nor, bi = marcos[i]
            for k in range(lados + 1):
                ang = TAU * k / lados
                v.append(P[i] + (nor * math.cos(ang) + bi * math.sin(ang)) * radios[i])
                c.append((k / lados * N, largos[i] / vuelta, 0.0))
        for i in range(primero, primero + b - a):
            for k in range(lados):
                f.append([i * m_ + k, i * m_ + k + 1, (i + 1) * m_ + k + 1, (i + 1) * m_ + k])
        anillos += [primero, primero + b - a]
    if tapa:
        f.append([anillos[-1] * m_ + k for k in range(lados)])
        f.append([anillos[0] * m_ + k for k in range(lados)][::-1])
    return v, f, c


def mover_coords(parte, M):
    """Como mover(), pero para partes con coordenadas de tejido."""
    v, f, c = parte
    return [M @ p for p in v], f, c


def ovalo_frente(cx, cz, rx, ry, rz, x0, x1, z0, z1, aire=0.0015, nu=40, nv=24, cy=0.0):
    """Calcomanía sobre el frente de un elipsoide (centro (cx, cy, cz), radios rx, ry, rz), vista desde -Y:
    cubre x de x0 a x1 y z de z0 a z1. Devuelve (puntos, caras, uv)."""
    P, uv, f = [], [], []
    for j in range(nv + 1):
        z = z0 + (z1 - z0) * j / nv
        for i in range(nu + 1):
            x = x0 + (x1 - x0) * i / nu
            q = 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2
            y = cy - ry * math.sqrt(max(q, 1e-6))
            nrm = Vector(((x - cx) / rx / rx, (y - cy) / ry / ry, (z - cz) / rz / rz)).normalized()
            P.append(Vector((x, y, z)) + nrm * aire)
            uv.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu):
            k = j * (nu + 1) + i
            f.append([k, k + 1, k + nu + 2, k + nu + 1])
    return P, f, uv
