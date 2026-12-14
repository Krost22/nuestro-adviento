# Nintendo Switch Lite rosada (día 20), recostada en un atril dorado sobre un corazón de cerámica.
#
# La consola se modela en milímetros, con las medidas de la de verdad (208 × 91,1 × 13,9) y acostada en su propio
# sistema: X a lo ancho, Z a lo alto y el frente hacia -Y, centrada en el origen. Después se pasa al tamaño del juego (U).
# Colores como los de la rosada real: carcasa y marco de la pantalla del mismo rosado; botones, cruceta, palancas y
# gatillos blancos. Atrás, en vez del logo, lleva «E ♥ V».
#
# Nodos: atril · consola (se levanta y gira; adentro van los demás) · pantalla (el juego le pone lo que se ve)
#        stick-izq / stick-der (se inclinan) · boton-a / boton-b (se hunden hacia +Y de la consola, +Z negativo en glTF)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(20)
U = 1.0 / 208                # 1 mm de la consola en unidades del juego (queda de 1 de ancho)
CENTRO = Vector((0, 0.03, 0.55))
INCLINA = math.radians(-18)  # recostada hacia atrás
A, H_, G = 104.0, 45.55, 6.95  # medio ancho, medio alto y medio grosor
R_ESQ = 23.0                 # radio de las esquinas
E_ = S(U)                    # de mm a unidades del juego
FR = R('X', math.pi / 2)     # lo que se dibuja en XY queda mirando al frente (Z → -Y)
FRENTE = E_ @ T(0, -G, 0) @ FR   # (x, z, cuánto sale de la cara del frente)


# ---------- Materiales ----------
def m_carcasa(n):
    """Plástico mate con su grano fino; un pelo más oscuro en las ranuras y más claro en las aristas."""
    p = n.pos
    f = n.ruido(p, 900, 2, 0.6)
    g = n.ruido(p, 5, 3)
    c = n.mezcla(n.mapa(g, 0.35, 0.65, 0, 0.35), n.tinte, n.hsv(n.tinte, h=0.496, s=1.05, v=0.96))
    c = n.mezcla(n.mapa(n.ao(0.008, 12), 0.85, 0.25, 0, 0.8), c, n.hsv(n.tinte, h=0.49, s=1.25, v=0.35))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.4, 0.5), altura=f, fuerza=0.00025)


def m_boton(n):
    """Plástico blanco, un poco más brillante que la carcasa."""
    p = n.pos
    f = n.ruido(p, 700, 2)
    c = n.mezcla(n.mapa(n.ao(0.008, 12), 0.85, 0.25, 0, 0.7), n.tinte, n.hsv(n.tinte, s=2.2, v=0.5))
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.28, 0.36), altura=f, fuerza=0.00012)


def m_oro(n):
    p = n.pos
    f = n.ruido(p, 40, 4)
    c = n.mezcla(n.mapa(f, 0.35, 0.7), n.tinte, n.hsv(n.tinte, s=1.1, v=0.85))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.8, 0.25, 0, 0.7), c, '#4a2d10')
    return dict(color=c, rug=n.mapa(f, 0.3, 0.7, 0.2, 0.3), metal=0.8, altura=f, fuerza=0.0008)


def m_ceramica(n):
    """Cerámica esmaltada color crema, con un rubor rosado muy suave."""
    p = n.pos
    g = n.ruido(p, 3.5, 4, 0.6, 0.8)
    c = n.mezcla(n.mapa(g, 0.4, 0.66, 0, 0.45), n.tinte, '#f6cfd3')
    c = n.mezcla(n.mapa(n.ao(0.06, 12), 0.9, 0.3, 0, 0.5), c, '#b98a86')
    return dict(color=c, rug=0.16, altura=g, fuerza=0.0012)


CARC = material('carcasa', m_carcasa, 0.0016)
VID = material('vidrio-rosa', liso(0.07, 0.0, 0.04, 20, 0.3), 0.0)
NEGRO = material('negro', liso(0.09, 0.0, 0.02, 20, 0.1), 0.0)
BLANCO = material('blanco', m_boton, 0.0014)
HULE = material('hule', liso(0.62, 0.0, 0.15, 60, 0.4), 0.001)
METAL = material('metal', liso(0.34, 0.85, 0.2, 60, 0.4), 0.0006)
TINTA = material('tinta', liso(0.42, 0.0, 0.04), 0.0)
ORO = material('oro', m_oro, 0.003)
CER = material('ceramica', m_ceramica, 0.006)

ROSA = C('#f2849b')
ROSA_VIDRIO = C('#ee7d95')
HUESO = C('#f6f3f2')
GRIS = C('#a9a4ad')
OSCURO = C('#1b191e')
DORADO = C('#eeb956')


# ---------- Formas ----------
def losa(w, h, r, seg=12):
    """Rectángulo de esquinas redondas, de medio ancho w y medio alto h."""
    out = []
    for cx, cz, a0 in [(w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)]:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            out.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    return out


def en(contorno, x, z):
    return [(x + a, z + b) for a, b in contorno]


def cruz(brazo, medio, r=0.8, seg=4):
    """Contorno de una cruceta: largo de cada brazo, medio ancho y puntas redondeadas."""
    out = []
    for k in range(4):
        a = math.pi / 2 * k
        co, si = math.cos(a), math.sin(a)
        pts = [(medio, medio)]  # rincón
        for cx, cy, a0 in [(medio - r, brazo - r, 0), (-medio + r, brazo - r, 90)]:
            for i in range(seg + 1):
                b = math.radians(a0 + 90 * i / seg)
                pts.append((cx + math.cos(b) * r, cy + math.sin(b) * r))
        out += [(x * co - y * si, x * si + y * co) for x, y in pts]
    return out


def tecla(contorno, alto, hondo=3.0, canto=0.55):
    """Botón: sale `alto` de la cara y tiene el canto redondo. contorno(d) da su forma encogida una distancia d
    (encoger los puntos uno por uno cruzaría las esquinas chiquitas)."""
    perfil = [(0, -hondo), (0, alto - canto)]
    for i in range(1, 5):
        a = math.pi / 2 * i / 4
        perfil.append((canto * (1 - math.cos(a)), alto - canto * (1 - math.sin(a))))
    perfil.append((canto + 0.25, alto))  # así la cara de arriba queda plana de verdad
    return poligonal(perfil, contorno)


def f_losa(w, h, r, x=0, z=0, seg=4):
    return lambda d: en(losa(w - d, h - d, max(0.04, r - d), seg), x, z)


def f_cruz(brazo, medio, r, x=0, z=0, seg=4):
    return lambda d: en(cruz(brazo - d, medio - d, max(0.04, r - d), seg), x, z)


def f_circ(r, x=0, z=0, n=44):
    return lambda d: circ(r - d, x, z, n)


def _objeto(parte):
    me = bpy.data.meshes.new('corte')
    me.from_pydata([tuple(p) for p in parte[0]], [], parte[1])
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('corte', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def restar(parte, cortes):
    """Le quita a una parte cerrada la forma de otras (huecos de verdad)."""
    ob = _objeto(parte)
    col = bpy.data.collections.new('cortes')
    bpy.context.scene.collection.children.link(col)
    for c in cortes:
        o = _objeto(c)
        bpy.context.scene.collection.objects.unlink(o)
        col.objects.link(o)
    md = ob.modifiers.new('b', 'BOOLEAN')
    md.operation, md.solver, md.operand_type, md.collection = 'DIFFERENCE', 'EXACT', 'COLLECTION', col
    md.use_self = True
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bm = bmesh.new()
    bm.from_mesh(me)
    for o in [*col.objects, ob]:
        bpy.data.objects.remove(o)
    bpy.data.collections.remove(col)
    return _de(bm)


def _de(bm):
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    v = [x.co.copy() for x in bm.verts]
    f = [[x.index for x in c.verts] for c in bm.faces]
    bm.free()
    return v, f


def saca(contorno, z0, z1, frente=True):
    """Pieza de corte: el contorno desde z0 hasta z1 (medidos hacia afuera de la cara del frente o de la de atrás)."""
    p = placa(contorno, z1 - z0)
    M = T(0, -G, 0) @ FR if frente else T(0, G, 0) @ R('X', -math.pi / 2)
    return mover(p, M @ T(0, 0, (z0 + z1) / 2))


# ---------- Dónde va cada cosa (mm, medidas sobre fotos de la consola) ----------
STICK_I, STICK_D = (-86.7, 19.2), (87.7, -9.3)
CRUCETA = (-86.4, -9.3)
CAPTURA, CASA = (-77.9, -30.4), (78.2, -30.6)
MENOS, MAS = (-76.0, 34.9), (76.6, 34.4)
BOTONES = {'X': (86.9, 26.6), 'A': (94.7, 18.8), 'Y': (79.1, 18.8), 'B': (86.9, 11.0)}
R_BOT, R_CAP, R_POZO = 3.7, 7.9, 10.0
PANEL = losa(71.5, 40.75, 3.2, 6)        # el vidrio del frente, del color de la consola
BORDE = en(losa(62.6, 36.0, 0.8, 3), 0, -0.2)      # la parte negra
PANT_W, PANT_H, PANT_Z = 60.88, 34.25, -0.2        # medio ancho y alto de la imagen (5,5 pulgadas)

e_con = vacio('consola', CENTRO, rot=(INCLINA, 0, 0))
m = Malla('consola-malla')


# ---------- Carcasa ----------
def carcasa():
    filas = [(2.9, -G)]
    for i in range(9):      # canto del frente
        a = math.pi / 2 * i / 8
        filas.append((2.3 * (1 - math.sin(a)), -G + 2.3 * (1 - math.cos(a))))
    filas += [(0.0, -1.62), (0.28, -1.5), (0.28, -1.2), (0.0, -1.08)]  # la línea donde se juntan las dos tapas
    for i in range(11):     # canto de atrás, más redondo
        a = math.pi / 2 * i / 10
        filas.append((4.6 * (1 - math.cos(a)), G - 4.2 * (1 - math.sin(a))))
    filas.append((5.3, G))
    v, f, k = [], [], 0
    for d, y in filas:
        c = losa(A - d, H_ - d, max(0.5, R_ESQ - d), 16)
        k = len(c)
        v += [Vector((x, y, z)) for x, z in c]
    for j in range(len(filas) - 1):
        for i in range(k):
            i2 = (i + 1) % k
            f.append([j * k + i, j * k + i2, (j + 1) * k + i2, (j + 1) * k + i])
    f.append([i for i in range(k)][::-1])
    f.append([(len(filas) - 1) * k + i for i in range(k)])
    return v, f


circ = lambda r, x=0, z=0, n=40: [(x + math.cos(TAU * i / n) * r, z + math.sin(TAU * i / n) * r) for i in range(n)]
cortes = [saca(PANEL, -0.9, 2)]
for x, z in (STICK_I, STICK_D):
    cortes.append(saca(circ(R_POZO, x, z, 56), -6.2, 3))
cortes.append(saca(en(cruz(10.2, 3.85, 1.1), *CRUCETA), -3.4, 3))
for x, z in BOTONES.values():
    cortes.append(saca(circ(R_BOT + 0.35, x, z), -3.4, 3))
cortes.append(saca(en(losa(3.35, 3.35, 0.9, 4), *CAPTURA), -2.4, 3))
cortes.append(saca(circ(4.1, *CASA), -2.4, 3))
cortes.append(saca(en(losa(2.95, 1.15, 0.45, 3), *MENOS), -2.4, 3))
cortes.append(saca(en(cruz(2.95, 1.1, 0.3, 2), *MAS), -2.4, 3))
# Arriba: rejilla del aire y audífonos. Abajo: cargador, parlantes y tornillos.
for i in range(9):
    cortes.append(mover(caja(1.5, 4.6, 5, 0.3, 1), T(8 + i * 3.1, 1.4, H_) @ R('Y', 0.0)))
cortes.append(mover(cilindro(1.9, 6, 24), T(42, 1.2, H_ - 3)))
cortes.append(mover(poligonal([(0, -4), (0, 4)], lambda d: losa(4.6, 1.65, 1.6, 6)), T(0, 1.2, -H_)))
for s in (-1, 1):
    cortes.append(mover(cilindro(1.1, 4, 18), T(s * 9.5, 1.2, -H_ - 2.6)))
    for i in range(7):
        cortes.append(mover(caja(1.7, 1.0, 4, 0.3, 1), T(s * (48 + i * 2.6), -3.4, -H_)))
    # Atrás: las dos rejillas de abajo y los cuatro tornillos
    for i in range(13):
        cortes.append(mover(caja(1.25, 4, 2.6, 0.3, 1), T(s * (7 + i * 2.1), G, -33.5)))
    for sz in (-1, 1):
        cortes.append(mover(cilindro(1.9, 3.2, 24), T(s * 92, G - 1.3, sz * 24.0) @ R('X', -math.pi / 2)))
m.poner(restar(carcasa(), cortes), CARC, E_, tinte=ROSA, var=0.5)
print('carcasa lista', flush=True)

# fondo de los huecos (para que no se vea rosado adentro de los pozos de las palancas)
for x, z in (STICK_I, STICK_D):
    m.poner(cilindro(R_POZO - 0.05, 0.3, 48), HULE, FRENTE @ T(x, z, -6.1), tinte=OSCURO)

# ---------- Vidrio del frente ----------
m.poner(placa(agrandar(PANEL, -0.22), 0.8, [BORDE]), VID, FRENTE @ T(0, 0, -0.42), tinte=ROSA_VIDRIO, var=0.5)
hueco_p = rect(-PANT_W, -PANT_H + PANT_Z, PANT_W, PANT_H + PANT_Z)
m.poner(placa(BORDE, 0.8, [hueco_p]), NEGRO, FRENTE @ T(0, 0, -0.42), tinte=C('#0a090d'), var=0.5)

# ---------- Cruceta, botones chicos y sus dibujos ----------
m.poner(tecla(f_cruz(9.7, 3.35, 0.8, *CRUCETA), 2.3), BLANCO, FRENTE, tinte=HUESO, var=0.3)
for k in range(4):
    flecha = [(-1.1, 6.2), (1.1, 6.2), (0, 7.9)]
    m.poner(placa(flecha, 0.1), TINTA, FRENTE @ T(*CRUCETA, 2.32) @ R('Z', math.pi / 2 * k), tinte=C('#cfcad1'))
m.poner(tecla(f_losa(3.0, 3.0, 0.7, *CAPTURA), 0.9, 2, 0.35), BLANCO, FRENTE, tinte=HUESO, var=0.3)
m.poner(placa(circ(1.75, *CAPTURA, 32), 0.08, [circ(1.35, *CAPTURA, 32)]), TINTA, FRENTE @ T(0, 0, 0.92), tinte=C('#c3bec6'))
m.poner(tecla(f_circ(3.85, *CASA), 0.15, 2, 0.12), HULE, FRENTE, tinte=C('#a49fa8'), var=0.3)
m.poner(tecla(f_circ(3.0, *CASA), 0.95, 2, 0.35), BLANCO, FRENTE, tinte=HUESO, var=0.3)
casita = [(-1.7, 0.1), (0, 1.75), (1.7, 0.1), (1.15, 0.1), (1.15, -1.35), (-1.15, -1.35), (-1.15, 0.1)]
m.poner(placa(en(casita, *CASA), 0.08), TINTA, FRENTE @ T(0, 0, 0.97), tinte=GRIS)
m.poner(tecla(f_losa(2.65, 0.85, 0.3, *MENOS), 0.9, 2, 0.25), BLANCO, FRENTE, tinte=HUESO, var=0.3)
m.poner(tecla(f_cruz(2.65, 0.8, 0.2, *MAS, 2), 0.9, 2, 0.2), BLANCO, FRENTE, tinte=HUESO, var=0.3)


def boton(malla, letra, M):
    """Botón redondo con su letra, centrado en M."""
    malla.poner(tecla(f_circ(R_BOT), 2.0, 3, 0.6), BLANCO, M, tinte=HUESO, var=0.3)
    malla.poner(letras(letra, 4.6, 0.1, 0.02), TINTA, M @ T(0, 0, 2.02), tinte=GRIS)


for letra in 'XY':
    boton(m, letra, FRENTE @ T(*BOTONES[letra], 0))


# ---------- Gatillos: L y R al frente, ZL y ZR atrás ----------
def gatillo(lado, y0, y1, n0, n1, desde=157.0, recta=5.5, curva=None):
    """Barra blanca que sigue la esquina de arriba: del costado hacia el borde de arriba, entre y0 (frente) y y1 (atrás)."""
    ruta = []
    cx, cz = -(A - R_ESQ), H_ - R_ESQ
    for i in range(27):
        a = math.radians(desde + (90 - desde) * i / 26)
        d = Vector((math.cos(a), 0, math.sin(a)))
        ruta.append((Vector((cx, 0, cz)) + d * R_ESQ, d))
    for i in range(1, 4):
        ruta.append((Vector((cx + recta * i / 3, 0, H_)), Vector((0, 0, 1))))
    L_ = [0.0]
    for a, b in zip(ruta, ruta[1:]):
        L_.append(L_[-1] + (b[0] - a[0]).length)
    # más puntos cerca de las puntas, para que terminen redondas
    ts = sorted({round(x, 4) for x in [0, .006, .016, .03, .05, .5, .95, .97, .984, .994, 1] + [i / 24 for i in range(1, 24)]})
    v, f, k = [], [], 0
    for t in ts:
        s = t * L_[-1]
        i = max(0, min(len(L_) - 2, sum(1 for x in L_ if x <= s) - 1))
        u = (s - L_[i]) / (L_[i + 1] - L_[i])
        P = ruta[i][0].lerp(ruta[i + 1][0], u)
        N_ = ruta[i][1].lerp(ruta[i + 1][1], u).normalized()
        dp = min(t, 1 - t) * L_[-1]
        fin = math.sqrt(max(0.0, 1 - (1 - min(1.0, dp / 1.6)) ** 2))   # 0 en la punta, 1 ya adentro
        yb = curva(t) if curva else y1
        sale = n0 + (n1 - n0) * (0.35 + 0.65 * fin)
        r = min(0.8, (sale - n0) * 0.4)
        ya, yb2 = y0 + (1 - fin) * 0.9, yb - (1 - fin) * 0.9
        sec = [(n0, ya), (n0, yb2)]
        for j in range(5):
            b = math.pi / 2 * j / 4
            sec.append((sale - r + math.sin(b) * r, yb2 - r + math.cos(b) * r))
        for j in range(5):
            b = math.pi / 2 * j / 4
            sec.append((sale - r + math.cos(b) * r, ya + r - math.sin(b) * r))
        k = len(sec)
        for n_, y in sec:
            q = P + N_ * n_
            v.append(Vector((q.x * (-1 if lado > 0 else 1), y, q.z)))
    for j in range(len(ts) - 1):
        for i in range(k):
            i2 = (i + 1) % k
            f.append([j * k + i, j * k + i2, (j + 1) * k + i2, (j + 1) * k + i])
    f.append([i for i in range(k)][::-1])
    f.append([(len(ts) - 1) * k + i for i in range(k)])
    if lado > 0:
        f = [c[::-1] for c in f]
    return v, f


for s in (-1, 1):
    m.poner(gatillo(s, -4.9, -0.2, -3.0, 1.35), BLANCO, E_, tinte=HUESO, var=0.3)
    m.poner(gatillo(s, 1.0, 10.5, -4.5, 1.9, desde=150, recta=3.5, curva=lambda t: 5.6 + 5.2 * math.sin(math.pi * min(1, max(0, 0.08 + t * 0.86))) ** 0.6), BLANCO, E_, tinte=HUESO, var=0.3)

# Arriba: encendido y volumen (del color de la consola). Abajo: lengüeta del cargador.
m.poner(mover(cilindro(1.9, 2.4, 28, bisel=0.3), T(-63, 1.2, H_ - 2)), CARC, E_, tinte=ROSA, var=0.4)
for dx in (-3.6, 3.6):
    m.poner(mover(poligonal([(0.4, -2), (0.4, 0), (0.4, 0.25), (0.7, 0.45), (1.0, 0.5)], lambda d: losa(3.8 - d, 1.9 - d, max(0.15, 1.5 - d), 6)), T(-50 + dx, 1.2, H_)), CARC, E_, tinte=ROSA, var=0.4)
m.poner(caja(5.6, 0.7, 3, 0.2, 1), METAL, E_ @ T(0, 1.2, -H_ + 2.2), tinte=C('#8c8a90'))
for s in (-1, 1):
    for sz in (-1, 1):
        m.poner(cilindro(1.6, 0.7, 24, bisel=0.2), METAL, E_ @ T(s * 92, G - 1.0, sz * 24.0) @ R('X', -math.pi / 2), tinte=C('#4b484f'))
        for a in (0.4, 0.4 + math.pi / 2):
            m.poner(caja(1.9, 0.34, 0.06), HULE, E_ @ T(s * 92, G - 0.28, sz * 24.0) @ R('X', -math.pi / 2) @ R('Z', a), tinte=OSCURO)

# «E ♥ V» en la espalda, con la letra del sitio (se lee desde atrás)
ATRAS = E_ @ T(0, G, 5.0) @ R('Z', math.pi) @ FR
LETRA = bpy.data.fonts.load(os.path.join(PROYECTO, 'trailer', 'fonts', 'InstrumentSerif-Italic.ttf'))


def letras_sitio(texto, alto, grosor):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body, cu.font, cu.size, cu.extrude = texto, LETRA, alto, grosor / 2
    cu.align_x, cu.align_y, cu.resolution_u = 'CENTER', 'CENTER', 6
    ob = bpy.data.objects.new('t', cu)
    bpy.context.scene.collection.objects.link(ob)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bpy.data.objects.remove(ob)
    v, f = _de(bm)
    xs, ys = [p.x for p in v], [p.y for p in v]
    c = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 0))
    return [p - c for p in v], f


for t, x in (('E', -25), ('V', 25)):
    m.poner(letras_sitio(t, 34, 0.16), TINTA, ATRAS @ T(x, 0, 0.02), tinte=C('#fffaf8'))
m.poner(placa([(x, y - 1.2) for x, y in corazon(20, 72)], 0.16), TINTA, ATRAS @ T(0, 0, 0.02), tinte=C('#fffaf8'))
ob_con = m.objeto(32, e_con)

# ---------- Pantalla: solo el plano (el juego le pone la imagen y el vidrio) ----------
me = bpy.data.meshes.new('pantalla')
esq = [FRENTE @ Vector((sx * PANT_W, sz * PANT_H + PANT_Z, -0.03)) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
me.from_pydata([tuple(p) for p in esq], [], [[0, 1, 2, 3]])
uv = me.uv_layers.new(name='UVMap')
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[i].uv = c
me.materials.append(material_liso('pantalla', '#08070c', 0.06))
ob_pan = bpy.data.objects.new('pantalla', me)
bpy.context.scene.collection.objects.link(ob_pan)
ob_pan.parent = e_con


# ---------- Palancas ----------
def palanca(nombre, x, z):
    pivote = FRENTE @ Vector((x, z, -4.5))
    e = vacio(nombre, pivote, e_con)  # (el eje va en un nodo aparte: al comprimir la malla se le corre el origen)
    p = Malla(nombre + '-malla')
    M = FRENTE @ T(x, z, 0)
    # base de caucho oscuro (la bola donde gira)
    p.poner(torno([(0, -5.6), (8.0, -5.6), (9.3, -4.6), (9.0, -3.2), (7.4, -1.4), (5.2, 0.1), (3.9, 1.1), (3.6, 2.2), (3.6, 4.6), (0, 4.6)], 48), HULE, M, tinte=C('#26232a'), var=0.4)
    # la copa blanca: aro levantado, centro hundido y cuatro muescas
    copa = torno([(0, 3.4), (5.9, 3.4), (7.0, 3.75), (7.7, 4.5), (R_CAP, 5.3), (R_CAP, 6.5), (7.72, 7.15), (7.3, 7.5), (6.8, 7.6), (6.3, 7.5),
                  (5.95, 7.15), (5.7, 6.85), (5.0, 6.65), (3.4, 6.45), (1.7, 6.35), (0, 6.32)], 72)
    mues = [mover(caja(3.0, 0.75, 1.4, 0.1, 1), R('Z', math.pi / 2 * i) @ T(7.1, 0, 7.85)) for i in range(4)]
    p.poner(restar(copa, mues), BLANCO, M, tinte=HUESO, var=0.3)
    o = p.objeto(40, e, pivote)
    o.location = (0, 0, 0)
    return o


ob_si, ob_sd = palanca('stick-izq', *STICK_I), palanca('stick-der', *STICK_D)


# ---------- A y B (aparte, para que se hundan) ----------
def suelto(letra):
    pivote = FRENTE @ Vector((*BOTONES[letra], 0))
    p = Malla(f'boton-{letra.lower()}')
    boton(p, letra, FRENTE @ T(*BOTONES[letra], 0))
    return p.objeto(32, e_con, pivote)


ob_a, ob_b = suelto('A'), suelto('B')

# ---------- Atril: corazón de cerámica con filo dorado y los brazos que sostienen la consola ----------
at = Malla('atril')


def corazon_redondo(alto, n=110, suavidad=26):
    """Corazón con la punta y la hendija redondeadas y los puntos parejos (así se puede encoger sin que se cruce)."""
    P = [Vector(p) for p in corazon(alto, 600)]
    L_ = [0.0]
    for a, b in zip(P, P[1:] + P[:1]):
        L_.append(L_[-1] + (b - a).length)
    out, j = [], 0
    for i in range(n):
        s = L_[-1] * i / n
        while L_[j + 1] < s:
            j += 1
        out.append(P[j].lerp(P[(j + 1) % len(P)], (s - L_[j]) / max(1e-9, L_[j + 1] - L_[j])))
    for _ in range(suavidad):
        out = [out[i] * 0.5 + (out[i - 1] + out[(i + 1) % n]) * 0.25 for i in range(n)]
    return [(p.x, p.y) for p in out]


CORA = [(x, y - 0.02) for x, y in corazon_redondo(0.64)]   # la punta mira al frente


def cojin():
    """El corazón de cerámica: canto redondo y la cara de arriba apenas abombada (anillos que se cierran al centro)."""
    filas = [[(x, y, z) for x, y in (agrandar(CORA, -d) if d else CORA)] for d, z in
             [(0.012, 0.0), (0.004, 0.003), (0.0, 0.012), (0.0, 0.034), (0.003, 0.044), (0.01, 0.0515), (0.02, 0.0555)]]
    for e, z in [(0.94, 0.0572), (0.85, 0.0588), (0.72, 0.0602), (0.55, 0.0612), (0.36, 0.0618), (0.18, 0.062)]:
        filas.append([(x * e, y * e, z) for x, y, _ in filas[6]])
    k = len(CORA)
    v = [Vector(p) for fila in filas for p in fila]
    f = [[j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i] for j in range(len(filas) - 1) for i in range(k)]
    v.append(Vector((0, 0, 0.0621)))
    f += [[(len(filas) - 1) * k + i, (len(filas) - 1) * k + (i + 1) % k, len(v) - 1] for i in range(k)]
    v.append(Vector((0, 0, 0)))
    f += [[(i + 1) % k, i, len(v) - 1] for i in range(k)]
    return v, f


at.poner(cojin(), CER, T(0, 0.02, 0), tinte=C('#fbeee6'), var=0.4)


def filo(contorno, z, r, lados=10):
    v, f = [], []
    for j in range(lados):
        a = TAU * j / lados
        v += [Vector((x, y, z + math.sin(a) * r)) for x, y in agrandar(contorno, math.cos(a) * r)]
    k = len(v) // lados
    for j in range(lados):
        for i in range(k):
            f.append([j * k + i, j * k + (i + 1) % k, ((j + 1) % lados) * k + (i + 1) % k, ((j + 1) % lados) * k + i])
    return v, f


at.poner(filo(CORA, 0.0135, 0.0125), ORO, T(0, 0.02, 0), tinte=DORADO, var=0.4)


def con(x, y, z):
    """Un punto de la consola (en mm), ya inclinada y en su sitio."""
    return Matrix.Translation(CENTRO) @ R('X', INCLINA) @ E_ @ Vector((x, y, z))


R_T = 0.0135   # grosor de los brazos
aire = G + R_T / U + 0.1
piso = -H_ - R_T / U - 0.1
pie = Vector((0, 0.1, 0.059))
# tallo: del corazón sube por detrás hasta la mitad de la espalda y termina en un botón dorado
tallo = catmull([pie, (0, 0.118, 0.16), (0, 0.145, 0.28), con(0, aire + 1.0, -33), con(0, aire, -22), con(0, aire, -14)], 10)
at.poner(tubo(tallo, [R_T * 1.15] * len(tallo), 14), ORO, tinte=DORADO, var=0.4)
at.poner(mover(torno([(0, -0.004), (0.026, -0.004), (0.03, 0.0), (0.03, 0.006), (0.026, 0.011), (0, 0.012)], 36), Matrix.Translation(con(0, G + 0.3, -13.5)) @ R('X', INCLINA) @ R('X', -math.pi / 2)), ORO, tinte=DORADO)
at.poner(mover(torno([(0.044, 0), (0.044, 0.006), (0.034, 0.013), (0.023, 0.02), (0.018, 0.034), (0, 0.034)], 36), Matrix.Translation(pie - Vector((0, 0, 0.001)))), ORO, tinte=DORADO)
# los dos brazos: salen del tallo, pasan por debajo y suben un poquito al frente
for s in (-1, 1):
    P = catmull([con(0, aire + 1.6, -35), con(s * 20, aire + 1.4, -38), con(s * 42, aire + 0.4, -43.5), con(s * 47, aire - 4, piso + 0.2), con(s * 48, 0, piso), con(s * 48, -aire + 4, piso),
                 con(s * 48, -aire - 0.2, piso + 3.2), con(s * 48, -aire - 1.2, -H_ + 2.2)], 9)
    at.poner(tubo(P, R_T, 14), ORO, tinte=DORADO, var=0.4)
    at.poner(mover(esfera(R_T * 1.45, seg=24, an=14), Matrix.Translation(con(s * 48, -aire - 1.4, -H_ + 3.4))), ORO, tinte=DORADO)
ob_at = at.objeto(40)
bpy.context.view_layer.update()
print('triangulos', triangulos(), flush=True)

TOMAS = [(0.0, 0.2), (-0.6, 0.45), (2.7, 0.2)]
if VISTA:
    vistas('switch', 0.8, TOMAS, centro=(0, 0, 0.42), radio=2.7, muestras=48)
    vistas('switch-cerca', 0.8, [(-0.35, 0.3)], centro=(-0.33, 0, 0.6), radio=1.1, muestras=64)
    vistas('switch-der', 0.8, [(0.35, 0.5)], centro=(0.33, 0, 0.6), radio=1.1, muestras=64)
    vistas('switch-atras', 0.8, [(math.pi, 0.15), (2.4, 0.9)], centro=(0, 0, 0.55), radio=1.9, muestras=48)
else:
    tex = [ob_con, ob_si, ob_sd, ob_a, ob_b, ob_at]
    desplegar(tex, 0.0015)
    guardar_blend('switch-lite')
    ob_at.location.y += 3  # el atril se hornea aparte: la consola se levanta y no debe llevar su sombra pegada
    bpy.context.view_layer.update()
    fin = hornear('switch-lite', tex, 2048, luz=False, ao_dist=0.05, sombra=0.35)
    ob_at.location.y -= 3
    bpy.context.view_layer.update()
    poner_final(tex, fin)
    exportar('switch-lite')
    vistas('switch-final', 0.8, TOMAS, centro=(0, 0, 0.42), radio=2.7, muestras=48)
    vistas('switch-final-cerca', 0.8, [(-0.35, 0.3)], centro=(-0.33, 0, 0.6), radio=1.1, muestras=64)
