# La novia: vestido de satín con bordado, velo de tul y ramo de flores blancas y amarillas.
# Lleva en la mano libre el mismo anillo del novio (anillo_boda, en personajes.py).
# Nodos: cuerpo · cabeza (vacío en el cuello) → cabeza-malla, velo-corto, velo-largo
#        brazo-der (vacío en el hombro, el del ramo) → brazo-der-malla, ramo · brazo-izq → brazo-izq-malla
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from personajes import *

empezar(14)
BLANCO = C('#eaf1f2')
CUELLO = Vector((0, 0, 0.715))
MH = T(*CUELLO) @ R('Y', math.radians(-2.5)) @ T(*(-CUELLO))  # la cabecita va un poquito inclinada hacia él
FLORES = material_vertices('flores', 0.5)

# ---------- Cabeza ----------
FILAS = [(0.703, 0.004, 0.004), (0.708, 0.08, 0.075), (0.722, 0.134, 0.126), (0.75, 0.186, 0.17), (0.79, 0.227, 0.2), (0.835, 0.239, 0.21), (0.885, 0.234, 0.21), (0.94, 0.222, 0.206),
         (1.0, 0.212, 0.2), (1.06, 0.2, 0.192), (1.11, 0.176, 0.172), (1.15, 0.138, 0.137), (1.178, 0.085, 0.085), (1.19, 0.004, 0.004)]
CRANEO = apilada(FILAS, 84, 2.12, 72)
cara = Cara(CRANEO)
RUBOR = [MH @ cara.en(s * 0.158, 0.846)[0] for s in (-1, 1)]
OJOS = [(-0.117, 0.946), (0.115, 0.95)]
IRIS = [MH @ cara.en(x + 0.0125, z + 0.009)[0] for x, z in OJOS]

PIEL = material('piel', piel('#ffcfa8', '#f0997c', [(q, 0.043, 0.027, '#f3868a', 0.72, 0.3) for q in RUBOR]), 0.0)
LISO = material('liso', liso(0.3), 0.0)
OJO = material('ojo', liso(0.12, var=0.0), 0.0)
IRISM = material('iris', iris(IRIS, '#7b5a45', '#33221a', 0.046), 0.0)
PELO = material('pelo', pelo('#33201d', '#51322b', '#a06a58', 1.165, 0.05), 0.0)
SATIN = material('satin', satin(), 0.002)
BORDADO = material('bordado', liso(0.5, var=0.03, hueco=0.0), 0.0)
PERLA = material('perla', liso(0.14, var=0.04, hueco=0.12), 0.0)
ORO = material('oro', liso(0.2, 1.0, 0.1), 0.001)
GEMA = material('gema', liso(0.04, var=0.05), 0.0)
TALLO = material('tallo', liso(0.55, var=0.5, grano=40), 0.001)

cab = Malla('cabeza-malla')
cab.poner(CRANEO, PIEL)
TRAZO = C('#4b2e20')
for i, (x, z) in enumerate(OJOS):
    s = -1 if i == 0 else 1
    rx, rz = 0.047, 0.0585
    domo = lambda a, b: 0.0016 + 0.0035 * max(0.0, 1 - ((a - x) / rx) ** 2 - ((b - z) / rz) ** 2)
    cab.poner(cara.calca(ovalo(x, z, rx, rz, 48, 2.35), borde=0.004, fn=domo), OJO, tinte=C('#fffdf8'))
    cab.poner(cara.calca(ovalo(x + 0.0122, z + 0.0085, 0.0335, 0.0455, 44, 2.1), borde=0.0015, fn=lambda a, b: domo(a, b) + 0.0014), IRISM)
    # párpado: línea gruesa arriba que baja por los lados
    ar = []
    for k in range(17):
        a = math.radians(206 - (232 * k / 16)) if s < 0 else math.radians(-26 + (232 * k / 16))
        ar.append((x + math.cos(a) * rx * 1.02, z + math.sin(a) * rz * 1.02))
    cab.poner(cara.linea(ar, 0.0046, 0.0022, 4, 8, 0.3), LISO, tinte=TRAZO)
    for (a0, l, b0) in ((146, 0.021, 14), (162, 0.016, 4)):  # pestañas
        a = math.radians(a0 if s < 0 else 180 - a0)
        p0 = (x + math.cos(a) * rx, z + math.sin(a) * rz)
        b = math.radians(b0)
        p1 = (p0[0] + s * l * 0.6, p0[1] + l * math.sin(b) * 0.5)
        p2 = (p0[0] + s * l, p0[1] + l * (0.25 + math.sin(b)))
        cab.poner(cara.linea([p0, p1, p2], 0.0034, 0.0025, 5, 7, 0.3), LISO, tinte=TRAZO)
boca = [(-0.061, 0.85), (-0.048, 0.8405), (-0.028, 0.8405), (0.0, 0.8475), (0.026, 0.8405), (0.045, 0.8415), (0.059, 0.853)]
cab.poner(cara.linea(boca, 0.0036, 0.0006, 6, 8, 0.5), LISO, tinte=C('#59301f'))
p, n_ = cara.en(0, 0.908)
cab.poner(esfera(1, 0.028, 0.017, 0.0158, 26, 16), LISO, T(*(p + n_ * 0.004)), tinte=C('#f0714f'))


# ---------- Pelo: carré ondulado con raya en la mitad ----------
def afuera(p):
    return (p - Vector((0, 0.015, max(0.86, min(1.02, p.z))))).normalized()


cab.poner(esfera(1, 0.232, 0.212, 0.236, 48, 30), PELO, T(0, 0.032, 0.988), var=0.3)
cab.poner(esfera(1, 0.235, 0.125, 0.16, 40, 24), PELO, T(0, 0.1, 0.865), var=0.2)
MECHAS = [
    # del frente hacia atrás: puntos (x hacia un lado, y, z), anchos y gruesos
    ([(-0.004, -0.128, 1.176), (0.07, -0.132, 1.184), (0.135, -0.126, 1.16), (0.19, -0.116, 1.098), (0.234, -0.108, 1.02), (0.266, -0.092, 0.955), (0.27, -0.08, 0.902), (0.285, -0.07, 0.848), (0.294, -0.064, 0.79), (0.276, -0.06, 0.735), (0.232, -0.056, 0.706)],
     [0.05, 0.06, 0.062, 0.06, 0.057, 0.056, 0.055, 0.057, 0.055, 0.042, 0.012], [0.034, 0.05, 0.052, 0.053, 0.053, 0.053, 0.05, 0.052, 0.052, 0.04, 0.012]),
    ([(-0.004, -0.06, 1.201), (0.12, -0.045, 1.193), (0.2, -0.022, 1.13), (0.25, 0.0, 1.04), (0.279, 0.012, 0.955), (0.277, 0.016, 0.9), (0.289, 0.02, 0.845), (0.296, 0.02, 0.78), (0.28, 0.02, 0.728), (0.238, 0.02, 0.703)],
     [0.05, 0.06, 0.066, 0.066, 0.066, 0.065, 0.066, 0.064, 0.048, 0.012], [0.034, 0.046, 0.048, 0.047, 0.046, 0.045, 0.046, 0.046, 0.036, 0.01]),
    ([(-0.004, 0.02, 1.205), (0.11, 0.06, 1.19), (0.182, 0.09, 1.12), (0.226, 0.105, 1.03), (0.249, 0.112, 0.945), (0.246, 0.116, 0.89), (0.258, 0.12, 0.835), (0.266, 0.12, 0.77), (0.246, 0.112, 0.72), (0.205, 0.1, 0.697)],
     [0.05, 0.062, 0.068, 0.068, 0.068, 0.067, 0.068, 0.066, 0.048, 0.012], [0.032, 0.044, 0.046, 0.045, 0.045, 0.044, 0.046, 0.045, 0.034, 0.01]),
    ([(-0.004, 0.09, 1.196), (0.08, 0.14, 1.15), (0.125, 0.18, 1.07), (0.152, 0.2, 0.98), (0.164, 0.206, 0.9), (0.16, 0.211, 0.85), (0.169, 0.214, 0.79), (0.166, 0.206, 0.73), (0.142, 0.19, 0.697)],
     [0.045, 0.06, 0.068, 0.07, 0.068, 0.067, 0.068, 0.05, 0.012], [0.03, 0.042, 0.045, 0.044, 0.044, 0.043, 0.045, 0.036, 0.01]),
    ([(0.003, 0.14, 1.172), (0.032, 0.2, 1.1), (0.052, 0.234, 1.0), (0.062, 0.245, 0.9), (0.05, 0.25, 0.845), (0.066, 0.252, 0.785), (0.06, 0.236, 0.725), (0.046, 0.214, 0.695)],
     [0.04, 0.056, 0.064, 0.066, 0.062, 0.066, 0.048, 0.012], [0.028, 0.04, 0.043, 0.043, 0.039, 0.044, 0.035, 0.01]),
]
for s in (-1, 1):
    for k, (pts, an, gr) in enumerate(MECHAS):
        q = [Vector((s * (x + (0.004 * math.sin(k * 3 + i * 1.7) if i > 3 else 0)), y, z + (0.006 * s * math.sin(i + k) if 3 < i < len(pts) - 1 else 0))) for i, (x, y, z) in enumerate(pts)]
        cab.poner(mechon(q, an, gr, afuera, 24, 7, 8, 0.05, k * 1.3 + s), PELO, var=0.25 + 0.5 * ((k * 0.37 + (0.3 if s > 0 else 0)) % 1))
# mechoncitos finos que dibujan la onda sobre el frente
for s in (-1, 1):
    fino = [(0.03, -0.17, 1.15), (0.1, -0.168, 1.142), (0.16, -0.158, 1.09), (0.205, -0.15, 1.02), (0.236, -0.142, 0.95), (0.234, -0.136, 0.9), (0.25, -0.142, 0.852), (0.258, -0.138, 0.8), (0.246, -0.124, 0.752)]
    cab.poner(mechon([Vector((s * x, y + 0.012, z)) for x, y, z in fino], [0.006, 0.013, 0.016, 0.017, 0.017, 0.016, 0.017, 0.015, 0.004], [0.005, 0.012, 0.014, 0.014, 0.014, 0.013, 0.014, 0.012, 0.003], afuera, 12, 7, 4, 0.04), PELO, var=0.85)

# ---------- Velo de tul ----------
velo_tex = None


def textura_velo(lado=1024):
    """Tul translúcido con un borde de encaje (la transparencia va en el alfa)."""
    U, V = np.meshgrid((np.arange(lado) + 0.5) / lado, (np.arange(lado) + 0.5) / lado)
    x, y = U * 1.5, V * 0.8                              # medidas reales aproximadas
    a = np.full((lado, lado), 0.4, dtype=np.float64)
    a += 0.05 * np.sin(U * 40) * np.sin(U * 23 + 1)       # pliegues suaves
    a += 0.18 * np.clip(1 - y / 0.25, 0, 1) ** 2          # más tupido hacia el borde

    def sumar(mascara, fuerza):
        np.maximum(a, np.where(mascara > 0, fuerza * np.clip(mascara, 0, 1) + a * (1 - np.clip(mascara, 0, 1)), a), out=a)
    borde = lambda d, g: np.clip((g - np.abs(d)) / 0.0012 + 0.5, 0, 1)
    paso = 1.5 / 26
    lx = (x / paso) % 1 - 0.5
    sumar(borde(y - 0.004, 0.004), 0.95)
    sumar(borde(y - (0.016 + 0.03 * np.abs(np.cos(lx * np.pi))), 0.0022), 0.85)
    sumar(borde(y - (0.026 + 0.03 * np.abs(np.cos(lx * np.pi))), 0.0011), 0.7)
    for (cx, cy, r) in ((0.0, 0.075, 0.0085), (0.5, 0.052, 0.0065)):
        dx = ((lx - cx + 0.5) % 1 - 0.5) * paso
        dy = y - cy
        ang = np.arctan2(dy, dx)
        rad = np.hypot(dx, dy)
        sumar(np.clip((r * (0.62 + 0.38 * np.abs(np.cos(ang * 2.5))) - rad) / 0.001 + 0.5, 0, 1), 0.82)
        sumar(np.clip((r * 0.22 - rad) / 0.001 + 0.5, 0, 1), 0.4)
    for (cx, cy, r) in ((0.25, 0.088, 0.0028), (-0.25, 0.088, 0.0028), (0.18, 0.1, 0.002), (-0.18, 0.1, 0.002), (0.0, 0.104, 0.003), (0.5, 0.03, 0.003)):
        dx = ((lx - cx + 0.5) % 1 - 0.5) * paso
        sumar(np.clip((r - np.hypot(dx, y - cy)) / 0.001 + 0.5, 0, 1), 0.75)
    for s_ in (-1, 1):  # ramitas
        dx = lx * paso * s_
        sumar(borde(y - (0.078 + 0.5 * dx + 14 * dx * dx), 0.001) * ((dx > 0.006) & (dx < 0.02)), 0.7)
    im = bpy.data.images.new('velo-tul', lado, lado, alpha=True)
    im.alpha_mode = 'STRAIGHT'
    px = np.empty((lado, lado, 4), dtype=np.float32)
    px[..., 0], px[..., 1], px[..., 2] = 0.955, 0.982, 0.99
    px[..., 3] = np.clip(a, 0, 0.97)
    im.pixels.foreach_set(px.ravel())
    im.update()
    im.pack()
    return im


def material_velo():
    mt = bpy.data.materials.new('velo')
    mt.use_nodes = True
    t = mt.node_tree
    t.nodes.clear()
    b = t.nodes.new('ShaderNodeBsdfPrincipled')
    o = t.nodes.new('ShaderNodeOutputMaterial')
    im = t.nodes.new('ShaderNodeTexImage')
    im.image = textura_velo()
    t.links.new(im.outputs['Color'], b.inputs['Base Color'])
    t.links.new(im.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Roughness'].default_value = 0.55
    t.links.new(b.outputs[0], o.inputs[0])
    mt.surface_render_method = 'BLENDED'
    mt.use_backface_culling = False
    return mt


VELO = material_velo()


def velo(nombre, radios, abre, dobleces, fondo, fase, cy=0.035):
    """Tela que cae desde la coronilla. radios = [(z, radio)…] de arriba hacia abajo; abre = grados a cada lado de la espalda."""
    NU, NV = 96, 46
    zs = [p[0] for p in radios]
    tb = sorted(radios)
    largo = [0.0]
    muestras = []
    for j in range(NV + 1):
        t = j / NV
        z = zs[0] + (zs[-1] - zs[0]) * t
        muestras.append((z, max(0.002, tabla(tb, z))))
    for j in range(NV):
        largo.append(largo[-1] + math.hypot(muestras[j + 1][0] - muestras[j][0], muestras[j + 1][1] - muestras[j][1]))
    v, uv = [], []
    for j, (z, r) in enumerate(muestras):
        t = largo[j] / largo[-1]
        for i in range(NU + 1):
            u = i / NU
            a = math.radians(-abre + 2 * abre * u)
            onda = (math.sin(dobleces * a * 3 + fase) + 0.45 * math.sin(dobleces * a * 5.3 + fase * 2)) * 0.017 * t ** 1.6
            rr = r + onda
            dz = (0.012 * math.sin(dobleces * a * 3 + fase + 1.2) + 0.03 * (abs(a) / math.radians(abre)) ** 3 * 0.6) * t ** 3
            v.append(Vector((math.sin(a) * rr, cy + math.cos(a) * rr * fondo, z + dz)))
            uv.append((u, 1 - t))
    f = []
    for j in range(NV):
        for i in range(NU):
            q = j * (NU + 1) + i
            f.append([q, q + 1, q + NU + 2, q + NU + 1])
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(MH @ p - CUELLO) for p in v], [], f)
    capa = me.uv_layers.new(name='UVMap')
    for pl in me.polygons:
        pl.use_smooth = True
        for li in pl.loop_indices:
            capa.data[li].uv = uv[me.loops[li].vertex_index]
    me.materials.append(VELO)
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob, v, NU, NV


corto, vc, NU, NV = velo('velo-corto', [(1.264, 0.004), (1.26, 0.06), (1.25, 0.11), (1.226, 0.172), (1.18, 0.236), (1.1, 0.297), (1.0, 0.347), (0.9, 0.382), (0.815, 0.408)], 104, 2.2, 0.86, 0.4)
largo_, vl, _, _ = velo('velo-largo', [(1.235, 0.1), (1.2, 0.18), (1.12, 0.266), (1.0, 0.332), (0.9, 0.357), (0.8, 0.366), (0.72, 0.352), (0.645, 0.335)], 88, 2.6, 0.84, 2.0)
# cordón blanco en la orilla (para que el velo se lea, como en el dibujo)
for vs in (vc, vl):
    orilla = [vs[j * (NU + 1)] for j in range(2, NV + 1)] + [vs[NV * (NU + 1) + i] for i in range(1, NU)] + [vs[j * (NU + 1) + NU] for j in range(NV, 1, -1)]
    cab.poner(tubo(orilla, 0.0022, 5), BORDADO, tinte=C('#eef6f7'))
# peineta de perlas donde se prende el velo
for i in range(19):
    a = math.radians(-62 + 124 * i / 18)
    q = Vector((math.sin(a) * 0.192, -0.004, 1.06 + math.cos(a) * 0.187))
    cab.poner(esfera(0.0098 if i % 2 == 0 else 0.0072, seg=12, an=8), PERLA, T(*q), tinte=C('#fffaf0'))

cab.v = [MH @ p for p in cab.v]
e_cab = vacio('cabeza', CUELLO)
ob_cab = cab.objeto(60, e_cab, CUELLO)
ob_cab.location = (0, 0, 0)
for o in (corto, largo_):
    o.parent = e_cab

# ---------- Cuerpo ----------
cu = Malla('cuerpo')
cu.poner(apilada([(0.5, 0.1, 0.08), (0.6, 0.1, 0.082), (0.64, 0.1, 0.079), (0.668, 0.099, 0.068), (0.686, 0.083, 0.057), (0.7, 0.057, 0.047), (0.715, 0.042, 0.039), (0.745, 0.037, 0.036), (0.79, 0.037, 0.036)], 56, 2.1, 48), PIEL)

# Falda
FONDO = 0.9
PERFIL = [(0.0, 0.281), (0.063, 0.277), (0.19, 0.252), (0.284, 0.228), (0.387, 0.192), (0.442, 0.152), (0.462, 0.124), (0.478, 0.113)]
LOBULOS = 11


def falda(a, z, extra=0.0):
    r = tabla(PERFIL, z)
    k = suave((0.43 - z) / 0.38)
    f_ = abs(math.cos((a + math.pi / 2) * LOBULOS / 2)) ** 0.75 - 0.62
    r += 0.036 * k * f_ + extra
    zz = z + 0.016 * (1 - abs(math.cos((a + math.pi / 2) * LOBULOS / 2)) ** 0.8) * suave((0.12 - z) / 0.12)
    return Vector((math.cos(a) * r, math.sin(a) * r * FONDO, zz))


def en_falda(a, z, off=0.0):
    p = falda(a, z)
    da = falda(a + 0.004, z) - falda(a - 0.004, z)
    dz = falda(a, z + 0.002) - falda(a, max(0, z - 0.002))
    nn = da.cross(dz).normalized()
    return p + nn * off, nn, da.normalized(), dz.normalized()


SEG = 264
zs = [0.478 * (1 - (j / 60) ** 0.9) for j in range(61)]
v, f = [], []
for z in zs:
    for i in range(SEG):
        v.append(falda(TAU * i / SEG, z))
for z, e in ((0.0, -0.006), (0.02, -0.011), (0.1, -0.02), (0.2, -0.06)):  # por dentro
    for i in range(SEG):
        v.append(falda(TAU * i / SEG, z, e))
filas = len(zs) + 4
for j in range(filas - 1):
    for i in range(SEG):
        f.append([j * SEG + i, (j + 1) * SEG + i, (j + 1) * SEG + (i + 1) % SEG, j * SEG + (i + 1) % SEG])
cu.poner((v, f), SATIN, tinte=BLANCO)
for z, r in ((0.036, 0.0024), (0.0035, 0.0032)):  # ribete del ruedo
    cu.poner(tubo([en_falda(TAU * i / 220, z, 0.0008)[0] for i in range(221)], r, 6, False), SATIN, tinte=C('#e9f1f2'))
# Bordado del ruedo: arcos, ramitas y florecitas
NB = 30
for k in range(NB):
    a0 = TAU * k / NB
    arc = []
    for i in range(9):
        t = i / 8
        arc.append(en_falda(a0 + TAU / NB * t, 0.05 + 0.02 * math.sin(math.pi * t), 0.0012)[0])
    cu.poner(tubo(arc, 0.0017, 5), BORDADO, tinte=C('#ffffff'))
    arc2 = [en_falda(a0 + TAU / NB * t / 8, 0.061 + 0.02 * math.sin(math.pi * t / 8), 0.001)[0] for t in range(1, 8)]
    cu.poner(tubo(arc2, 0.0009, 4), BORDADO, tinte=C('#ffffff'))

    def pepita(a, z, rx, rz, giro=0.0, off=0.0012):
        p_, nn, u, w = en_falda(a, z, off)
        M = Matrix((u, w, nn)).transposed().to_4x4()
        M.translation = p_
        cu.poner(esfera(1, rx, rz, 0.0016, 8, 4), BORDADO, M @ R('Z', giro), tinte=C('#ffffff'))
    am = a0 + TAU / NB / 2
    for q in range(5):  # florecita
        b = TAU * q / 5 + math.pi / 2
        p_, nn, u, w = en_falda(a0, 0.083)
        pepita(a0 + math.cos(b) * 0.0062 / 0.27, 0.083 + math.sin(b) * 0.0062, 0.005, 0.0032, b)
    pepita(a0, 0.083, 0.0024, 0.0024, 0, 0.0022)
    for s in (-1, 1):  # ramita con hojitas
        pepita(a0 + s * 0.0125 / 0.27, 0.0985, 0.0068, 0.0026, math.pi / 2 - s * 0.6)
        pepita(a0 + s * 0.0165 / 0.27, 0.086, 0.0055, 0.0022, -s * 0.3 + (0 if s > 0 else math.pi))
        pepita(a0 + s * 0.007 / 0.27, 0.109, 0.005, 0.0021, math.pi / 2 - s * 0.35)
    pepita(a0, 0.1165, 0.0018, 0.0018)
    if k % 2 == 0:
        pepita(am, 0.094, 0.002, 0.002)
        pepita(am, 0.104, 0.0014, 0.0014)
    pepita(am, 0.084, 0.0026, 0.0026)

# Corpiño
RW = [(0.46, 0.114), (0.5, 0.108), (0.55, 0.1045), (0.6, 0.108), (0.64, 0.111), (0.67, 0.109)]
RD = [(0.46, 0.1), (0.5, 0.092), (0.55, 0.087), (0.6, 0.09), (0.64, 0.09), (0.67, 0.084)]


def corpino(a, z, e=0.0):
    c_, s_ = math.cos(a), math.sin(a)
    x, y = c_ * (tabla(RW, z) + e), s_ * (tabla(RD, z) + e)
    if s_ < 0:
        y -= 0.013 * math.exp(-((abs(x) - 0.046) / 0.032) ** 2 - ((z - 0.612) / 0.034) ** 2)
    return Vector((x, y, z))


def tope(a):
    x = math.cos(a) * 0.11
    if math.sin(a) < 0:
        return 0.63 + 0.024 * math.exp(-((abs(x) - 0.052) / 0.032) ** 2) + 0.004 * suave((abs(x) - 0.08) / 0.03)
    return 0.634 - 0.03 * math.sin(a) ** 2


SC_ = 128
v, f = [], []
NC = 34
for j in range(NC + 1):
    for i in range(SC_):
        a = TAU * i / SC_
        v.append(corpino(a, 0.466 + (tope(a) - 0.466) * j / NC))
for j, e in ((0, -0.005), (1, -0.008)):
    for i in range(SC_):
        a = TAU * i / SC_
        v.append(corpino(a, tope(a) - 0.002 - 0.02 * j, e))
for j in range(NC + 2):
    for i in range(SC_):
        f.append([j * SC_ + i, j * SC_ + (i + 1) % SC_, (j + 1) * SC_ + (i + 1) % SC_, (j + 1) * SC_ + i])
cu.poner((v, f), SATIN, tinte=BLANCO)
cu.poner(tubo([corpino(TAU * i / 128, tope(TAU * i / 128), 0.0006) for i in range(129)], 0.0028, 7, False), SATIN, tinte=C('#ffffff'))
cinta = []
for i in range(129):  # cinta de la cintura
    a = TAU * i / 128
    cinta.append(corpino(a, 0.474, 0.0035))
for dz, r in ((0.0, 0.0042), (0.007, 0.0034), (-0.007, 0.0034)):
    cu.poner(tubo([p_ + Vector((0, 0, dz)) for p_ in cinta], r, 7, False), SATIN, tinte=C('#f1f7f7'))
# perlitas bordadas en el escote
for i in range(120):
    a = -math.pi / 2 + rnd(-1.25, 1.25)
    t = abs(random.gauss(0, 1)) * 0.016 + 0.005
    if t > 0.045:
        continue
    q = corpino(a, tope(a) - t, 0.0006)
    r = rnd(0.0012, 0.0026) * (1.15 - t * 12)
    cu.poner(esfera(max(0.0009, r), seg=6, an=4), PERLA, T(*q), tinte=C('#ffffff'))
for i in range(66):
    a = TAU * i / 66
    cu.poner(esfera(0.0026, seg=7, an=5), PERLA, T(*corpino(a, tope(a) - 0.005, 0.001)), tinte=C('#fffdf6'))
# botoncitos por la espalda
for i in range(10):
    cu.poner(esfera(0.0038, seg=10, an=8), PERLA, T(*corpino(math.pi / 2, 0.488 + i * 0.0115, 0.001)), tinte=C('#ffffff'))
# gargantilla de perlas
for i in range(34):
    a = TAU * i / 34
    cu.poner(esfera(0.0058, seg=10, an=7), PERLA, T(math.cos(a) * 0.066, math.sin(a) * 0.054, 0.695 + 0.004 * math.sin(a)), tinte=C('#fffaf2'))
cu.poner(esfera(0.009, 0.85, 0.85, 1.15, 14, 10), PERLA, T(0, -0.0605, 0.677), tinte=C('#fffaf2'))
ob_cu = cu.objeto(50)

# ---------- Brazos ----------
HD, HI = Vector((-0.086, 0, 0.66)), Vector((0.086, 0, 0.66))
bi = Malla('brazo-izq-malla')
br, MANO_IZQ = extremidad([(0.045, 0, 0.664), (0.094, -0.001, 0.651), (0.142, -0.008, 0.603), (0.182, -0.015, 0.545), (0.216, -0.022, 0.494), (0.244, -0.028, 0.452)], [0.012, 0.0335, 0.034, 0.03, 0.026, 0.0225], 0.0515, 32, 7)
bi.poner(br, PIEL)
anillo_boda(bi, ORO, GEMA, MANO_IZQ, 0.0515, (0.6, -0.25, -0.76), (0.35, -0.75, 0.45))
e_bi = vacio('brazo-izq', HI)
ob_bi = bi.objeto(60, e_bi, HI)
ob_bi.location = (0, 0, 0)

bd = Malla('brazo-der-malla')
br, MANO = extremidad([(-0.045, 0, 0.664), (-0.094, -0.001, 0.65), (-0.15, -0.012, 0.6), (-0.192, -0.045, 0.553), (-0.19, -0.1, 0.534), (-0.166, -0.15, 0.541), (-0.15, -0.17, 0.546)], [0.012, 0.0335, 0.034, 0.031, 0.029, 0.026, 0.024], 0.052, 32, 7)
bd.poner(br, PIEL)
# la mano se cierra sobre los tallos: un lado adelante y el otro atrás, como en el dibujo
bd.poner(esfera(1, 0.036, 0.034, 0.045, 24, 16), PIEL, T(MANO.x + 0.02, MANO.y - 0.032, MANO.z) @ R('Z', -0.3))
RAMO = Vector((MANO.x - 0.028, MANO.y - 0.018, 0.69))
PIE = Vector((MANO.x + 0.016, MANO.y - 0.014, 0.466))
for k in range(9):
    a = TAU * k / 9
    o = Vector((math.cos(a) * 0.011, math.sin(a) * 0.011, 0)) if k < 8 else Vector()
    pts = [PIE + o * 1.15 + Vector((0, 0, rnd(-0.006, 0.004))), PIE.lerp(RAMO, 0.4) + o * 0.8, PIE.lerp(RAMO, 0.75) + o * 1.6, RAMO + o * 3]
    bd.poner(tubo(catmull(pts, 5), 0.0062, 8), TALLO, tinte=mezclar(C('#2f7a3a'), C('#4c9a4a'), rnd()))
for z_ in (0.498, 0.507):  # cinta que amarra los tallos
    c_ = PIE.lerp(RAMO, (z_ - PIE.z) / (RAMO.z - PIE.z))
    bd.poner(mover(anillo(0.0155, 0.0052, 24, 8), T(*c_)), SATIN, tinte=C('#ffffff'))
e_bd = vacio('brazo-der', HD)
ob_bd = bd.objeto(60, e_bd, HD)
ob_bd.location = (0, 0, 0)

ramo = Malla('ramo', hoja=True)
AM, AMB, AMC = C('#ffd968'), C('#f7c443'), C('#e39a1f')
BL, BLB, BLC = C('#fffdf7'), C('#f3f3ee'), C('#f6cf4a')
F_ = [(-0.022, 0.045, 1), (0.054, 0.056, 0), (-0.08, 0.026, 0), (0.056, -0.006, 1), (-0.024, -0.034, 0), (-0.082, -0.044, 1), (0.01, 0.092, 1), (0.02, 0.022, 0)]
esferaR = 0.098
for (dx, dz, am) in F_:
    h = math.sqrt(max(0.0004, esferaR ** 2 - dx * dx - dz * dz))
    d = Vector((dx, -h, dz + 0.02)).normalized()
    flor(ramo, FLORES, RAMO + Vector((dx, -h * 0.82, dz)), d, 0.047 if (dx, dz) != (0.02, 0.022) else 0.036, AM if am else BL, AMC if am else BLC, AMB if am else BLB)
for k in range(13):  # las de los lados y atrás
    a = k * 2.39996
    el = -0.25 + 1.25 * (k / 12)
    d = Vector((math.cos(a) * math.cos(el), abs(math.sin(a)) * math.cos(el) * 0.9, math.sin(el)))
    am = k % 2
    flor(ramo, FLORES, RAMO + Vector((d.x * 0.085, d.y * 0.075, d.z * 0.085)), d, 0.041, AM if am else BL, AMC if am else BLC, AMB if am else BLB)
for k in range(20):
    a = TAU * k / 20 + rnd(-0.1, 0.1)
    d = Vector((math.cos(a), rnd(-0.35, 0.55), math.sin(a) * 0.9 - 0.15)).normalized()
    hoja(ramo, FLORES, RAMO + d * 0.055, d + Vector((0, -0.1, 0)), (0, -1, 0.3), rnd(0.07, 0.088), 0.5)
ob_ramo = ramo.objeto(None)
ob_ramo.data.transform(T(*(-HD)))
ob_ramo.parent = e_bd

print('triangulos', triangulos(), flush=True)

if VISTA:
    vistas_figura('novia', 1.27)
    vistas('novia-cara', 1.27, [(0.0, 0.02), (0.55, 0.1)], centro=(0, 0, 0.93), radio=1.5, tono='Standard', fondo='#f2e9ec')
else:
    tex = [ob_cab, ob_cu, ob_bi, ob_bd]
    desplegar(tex, 0.0012)
    guardar_blend('novia')
    for o in (corto, largo_):  # el velo es casi transparente: no debe oscurecer lo que tiene debajo
        o.hide_render = True
    fin = hornear('novia', tex, 2048, luz=False, ao_dist=0.12, sombra=0.14)
    for o in (corto, largo_):
        o.hide_render = False
    poner_final(tex, fin)
    ob_ramo.data.attributes.remove(ob_ramo.data.attributes['_viento'])
    color_vertices([ob_ramo], material_vertices('novia-flores', 0.5, True, 'Color'))
    exportar('novia')
    vistas_figura('novia-final', 1.27)
    vistas('novia-final-cara', 1.27, [(0.0, 0.02)], centro=(0, 0, 0.93), radio=1.5, tono='Standard', fondo='#f2e9ec')
