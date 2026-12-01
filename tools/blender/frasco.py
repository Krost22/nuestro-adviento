# Frasco de notas (en la mesa): vidrio, tapa de corcho, moño, etiqueta y los papelitos enrollados.
# Nodos: vidrio (el juego le pone su vidrio) · notas (papelitos y lucecitas) · adorno (moño, cordel y etiqueta)
#        tapa (el corcho, con el pivote en su base) · nota (el papelito que sale, con el pivote en su centro)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *

empezar(41)
R_IN = 0.405   # por dentro del vidrio
R_OUT = 0.435
Z_HOMBRO = 0.79
Z_BOCA = 1.0


# ---------- Materiales ----------
def m_corcho(n):
    p = n.pos
    f = n.ruido(p, 34, 6, 0.68)
    v = n.voronoi(n.escala(p, (1, 1, 0.55)), 46, 'F1')
    poro = n.mapa(v, 0.1, 0.26, 1, 0)
    mota = n.ruido(n.escala(p, (1, 1, 0.45)), 60, 3)
    c = n.rampa(f, [(0.3, '#a9743f'), (0.5, '#c9965c'), (0.7, '#e0b580')])
    c = n.mezcla(n.mate('MULTIPLY', poro, n.mapa(n.ruido(p, 15, 2), 0.42, 0.58, 0.05, 0.85)), c, '#553318')
    c = n.mezcla(n.mapa(mota, 0.62, 0.7, 0, 0.6), c, '#7a4b24')
    c = n.mezcla(n.mapa(n.ao(0.06, 8), 0.85, 0.3, 0, 0.6), c, '#4b2c13')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.012), 0.35), c, '#f0cd9c')
    return dict(color=c, rug=0.86, altura=n.mate('SUBTRACT', n.mate('MULTIPLY', f, 0.7), n.mate('MULTIPLY', poro, 0.9)), fuerza=0.008)


def m_quemado(n):
    """El corazón quemado en el corcho."""
    f = n.ruido(n.pos, 80, 4)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#2c170b', '#51301a')
    return dict(color=c, rug=0.9, altura=f, fuerza=0.003)


PAPEL = material('papel', papel, 0.001)
CORCHO = material('corcho', m_corcho, 0.008)
QUEMADO = material('quemado', m_quemado, 0.001)
SATIN = material('satin', satin('#c94c7e', (0.26, 0.38)), 0.003)
KRAFT = material('kraft', carton, 0.002)
CUERDA = material('cuerda', cuerda, 0.001)
HILO = material('hilo', liso(0.6, 0.0, 0.2), 0.0008)
ORO = material('oro', liso(0.26, 1.0, 0.15), 0.0015)
COBRE = material('cobre', liso(0.35, 0.8, 0.1), 0.0)
FOCO = material('foco', brilla, 0.0)
TINTA = material('tinta', liso(0.8, 0.0, 0.1), 0.0)
VIDRIO = material_liso('vidrio', '#ffffff', 0.05)

PAPELES = ['#fff3dc', '#ffd9e2', '#f7b9cb', '#fbe3b4', '#d5ead2', '#e7d7f2', '#fff8ee', '#f4c9a6', '#f08aa8', '#cfe5ea']
HILOS = ['#c2263f', '#e6b34a', '#f7f0e4', '#d13b70', '#3f7d55']


# ---------- Los papelitos ----------
def rollo(L, r, vueltas=2.5, grosor=0.0032, seg=34):
    """Papel enrollado (eje X): una espiral con la punta un poco suelta."""
    v, f = [], []
    filas = []
    for i in range(seg + 1):
        t = i / seg
        a = t * vueltas * TAU
        q = r * (0.36 + 0.62 * t ** 0.9) + (0.07 * r * max(0, (t - 0.93) / 0.07))
        fila = []
        for d in (-grosor / 2, grosor / 2):
            # las orillas del papel no quedan perfectamente parejas
            for s in (-1, 1):
                x = s * (L / 2 + 0.006 * math.sin(a * 1.7 + s) + 0.016 * (0.5 - t))
                fila.append(len(v))
                v.append(Vector((x, math.cos(a) * (q + d), math.sin(a) * (q + d))))
        filas.append(fila)
    for a, b in zip(filas, filas[1:]):
        f += [[a[0], a[1], b[1], b[0]], [a[3], a[2], b[2], b[3]], [a[2], a[0], b[0], b[2]], [a[1], a[3], b[3], b[1]]]
    a, b = filas[0], filas[-1]
    f += [[a[0], a[2], a[3], a[1]], [b[0], b[1], b[3], b[2]]]
    return v, f


def poner_rollo(m, M, L, r, papel_, hilo, sueltas=True):
    m.poner(rollo(L, r, rnd(2.2, 2.9)), PAPEL, M, tinte=C(papel_))
    m.poner(mover(anillo(r * 1.015, 0.0075, 20, 5), R('Y', math.pi / 2)), HILO, M, tinte=C(hilo))
    m.poner(mover(anillo(r * 1.012, 0.007, 20, 5), T(rnd(0.006, 0.014), 0, 0) @ R('Y', math.pi / 2) @ R('X', rnd(-0.16, 0.16))), HILO, M, tinte=C(hilo))
    if sueltas:  # moñito del hilo
        for s in (-1, 1):
            P = catmull([(0, 0, r), (s * 0.018, 0.016, r + 0.02), (s * 0.04, 0.012, r + 0.016), (s * 0.03, -0.006, r + 0.005), (0, 0, r + 0.004)], 3)
            m.poner(tubo(P, 0.0042, 4), HILO, M, tinte=C(hilo))
        m.poner(esfera(0.0095, seg=6, an=5), HILO, M @ T(0, 0, r + 0.005), tinte=C(hilo))


def origami(e):
    """Corazón de papel doblado (grueso, con el doblez del centro)."""
    borde = corazon(e, 32)
    n, anillos = len(borde), 4
    v, f = [], []
    for s in (1, -1):
        o = len(v)
        v.append(Vector((0, 0, s * 0.02)))
        for k in range(1, anillos + 1):
            t = k / anillos
            for x, y in borde:
                # panzudo, con el doblez marcado en el centro y el filo delgado
                z = 0.004 + 0.02 * (1 - t * t) + 0.012 * min(1, abs(x) / (0.16 * e)) * (1 - t)
                v.append(Vector((x * t, y * t, s * z)))
        for i in range(n):
            j = (i + 1) % n
            c = [[o, o + 1 + i, o + 1 + j]]
            for k in range(anillos - 1):
                a, b = o + 1 + k * n, o + 1 + (k + 1) * n
                c.append([a + i, b + i, b + j, a + j])
            f += c if s > 0 else [q[::-1] for q in c]
    a, b = 1 + (anillos - 1) * n, (1 + anillos * n) + 1 + (anillos - 1) * n
    f += [[a + i, b + i, b + (i + 1) % n, a + (i + 1) % n] for i in range(n)]
    return v, f


def simular(piezas, cuadros=220, K=10.0):
    """Deja caer las piezas dentro del frasco (física de Blender, a otra escala para que sea estable)."""
    sc = bpy.context.scene
    bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world
    rw.substeps_per_frame = 20
    rw.solver_iterations = 30
    rw.point_cache.frame_end = cuadros
    # las paredes (rectas y altas, para que nada se salga)
    pared = torno([(0, 0.06), (0.3, 0.06), (R_IN - 0.05, 0.075), (R_IN - 0.012, 0.12), (R_IN - 0.008, 9.0), (R_IN + 0.2, 9.0), (R_IN + 0.2, -0.1), (0, -0.1)], 40)
    me = bpy.data.meshes.new('pared')
    me.from_pydata([tuple(p * K) for p in pared[0]], [], pared[1])
    op = bpy.data.objects.new('pared', me)
    sc.collection.objects.link(op)
    _sel(op)
    bpy.ops.rigidbody.object_add(type='PASSIVE')
    op.rigid_body.collision_shape = 'MESH'
    op.rigid_body.friction = 0.35
    op.rigid_body.use_margin = True
    op.rigid_body.collision_margin = 0.01
    objs = []
    for i, (forma, M) in enumerate(piezas):
        me = bpy.data.meshes.new('pieza')
        me.from_pydata([tuple(p * K) for p in forma[0]], [], forma[1])
        o = bpy.data.objects.new('pieza', me)
        sc.collection.objects.link(o)
        loc, rot, _ = M.decompose()
        o.location = loc * K
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = rot
        _sel(o)
        bpy.ops.rigidbody.object_add(type='ACTIVE')
        b = o.rigid_body
        b.collision_shape = 'CONVEX_HULL'
        b.mass = 0.2
        b.friction = 0.4
        b.restitution = 0.05
        b.linear_damping = 0.12
        b.angular_damping = 0.3
        b.use_margin = True
        b.collision_margin = 0.01
        objs.append(o)
    for q in range(1, cuadros + 1):
        sc.frame_set(q)
    dg = bpy.context.evaluated_depsgraph_get()
    out = []
    for o in objs:
        W = o.evaluated_get(dg).matrix_world
        loc, rot, _ = W.decompose()
        out.append(Matrix.Translation(loc / K) @ rot.to_matrix().to_4x4())
    for o in [op, *objs]:
        bpy.data.objects.remove(o)
    bpy.ops.rigidbody.world_remove()
    sc.frame_set(1)
    return out


def _sel(o):
    for x in bpy.context.selected_objects:
        x.select_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


piezas, datos = [], []
for i in range(56):
    esp = Matrix.Translation((rnd(-0.14, 0.14), rnd(-0.14, 0.14), 0.25 + i * 0.16)) @ Euler((rnd(0, TAU), rnd(0, TAU), rnd(0, TAU))).to_matrix().to_4x4()
    if i % 5 == 2:
        e = rnd(0.17, 0.2)
        piezas.append((origami(e), esp))
        datos.append(('corazon', e))
    else:
        L, r = rnd(0.3, 0.37), rnd(0.052, 0.064)
        piezas.append((mover(cilindro(r, L, 14), R('Y', math.pi / 2) @ T(0, 0, -L / 2)), esp))
        datos.append(('rollo', L, r))
lugares = simular(piezas)
alto = max(M.translation.z for M in lugares)
print('alto del monton', round(alto, 3), flush=True)

notas = Malla('notas')
puestos = 0
for i, (d, M) in enumerate(zip(datos, lugares)):
    # los de arriba que chocarían con el hombro del frasco se quedan por fuera
    if any((M @ p).xy.length > tabla([(0, 0.415), (0.7, 0.41), (0.79, 0.378), (0.87, 0.312), (0.95, 0.3)], (M @ p).z) or (M @ p).z > 0.9 for p in piezas[i][0][0]):
        continue
    puestos += 1
    col = PAPELES[(i * 7 + i // 3) % len(PAPELES)]
    if d[0] == 'corazon':
        notas.poner(origami(d[1]), PAPEL, M, tinte=C(['#e8587f', '#d8304f', '#f59ab2', '#e6b34a'][i % 4]), var=0.5)
    else:
        poner_rollo(notas, M, d[1], d[2], col, HILOS[i % len(HILOS)])

print('papelitos', puestos, flush=True)

# ---------- Lucecitas: un alambre de cobre que da vueltas pegado al vidrio ----------
P = []
for i in range(150):
    t = i / 149
    a = t * TAU * 3.6 + 0.6
    q = R_IN - 0.03 + 0.012 * math.sin(i * 0.9)
    z = 0.1 + 0.6 * t + 0.03 * math.sin(i * 0.37)
    P.append(Vector((math.cos(a) * q, math.sin(a) * q, z)))
notas.poner(tubo(P, 0.0034, 4), COBRE, tinte=C('#d08a4e'))
for i in range(4, 148, 7):
    p = P[i]
    notas.poner(esfera(0.0145, sz=1.25, seg=10, an=8), FOCO, T(*p), tinte=C('#ffcf86'), var=1.0)
    d = Vector((p.x, p.y, 0)).normalized()
    luz_punto(p - d * 0.035, '#ffb867', 0.05, 0.02)
ob_notas = notas.objeto(40)

# ---------- La nota que sale ----------
nota = Malla('nota')
poner_rollo(nota, T(0, 0, 0), 0.42, 0.062, '#fff3dc', '#c2263f')
e_nota = vacio('nota', (0, 0, 0.5), rot=(0, 0.35, 0.5))
ob_nota = nota.objeto(40, e_nota)
ob_nota.name = 'nota-malla'

# ---------- Vidrio ----------
perfil = [(0, 0.0), (0.33, 0.0), (0.395, 0.008), (0.425, 0.035), (R_OUT, 0.08), (R_OUT, 0.4), (R_OUT, 0.7), (0.428, 0.755), (0.41, 0.8), (0.375, 0.845), (0.345, 0.872), (0.334, 0.9), (0.334, 0.925),
          (0.346, 0.934), (0.356, 0.95), (0.359, 0.97), (0.354, 0.99), (0.342, Z_BOCA), (0.326, 0.998), (0.316, 0.985)]
interior = [(0.31, 0.96), (0.306, 0.9), (0.318, 0.868), (0.35, 0.835), (0.385, 0.792), (0.4, 0.75), (R_IN, 0.7), (R_IN, 0.12), (0.39, 0.075), (0.34, 0.055), (0, 0.05)]
gl = Malla('vidrio')
gl.poner(torno(perfil + interior, 72), VIDRIO, tinte=(1, 1, 1))
ob_vidrio = gl.objeto(50)

# ---------- Tapa de corcho ----------
tapa = Malla('tapa')
Zt = 0.93
tapa.poner(torno([(0, 0), (0.28, 0), (0.297, 0.012), (0.305, 0.03), (0.322, 0.2), (0.318, 0.218), (0.3, 0.228), (0, 0.228)], 56), CORCHO, T(0, 0, 0))
tapa.poner(placa(corazon(0.3, 44), 0.004), QUEMADO, T(0, -0.01, 0.2286) @ R('Z', 0))
e_tapa = vacio('tapa', (0, 0, Zt))
ob_tapa = tapa.objeto(40, e_tapa)
ob_tapa.name = 'tapa-malla'

# ---------- Moño, cordel y etiqueta ----------
ad = Malla('adorno')
# cinta alrededor del cuello, con arruguitas
v, f = torno([(0.338, 0.866), (0.352, 0.868), (0.36, 0.885), (0.362, 0.903), (0.357, 0.92), (0.338, 0.924)], 96)
v = [Vector((p.x, p.y, p.z)) * 1.0 for p in v]
v = [Vector((p.x * (1 + 0.006 * math.sin(math.atan2(p.y, p.x) * 23 + p.z * 60)), p.y * (1 + 0.006 * math.sin(math.atan2(p.y, p.x) * 23 + p.z * 60)), p.z)) for p in v]
ad.poner((v, f), SATIN, tinte=C('#f2709a'), var=0.5)
mono(ad, SATIN, T(0.03, -0.365, 0.895) @ R('Z', 0.06) @ R('X', 0.1), 1.0, C('#f2709a'), ancho=0.062, vuelo=0.3, colas=0.36, abre=0.2)
# cordel de yute debajo de la cinta
for k in range(2):
    aro = [Vector((math.cos(a) * (0.371 + 0.004 * k), math.sin(a) * (0.371 + 0.004 * k), 0.852 - 0.013 * k)) for a in [TAU * i / 72 for i in range(73)]]
    cordel(ad, CUERDA, aro, 0.0105, 2, 5.0, 5)
# la etiqueta cuelga del cordel, al lado del moño
ME = T(-0.175, -0.44, 0.485) @ R('Z', -0.36) @ R('X', 0.05) @ R('Y', 0.1)
w, h, c_ = 0.105, 0.135, 0.04
cont = [(-w, -h), (w, -h), (w, h - c_), (w - c_, h), (-w + c_, h), (-w, h - c_)]
hueco = [(math.cos(TAU * i / 18) * 0.016, h - 0.034 + math.sin(TAU * i / 18) * 0.016) for i in range(18)]
ad.poner(placa(cont, 0.009, [hueco]), KRAFT, ME @ R('X', math.pi / 2), tinte=(1, 1, 1))
ad.poner(mover(anillo(0.0185, 0.0062, 24, 8), T(0, h - 0.034, 0)), ORO, ME @ R('X', math.pi / 2), tinte=C('#e9b552'))
ad.poner(letras('una al día', 0.045, 0.003, 0.0004), TINTA, ME @ R('X', math.pi / 2) @ T(0, 0.018, 0.0052), tinte=C('#7a1f35'))
ad.poner(placa(corazon(0.085, 36), 0.004), TINTA, ME @ R('X', math.pi / 2) @ T(0, -0.068, 0.0055), tinte=C('#c2263f'))
ho = ME @ Vector((0, -0.004, h - 0.034))
cordel(ad, CUERDA, catmull([(-0.11, -0.362, 0.846), (-0.135, -0.395, 0.79), (-0.155, -0.43, 0.7), ho + Vector((0.004, -0.008, 0.02)), ho + Vector((0, 0.012, 0))], 10), 0.0075, 2, 5.0, 5)
cordel(ad, CUERDA, catmull([(-0.07, -0.364, 0.846), (-0.1, -0.4, 0.79), (-0.14, -0.437, 0.7), ho + Vector((-0.006, 0.006, 0.022)), ho + Vector((0, -0.01, 0))], 10), 0.0075, 2, 5.0, 5)
ob_ad = ad.objeto(40)
print('triangulos', triangulos(), flush=True)

TOMAS = [(-0.35, 0.3), (0.45, 0.45)]
if VISTA:
    e_tapa.location.z += 0.25
    ob_vidrio.hide_render = True
    vistas('frasco', 1.2, TOMAS, centro=(0, 0, 0.58), radio=2.9)
    vistas('frasco-cerca', 1.2, [(0.1, 0.15)], centro=(0, -0.3, 0.72), radio=1.4)
    vistas('frasco', 1.2, [(-0.35, 0.3)], centro=(0, 0, 0.58), radio=2.9, noche=True)
else:
    tex = [ob_notas, ob_nota, ob_tapa, ob_ad]
    desplegar(tex, 0.0012)
    guardar_blend('frasco')
    ob_vidrio.hide_render = True
    # la nota que sale se hornea aparte del montón (arriba, donde nada le hace sombra)
    e_nota.location.z += 3
    e_tapa.location.z += 1.2
    bpy.context.view_layer.update()
    fin = hornear('frasco', tex, 2048, luz=True, ao_dist=0.12, sombra=0.5, tam_luz=2048, muestras_luz=1500, tope_luz=2.2)
    e_nota.location.z -= 3
    e_tapa.location.z -= 1.2
    ob_vidrio.hide_render = False
    poner_final(tex, fin)
    exportar('frasco')
    ob_vidrio.hide_render = True
    vistas('frasco-final', 1.2, TOMAS, centro=(0, 0, 0.58), radio=2.9)
    vistas('frasco-final', 1.2, [(-0.35, 0.3)], centro=(0, 0, 0.58), radio=2.9, noche=True)
