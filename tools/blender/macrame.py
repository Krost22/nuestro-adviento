# Macramé de las manillas (días 10 y 22): el tejido de nudo cobra alrededor de dos hilos de alma, el nudo corredizo
# de atrás con sus dos puntas, y el hilo encerado. Cada manilla da la vuelta por un recorrido medido por largo:
# `rec.marco(s)` da el centro, adelante (tangente), afuera y arriba del tejido en el punto s, y `rec.L` el largo total.
# El material del hilo lo crea cada pieza (después de empezar()) y se pasa como `mat`.
from comun import *

W, H = 0.056, 0.036     # ancho y alto del tejido
R_HILO = 0.0068         # grosor del hilo de los nudos
PASO = 0.0122           # un medio nudo cada tanto (cada lado tiene su nudito cada dos)
LARGO_NUDO = 0.08       # el nudo corredizo de atrás


def m_hilo(n):
    """Hilo encerado: fibra fina, cada medio nudo con su tono y un brillito de cera."""
    p = n.pos
    fibra = n.ruido(p, 900, 3, 0.6)
    hebra = n.ruido(n.escala(p, (1, 1, 2.2)), 320, 2)
    c = n.mult(n.tinte, n.rampa(fibra, [(0.28, 0.84), (0.72, 1.0)]))
    c = n.mult(c, n.mapa(n.var, 0, 1, 0.93, 1.0))
    rug = n.mapa(hebra, 0.3, 0.7, 0.42, 0.6)
    return dict(color=c, rug=rug, altura=n.mate('ADD', fibra, n.mate('MULTIPLY', hebra, 0.6)), fuerza=0.0009)


def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def barrido(pts, ancho_eje, r_ancho, r_alto, lados=6, tapas=True):
    """Tubo de sección ovalada: r_ancho a lo largo de ancho_eje (el largo de la manilla) y r_alto de través."""
    n = len(pts)
    v, f = [], []
    for i in range(n):
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        A = (ancho_eje - t * ancho_eje.dot(t)).normalized()
        B = t.cross(A)
        for k in range(lados):
            a = TAU * k / lados
            v.append(pts[i] + A * (math.cos(a) * r_ancho[i]) + B * (math.sin(a) * r_alto[i]))
    for i in range(n - 1):
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, (i + 1) * lados + k2, (i + 1) * lados + k])
    if tapas:
        f.append(list(range(lados))[::-1])
        f.append([(n - 1) * lados + k for k in range(lados)])
    return v, f


# El lóbulo de un medio nudo visto de frente (u: de través, del centro al borde; v: alto), en fracciones de
# medio ancho y medio alto. Arranca arriba pasado el centro, da la vuelta por el borde y vuelve por debajo.
LOBULO = [(-0.3, 0.55), (0.15, 0.98), (0.6, 0.95), (0.93, 0.62), (1.04, 0.0), (0.93, -0.62), (0.6, -0.95), (0.15, -0.98), (-0.3, -0.55)]
GORDO = [0.85, 1.02, 1.1, 1.24, 1.36, 1.24, 1.1, 1.02, 0.85]   # más gordo en el borde, donde queda el nudo


def medio_nudo(m, rec, s, k, tinte, mat, a=W / 2, b=H / 2, r=R_HILO):
    """Un medio nudo cobra: el hilo da la vuelta por un borde (ahí se ve el nudito) y el siguiente por el otro."""
    p, Tg, U, V = rec.marco(s)
    lado = 1 if k % 2 == 0 else -1
    a_, b_ = a - r * 0.9, b - r * 0.55
    pts = []
    for j, (u, v) in enumerate(LOBULO):
        # arriba va un poquito adelante y abajo un poquito atrás: el hilo cruza en diagonal
        pts.append(p + U * (lado * u * a_) + V * (v * b_) + Tg * (v * PASO * 0.18))
    m.poner(barrido(pts, Tg, [r * 1.3 * g for g in GORDO], [r * 1.08 * g for g in GORDO]), mat, tinte=tinte)


def alma(m, rec, s0, s1, tinte, mat, abre=0.0):
    """Los dos hilos de alma por dentro del tejido (y pelados donde no hay nudos)."""
    n = max(2, int(abs(s1 - s0) / 0.012))
    for lado in (-1, 1):
        pts = []
        for i in range(n + 1):
            p, Tg, U, V = rec.marco(s0 + (s1 - s0) * i / n)
            pts.append(p + U * lado * (W * 0.16 + abre))
        m.poner(tubo(pts, R_HILO * 0.75, 6, tapas=False), mat, tinte=tinte)


def tejer(m, rec, s0, s1, tinte, mat, tinte_alma=None):
    """Tejido de nudo cobra de s0 a s1, con sus dos hilos de alma por dentro."""
    cuantos = int((s1 - s0) / PASO)
    paso = (s1 - s0) / cuantos
    for k in range(cuantos + 1):
        medio_nudo(m, rec, s0 + k * paso, k, tinte, mat)
    alma(m, rec, s0 - 0.004, s1 + 0.004, tinte_alma or tinte, mat)


def nudo_corredizo(m, rec, atras0, atras1, tinte, mat, tinte_alma=None):
    """El nudo corredizo: más grueso, porque abraza los dos extremos, que pasan por dentro uno al lado del otro."""
    cuantos = int((atras1 - atras0) / PASO)
    paso = (atras1 - atras0) / cuantos
    for k in range(cuantos + 1):
        medio_nudo(m, rec, atras0 + k * paso, k, tinte, mat, a=W / 2 * 1.22, b=H / 2 * 1.55)
    alma(m, rec, atras0 - 0.01, atras1 + 0.01, tinte_alma or tinte, mat, abre=W * 0.12)


def puntas(m, rec, atras0, atras1, tintes, mat, remate, largo=0.06, abre=0.014):
    """Las dos puntas: salen del nudo corredizo, una por cada lado, se acuestan al lado del tejido y se abren un
    poquito. Cada una son dos hilos (tintes: el color de cada uno). remate(m, punta, dirección) pone el final."""
    for lado, s_sale, sentido in ((-1, atras1, 1), (1, atras0, -1)):
        pts = []
        z_sale = rec.marco(s_sale)[0].z
        for i in range(9):
            u = i / 8
            p, Tg, U, V = rec.marco(s_sale + sentido * (0.004 + u * largo))
            p = p + U * lado * (W * 0.62 + abre * u * u)
            p.z = z_sale * (1 - u) + R_HILO * 1.1 * u
            pts.append(p)
        p0, Tg0, U0, V0 = rec.marco(s_sale)
        for h, tinte in zip((-1, 1), tintes):
            m.poner(tubo([q + U0 * h * R_HILO * 0.8 for q in pts], R_HILO * 0.8, 6), mat, tinte=tinte)
        remate(m, pts[-1], (pts[-1] - pts[-2]).normalized())
