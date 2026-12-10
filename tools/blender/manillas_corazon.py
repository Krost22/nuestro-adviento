# Manillas de corazón (día 22): dos manillas de macramé, una roja y una negra (con el alma roja), que se juntan por un
# corazón dorado de imán: cada una lleva su mitad, y antes una perla blanca entre dos bolitas doradas. Atrás, el nudo
# corredizo y las dos puntas, cada una con su bolita dorada.
#
#   blender -b --factory-startup --python tools/blender/manillas_corazon.py [-- --vista]
#
# Quedan acostadas una al lado de la otra (la roja a la izquierda), con el corazón entero al frente, en el centro,
# como el modelo anterior: el juego las escala a 0,8 de ancho y las pone en su cojín (ver `bracelets` en
# src/collection/pieces.js). Nodos: manilla-roja · manilla-negra (cada una con su mitad del corazón y sus perlas).
# El tejido está en macrame.py.
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from comun import _de_bmesh
from macrame import *

empezar(22)

R_PERLA = 0.052
R_BOLITA = 0.024
R_PUNTA = 0.016          # las bolitas de las puntas
CORAZON = (0.17, 0.148, 0.062)   # ancho, alto y grueso del corazón entero
INCLINA = math.radians(35)       # el corazón se recuesta hacia atrás, mirando hacia arriba y al frente
YC = -0.33               # el centro del corazón (al frente, en el medio)
LIBRE = 0.012            # hilo pelado entre el último nudo y la primera bolita
ROJO = hexa('#d4202a')[:3]
NEGRO = hexa('#1b191d')[:3]
DORADO = hexa('#ecd8a6')[:3]


# ---------- Materiales ----------
def m_oro(n):
    """Oro pulido, con un martillado muy suave."""
    p = n.pos
    golpe = n.voronoi(p, 150, 'F1')
    return dict(color=n.tinte, rug=n.mapa(n.ruido(p, 40, 2), 0.3, 0.7, 0.14, 0.24), metal=1.0, altura=golpe, fuerza=0.00025)


def m_perla(n):
    """La perla blanca: piedra lechosa (como jade blanco), con nubes apenas visibles."""
    nube = n.ruido(n.pos, 18, 4, 0.6)
    c = n.rampa(nube, [(0.35, '#e9e6e1'), (0.7, '#faf9f6')])
    return dict(color=c, rug=n.mapa(nube, 0.3, 0.7, 0.2, 0.3), altura=nube, fuerza=0.0003)


HILO = material('hilo', m_hilo, 0.0025)
ORO = material('oro', m_oro, 0.0012)
PERLA = material('perla', m_perla, 0)


# ---------- El corazón ----------
def _contorno(t):
    """El corazón clásico: t de 0 a π es la mitad derecha (de la muesca de arriba a la punta), y de π a 2π la izquierda."""
    return 16 * math.sin(t) ** 3, 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)


def _local(x, y):
    """Del dibujo del corazón (x de -16 a 16, y de -17 a 12) a medidas reales, centrado."""
    return Vector((x * CORAZON[0] / 32, (y + 2.5) * CORAZON[1] / 29, 0))


def media_corazon(lado, nt=120, nk=12):
    """Medio corazón inflado (como un cojincito), acostado: lóbulos hacia +Y, punta hacia -Y, grueso en Z.
    lado -1: la mitad izquierda; 1: la derecha. La cara del corte (la del imán) queda plana, en x = 0."""
    c = _local(0, -2)
    v, f = [], []
    v.append(c + Vector((0, 0, CORAZON[2] / 2)))
    v.append(c - Vector((0, 0, CORAZON[2] / 2)))
    filas = {}
    for j in range(1, nk + 1):
        th = math.pi / 2 * j / nk
        k, z = math.sin(th), CORAZON[2] / 2 * math.cos(th)
        for arriba in ((1, -1) if j < nk else (0,)):
            fila = []
            for i in range(nt):
                o = _local(*_contorno(TAU * i / nt))
                fila.append(len(v))
                v.append(c + (o - c) * k + Vector((0, 0, z * arriba)))
            filas[(j, arriba)] = fila
    for arriba, centro in ((1, 0), (-1, 1)):
        anillos = [filas[(j, arriba)] for j in range(1, nk)] + [filas[(nk, 0)]]
        for i in range(nt):
            i2 = (i + 1) % nt
            a, b = anillos[0][i], anillos[0][i2]
            f.append([centro, a, b] if arriba == 1 else [centro, b, a])
            for r0, r1 in zip(anillos, anillos[1:]):
                q = [r0[i], r1[i], r1[i2], r0[i2]]
                f.append(q if arriba == 1 else q[::-1])
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in v]
    for c_ in f:
        bm.faces.new([vs[i] for i in c_])
    bm.normal_update()
    # La mitad que no es se corta, y el corte se tapa (la cara plana del imán)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, 0, 0), plane_no=(1, 0, 0),
                           clear_outer=lado < 0, clear_inner=lado > 0)
    bmesh.ops.holes_fill(bm, edges=bm.edges[:], sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for p in bm.verts:  # un hilito de luz entre las dos mitades
        p.co.x += lado * 0.0012
    return _de_bmesh(bm)


# El corazón, recostado INCLINA hacia atrás y apoyado en la mesa (en su punto más bajo)
MITADES = {lado: media_corazon(lado) for lado in (-1, 1)}
_GIRO = Matrix.Rotation(INCLINA, 4, 'X')
_BAJO = min((_GIRO @ p).z for v, f in MITADES.values() for p in v)
M_CORAZON = Matrix.Translation((0, YC, -_BAJO)) @ _GIRO


def en_el_mundo(p):
    """Del corazón acostado a su lugar."""
    return M_CORAZON @ Vector(p)


# ---------- El recorrido ----------
class Curva:
    """Recorrido cerrado que pasa suave por los puntos (vistos desde arriba), medido por largo; z(s) da la altura."""

    def __init__(self, puntos, pasos=48):
        P = [Vector((x, y, 0)) for x, y in puntos]
        n = len(P)
        self.pts = []
        self.nudos = []  # el largo en cada punto de control
        for i in range(n):
            a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
            for k in range(pasos):
                t = k / pasos
                self.pts.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        self.pts.append(self.pts[0].copy())
        self.largos = [0.0]
        for a, b in zip(self.pts, self.pts[1:]):
            self.largos.append(self.largos[-1] + (b - a).length)
        self.nudos = [self.largos[i * pasos] for i in range(n)]
        self.L = self.largos[-1]
        self.z = lambda s: H / 2

    def xy(self, s):
        s %= self.L
        lo, hi = 0, len(self.largos) - 1
        while hi - lo > 1:
            m = (lo + hi) // 2
            if self.largos[m] <= s:
                lo = m
            else:
                hi = m
        k = (s - self.largos[lo]) / max(1e-9, self.largos[hi] - self.largos[lo])
        return self.pts[lo].lerp(self.pts[hi], k)

    def punto(self, s):
        p = self.xy(s)
        p.z = self.z(s % self.L)
        return p

    def marco(self, s):
        p = self.punto(s)
        e = 0.002
        Tg = (self.punto(s + e) - self.punto(s - e)).normalized()
        U = Tg.cross(Vector((0, 0, 1))).normalized()
        V = U.cross(Tg).normalized()
        return p, Tg, U, V


def escalones(nudos):
    """Altura que pasa suave por cada (s, z) de la lista (ordenada por s)."""
    def z(s):
        for (s0, z0), (s1, z1) in zip(nudos, nudos[1:]):
            if s0 <= s <= s1:
                return z0 + (z1 - z0) * suave((s - s0) / max(1e-9, s1 - s0))
        return nudos[-1][1]
    return z


# La manilla izquierda, vista desde arriba (la derecha es su espejo). Arranca donde el hilo sale del lóbulo del
# corazón (en el medio del frente), sube por el lado de adentro, da la vuelta por atrás y por afuera, y vuelve por el
# frente hasta donde el hilo entra al corazón, por su lado.
SALE = en_el_mundo(_local(*_contorno(TAU - 0.9)))      # arriba del lóbulo
ENTRA = en_el_mundo(_local(*_contorno(1.5 * math.pi)))  # el lado del corazón, donde es más ancho
PUNTOS = [(SALE.x, SALE.y), (-0.045, -0.19), (-0.06, 0.0), (-0.1, 0.2), (-0.22, 0.36), (-0.42, 0.43), (-0.63, 0.37),
          (-0.78, 0.2), (-0.83, 0.0), (-0.79, -0.2), (-0.66, -0.36), (-0.47, -0.44), (-0.3, -0.43), (-0.18, -0.38),
          (-0.11, -0.335), (ENTRA.x, ENTRA.y)]


def manilla(nombre, lado, hilo, alma_):
    rec = Curva([(x * -lado, y) for x, y in PUNTOS])
    L = rec.L
    s_entra = rec.nudos[-1]
    # Las bolitas y la perla, desde el corazón hacia atrás
    s_b = s_entra - (R_BOLITA + 0.016)
    s_p = s_b - (R_BOLITA + R_PERLA + 0.004)
    s_a = s_p - (R_PERLA + R_BOLITA + 0.004)
    fin = s_a - R_BOLITA - LIBRE            # aquí termina el tejido…
    ini = 0.05                              # …y aquí empieza, pasando la argollita del lóbulo
    medio = (ini + fin) / 2
    atras0, atras1 = medio - LARGO_NUDO / 2, medio + LARGO_NUDO / 2
    base = escalones([(0, SALE.z), (0.1, H / 2), (s_a - R_BOLITA - 0.05, H / 2), (s_a, R_BOLITA), (s_p, R_PERLA),
                      (s_b, R_BOLITA), (s_entra, ENTRA.z), (L, SALE.z)])
    rec.z = lambda s: base(s) + H * 0.3 * (1 - suave((abs(s - medio) - LARGO_NUDO / 2) / 0.1))

    m = Malla(nombre)
    for s0, s1 in ((ini, atras0), (atras1, fin)):
        tejer(m, rec, s0, s1, hilo, HILO, alma_)
    nudo_corredizo(m, rec, atras0, atras1, hilo, HILO, alma_)

    def bolita(m, punta, d):
        m.poner(mover(esfera(R_PUNTA, seg=20, an=12), T(*(punta + d * R_PUNTA * 0.8))), ORO, tinte=DORADO, var=0.5)
    puntas(m, rec, atras0, atras1, (hilo, alma_), HILO, bolita, largo=0.11, abre=0.03)

    # Hilo pelado: del tejido a las bolitas y al corazón, y del lóbulo al tejido
    alma(m, rec, fin - 0.006, s_entra + 0.02, alma_, HILO)
    alma(m, rec, -0.02, ini + 0.006, alma_, HILO)

    def ensartar(s, parte, mat, tinte=None):
        p, Tg, U, V = rec.marco(s)
        giro = Matrix((U, Tg, V)).transposed().to_4x4()
        m.poner(mover(parte, T(*p) @ giro), mat, tinte=tinte or (1, 1, 1), var=0.5)

    ensartar(s_a, esfera(R_BOLITA, sy=0.88, seg=28, an=16), ORO, DORADO)
    ensartar(s_p, esfera(R_PERLA, sy=0.94, seg=40, an=22), PERLA)
    ensartar(s_b, esfera(R_BOLITA, sy=0.88, seg=28, an=16), ORO, DORADO)
    for s in (s_a, s_p, s_b):  # para los brillitos del juego (arriba de cada una, en coordenadas del archivo)
        p = rec.punto(s)
        print('DIJE', [round(p.x, 3), round(p.z + (R_PERLA if s == s_p else R_BOLITA) * 0.8, 3), round(-p.y, 3)], flush=True)
    # Las argollitas donde el hilo se agarra del corazón
    for s in (s_entra, 0.0):
        p, Tg, U, V = rec.marco(s)
        giro = Matrix((Tg, V, U)).transposed().to_4x4()
        m.poner(mover(anillo(0.0105, 0.0026, 24, 8), T(*p) @ giro), ORO, tinte=DORADO, var=0.5)
    # Su mitad del corazón
    m.poner(mover(MITADES[lado], M_CORAZON), ORO, tinte=DORADO, var=0.5)
    return m.objeto(angulo=None), rec


ob_roja, rec_roja = manilla('manilla-roja', -1, ROJO, ROJO)
ob_negra, rec_negra = manilla('manilla-negra', 1, NEGRO, ROJO)
centro = M_CORAZON @ Vector((0, 0, 0))
print('CORAZON', [round(centro.x, 3), round(centro.z, 3), round(-centro.y, 3)], flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 1.45), (-0.35, 0.55), (0.6, 0.4)]
if VISTA:
    vistas('manillas-corazon', 0.2, TOMAS, centro=(0, 0, 0.05), radio=2.6, lado=640, muestras=48)
    vistas('manillas-corazon-cerca', 0.2, [(-0.25, 0.45)], centro=(0, YC, 0.05), radio=0.75, lado=640, muestras=48)
else:
    objs = [ob_roja, ob_negra]
    desplegar(objs, margen=0.0015)
    guardar_blend('manillas-corazon')
    fin = hornear('manillas-corazon', objs, 2048, luz=False, ao_dist=0.03, sombra=0.5)
    poner_final(objs, fin)
    exportar('manillas-corazon')
    vistas('manillas-corazon-final', 0.2, TOMAS[:2], centro=(0, 0, 0.05), radio=2.6, lado=640, muestras=48)
    vistas('manillas-corazon-final-cerca', 0.2, [(-0.25, 0.45)], centro=(0, YC, 0.05), radio=0.75, lado=640, muestras=48)
