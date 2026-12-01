# Materiales y partes que comparten la Torre del Reloj y la casa con balcón (Cartagena).
from comun import *


# ---------- Materiales ----------
def m_enlucido(n):
    """Pared pañetada y pintada (el color va en el tinte): manchas de sol, chorreones y bordes gastados."""
    p = n.pos
    x, y, z = n.sep(p)
    grande = n.ruido(p, 4.5, 4)
    medio = n.ruido(p, 17, 5, 0.6)
    fino = n.ruido(p, 110, 4, 0.6)
    c = n.mezcla(n.mapa(grande, 0.35, 0.65), n.hsv(n.tinte, h=0.494, s=1.04, v=0.93), n.hsv(n.tinte, h=0.505, s=0.95, v=1.04))
    c = n.mezcla(n.mapa(medio, 0.56, 0.7, 0, 0.32), c, n.hsv(n.tinte, s=0.72, v=1.1))
    # chorreones de lluvia bajo las cornisas
    ch = n.ruido(n.comb(n.mate('MULTIPLY', x, 1), n.mate('MULTIPLY', y, 1), n.mate('MULTIPLY', z, 0.09)), 34, 3)
    sombra = n.ao(0.16, 10)
    chorro = n.mate('MULTIPLY', n.mapa(ch, 0.5, 0.64), n.mapa(sombra, 0.96, 0.62))
    c = n.mezcla(n.mate('MULTIPLY', chorro, 0.36), c, n.hsv(n.tinte, h=0.48, s=0.9, v=0.5))
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.8, 0.3, 0, 0.5), c, n.hsv(n.tinte, h=0.47, s=1.05, v=0.45))
    borde = n.mate('MULTIPLY', n.borde(0.014), n.mapa(medio, 0.45, 0.6))
    c = n.mezcla(n.mate('MULTIPLY', borde, 0.55), c, n.hsv(n.tinte, s=0.45, v=1.15))
    return dict(color=c, rug=n.mapa(medio, 0.3, 0.7, 0.9, 0.74), altura=n.mate('ADD', n.mate('MULTIPLY', medio, 0.7), n.mate('MULTIPLY', fino, 0.35)), fuerza=0.0045)


def m_blanco(n):
    """Molduras y cornisas encaladas (tinte = blanco cálido)."""
    p = n.pos
    f = n.ruido(p, 26, 5)
    c = n.mezcla(n.mapa(f, 0.4, 0.66), n.tinte, n.hsv(n.tinte, s=1.25, v=0.92))
    c = n.mezcla(n.mapa(n.ao(0.025, 8), 0.82, 0.3, 0, 0.55), c, '#a98a63')
    c = n.mezcla(n.mapa(n.ruido(n.escala(p, (1, 1, 0.2)), 40, 3), 0.6, 0.72, 0, 0.22), c, '#c2ad8c')
    return dict(color=c, rug=0.72, altura=n.ruido(p, 90, 4), fuerza=0.002)


def piedra(n, ancho=0.068, alto=0.036, u=None, oscuro='#9c8a70', medio='#ccb896', claro='#e8d9ba'):
    """Sillares de piedra coralina."""
    p = n.pos
    d = n.ruido(p, 14, 2)
    p2 = n.vec('ADD', p, n.escala(n.comb(n.mate('SUBTRACT', d, 0.5), n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (5, 2, 1)), 14, 2), 0.5), n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (1, 7, 3)), 14, 2), 0.5)), 0.011))
    uv = n.triplanar(p2)
    col, junta = n.ladrillos(uv, ancho, alto, 0.0034, 0.35)
    az = n.sep(col)[0]
    poro = n.voronoi(p, 130, 'F1')
    poros = n.mapa(poro, 0.16, 0.3)
    r = n.ruido(p, 30, 6, 0.62)
    c = n.rampa(r, [(0.3, oscuro), (0.5, medio), (0.7, claro)])
    c = n.hsv(c, h=n.mapa(az, 0, 1, 0.49, 0.508), s=n.mapa(az, 0, 1, 0.82, 1.15), v=n.mapa(az, 0, 1, 0.8, 1.13))
    c = n.mezcla(n.mate('MULTIPLY', n.mapa(poros, 1, 0), n.mapa(n.ruido(p, 12, 2), 0.48, 0.64, 0, 0.45)), c, '#6f5b41')
    c = n.mezcla(n.mate('MULTIPLY', junta, 0.75), c, '#6f5c45')
    # verdín y negro de la humedad, arriba y en las grietas
    x, y, z = n.sep(p)
    hum = n.ruido(n.escala(p, (1, 1, 0.35)), 11, 4)
    c = n.mezcla(n.mate('MULTIPLY', n.mapa(hum, 0.55, 0.7), 0.45), c, '#4d4a3c')
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.3, 0, 0.6), c, '#3e3021')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.012), 0.3), c, '#efe2c6')
    alt = n.mate('ADD', n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, junta), 1.0), n.mate('ADD', n.mate('MULTIPLY', r, 0.7), n.mate('MULTIPLY', poros, 0.25)))
    alt = n.mate('ADD', alt, n.mate('MULTIPLY', az, 0.25))
    return dict(color=c, rug=0.88, altura=alt, fuerza=0.006)


def m_piedra(n):
    return piedra(n)


def m_piedra_lisa(n):
    """Piedra labrada (portadas, columnas, escudos)."""
    p = n.pos
    r = n.ruido(p, 34, 6, 0.62)
    poros = n.mapa(n.voronoi(p, 170, 'F1'), 0.14, 0.26)
    c = n.rampa(r, [(0.3, '#b49b78'), (0.52, '#d9c5a2'), (0.72, '#efe0c2')])
    c = n.mult(c, n.tinte)
    c = n.mezcla(n.mate('MULTIPLY', n.mapa(poros, 1, 0), n.mapa(n.ruido(p, 16, 2), 0.5, 0.66, 0, 0.35)), c, '#86704f')
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.85, 0.35, 0, 0.7), c, '#5c4730')
    hum = n.ruido(n.escala(p, (1, 1, 0.3)), 15, 4)
    c = n.mezcla(n.mapa(hum, 0.58, 0.72, 0, 0.35), c, '#75705a')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.01), 0.35), c, '#fff3da')
    return dict(color=c, rug=0.82, altura=n.mate('ADD', r, n.mate('MULTIPLY', poros, 0.4)), fuerza=0.0035)


def m_adoquin(n):
    """Piso de la calle."""
    p = n.pos
    d = n.ruido(p, 20, 2)
    p2 = n.vec('ADD', p, n.escala(n.comb(n.mate('SUBTRACT', d, 0.5), n.mate('SUBTRACT', n.ruido(n.vec('ADD', p, (4, 4, 4)), 20, 2), 0.5), 0), 0.012))
    col, junta = n.ladrillos(n.triplanar(p2), 0.046, 0.026, 0.0024, 0.5)
    az = n.sep(col)[0]
    r = n.ruido(p, 60, 4)
    c = n.rampa(az, [(0.0, '#8f5a48'), (0.35, '#a9705a'), (0.7, '#b98a72'), (1.0, '#8a7a72')])
    c = n.mult(c, n.rampa(r, [(0.3, 0.72), (0.7, 1.0)]))
    c = n.mezcla(n.mate('MULTIPLY', junta, 0.85), c, '#57453a')
    c = n.mezcla(n.mapa(n.ao(0.05, 8), 0.85, 0.4, 0, 0.55), c, '#3a2a22')
    return dict(color=c, rug=n.mapa(r, 0.3, 0.7, 0.8, 0.6), altura=n.mate('ADD', n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, junta), 1.0), n.mate('MULTIPLY', r, 0.35)), fuerza=0.004)


def madera(eje):
    def fn(n):
        p = n.pos
        x, y, z = n.sep(p)
        k = 0.07
        e = {'X': (k, 1, 1), 'Y': (1, k, 1), 'Z': (1, 1, k)}[eje]
        q = n.vec('ADD', n.escala(p, e), n.escala(n.comb(n.var, n.var, n.var), 7.0))
        veta = n.ruido(q, 46, 5, 0.62, 0.5)
        fino = n.ruido(q, 150, 3)
        c = n.mezcla(n.mapa(veta, 0.32, 0.68), n.hsv(n.tinte, s=1.08, v=0.62), n.hsv(n.tinte, s=0.95, v=1.12))
        c = n.hsv(c, v=n.mapa(n.var, 0, 1, 0.86, 1.1))
        c = n.mezcla(n.mapa(n.ao(0.025, 8), 0.8, 0.3, 0, 0.65), c, n.hsv(n.tinte, s=1.1, v=0.25))
        c = n.mezcla(n.mate('MULTIPLY', n.borde(0.006), n.mapa(veta, 0.4, 0.6, 0.1, 0.5)), c, n.hsv(n.tinte, s=0.7, v=1.5))
        return dict(color=c, rug=n.mapa(veta, 0.3, 0.7, 0.66, 0.5), altura=n.mate('ADD', veta, n.mate('MULTIPLY', fino, 0.4)), fuerza=0.0022)
    return fn


def m_teja(n):
    p = n.pos
    r = n.ruido(p, 38, 5, 0.6)
    g = n.ruido(p, 7, 3)
    c = n.rampa(n.var, [(0.0, '#a8452a'), (0.25, '#c75a35'), (0.5, '#d9744a'), (0.72, '#b7502f'), (0.9, '#e09565'), (1.0, '#93402a')])
    c = n.mult(c, n.rampa(r, [(0.28, 0.66), (0.7, 1.0)]))
    c = n.mezcla(n.mapa(n.ruido(p, 24, 4), 0.56, 0.7, 0, 0.45), c, '#e3b48f')      # cal y sol
    c = n.mezcla(n.mate('MULTIPLY', n.mapa(g, 0.54, 0.66), n.mapa(r, 0.45, 0.6, 0.1, 0.65)), c, '#4b4637')  # moho
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.75, 0.2, 0, 0.75), c, '#3b1a10')
    return dict(color=c, rug=0.84, altura=r, fuerza=0.004)


def m_hierro(n):
    p = n.pos
    r = n.ruido(p, 70, 4)
    c = n.rampa(r, [(0.35, '#1d1a1c'), (0.65, '#383338')])
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.005), 0.5), c, '#7d7370')
    return dict(color=c, rug=n.mapa(r, 0.3, 0.7, 0.5, 0.36), metal=0.65, altura=r, fuerza=0.001)


def m_bronce(n):
    p = n.pos
    r = n.ruido(p, 46, 4)
    c = n.mezcla(n.mapa(r, 0.5, 0.68), '#c08a3a', '#5f8f7a')
    c = n.mezcla(n.mapa(n.ao(0.012, 8), 0.8, 0.3, 0, 0.7), c, '#2c2418')
    return dict(color=c, rug=0.38, metal=n.mapa(r, 0.5, 0.68, 0.9, 0.25), altura=r, fuerza=0.001)


def m_vidrio(n):
    """Vidrio con luz adentro (la intensidad se gradúa con la variación)."""
    p = n.pos
    r = n.ruido(p, 30, 3)
    c = n.mult(n.tinte, n.rampa(r, [(0.3, 0.75), (0.7, 1.0)]))
    return dict(color=c, rug=0.18, emision=c, emfuerza=n.mapa(n.var, 0, 1, 0.0, 6.0))


def m_sombra(n):
    """El interior oscuro que se ve por puertas y persianas."""
    return dict(color=n.tinte, rug=0.9)


class Cartagena:
    """Los materiales, listos para usar."""

    def __init__(self):
        self.enlucido = material('enlucido', m_enlucido, 0.007)
        self.blanco = material('blanco', m_blanco, 0.005)
        self.piedra = material('piedra', m_piedra, 0.008)
        self.labrada = material('piedra-labrada', m_piedra_lisa, 0.004)
        self.adoquin = material('adoquin', m_adoquin, 0.006)
        self.mx = material('madera-x', madera('X'), 0.0025)
        self.my = material('madera-y', madera('Y'), 0.0025)
        self.mz = material('madera-z', madera('Z'), 0.0025)
        self.teja = material('teja', m_teja, 0.002)
        self.hierro = material('hierro', m_hierro, 0.0015)
        self.bronce = material('bronce', m_bronce, 0.0015)
        self.vidrio = material('vidrio', m_vidrio, 0.002)
        self.sombra = material('sombra', m_sombra, 0.002)


def C(h):
    return hexa(h)[:3]


# ---------- Partes ----------
FRENTE = R('X', math.pi / 2)  # una figura plana (x, y) queda de pie mirando al frente (-Y)


def pared(m, mat, contorno, y0, y1, huecos=(), tinte=(1, 1, 1), M=None, **kw):
    """Figura en el plano (x, z) con grosor de y0 (frente) a y1 (atrás)."""
    M0 = T(0, (y0 + y1) / 2, 0) @ FRENTE
    m.poner(placa(contorno, abs(y1 - y0), huecos), mat, M0 if M is None else M @ M0, tinte=tinte, **kw)


def bloque(m, mat, x0, x1, y0, y1, z0, z1, bisel=0.0, M=None, **kw):
    M0 = T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    m.poner(caja(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), bisel, 2), mat, M0 if M is None else M @ M0, **kw)


def moldura(m, mat, contorno, perfil, M=None, **kw):
    """Cornisa alrededor de un contorno en planta: perfil = [(cuánto sale, z)…]."""
    def cont(d):
        pts = agrandar(contorno, d) if abs(d) > 1e-7 else list(contorno)
        area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
        return pts if area > 0 else pts[::-1]
    m.poner(poligonal(perfil, cont), mat, M, **kw)


def persianas(m, mat, fondo, x0, x1, z0, z1, y, n_, M, tinte, grosor=0.004, sale=0.011, recorte=None, luz=0.0, tinte_luz=None):
    """Celosía de tablillas inclinadas frente a un fondo (con luz si se quiere). recorte(z) → medio ancho."""
    cx = (x0 + x1) / 2
    for i in range(n_):
        z = z0 + (z1 - z0) * (i + 0.5) / n_
        w = (x1 - x0) if recorte is None else 2 * recorte(z)
        if w < 0.006:
            continue
        m.poner(caja(w, sale, grosor), mat, M @ T(cx, y, z) @ R('X', 0.62), tinte=tinte, var=rnd())


def farol(m, K, M, e=1.0, luz=0.85):
    """Farol de pared colonial: placa, brazo en voluta y farol de vidrio. Cuelga hacia -Y."""
    M = M @ S(e)
    m.poner(caja(0.02, 0.006, 0.05, 0.002, 1), K.hierro, M @ T(0, -0.003, 0))
    brazo = catmull([(0, -0.004, -0.014), (0, -0.026, -0.018), (0, -0.05, 0.0), (0, -0.056, 0.026), (0, -0.044, 0.036), (0, -0.036, 0.028)], 7)
    m.poner(tubo(brazo, 0.0032, 6), K.hierro, M)
    m.poner(tubo(catmull([(0, -0.004, 0.016), (0, -0.026, 0.03), (0, -0.05, 0.036)], 6), 0.0026, 6), K.hierro, M)
    F = M @ T(0, -0.054, -0.012)
    m.poner(cilindro(0.0022, 0.03, 6), K.hierro, F @ T(0, 0, 0.0))
    m.poner(torno([(0.004, 0.006), (0.0085, 0.002), (0.011, -0.004), (0.027, -0.016), (0.0285, -0.0185), (0, -0.0185)], 6, math.pi / 6), K.hierro, F, suave=False)
    m.poner(torno([(0.0155, -0.062), (0.023, -0.0185)], 6, math.pi / 6), K.vidrio, F, tinte=C('#ffcf7d'), var=luz, suave=False)
    m.poner(torno([(0, -0.076), (0.004, -0.0745), (0.006, -0.07), (0.013, -0.068), (0.0175, -0.0655), (0.0175, -0.062), (0.0155, -0.0605)], 6, math.pi / 6), K.hierro, F, suave=False)
    for i in range(6):
        a = math.pi / 6 + TAU * i / 6
        m.poner(tubo([(math.cos(a) * 0.016, math.sin(a) * 0.016, -0.063), (math.cos(a) * 0.0238, math.sin(a) * 0.0238, -0.018)], 0.0015, 4), K.hierro, F)
    return F @ Vector((0, 0, -0.042))


def octo(a, c):
    """Octágono con caras de medio ancho c a distancia a del centro (en sentido antihorario)."""
    return [(c, -a), (a, -c), (a, c), (c, a), (-c, a), (-a, c), (-a, -c), (-c, -a)]


def balaustre(h, r, seg=12):
    """Balaustre torneado."""
    p = [(0, 0), (r * 1.0, 0), (r * 1.0, h * 0.06), (r * 0.55, h * 0.09), (r * 0.62, h * 0.13), (r * 0.95, h * 0.27), (r * 1.0, h * 0.34), (r * 0.8, h * 0.44), (r * 0.48, h * 0.58),
         (r * 0.42, h * 0.68), (r * 0.7, h * 0.72), (r * 0.7, h * 0.755), (r * 0.42, h * 0.79), (r * 0.5, h * 0.87), (r * 0.95, h * 0.94), (r * 0.95, h), (0, h)]
    return torno(p, seg)
