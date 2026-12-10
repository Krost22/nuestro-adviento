# Partes que comparten las dos materas de cactus (días 4 y 14): cerámica, piedritas, cactus y calcomanías.
import subprocess
from cuarto import *


# ---------- Cerámica ----------
def ceramica(color, salpicado='#ffffff'):
    """Cerámica esmaltada y brillante; abajo del todo (donde se apoya) queda el barro sin esmalte."""
    def fn(n):
        p = n.pos
        x, y, z = n.sep(p)
        f = n.ruido(p, 9, 3)
        c = n.mezcla(n.mapa(f, 0.35, 0.65), n.hsv(color, v=0.97), n.hsv(color, v=1.02))
        # puntitos del esmalte, apenas visibles
        pinta = n.mapa(n.voronoi(p, 260, 'F1'), 0.0, 0.05, 1, 0)
        c = n.mezcla(n.mate('MULTIPLY', pinta, 0.25), c, salpicado)
        barro = n.mapa(z, 0.006, 0.0025, 0, 1)
        c = n.mezcla(barro, c, '#d9cbb5')
        rug = n.mezcla(barro, n.mapa(f, 0.3, 0.7, 0.1, 0.16), 0.75)
        return dict(color=c, rug=rug, altura=f, fuerza=0.0004)
    return fn


def perfil_radio(perfil, z):
    """Radio de la matera (por fuera) a la altura z, según su perfil [(radio, z)…] de abajo hacia arriba."""
    for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
        if z0 <= z <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return perfil[-1][0]


# ---------- Piedritas ----------
def piedrita(e, angulosa=True):
    """Una piedrita irregular de tamaño ~e."""
    if angulosa:
        v, f = caja(1, 1, 1, 0.18, 1)
    else:
        v, f = esfera(0.55, 1, 1, 1, 7, 4)
    k = [rnd(0.75, 1.25) for _ in range(3)]
    M = R('Z', rnd(0, TAU)) @ R('X', rnd(-0.8, 0.8)) @ S(e * k[0], e * k[1] * rnd(0.6, 0.9), e * k[2] * rnd(0.45, 0.7)) @ R('Z', rnd(0, TAU))
    return [M @ p for p in v], f


def piedritas(m, mat, radio, z, colores, e=0.026, n=260, evitar=(), angulosa=True, monton=0.02):
    """Llena la boca de la matera: un disco de fondo y encima piedritas sueltas, sin meterse en `evitar`
    (lista de (x, y, radio)). El montón sube un poquito hacia el centro."""
    m.poner(cilindro(radio, 0.004, 48), mat, T(0, 0, z - 0.004), tinte=C(colores[0]), var=0.5)
    puestas = 0
    intentos = 0
    while puestas < n and intentos < n * 40:
        intentos += 1
        a, r = rnd(0, TAU), radio * math.sqrt(rnd(0, 1))
        x, y = math.cos(a) * r, math.sin(a) * r
        if any(math.hypot(x - ex, y - ey) < er for ex, ey, er in evitar):
            continue
        tam = e * rnd(0.7, 1.25)
        if r > radio - tam * 0.45:
            continue
        alto = z + monton * (1 - (r / radio) ** 2) + rnd(-0.004, 0.008)
        col = C(colores[int(rnd(0, len(colores) - 0.001))])
        m.poner(piedrita(tam, angulosa), mat, T(x, y, alto), tinte=col)
        puestas += 1


def m_piedra_suelta(rug=0.5, brillo=0.0):
    def fn(n):
        p = n.pos
        f = n.ruido(p, 140, 3)
        c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.93), n.hsv(n.tinte, v=1.04))
        c = n.mezcla(n.mapa(n.ao(0.02, 8), 0.9, 0.4, 0, 0.55), c, n.hsv(n.tinte, s=1.15, v=0.55))
        return dict(color=c, rug=rug, altura=f, fuerza=0.0006)
    return fn


# ---------- Cactus ----------
def m_cactus(n):
    """Verde del cactus: los brotes nuevos (arriba) más claritos; el tinte da el tono."""
    p = n.pos
    x, y, z = n.sep(p)
    f = n.ruido(p, 40, 4)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), n.hsv(n.tinte, v=0.88), n.hsv(n.tinte, s=0.9, v=1.06))
    c = n.mezcla(n.mapa(n.ao(0.025, 8), 0.92, 0.45, 0, 0.7), c, n.hsv(n.tinte, s=1.1, v=0.45))
    c = n.mezcla(n.mate('MULTIPLY', n.atributo('var'), 0.5), c, n.hsv(n.tinte, h=0.47, s=0.85, v=1.15))
    poro = n.mapa(n.voronoi(p, 380, 'F1'), 0.0, 0.08, 1, 0)
    return dict(color=c, rug=0.5, altura=n.mate('ADD', n.mate('MULTIPLY', f, 0.5), n.mate('MULTIPLY', poro, 0.3)), fuerza=0.0006, sss=0.08,
                sssradio=(0.4, 1.0, 0.3), sssescala=0.01)


def m_lana(n):
    """La lanita blanca de las areolas."""
    p = n.pos
    f = n.ruido(p, 900, 3)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#e6e0d2', '#fbf8f0')
    return dict(color=c, rug=0.95, altura=f, fuerza=0.0004)


def m_espina(n):
    p = n.pos
    f = n.ruido(p, 300, 2)
    c = n.mezcla(n.mapa(f, 0.3, 0.7), '#efe6cc', '#fbf6e8')
    return dict(color=n.mult(c, n.tinte), rug=0.45)


def espina(largo, grueso):
    """Espina: un cono de tres caras sobre el eje Z (la base en el origen)."""
    v = [Vector((math.cos(a) * grueso, math.sin(a) * grueso, 0)) for a in (0, TAU / 3, 2 * TAU / 3)] + [Vector((0, 0, largo))]
    return v, [[0, 1, 3], [1, 2, 3], [2, 0, 3], [2, 1, 0]]


def areola(m, lana, espinas, P, nrm, e=1.0, n_esp=9, largo=0.032, centrales=1, tinte=(1, 1, 1)):
    """Motita de lana con espinas que salen en abanico, en el punto P con normal nrm."""
    nrm = Vector(nrm).normalized()
    q = Vector((0, 0, 1)).rotation_difference(nrm).to_matrix().to_4x4()
    M = T(*P) @ q
    m.poner(esfera(0.0075 * e, 1, 1, 0.55, 6, 3), lana, M, var=rnd())
    giro = rnd(0, TAU)
    for i in range(n_esp):
        a = giro + TAU * i / n_esp
        incl = rnd(1.05, 1.35)  # casi pegadas a la piel, abiertas en estrella
        L = largo * e * rnd(0.7, 1.1)
        m.poner(espina(L, 0.0011 * e), espinas, M @ R('Z', a) @ R('Y', incl), tinte=tinte, var=rnd())
    for i in range(centrales):
        m.poner(espina(largo * e * rnd(0.8, 1.15), 0.0014 * e), espinas, M @ R('Z', rnd(0, TAU)) @ R('Y', rnd(0.15, 0.45)), tinte=tinte, var=rnd())


# ---------- Calcomanías ----------
def calcomania_png(nombre):
    """Dibuja (con python3 + Pillow) la calcomanía si no está y devuelve la imagen ya cargada."""
    ruta = os.path.join(MODELOS, 'blender', f'calcomania-{nombre}.png')
    if not os.path.exists(ruta):
        subprocess.run(['python3', os.path.join(AQUI, 'calcomanias.py')], check=True)
    im = bpy.data.images.load(ruta)
    im.alpha_mode = 'STRAIGHT'
    im.pack()
    return im


def material_calcomania(nombre, im, rug=0.16):
    """Pintura sobre el esmalte: el color y la transparencia salen de la imagen."""
    mt = bpy.data.materials.new(nombre)
    mt.use_nodes = True
    t = mt.node_tree
    t.nodes.clear()
    b = t.nodes.new('ShaderNodeBsdfPrincipled')
    o = t.nodes.new('ShaderNodeOutputMaterial')
    tx = t.nodes.new('ShaderNodeTexImage')
    tx.image = im
    tx.interpolation = 'Cubic'
    t.links.new(tx.outputs['Color'], b.inputs['Base Color'])
    t.links.new(tx.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = rug
    t.links.new(b.outputs[0], o.inputs[0])
    mt.surface_render_method = 'BLENDED'
    mt.use_backface_culling = True
    return mt


def objeto_uv(nombre, puntos, caras, uvs, material):
    """Objeto suelto con sus coordenadas de textura (una por vértice)."""
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(p) for p in puntos], [], caras)
    me.materials.append(material)
    capa = me.uv_layers.new(name='UVMap')
    for pol in me.polygons:
        pol.use_smooth = True
        for li in pol.loop_indices:
            u, v = uvs[me.loops[li].vertex_index]
            capa.data[li].uv = (u, v)
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def calcomania_cilindro(nombre, material, perfil, A, z0, z1, aire=0.0012, nu=64, nv=16):
    """Calcomanía que da la vuelta por el frente de la matera: de -A a A radianes (0 = el frente, -Y) y de z0 a z1."""
    P, uv, f = [], [], []
    for j in range(nv + 1):
        z = z0 + (z1 - z0) * j / nv
        r = perfil_radio(perfil, z) + aire
        for i in range(nu + 1):
            a = -A + 2 * A * i / nu
            P.append(Vector((math.sin(a) * r, -math.cos(a) * r, z)))
            uv.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu):
            k = j * (nu + 1) + i
            f.append([k, k + 1, k + nu + 2, k + nu + 1])
    return objeto_uv(nombre, P, f, uv, material)


def calcomania_frente(nombre, material, perfil, x0, x1, z0, z1, aire=0.0012, nu=40, nv=30):
    """Calcomanía vista de frente (proyectada desde -Y) sobre una matera redonda."""
    P, uv, f = [], [], []
    for j in range(nv + 1):
        z = z0 + (z1 - z0) * j / nv
        r = perfil_radio(perfil, z)
        # hacia dónde se inclina la pared a esta altura (para separar la calcomanía a lo largo de la normal)
        dr = (perfil_radio(perfil, z + 0.002) - perfil_radio(perfil, z - 0.002)) / 0.004
        for i in range(nu + 1):
            x = x0 + (x1 - x0) * i / nu
            y = -math.sqrt(max(r * r - x * x, 1e-8))
            nrm = Vector((x, y, -dr * r)).normalized()
            P.append(Vector((x, y, z)) + nrm * aire)
            uv.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu):
            k = j * (nu + 1) + i
            f.append([k, k + 1, k + nu + 2, k + nu + 1])
    return objeto_uv(nombre, P, f, uv, material)


def gltf(p):
    """Un punto de Blender en coordenadas del archivo glTF (x, z, -y)."""
    return [round(p[0], 3), round(p[2], 3), round(-p[1], 3)]
