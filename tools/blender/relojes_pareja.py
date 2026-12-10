# Relojes de pareja (día 13): dos relojes redondos de pie sobre su correa, mirándose un poquito.
# El de la izquierda: caja plateada y correa blanca. El de la derecha: caja de oro rosa y correa lila.
# Las pantallas son de vidrio negro: el juego les prende encima el aro, el pulso y el corazón.
# Al terminar imprime dónde quedó el centro de cada pantalla y hacia dónde mira (para coupleWatches en pieces.js).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(13)
R_CAJA = 0.2       # radio de la caja
G_CAJA = 0.085     # grosor de la caja (hacia atrás)
Z_C = 0.212        # altura del centro de la pantalla
ANCHO = 0.17       # ancho de la correa (vertical)
GROSOR = 0.022     # grosor de la correa
AX, BY = 0.27, 0.3  # media anchura y media profundidad del aro que forma la correa
X_REL, GIRO = 0.42, 0.42  # dónde va cada reloj y cuánto mira hacia el otro


# ---------- Materiales ----------
def m_silicona(n):
    """Correa de silicona mate con textura fina; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 420, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.96), n.hsv(n.tinte, s=0.95, v=1.02))
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.2, v=0.55))
    return dict(color=c, rug=0.62, altura=f, fuerza=0.0002)


def m_pantalla(n):
    """Vidrio negro con un aro de marcas tenue (el reloj apagado)."""
    p = n.pos
    x, y, z = n.sep(p)
    return dict(color='#07080b', rug=0.06, metal=0.0)


def m_caja(n):
    """Metal cepillado; el color va en el tinte."""
    p = n.pos
    f = n.ruido(n.escala(p, (1, 1, 30)), 60, 2)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.9), n.hsv(n.tinte, v=1.06))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.2, 0.3), metal=1.0, altura=f, fuerza=0.0002)


def m_marcas(n):
    return dict(color='#3a3d46', rug=0.35, metal=0.0)


SILICONA = material('silicona', m_silicona, 0.004)
PANTALLA = material('pantalla', m_pantalla, 0.0)
CAJA = material('caja', m_caja, 0.0025)
MARCAS = material('marcas', m_marcas, 0.0)
NEGRO = material('negro', liso(0.55, 0.0, 0.1), 0.002)


# ---------- Un reloj ----------
def reloj(m, M, correa, metal, letra_corona=1):
    """Reloj con la pantalla mirando a -Y, centrada en (0, 0, Z_C). La correa forma un aro hacia atrás."""
    # Caja: cilindro con bisel, mirando a -Y
    perfil = [(0, G_CAJA), (R_CAJA * 0.72, G_CAJA + 0.004), (R_CAJA * 0.93, G_CAJA * 0.62), (R_CAJA, G_CAJA * 0.3), (R_CAJA * 1.0, 0.0),
              (R_CAJA * 0.985, -0.006), (R_CAJA * 0.9, -0.012), (R_CAJA * 0.86, -0.008)]
    MZ = M @ T(0, 0, Z_C) @ R('X', -math.pi / 2)  # el eje del torno (Z) pasa a mirar hacia +Y (la espalda del reloj)
    m.poner(torno(perfil, 64), CAJA, MZ, tinte=metal, var=0.4)
    # bisel: un aro alrededor del vidrio
    m.poner(torno([(R_CAJA * 0.82, -0.008), (R_CAJA * 0.88, -0.016), (R_CAJA * 0.95, -0.014), (R_CAJA * 0.99, -0.004), (R_CAJA * 0.86, -0.004)], 64), CAJA, MZ, tinte=metal, var=0.7)
    # pantalla: vidrio apenas abombado
    m.poner(torno([(R_CAJA * 0.84, -0.012), (R_CAJA * 0.6, -0.019), (0, -0.021)], 64), PANTALLA, MZ)
    # marcas de las horas (muy tenues, como con la pantalla apagada)
    for i in range(12):
        a = TAU * i / 12
        L = 0.022 if i % 3 == 0 else 0.012
        m.poner(caja(0.004, 0.0012, L), MARCAS, MZ @ R('Z', a) @ T(0, R_CAJA * 0.72, -0.0215) @ R('X', math.pi / 2))
    # corona y botón: arriba y abajo a la derecha (a los lados va la correa)
    for a, r_, L_ in ((0.95, 0.022, 0.03), (-0.95, 0.016, 0.022)):
        d = Vector((math.cos(a), 0, math.sin(a)))
        m.poner(cilindro(r_, L_, 18, bisel=0.004), CAJA, M @ T(0, 0.03, Z_C) @ T(*(d * (R_CAJA - 0.01))) @ R('Y', math.pi / 2 - a), tinte=metal, var=0.2)
    # sensor de atrás
    m.poner(torno([(0, G_CAJA + 0.012), (0.09, G_CAJA + 0.01), (0.12, G_CAJA + 0.004), (0.13, G_CAJA - 0.004)], 40), NEGRO, MZ, tinte=(1, 1, 1))

    # Correa: un aro horizontal (vista desde arriba es un óvalo), de la oreja derecha a la izquierda por detrás.
    cy = G_CAJA * 0.5 + BY - 0.06
    P, L = [], []
    pasos = 96
    for i in range(pasos + 1):
        t = i / pasos
        a = -math.pi / 2 + 0.5 + t * (TAU - 1.0)   # deja libre el frente (ahí está la caja)
        x = math.cos(a) * AX
        y = cy + math.sin(a) * BY
        P.append(Vector((x, y, Z_C)))
        L.append(Vector((0, 0, ANCHO / 2)))
    # las puntas se meten en las orejas de la caja
    P = [Vector((R_CAJA * 0.78, 0.02, Z_C))] + P + [Vector((-R_CAJA * 0.78, 0.02, Z_C))]
    L = [L[0]] + L + [L[0]]
    P = catmull(P, 2)
    L = [Vector((0, 0, ANCHO / 2))] * len(P)
    m.poner(cinta(P, L, GROSOR, 0.0, 4), SILICONA, M, tinte=correa, var=0.3)
    # hebilla atrás (con su pasador) y la presilla
    atras = Vector((0, cy + BY, Z_C))
    MB = M @ T(atras.x, atras.y + 0.012, atras.z)
    hebilla = [(-0.03, -ANCHO * 0.56), (0.03, -ANCHO * 0.56), (0.03, ANCHO * 0.56), (-0.03, ANCHO * 0.56)]
    hueco = [(-0.017, -ANCHO * 0.47), (0.017, -ANCHO * 0.47), (0.017, ANCHO * 0.47), (-0.017, ANCHO * 0.47)]
    m.poner(placa(hebilla, 0.009, [hueco]), CAJA, MB @ R('X', math.pi / 2) @ R('Z', math.pi / 2), tinte=metal, var=0.5)
    m.poner(caja(0.006, 0.006, ANCHO * 0.9, 0.002), CAJA, MB @ T(0.0, 0.004, 0), tinte=metal, var=0.6)
    m.poner(caja(0.034, GROSOR * 2.2, ANCHO * 1.08, 0.006), SILICONA, M @ T(0.09, cy + BY - 0.008, Z_C) @ R('Z', -0.32), tinte=correa, var=0.6)
    # huequitos de la correa
    for i in range(5):
        a = -math.pi / 2 + 0.5 + (0.62 + i * 0.045) * (TAU - 1.0)
        x, y = math.cos(a) * (AX + GROSOR * 0.6), cy + math.sin(a) * (BY + GROSOR * 0.6)
        m.poner(esfera(0.009, 0.6, 1.0, 1.0, 10, 6), NEGRO, M @ T(x, y, Z_C) @ R('Z', a), tinte=(0.35, 0.35, 0.35))


m = Malla('relojes')
MA = T(-X_REL, 0, 0) @ R('Z', GIRO)    # el blanco, mirando un poco hacia la derecha
MB_ = T(X_REL, 0, 0) @ R('Z', -GIRO)   # el lila, mirando un poco hacia la izquierda
reloj(m, MA, C('#f1f1f3'), C('#dfe3e8'))
reloj(m, MB_, C('#cdb6e6'), C('#e6b3a1'))
ob = m.objeto(40)

# Centro de cada pantalla y su normal, en coordenadas del archivo glTF (x, z, -y)
for nombre, M_ in (('blanco', MA), ('lila', MB_)):
    c = M_ @ Vector((0, -0.021, Z_C))
    nrm = (M_.to_3x3() @ Vector((0, -1, 0))).normalized()
    print(f'PANTALLA {nombre}: [{c.x:.3f}, {c.z:.3f}, {-c.y:.3f}] normal [{nrm.x:.3f}, {nrm.z:.3f}, {-nrm.y:.3f}]', flush=True)
print('triangulos', triangulos(), flush=True)

TOMAS = [(-0.2, 0.25), (0.55, 0.4), (2.8, 0.35)]
if VISTA:
    vistas('relojes', 0.45, TOMAS, lado=640, muestras=48, centro=(0, 0.1, 0.2), radio=2.6)
else:
    desplegar([ob], 0.0015)
    guardar_blend('relojes-pareja')
    fin = hornear('relojes-pareja', [ob], 2048, luz=False, ao_dist=0.05, sombra=0.4)
    poner_final([ob], fin)
    exportar('relojes-pareja')
    vistas('relojes-final', 0.45, TOMAS, lado=640, muestras=48, centro=(0, 0.1, 0.2), radio=2.6)
