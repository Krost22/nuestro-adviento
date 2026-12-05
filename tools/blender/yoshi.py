# Yoshi: perrito pinscher canela, flaquito, con orejas grandes de puntas dobladas, ojos negros enormes y brillantes,
# hocico fino con nariz negra y su collar rojo con huesitos blancos (como en sus fotos). Figura chibi (como Mishy),
# sentado, con su huesito de juguete al lado. El pelaje se pinta punto por punto sobre la textura (función pintar).
# Nodos: cuerpo · cola (vacío) → cola-malla · pata-izq (hombro) → pata-izq-malla · juguete (vacío) → juguete-malla
#        cabeza (vacío en el cuello) → cabeza-malla, ojos-abiertos, ojos-cerrados, lengua,
#        oreja-izq y oreja-der (vacíos) → sus mallas
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from personajes import *

empezar(9)
LADO = 1024 if (RAPIDO or VISTA) else 2048
CUELLO = Vector((0, 0.0, 0.41))

# Qué parte es cada cosa (va en la variación de las caras y se lee al pintar)
P_CABEZA, P_OREJA, P_CUERPO, P_PATA_D, P_PATA_I, P_MUSLO, P_COLA, P_HOCICO, P_CLARO = [0.1 * (i + 1) for i in range(9)]

pelaje = bpy.data.images.new('pelaje', LADO, LADO, alpha=False)


def m_pelo(n):
    """Pelo corto y brillante de pinscher: casi liso, con hebras muy finas."""
    tx = n.nodo('ShaderNodeTexImage', interpolation='Closest')
    tx.image = pelaje
    p = n.pos
    f = n.ruido(n.escala(p, (1, 1, 0.3)), 210, 3, 0.6)
    g = n.ruido(p, 40, 3)
    c = n.mezcla(n.mapa(f, 0.35, 0.7, 0.1, 0), tx.outputs[0], n.hsv(tx.outputs[0], v=0.8))
    c = n.mezcla(n.mapa(n.ao(0.05, 10), 0.8, 0.25, 0, 0.45), c, n.hsv(tx.outputs[0], s=1.08, v=0.55))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.5, 0.42), altura=n.mate('ADD', f, n.mate('MULTIPLY', g, 0.4)), fuerza=0.0009)


PELO = material('pelo', m_pelo, 0.0)
LISO = material('liso', liso(0.32), 0.0)
NARIZ = material('nariz', liso(0.2, var=0.35, grano=140), 0.0)
OJO = material('ojo', liso(0.05, var=0.0, hueco=0.0), 0.0)
ROSA = material('rosa', liso(0.55, var=0.3, grano=50), 0.0)
LENGUA = material('lengua', liso(0.3, var=0.25, grano=70, hueco=0.2), 0.0)
CUERO = material('cuero', tela(380, 0.001, (0.5, 0.62)), 0.002)
METAL = material('metal', liso(0.22, 1.0, 0.15), 0.001)
HUESO = material('hueso', liso(0.5, var=0.2, grano=80), 0.0)
OJOS_XZ = [(-0.1, 0.585), (0.1, 0.585)]


def m_iris(n):
    """Ojo de perrito: casi negro, café oscuro en la orilla, con un brillo húmedo."""
    p = n.pos
    x, y, z = n.sep(p)
    d = None
    for (cx, cz) in OJOS_XZ:
        e = n.vec('LENGTH', n.comb(n.mate('DIVIDE', n.mate('SUBTRACT', x, cx), 0.055), 0, n.mate('DIVIDE', n.mate('SUBTRACT', z, cz), 0.058)))
        d = e if d is None else n.mate('MINIMUM', d, e)
    h = n.ruido(p, 80, 4)
    c = n.rampa(n.mate('ADD', d, n.mate('MULTIPLY', n.mate('SUBTRACT', h, 0.5), 0.2)), [(0.0, '#0b0807'), (0.5, '#140e0b'), (0.74, '#3a2418'), (0.9, '#24170f'), (1.0, '#0e0a08')])
    return dict(color=c, rug=0.04)


IRIS = material('iris', m_iris, 0.0)

# ---------- Cabeza: cabecita de manzana ----------
FILAS = [(0.4, 0.004, 0.004), (0.405, 0.07, 0.065), (0.42, 0.125, 0.112), (0.45, 0.175, 0.155), (0.49, 0.212, 0.182), (0.535, 0.232, 0.196), (0.58, 0.236, 0.2), (0.625, 0.226, 0.194), (0.67, 0.2, 0.178),
         (0.71, 0.158, 0.146), (0.738, 0.104, 0.1), (0.754, 0.045, 0.045), (0.758, 0.004, 0.004)]
CRANEO = apilada(FILAS, 96, 2.1, 84)
# Hocico: fino y un poquito caído, que sale del frente de la cara
BASE_HOC = Vector((0, -0.12, 0.5))
ANG = math.pi / 2 + 0.2
M_HOC = T(*BASE_HOC) @ R('X', ANG)
L_HOC = 0.19
HOC = mover(apilada([(0.0, 0.084, 0.076), (0.05, 0.076, 0.068), (0.09, 0.064, 0.057), (0.125, 0.052, 0.047), (0.155, 0.042, 0.039), (0.175, 0.033, 0.031), (0.186, 0.02, 0.019), (0.19, 0.004, 0.004)], 64, 2.0, 44), M_HOC)
PUNTA = M_HOC @ Vector((0, 0, L_HOC))
ADELANTE = (M_HOC.to_3x3() @ Vector((0, 0, 1))).normalized()
ARRIBA_H = (M_HOC.to_3x3() @ Vector((0, 1, 0))).normalized()
MOFLETES = [mover(esfera(1, 0.036, 0.06, 0.03, 30, 18), T(s * 0.04, -0.215, 0.462) @ R('Z', -s * 0.3)) for s in (-1, 1)]
BARBILLA = mover(esfera(1, 0.034, 0.055, 0.022, 26, 16), T(0, -0.225, 0.432))
cab = Malla('cabeza-malla')
cab.poner(CRANEO, PELO, var=P_CABEZA)
cab.poner(HOC, PELO, var=P_HOCICO)
for q in (*MOFLETES, BARBILLA):
    cab.poner(q, PELO, var=P_CLARO)
cara = Cara(CRANEO)
hocico = Cara(juntar(HOC, *MOFLETES, BARBILLA))
LINEA = C('#24160f')
# Nariz negra brillante, con sus fosas
NZ = PUNTA - ADELANTE * 0.006 + ARRIBA_H * 0.008
MN = T(*NZ) @ R('X', ANG - math.pi / 2)
cab.poner(esfera(1, 0.034, 0.024, 0.025, 30, 20), NARIZ, MN, tinte=C('#1b1514'))
cab.poner(esfera(1, 0.026, 0.012, 0.012, 22, 14), NARIZ, MN @ T(0, -0.012, 0.012), tinte=C('#3a302c'))
for s in (-1, 1):
    cab.poner(esfera(1, 0.0085, 0.006, 0.0055, 14, 10), NARIZ, MN @ T(s * 0.012, -0.021, -0.002) @ R('Z', s * 0.5), tinte=C('#050404'))
# boquita: la rayita de la nariz para abajo y la sonrisa
for s in (-1, 1):
    cab.poner(hocico.linea([(0, 0.447), (s * 0.003, 0.432), (s * 0.017, 0.421), (s * 0.038, 0.423), (s * 0.056, 0.433)], 0.0032, 0.0006, 7, 8, 0.5), LISO, tinte=LINEA)
    for (dx, dz) in ((0.028, 0.462), (0.042, 0.456), (0.034, 0.449)):  # puntitos de los bigotes
        q, nn = hocico.en(s * dx, dz)
        cab.poner(esfera(1, 0.0028, 0.0014, 0.0028, 10, 6), LISO, T(*q), tinte=C('#6a4128'))
# delineado del ojo, siempre presente
for i, (x, z) in enumerate(OJOS_XZ):
    cab.poner(cara.calca(ovalo(x, z, 0.0585, 0.0615, 52, 2.0), 0.0012, 0.002, 8), LISO, tinte=LINEA)

ab = Malla('ojos-abiertos')
ce = Malla('ojos-cerrados')
for i, (x, z) in enumerate(OJOS_XZ):
    s = -1 if i == 0 else 1
    rx, rz = 0.053, 0.0565
    domo = lambda a, b: 0.003 + 0.0085 * max(0.0, 1 - ((a - x) / rx) ** 2 - ((b - z) / rz) ** 2)
    ab.poner(cara.calca(ovalo(x, z, rx, rz, 52, 2.0), borde=0.004, fn=domo, anillos=12), IRIS)
    # brillos: uno grande arriba hacia afuera, uno chico abajo y una medialuna de reflejo
    ab.poner(cara.calca(ovalo(x - s * 0.016, z + 0.02, 0.0145, 0.016, 30), borde=0.0006, fn=lambda a, b: domo(a, b) + 0.0012, anillos=5), OJO, tinte=C('#ffffff'))
    ab.poner(cara.calca(ovalo(x + s * 0.017, z - 0.024, 0.0065, 0.0072, 20), borde=0.0006, fn=lambda a, b: domo(a, b) + 0.0012, anillos=4), OJO, tinte=C('#fbf6ef'))
    ab.poner(cara.calca(ovalo(x + s * 0.02, z + 0.012, 0.004, 0.0055, 16), borde=0.0006, fn=lambda a, b: domo(a, b) + 0.0012, anillos=3), OJO, tinte=C('#c9b8aa'))
    # párpado de arriba fino (mirada atenta, como en las fotos)
    ab.poner(cara.linea([(x + 0.058 * math.cos(math.radians(a)), z + 0.0615 * math.sin(math.radians(a))) for a in range(28, 153, 12)], 0.0042, 0.003, 3, 8, 0.3), LISO, tinte=LINEA)
    # párpado cerrado: del color del pelo, con su arquito feliz
    ce.poner(cara.calca(ovalo(x, z, 0.068, 0.072, 56, 2.0), borde=0.004, fn=lambda a, b: 0.0005 + 0.012 * max(0.0, 1 - ((a - x) / 0.068) ** 2 - ((b - z) / 0.072) ** 2) ** 0.55, anillos=16), PELO, var=P_CABEZA)
    ar = [(x - 0.05, z - 0.014), (x - 0.036, z + 0.008), (x - 0.012, z + 0.021), (x + 0.012, z + 0.021), (x + 0.036, z + 0.008), (x + 0.05, z - 0.014)]
    ce.poner(cara.linea(ar, 0.0056, 0.0115, 7, 9, 0.5), LISO, tinte=LINEA)

# Lengüita (se asoma cuando está feliz)
le = Malla('lengua')
QL, NL = hocico.en(0, 0.425)
le.poner(mover(esfera(1, 0.024, 0.014, 0.038, 28, 18), T(QL.x, QL.y + 0.012, QL.z - 0.026) @ R('X', 0.35)), LENGUA, tinte=C('#ef7d8f'))
le.poner(tubo([(QL.x, QL.y - 0.0, QL.z - 0.005), (QL.x, QL.y - 0.003, QL.z - 0.03), (QL.x, QL.y + 0.0, QL.z - 0.056)], [0.0016, 0.0022, 0.0012], 6), LENGUA, tinte=C('#c95468'))

e_cab = vacio('cabeza', CUELLO)


def colgar(m, padre, pivote, rel=Vector()):
    ob = m.objeto(60, padre, pivote)
    ob.location = rel
    return ob


# ---------- Orejas: grandes, paradas, con la punta doblada hacia adelante ----------
orejas = []
for s, nombre in ((-1, 'oreja-der'), (1, 'oreja-izq')):
    O = Vector((s * 0.15, 0.0, 0.68))
    m = Malla(nombre + '-malla')
    # la cara de la oreja mira al frente; donde se dobla, la solapa queda mirando hacia arriba
    def frente(p, s=s):
        w = suave((0.004 - p.y) / 0.1)
        return Vector((s * 0.35, -1, 0.05)).normalized().lerp(Vector((s * 0.25, -0.35, 1)).normalized(), w).normalized()
    eje = [(s * 0.135, 0.016, 0.655), (s * 0.165, 0.012, 0.72), (s * 0.2, 0.006, 0.785), (s * 0.232, -0.004, 0.835), (s * 0.252, -0.026, 0.865), (s * 0.264, -0.06, 0.866), (s * 0.27, -0.092, 0.846), (s * 0.272, -0.112, 0.826)]
    m.poner(mechon(eje, [0.118, 0.118, 0.104, 0.084, 0.07, 0.056, 0.036, 0.004], [0.024, 0.021, 0.017, 0.014, 0.012, 0.01, 0.008, 0.003], frente, 32, 8, 1, 0.0), PELO, var=P_OREJA)
    # por dentro: piel rosadita (solo hasta el doblez) con pelito claro en la orilla
    eje2 = [(s * 0.142, -0.012, 0.668), (s * 0.17, -0.016, 0.728), (s * 0.202, -0.022, 0.785), (s * 0.228, -0.03, 0.826), (s * 0.244, -0.04, 0.846)]
    m.poner(mechon(eje2, [0.07, 0.082, 0.07, 0.05, 0.006], [0.007, 0.0075, 0.0065, 0.005, 0.002], frente, 26, 7, 1, 0.0), ROSA, tinte=C('#d0977c'))
    e = vacio(nombre, O - CUELLO, e_cab)
    orejas.append(colgar(m, e, O))
ob_cab = colgar(cab, e_cab, CUELLO)
ob_ab = colgar(ab, e_cab, CUELLO)
ob_ce = colgar(ce, e_cab, CUELLO)
ob_le = colgar(le, e_cab, CUELLO)

# ---------- Cuerpo: sentado, flaquito y con el pecho alto ----------
CY = lambda z: 0.06 - 0.12 * z
cu = Malla('cuerpo')
CUERPO = [(0.0, 0.16, 0.16), (0.006, 0.18, 0.18), (0.03, 0.2, 0.2), (0.08, 0.208, 0.208), (0.13, 0.2, 0.202), (0.18, 0.18, 0.19), (0.23, 0.155, 0.172), (0.28, 0.13, 0.152), (0.33, 0.11, 0.132), (0.375, 0.098, 0.115), (0.43, 0.09, 0.1)]
cu.poner(apilada(CUERPO, 96, 2.05, 70, CY), PELO, var=P_CUERPO)
for s in (-1, 1):
    cu.poner(esfera(1, 0.066, 0.125, 0.105, 40, 26), PELO, T(s * 0.16, 0.06, 0.105) @ R('Z', s * 0.2), var=P_MUSLO)
    # patita de atrás, larga y fina, apoyada adelante del muslo
    MP = T(s * 0.175, -0.09, 0.0) @ R('Z', s * 0.18)
    cu.poner(apilada([(0.0, 0.026, 0.05), (0.006, 0.034, 0.06), (0.02, 0.038, 0.064), (0.036, 0.034, 0.058), (0.048, 0.024, 0.04), (0.054, 0.006, 0.014)], 36, 2.2, 22), PELO, MP, var=P_CLARO)
    for dx in (-0.012, 0.0, 0.012):  # uñitas
        cu.poner(esfera(1, 0.0042, 0.006, 0.0035, 10, 8), LISO, MP @ T(dx, -0.062, 0.006), tinte=C('#2b211c'))


def delantera(m, s, var):
    P = [(s * 0.062, 0.015, 0.36), (s * 0.075, -0.035, 0.31), (s * 0.08, -0.09, 0.235), (s * 0.078, -0.13, 0.15), (s * 0.075, -0.145, 0.07), (s * 0.075, -0.147, 0.02)]
    tb, _ = extremidad(P, [0.006, 0.046, 0.046, 0.036, 0.03, 0.028], 0, 36, 8)
    m.poner(tb, PELO, var=var)
    MP = T(s * 0.075, -0.16, 0.0) @ R('Z', s * 0.05)
    m.poner(apilada([(0.0, 0.026, 0.034), (0.006, 0.036, 0.044), (0.02, 0.04, 0.048), (0.036, 0.036, 0.042), (0.05, 0.027, 0.03), (0.06, 0.006, 0.006)], 40, 2.15, 26), PELO, MP, var=var)
    for dx in (-0.017, -0.0058, 0.0058, 0.017):  # deditos y uñitas negras
        m.poner(tubo([MP @ Vector((dx, -0.045, 0.004)), MP @ Vector((dx, -0.044, 0.022)), MP @ Vector((dx * 0.95, -0.036, 0.036))], [0.0012, 0.0022, 0.0012], 6), LISO, tinte=C('#9a6a42'))
        m.poner(esfera(1, 0.0038, 0.0055, 0.0032, 10, 8), LISO, MP @ T(dx, -0.047, 0.005), tinte=C('#2b211c'))


delantera(cu, -1, P_PATA_D)
HOMBRO = Vector((0.085, -0.05, 0.3))
pi = Malla('pata-izq-malla')
delantera(pi, 1, P_PATA_I)
e_pi = vacio('pata-izq', HOMBRO)
ob_pi = colgar(pi, e_pi, HOMBRO)

# ---------- Collar rojo con huesitos blancos y su hebilla ----------
ZC = 0.392
WC, DC = tabla([(z, w) for z, w, d in CUERPO], ZC), tabla([(z, d) for z, w, d in CUERPO], ZC)


def contorno_collar(d):
    return [(math.cos(TAU * i / 72) * (WC + d), CY(ZC) + math.sin(TAU * i / 72) * (DC + d)) for i in range(72)]


ROJO = C('#c4202c')
cu.poner(poligonal([(-0.006, ZC - 0.019), (0.009, ZC - 0.019), (0.0135, ZC - 0.014), (0.015, ZC), (0.0135, ZC + 0.014), (0.009, ZC + 0.019), (-0.006, ZC + 0.019)], contorno_collar), CUERO, tinte=ROJO)
for k in range(13):  # huesitos estampados, por delante y a los lados
    phi = -math.pi / 2 + (k - 6) * 0.36
    px, py = math.cos(phi) * (WC + 0.0152), CY(ZC) + math.sin(phi) * (DC + 0.0152)
    MB = T(px, py, ZC + (0.004 if k % 2 else -0.004)) @ R('Z', phi + math.pi / 2) @ R('X', math.pi / 2) @ R('Z', 0.35 * (1 if k % 2 else -1))
    cu.poner(caja(0.014, 0.0036, 0.0012, 0.0006, 1), LISO, MB, tinte=C('#f6f1ea'))
    for (bx, by) in ((-0.0072, -0.0026), (-0.0072, 0.0026), (0.0072, -0.0026), (0.0072, 0.0026)):
        cu.poner(esfera(1, 0.0031, 0.0031, 0.0007, 12, 6), LISO, MB @ T(bx, by, 0), tinte=C('#f6f1ea'))
# hebilla negra al lado y la argolla con su plaquita en forma de hueso
phi = -math.pi / 2 + 1.35
MH = T(math.cos(phi) * (WC + 0.017), CY(ZC) + math.sin(phi) * (DC + 0.017), ZC) @ R('Z', phi + math.pi / 2) @ R('X', math.pi / 2)
cu.poner(caja(0.03, 0.036, 0.006, 0.002, 2), LISO, MH, tinte=C('#1d1b1c'))
cu.poner(caja(0.018, 0.026, 0.0062, 0.0015, 2), LISO, MH @ T(0, 0, 0.0008), tinte=C('#3b3739'))
YF = CY(ZC) - DC - 0.016
cu.poner(mover(anillo(0.009, 0.0022, 22, 7), T(0, YF - 0.002, ZC - 0.02) @ R('Y', math.pi / 2)), METAL, tinte=C('#d9d2c4'))
PLACA = T(0, YF - 0.008, ZC - 0.05) @ R('X', math.pi / 2 - 0.15)
for (bx, by) in ((-0.016, -0.006), (-0.016, 0.006), (0.016, -0.006), (0.016, 0.006)):
    cu.poner(esfera(1, 0.0078, 0.0078, 0.0028, 20, 10), METAL, PLACA @ T(bx, by, 0), tinte=C('#e8c66a'))
cu.poner(caja(0.034, 0.011, 0.0048, 0.0015, 2), METAL, PLACA, tinte=C('#e8c66a'))
ob_cu = cu.objeto(60)

# ---------- Cola: fina, parada y con la puntica curva ----------
BASE_COLA = Vector((0.0, 0.2, 0.085))
EJE_COLA = catmull([(0.0, 0.17, 0.07), (0.0, 0.235, 0.09), (0.01, 0.285, 0.14), (0.02, 0.31, 0.21), (0.03, 0.31, 0.28), (0.045, 0.29, 0.34), (0.065, 0.262, 0.375)], 10)
nc = len(EJE_COLA)
rc = [0.034 - 0.022 * (i / (nc - 1)) for i in range(nc)]
for k in range(6):  # punta redonda
    rc[-1 - k] = rc[-1 - k] * math.sin(math.acos(max(0, 1 - (k + 0.4) / 6)))
co = Malla('cola-malla')
co.poner(tubo(EJE_COLA, rc, 26), PELO, var=P_COLA)
e_co = vacio('cola', BASE_COLA)
ob_co = colgar(co, e_co, BASE_COLA)

# ---------- Su huesito de juguete ----------
OJ = Vector((-0.27, -0.17, 0.0))
ju = Malla('juguete-malla')
MJ = T(*OJ) @ R('Z', 0.55)
ju.poner(mover(cilindro(0.016, 0.1, 24), T(0, 0, 0.0) @ T(-0.05, 0, 0.018) @ R('Y', math.pi / 2)), HUESO, MJ, tinte=C('#f3e6cf'))
for bx in (-0.05, 0.05):
    for by in (-0.014, 0.014):
        ju.poner(esfera(0.021, seg=22, an=14), HUESO, MJ @ T(bx, by, 0.02), tinte=C('#f6ead6'))
ju.poner(mover(anillo(0.0172, 0.0035, 28, 8), T(0, 0, 0.018) @ R('Y', math.pi / 2)), HUESO, MJ, tinte=C('#e2477f'))  # cintita rosada
e_ju = vacio('juguete', OJ)
ob_ju = colgar(ju, e_ju, OJ)

TODO = [ob_cab, ob_ab, ob_ce, ob_le, *orejas, ob_cu, ob_pi, ob_co, ob_ju]
print('triangulos', triangulos(), flush=True)
desplegar(TODO, 0.0014)


# ---------- El pelaje ----------
def pintar():
    POS, VAR, HAY = mapa_posicion(TODO, LADO)
    sel = HAY
    P_ = POS[sel].astype(np.float64)
    parte = np.round(VAR[sel] * 10).astype(int)  # 1 cabeza, 2 oreja, 3 cuerpo, 4 y 5 patas, 6 muslo, 7 cola, 8 hocico, 9 claro
    x, y, z = P_[:, 0], P_[:, 1], P_[:, 2]
    ax = np.abs(x)
    n1, n2, n3 = fbm(P_, 9, 3, 1), fbm(P_, 22, 3, 5), fbm(P_ * np.array([1, 1, 0.25]), 140, 2, 9)
    # Canela de las fotos (con la luz compensada): rojizo dorado, más oscuro en el lomo y más claro en el pecho
    BASE, OSC, CLARO, CREMA = rgb('#b3713a'), rgb('#7e4720'), rgb('#cf9358'), rgb('#e3bb8a')
    col = np.repeat(BASE[None], len(P_), 0)

    def mez(m, c):
        nonlocal col
        m = np.clip(m, 0, 1)[:, None]
        col = col * (1 - m) + c * m
    en = lambda *ids: np.isin(parte, ids).astype(np.float64)
    vello = en(1, 2, 3, 4, 5, 6, 7, 8, 9)
    mez(vello * escalon(n1, 0.45, 0.75) * 0.25, CLARO)
    mez(vello * escalon(n1, 0.45, 0.2) * 0.2, OSC)

    # ----- Cabeza: coronilla un poco más oscura, carita clara alrededor de los ojos y debajo -----
    c = en(1)
    fr = escalon(y, 0.0, -0.08)
    mez(c * escalon(z + (n2 - 0.5) * 0.04, 0.66, 0.74) * escalon(y, -0.05, 0.05) * 0.45, OSC)
    mez(c * fr * escalon(z, 0.53, 0.47) * 0.6, CLARO)
    d_ojo = np.hypot((ax - 0.1) / 0.085, (z - 0.582) / 0.09)
    mez(c * fr * escalon(d_ojo, 1.15, 0.9) * escalon(z, 0.6, 0.54) * 0.45, CREMA)
    mez(c * escalon(z, 0.47, 0.43), CREMA)  # debajo de la quijada

    # ----- Hocico: más oscurito arriba (el puente), crema en los labios y la barbilla -----
    h = en(8)
    mez(h * 0.35, rgb('#a7652f'))
    lab = escalon(z + (n2 - 0.5) * 0.012, 0.472, 0.452)
    mez(h * lab * 0.85, CREMA)
    mez(h * escalon(ax, 0.03, 0.0) * escalon(z, 0.49, 0.52) * 0.45, rgb('#8b5126'))
    mez(en(9) * 0.75, CREMA)
    mez(en(9) * escalon(z, 0.47, 0.5) * 0.5, CLARO)

    # ----- Orejas: la orilla un poco más oscura y la punta tostada -----
    o_ = en(2)
    mez(o_ * escalon(z, 0.8, 0.88) * 0.45, OSC)
    mez(o_ * escalon(y, -0.01, 0.02) * 0.35, rgb('#8d5228'))

    # ----- Cuerpo: lomo tostado, pecho y barriga crema -----
    b = en(3)
    cy = 0.06 - 0.12 * z
    fi = np.abs(np.arctan2(x, -(y - cy)))  # 0 al frente, pi en el lomo
    mez(b * escalon(fi + (n1 - 0.5) * 0.5, 1.8, 2.8) * 0.55, OSC)
    pecho = escalon(fi + (n2 - 0.5) * 0.3, 0.85, 0.35)
    mez(b * pecho * 0.75, CREMA)
    mez(b * escalon(z, 0.06, 0.0) * 0.4, CLARO)
    # muslos: tostados por fuera y claritos por dentro
    m_ = en(6)
    mez(m_ * escalon(ax, 0.17, 0.215) * 0.35, OSC)
    mez(m_ * escalon(y + (n2 - 0.5) * 0.05, -0.02, -0.07) * escalon(z, 0.12, 0.04) * 0.6, CREMA)
    # ----- Patas delanteras: claritas por delante, más cálidas abajo -----
    for ident, sg in ((4, -1), (5, 1)):
        m = en(ident)
        mez(m * escalon(y, -0.08, -0.16) * 0.5, CREMA)
        mez(m * escalon(z, 0.06, 0.0) * 0.4, CLARO)
        mez(m * escalon(sg * x, 0.06, 0.045) * 0.5, CREMA)
    # ----- Cola: tostada arriba, crema por debajo -----
    k = en(7)
    mez(k * escalon(z, 0.3, 0.37) * 0.4, OSC)
    # hebritas finas
    col = col * (0.95 + 0.1 * n3[:, None])
    img = np.ones((LADO, LADO, 4), dtype=np.float32)
    lleno = np.zeros((LADO, LADO, 3))
    lleno[sel] = np.clip(col, 0, 1)
    img[..., :3] = rellenar(lleno, sel.copy(), 3)
    guardar_imagen(pelaje, img)


pintar()
TOMAS = [(0.0, 0.06), (0.75, 0.15), (-0.75, 0.15), (math.pi, 0.15)]
if VISTA:
    ob_ce.hide_render = True
    ob_le.hide_render = True
    vistas('yoshi', 0.95, TOMAS, centro=(0.0, 0.0, 0.46), radio=1.85, tono='Standard', fondo='#f2e9ec')
    vistas('yoshi-cara', 0.95, [(0.0, 0.03), (0.9, 0.05)], centro=(0, -0.05, 0.6), radio=1.1, tono='Standard', fondo='#f2e9ec')
    ob_ce.hide_render, ob_ab.hide_render, ob_le.hide_render = False, True, False
    vistas('yoshi-feliz', 0.95, [(0.2, 0.05)], centro=(0, -0.05, 0.6), radio=1.1, tono='Standard', fondo='#f2e9ec')
else:
    guardar_blend('yoshi')
    # los párpados cerrados y la lengua no deben oscurecer lo de abajo: se hornean lejos y después vuelven a su sitio
    ob_ce.location.x += 6
    ob_le.location.x += 8
    ob_pi.location.y -= 0.2  # la pata se levanta: que no deje pintada su sombra en el pecho
    fin = hornear('yoshi', TODO, LADO, luz=False, ao_dist=0.14, sombra=0.25)
    ob_ce.location.x -= 6
    ob_le.location.x -= 8
    ob_pi.location.y += 0.2
    poner_final(TODO, fin)
    exportar('yoshi')
    ob_ce.hide_render = True
    ob_le.hide_render = True
    vistas('yoshi-final', 0.95, TOMAS, centro=(0.0, 0.0, 0.46), radio=1.85, tono='Standard', fondo='#f2e9ec')
    vistas('yoshi-final-cara', 0.95, [(0.0, 0.03)], centro=(0, -0.05, 0.6), radio=1.1, tono='Standard', fondo='#f2e9ec')
