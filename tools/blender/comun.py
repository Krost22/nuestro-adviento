# Utilidades para modelar las piezas de la colección en Blender (por código, sin abrir la ventana).
#
#   blender -b --factory-startup --python tools/blender/<pieza>.py -- [--vista] [--rapido] [--salida=carpeta]
#
# Cada pieza se modela a su tamaño final (1 unidad = 1 unidad del juego), con el frente hacia -Y y la base en Z = 0.
# Al terminar quedan:
#   Models/blender/<pieza>.blend   el modelo editable, con sus materiales procedurales
#   Models/<pieza>.glb             el modelo con las texturas ya horneadas (luego: node tools/optimizar-modelos.mjs)
#
# Se hornea: color, relieve (con aristas redondeadas), brillo/metal, sombra de contacto (AO) y la luz de los
# faroles, velas y ventanas (va al mapa emisivo: así la pieza se ve prendida sin gastar luces en el juego).
import bpy
import bmesh
import math
import os
import random
import sys
import numpy as np
from mathutils import Matrix, Vector, Euler, Quaternion, noise

AQUI = os.path.dirname(os.path.abspath(__file__))
PROYECTO = os.path.dirname(os.path.dirname(AQUI))
MODELOS = os.path.join(PROYECTO, 'Models')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
VISTA = '--vista' in ARGS      # solo dibuja vistas previas, sin hornear
RAPIDO = '--rapido' in ARGS    # horneado de prueba (menos muestras)
SALIDA = next((a.split('=', 1)[1] for a in ARGS if a.startswith('--salida=')), os.path.join(PROYECTO, 'tools', 'capturas'))
TAU = math.pi * 2


def empezar(semilla=7):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(semilla)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'OPTIX'
    sc.cycles.device = 'GPU'
    sc.world = bpy.data.worlds.new('Mundo')
    return sc


def hexa(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)


def rnd(a=0.0, b=1.0):
    return random.uniform(a, b)


def mezclar(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def R(eje, ang):
    return Matrix.Rotation(ang, 4, eje)


def S(x, y=None, z=None):
    return Matrix.Diagonal((x, x if y is None else y, x if z is None else z, 1))


# ---------- Formas: cada una devuelve (vértices, caras) ----------
def _de_bmesh(bm):
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    v = [x.co.copy() for x in bm.verts]
    f = [[x.index for x in c.verts] for c in bm.faces]
    bm.free()
    return v, f


def mover(parte, M):
    return [M @ p for p in parte[0]], parte[1]


def juntar(*partes):
    v, f = [], []
    for pv, pf in partes:
        o = len(v)
        v += pv
        f += [[i + o for i in c] for c in pf]
    return v, f


def caja(sx, sy, sz, bisel=0.0, seg=2, base=False):
    """Caja centrada (o apoyada en z = 0 con base=True)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz + (sz / 2 if base else 0)))
    if bisel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bisel, min(sx, sy, sz) * 0.45), segments=seg, profile=0.5, affect='EDGES')
    return _de_bmesh(bm)


def torno(perfil, seg=32, desde=0.0, vuelta=TAU):
    """Superficie de revolución alrededor de Z. perfil: [(radio, z)…] de abajo hacia arriba (por fuera)."""
    v, f = [], []
    cerrado = abs(vuelta - TAU) < 1e-6
    n = seg if cerrado else seg + 1
    filas = []
    for r, z in perfil:
        if r < 1e-6:
            filas.append([len(v)] * n)
            v.append(Vector((0, 0, z)))
        else:
            fila = []
            for i in range(n):
                a = desde + vuelta * i / seg
                fila.append(len(v))
                v.append(Vector((math.cos(a) * r, math.sin(a) * r, z)))
            filas.append(fila)
    for a, b in zip(filas, filas[1:]):
        for i in range(seg):
            j = (i + 1) % n
            q2 = []
            for x in (a[i], a[j], b[j], b[i]):
                if x not in q2:
                    q2.append(x)
            if len(q2) > 2:
                f.append(q2)
    return v, f


def poligonal(perfil, contorno):
    """Como el torno, pero siguiendo un contorno cualquiera: perfil = [(escala o (dx), z)…] con contorno(d) → puntos."""
    v, f = [], []
    filas = []
    for d, z in perfil:
        fila = []
        for x, y in contorno(d):
            fila.append(len(v))
            v.append(Vector((x, y, z)))
        filas.append(fila)
    n = len(filas[0])
    for a, b in zip(filas, filas[1:]):
        for i in range(n):
            j = (i + 1) % n
            f.append([a[i], a[j], b[j], b[i]])
    f.append(filas[0][::-1])
    f.append(filas[-1][:])
    return v, f


def esfera(r=1.0, sx=1, sy=1, sz=1, seg=16, an=10):
    perfil = [(math.sin(math.pi * i / an) * r, -math.cos(math.pi * i / an) * r) for i in range(an + 1)]
    perfil[0] = (0, -r)
    perfil[-1] = (0, r)
    v, f = torno(perfil, seg)
    return [Vector((p.x * sx, p.y * sy, p.z * sz)) for p in v], f


def cilindro(r, h, seg=24, r2=None, bisel=0.0):
    r2 = r if r2 is None else r2
    if bisel > 0:
        p = [(0, 0), (r - bisel, 0), (r, bisel), (r2, h - bisel), (r2 - bisel, h), (0, h)]
    else:
        p = [(0, 0), (r, 0), (r2, h), (0, h)]
    return torno(p, seg)


def anillo(R_, r, seg=40, lados=10):
    v, f = [], []
    for i in range(seg):
        a = TAU * i / seg
        for k in range(lados):
            b = TAU * k / lados
            q = R_ + math.cos(b) * r
            v.append(Vector((math.cos(a) * q, math.sin(a) * q, math.sin(b) * r)))
    for i in range(seg):
        for k in range(lados):
            f.append([i * lados + k, ((i + 1) % seg) * lados + k, ((i + 1) % seg) * lados + (k + 1) % lados, i * lados + (k + 1) % lados])
    return v, f


def tubo(puntos, radios, lados=8, tapas=True, torsion=0.0, forma=None):
    """Tubo a lo largo de una línea de puntos. forma(i, ang) multiplica el radio."""
    P = [Vector(p) for p in puntos]
    n = len(P)
    if not hasattr(radios, '__len__'):
        radios = [radios] * n
    tang = []
    for i in range(n):
        t = P[min(n - 1, i + 1)] - P[max(0, i - 1)]
        tang.append(t.normalized() if t.length > 1e-9 else Vector((0, 0, 1)))
    ref = Vector((0, 1, 0)) if abs(tang[0].y) < 0.9 else Vector((1, 0, 0))
    nor = (ref - tang[0] * ref.dot(tang[0])).normalized()
    v, f = [], []
    for i in range(n):
        if i:
            nor = tang[i - 1].rotation_difference(tang[i]) @ nor
            nor = (nor - tang[i] * nor.dot(tang[i])).normalized()
        bi = tang[i].cross(nor)
        for k in range(lados):
            a = TAU * k / lados + torsion * i
            r = radios[i] * (forma(i, a) if forma else 1)
            v.append(P[i] + (nor * math.cos(a) + bi * math.sin(a)) * r)
    for i in range(n - 1):
        for k in range(lados):
            k2 = (k + 1) % lados
            f.append([i * lados + k, i * lados + k2, (i + 1) * lados + k2, (i + 1) * lados + k])
    if tapas:
        f.append([k for k in range(lados)][::-1])
        f.append([(n - 1) * lados + k for k in range(lados)])
    return v, f


def catmull(puntos, pasos=8):
    """Curva suave que pasa por todos los puntos."""
    P = [Vector(p) for p in puntos]
    P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        for s in range(pasos):
            t = s / pasos
            a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-2])
    return out


def placa(contorno, grosor, huecos=()):
    """Figura plana en XY (con huecos) extruida en Z, centrada en z = 0."""
    cu = bpy.data.curves.new('placa', 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.extrude = grosor / 2
    cu.resolution_u = 1
    for pts in [contorno, *huecos]:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, (x, y) in zip(sp.points, pts):
            p.co = (x, y, 0, 1)
        sp.use_cyclic_u = True
    return _de_curva(cu)


def _de_curva(cu):
    ob = bpy.data.objects.new('tmp', cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    bpy.data.meshes.remove(me)
    return _de_bmesh(bm)


def letras(texto, alto, grosor=0.002, negrita=0.0):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = texto
    cu.size = alto
    cu.offset = negrita
    cu.extrude = grosor / 2
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.resolution_u = 2
    return _de_curva(cu)


def arco(ancho, alto, seg=14, x=0.0, y=0.0):
    """Contorno de una puerta con arco de medio punto (base en y, centrada en x)."""
    r = ancho / 2
    p = [(x - r, y), (x + r, y)]
    for i in range(seg + 1):
        a = math.pi * i / seg
        p.append((x + math.cos(a) * r, y + alto - r + math.sin(a) * r))
    return p


def ojiva(ancho, alto, seg=8, x=0.0, y=0.0, k=1.0):
    """Contorno de ventana gótica (arco apuntado)."""
    r = ancho / 2
    g = ancho * k
    cx = g - r
    h = math.sqrt(max(1e-9, g * g - cx * cx))
    y0 = y + alto - h
    p = [(x - r, y), (x + r, y)]
    a1 = math.atan2(h, cx)
    for i in range(seg + 1):
        a = a1 * i / seg
        p.append((x - cx + math.cos(a) * g, y0 + math.sin(a) * g))
    for i in range(seg - 1, -1, -1):
        a = a1 * i / seg
        p.append((x + cx - math.cos(a) * g, y0 + math.sin(a) * g))
    return p


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def agrandar(contorno, d):
    """Aleja el contorno de sí mismo una distancia d (para marcos)."""
    pts = [p for i, p in enumerate(contorno) if (Vector(p) - Vector(contorno[i - 1])).length > 1e-6]
    n = len(pts)
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    s = 1 if area > 0 else -1
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n])
        e1, e2 = (p1 - p0).normalized(), (p2 - p1).normalized()
        n1 = Vector((e1.y, -e1.x)) * s
        n2 = Vector((e2.y, -e2.x)) * s
        m = n1 + n2
        m = (n1 if m.length < 1e-6 else m).normalized()
        k = d / max(0.35, m.dot(n1))
        out.append((p1.x + m.x * k, p1.y + m.y * k))
    return out


def marco(contorno, ancho, grosor):
    """Marco (moldura plana) alrededor de un contorno."""
    return placa(agrandar(contorno, ancho), grosor, [contorno])


def enderezar(bm):
    """Voltea las partes que quedaron al revés (en el juego una cara al revés no se ve)."""
    vistos = set()
    n = 0
    for c0 in bm.faces:
        if c0.index in vistos:
            continue
        comp, pila = [], [c0]
        vistos.add(c0.index)
        while pila:
            c = pila.pop()
            comp.append(c)
            for e in c.edges:
                for o in e.link_faces:
                    if o.index not in vistos:
                        vistos.add(o.index)
                        pila.append(o)
        centro = Vector()
        area = 0.0
        for c in comp:
            a = c.calc_area()
            centro += c.calc_center_median() * a
            area += a
        if area < 1e-12:
            continue
        centro /= area
        # flujo de las normales hacia afuera (en una parte cerrada es tres veces su volumen)
        flujo = sum((c.calc_center_median() - centro).dot(c.normal) * c.calc_area() for c in comp)
        # una parte abierta y casi plana no tiene adentro ni afuera; las canales del techo (5 caras) van boca arriba
        abierta = any(len(e.link_faces) == 1 for c in comp for e in c.edges)
        if abierta and sum((c.normal * c.calc_area() for c in comp), Vector()).length > 0.8 * area:
            continue
        if flujo < (-0.03 if abierta else -1e-5) * area ** 1.5 and len(comp) > 5:
            if '--detalle' in ARGS:
                print('     ', len(comp), 'caras', [round(x, 3) for x in centro], round(area, 5), flush=True)
            bmesh.ops.reverse_faces(bm, faces=comp)
            n += 1
    return n


# ---------- Armado de mallas ----------
class Malla:
    """Junta muchas partes en una sola malla. Cada parte tiene material, variación (0 a 1) y color propio (tinte).
    Con hoja=True el tinte y el viento van por vértice (hojas y flores)."""

    def __init__(self, nombre, hoja=False):
        self.nombre = nombre
        self.hoja = hoja
        self.v, self.f, self.mat, self.suave, self.var, self.tinte, self.mats, self.viento = [], [], [], [], [], [], [], []

    def poner(self, parte, material, M=None, var=None, tinte=(1, 1, 1), suave=True, viento=None):
        """tinte: un color, o (con hoja=True) una lista con el color de cada vértice."""
        v, f = parte
        o = len(self.v)
        self.v += v if M is None else [M @ p for p in v]
        voltear = M is not None and M.determinant() < 0
        if material not in self.mats:
            self.mats.append(material)
        n = len(f)
        for c in f:
            c2 = [i + o for i in c]
            self.f.append(c2[::-1] if voltear else c2)
        self.mat += [self.mats.index(material)] * n
        self.suave += [suave] * n
        self.var += list(var) if hasattr(var, '__len__') else [rnd() if var is None else var] * n
        if self.hoja:
            self.tinte += list(tinte) if hasattr(tinte[0], '__len__') else [tuple(tinte)] * len(v)
            self.viento += list(viento) if viento is not None else [0.0] * len(v)
        else:
            self.tinte += [tuple(tinte)] * n
        return self

    def objeto(self, angulo=38, padre=None, origen=(0, 0, 0)):
        me = bpy.data.meshes.new(self.nombre)
        og = Vector(origen)
        me.from_pydata([tuple(p - og) for p in self.v], [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set('material_index', self.mat)
        me.polygons.foreach_set('use_smooth', self.suave)
        a = me.attributes.new('var', 'FLOAT', 'FACE')
        a.data.foreach_set('value', self.var)
        t = me.attributes.new('tinte', 'FLOAT_COLOR', 'POINT' if self.hoja else 'FACE')
        t.data.foreach_set('color', [x for c in self.tinte for x in (c[0], c[1], c[2], 1.0)])
        if self.hoja:
            w = me.attributes.new('_viento', 'FLOAT', 'POINT')
            w.data.foreach_set('value', self.viento)
        me.update()
        bm = bmesh.new()
        bm.from_mesh(me)
        if not self.hoja:
            n_ = enderezar(bm)
            if n_:
                print(f'   {self.nombre}: {n_} partes volteadas', flush=True)
        bmesh.ops.triangulate(bm, faces=[c for c in bm.faces if len(c.verts) > 4])
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(self.nombre, me)
        bpy.context.scene.collection.objects.link(ob)
        ob.location = og
        if padre:
            ob.parent = padre
        if angulo is not None:
            for o in bpy.context.selected_objects:
                o.select_set(False)
            ob.select_set(True)
            bpy.context.view_layer.objects.active = ob
            if hasattr(me, 'set_sharp_from_angle'):
                me.set_sharp_from_angle(angle=math.radians(angulo))
            else:
                bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angulo))
            ob.select_set(False)
        return ob


def vacio(nombre, pos=(0, 0, 0), padre=None, rot=None):
    e = bpy.data.objects.new(nombre, None)
    e.empty_display_size = 0.05
    e.location = pos
    if rot is not None:
        e.rotation_euler = rot
    bpy.context.scene.collection.objects.link(e)
    if padre:
        e.parent = padre
    return e


# ---------- Materiales ----------
class N:
    """Ayudante para escribir nodos: cada método devuelve la salida del nodo."""

    def __init__(self, mat):
        self.mat = mat
        mat.use_nodes = True
        self.t = mat.node_tree
        self.t.nodes.clear()

    def nodo(self, tipo, **kw):
        n = self.t.nodes.new(tipo)
        for k, v in kw.items():
            setattr(n, k, v)
        return n

    def une(self, sock, valor):
        if valor is None:
            return
        if isinstance(valor, bpy.types.NodeSocket):
            self.t.links.new(valor, sock)
        elif isinstance(valor, str):
            sock.default_value = hexa(valor)
        elif hasattr(valor, '__len__') and sock.type == 'VALUE':
            sock.default_value = valor[0]
        elif hasattr(valor, '__len__') and sock.type == 'RGBA' and len(valor) == 3:
            sock.default_value = (*valor, 1)
        elif sock.type == 'RGBA' and not hasattr(valor, '__len__'):
            sock.default_value = (valor, valor, valor, 1)
        else:
            sock.default_value = valor

    @property
    def pos(self):
        return self.nodo('ShaderNodeNewGeometry').outputs['Position']

    @property
    def normal(self):
        return self.nodo('ShaderNodeNewGeometry').outputs['True Normal']

    def atributo(self, nombre, salida='Fac'):
        return self.nodo('ShaderNodeAttribute', attribute_name=nombre).outputs[salida]

    @property
    def var(self):
        return self.atributo('var')

    @property
    def tinte(self):
        return self.atributo('tinte', 'Color')

    def mate(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self.nodo('ShaderNodeMath', operation=op, use_clamp=clamp)
        for s, v in zip(n.inputs, (a, b, c)):
            self.une(s, v)
        return n.outputs[0]

    def vec(self, op, a, b=(0, 0, 0)):
        n = self.nodo('ShaderNodeVectorMath', operation=op)
        self.une(n.inputs[0], a)
        self.une(n.inputs[1], b)
        return n.outputs['Value'] if op in ('LENGTH', 'DOT_PRODUCT', 'DISTANCE') else n.outputs[0]

    def escala(self, v, s):
        n = self.nodo('ShaderNodeVectorMath', operation='MULTIPLY')
        self.une(n.inputs[0], v)
        self.une(n.inputs[1], s if hasattr(s, '__len__') else (s, s, s))
        return n.outputs[0]

    def sep(self, v):
        n = self.nodo('ShaderNodeSeparateXYZ')
        self.une(n.inputs[0], v)
        return n.outputs[0], n.outputs[1], n.outputs[2]

    def comb(self, x, y, z):
        n = self.nodo('ShaderNodeCombineXYZ')
        for s, v in zip(n.inputs, (x, y, z)):
            self.une(s, v)
        return n.outputs[0]

    def ruido(self, v, escala=5.0, detalle=4.0, rug=0.55, dist=0.0):
        n = self.nodo('ShaderNodeTexNoise')
        self.une(n.inputs['Vector'], v)
        n.inputs['Scale'].default_value = escala
        n.inputs['Detail'].default_value = detalle
        n.inputs['Roughness'].default_value = rug
        n.inputs['Distortion'].default_value = dist
        return n.outputs[0]

    def voronoi(self, v, escala=5.0, rasgo='F1', salida='Distance', azar=1.0):
        n = self.nodo('ShaderNodeTexVoronoi', feature=rasgo)
        self.une(n.inputs['Vector'], v)
        n.inputs['Scale'].default_value = escala
        n.inputs['Randomness'].default_value = azar
        return n.outputs[salida]

    def onda(self, v, escala=5.0, dist=0.0, det=2.0, dir='X', tipo='BANDS', perfil='SIN', detesc=1.0):
        n = self.nodo('ShaderNodeTexWave', wave_type=tipo, wave_profile=perfil)
        if tipo == 'BANDS':
            n.bands_direction = dir
        else:
            n.rings_direction = dir
        self.une(n.inputs['Vector'], v)
        n.inputs['Scale'].default_value = escala
        n.inputs['Distortion'].default_value = dist
        n.inputs['Detail'].default_value = det
        n.inputs['Detail Scale'].default_value = detesc
        return n.outputs[1]

    def ladrillos(self, v, ancho=0.1, alto=0.05, junta=0.004, suave=0.2, desfase=0.5):
        n = self.nodo('ShaderNodeTexBrick', offset=desfase)
        self.une(n.inputs['Vector'], v)
        n.inputs['Color1'].default_value = (0, 0, 0, 1)
        n.inputs['Color2'].default_value = (1, 1, 1, 1)
        n.inputs['Mortar'].default_value = (0.5, 0.5, 0.5, 1)
        n.inputs['Scale'].default_value = 1.0
        n.inputs['Mortar Size'].default_value = junta
        n.inputs['Mortar Smooth'].default_value = suave
        n.inputs['Bias'].default_value = 0.0
        n.inputs['Brick Width'].default_value = ancho
        n.inputs['Row Height'].default_value = alto
        return n.outputs[0], n.outputs[1]

    def rampa(self, fac, paradas, interp='LINEAR'):
        n = self.nodo('ShaderNodeValToRGB')
        self.une(n.inputs[0], fac)
        cr = n.color_ramp
        cr.interpolation = interp
        while len(cr.elements) < len(paradas):
            cr.elements.new(0.5)
        for e, (p, c) in zip(cr.elements, paradas):
            e.position = p
            e.color = hexa(c) if isinstance(c, str) else ((c, c, c, 1) if not hasattr(c, '__len__') else (*c[:3], 1))
        return n.outputs[0]

    def mapa(self, v, a0, a1, b0=0.0, b1=1.0, suave=False):
        n = self.nodo('ShaderNodeMapRange', clamp=True, interpolation_type='SMOOTHSTEP' if suave else 'LINEAR')
        for s, x in zip(n.inputs[0:5], (v, a0, a1, b0, b1)):
            self.une(s, x)
        return n.outputs[0]

    def mezcla(self, fac, a, b, modo='MIX'):
        n = self.nodo('ShaderNodeMix', data_type='RGBA', blend_type=modo)
        self.une(n.inputs[0], fac)
        self.une(n.inputs[6], a)
        self.une(n.inputs[7], b)
        return n.outputs[2]

    def mult(self, a, b, fac=1.0):
        return self.mezcla(fac, a, b, 'MULTIPLY')

    def hsv(self, c, h=0.5, s=1.0, v=1.0):
        n = self.nodo('ShaderNodeHueSaturation')
        self.une(n.inputs['Hue'], h)
        self.une(n.inputs['Saturation'], s)
        self.une(n.inputs['Value'], v)
        self.une(n.inputs['Color'], c)
        return n.outputs[0]

    def ao(self, dist=0.06, muestras=8, adentro=False):
        n = self.nodo('ShaderNodeAmbientOcclusion', samples=muestras, inside=adentro)
        n.inputs['Distance'].default_value = dist
        return n.outputs['AO']

    def borde(self, radio=0.01, muestras=6):
        """Qué tan cerca se está de una arista que sobresale (0 a 1)."""
        return self.mapa(self.ao(radio, muestras, True), 0.98, 0.6, 0, 1)

    def triplanar(self, v):
        """Coordenadas 2D según hacia dónde mira la cara (para ladrillos y piedra)."""
        nx, ny, nz = self.sep(self.normal)
        x, y, z = self.sep(v)
        ax = self.mate('GREATER_THAN', self.mate('ABSOLUTE', nx), 0.7)
        az = self.mate('GREATER_THAN', self.mate('ABSOLUTE', nz), 0.7)
        u = self.mezcla(ax, self.comb(x, z, 0), self.comb(y, z, 0))
        return self.mezcla(az, u, self.comb(x, y, 0))


def material(nombre, fn, bisel=0.006, doble=False):
    """fn(n) devuelve un dict: color, rug, metal, altura (para el relieve), fuerza, sss, emision, emfuerza."""
    m = bpy.data.materials.new(nombre)
    n = N(m)
    d = fn(n)
    col, rug, met = d.get('color', '#808080'), d.get('rug', 0.6), d.get('metal', 0.0)
    b = n.nodo('ShaderNodeBsdfPrincipled', name='BSDF')
    n.une(b.inputs['Base Color'], col)
    n.une(b.inputs['Roughness'], rug)
    n.une(b.inputs['Metallic'], met)
    if d.get('sss'):
        b.subsurface_method = 'RANDOM_WALK'
        b.inputs['Subsurface Weight'].default_value = d['sss']
        b.inputs['Subsurface Radius'].default_value = d.get('sssradio', (1.0, 0.45, 0.2))
        b.inputs['Subsurface Scale'].default_value = d.get('sssescala', 0.06)
    if d.get('emision') is not None:
        n.une(b.inputs['Emission Color'], d['emision'])
        n.une(b.inputs['Emission Strength'], d.get('emfuerza', 1.0))
    normal = None
    if bisel:
        bv = n.nodo('ShaderNodeBevel', samples=8)
        bv.inputs['Radius'].default_value = bisel
        normal = bv.outputs[0]
    if d.get('altura') is not None:
        bp = n.nodo('ShaderNodeBump')
        bp.inputs['Strength'].default_value = 1.0
        bp.inputs['Distance'].default_value = d.get('fuerza', 0.006)
        n.une(bp.inputs['Height'], d['altura'])
        if normal:
            n.une(bp.inputs['Normal'], normal)
        normal = bp.outputs[0]
    if normal:
        n.une(b.inputs['Normal'], normal)
    out = n.nodo('ShaderNodeOutputMaterial', name='SALIDA')
    n.t.links.new(b.outputs[0], out.inputs['Surface'])
    # Salidas para hornear
    ec = n.nodo('ShaderNodeEmission', name='H_COLOR')
    n.une(ec.inputs['Color'], col)
    cm = n.nodo('ShaderNodeCombineColor')
    n.une(cm.inputs[1], rug)
    n.une(cm.inputs[2], met)
    er = n.nodo('ShaderNodeEmission', name='H_ORM')
    n.t.links.new(cm.outputs[0], er.inputs['Color'])
    m.use_backface_culling = not doble
    return m


def _salida(mats, cual):
    for m in mats:
        t = m.node_tree
        t.links.new(t.nodes[cual].outputs[0], t.nodes['SALIDA'].inputs['Surface'])


# ---------- Horneado ----------
def _imagen(nombre, lado, srgb, flotante=False):
    im = bpy.data.images.new(nombre, lado, lado, float_buffer=flotante, alpha=False)
    if flotante:
        return im
    im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
    return im


def _pixeles(im):
    a = np.empty(im.size[0] * im.size[1] * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)


def _guardar(im, a):
    im.pixels.foreach_set(a.astype(np.float32).ravel())
    im.update()
    im.pack()


def rellenar(a, hay, pasos=14):
    """Extiende los colores de cada isla hacia el fondo vacío (hay = dónde sí se horneó)."""
    a = a.copy()
    hay = hay.copy()
    for _ in range(pasos):
        suma = np.zeros_like(a)
        n = np.zeros(hay.shape, dtype=np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx or dy:
                    m = np.roll(np.roll(hay, dy, 0), dx, 1)
                    n += m
                    suma += np.roll(np.roll(a, dy, 0), dx, 1) * m[..., None]
        nuevo = ~hay & (n > 0)
        a[nuevo] = suma[nuevo] / n[nuevo][:, None]
        hay |= nuevo
    return a


def _solo(objs):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def desplegar(objs, margen=0.002, angulo=60):
    """Despliega varios objetos en un mismo mapa de textura."""
    _solo(objs)
    for o in objs:
        if not o.data.uv_layers:
            o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(angulo), island_margin=margen, area_weight=0.6)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=margen, shape_method='CONVEX')
    bpy.ops.object.mode_set(mode='OBJECT')


def hornear(nombre, objs, lado=2048, luz=True, ao_dist=0.3, tam_luz=1024, sombra=0.55, muestras_luz=1024, recorte=99.6, tope_luz=None):
    """Hornea los materiales procedurales de `objs` en texturas y devuelve el material final."""
    sc = bpy.context.scene
    mats = []
    for o in objs:
        for m in o.data.materials:
            if m not in mats:
                mats.append(m)
    _solo(objs)
    luces = [o for o in sc.objects if o.type == 'LIGHT']
    for l in luces:
        l.hide_render = True
    bk = sc.render.bake
    bk.use_clear = True
    bk.margin = 0  # con varios objetos en la misma textura, el margen de uno taparía al anterior: se rellena al final
    bk.use_selected_to_active = False
    bk.target = 'IMAGE_TEXTURES'

    def destino(im):
        for m in mats:
            t = m.node_tree
            nd = t.nodes.get('DESTINO') or t.nodes.new('ShaderNodeTexImage')
            nd.name = 'DESTINO'
            nd.image = im
            t.nodes.active = nd
            for x in t.nodes:
                x.select = x == nd

    def pasar(tipo, im, muestras, **kw):
        destino(im)
        sc.cycles.samples = max(4, muestras // 4) if RAPIDO else muestras
        sc.cycles.use_denoising = False
        bpy.ops.object.bake(type=tipo, **kw)
        print(f'   {nombre}: {tipo} listo', flush=True)
        return _pixeles(im)

    if RAPIDO:
        lado //= 2
        tam_luz //= 2
    sc.world.light_settings.distance = ao_dist
    sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Strength'].default_value = 0.0

    im_col = _imagen(f'{nombre}-color', lado, True)
    im_nor = _imagen(f'{nombre}-relieve', lado, False)
    im_orm = _imagen(f'{nombre}-orm', lado, False)
    im_ao = _imagen(f'{nombre}-ao', lado, False)
    _salida(mats, 'H_COLOR')
    color = pasar('EMIT', im_col, 32)
    _salida(mats, 'H_ORM')
    orm = pasar('EMIT', im_orm, 24)
    hay = orm[..., 1] > 0.004  # ningún material tiene brillo cero: donde da cero no se horneó nada (es fondo)
    _salida(mats, 'BSDF')
    nor = pasar('NORMAL', im_nor, 64, normal_space='TANGENT')
    ao = pasar('AO', im_ao, 256)
    orm[..., 0] = ao[..., 0]
    orm[..., 3] = 1
    # Un poco de la sombra de contacto va en el color: da peso aunque el equipo no tenga oclusión en vivo.
    color[..., :3] *= 1 - sombra * (1 - ao[..., 0:1]) ** 1.2
    color[..., 3] = 1
    _guardar(im_col, rellenar(color, hay))
    _guardar(im_orm, rellenar(orm, hay))
    _guardar(im_nor, rellenar(nor, hay))

    im_luz = None
    if luz and luces:
        for l in luces:
            l.hide_render = False
        im_f = _imagen(f'{nombre}-luz', tam_luz, False, True)
        # Solo la luz difusa, la que atraviesa la cera y lo que brilla solo (sin reflejos, que dependen de la cámara)
        a = pasar('COMBINED', im_f, muestras_luz, pass_filter={'DIFFUSE', 'TRANSMISSION', 'EMIT', 'DIRECT', 'INDIRECT', 'COLOR'})
        for l in luces:
            l.hide_render = True
        k = hay.shape[0] // a.shape[0]  # si el mapa de luz es más chico, un punto cuenta solo si está cubierto del todo
        hay_l = hay.reshape(a.shape[0], k, a.shape[1], k).all(axis=(1, 3))
        rgb = rellenar(a, hay_l | (a[..., :3].max(-1) > 0))[..., :3]
        # quita los puntitos brillantes sueltos (ruido) con una mediana de 3 × 3
        pila = np.stack([np.roll(np.roll(rgb, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
        rgb = np.median(pila, axis=0)
        vivos = rgb[rgb.max(-1) > 0.01].max(-1)
        tope = tope_luz or (float(np.percentile(vivos, recorte)) if len(vivos) else 1.0)
        rgb = np.clip(rgb / tope, 0, 1)
        print(f'   {nombre}: luz tope {tope:.3f}', flush=True)
        srgb = np.where(rgb <= 0.0031308, rgb * 12.92, 1.055 * np.power(np.maximum(rgb, 1e-9), 1 / 2.4) - 0.055)
        im_luz = _imagen(f'{nombre}-emision', tam_luz, True)
        b = np.ones((tam_luz, tam_luz, 4), dtype=np.float32)
        b[..., :3] = srgb
        _guardar(im_luz, b)

    # Material final (el que viaja al juego)
    fin = bpy.data.materials.new(nombre)
    fin.use_nodes = True
    t = fin.node_tree
    t.nodes.clear()
    bsdf = t.nodes.new('ShaderNodeBsdfPrincipled')
    out = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(bsdf.outputs[0], out.inputs[0])

    def tex(im):
        nd = t.nodes.new('ShaderNodeTexImage')
        nd.image = im
        return nd
    t.links.new(tex(im_col).outputs[0], bsdf.inputs['Base Color'])
    so = t.nodes.new('ShaderNodeSeparateColor')
    t.links.new(tex(im_orm).outputs[0], so.inputs[0])
    t.links.new(so.outputs[1], bsdf.inputs['Roughness'])
    t.links.new(so.outputs[2], bsdf.inputs['Metallic'])
    nm = t.nodes.new('ShaderNodeNormalMap')
    t.links.new(tex(im_nor).outputs[0], nm.inputs['Color'])
    t.links.new(nm.outputs[0], bsdf.inputs['Normal'])
    if im_luz:
        t.links.new(tex(im_luz).outputs[0], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = 1.0
    fin.use_backface_culling = all(m.use_backface_culling for m in mats)
    return fin


def poner_final(objs, fin):
    for o in objs:
        me = o.data
        me.materials.clear()
        me.materials.append(fin)
        me.polygons.foreach_set('material_index', [0] * len(me.polygons))
        for nombre in ('var', 'tinte'):
            if nombre in me.attributes:
                me.attributes.remove(me.attributes[nombre])


def color_vertices(objs, fin):
    """Deja el tinte como color de vértice (para hojas y flores: sin textura se ven nítidas a cualquier distancia)."""
    for o in objs:
        me = o.data
        me.materials.clear()
        me.materials.append(fin)
        me.polygons.foreach_set('material_index', [0] * len(me.polygons))
        if 'var' in me.attributes:
            me.attributes.remove(me.attributes['var'])
        me.attributes['tinte'].name = 'Color'
        me.color_attributes.active_color_name = 'Color'
        me.color_attributes.render_color_index = me.color_attributes.find('Color')


def material_vertices(nombre, rug=0.5, doble=True, capa='tinte'):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    b = t.nodes.new('ShaderNodeBsdfPrincipled')
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(b.outputs[0], o.inputs[0])
    c = t.nodes.new('ShaderNodeAttribute')
    c.attribute_name = capa
    t.links.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rug
    m.use_backface_culling = not doble
    return m


def material_liso(nombre, color, rug=0.5, metal=0.0, emision=None, fuerza=1.0, doble=False):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    b = t.nodes.new('ShaderNodeBsdfPrincipled')
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = hexa(color)
    b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = metal
    if emision:
        b.inputs['Emission Color'].default_value = hexa(emision)
        b.inputs['Emission Strength'].default_value = fuerza
    m.use_backface_culling = not doble
    return m


def luz_punto(pos, color='#ffb765', fuerza=1.0, radio=0.02):
    d = bpy.data.lights.new('luz', 'POINT')
    d.color = hexa(color)[:3]
    d.energy = fuerza
    d.shadow_soft_size = radio
    o = bpy.data.objects.new('luz', d)
    o.location = pos
    bpy.context.scene.collection.objects.link(o)
    return o


def luz_foco(pos, hacia, color='#ffb765', fuerza=1.0, angulo=70, radio=0.02):
    d = bpy.data.lights.new('foco', 'SPOT')
    d.color = hexa(color)[:3]
    d.energy = fuerza
    d.spot_size = math.radians(angulo)
    d.spot_blend = 0.8
    d.shadow_soft_size = radio
    o = bpy.data.objects.new('foco', d)
    o.location = pos
    o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


# ---------- Guardar y mirar ----------
def triangulos():
    n = 0
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            o.data.calc_loop_triangles()
            n += len(o.data.loop_triangles)
    return n


def guardar_blend(nombre):
    d = os.path.join(MODELOS, 'blender')
    os.makedirs(d, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(d, f'{nombre}.blend'), compress=True)


def exportar(nombre):
    for o in list(bpy.context.scene.objects):
        o.select_set(o.type in ('MESH', 'EMPTY'))
    ruta = os.path.join(MODELOS, f'{nombre}.glb')
    bpy.ops.export_scene.gltf(
        filepath=ruta, export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
        export_attributes=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
        export_cameras=False, export_lights=False, export_animations=False, export_extras=False,
        export_image_format='AUTO')
    print(f'>> {nombre}: {triangulos()} triangulos -> {ruta} ({os.path.getsize(ruta) / 1048576:.1f} MB)', flush=True)


def vistas(nombre, alto, tomas=None, lado=900, muestras=64, centro=None, radio=None, noche=False, tono='AgX', fondo='#c9a7b8'):
    """Fotos de prueba con una luz parecida a la del juego."""
    sc = bpy.context.scene
    sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = hexa(fondo)
    bg.inputs['Strength'].default_value = 0.12 if noche else 0.55
    extra = []
    if not noche:
        k = bpy.data.lights.new('k', 'AREA')
        k.energy = 120
        k.size = 2.5
        k.color = (1, 0.9, 0.8)
        ko = bpy.data.objects.new('k', k)
        ko.location = (-2.5, -3.2, 4.2)
        ko.rotation_euler = (Vector((0, 0, 0.6)) - ko.location).to_track_quat('-Z', 'Y').to_euler()
        sc.collection.objects.link(ko)
        extra.append(ko)
    cam = bpy.data.cameras.new('c')
    cam.lens = 50
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    sc.camera = co
    sc.render.resolution_x = lado
    sc.render.resolution_y = lado
    sc.cycles.samples = muestras
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = tono
    ce = Vector(centro or (0, 0, alto / 2))
    rd = radio or alto * 2.1
    os.makedirs(SALIDA, exist_ok=True)
    for i, (az, el) in enumerate(tomas or [(-0.45, 0.22), (0.5, 0.35), (2.6, 0.3)]):
        co.location = ce + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * rd
        co.rotation_euler = (ce - co.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(SALIDA, f'{nombre}-{i}{"n" if noche else ""}.png')
        bpy.ops.render.render(write_still=True)
    for o in extra:
        bpy.data.objects.remove(o)
    bpy.data.objects.remove(co)
