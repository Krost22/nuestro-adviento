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
OJOS_XZ = [(-0.097, 0.588), (0.097, 0.588)]


def m_iris(n):
    """Ojo de perrito: casi negro, café oscuro en la orilla, con un brillo húmedo."""
    p = n.pos
    x, y, z = n.sep(p)
    d = None
    for (cx, cz) in OJOS_XZ:
        e = n.vec('LENGTH', n.comb(n.mate('DIVIDE', n.mate('SUBTRACT', x, cx), 0.05), 0, n.mate('DIVIDE', n.mate('SUBTRACT', z, cz), 0.0535)))
        d = e if d is None else n.mate('MINIMUM', d, e)
    h = n.ruido(p, 80, 4)
    c = n.rampa(n.mate('ADD', d, n.mate('MULTIPLY', n.mate('SUBTRACT', h, 0.5), 0.2)), [(0.0, '#0b0807'), (0.5, '#140e0b'), (0.74, '#3a2418'), (0.9, '#24170f'), (1.0, '#0e0a08')])
    return dict(color=c, rug=0.04)


IRIS = material('iris', m_iris, 0.0)


# ---------- Formas blandas (metabolas): partes que se funden sin costura ----------
def blob(elementos, res=0.0045):
    """elementos: [(centro, semiejes (x, y, z), giro en X)…]. Devuelve la superficie fundida como (vértices, caras)."""
    mb = bpy.data.metaballs.new('blob')
    mb.resolution = mb.render_resolution = res
    mb.threshold = 0.6
    for (co, ejes, giro) in elementos:
        el = mb.elements.new(type='ELLIPSOID')
        el.co = Vector(co)
        g = max(ejes)
        el.radius = g / 0.575  # con rigidez 2 y umbral 0,6 la superficie queda a ~57 % del radio (medido)
        el.size_x, el.size_y, el.size_z = (e / g for e in ejes)
        el.stiffness = 2.0
        if giro:
            el.rotation = Euler((giro, 0, 0)).to_quaternion()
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


# ---------- Cabeza: cabecita de manzana y un hocico corto que nace de ella ----------
CABEZA = blob([
    ((0, 0.0, 0.575), (0.232, 0.2, 0.182), 0),          # cráneo
    ((0, -0.165, 0.49), (0.062, 0.1, 0.052), -0.18),    # hocico, un poquito caído
    ((-0.034, -0.205, 0.474), (0.036, 0.05, 0.032), 0),  # almohaditas de los bigotes
    ((0.034, -0.205, 0.474), (0.036, 0.05, 0.032), 0),
    ((0, -0.17, 0.448), (0.04, 0.06, 0.026), 0),        # barbilla
])
bb = [min(p[i] for p in CABEZA[0]) for i in range(3)], [max(p[i] for p in CABEZA[0]) for i in range(3)]
print('cabeza', [round(a, 3) for a in bb[0]], [round(a, 3) for a in bb[1]], flush=True)


cab = Malla('cabeza-malla')
cab.poner(CABEZA, PELO, var=P_CABEZA)  # el hocico se distingue al pintar, con un degradado
cara = Cara(CABEZA)
LINEA = C('#24160f')
# Nariz negra brillante, con sus fosas, en la punta del hocico
PN, NN = cara.en(0, 0.497)
MN = T(PN.x, PN.y + 0.006, PN.z) @ R('X', -0.22)
cab.poner(esfera(1, 0.03, 0.02, 0.021, 30, 20), NARIZ, MN, tinte=C('#1b1514'))
cab.poner(esfera(1, 0.022, 0.01, 0.01, 22, 14), NARIZ, MN @ T(0, -0.011, 0.01), tinte=C('#3a302c'))
for s in (-1, 1):
    cab.poner(esfera(1, 0.0075, 0.005, 0.0048, 14, 10), NARIZ, MN @ T(s * 0.011, -0.018, -0.002) @ R('Z', s * 0.5), tinte=C('#050404'))
# boquita: la rayita de la nariz para abajo y la sonrisa
ZB = PN.z
for s in (-1, 1):
    cab.poner(cara.linea([(0, ZB - 0.02), (s * 0.003, ZB - 0.034), (s * 0.016, ZB - 0.043), (s * 0.034, ZB - 0.042), (s * 0.048, ZB - 0.034)], 0.0028, 0.0005, 7, 8, 0.5), LISO, tinte=LINEA)
    for (dx, dz) in ((0.024, -0.008), (0.038, -0.013), (0.03, -0.02)):  # puntitos de los bigotes
        q, nn = cara.en(s * dx, ZB + dz)
        cab.poner(esfera(1, 0.0026, 0.0013, 0.0026, 10, 6), LISO, T(*q), tinte=C('#6a4128'))
# delineado del ojo, siempre presente
for i, (x, z) in enumerate(OJOS_XZ):
    cab.poner(cara.calca(ovalo(x, z, 0.0545, 0.058, 52, 2.0), 0.0008, 0.0016, 8), LISO, tinte=LINEA)

ab = Malla('ojos-abiertos')
ce = Malla('ojos-cerrados')
for i, (x, z) in enumerate(OJOS_XZ):
    s = -1 if i == 0 else 1
    rx, rz = 0.05, 0.0535
    domo = lambda a, b: 0.0016 + 0.0042 * max(0.0, 1 - ((a - x) / rx) ** 2 - ((b - z) / rz) ** 2)
    ab.poner(cara.calca(ovalo(x, z, rx, rz, 52, 2.0), borde=0.003, fn=domo, anillos=12), IRIS)
    # brillos: uno grande arriba hacia afuera, uno chico abajo y uno tenue al lado
    ab.poner(cara.calca(ovalo(x - s * 0.015, z + 0.019, 0.0135, 0.015, 30), borde=0.0005, fn=lambda a, b: domo(a, b) + 0.001, anillos=5), OJO, tinte=C('#ffffff'))
    ab.poner(cara.calca(ovalo(x + s * 0.016, z - 0.022, 0.006, 0.0066, 20), borde=0.0005, fn=lambda a, b: domo(a, b) + 0.001, anillos=4), OJO, tinte=C('#fbf6ef'))
    ab.poner(cara.calca(ovalo(x + s * 0.019, z + 0.011, 0.0038, 0.005, 16), borde=0.0005, fn=lambda a, b: domo(a, b) + 0.001, anillos=3), OJO, tinte=C('#c9b8aa'))
    # párpado de arriba fino (mirada atenta, como en las fotos)
    ab.poner(cara.linea([(x + 0.0545 * math.cos(math.radians(a)), z + 0.058 * math.sin(math.radians(a))) for a in range(28, 153, 12)], 0.0036, 0.0016, 3, 8, 0.3), LISO, tinte=LINEA)
    # párpado cerrado: del color del pelo, con su arquito feliz
    ce.poner(cara.calca(ovalo(x, z, 0.062, 0.066, 56, 2.0), borde=0.003, fn=lambda a, b: 0.0004 + 0.0075 * max(0.0, 1 - ((a - x) / 0.062) ** 2 - ((b - z) / 0.066) ** 2) ** 0.55, anillos=16), PELO, var=P_CABEZA)
    ar = [(x - 0.046, z - 0.013), (x - 0.033, z + 0.007), (x - 0.011, z + 0.019), (x + 0.011, z + 0.019), (x + 0.033, z + 0.007), (x + 0.046, z - 0.013)]
    ce.poner(cara.linea(ar, 0.005, 0.0075, 7, 9, 0.5), LISO, tinte=LINEA)

# Lengüita (se asoma cuando está feliz): sale de la sonrisa
le = Malla('lengua')
QL, NL = cara.en(0, ZB - 0.04)
le.poner(mover(esfera(1, 0.02, 0.011, 0.03, 28, 18), T(QL.x, QL.y + 0.004, QL.z - 0.022) @ R('X', 0.3)), LENGUA, tinte=C('#ef7d8f'))
le.poner(tubo([(QL.x, QL.y - 0.005, QL.z - 0.004), (QL.x, QL.y - 0.007, QL.z - 0.024), (QL.x, QL.y - 0.004, QL.z - 0.044)], [0.0014, 0.0019, 0.001], 6), LENGUA, tinte=C('#c95468'))

e_cab = vacio('cabeza', CUELLO)


def colgar(m, padre, pivote, rel=Vector()):
    ob = m.objeto(60, padre, pivote)
    ob.location = rel
    return ob


# ---------- Orejas: lámina curva, grande y parada, con la punta doblada hacia adelante ----------
def lamina(B, eu, en, L, ancho, grosor, cuenco, doblez, giro, hasta=1.0, frente=0.0, NU=34, NV=18):
    """Oreja como lámina con grosor. B: base · eu: hacia la punta · en: hacia el frente.
    ancho(u) y grosor(u): medio ancho y grueso a lo largo (u de 0 a 1) · cuenco: qué tan hundida por delante
    doblez: en qué parte se dobla y giro: cuánto (radianes, hacia el frente) · hasta: dónde se corta (para la piel
    de adentro) · frente: cuánto se adelanta toda la lámina."""
    ev = eu.cross(en).normalized()
    C_ = Vector(B)
    filas = []
    n_u = max(2, round(NU * hasta))
    for i in range(n_u + 1):
        u = hasta * i / n_u
        t = giro * suave((u - doblez) / 0.16)
        d = eu * math.cos(t) + en * math.sin(t)
        n = en * math.cos(t) - eu * math.sin(t)
        filas.append((C_.copy(), n, u))
        C_ = C_ + d * (L * hasta / n_u)
    v, f = [], []
    for capa, signo in ((0, 1), (1, -1)):
        for (c, n, u) in filas:
            w = ancho(u)
            for j in range(NV + 1):
                a = -1 + 2 * j / NV
                hondo = -cuenco * (1 - a * a) * math.sin(math.pi * min(1.0, u / 0.85)) ** 0.7
                v.append(c + ev * (a * w) + n * (frente + hondo + signo * grosor(u) / 2))
    fila = NV + 1
    capa = len(filas) * fila
    for i in range(len(filas) - 1):
        for j in range(NV):
            q = i * fila + j
            f.append([q, q + 1, q + fila + 1, q + fila])
            f.append([capa + q + fila, capa + q + fila + 1, capa + q + 1, capa + q])
    for i in range(len(filas) - 1):  # orillas de los lados
        for j in (0, NV):
            a, b = i * fila + j, (i + 1) * fila + j
            f.append([a, b, capa + b, capa + a] if j == 0 else [b, a, capa + a, capa + b])
    for i, rev in ((0, True), (len(filas) - 1, False)):  # base y punta
        for j in range(NV):
            a, b = i * fila + j, i * fila + j + 1
            f.append([b, a, capa + a, capa + b] if rev else [a, b, capa + b, capa + a])
    return v, f


orejas = []
for s, nombre in ((-1, 'oreja-der'), (1, 'oreja-izq')):
    B = Vector((s * 0.12, 0.02, 0.645))
    eu = Vector((s * 0.5, 0.04, 1)).normalized()
    en = Vector((s * 0.3, -1, 0.0))
    en = (en - eu * en.dot(eu)).normalized()
    O = B + eu * 0.05
    m = Malla(nombre + '-malla')
    ancho = lambda u: 0.102 * max(0.0, 1 - u ** 2.8) ** 0.55 + 0.003
    m.poner(lamina(B, eu, en, 0.33, ancho, lambda u: 0.016 - 0.011 * u, 0.012, 0.6, 1.95), PELO, var=P_OREJA)
    # piel de adentro: rosadita, hasta antes del doblez
    adentro = lambda u: 0.076 * max(0.0, 1 - (u / 0.64) ** 2) ** 0.8 * suave(u / 0.12 + 0.3)
    m.poner(lamina(B + eu * 0.02, eu, en, 0.33, adentro, lambda u: 0.002, 0.012, 0.6, 1.95, hasta=0.6, frente=0.0072 - 0.0001), ROSA, tinte=C('#d0977c'))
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
    # (el hocico es parte de la misma malla: se pinta con un degradado, sin bordes)
    h = en(1, 8) * escalon(y, -0.13, -0.2) * escalon(z, 0.57, 0.52)
    mez(h * 0.3, rgb('#a7652f'))
    lab = escalon(z + (n2 - 0.5) * 0.012, 0.486, 0.462)
    mez(h * lab * 0.85, CREMA)
    mez(h * escalon(ax, 0.035, 0.0) * escalon(z, 0.5, 0.535) * 0.4, rgb('#8b5126'))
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
