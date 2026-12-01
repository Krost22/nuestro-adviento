# Mishy: atigrada café, gordita, con pecho, barriga, hocico y patitas blancas, ojos verdes y collar azul con su placa.
# Figura chibi (como los novios), sentada, con su ratoncito de juguete al lado. El pelaje se pinta punto por punto
# sobre la textura (función pintar): así las rayas quedan nítidas y siguen su cuerpo.
# Nodos: cuerpo · cola (vacío) → cola-malla · pata-izq (hombro) → pata-izq-malla · raton (vacío) → raton-malla
#        cabeza (vacío en el cuello) → cabeza-malla, ojos-abiertos, ojos-cerrados,
#        oreja-izq y oreja-der (vacíos) → sus mallas
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from personajes import *

empezar(8)
LADO = 1024 if (RAPIDO or VISTA) else 2048
CUELLO = Vector((0, 0.02, 0.405))

# Qué parte es cada cosa (va en la variación de las caras y se lee al pintar)
P_CABEZA, P_OREJA, P_CUERPO, P_PATA_D, P_PATA_I, P_MUSLO, P_COLA, P_HOCICO, P_BLANCO = [0.1 * (i + 1) for i in range(9)]

pelaje = bpy.data.images.new('pelaje', LADO, LADO, alpha=False)


def m_pelo(n):
    tx = n.nodo('ShaderNodeTexImage', interpolation='Closest')
    tx.image = pelaje
    p = n.pos
    f = n.ruido(n.escala(p, (1, 1, 0.22)), 150, 4, 0.6)
    g = n.ruido(p, 40, 3)
    c = n.mezcla(n.mapa(f, 0.35, 0.7, 0.18, 0), tx.outputs[0], n.hsv(tx.outputs[0], v=0.72))
    c = n.mezcla(n.mapa(n.ao(0.05, 10), 0.8, 0.25, 0, 0.5), c, n.hsv(tx.outputs[0], s=1.02, v=0.5))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.7, 0.58), altura=n.mate('ADD', f, n.mate('MULTIPLY', g, 0.5)), fuerza=0.0016)


PELO = material('pelo', m_pelo, 0.0)
LISO = material('liso', liso(0.32), 0.0)
NARIZ = material('nariz', liso(0.24, var=0.3, grano=90), 0.0)
OJO = material('ojo', liso(0.08, var=0.0, hueco=0.0), 0.0)
ROSA = material('rosa', liso(0.6, var=0.35, grano=50), 0.0)
CINTA = material('cinta', tela(420, 0.0012, (0.6, 0.72)), 0.002)


def m_cuadritos(n):
    """Collar de cuadritos (celeste y blanco)."""
    p = n.pos
    x, y, z = n.sep(p)
    a = n.mate('ARCTAN2', n.mate('SUBTRACT', y, 0.035), x)
    fa = n.mate('GREATER_THAN', n.mate('SINE', n.mate('MULTIPLY', a, 44)), 0.0)
    fz = n.mate('GREATER_THAN', n.mate('SINE', n.mate('MULTIPLY', z, 640)), 0.0)
    k = n.mate('MULTIPLY', n.mate('ADD', fa, fz), 0.5)
    f = n.ruido(p, 220, 3)
    c = n.mezcla(k, '#eef3f8', '#9fc2e6')
    c = n.mult(c, n.rampa(f, [(0.3, 0.86), (0.7, 1.0)]))
    return dict(color=c, rug=0.66, altura=f, fuerza=0.0012)


CUADRITOS = material('cuadritos', m_cuadritos, 0.002)
METAL = material('metal', liso(0.22, 1.0, 0.15), 0.001)
ESMALTE = material('esmalte', liso(0.12, var=0.35, grano=240, hueco=0.1), 0.001)
BRILLO = material('brillo', liso(0.1, 0.25, var=0.9, grano=520, hueco=0.1), 0.001)
PELUCHE = material('peluche', tela(160, 0.004, (0.85, 0.95), pliegue=0.4), 0.0)
OJOS_XZ = [(-0.099, 0.564), (0.099, 0.564)]


def m_iris(n):
    """Ojo verde de gato: más claro abajo, con borde oscuro y rayitas."""
    p = n.pos
    x, y, z = n.sep(p)
    d = None
    for (cx, cz) in OJOS_XZ:
        e = n.vec('LENGTH', n.comb(n.mate('DIVIDE', n.mate('SUBTRACT', x, cx), 0.048), 0, n.mate('DIVIDE', n.mate('SUBTRACT', z, cz), 0.0545)))
        d = e if d is None else n.mate('MINIMUM', d, e)
    h = n.ruido(p, 70, 4)
    c = n.rampa(n.mate('ADD', d, n.mate('MULTIPLY', n.mate('SUBTRACT', h, 0.5), 0.25)), [(0.3, '#b9bf93'), (0.52, '#a9bd9c'), (0.78, '#93ab92'), (0.93, '#6f8474'), (1.0, '#39443d')])
    c = n.mezcla(n.mapa(z, 0.6, 0.52, 0, 0.35), c, '#c3d4b4')
    return dict(color=c, rug=0.07)


IRIS = material('iris', m_iris, 0.0)

# ---------- Cabeza ----------
FILAS = [(0.385, 0.004, 0.004), (0.39, 0.075, 0.07), (0.405, 0.13, 0.118), (0.435, 0.186, 0.163), (0.475, 0.225, 0.189), (0.52, 0.243, 0.201), (0.565, 0.242, 0.203), (0.61, 0.229, 0.196), (0.655, 0.204, 0.18),
         (0.695, 0.163, 0.15), (0.725, 0.112, 0.106), (0.742, 0.05, 0.05), (0.746, 0.004, 0.004)]
CRANEO = apilada(FILAS, 96, 2.12, 84)
MOFLETES = [mover(esfera(1, 0.05, 0.037, 0.04, 32, 20), T(s * 0.036, -0.196, 0.484) @ R('Z', -s * 0.25)) for s in (-1, 1)]
BARBILLA = mover(esfera(1, 0.036, 0.028, 0.026, 26, 16), T(0, -0.184, 0.45))
PUENTE = mover(esfera(1, 0.032, 0.03, 0.055, 26, 18), T(0, -0.192, 0.535))
cab = Malla('cabeza-malla')
cab.poner(CRANEO, PELO, var=P_CABEZA)
for q in (*MOFLETES, BARBILLA):
    cab.poner(q, PELO, var=P_HOCICO)
cab.poner(PUENTE, PELO, var=P_CABEZA)
cara = Cara(juntar(CRANEO, *MOFLETES, BARBILLA, PUENTE))
LINEA = C('#33261d')
# nariz, boca, lunares de los bigotes y bigotes
p, n_ = cara.en(0, 0.514)
cab.poner(esfera(1, 0.0245, 0.0122, 0.0165, 26, 18), NARIZ, T(0, p.y + 0.001, 0.5158) @ R('X', -0.25), tinte=C('#3f302b'))
cab.poner(esfera(1, 0.0205, 0.0135, 0.0128, 26, 18), NARIZ, T(0, p.y - 0.0016, 0.515) @ R('X', -0.25), tinte=C('#9c6f63'))
cab.poner(esfera(1, 0.011, 0.009, 0.011, 16, 12), NARIZ, T(0, p.y + 0.001, 0.505), tinte=C('#8f645a'))
for s in (-1, 1):
    cab.poner(cara.linea([(0, 0.4985), (s * 0.002, 0.484), (s * 0.016, 0.4665), (s * 0.036, 0.465), (s * 0.052, 0.4765)], 0.0034, 0.0008, 7, 8, 0.6), LISO, tinte=LINEA)
    for (dx, dz) in ((0.03, 0.497), (0.05, 0.491), (0.037, 0.483), (0.058, 0.477)):
        q, nn = cara.en(s * dx, dz)
        cab.poner(esfera(1, 0.0032, 0.0016, 0.0032, 10, 6), LISO, T(*q), tinte=C('#5a4535'))
    for (z0, sube, L) in ((0.496, 0.05, 0.16), (0.487, 0.012, 0.175), (0.478, -0.03, 0.16), (0.472, -0.062, 0.13)):
        q, nn = cara.en(s * 0.055, z0)
        fin = q + Vector((s * L, -0.02, sube))
        medio = q.lerp(fin, 0.5) + Vector((0, -0.012, 0.016))
        cab.poner(tubo(catmull([q - nn * 0.004, q.lerp(medio, 0.5), medio, fin], 5), [0.0019 * (1 - 0.85 * i / 15) for i in range(16)], 5), LISO, tinte=C('#fffdf8'))
# bordecito oscuro del ojo (como delineado), siempre presente
for i, (x, z) in enumerate(OJOS_XZ):
    s = -1 if i == 0 else 1
    cab.poner(cara.calca(ovalo(x, z, 0.0525, 0.059, 48, 2.1), 0.0012, 0.002, 8), LISO, tinte=LINEA)
    cab.poner(cara.linea([(x + s * 0.048, z + 0.022), (x + s * 0.062, z + 0.03), (x + s * 0.074, z + 0.044)], 0.0046, 0.0008, 6, 7, 0.35), LISO, tinte=LINEA)

ab = Malla('ojos-abiertos')
ce = Malla('ojos-cerrados')
for i, (x, z) in enumerate(OJOS_XZ):
    s = -1 if i == 0 else 1
    rx, rz = 0.0475, 0.054
    domo = lambda a, b: 0.0026 + 0.006 * max(0.0, 1 - ((a - x) / rx) ** 2 - ((b - z) / rz) ** 2)
    ab.poner(cara.calca(ovalo(x, z, rx, rz, 48, 2.1), borde=0.004, fn=domo, anillos=12), IRIS)
    ab.poner(cara.calca(ovalo(x, z + 0.001, 0.0285, 0.039, 44, 2.0), borde=0.0008, fn=lambda a, b: domo(a, b) + 0.0006), OJO, tinte=C('#11161a'))
    ab.poner(cara.calca(ovalo(x - 0.014, z + 0.021, 0.0105, 0.0125, 28), borde=0.0006, fn=lambda a, b: domo(a, b) + 0.0012, anillos=5), OJO, tinte=C('#ffffff'))
    ab.poner(cara.calca(ovalo(x + 0.013, z - 0.021, 0.005, 0.006, 20), borde=0.0006, fn=lambda a, b: domo(a, b) + 0.0012, anillos=4), OJO, tinte=C('#f4fff0'))
    # párpado de arriba, más grueso: mirada tranquila
    ab.poner(cara.linea([(x + 0.0525 * math.cos(math.radians(a)), z + 0.059 * math.sin(math.radians(a))) for a in range(18, 163, 12)], 0.006, 0.004, 3, 8, 0.3), LISO, tinte=LINEA)
    # párpado cerrado: del color del pelo, con su arquito feliz
    ce.poner(cara.calca(ovalo(x, z, 0.064, 0.0705, 56, 2.05), borde=0.004, fn=lambda a, b: 0.0004 + 0.0105 * max(0.0, 1 - ((a - x) / 0.064) ** 2 - ((b - z) / 0.0705) ** 2) ** 0.55, anillos=16), PELO, var=P_CABEZA)
    ar = [(x - 0.048, z - 0.012), (x - 0.034, z + 0.008), (x - 0.012, z + 0.02), (x + 0.012, z + 0.02), (x + 0.034, z + 0.008), (x + 0.048, z - 0.012)]
    ce.poner(cara.linea(ar, 0.0054, 0.0105, 7, 9, 0.5), LISO, tinte=LINEA)

e_cab = vacio('cabeza', CUELLO)


def colgar(m, padre, pivote, rel=Vector()):
    ob = m.objeto(60, padre, pivote)
    ob.location = rel
    return ob


# ---------- Orejas ----------
orejas = []
for s, nombre in ((-1, 'oreja-der'), (1, 'oreja-izq')):
    O = Vector((s * 0.128, 0.012, 0.655))
    m = Malla(nombre + '-malla')
    atras = lambda p: Vector((s * 0.18, -1, 0.1)).normalized()
    eje = [(s * 0.122, 0.02, 0.63), (s * 0.133, 0.016, 0.69), (s * 0.152, 0.008, 0.76), (s * 0.17, 0.002, 0.812), (s * 0.18, 0.0, 0.843), (s * 0.1825, 0.0, 0.851)]
    m.poner(mechon(eje, [0.098, 0.09, 0.066, 0.039, 0.015, 0.001], [0.056, 0.044, 0.032, 0.021, 0.0105, 0.001], atras, 30, 8, 1, 0.0), PELO, var=P_OREJA)
    eje2 = [(s * 0.13, -0.022, 0.655), (s * 0.138, -0.0185, 0.695), (s * 0.154, -0.0165, 0.755), (s * 0.17, -0.0125, 0.8), (s * 0.179, -0.009, 0.83)]
    m.poner(mechon(eje2, [0.05, 0.062, 0.045, 0.023, 0.003], [0.013, 0.0135, 0.012, 0.008, 0.002], atras, 24, 7, 1, 0.0), ROSA, tinte=C('#b5adad'))
    for k in range(9):  # pelitos plateados de adentro, más largos hacia la cara
        t_ = k / 8
        b = Vector((s * (0.086 + 0.05 * t_), -0.034 + 0.004 * t_, 0.664 + 0.075 * max(0, 1 - t_ * 1.6) + 0.004 * k * (t_ > 0.6)))
        L = 0.052 - 0.016 * abs(t_ - 0.3)
        m.poner(mechon([b, b + Vector((s * 0.016, -0.01, L * 0.5)), b + Vector((s * 0.038, -0.008, L))], [0.0062, 0.0052, 0.0006], [0.003, 0.0026, 0.0005], atras, 8, 5, 1, 0.0), ROSA, tinte=C('#dcd9d6'))
    e = vacio(nombre, O - CUELLO, e_cab)
    orejas.append(colgar(m, e, O))
ob_cab = colgar(cab, e_cab, CUELLO)
ob_ab = colgar(ab, e_cab, CUELLO)
ob_ce = colgar(ce, e_cab, CUELLO)

# ---------- Cuerpo ----------
CY = lambda z: 0.072 - 0.1 * z
cu = Malla('cuerpo')
CUERPO = [(0.0, 0.19, 0.18), (0.006, 0.212, 0.2), (0.03, 0.236, 0.222), (0.08, 0.249, 0.232), (0.13, 0.247, 0.229), (0.18, 0.233, 0.214), (0.23, 0.208, 0.19), (0.28, 0.18, 0.167), (0.33, 0.152, 0.145), (0.375, 0.133, 0.127), (0.42, 0.118, 0.113)]
cu.poner(apilada(CUERPO, 96, 2.05, 70, CY), PELO, var=P_CUERPO)
for s in (-1, 1):
    cu.poner(esfera(1, 0.08, 0.135, 0.122, 40, 26), PELO, T(s * 0.194, 0.07, 0.118) @ R('Z', s * 0.2), var=P_MUSLO)
    MP = T(s * 0.208, -0.092, 0.0) @ R('Z', s * 0.22)
    cu.poner(apilada([(0.0, 0.034, 0.06), (0.006, 0.046, 0.073), (0.022, 0.052, 0.08), (0.04, 0.047, 0.073), (0.056, 0.032, 0.055), (0.064, 0.008, 0.02)], 36, 2.2, 22), PELO, MP, var=P_BLANCO)
    for dx in (-0.016, 0.016):
        cu.poner(tubo([MP @ Vector((dx, -0.081, 0.02)), MP @ Vector((dx, -0.078, 0.037)), MP @ Vector((dx * 0.95, -0.067, 0.05))], [0.0012, 0.0022, 0.0012], 6), LISO, tinte=C('#d7c9ba'))


def delantera(m, s, var):
    P = [(s * 0.072, 0.02, 0.365), (s * 0.092, -0.035, 0.322), (s * 0.1, -0.095, 0.245), (s * 0.094, -0.143, 0.15), (s * 0.088, -0.16, 0.07), (s * 0.088, -0.162, 0.02)]
    tb, _ = extremidad(P, [0.006, 0.054, 0.064, 0.056, 0.05, 0.047], 0, 36, 8)
    m.poner(tb, PELO, var=var)
    MP = T(s * 0.088, -0.18, 0.0) @ R('Z', s * 0.06)
    m.poner(apilada([(0.0, 0.036, 0.042), (0.006, 0.05, 0.056), (0.024, 0.0565, 0.0625), (0.044, 0.053, 0.056), (0.064, 0.044, 0.044), (0.08, 0.03, 0.03), (0.088, 0.008, 0.008)], 40, 2.15, 26), PELO, MP, var=P_BLANCO)
    for (px, py, rx, ry) in ((0, 0.009, 0.0185, 0.0145), (-0.0235, -0.012, 0.0072, 0.009), (-0.0085, -0.0255, 0.0075, 0.0095), (0.0085, -0.0255, 0.0075, 0.0095), (0.0235, -0.012, 0.0072, 0.009)):
        m.poner(esfera(1, rx, ry, 0.0045, 20, 10), ROSA, MP @ T(px, py, 0.0005), tinte=C('#eba9a2'))  # almohadillas
    for dx in (-0.018, 0.018):  # deditos
        m.poner(tubo([MP @ Vector((dx, -0.0635, 0.018)), MP @ Vector((dx, -0.0612, 0.036)), MP @ Vector((dx * 0.92, -0.053, 0.052))], [0.0014, 0.0026, 0.0014], 6), LISO, tinte=C('#d7c9ba'))


delantera(cu, -1, P_PATA_D)
HOMBRO = Vector((0.1, -0.06, 0.3))
pi = Malla('pata-izq-malla')
delantera(pi, 1, P_PATA_I)
e_pi = vacio('pata-izq', HOMBRO)
ob_pi = colgar(pi, e_pi, HOMBRO)

# ---------- Collar con su placa ----------
ZC = 0.372
WC, DC = tabla([(z, w) for z, w, d in CUERPO], ZC), tabla([(z, d) for z, w, d in CUERPO], ZC)


def contorno_collar(d):
    return [(math.cos(TAU * i / 72) * (WC + d), CY(ZC) + math.sin(TAU * i / 72) * (DC + d)) for i in range(72)]


cu.poner(poligonal([(-0.012, ZC - 0.0165), (0.007, ZC - 0.0165), (0.0115, ZC - 0.012), (0.013, ZC), (0.0115, ZC + 0.012), (0.007, ZC + 0.0165), (-0.012, ZC + 0.0165)], contorno_collar), CUADRITOS)
for dz, col, r in ((0.0148, '#dfe9f2', 0.0022), (-0.0148, '#dfe9f2', 0.0022)):
    cu.poner(tubo([Vector((x, y, ZC + dz)) for x, y in contorno_collar(0.0082)] + [Vector((*contorno_collar(0.0082)[0], ZC + dz))], r, 6, False), CINTA, tinte=C(col))
YF = CY(ZC) - DC - 0.0135
cu.poner(caja(0.05, 0.014, 0.034, 0.005, 2), LISO, T(-0.052, YF + 0.0095, ZC) @ R('Z', -0.42), tinte=C('#a9abad'))
cu.poner(caja(0.022, 0.016, 0.02, 0.004, 2), LISO, T(-0.052, YF + 0.008, ZC) @ R('Z', -0.42), tinte=C('#86898c'))
cu.poner(mover(anillo(0.0095, 0.0024, 22, 7), T(0, YF - 0.004, ZC - 0.02) @ R('Y', math.pi / 2)), METAL, tinte=C('#c9ced6'))
PLACA = T(0, YF - 0.012, ZC - 0.064) @ R('X', math.pi / 2 - 0.2)
cu.poner(torno([(0.0, -0.004), (0.034, -0.004), (0.037, -0.002), (0.0375, 0.001), (0.036, 0.0035), (0.0325, 0.0042), (0.031, 0.0028), (0.0, 0.0028)], 48), METAL, PLACA, tinte=C('#d5dae1'))
cu.poner(torno([(0.0312, 0.0024), (0.0305, 0.0036), (0, 0.0038)], 44), ESMALTE, PLACA, tinte=C('#eff4f6'))
cu.poner(mover(anillo(0.0075, 0.0026, 20, 7), PLACA @ T(0, 0.04, 0)), METAL, tinte=C('#d5dae1'))
AZUL = C('#2c86bd')
almo = [(0.0155 * math.cos(a) * (1 + 0.1 * math.cos(3 * a + math.pi / 2)), -0.0075 + 0.0125 * math.sin(a) * (1 + 0.12 * math.cos(3 * a + math.pi / 2))) for a in [TAU * i / 40 for i in range(40)]]
cu.poner(placa(almo, 0.0022), BRILLO, PLACA @ T(0, 0, 0.0044), tinte=AZUL)
for (x, y, rx, ry, g) in ((-0.0195, 0.005, 0.0055, 0.0078, 0.45), (-0.0072, 0.0145, 0.0058, 0.0082, 0.12), (0.0072, 0.0145, 0.0058, 0.0082, -0.12), (0.0195, 0.005, 0.0055, 0.0078, -0.45)):
    cu.poner(placa(ovalo(x, y, rx, ry, 26, 2.0, g), 0.0022), BRILLO, PLACA @ T(0, 0, 0.0044), tinte=AZUL)
ob_cu = cu.objeto(60)

# ---------- Cola ----------
BASE_COLA = Vector((0.06, 0.235, 0.075))
EJE_COLA = catmull([(0.03, 0.2, 0.07), (0.1, 0.275, 0.075), (0.2, 0.285, 0.115), (0.268, 0.245, 0.195), (0.285, 0.205, 0.29), (0.268, 0.185, 0.38), (0.287, 0.175, 0.455), (0.34, 0.17, 0.487), (0.388, 0.17, 0.46)], 10)
nc = len(EJE_COLA)
rc = [0.05 - 0.008 * (i / (nc - 1)) for i in range(nc)]
for k in range(7):  # punta redonda
    rc[-1 - k] = rc[-1 - k] * math.sin(math.acos(max(0, 1 - (k + 0.4) / 7)))
co = Malla('cola-malla')
co.poner(tubo(EJE_COLA, rc, 30), PELO, var=P_COLA)
e_co = vacio('cola', BASE_COLA)
ob_co = colgar(co, e_co, BASE_COLA)

# ---------- Su ratoncito ----------
ORA = Vector((-0.285, -0.165, 0.0))
ra = Malla('raton-malla')
MR = T(*ORA) @ R('Z', 0.75)
ra.poner(mover(esfera(1, 0.036, 0.056, 0.034, 32, 22), T(0, 0, 0.033)), PELUCHE, MR, tinte=C('#fbf6f2'))
ra.poner(mover(esfera(1, 0.0375, 0.034, 0.0352, 30, 20), T(0, 0.03, 0.0335)), PELUCHE, MR, tinte=C('#f2669c'))
for s in (-1, 1):
    ra.poner(esfera(1, 0.0165, 0.006, 0.0165, 18, 12), PELUCHE, MR @ T(s * 0.022, -0.022, 0.061) @ R('Z', s * 0.4), tinte=C('#f58fb5'))
    ra.poner(esfera(0.0052, seg=12, an=8), LISO, MR @ T(s * 0.0165, -0.043, 0.042), tinte=C('#d81e57'))
ra.poner(esfera(0.0062, seg=12, an=8), LISO, MR @ T(0, -0.0565, 0.033), tinte=C('#e8447f'))
for k in range(11):  # plumita verde
    a = rnd(-0.5, 0.5)
    b = rnd(0.25, 0.95)
    L = rnd(0.06, 0.09)
    d = Vector((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b)))
    o = Vector((0, 0.058, 0.04))
    ra.poner(mechon([o, o + d * L * 0.5, o + d * L + Vector((0, 0.012, -0.012))], [0.003, 0.0085, 0.0008], [0.0016, 0.0022, 0.0006], lambda p: Vector((rnd(-1, 1), -0.4, 1)).normalized(), 8, 5, 3, 0.15), PELUCHE, MR, tinte=mezclar(C('#1f8a3e'), C('#6cc95a'), rnd()))
e_ra = vacio('raton', ORA)
ob_ra = colgar(ra, e_ra, ORA)

TODO = [ob_cab, ob_ab, ob_ce, *orejas, ob_cu, ob_pi, ob_co, ob_ra]
print('triangulos', triangulos(), flush=True)
desplegar(TODO, 0.0014)


# ---------- El pelaje ----------
def pintar():
    POS, VAR, HAY = mapa_posicion(TODO, LADO)
    sel = HAY
    P_ = POS[sel].astype(np.float64)
    parte = np.round(VAR[sel] * 10).astype(int)  # 1 cabeza, 2 oreja, 3 cuerpo, 4 y 5 patas, 6 muslo, 7 cola, 8 hocico, 9 blanco
    x, y, z = P_[:, 0], P_[:, 1], P_[:, 2]
    ax = np.abs(x)
    n1, n2, n3 = fbm(P_, 9, 3, 1), fbm(P_, 22, 3, 5), fbm(P_ * np.array([1, 1, 0.25]), 120, 2, 9)
    # Tonos medidos en las fotos (con la luz compensada: el piso blanco sale gris claro)
    BASE, LUZ, OSC, NEG = rgb('#83786b'), rgb('#b3a999'), rgb('#4a4138'), rgb('#28211c')
    DOR, CAF, BLA = rgb('#bfa383'), rgb('#8a6c50'), rgb('#f2f3f1')
    col = np.repeat(BASE[None], len(P_), 0)

    def mez(m, c):
        nonlocal col
        m = np.clip(m, 0, 1)[:, None]
        col = col * (1 - m) + c * m
    en = lambda *ids: np.isin(parte, ids).astype(np.float64)
    # Jaspeado: cada pelito de una gata atigrada es claro y oscuro a la vez
    motas = ruido3(P_ * np.array([1, 1, 0.42]), 165, 21)
    motas2 = ruido3(P_ * np.array([1, 1, 0.5]), 85, 31)
    vello = en(1, 2, 3, 4, 5, 6, 7)
    jas = np.where(parte == 1, 0.62, 1.0)
    mez(vello * jas * escalon(motas * 0.6 + motas2 * 0.4, 0.54, 0.72) * 0.55, LUZ)
    mez(vello * jas * escalon(motas * 0.6 + motas2 * 0.4, 0.44, 0.28) * 0.5, OSC)
    mez(vello * escalon(n1, 0.5, 0.75) * 0.22, LUZ)

    # ----- Cabeza -----
    c = en(1)
    fr = escalon(y, 0.02, -0.06)
    lados = escalon(ax, 0.11, 0.2)
    mez(c * 0.35, rgb('#9a9080'))
    # cachetes y cuello dorados (foto de perfil), coronilla casi negra entre las orejas
    mez(c * escalon(z + (n2 - 0.5) * 0.05, 0.53, 0.45) * escalon(ax, 0.07, 0.14) * 0.85, DOR)
    mez(c * escalon(ax + (n2 - 0.5) * 0.05, 0.105, 0.035) * escalon(z + (n2 - 0.5) * 0.04, 0.625, 0.69) * 0.72, rgb('#38322b'))
    mez(c * escalon(y, 0.0, 0.1) * escalon(z, 0.46, 0.56) * 0.45, OSC)
    # alrededor de los ojos: crema abajo, blanco en el lagrimal y sobre la ceja
    d_ojo = np.hypot((ax - 0.099) / 0.076, (z - 0.558) / 0.082)
    mez(c * fr * escalon(d_ojo, 1.08, 0.85) * 0.6, rgb('#c3b8a4'))
    mez(c * fr * escalon(d_ojo, 1.05, 0.88) * escalon(z, 0.545, 0.515) * 0.8, rgb('#d9cfbc'))
    mez(c * fr * escalon(a_linea(ax, z, [(0.043, 0.535), (0.044, 0.575), (0.05, 0.615), (0.068, 0.637)], [0.005, 0.009, 0.009, 0.004]), 0.008, -0.005) * 0.9, rgb('#e6e5df'))
    # puente de la nariz: oliva arriba y café oscuro junto a la nariz
    mez(c * fr * escalon(ax + (n2 - 0.5) * 0.012, 0.038, 0.024) * escalon(z, 0.5, 0.53) * escalon(z, 0.64, 0.6) * 0.8, rgb('#8d8069'))
    mez(c * fr * escalon(np.hypot(ax / 0.03, (z - 0.512) / 0.03), 1.15, 0.5) * 0.85, rgb('#54422f'))
    blanco = escalon(np.hypot(ax / 0.1, (z - 0.455) / 0.05) + (n2 - 0.5) * 0.22, 1.06, 0.86) * fr
    blanco = np.maximum(blanco, escalon(z + (n2 - 0.5) * 0.022, 0.432, 0.408) * escalon(y, 0.08, 0.0))
    rayas = np.zeros(len(P_))
    MARCAS = [([(0.011, 0.645), (0.0125, 0.69), (0.018, 0.75)], [0.004, 0.0095, 0.011]),
              ([(0.05, 0.65), (0.042, 0.675), (0.05, 0.712), (0.066, 0.745)], [0.007, 0.011, 0.012, 0.01]),
              ([(0.052, 0.648), (0.077, 0.659), (0.102, 0.65), (0.122, 0.634)], [0.006, 0.0075, 0.0065, 0.003]),
              ([(0.1, 0.668), (0.11, 0.695), (0.12, 0.725)], [0.004, 0.01, 0.009]),
              ([(0.15, 0.634), (0.17, 0.665), (0.18, 0.69)], [0.003, 0.008, 0.006]),
              ([(0.15, 0.562), (0.185, 0.556), (0.215, 0.532), (0.24, 0.498)], [0.006, 0.0095, 0.0095, 0.006]),
              ([(0.125, 0.507), (0.16, 0.497), (0.195, 0.478), (0.222, 0.462)], [0.004, 0.0095, 0.009, 0.005]),
              ([(0.06, 0.517), (0.085, 0.501), (0.118, 0.495)], [0.005, 0.0085, 0.005])]
    ux, uz = ax + (n2 - 0.5) * 0.016, z + (n1 - 0.5) * 0.014 + (motas - 0.5) * 0.005
    for pts, rad in MARCAS:
        rayas = np.maximum(rayas, escalon(a_linea(ux, uz, pts, rad), 0.0045, -0.0035) * escalon(y, 0.06, 0.0))
    for xi, r in ((0.0, 0.012), (0.05, 0.013), (0.104, 0.012), (0.16, 0.011), (0.21, 0.009)):
        rayas = np.maximum(rayas, escalon(np.abs(ax - xi * (0.92 + 0.35 * (n1 - 0.5)) - (n1 - 0.5) * 0.035), r + 0.006, r - 0.005) * escalon(n2, 0.36, 0.54) * np.maximum(escalon(y, -0.02, 0.05) * escalon(z, 0.47, 0.55), escalon(z, 0.68, 0.715) * escalon(y, -0.1, -0.02)))
    mez(c * rayas * 0.93, NEG)
    mez(c * fr * escalon(a_linea(ax, z, [(0.053, 0.535), (0.044, 0.512), (0.041, 0.5)], [0.007, 0.0055, 0.002]), 0.003, -0.002) * 0.9, rgb('#3d2f25'))  # lagrimal
    mez(c * blanco, BLA)

    # ----- Hocico: bigotera dorada arriba y blanca abajo -----
    mez(en(8), BLA)
    mez(en(8) * escalon(z + (n2 - 0.5) * 0.02, 0.478, 0.498), rgb('#cdb798'))
    mez(en(8) * escalon(z, 0.5, 0.516) * escalon(ax, 0.06, 0.03) * 0.6, rgb('#8f7a60'))
    mez(en(9), BLA)

    # ----- Orejas: por fuera café grisáceo con la orilla oscura -----
    o_ = en(2)
    mez(o_ * 0.3, rgb('#8a7d6d'))
    mez(o_ * escalon(z, 0.78, 0.85) * 0.75, rgb('#4b4036'))
    mez(o_ * escalon(y, 0.0, 0.03) * 0.5, OSC)

    # ----- Cuerpo: jaspeado, lomo oscuro y rayas rotas -----
    b = en(3)
    cy = 0.072 - 0.1 * z
    fi = np.abs(np.arctan2(x, -(y - cy)))  # 0 al frente, pi en el lomo
    mez(b * escalon(fi + (n1 - 0.5) * 0.6, 1.5, 2.5) * 0.55, OSC)
    s_ = np.sin(24 * fi + 9 * z + 6.5 * (n1 - 0.5) + 4 * (n2 - 0.5) + 1.2 * (motas - 0.5))
    ray = escalon(s_, 0.05, 0.85) * escalon(n2, 0.42, 0.6) * escalon(fi, 0.5, 0.9)
    ray = np.maximum(ray, escalon(fi + (n2 - 0.5) * 0.2, 2.8, 3.0) * 0.85)
    mez(b * ray * 0.8, NEG)
    # la raya del hombro, debajo del collar, y el pelito dorado que bordea el pecho
    ancho = np.interp(z, [0, 0.05, 0.12, 0.2, 0.28, 0.33, 0.37, 0.43], [1.0, 0.92, 0.8, 0.72, 0.72, 0.82, 0.98, 1.2])
    ori = fi + (n2 - 0.5) * 0.34 - ancho
    mez(b * escalon(ori, 0.42, 0.08) * escalon(z, 0.16, 0.24) * 0.6, DOR)
    mez(b * escalon(a_linea(fi * 0.16 + (n2 - 0.5) * 0.02, z, [(0.175, 0.345), (0.225, 0.315), (0.27, 0.27)], [0.016, 0.02, 0.012]), 0.008, -0.006) * 0.9, NEG)
    mez(b * escalon(ori, 0.05, -0.05), BLA)
    # cuello blanco alrededor, por delante y a los lados
    mez(b * escalon(z + (n2 - 0.5) * 0.03, 0.385, 0.4) * escalon(fi, 2.0, 1.5), BLA)
    # muslos: oscuros, con arcos, y cálidos por dentro
    m_ = en(6)
    r_ = np.hypot(y - 0.06, z - 0.1)
    s2 = np.sin(r_ * 118 + 6 * (n1 - 0.5) + 4 * (n2 - 0.5) + 1.2 * (motas - 0.5))
    mez(m_ * 0.3, OSC)
    mez(m_ * escalon(z, 0.09, 0.02) * 0.5, CAF)
    mez(m_ * escalon(s2, 0.05, 0.8) * escalon(n2, 0.34, 0.54) * escalon(r_, 0.03, 0.06) * 0.85, NEG)
    mez(m_ * escalon(y + (n2 - 0.5) * 0.05, -0.035, -0.07) * escalon(z, 0.1, 0.05), BLA)

    # ----- Patas delanteras: bandas negras sobre café claro, y su media blanca (la izquierda más larga) -----
    for ident, media, sg in ((4, 0.085, -1), (5, 0.155, 1)):
        m = en(ident)
        lado_ = escalon(np.abs(x - sg * 0.094), 0.0, 0.045)
        mez(m * escalon(z, 0.3, 0.2) * 0.45, rgb('#a8957c'))
        s3 = np.sin((z + 0.4 * (y + 0.15) + 0.022 * (n1 - 0.5)) * 150 + 3.0 * (n2 - 0.5) + 0.9 * (motas - 0.5))
        mez(m * escalon(s3, -0.05, 0.5) * escalon(n2, 0.22, 0.4) * (0.65 + 0.35 * lado_) * escalon(z, 0.335, 0.28) * 0.94, NEG)
        mez(m * escalon(z + (n2 - 0.5) * 0.045, media + 0.008, media - 0.006), BLA)
        mez(m * escalon(sg * x, 0.062, 0.045) * escalon(z, 0.2, 0.26) * 0.9, BLA)  # por dentro, el pecho

    # ----- Cola: anillos y punta oscura -----
    k = en(7) > 0
    if k.any():
        eje = np.array([tuple(q) for q in EJE_COLA])
        pk = P_[k]
        dist = np.stack([np.linalg.norm(pk - e_, axis=1) for e_ in eje], 1)
        largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(eje, axis=0), axis=1))])
        w = np.exp(-(dist / 0.02) ** 2 + (dist.min(1, keepdims=True) / 0.02) ** 2)
        sc_ = (w * largo).sum(1) / w.sum(1) / largo[-1]
        an = np.zeros(len(P_))
        an[k] = np.maximum(escalon(np.sin(sc_ * TAU * 8.5 + 2.4 * (n2[k] - 0.5) + 0.8 * (motas[k] - 0.5)), -0.05, 0.55), escalon(sc_ + (n2[k] - 0.5) * 0.05, 0.86, 0.9))
        mez(an * 0.92, NEG)
    # hebritas finas
    col = col * (0.93 + 0.14 * n3[:, None])
    img = np.ones((LADO, LADO, 4), dtype=np.float32)
    lleno = np.zeros((LADO, LADO, 3))
    lleno[sel] = np.clip(col, 0, 1)
    img[..., :3] = rellenar(lleno, sel.copy(), 3)
    guardar_imagen(pelaje, img)


pintar()
TOMAS = [(0.0, 0.06), (0.75, 0.15), (-0.75, 0.15), (math.pi, 0.15)]
if VISTA:
    ob_ce.hide_render = True
    vistas('mishy', 0.87, TOMAS, centro=(0.02, 0.0, 0.43), radio=1.75, tono='Standard', fondo='#f2e9ec')
    vistas('mishy-cara', 0.87, [(0.0, 0.03)], centro=(0, 0, 0.57), radio=1.05, tono='Standard', fondo='#f2e9ec')
    ob_ce.hide_render, ob_ab.hide_render = False, True
    vistas('mishy-feliz', 0.87, [(0.2, 0.05)], centro=(0, 0, 0.57), radio=1.05, tono='Standard', fondo='#f2e9ec')
else:
    guardar_blend('mishy')
    # los párpados cerrados no deben oscurecer los ojos abiertos: se hornean lejos y después vuelven a su sitio
    ob_ce.location.x += 6
    ob_pi.location.y -= 0.2  # la pata se levanta: que no deje pintada su sombra en la barriga
    fin = hornear('mishy', TODO, LADO, luz=False, ao_dist=0.14, sombra=0.25)
    ob_ce.location.x -= 6
    ob_pi.location.y += 0.2
    poner_final(TODO, fin)
    exportar('mishy')
    ob_ce.hide_render = True
    vistas('mishy-final', 0.87, TOMAS, centro=(0.02, 0.0, 0.43), radio=1.75, tono='Standard', fondo='#f2e9ec')
    vistas('mishy-final-cara', 0.87, [(0.0, 0.03)], centro=(0, 0, 0.57), radio=1.05, tono='Standard', fondo='#f2e9ec')
