# Regalitos (día 23): tres cajas de regalo, cada una en su archivo.
#   dorado:   caja de rayas negras y blancas con la tapa dorada que dice «Merry Christmas» (adelante y atrás), y un
#             moño grande de lazos rojos y dorados.
#   carmesi:  caja blanca con la cinta carmesí cruzada y su moño de satín, con las colitas sobre la tapa.
#   plateado: caja blanca con el filo azul en la tapa y un moño azul con bordes dorados.
#
#   blender -b --factory-startup --python tools/blender/regalos.py -- --cual=dorado [--vista]
#
# Frente hacia -Y y base en Z = 0; el juego las apila en giftPile (src/collection/pieces.js).
# Nodos: regalo-<cual> (lo horneado) · letrero (solo el dorado: el «Merry Christmas», con su propia textura).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tejidos import *
from materas import material_calcomania, calcomania_png, objeto_uv

CUAL = next((a.split('=', 1)[1] for a in ARGS if a.startswith('--cual=')), 'dorado')
NOMBRE = f'regalo-{CUAL}'
empezar(23)


# ---------- Materiales ----------
def m_papel(n):
    """Cartulina mate, con fibrita; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 90, 4, 0.6)
    c = n.mezcla(n.mapa(f, 0.3, 0.7, 0, 0.1), n.tinte, n.hsv(n.tinte, v=0.93))
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.8, 0.3, 0, 0.45), c, n.hsv(n.tinte, s=1.1, v=0.55))
    return dict(color=c, rug=0.62, altura=f, fuerza=0.0006)


def m_rayas(alto_raya):
    """Cartulina a rayas negras y blancas, de abajo hacia arriba."""
    def fn(n):
        p = n.pos
        x, y, z = n.sep(p)
        raya = n.mapa(n.mate('SINE', n.mate('MULTIPLY', z, math.pi / alto_raya)), -0.06, 0.06)
        c = n.mezcla(raya, '#f4f1ea', '#1d1b1c')
        f = n.ruido(p, 90, 4, 0.6)
        c = n.mezcla(n.mapa(f, 0.3, 0.7, 0, 0.08), c, n.hsv(c, v=0.9))
        c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.8, 0.3, 0, 0.45), c, n.hsv(c, s=1.1, v=0.55))
        return dict(color=c, rug=0.6, altura=f, fuerza=0.0006)
    return fn


def m_satin(rayas=None):
    """Cinta de satín, brillante y con sus vetas a lo largo; el color va en el tinte. rayas: color de los bordes
    (usa el atributo `tejido`: x de -1 a 1 a lo ancho de la cinta)."""
    def fn(n):
        p = n.pos
        veta = n.ruido(n.escala(p, (1, 1, 1)), 140, 2)
        c = n.mezcla(n.mapa(veta, 0.3, 0.7, 0, 0.18), n.tinte, n.hsv(n.tinte, s=1.05, v=1.25))
        if rayas:
            u = n.mate('ABSOLUTE', n.sep(n.atributo('tejido', 'Vector'))[0])
            borde = n.mate('MULTIPLY', n.mapa(u, 0.66, 0.7), n.mapa(u, 0.86, 0.82))
            c = n.mezcla(borde, c, rayas)
        c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.1, v=0.45))
        return dict(color=c, rug=n.mapa(veta, 0.3, 0.7, 0.2, 0.32), metal=0.15, altura=veta, fuerza=0.0004)
    return fn


m = MallaT(NOMBRE)


def caja_regalo(ancho, fondo, alto, alto_tapa, mat_base, mat_tapa, tinte_base=(1, 1, 1), tinte_tapa=(1, 1, 1), sale=0.007):
    """La caja (de 0 al borde de la tapa) y su tapa, un poquito más grande."""
    z0 = alto - alto_tapa
    m.poner(caja(ancho, fondo, z0 + 0.012, base=True), mat_base, tinte=tinte_base, var=0.2)
    m.poner(mover(caja(ancho + 2 * sale, fondo + 2 * sale, alto_tapa, base=True), T(0, 0, z0)), mat_tapa, tinte=tinte_tapa, var=0.2)


def cinta_c(P, lados, grosor=0.003, comba=0.0, cruz=6):
    """Como cinta(), y además las coordenadas a lo ancho (para las rayas de los bordes)."""
    v, f = cinta(P, lados, grosor, comba, cruz)
    c = []
    for i in range(len(P)):
        for s in (1, -1):
            for k in range(cruz + 1):
                u = -1 + 2 * k / cruz
                c.append((u if s > 0 else -u, i, 0.0))
    return v, f, c


def lazo(L, h, w, grosor=0.0032):
    """Un lazo de cinta: sale del centro, sube, da la vuelta y regresa (en el plano XZ, hacia +X). w: medio ancho."""
    P = catmull([(0, 0, 0), (0.28 * L, 0, 0.5 * h), (0.7 * L, 0, 0.98 * h), (L, 0, 0.62 * h), (0.92 * L, 0, 0.14 * h),
                 (0.5 * L, 0, 0.0), (0.06 * L, 0, 0.02 * h)], 6)
    n = len(P)
    lados = [Vector((0, w * (0.62 + 0.38 * math.sin(math.pi * i / (n - 1))), 0)) for i in range(n)]
    return cinta_c(P, lados, grosor, comba=w * 0.15, cruz=5)


def mono_pompon(centro, mat, tintes, w, capas):
    """Moño de lazos en estrella (como los de jalar): capas de (cuántos, largo, alto, elevación) de afuera hacia
    adentro."""
    k = 0
    for c, (n_, L, h, elev) in enumerate(capas):
        for i in range(n_):
            az = TAU * (i + 0.5 * (c % 2)) / n_ + rnd(-0.14, 0.14)
            M = T(*centro) @ R('Z', az) @ R('Y', -elev - rnd(-0.08, 0.08)) @ R('X', rnd(-0.15, 0.15))
            m.poner(mover_coords(lazo(L * rnd(0.92, 1.06), h, w), M), mat, tinte=tintes[k % len(tintes)], var=0.4)
            k += 1
    # el centro, apretadito
    m.poner(mover(esfera(w * 1.1, 1, 1, 0.75, 20, 12), T(*centro) @ T(0, 0, w * 0.5)), mat, tinte=tintes[0], var=0.4)


def colita(centro, hacia, largo, w, mat, tinte, z):
    """Cola de cinta acostada sobre la tapa, con su corte en V."""
    d = Vector(hacia).normalized()
    lado = Vector((-d.y, d.x, 0))
    P = [Vector(centro) + d * (largo * t) + lado * (0.012 * math.sin(t * 5)) for t in [i / 10 for i in range(11)]]
    for p in P:
        p.z = z
    v, f, c = cinta_c(P, [Vector((0, 0, 1)).cross(d) * w] * len(P), 0.0032, 0.0, 5)
    k = 12  # vértices por fila (cruz = 5)
    for j in range(k):
        u = -1 + 2 * (j if j <= 5 else k - 1 - j) / 5
        v[(len(P) - 1) * k + j] -= d * (w * 1.2 * (1 - abs(u)))
    m.poner((v, f, c), mat, tinte=tinte, var=0.5)


letrero = None
if CUAL == 'dorado':
    A, F, H_, HT = 0.42, 0.42, 0.38, 0.15
    PAPEL = material('papel', m_papel, 0.004)
    RAYAS = material('rayas', m_rayas(0.0275), 0.004)
    SATIN = material('satin', m_satin(), 0.0015)
    caja_regalo(A, F, H_, HT, RAYAS, PAPEL, tinte_tapa=C('#c29638'))
    mono_pompon((0, 0, H_ + 0.004), SATIN, [C('#d81e1e'), C('#f0c64a')], 0.036,
                [(9, 0.2, 0.1, 0.3), (7, 0.165, 0.095, 0.68), (5, 0.12, 0.085, 1.08)])
    # el «Merry Christmas» de adelante y de atrás
    im = calcomania_png('feliz')
    LET = material_calcomania('letrero', im, rug=0.5)
    P, f, uv = [], [], []
    ancho_, alto_, zc = 0.36, 0.09, H_ - HT / 2
    for s in (-1, 1):
        o = len(P)
        y = s * (F / 2 + 0.007 + 0.0012)
        for j in range(2):
            for i in range(2):
                P.append(Vector(((i - 0.5) * ancho_ * -s, y, zc + (j - 0.5) * alto_)))
                uv.append((i, j))
        f.append([o, o + 1, o + 3, o + 2])
    letrero = objeto_uv('letrero', P, f, uv, LET)
elif CUAL == 'carmesi':
    A, F, H_, HT, X_CRUCE, W_C = 0.5, 0.34, 0.17, 0.075, -0.06, 0.04
    PAPEL = material('papel', m_papel, 0.004)
    SATIN = material('satin', m_satin(), 0.0015)
    BLANCO, CARMESI = C('#f7f5f0'), C('#8e1426')
    caja_regalo(A, F, H_, HT, PAPEL, PAPEL, BLANCO, BLANCO)
    t_ = 0.003
    sale = 0.007
    # cinta a lo ancho (dando la vuelta por arriba y los lados) y a lo hondo (por arriba, adelante y atrás)
    for eje in ('x', 'y'):
        largo_ = A if eje == 'x' else F
        hondo_ = F if eje == 'x' else A
        M = T(X_CRUCE, 0, 0) if eje == 'y' else Matrix.Identity(4)
        giro = R('Z', math.pi / 2) if eje == 'y' else Matrix.Identity(4)
        encima = 0.0028 if eje == 'y' else 0.0  # la de a lo hondo pasa por encima de la otra
        piezas = [((largo_ + 2 * sale + 2 * t_, 2 * W_C, t_), (0, 0, H_ + t_ / 2 + encima))]
        for s in (-1, 1):
            piezas.append(((t_, 2 * W_C, HT), (s * (largo_ / 2 + sale + t_ / 2), 0, H_ - HT / 2)))
            piezas.append(((t_, 2 * W_C, H_ - HT), (s * (largo_ / 2 + t_ / 2), 0, (H_ - HT) / 2)))
            piezas.append(((sale + t_, 2 * W_C, t_), (s * (largo_ / 2 + (sale + t_) / 2), 0, H_ - HT - t_ / 2)))
        for (sx, sy, sz), (px, py, pz) in piezas:
            m.poner(mover(caja(sx, sy, sz), M @ giro @ T(px, py, pz)), SATIN, tinte=CARMESI, var=0.2)
    mono_pompon((X_CRUCE, 0, H_ + 0.006), SATIN, [CARMESI, mezclar(CARMESI, C('#b51d33'), 0.5)], 0.034,
                [(7, 0.135, 0.07, 0.3), (5, 0.115, 0.065, 0.8), (3, 0.088, 0.06, 1.2)])
    for hacia in ((-0.6, -1, 0), (0.7, -0.9, 0)):
        colita((X_CRUCE, -0.01, 0), hacia, 0.12, W_C * 0.85, SATIN, CARMESI, H_ + 0.0045)
elif CUAL == 'plateado':
    A, F, H_, HT = 0.46, 0.33, 0.15, 0.065
    PAPEL = material('papel', m_papel, 0.004)
    AZUL, ORO_ = C('#2948c9'), C('#e5c46a')
    SATIN = material('satin', m_satin(rayas=ORO_), 0.0015)

    def m_tapa(n):
        """Cartulina blanca con un filito azul abajo, en el borde de la tapa."""
        d = m_papel(n)
        z = n.sep(n.pos)[2]
        filo = n.mapa(z, H_ - HT + 0.0045, H_ - HT + 0.0035)
        d['color'] = n.mezcla(filo, d['color'], '#2f4fc4')
        return d
    TAPA = material('tapa', m_tapa, 0.004)
    caja_regalo(A, F, H_, HT, PAPEL, TAPA, C('#f6f5f2'), C('#f8f7f4'))
    mono_pompon((0, 0, H_ + 0.003), SATIN, [AZUL], 0.022, [(8, 0.12, 0.055, 0.25), (6, 0.1, 0.05, 0.75), (3, 0.075, 0.045, 1.2)])
    for hacia in ((-0.55, -1, 0), (0.65, -0.95, 0)):
        colita((0, -0.01, 0), hacia, 0.14, 0.022, SATIN, AZUL, H_ + 0.0035)
else:
    raise SystemExit(f'No conozco el regalo {CUAL}')

ob = m.objeto(35)
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.2), (0.6, 0.45), (2.6, 0.3)]
alto_v = H_ + 0.12
if VISTA:
    vistas(NOMBRE, alto_v, TOMAS, lado=640, muestras=32, centro=(0, 0, alto_v / 2), radio=max(A, alto_v) * 3.2)
else:
    desplegar([ob], 0.0015)
    guardar_blend(NOMBRE)
    if letrero:
        letrero.hide_render = True
    fin = hornear(NOMBRE, [ob], 2048 if CUAL == 'dorado' else 1024, luz=False, ao_dist=0.04, sombra=0.45)
    if letrero:
        letrero.hide_render = False
    poner_final([ob], fin)
    exportar(NOMBRE)
    vistas(f'{NOMBRE}-final', alto_v, TOMAS[:2], lado=640, muestras=48, centro=(0, 0, alto_v / 2), radio=max(A, alto_v) * 3.2)
