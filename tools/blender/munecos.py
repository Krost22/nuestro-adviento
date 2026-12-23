# Muñequitos de crochet (días 1 y 24): el rojo, con cabeza de gatito (dos orejas en punta), y el lila, con cabeza
# de tulipán (tres pétalos en punta; el de adelante, más alto). Ojos de fieltro blanco con la esquina de adentro más
# abajo. Todo tejido en vueltas: cada vértice lleva su lugar en el tejido (punto, vuelta) para el material `lana`.
#
# Tienen huesos con los nombres que busca src/collection/dolls.js (Hips, Spine, Spine1, Spine2, Neck, Head y, de cada
# lado, Shoulder, Arm, ForeArm, Hand, HandEnd, UpLeg, Leg, Foot y ToeBase, como los de Mixamo) y una caminata ('Walk',
# de un segundo) que el juego mezcla con la postura quieta. Se modelan y se hornean en T (así la sombra de un brazo no
# queda pintada en el cuerpo cuando el brazo se mueve para saludar o dar la mano), y después se les bajan los brazos
# (con el codo un pelín adelante) y esa queda como su postura de reposo: el archivo ya no trae la pose en T.
#
#   blender -b --factory-startup --python tools/blender/munecos.py -- --cual=rojo|lila [--vista] [--prueba]
#   (--prueba: sin hornear, exporta a la carpeta de salida para probar los huesos y la caminata en el juego)
#
# Nodos: muneco-<cual> (el esqueleto) con la malla (muneco) adentro.
import heapq
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tejidos import *
from personajes import Cara, blob, reducir

CUAL = next((a.split('=', 1)[1] for a in ARGS if a.startswith('--cual=')), 'rojo')
NOMBRE = f'muneco-{CUAL}'
ROJO = CUAL == 'rojo'
empezar(1 if ROJO else 24)

COLOR = C('#e0260a') if ROJO else C('#b496d8')  # rojo anaranjado, como el muñeco original en la luz del juego
BLANCO = C('#f7f4ee')
PUNTO, VUELTA = 0.03, 0.026  # ancho y alto de un punto de crochet
HC = 1.29                    # centro de la cabeza
BRAZO_Z = 1.01               # altura de los brazos (en T)


def m_fieltro(n):
    p = n.pos
    f = n.ruido(p, 90, 5, 0.7)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.9), n.hsv(n.tinte, s=0.95, v=1.03))
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.2, v=0.5))
    return dict(color=c, rug=0.95, altura=f, fuerza=0.004)


LANA = material('lana', lana(1.0, 1.0, relieve=0.0045, fibra=480), 0.0)
FIELTRO = material('fieltro', m_fieltro, 0.004)


def entre(a, b, x):
    """De 0 (en a) a 1 (en b), suave; a puede ser mayor que b."""
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


class MallaH(MallaT):
    """Malla tejida que además guarda, para cada vértice, cuánto lo mueve cada hueso."""

    def __init__(self, nombre):
        super().__init__(nombre)
        self.pesos = []

    def poner(self, parte, material, M=None, pesos=None, **kw):
        n0 = len(self.v)
        super().poner(parte, material, M, **kw)
        self.pesos += [pesos(p) for p in self.v[n0:]]
        return self


# ---------- Formas ----------
def capsula(perfil, prof=1.0, seg=40, an=36):
    """Pieza tejida en vueltas alrededor del eje Z: perfil = [(radio, z)…] desde el polo de abajo (radio 0) hasta el
    de arriba (radio 0). prof: el fondo (y) como fracción del ancho (x). Devuelve (vértices, caras, coords)."""
    P = catmull([Vector((r, 0, z)) for r, z in perfil], 10)
    L = [0.0]
    for a, b in zip(P, P[1:]):
        L.append(L[-1] + (b - a).length)

    def en(s):
        for i in range(len(L) - 1):
            if L[i + 1] >= s:
                return P[i].lerp(P[i + 1], (s - L[i]) / max(1e-9, L[i + 1] - L[i]))
        return P[-1]
    N = max(6, round(TAU * max(r for r, _ in perfil) * (1 + prof) / 2 / PUNTO))  # puntos por vuelta
    v, f, c, filas = [], [], [], []
    for i in range(an + 1):
        s = L[-1] * (0.004 + 0.992 * i / an)
        q = en(s)
        r = max(0.0, q.x)
        fila = []
        for j in range(seg + 1):  # la última columna repite la primera (la costura, atrás)
            a = math.pi / 2 + TAU * j / seg
            fila.append(len(v))
            v.append(Vector((r * math.cos(a), r * prof * math.sin(a), q.z)))
            c.append((j / seg * N, s / VUELTA, 0.0))
        filas.append(fila)
    for a_, b_ in zip(filas, filas[1:]):
        for j in range(seg):
            f.append([a_[j], a_[j + 1], b_[j + 1], b_[j]])
    f.append(filas[0][:-1][::-1])
    f.append(filas[-1][:-1])
    return v, f, c


def cabeza():
    """Una copa ancha con la barbilla redonda y el borde de arriba en puntas (orejas o pétalos)."""
    els = [((0, 0, HC), (0.315, 0.235, 0.175), None),          # la copa
           ((0, 0, HC + 0.075), (0.3, 0.215, 0.105), None)]    # los lados de arriba, más derechos
    if ROJO:
        for s in (-1, 1):  # orejas de gatito: anchas abajo, en punta arriba, delgaditas de adelante hacia atrás
            B, T = Vector((s * 0.2, 0, HC + 0.07)), Vector((s * 0.3, 0, HC + 0.3))
            for k in range(8):
                t = k / 7
                r = 0.115 * (1 - t) + 0.028 * t
                els.append((B.lerp(T, t), (r, r * 0.62, r), None))
        els.append(((0, 0, HC + 0.26), (0.15, 0.34, 0.11), None, True))  # hunde el centro, entre las orejas
    else:
        for s in (-1, 1):  # pétalos de los lados: como orejas más bajitas, abiertas hacia afuera
            B, T = Vector((s * 0.2, 0, HC + 0.07)), Vector((s * 0.335, 0, HC + 0.235))
            for k in range(8):
                t = k / 7
                r = 0.112 * (1 - t) + 0.026 * t
                els.append((B.lerp(T, t), (r, r * 0.62, r), None))
        for y0, y1, alto, ancho in ((-0.1, -0.118, 0.335, 0.15), (0.1, 0.112, 0.3, 0.13)):  # el de adelante (más alto) y el de atrás
            B, T = Vector((0, y0, HC + 0.05)), Vector((0, y1, HC + 0.05 + alto))
            for k in range(9):
                t = k / 8
                r = ancho * (1 - t) + 0.028 * t
                els.append((B.lerp(T, t), (r, r * 0.5, r), None))
        els.append(((0, 0, HC + 0.25), (0.12, 0.055, 0.1), None, True))  # hunde el centro, entre los pétalos
    return reducir(blob(els, 0.0065), 0.3)


def tejido_cabeza(v, f):
    """Lugar en el tejido de cada vértice de la cabeza: las vueltas salen de la barbilla (el anillo mágico) y suben
    por la superficie; los puntos van alrededor (con la costura atrás). La tercera coordenada guarda cuántos puntos
    tiene una vuelta, para arreglar la costura después (ver costura())."""
    n = len(v)
    vec = [set() for _ in range(n)]
    for cara in f:
        for i in cara:
            vec[i].update(cara)
    vec2 = [set().union(*(vec[j] for j in vec[i])) - {i} for i in range(n)]  # hasta dos vecinos de distancia: se parece más a la distancia por la superficie
    ini = min(range(n), key=lambda i: v[i].z)
    d = [math.inf] * n
    d[ini] = 0.0
    cola = [(0.0, ini)]
    while cola:
        di, i = heapq.heappop(cola)
        if di > d[i]:
            continue
        for j in vec2[i]:
            nd = di + (v[i] - v[j]).length
            if nd < d[j]:
                d[j] = nd
                heapq.heappush(cola, (nd, j))
    N = round(TAU * 0.27 / PUNTO)
    return [(((math.atan2(p.y, p.x) - math.pi / 2) % TAU) / TAU * N, d[i] / VUELTA, float(N)) for i, p in enumerate(v)]


def costura(ob):
    """Pasa el tejido a las esquinas de las caras: en las caras de la cabeza que cruzan la costura (donde el punto
    vuelve a 0), las esquinas del otro lado siguen contando, y así no se aprietan todos los puntos en una cara."""
    me = ob.data
    co = np.zeros(len(me.vertices) * 3)
    me.attributes['tejido'].data.foreach_get('vector', co)
    co = co.reshape(-1, 3)
    me.attributes.remove(me.attributes['tejido'])
    lv = np.zeros(len(me.loops), dtype=np.int64)
    me.loops.foreach_get('vertex_index', lv)
    out = co[lv]
    ls = np.zeros(len(me.polygons), dtype=np.int64)
    lt = np.zeros(len(me.polygons), dtype=np.int64)
    me.polygons.foreach_get('loop_start', ls)
    me.polygons.foreach_get('loop_total', lt)
    arreglos = 0
    for s, t in zip(ls, lt):
        u, per = out[s:s + t, 0], out[s:s + t, 2]
        if per.min() > 0 and u.max() - u.min() > per[0] / 2:
            u[u < per[0] / 2] += per[0]
            arreglos += 1
    out[:, 2] = 0
    a = me.attributes.new('tejido', 'FLOAT_VECTOR', 'CORNER')
    a.data.foreach_set('vector', out.ravel())
    print(f'   costura: {arreglos} caras', flush=True)


def ojo(s):
    """Contorno (x, z) del ojo de fieltro del lado s (+1: izquierda del muñeco, en +X): la esquina de adentro, más
    abajo y en punta; arriba, casi derecho."""
    if ROJO:
        cx, cz, largo, alto, giro, punta = s * 0.124, HC - 0.035, 0.124, 0.088, 22, 0.25
    else:
        cx, cz, largo, alto, giro, punta = s * 0.136, HC - 0.075, 0.096, 0.054, 20, 0.45
    g = math.radians(giro)
    out = []
    for i in range(48):
        t = TAU * i / 48
        u, w = math.cos(t), math.sin(t)                       # u: -1 en la esquina de adentro, +1 afuera
        w *= punta + (1 - punta) * ((u + 1) / 2) ** 0.5
        if w > 0:
            w *= 0.88
        x, z = u * largo, w * alto
        out.append((cx + s * (x * math.cos(g) - z * math.sin(g)), cz + x * math.sin(g) + z * math.cos(g)))
    return out, (cx, cz, largo)


# ---------- Medidas (de los pies a las orejas: ~1,62) ----------
CUERPO = [(0, 0.385), (0.1, 0.392), (0.152, 0.42), (0.182, 0.468), (0.19, 0.52), (0.18, 0.6), (0.158, 0.7),
          (0.138, 0.8), (0.127, 0.9), (0.125, 0.975), (0.115, 1.04), (0.094, 1.09), (0.07, 1.14), (0, 1.17)]
BRAZO = [(0, 0), (0.036, 0.008), (0.052, 0.03), (0.057, 0.065), (0.056, 0.16), (0.053, 0.3), (0.05, 0.43),
         (0.048, 0.47), (0.055, 0.51), (0.062, 0.55), (0.058, 0.585), (0.042, 0.608), (0, 0.62)]  # del hombro (adentro del cuerpo) a la punta de la mano
PIERNA = [(0, 0.09), (0.05, 0.1), (0.066, 0.125), (0.068, 0.2), (0.072, 0.3), (0.076, 0.4), (0.077, 0.48),
          (0.06, 0.54), (0, 0.56)]
PIE_X = 0.1

HUESOS = [  # nombre, cabeza, cola, padre
    ('Hips', (0, 0, 0.5), (0, 0, 0.6), None),
    ('Spine', (0, 0, 0.6), (0, 0, 0.72), 'Hips'),
    ('Spine1', (0, 0, 0.72), (0, 0, 0.84), 'Spine'),
    ('Spine2', (0, 0, 0.84), (0, 0, 0.98), 'Spine1'),
    ('Neck', (0, 0, 0.98), (0, 0, 1.12), 'Spine2'),
    ('Head', (0, 0, 1.12), (0, 0, 1.45), 'Neck'),
]
for _lado, _s in (('Left', 1), ('Right', -1)):
    HUESOS += [
        (f'{_lado}Shoulder', (_s * 0.03, 0, 0.98), (_s * 0.1, 0, BRAZO_Z), 'Spine2'),
        (f'{_lado}Arm', (_s * 0.1, 0, BRAZO_Z), (_s * 0.335, 0, BRAZO_Z), f'{_lado}Shoulder'),
        (f'{_lado}ForeArm', (_s * 0.335, 0, BRAZO_Z), (_s * 0.555, 0, BRAZO_Z), f'{_lado}Arm'),
        (f'{_lado}Hand', (_s * 0.555, 0, BRAZO_Z), (_s * 0.645, 0, BRAZO_Z), f'{_lado}ForeArm'),
        (f'{_lado}HandEnd', (_s * 0.645, 0, BRAZO_Z), (_s * 0.69, 0, BRAZO_Z), f'{_lado}Hand'),
        (f'{_lado}UpLeg', (_s * PIE_X, 0, 0.5), (_s * PIE_X, 0, 0.3), 'Hips'),
        (f'{_lado}Leg', (_s * PIE_X, 0, 0.3), (_s * PIE_X, 0, 0.1), f'{_lado}UpLeg'),
        (f'{_lado}Foot', (_s * PIE_X, 0, 0.1), (_s * PIE_X, -0.09, 0.04), f'{_lado}Leg'),
        (f'{_lado}ToeBase', (_s * PIE_X, -0.09, 0.04), (_s * PIE_X, -0.14, 0.04), f'{_lado}Foot'),
    ]


# ---------- Pesos (cuánto mueve cada hueso a cada punto) ----------
def pesos_cuerpo(p):
    nudos = [(0.56, 'Hips'), (0.66, 'Spine'), (0.78, 'Spine1'), (0.9, 'Spine2'), (1.04, 'Neck')]
    if p.z <= nudos[0][0]:
        return {'Hips': 1.0}
    for (z0, a), (z1, b) in zip(nudos, nudos[1:]):
        if p.z <= z1:
            t = entre(z0, z1, p.z)
            return {a: 1 - t, b: t}
    return {'Neck': 1.0}


def pesos_brazo(lado):
    def fn(p):
        x = abs(p.x)
        h = entre(0.09, 0.18, x)   # del cuerpo al brazo (el hombro se dobla blandito)
        c = entre(0.3, 0.37, x)    # codo
        m = entre(0.52, 0.57, x)   # muñeca
        return {'Spine2': 1 - h, f'{lado}Arm': h * (1 - c), f'{lado}ForeArm': h * c * (1 - m), f'{lado}Hand': h * c * m}
    return fn


def pesos_pierna(lado):
    def fn(p):
        a = entre(0.55, 0.47, p.z)  # de la cadera a la pierna
        r = entre(0.33, 0.27, p.z)  # rodilla
        t = entre(0.15, 0.1, p.z)   # tobillo
        return {'Hips': 1 - a, f'{lado}UpLeg': a * (1 - r), f'{lado}Leg': a * r * (1 - t), f'{lado}Foot': a * r * t}
    return fn


def solo(hueso):
    return lambda p: {hueso: 1.0}


# ---------- El muñeco ----------
m = MallaH('muneco')
cuerpo = capsula(CUERPO, 0.82, 48, 44)
m.poner(cuerpo, LANA, pesos=pesos_cuerpo, tinte=COLOR, var=0.2, coords=cuerpo[2])
for lado, s in (('Left', 1), ('Right', -1)):
    b = capsula(BRAZO, 1.0, 32, 40)
    m.poner(mover_coords(b, T(s * 0.07, 0, BRAZO_Z) @ R('Y', s * math.pi / 2)), LANA, pesos=pesos_brazo(lado), tinte=COLOR, var=0.25, coords=b[2])
    p = capsula(PIERNA, 1.0, 32, 30)
    m.poner(mover_coords(p, T(s * PIE_X, 0, 0)), LANA, pesos=pesos_pierna(lado), tinte=COLOR, var=0.25, coords=p[2])
    pie = bolita(0.086, 0.112, 0.068, punto=PUNTO, vuelta=VUELTA, seg=32, an=22)
    m.poner(mover_coords(pie, T(s * PIE_X, -0.03, 0.068)), LANA, pesos=solo(f'{lado}Foot'), tinte=COLOR, var=0.3, coords=pie[2])

cab = cabeza()
m.poner(cab, LANA, pesos=solo('Head'), tinte=COLOR, var=0.2, coords=tejido_cabeza(*cab))
cara = Cara(cab)
for s in (-1, 1):
    contorno, (cx, cz, largo) = ojo(s)
    domo = lambda x, z, cx=cx, cz=cz, largo=largo: 0.007 + 0.004 * max(0.0, 1 - ((x - cx) ** 2 + (z - cz) ** 2) / largo ** 2)
    m.poner(cara.calca(contorno, borde=0.008, anillos=7, fn=domo), FIELTRO, pesos=solo('Head'), tinte=BLANCO, var=0.5)

ob = m.objeto(50)
costura(ob)
print('triangulos', triangulos(), flush=True)


# ---------- Huesos, piel y caminata ----------
def esqueleto():
    ad = bpy.data.armatures.new(NOMBRE)
    arm = bpy.data.objects.new(NOMBRE, ad)
    bpy.context.scene.collection.objects.link(arm)
    for o in bpy.context.selected_objects:
        o.select_set(False)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for nombre, cab_, cola, padre in HUESOS:
        b = ad.edit_bones.new(nombre)
        b.head, b.tail, b.roll = cab_, cola, 0.0
        if padre:
            b.parent = ad.edit_bones[padre]
    bpy.ops.object.mode_set(mode='OBJECT')
    arm.select_set(False)
    return arm


def piel(ob, arm, pesos):
    grupos = {nombre: ob.vertex_groups.new(name=nombre) for nombre, *_ in HUESOS}
    for i, ps in enumerate(pesos):
        total = sum(ps.values())
        for nombre, w in ps.items():
            if w > 1e-3:
                grupos[nombre].add([i], w / total, 'REPLACE')
    ob.parent = arm
    md = ob.modifiers.new('esqueleto', 'ARMATURE')
    md.object = arm


def bajar_brazos(arm, ob):
    """Baja los brazos (como la postura quieta de src/collection/dolls.js) y deja esa postura como la de reposo:
    la malla toma la forma y los huesos la guardan, sin cambiar los pesos."""
    pb = arm.pose.bones
    for b in pb:
        b.rotation_mode = 'QUATERNION'
    B = {b.name: b.bone.matrix_local.to_quaternion() for b in pb}
    for lado, s in (('Left', 1), ('Right', -1)):
        r0 = Vector((s, 0, 0))                              # en T, el brazo va hacia el lado
        d1 = Vector((s * 0.2, -0.05, -1)).normalized()      # el brazo: abajo, un pelín afuera
        d2 = Vector((s * 0.1, -0.17, -1)).normalized()      # el antebrazo: el codo apenas doblado hacia adelante
        q1 = r0.rotation_difference(d1)
        pb[f'{lado}Arm'].rotation_quaternion = B[f'{lado}Arm'].inverted() @ q1 @ B[f'{lado}Arm']
        q2 = r0.rotation_difference(q1.inverted() @ d2)
        pb[f'{lado}ForeArm'].rotation_quaternion = B[f'{lado}ForeArm'].inverted() @ q2 @ B[f'{lado}ForeArm']
    bpy.context.view_layer.update()
    # la malla toma la postura…
    for o in bpy.context.selected_objects:
        o.select_set(False)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='esqueleto')
    ob.select_set(False)
    # …y los huesos la guardan como su reposo
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    arm.select_set(False)
    md = ob.modifiers.new('esqueleto', 'ARMATURE')
    md.object = arm


def caminata(arm):
    """Un ciclo de caminar (30 cuadros, 1 s): pasitos con la rodilla que se dobla al pasar, brazos abajo que se
    mecen al revés de las piernas, y la cadera que sube y baja dos veces."""
    sc = bpy.context.scene
    sc.render.fps = 30
    sc.frame_start, sc.frame_end = 0, 30
    pb = arm.pose.bones
    B = {b.name: b.bone.matrix_local.to_quaternion() for b in pb}
    for b in pb:
        b.rotation_mode = 'QUATERNION'

    def gira(nombre, Rm, k):
        # Rm es el giro respecto al padre, con los ejes del muñeco quieto (X: a su izquierda, -Y: adelante, Z: arriba)
        pb[nombre].rotation_quaternion = B[nombre].inverted() @ Rm @ B[nombre]
        pb[nombre].keyframe_insert('rotation_quaternion', frame=k)

    def q(eje, grados):
        return Quaternion(Vector(eje), math.radians(grados))
    X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
    for k in range(31):
        fi = TAU * k / 30
        s, c = math.sin(fi), math.cos(fi)
        pb['Hips'].location = B['Hips'].inverted() @ Vector((-0.008 * c, 0, 0.012 * math.cos(2 * fi)))
        pb['Hips'].keyframe_insert('location', frame=k)
        gira('Hips', q(Z, -4 * s), k)
        gira('Spine', q(Z, 2 * s) @ q(X, 2.5), k)
        gira('Spine1', q(Z, 1.5 * s), k)
        gira('Spine2', q(Z, 1.5 * s), k)
        gira('Neck', q(Z, -0.5 * s), k)
        gira('Head', q(Z, -0.5 * s) @ q(X, 1.5 * math.cos(2 * fi)), k)
        for lado, sg in (('Left', 1), ('Right', -1)):
            cad = -24 * s * sg                                # negativo: la pierna va adelante
            rod = 5 + 40 * max(0.0, c * sg) ** 1.5            # la rodilla se dobla mientras la pierna pasa por el aire
            gira(f'{lado}UpLeg', q(X, cad), k)
            gira(f'{lado}Leg', q(X, rod), k)
            gira(f'{lado}Foot', q(X, -0.85 * (cad + rod)), k)
            gira(f'{lado}Shoulder', Quaternion(), k)
            # los brazos ya están abajo en reposo: solo se mecen, y el codo se dobla hacia adelante al ir atrás
            gira(f'{lado}Arm', q(X, 18 * s * sg), k)
            gira(f'{lado}ForeArm', q(X, -(6 + 10 * max(0.0, -s * sg))), k)
            gira(f'{lado}Hand', q(X, -4), k)
    arm.animation_data.action.name = 'Walk'
    sc.frame_set(0)


def exportar_muneco(arm, ob, ruta=None):
    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, ob))
    ruta = ruta or os.path.join(MODELOS, f'{NOMBRE}.glb')
    bpy.ops.export_scene.gltf(
        filepath=ruta, export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
        export_attributes=False, export_vertex_color='NONE', export_cameras=False, export_lights=False, export_extras=False,
        export_skins=True, export_influence_nb=4, export_animations=True, export_animation_mode='ACTIONS',
        export_force_sampling=True, export_frame_range=False, export_optimize_animation_size=True,
        export_def_bones=False, export_rest_position_armature=True, export_reset_pose_bones=True, export_morph=False,
        export_image_format='AUTO')
    print(f'>> {NOMBRE}: {triangulos()} triangulos -> {ruta} ({os.path.getsize(ruta) / 1048576:.1f} MB)', flush=True)


TOMAS = [(0.0, 0.08), (0.75, 0.18), (math.pi, 0.12)]


def fotos(nombre, arm):
    arm.data.pose_position = 'REST'
    vistas(f'{nombre}-t', 1.7, TOMAS, lado=640, muestras=40, centro=(0, 0, 0.84), radio=5.0)
    vistas(f'{nombre}-cara', 1.7, [(0.25, 0.12)], lado=640, muestras=40, centro=(0, 0, 1.32), radio=1.6)
    arm.data.pose_position = 'POSE'
    for k, toma in ((0, (0.0, 0.08)), (8, (1.25, 0.1))):
        bpy.context.scene.frame_set(k)
        vistas(f'{nombre}-camina{k}', 1.7, [toma], lado=640, muestras=40, centro=(0, 0, 0.84), radio=5.0)
    bpy.context.scene.frame_set(0)


def armar(ob):
    """Huesos, piel, los brazos abajo como reposo y la caminata."""
    arm = esqueleto()
    piel(ob, arm, m.pesos)
    bajar_brazos(arm, ob)
    caminata(arm)
    return arm


if VISTA:
    fotos(NOMBRE, armar(ob))
elif '--prueba' in ARGS:
    arm = armar(ob)
    exportar_muneco(arm, ob, os.path.join(SALIDA, f'{NOMBRE}.glb'))
else:
    # se hornea en T y después se arma (los brazos se bajan con la textura ya puesta)
    desplegar([ob], 0.0015)
    guardar_blend(NOMBRE)
    fin = hornear(NOMBRE, [ob], 2048, luz=False, ao_dist=0.1, sombra=0.35)
    poner_final([ob], fin)
    arm = armar(ob)
    exportar_muneco(arm, ob)
    fotos(f'{NOMBRE}-final', arm)
