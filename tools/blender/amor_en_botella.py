# Amor en una botella (día 12): botella de vidrio con arena rosada, conchitas y una carta enrollada adentro,
# tapa de corcho con cordel, y nuestra foto (la de 2022 del día 5) colgada al frente con un ganchito de madera.
# Nodos: botella (todo lo horneado) · vidrio (transparente; el juego le pone su vidrio) · foto (la foto, con su
# propia textura para que se vea nítida).
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(12)
FOTO = os.path.join(PROYECTO, 'src', 'gifts', 'fotos', 'd05-2022.webp')
R_IN = 0.192  # por dentro del vidrio (el cuerpo)


# ---------- Materiales ----------
def m_corcho(n):
    p = n.pos
    f = n.ruido(p, 70, 6, 0.68)
    v = n.voronoi(n.escala(p, (1, 1, 0.55)), 95, 'F1')
    poro = n.mapa(v, 0.1, 0.26, 1, 0)
    mota = n.ruido(n.escala(p, (1, 1, 0.45)), 120, 3)
    c = n.rampa(f, [(0.3, '#a9743f'), (0.5, '#c9965c'), (0.7, '#e0b580')])
    c = n.mezcla(n.mate('MULTIPLY', poro, n.mapa(n.ruido(p, 30, 2), 0.42, 0.58, 0.05, 0.85)), c, '#553318')
    c = n.mezcla(n.mapa(mota, 0.62, 0.7, 0, 0.6), c, '#7a4b24')
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.85, 0.3, 0, 0.6), c, '#4b2c13')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.006), 0.35), c, '#f0cd9c')
    return dict(color=c, rug=0.86, altura=n.mate('SUBTRACT', n.mate('MULTIPLY', f, 0.7), n.mate('MULTIPLY', poro, 0.9)), fuerza=0.004)


def m_arena(n):
    """Arena rosada de coral, con granitos blancos y oscuros."""
    p = n.pos
    g1 = n.voronoi(p, 900, 'F1')
    g2 = n.voronoi(n.vec('ADD', p, (1.3, 2.1, 0.7)), 520, 'F1')
    mancha = n.ruido(p, 18, 3)
    c = n.rampa(mancha, [(0.35, '#e77f8c'), (0.5, '#f2a3a9'), (0.65, '#f8c4c3')])
    c = n.mezcla(n.mapa(n.ruido(p, 400, 2), 0.62, 0.7, 0, 0.8), c, '#fff4ef')
    c = n.mezcla(n.mapa(n.ruido(n.vec('ADD', p, (5, 1, 3)), 380, 2), 0.66, 0.72, 0, 0.7), c, '#b84a5d')
    c = n.mult(c, n.tinte)
    c = n.mezcla(n.mapa(n.ao(0.05, 8), 0.85, 0.3, 0, 0.55), c, '#8c3444')
    h = n.mate('ADD', n.mate('SUBTRACT', 1.0, g1), n.mate('MULTIPLY', n.mate('SUBTRACT', 1.0, g2), 0.6))
    return dict(color=c, rug=0.95, altura=h, fuerza=0.0012)


def m_concha(n):
    """Conchitas: nácar con estrías; el color va en el tinte."""
    p = n.pos
    f = n.ruido(p, 160, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.9), n.hsv(n.tinte, s=0.8, v=1.08))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.3, v=0.55))
    return dict(color=c, rug=0.45, altura=f, fuerza=0.0006)


def m_estrella(n):
    """Estrella de mar: puntitos en relieve."""
    p = n.pos
    v = n.voronoi(p, 260, 'F1')
    bolita = n.mapa(v, 0.0, 0.32, 1, 0)
    c = n.mezcla(n.mate('MULTIPLY', bolita, 0.75), n.tinte, n.hsv(n.tinte, s=0.55, v=1.2))
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.85, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.3, v=0.45))
    return dict(color=c, rug=0.8, altura=bolita, fuerza=0.0015)


def m_madera(n):
    p = n.pos
    v = n.onda(n.escala(p, (1, 1, 1)), 140, 6, 3, 'Z')
    c = n.mezcla(n.mapa(v, 0.2, 0.8), '#c99b65', '#e8c48f')
    c = n.mezcla(n.mapa(n.ao(0.01, 8), 0.85, 0.3, 0, 0.5), c, '#7b5430')
    return dict(color=c, rug=0.75, altura=v, fuerza=0.0005)


def m_polaroid(n):
    """Cartulina blanca de la foto, apenas satinada."""
    p = n.pos
    f = n.ruido(p, 300, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#f4f1ea', '#fbf9f4')
    c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.85, 0.3, 0, 0.5), c, '#a9a39a')
    return dict(color=c, rug=0.55, altura=f, fuerza=0.0003)


CORCHO = material('corcho', m_corcho, 0.004)
ARENA = material('arena', m_arena, 0.002)
CONCHA = material('concha', m_concha, 0.002)
ESTRELLA = material('estrella', m_estrella, 0.002)
PAPEL = material('papel', papel, 0.001)
SATIN = material('satin', satin('#b8243f', (0.28, 0.4)), 0.002)
CUERDA = material('cuerda', cuerda, 0.001)
MADERA = material('madera', m_madera, 0.0015)
METAL = material('metal', liso(0.3, 1.0, 0.1), 0.0)
POLAROID = material('polaroid', m_polaroid, 0.0015)
TINTA = material('tinta', liso(0.7, 0.0, 0.1), 0.0)


def m_vidrio():
    m = bpy.data.materials.new('vidrio')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexa('#e4f4f1')
    b.inputs['Roughness'].default_value = 0.04
    b.inputs['Alpha'].default_value = 0.17
    b.inputs['IOR'].default_value = 1.45
    m.surface_render_method = 'BLENDED'
    m.use_backface_culling = True
    return m


def m_foto():
    im = bpy.data.images.load(FOTO)
    # Los negros puros se confunden con el fondo de las texturas al optimizar: se levantan un pelito.
    a = np.empty(im.size[0] * im.size[1] * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(-1, 4)
    a[:, :3] = np.maximum(a[:, :3], 0.014)
    im.pixels.foreach_set(a.ravel())
    im.name = 'nuestra-foto'
    im.file_format = 'PNG'
    im.pack()
    m = bpy.data.materials.new('foto')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    tx = t.nodes.new('ShaderNodeTexImage')
    tx.image = im
    t.links.new(tx.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.32
    return m, im.size[0] / im.size[1]


VIDRIO = m_vidrio()
FOTO_MAT, ASPECTO = m_foto()


# ---------- El vidrio ----------
PERFIL = [(0, 0.006), (0.12, 0.0), (0.186, 0.004), (0.199, 0.018), (0.202, 0.045), (0.203, 0.36), (0.199, 0.405), (0.184, 0.452),
          (0.156, 0.498), (0.121, 0.54), (0.093, 0.574), (0.081, 0.606), (0.078, 0.64), (0.078, 0.688), (0.086, 0.696), (0.09, 0.71),
          (0.087, 0.724), (0.077, 0.73), (0.066, 0.728), (0.064, 0.7), (0.065, 0.62)]
gl = Malla('vidrio')
gl.poner(torno(PERFIL, 72), VIDRIO, var=0.5)
ob_vidrio = gl.objeto(60)


def radio_en(z):
    """Radio de afuera del vidrio a la altura z (para no atravesarlo)."""
    for (r0, z0), (r1, z1) in zip(PERFIL, PERFIL[1:]):
        if z0 <= z <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return 0.2


# ---------- Adentro: arena, conchitas y la carta ----------
b = Malla('botella')


def duna(r, a):
    return 0.118 + 0.022 * math.sin(a * 2 + 0.6) * (r / R_IN) + 0.012 * math.cos(a * 3 - r * 18) + 0.03 * (r / R_IN) ** 2


def arena():
    v, f = [], []
    anillos, seg = 14, 64
    # pared (pegada al vidrio) y fondo
    filas = []
    for z in (0.012, 0.03):
        fila = []
        for i in range(seg):
            a = TAU * i / seg
            fila.append(len(v))
            v.append(Vector((math.cos(a) * (R_IN - 0.006 + (z - 0.012) * 0.4), math.sin(a) * (R_IN - 0.006 + (z - 0.012) * 0.4), z)))
        filas.append(fila)
    # superficie: anillos hacia el centro, ondulada
    for k in range(anillos + 1):
        r = R_IN * (1 - k / anillos) * 0.999
        fila = []
        for i in range(seg):
            a = TAU * i / seg
            if r < 1e-4:
                if i == 0:
                    v.append(Vector((0, 0, duna(0, 0))))
                fila.append(len(v) - 1)
                continue
            fila.append(len(v))
            v.append(Vector((math.cos(a) * r, math.sin(a) * r, duna(r, a))))
        filas.append(fila)
    for A, B in zip(filas, filas[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            q = []
            for x in (A[i], A[j], B[j], B[i]):
                if x not in q:
                    q.append(x)
            if len(q) > 2:
                f.append(q)
    f.append(filas[0][::-1])  # fondo
    return v, f


b.poner(arena(), ARENA, var=0.5)


def concha_abanico(e, costillas=11):
    """Concha de abanico (vieira) en el plano XY, mirando hacia +Z."""
    v, f = [], []
    nr, na = 7, costillas * 4
    for i in range(nr + 1):
        rho = 0.12 + 0.88 * i / nr
        for j in range(na + 1):
            ph = -1.0 + 2.0 * j / na
            r = rho * (1 - 0.18 * ph * ph)
            x, y = math.sin(ph) * r, math.cos(ph) * r - 0.35
            z = 0.22 * rho * (1 - rho * 0.55) + 0.05 * abs(math.sin(ph * costillas * math.pi / 2)) * rho
            v.append(Vector((x * e, y * e, z * e)))
    for i in range(nr):
        for j in range(na):
            a = i * (na + 1) + j
            f.append([a, a + 1, a + na + 2, a + na + 1])
    return v, f


def caracol(e):
    """Caracolito en espiral."""
    P, R_ = [], []
    for i in range(46):
        t = i / 45
        a = t * TAU * 3.1
        r = 0.36 * (1 - t) ** 1.2
        P.append(Vector((math.cos(a) * r, math.sin(a) * r, t * 0.95)))
        R_.append(0.36 * (1 - t) ** 1.1 + 0.02)
    return mover(tubo(P, R_, 10), S(e))


def estrella_mar(e):
    pts = []
    for i in range(60):
        a = TAU * i / 60
        k = (math.cos(a * 5) + 1) / 2
        r = 0.32 + 0.68 * k ** 1.6
        pts.append((math.cos(a + math.pi / 2) * r * e, math.sin(a + math.pi / 2) * r * e))
    v, f = placa(pts, e * 0.22)
    # lomo redondeado: más alto en el centro
    v = [Vector((p.x, p.y, p.z + (e * 0.12 * (1 - min(1, Vector((p.x, p.y)).length / e)) if p.z > 0 else 0))) for p in v]
    return v, f


def sobre_arena(x, y):
    a = math.atan2(y, x)
    return duna(math.hypot(x, y), a)


for x, y, rot, e, col in [(0.1, -0.07, 0.6, 0.05, '#f7d2bd'), (-0.12, 0.05, -0.9, 0.042, '#f4b8a6'), (0.03, 0.12, 2.2, 0.038, '#fbe4d2')]:
    z = sobre_arena(x, y)
    b.poner(concha_abanico(1), CONCHA, T(x, y, z - 0.004) @ R('Z', rot) @ R('X', 0.25) @ S(e), tinte=C(col), var=rnd())
z = sobre_arena(-0.06, -0.12)
b.poner(caracol(0.045), CONCHA, T(-0.06, -0.12, z + 0.004) @ R('Y', 1.25) @ R('Z', 0.4), tinte=C('#f1d7b8'), var=0.3)
z = sobre_arena(0.12, 0.06)
b.poner(estrella_mar(0.045), ESTRELLA, T(0.12, 0.06, z + 0.006) @ R('Z', 0.4) @ R('X', 0.08), tinte=C('#f08a4b'), var=0.5)
# corazoncitos de vidrio de mar entre la arena
for x, y, col in [(-0.02, -0.03, '#e85a77'), (0.07, 0.13, '#f7a2b8'), (-0.14, -0.06, '#c8e8e0')]:
    z = sobre_arena(x, y)
    b.poner(placa(corazon(0.03, 28), 0.008), CONCHA, T(x, y, z + 0.002) @ R('Z', rnd(0, 6)) @ R('X', 0.15), tinte=C(col), var=0.8)


# La carta enrollada, amarrada con una cinta roja, recostada en la arena
def rollo(L, r, vueltas=2.6, grosor=0.0026, seg=40):
    v, f = [], []
    filas = []
    for i in range(seg + 1):
        t = i / seg
        a = t * vueltas * TAU
        q = r * (0.36 + 0.62 * t ** 0.9) + (0.07 * r * max(0, (t - 0.93) / 0.07))
        fila = []
        for d in (-grosor / 2, grosor / 2):
            for s in (-1, 1):
                x = s * (L / 2 + 0.003 * math.sin(a * 1.7 + s))
                fila.append(len(v))
                v.append(Vector((x, math.cos(a) * (q + d), math.sin(a) * (q + d))))
        filas.append(fila)
    for a, b_ in zip(filas, filas[1:]):
        f += [[a[0], a[1], b_[1], b_[0]], [a[3], a[2], b_[2], b_[3]], [a[2], a[0], b_[0], b_[2]], [a[1], a[3], b_[3], b_[1]]]
    a, b_ = filas[0], filas[-1]
    f += [[a[0], a[2], a[3], a[1]], [b_[0], b_[1], b_[3], b_[2]]]
    return v, f


L_CARTA, R_CARTA = 0.25, 0.034
MC = T(0.0, 0.0, 0.205) @ R('Z', 0.42) @ R('Y', -0.5)  # inclinada: una punta en la arena y la otra hacia el cuello
b.poner(rollo(L_CARTA, R_CARTA), PAPEL, MC, tinte=C('#f6ecd6'))
# cinta alrededor del rollo y su moñito
aro = [Vector((0.006 * math.sin(a * 2), math.cos(a) * (R_CARTA + 0.004), math.sin(a) * (R_CARTA + 0.004))) for a in [TAU * i / 40 for i in range(41)]]
b.poner(cinta(aro, [Vector((0.009, 0, 0))] * len(aro), 0.002, 0.0, 3), SATIN, MC, tinte=(1, 1, 1), var=0.4)
mono(b, SATIN, MC @ T(0, -R_CARTA - 0.002, 0.004) @ R('X', -0.3), 0.3, (1, 1, 1), ancho=0.055, vuelo=0.27, colas=0.32, abre=0.25, grosor=0.008, pasos=7, cruz=4)

# ---------- El corcho y el cordel ----------
b.poner(torno([(0, 0.632), (0.058, 0.632), (0.063, 0.64), (0.064, 0.7), (0.068, 0.728), (0.079, 0.736), (0.084, 0.8), (0.081, 0.812), (0.07, 0.816), (0, 0.816)], 48), CORCHO)
# vueltas de cordel en el cuello (en espiral, apretadas)
vueltas = [Vector((math.cos(a) * 0.0845, math.sin(a) * 0.0845, 0.618 + 0.042 * a / (TAU * 4.5))) for a in [TAU * 4.5 * i / 260 for i in range(261)]]
cordel(b, CUERDA, vueltas, 0.0072, 2, 5.0, 5)
# nudo al frente y dos puntas, una hacia la foto
nudo = Vector((0.0, -0.093, 0.645))
b.poner(esfera(0.011, 1.2, 0.8, 1.0, 12, 8), CUERDA, T(*nudo))
for pts in ([nudo, (0.03, -0.1, 0.62), (0.05, -0.103, 0.585), (0.058, -0.106, 0.55)],):
    cordel(b, CUERDA, catmull(pts, 6), 0.0065, 2, 5.0, 5)

# ---------- La foto, colgada con un ganchito ----------
AN, AL = 0.18, 0.252           # tarjeta (tipo instax)
FA = 0.155                     # ancho de la foto
FL = FA / ASPECTO              # alto de la foto
Y_FOTO = -0.228
Z_ARRIBA = 0.472
MF = T(0.0, Y_FOTO, Z_ARRIBA) @ R('Y', -0.05) @ R('X', 0.065)  # cuelga del borde de arriba, un poquito ladeada
b.poner(caja(AN, 0.0024, AL, 0.0008, 1), POLAROID, MF @ T(0, 0, -AL / 2))
# corazón dibujado en el margen de abajo
b.poner(placa(corazon(0.029, 30), 0.0004), TINTA, MF @ T(0, -0.0014, -AL + 0.022) @ R('X', math.pi / 2), tinte=C('#d12f4b'))
# ganchito de madera (dos palitos y el resorte) apretando la foto y el cordel
for s in (-1, 1):
    b.poner(caja(0.011, 0.0042, 0.05, 0.0012, 1), MADERA, MF @ T(0, s * 0.0034, 0.008) @ R('X', s * 0.05))
b.poner(anillo(0.0042, 0.0011, 16, 6), METAL, MF @ T(0, 0, 0.012) @ R('Y', math.pi / 2), tinte=(1, 1, 1))
cordel(b, CUERDA, catmull([nudo, (0.0, -0.13, 0.592), (0.0, -0.187, 0.535), Vector((0, Y_FOTO, Z_ARRIBA + 0.03))], 8), 0.0065, 2, 5.0, 5)
ob_b = b.objeto(40)

# la foto (con su textura): un poquito por delante de la cartulina
fv = [Vector((-FA / 2, 0, -FL)), Vector((FA / 2, 0, -FL)), Vector((FA / 2, 0, 0)), Vector((-FA / 2, 0, 0))]
M_ = MF @ T(0, -0.0014, -0.016)
me = bpy.data.meshes.new('foto')
me.from_pydata([tuple(M_ @ p) for p in fv], [], [[0, 1, 2, 3]])
me.materials.append(FOTO_MAT)
uv = me.uv_layers.new(name='UVMap')
for li, (u, v_) in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[li].uv = (u, v_)
ob_foto = bpy.data.objects.new('foto', me)
bpy.context.scene.collection.objects.link(ob_foto)

print('triangulos', triangulos(), flush=True)

TOMAS = [(-0.35, 0.22), (0.55, 0.35), (2.7, 0.25)]
if VISTA:
    vistas('botella', 0.85, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.4), radio=2.0)
    vistas('botella-cerca', 0.85, [(0.0, 0.1)], lado=640, muestras=48, centro=(0, -0.2, 0.36), radio=0.9)
else:
    tex = [ob_b]
    desplegar(tex, 0.0012)
    guardar_blend('amor-en-botella')
    ob_vidrio.hide_render = True
    ob_foto.hide_render = True
    fin = hornear('amor-en-botella', tex, 2048, luz=False, ao_dist=0.05, sombra=0.45)
    ob_vidrio.hide_render = False
    ob_foto.hide_render = False
    poner_final(tex, fin)
    exportar('amor-en-botella')
    vistas('botella-final', 0.85, TOMAS, lado=640, muestras=48, centro=(0, 0, 0.4), radio=2.0)
