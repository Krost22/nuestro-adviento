# Las medias de Navidad que cuelgan de la ventana: la de ella (V, marfil con corazones) y la de él (E, verde con copos).
# Nodos: media-v / media-e (pivote en el gancho: se mecen) · ganchos (fijos en el borde de la ventana)
#        cosa-osito, cosa-galleta, cosa-regalo, cosa-paleta, cosa-sobre (lo que se asoma; el juego las copia a cada media,
#        con el pivote donde entran en la media)
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuarto import *
from personajes import fbm
from mathutils.bvhtree import BVHTree

empezar(63)
COLS, ALTO_FILA = 48, 0.066
SEG, EST = 56, 84
XV, XE = -4.5, 4.5          # dónde cuelga cada una (en el celular, la V queda a la vista entre los botones)
FUENTE = 'C:/Windows/Fonts/georgiab.ttf'


# ---------- Materiales ----------
def m_jersey(imagen, filas):
    """Lana tejida: cada punto toma su color de un dibujo (una imagen con un píxel por punto)."""
    def fn(n):
        uv = n.atributo('tejido', 'Vector')
        u, v, _ = n.sep(uv)
        p = n.pos
        h = punto(n, uv)
        a = n.mate('ABSOLUTE', n.mate('SUBTRACT', n.mate('FRACT', u), 0.5))
        fila = n.mate('FLOOR', n.mate('SUBTRACT', v, n.mate('MULTIPLY', a, 1.15)))
        tx = n.nodo('ShaderNodeTexImage', interpolation='Closest', extension='REPEAT')
        tx.image = imagen
        n.une(tx.inputs['Vector'], n.comb(n.mate('DIVIDE', n.mate('ADD', n.mate('FLOOR', u), 0.5), COLS), n.mate('DIVIDE', n.mate('ADD', fila, 0.5), filas), 0))
        base = tx.outputs['Color']
        f = n.ruido(p, 170, 3, 0.65)
        g = n.ruido(p, 4.5, 3)
        c = n.mezcla(n.mapa(g, 0.35, 0.65), n.hsv(base, v=0.93), n.hsv(base, s=0.97, v=1.04))
        c = n.mezcla(n.mapa(h, 0.55, 0.0, 0, 0.7), c, n.hsv(base, s=1.2, v=0.38))
        c = n.mezcla(n.mapa(f, 0.52, 0.72, 0, 0.28), c, n.hsv(base, s=0.8, v=1.25))
        c = n.mezcla(n.mapa(n.ao(0.25, 12), 0.85, 0.3, 0, 0.45), c, n.hsv(base, s=1.15, v=0.42))
        return dict(color=c, rug=0.94, altura=n.mate('ADD', h, n.mate('MULTIPLY', f, 0.2)), fuerza=0.016)
    return fn


def m_fieltro(n):
    p = n.pos
    f = n.ruido(p, 90, 5, 0.7)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.88), n.hsv(n.tinte, s=0.95, v=1.08))
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.3, 0, 0.5), c, n.hsv(n.tinte, s=1.2, v=0.45))
    return dict(color=c, rug=0.95, altura=f, fuerza=0.006)


def m_peluche(n):
    p = n.pos
    f = n.ruido(p, 60, 5, 0.7)
    g = n.ruido(p, 190, 2)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, s=1.1, v=0.8), n.hsv(n.tinte, s=0.92, v=1.1))
    c = n.mezcla(n.mapa(n.ao(0.08, 10), 0.85, 0.3, 0, 0.55), c, n.hsv(n.tinte, s=1.25, v=0.45))
    return dict(color=c, rug=0.96, altura=n.mate('ADD', f, n.mate('MULTIPLY', g, 0.5)), fuerza=0.008)


def m_galleta(n):
    p = n.pos
    f = n.ruido(p, 22, 6, 0.65)
    mi = n.voronoi(p, 70, 'F1')
    c = n.rampa(f, [(0.3, '#9c5a24'), (0.55, '#bd7433'), (0.75, '#d08e48')])
    c = n.mezcla(n.mapa(mi, 0.16, 0.06, 0, 0.4), c, '#6d3a14')
    c = n.mezcla(n.mate('MULTIPLY', n.borde(0.04), 0.5), c, '#7d4218')
    c = n.mezcla(n.mapa(n.ao(0.04, 8), 0.8, 0.3, 0, 0.5), c, '#542a0e')
    return dict(color=c, rug=0.8, altura=f, fuerza=0.008)


def m_dulce(n):
    """Caramelo a rayas (la raya va en el tercer dato de 'tejido')."""
    raya = n.mate('SINE', n.mate('MULTIPLY', n.sep(n.atributo('tejido', 'Vector'))[2], TAU))
    c = n.mezcla(n.mapa(raya, -0.04, 0.04), '#fff6f0', n.tinte)
    c = n.mezcla(n.mapa(n.ao(0.03, 8), 0.8, 0.3, 0, 0.4), c, n.hsv(c, s=1.1, v=0.5))
    return dict(color=c, rug=0.16, altura=n.ruido(n.pos, 14, 2), fuerza=0.002)


def m_regalo(n):
    """Papel de regalo a lunares."""
    p = n.pos
    uv = n.triplanar(p)
    u, v, _ = n.sep(n.escala(uv, (11, 11, 1)))
    ou = n.mate('ADD', u, n.mate('MULTIPLY', n.mate('FLOOR', v), 0.5))
    d = n.vec('LENGTH', n.comb(n.mate('SUBTRACT', n.mate('FRACT', ou), 0.5), n.mate('SUBTRACT', n.mate('FRACT', v), 0.5), 0))
    c = n.mezcla(n.mapa(d, 0.22, 0.19), n.tinte, '#fff3ea')
    c = n.mezcla(n.mapa(n.ao(0.05, 8), 0.85, 0.3, 0, 0.5), c, n.hsv(c, s=1.1, v=0.45))
    return dict(color=c, rug=0.42, altura=n.ruido(p, 12, 3), fuerza=0.004)


BORREGO = material('borrego', borrego, 0.0)
FIELTRO = material('fieltro', m_fieltro, 0.004)
PELUCHE = material('peluche', m_peluche, 0.0)
GALLETA = material('galleta', m_galleta, 0.012)
GLASE = material('glase', liso(0.35, 0.0, 0.1), 0.004)
DULCE = material('dulce', m_dulce, 0.003)
REGALO = material('regalo', m_regalo, 0.006)
SATIN = material('satin', satin('#8c1d3c', (0.28, 0.4)), 0.004)
ORO = material('oro', liso(0.24, 1.0, 0.15), 0.003)
OJO = material('ojo', liso(0.06, 0.0, 0.05), 0.0)
PAPEL = material('papel', papel, 0.003)
FORRO = material('forro', liso(0.95, 0.0, 0.2), 0.0)


# ---------- El dibujo del tejido ----------
CORAZON = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
COPO = ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...']


def dibujo(nombre, filas, base, motivo, otro, sep_, talon, punta, filas_motivo, f_talon, f_punta, raya):
    px = np.zeros((filas, COLS, 4), dtype=np.float32)
    px[..., 3] = 1

    def srgb(h):
        h = h.lstrip('#')
        return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    px[:, :, :3] = srgb(base)
    # franjas de motivos, con su rayita arriba y abajo
    for f0 in filas_motivo:
        for d in (-3, len(motivo) + 2):
            px[f0 + d, :, :3] = srgb(raya)
        for d in (-2, len(motivo) + 1):
            px[f0 + d, ::2, :3] = srgb(raya)
        for rep in range(COLS // sep_):
            for j, linea in enumerate(motivo):
                for i, ch in enumerate(linea):
                    if ch == '#':
                        px[f0 + j, (rep * sep_ + i) % COLS, :3] = srgb(otro)
    # talón y punta
    for j in range(filas):
        for i in range(COLS):
            a = (i + 0.5) / COLS * TAU
            dd = abs((a + math.pi) % TAU - math.pi)  # 0 = lado del talón y la planta
            fa = (j - f_talon[0]) / max(1, f_talon[1] - f_talon[0])
            if 0 <= fa <= 1 and dd < 0.35 + 0.95 * math.sin(math.pi * fa) ** 0.8:
                px[j, i, :3] = srgb(talon)
            if j >= f_punta:
                px[j, i, :3] = srgb(punta)
            if j in (f_punta - 2, f_punta - 1) and (i + j) % 2:
                px[j, i, :3] = srgb(punta)
    im = bpy.data.images.new(nombre, COLS, filas, alpha=False)
    im.colorspace_settings.name = 'sRGB'
    im.pixels.foreach_set(px.ravel())
    im.pack()
    return im


# ---------- La media ----------
# (x, z, ancho hacia el empeine, ancho hacia el talón, fondo): de la boca a la punta, con el pie hacia -X
EJE = [(0, 0.0, 0.6, 0.6, 0.43), (0, -0.45, 0.585, 0.585, 0.44), (0.0, -0.9, 0.565, 0.57, 0.44), (0.01, -1.35, 0.545, 0.555, 0.43), (0.015, -1.72, 0.53, 0.56, 0.42), (-0.03, -2.02, 0.5, 0.64, 0.43),
       (-0.17, -2.28, 0.47, 0.66, 0.44), (-0.42, -2.43, 0.45, 0.52, 0.42), (-0.72, -2.48, 0.44, 0.44, 0.4), (-1.0, -2.47, 0.42, 0.42, 0.38), (-1.22, -2.44, 0.36, 0.36, 0.33), (-1.38, -2.41, 0.25, 0.25, 0.24), (-1.46, -2.39, 0.1, 0.1, 0.1), (-1.475, -2.387, 0.004, 0.004, 0.004)]


def curva(datos, n):
    """Catmull-Rom con todos los canales, repartido parejo en longitud."""
    P = [np.array(d, dtype=float) for d in datos]
    P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    fino = []
    for i in range(1, len(P) - 2):
        for s in range(40):
            t = s / 40
            a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]
            fino.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    fino.append(P[-2])
    largo = [0.0]
    for a, b in zip(fino, fino[1:]):
        largo.append(largo[-1] + float(np.hypot(b[0] - a[0], b[1] - a[1])))
    out, j = [], 0
    for k in range(n + 1):
        obj = largo[-1] * k / n
        while j < len(largo) - 2 and largo[j + 1] < obj:
            j += 1
        t = (obj - largo[j]) / max(1e-9, largo[j + 1] - largo[j])
        out.append((fino[j] + (fino[j + 1] - fino[j]) * min(1, t), obj))
    return out


def media(sx, semilla):
    """sx = 1: el pie mira a -X; -1: a +X. Devuelve (vértices, caras, coordenadas del tejido, filas)."""
    E = curva(EJE, EST)
    v, f, uv = [], [], []
    for i, (e, l) in enumerate(E):
        a0, a1 = E[max(0, i - 1)][0], E[min(EST, i + 1)][0]
        t = Vector((a1[0] - a0[0], 0, a1[1] - a0[1])).normalized()
        nn = Vector((-t.z, 0, t.x))
        c = Vector((e[0], 0, e[1]))
        wi, wo, d = max(0.003, e[2]), max(0.003, e[3]), max(0.003, e[4])
        for k in range(SEG + 1):
            a = TAU * k / SEG
            ca, sa = math.cos(a), math.sin(a)
            ex = 0.9
            q = c + nn * (math.copysign(abs(ca) ** ex, ca) * (wo if ca > 0 else wi)) + Vector((0, 1, 0)) * (math.copysign(abs(sa) ** ex, sa) * d)
            # pliegues de la tela: en el tobillo (del lado del empeine) y un poco en toda la pierna
            r = Vector((q.x, q.y, q.z))
            ar = noise.noise(Vector((r.x * 1.3 + semilla, r.y * 1.3, r.z * 1.9))) * 0.045
            emp = max(0.0, -ca) ** 1.5
            zona = math.exp(-((l - 2.0) / 0.45) ** 2)
            ar += -0.05 * emp * zona * (0.5 + 0.5 * math.sin(l * 17 + 2.2 * sa))
            ar += 0.018 * noise.noise(Vector((r.x * 3.1, r.y * 3.1 + semilla, r.z * 3.1)))
            fuera = (q - c)
            lf = fuera.length
            v.append(q + (fuera / lf if lf > 1e-6 else Vector()) * ar * min(1, lf / 0.2))
            uv.append((k / SEG * COLS, l / ALTO_FILA))
    m_ = SEG + 1
    for i in range(EST):
        for k in range(SEG):
            f.append([i * m_ + k, i * m_ + k + 1, (i + 1) * m_ + k + 1, (i + 1) * m_ + k])
    if sx < 0:
        v = [Vector((-p.x, p.y, p.z)) for p in v]
        f = [c[::-1] for c in f]
    return v, f, uv, int(E[-1][1] / ALTO_FILA) + 2


def letras_f(texto, alto, grosor, gordo, orilla=False):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = texto
    cu.size = alto
    cu.offset = gordo
    cu.extrude = grosor / 2
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.resolution_u = 8
    if orilla:
        cu.fill_mode = 'NONE'
    cu.font = bpy.data.fonts.load(FUENTE)
    ob = bpy.data.objects.new('tmp', cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    if orilla:
        bm.verts.index_update()
        out = [x.co.copy() for x in bm.verts], [(e.verts[0].index, e.verts[1].index) for e in bm.edges]
        bm.free()
        bpy.data.objects.remove(ob)
        bpy.data.curves.remove(cu)
        bpy.data.meshes.remove(me)
        return out
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    # se subdivide lo largo para que la letra siga la curva de la media
    for _ in range(4):
        largos = [e for e in bm.edges if e.calc_length() > 0.07]
        if not largos:
            break
        bmesh.ops.subdivide_edges(bm, edges=largos, cuts=1)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    bpy.data.meshes.remove(me)
    bm.verts.index_update()
    v = [x.co.copy() for x in bm.verts]
    f = [[x.index for x in c.verts] for c in bm.faces]
    bm.free()
    return v, f


def pegar(parte, arbol, cx, cz, off, giro=0.0):
    """Pega una figura plana (x, y, grosor en z) sobre el frente de la media."""
    out = []
    for p in parte[0]:
        x = cx + p.x * math.cos(giro) - p.y * math.sin(giro)
        z = cz + p.x * math.sin(giro) + p.y * math.cos(giro)
        q, n_, _, _ = arbol.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))
        if q is None:
            q, n_ = Vector((x, 0, z)), Vector((0, -1, 0))
        if n_.y > 0:
            n_ = -n_
        out.append(q + n_ * (off + p.z))
    return out, parte[1]


def contorno_letra(texto, alto, gordo):
    """Los bordes de la letra (para las puntadas)."""
    v, aristas = letras_f(texto, alto, 0.0, gordo, True)
    vec = {}
    for a, b in aristas:
        vec.setdefault(a, []).append(b)
        vec.setdefault(b, []).append(a)
    lazos, libres = [], set(vec)
    while libres:
        a = libres.pop()
        lazo, prev = [a], None
        while True:
            sig = [x for x in vec[lazo[-1]] if x != prev and (x in libres or x == a)]
            if not sig:
                break
            prev = lazo[-1]
            if sig[0] == a and len(lazo) > 2:
                break
            lazo.append(sig[0])
            libres.discard(sig[0])
        if len(lazo) > 8:
            lazos.append([v[i] for i in lazo])
    return lazos


def hacer_media(nombre, x0, sx, letra, colores, semilla):
    v, f, uv, filas = media(sx, semilla)
    im = dibujo('dibujo-' + nombre, filas, **colores['dibujo'])
    JER = material('jersey-' + nombre, m_jersey(im, filas), 0.0)
    H0 = Vector((x0 + sx * 0.46, 0.0, 0.62))     # el gancho (del lado del talón)
    M = T(x0, 0, 0)
    arbol = BVHTree.FromPolygons([tuple(p) for p in v], f)
    cuerpo = Malla(nombre)
    cuerpo.poner((v, f), JER, M, var=0.5)
    # forro por dentro y tapa oscura, para que no se vea vacía
    cuerpo.poner(([Vector((p.x * 0.97, p.y * 0.97, p.z)) for p in v[:(SEG + 1) * 14]], [c[::-1] for c in f[:SEG * 13]]), FORRO, M, tinte=C(colores['forro']))
    cuerpo.poner(([Vector((math.cos(TAU * i / 40) * 0.57, math.sin(TAU * i / 40) * 0.42, -0.2)) for i in range(40)], [[i for i in range(40)]]), FORRO, M, tinte=tuple(x * 0.35 for x in C(colores['forro'])))

    # puño de borrego
    N = 88
    pv, pf = [], []
    perf = [(0.0, -0.5), (0.05, -0.535), (0.095, -0.5), (0.12, -0.42), (0.125, -0.3), (0.125, -0.15), (0.12, -0.02), (0.1, 0.07), (0.05, 0.115), (0.0, 0.11), (-0.045, 0.06), (-0.06, -0.06), (-0.06, -0.22)]
    c_ = catmull([Vector((a, b, 0)) for a, b in perf], 2)
    for j, p in enumerate(c_):
        for i in range(N):
            a = TAU * i / N
            d = Vector((math.cos(a), math.sin(a), 0))
            b = Vector((math.cos(a) * 0.6, math.sin(a) * 0.435, p.y))
            q = b + d * p.x
            r = 0.026 * noise.noise(q * 5.0 + Vector((semilla, 0, 0))) + 0.02 * (0.5 - noise.cell(q * 13)) * 0 + 0.016 * noise.noise(q * 13.0)
            pv.append(q + d * (r if p.x > 0.0 else r * 0.3) + Vector((0, 0, 0.018 * noise.noise(q * 4 + Vector((9, 0, semilla))))))
    for j in range(len(c_) - 1):
        for i in range(N):
            pf.append([j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i])
    cuerpo.poner((pv, pf), BORREGO, M, tinte=C(colores['puno']), var=0.5)

    # lazo de cinta para colgarla
    L0 = Vector((sx * 0.46, 0.0, 0.0))
    P = catmull([L0 + Vector((0.07 * sx, -0.03, -0.05)), L0 + Vector((0.085 * sx, -0.01, 0.22)), L0 + Vector((0.05 * sx, 0.0, 0.5)), L0 + Vector((0, 0.0, 0.615)), L0 + Vector((-0.05 * sx, 0.0, 0.5)), L0 + Vector((-0.06 * sx, 0.01, 0.22)), L0 + Vector((-0.04 * sx, 0.03, -0.05))], 8)
    cuerpo.poner(cinta(P, [Vector((0, 0.058, 0))] * len(P), 0.02, 0.0, 4), SATIN, M, tinte=C(colores['cinta']), var=0.4)

    # la letra de fieltro, con su borde dorado y puntadas
    cx, cz = 0.0, -0.92
    borde_, centro = letras_f(letra, 1.02, 0.03, 0.03), letras_f(letra, 1.02, 0.034, 0.0)
    cuerpo.poner(pegar(borde_, arbol, cx, cz, 0.02), FIELTRO, M, tinte=C(colores['borde']), var=0.5)
    cuerpo.poner(pegar(centro, arbol, cx, cz, 0.044), FIELTRO, M, tinte=C(colores['letra']), var=0.5)
    for lazo in contorno_letra(letra, 1.02, -0.024):
        largo = [0.0]
        cerrado = lazo + [lazo[0]]
        for a, b in zip(cerrado, cerrado[1:]):
            largo.append(largo[-1] + (b - a).length)
        n_ = max(6, int(largo[-1] / 0.075))

        def en(s):
            s %= largo[-1]
            for i in range(len(largo) - 1):
                if largo[i + 1] >= s:
                    return cerrado[i].lerp(cerrado[i + 1], (s - largo[i]) / max(1e-9, largo[i + 1] - largo[i]))
            return cerrado[-1]
        for q in range(n_):
            s0 = largo[-1] * q / n_
            pts = [en(s0 + 0.042 * k / 4) for k in range(5)]
            vv, _ = pegar((pts, []), arbol, cx, cz, 0.064)
            cuerpo.poner(tubo(vv, [0.006, 0.0095, 0.0105, 0.0095, 0.006], 6), GLASE, M, tinte=C(colores['hilo']), var=0.5)

    # dos pompones colgando del puño
    for k, (dx, dz, r) in enumerate([(0.56, -0.78, 0.125), (0.66, -0.95, 0.115)]):
        p0 = Vector((sx * 0.52, -0.34, -0.42))
        p1 = Vector((sx * dx, -0.45, dz + r * 0.8))
        cordel(cuerpo, FIELTRO, [M @ p for p in catmull([p0, p0.lerp(p1, 0.5) + Vector((sx * 0.05, -0.05, 0)), p1], 8)], 0.016, 2, 4.0, 5, C(colores['pompon']))
        ev, ef = esfera(r, seg=28, an=18)
        ev = [p * (1 + 0.14 * noise.noise(p * 26 + Vector((k * 5, semilla, 0))) + 0.07 * noise.noise(p * 60)) for p in ev]
        cuerpo.poner((ev, ef), BORREGO, M @ T(sx * dx, -0.46, dz), tinte=C(colores['pompon']), var=0.5)

    # bastones de caramelo que siempre se asoman atrás
    for (dx, dy, dz, giro, col) in colores['bastones']:
        poner_baston(cuerpo, M @ T(sx * dx, dy, dz) @ R('Y', giro), col)

    e = vacio(nombre, H0)
    ob = cuerpo.objeto(60, e, H0)
    ob.location = (0, 0, 0)
    ob.name = nombre + '-malla'
    coordenadas(cuerpo, ob, uv)
    return ob, e


def poner_baston(m, M, color, e=1.0, r=0.062):
    P = [Vector((0, 0, -0.3 + 0.95 * i / 14)) for i in range(15)]
    for i in range(1, 17):
        a = math.pi * 1.08 * i / 16
        P.append(Vector((0.2 - 0.2 * math.cos(a), 0, 0.65 + 0.2 * math.sin(a))))
    Q = []
    for a, b in zip(P, P[1:]):
        Q += [a, a.lerp(b, 0.5)]
    Q.append(P[-1])
    lados = 24
    R_ = [r] * len(Q)
    R_[-1], R_[-2] = r * 0.55, r * 0.9
    v, f, fase = tubo_raya(Q, R_, lados, 2, 0.17)
    m.fases = getattr(m, 'fases', []) + [(len(m.v), fase)]
    m.poner((v, f), DULCE, M @ S(e), tinte=C(color))


def tubo_raya(Q, R_, lados, rayas, paso):
    """Tubo con costura (para que la raya en espiral no se corte). Devuelve también la fase de la raya por vértice."""
    v, f = tubo(Q, R_, lados, tapas=False)
    n, m_ = len(Q), lados + 1
    vv, fase = [], []
    for i in range(n):
        for k in range(m_):
            vv.append(v[i * lados + k % lados])
            fase.append(k / lados * rayas + i * paso)
    ff = [[i * m_ + k, i * m_ + k + 1, (i + 1) * m_ + k + 1, (i + 1) * m_ + k] for i in range(n - 1) for k in range(lados)]
    ff.append([(n - 1) * m_ + k for k in range(lados)])
    ff.append([k for k in range(lados)][::-1])
    return vv, ff, fase


def coordenadas(m, ob, uv=()):
    c = [(0.0, 0.0, 0.25)] * len(ob.data.vertices)
    for i, q in enumerate(uv):
        c[i] = (q[0], q[1], 0.25)
    for o, fase in getattr(m, 'fases', []):
        for i, x in enumerate(fase):
            c[o + i] = (0.0, 0.0, x)
    poner_coordenadas(ob, c)


V_COL = dict(
    dibujo=dict(base='#fbeee0', motivo=CORAZON, otro='#d42a58', sep_=8, talon='#d42a58', punta='#d42a58', filas_motivo=(22,), f_talon=(29, 43), f_punta=48, raya='#f08aa6'),
    forro='#b54a68', puno='#ffdfe7', cinta='#d42a58', borde='#f3b649', letra='#c81f4c', hilo='#fff2e6', pompon='#f0708f',
    bastones=[(0.2, 0.14, 0.22, 0.12, '#d6223a')])
E_COL = dict(
    dibujo=dict(base='#3c9463', motivo=COPO, otro='#fff3e0', sep_=8, talon='#fff0dc', punta='#fff0dc', filas_motivo=(22,), f_talon=(29, 43), f_punta=48, raya='#a9dcb2'),
    forro='#1d4f35', puno='#fff6ea', cinta='#f0b84a', borde='#f3b649', letra='#fff3e4', hilo='#c8303f', pompon='#e9ba55',
    bastones=[(0.2, 0.14, 0.22, -0.12, '#2c9b58')])
obs = []
ob_v, e_v = hacer_media('media-v', XV, 1, 'V', V_COL, 3.0)
ob_e, e_e = hacer_media('media-e', XE, -1, 'E', E_COL, 8.0)

# ---------- Ganchos de bronce en el borde de la ventana ----------
g = Malla('ganchos')
for x, sx in ((XV, 1), (XE, -1)):
    o = Vector((x + sx * 0.46, 0, 0.62))
    g.poner(torno([(0, 0), (0.1, 0.0), (0.105, 0.012), (0.09, 0.028), (0.045, 0.034), (0.04, 0.05), (0, 0.05)], 32), ORO, T(o.x, 0.16, o.z + 0.16) @ R('X', math.pi / 2), tinte=C('#eebc5a'))
    P = catmull([o + Vector((0, 0.15, 0.16)), o + Vector((0, 0.04, 0.16)), o + Vector((0, -0.02, 0.08)), o + Vector((0, 0.0, -0.005)), o + Vector((0, -0.07, -0.025)), o + Vector((0, -0.125, 0.03)), o + Vector((0, -0.12, 0.09))], 7)
    g.poner(tubo(P, 0.02, 12), ORO, tinte=C('#eebc5a'))
    g.poner(esfera(0.03, seg=16, an=12), ORO, T(*(o + Vector((0, -0.12, 0.1)))), tinte=C('#eebc5a'))
ob_g = g.objeto(50)

# ---------- Lo que se asoma ----------
COSAS = []
XC = [-1.6, -0.8, 0.0, 0.8, 1.6]


def cosa(nombre, i):
    e = vacio('cosa-' + nombre, (XC[i], 0, 3.2))
    return Malla('cosa-' + nombre + '-malla'), T(XC[i], 0, 3.2), e


def cerrar(m, M, e):
    ob = m.objeto(50, e, M.translation)
    ob.location = (0, 0, 0)
    coordenadas(m, ob)
    COSAS.append(ob)


# Osito
m, M, e = cosa('osito', 0)
CAFE = C('#cf9a63')
CLARO = C('#f4dab4')


def bola(m, mat, M, r, sx=1, sy=1, sz=1, tinte=(1, 1, 1), am=0.02, seg=24, an=16):
    v, f = esfera(r, seg=seg, an=an)
    v = [Vector((p.x * sx, p.y * sy, p.z * sz)) * (1 + am * noise.noise(p * 14 / r * 0.3)) for p in v]
    m.poner((v, f), mat, M, tinte=tinte, var=0.5)


bola(m, PELUCHE, M @ T(0, 0.02, -0.05), 0.27, 1, 0.85, 0.9, CAFE)
bola(m, PELUCHE, M @ T(0, 0, 0.36), 0.285, 1.06, 0.95, 0.95, CAFE)
for s in (-1, 1):
    bola(m, PELUCHE, M @ T(s * 0.22, 0.02, 0.56), 0.105, 1, 0.6, 1, CAFE)
    bola(m, PELUCHE, M @ T(s * 0.215, -0.035, 0.555), 0.066, 1, 0.5, 1, CLARO)
    brazo = catmull([(s * 0.19, -0.08, 0.06), (s * 0.28, -0.22, 0.12), (s * 0.27, -0.38, 0.15)], 5)
    m.poner(tubo(brazo, 0.083, 14), PELUCHE, M, tinte=CAFE, var=0.5)
    bola(m, PELUCHE, M @ T(s * 0.265, -0.46, 0.145), 0.1, 0.9, 1.05, 0.8, CAFE)   # manitos sobre el puño
    m.poner(esfera(0.034, seg=20, an=14), OJO, M @ T(s * 0.115, -0.243, 0.405), tinte=C('#24140e'))
    m.poner(esfera(0.011, seg=10, an=8), GLASE, M @ T(s * 0.115 - 0.012, -0.273, 0.42), tinte=C('#ffffff'))
    bola(m, FIELTRO, M @ T(s * 0.19, -0.212, 0.31), 0.042, 1, 0.35, 0.8, C('#f08e9c'))
bola(m, PELUCHE, M @ T(0, -0.235, 0.31), 0.115, 1.1, 0.75, 0.85, CLARO)
m.poner(esfera(0.036, 1.25, 0.7, 0.85, 20, 14), OJO, M @ T(0, -0.325, 0.345), tinte=C('#2b1812'))
m.poner(tubo(catmull([(-0.05, -0.315, 0.275), (-0.025, -0.325, 0.262), (0, -0.327, 0.285), (0.025, -0.325, 0.262), (0.05, -0.315, 0.275)], 5), 0.0075, 6), OJO, M, tinte=C('#2b1812'))
P = [Vector((math.cos(TAU * i / 40) * 0.235, math.sin(TAU * i / 40) * 0.215, 0.135)) for i in range(41)]
m.poner(tubo(P, 0.055, 12, tapas=False), FIELTRO, M, tinte=C('#cf2740'), var=0.5)
mono(m, SATIN, M @ T(0, -0.235, 0.12), 0.55, C('#e03a52'), ancho=0.09, vuelo=0.26, colas=0.22, abre=0.2, grosor=0.02, pasos=4, cruz=3)
cerrar(m, M, e)

# Galleta de jengibre
m, M, e = cosa('galleta', 1)
medio = [(0, 0.72), (0.14, 0.67), (0.205, 0.53), (0.165, 0.4), (0.2, 0.35), (0.35, 0.37), (0.46, 0.31), (0.47, 0.21), (0.39, 0.145), (0.25, 0.16), (0.225, 0.0), (0.26, -0.2), (0.3, -0.34), (0.24, -0.42), (0.12, -0.4), (0.05, -0.26), (0, -0.22)]
lado = catmull([Vector((x, z, 0)) for x, z in medio], 4)
cont = [(p.x, p.y) for p in lado] + [(-p.x, p.y) for p in lado[::-1][1:-1]]
area = sum(cont[i][0] * cont[(i + 1) % len(cont)][1] - cont[(i + 1) % len(cont)][0] * cont[i][1] for i in range(len(cont)))
if area < 0:
    cont = cont[::-1]
G = 0.07
m.poner(poligonal([(-0.045, -G), (-0.018, -G * 0.92), (-0.004, -G * 0.6), (0, 0), (-0.004, G * 0.6), (-0.018, G * 0.92), (-0.045, G)], lambda d: agrandar(cont, d) if d else cont), GALLETA, M @ R('X', math.pi / 2), var=0.5)


def glas(pts, r=0.014, tinte='#fffaf2', pasos=6):
    m.poner(tubo(catmull([(x, -G - 0.004, z) for x, z in pts], pasos), r, 8), GLASE, M, tinte=C(tinte), var=0.5)


for s in (-1, 1):
    m.poner(esfera(0.028, 1, 0.6, 1.15, 16, 12), GLASE, M @ T(s * 0.075, -G - 0.004, 0.57), tinte=C('#3a1c10'))
    bola(m, GLASE, M @ T(s * 0.125, -G, 0.5), 0.034, 1, 0.3, 0.8, C('#f49aa8'))
    glas([(s * 0.4, 0.32), (s * 0.375, 0.28), (s * 0.41, 0.25), (s * 0.375, 0.21), (s * 0.4, 0.175)])
glas([(-0.065, 0.49), (-0.035, 0.465), (0, 0.457), (0.035, 0.465), (0.065, 0.49)])
for z in (0.24, 0.1, -0.04):
    m.poner(esfera(0.04, 1, 0.65, 1, 20, 14), GLASE, M @ T(0, -G - 0.004, z), tinte=C({0.24: '#d6223a', 0.1: '#2c9b58', -0.04: '#d6223a'}[z]))
mono(m, SATIN, M @ T(0, -G - 0.02, 0.375), 0.36, C('#d6223a'), ancho=0.1, vuelo=0.28, colas=0.2, abre=0.2, grosor=0.02, pasos=4, cruz=3)
cerrar(m, M, e)

# Regalito
m, M, e = cosa('regalo', 2)
MR = M @ R('Y', 0.1) @ R('Z', 0.35)
m.poner(caja(0.52, 0.5, 0.62, 0.02, 2), REGALO, MR @ T(0, 0, 0.1), tinte=C('#e0517f'), var=0.5)
for s in ((0.1, 0.516, 0.636), (0.536, 0.1, 0.636)):
    m.poner(caja(*s, 0.006, 1), SATIN, MR @ T(0, 0, 0.1), tinte=C('#f6c455'), var=0.5)
for az in (0, math.pi / 2):
    mono(m, SATIN, MR @ T(0, 0.0, 0.43) @ R('Z', az) @ T(0, 0.03, 0), 0.62, C('#f6c455'), ancho=0.1, vuelo=0.28, colas=0.02, abre=0.14, grosor=0.02, pasos=4, cruz=3)
cerrar(m, M, e)

# Paleta de caramelo
m, M, e = cosa('paleta', 3)
m.poner(cilindro(0.032, 0.75, 16, bisel=0.006), GLASE, M @ T(0, 0, -0.4), tinte=C('#fff8ee'))
vueltas, n_ = 3.1, 110
P = []
for i in range(n_ + 1):
    t = i / n_
    a = t * vueltas * TAU
    q = 0.02 + 0.315 * t
    P.append(Vector((math.cos(a) * q, 0, 0.58 + math.sin(a) * q)))
lados = 14
v, f, fase = tubo_raya(P, [0.055 if i < n_ - 4 else 0.055 * (1 - ((i - n_ + 4) / 4) ** 2 * 0.75) for i in range(n_ + 1)], lados, 1, 0.155)
m.fases = [(len(m.v), fase)]
m.poner((v, f), DULCE, M, tinte=C('#e2355f'))
m.poner(cilindro(0.3, 0.05, 48), DULCE, M @ T(0, 0.025, 0.58) @ R('X', math.pi / 2), var=0.0, tinte=C('#e2355f'))
mono(m, SATIN, M @ T(0, -0.04, 0.2), 0.5, C('#3fa36a'), ancho=0.1, vuelo=0.28, colas=0.22, abre=0.22, grosor=0.02, pasos=4, cruz=3)
cerrar(m, M, e)

# Sobre con sello de corazón
m, M, e = cosa('sobre', 4)
MS = M @ R('Y', -0.12)
m.poner(caja(0.74, 0.05, 0.62, 0.02, 2), PAPEL, MS @ T(0, 0, 0.12), tinte=C('#ffeedd'), var=0.5)
m.poner(placa([(-0.365, 0.425), (0, 0.06), (0.365, 0.425)], 0.016), PAPEL, MS @ T(0, -0.032, 0) @ R('X', math.pi / 2), tinte=C('#ffe2cf'), var=0.5)
for s in (-1, 1):
    m.poner(placa([(s * 0.365, -0.185), (s * 0.365, 0.4), (s * 0.02, 0.1)][::s], 0.01), PAPEL, MS @ T(0, -0.028, 0) @ R('X', math.pi / 2), tinte=C('#fff3e6'), var=0.5)
for x in range(-4, 5):  # borde de correo aéreo
    m.poner(caja(0.05, 0.053, 0.022, 0.004, 1), FIELTRO, MS @ T(x * 0.085, 0, 0.424), tinte=C('#d6223a' if x % 2 else '#4a7fb0'), var=0.5)
m.poner(placa(corazon(0.2, 44), 0.04), GLASE, MS @ T(0, -0.05, 0.09) @ R('X', math.pi / 2), tinte=C('#c81f3c'), var=0.5)
cerrar(m, M, e)
print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas('medias', 3, [(0.0, 0.05), (-0.5, 0.15)], centro=(0, 0, -0.9), radio=12.5)
    vistas('media-v', 3, [(-0.2, 0.1)], centro=(XV - 0.4, 0, -1.0), radio=6.2)
    vistas('media-e', 3, [(0.2, 0.15)], centro=(XE + 0.4, 0, -1.0), radio=6.2)
    vistas('medias-cosas', 3, [(0.0, 0.1)], centro=(0, 0, 3.45), radio=6.0)
else:
    tex = [ob_v, ob_e, ob_g, *COSAS]
    desplegar(tex, 0.0012)
    guardar_blend('medias')
    fin = hornear('medias', tex, 2048, luz=False, ao_dist=0.5, sombra=0.45)
    for o in tex:
        if 'tejido' in o.data.attributes:
            o.data.attributes.remove(o.data.attributes['tejido'])
    poner_final(tex, fin)
    exportar('medias')
    vistas('medias-final', 3, [(0.0, 0.05)], centro=(0, 0, -0.9), radio=16)
    vistas('medias-final-cosas', 3, [(0.0, 0.1)], centro=(0, 0, 3.45), radio=6.0)
