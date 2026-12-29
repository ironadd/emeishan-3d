"""Build a portable Cycles scene and JPEG from a mountain GLB in Blender 5.3.

  blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/emeishan-3d.glb
  blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/changbaishan-3d.glb

The default output directory is exports/ at the project root. Supply --out to
choose another directory, and --terrain to use a matching alternate terrain.bin.
"""
import argparse
import json
import math
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Vector
import numpy as np


def options():
    root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--glb", type=Path)
    parser.add_argument("--terrain", type=Path, default=root / "public" / "terrain.bin")
    parser.add_argument("--out", type=Path, default=root / "exports")
    parser.add_argument("--samples", type=int, default=32)
    parser.add_argument("--width", type=int, default=1600)
    parser.add_argument("--preview-only", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if args.glb is None:
        site = json.loads((root / "package.json").read_text(encoding="utf-8"))["name"]
        args.glb = root / "exports" / (site + ".glb")
    args.out.mkdir(exist_ok=True, parents=True)
    return args


def load_model(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()), import_pack_images=True)
    with path.open("rb") as stream:
        stream.seek(12)
        length, kind = struct.unpack("<I4s", stream.read(8))
        if kind != b"JSON":
            raise ValueError("Expected GLB 2.0 JSON chunk")
        info = json.loads(stream.read(length))
    notice = info["asset"].get("copyright")
    if notice:
        bpy.data.texts.new("LICENSE & DATA").write(notice)
    cameras = [obj for obj in scene.objects if obj.type == 'CAMERA']
    if len(cameras) < 6:
        raise ValueError("Expected at least six preset cameras in the mountain GLB")
    emei = any(c.name == "金顶" for c in cameras)
    if emei:
        required = {"金顶", "接引殿", "七里坡", "太子坪", "卧云庵", "摄身崖"}
        if not required.issubset({c.name for c in cameras}):
            raise ValueError("Missing a camera along the mountain pilgrimage")
    main = "金顶" if emei else "天池全景"
    scene.camera = next(c for c in cameras if c.name == main)
    scene.name = "峨眉山 · 金顶" if emei else "长白山 · 天池"
    if emei:
        scene.camera.data.lens *= 1.115
    else:
        scene.camera.location.z = 2410
        scene.camera.data.shift_y = -.161
        scene.camera.data.lens *= 1.25
    for obj in cameras:
        obj.data.clip_start = 0.08
        obj.data.clip_end = 60000
        obj.data.display_size = 1 if emei else 8
    return scene, emei


def node(tree, kind, x, y, title=""):
    result = tree.nodes.new(kind)
    result.location = x, y
    result.label = title
    return result


def mountains(scene, emei, path):
    """Extend the GLB's detailed central tiles with the same public DEM."""
    if not path.exists():
        print("No outer elevation file supplied. Keeping the GLB extent.")
        return
    grid = np.fromfile(path, dtype="<i2").reshape((1537, 1537))
    edge = 1024 if emei else 4096
    step = 16 if emei else 32
    # Keep the original vertex spacing along the join. In the distant hills
    # 128 m samples are sufficient. Blender +Y is north, opposite DEM rows.
    axis = np.concatenate((np.arange(-18432, -edge, 128),
                           np.arange(-edge, edge, step),
                           np.arange(edge, 18433, 128)))
    u, v = np.meshgrid(axis, axis)
    x, y = u / 24 + 768, 768 - v / 24
    i, j = np.minimum(x.astype(int), 1535), np.minimum(y.astype(int), 1535)
    a, b = x-i, y-j
    z = ((1-a)*((1-b)*grid[j,i] + b*grid[j+1,i])
         + a*((1-b)*grid[j,i+1] + b*grid[j+1,i+1])) * .25
    for obj in scene.objects:
        if obj.type != 'MESH' or not obj.name.startswith("地形 "):
            continue
        co = np.empty(len(obj.data.vertices) * 3, dtype=np.float32)
        obj.data.vertices.foreach_get("co", co)
        co = co.reshape((-1, 3))
        boundary = co[np.abs(co[:, :2]).max(axis=1) == edge]
        z[np.searchsorted(axis, boundary[:, 1]), np.searchsorted(axis, boundary[:, 0])] = boundary[:, 2]
    w = len(axis)
    keep = np.maximum(abs(u), abs(v)) >= edge
    id_grid = np.full(z.shape, -1, dtype=int)
    id_grid[keep] = np.arange(keep.sum())
    valid = keep[:-1,:-1] & keep[:-1,1:] & keep[1:,:-1] & keep[1:,1:]
    r, c = np.nonzero(valid)
    faces = np.column_stack((id_grid[r,c], id_grid[r,c+1], id_grid[r+1,c+1], id_grid[r+1,c]))
    positions = np.column_stack((u[keep], v[keep], z[keep]))
    mesh = bpy.data.meshes.new("远山 · DEM")
    mesh.from_pydata(positions.tolist(), [], faces.tolist(), shade_flat=False)
    mesh.update()
    distant = bpy.data.objects.new("远山 · DEM", mesh)
    scene.collection.objects.link(distant)
    mat = bpy.data.materials.new("远山 · 林线")
    mesh.materials.append(mat)
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs["Base Color"].default_value = ((.052, .104, .047, 1) if emei
                                                else (.127, .131, .069, 1))
    bsdf.inputs["Roughness"].default_value = .96
    if not emei:
        coords = node(tree, "ShaderNodeTexCoord", -900, 50)
        field = node(tree, "ShaderNodeTexNoise", -648, 50)
        field.inputs["Scale"].default_value = .0038
        field.inputs["Detail"].default_value = 6
        colours = node(tree, "ShaderNodeValToRGB", -365, 50, "林地与碎石")
        colours.color_ramp.elements[0].position = .275
        colours.color_ramp.elements[0].color = (.046, .069, .028, 1)
        colours.color_ramp.elements[1].position = .77
        colours.color_ramp.elements[1].color = (.24, .201, .139, 1)
        tree.links.new(coords.outputs["Object"], field.inputs[0])
        tree.links.new(field.outputs[0], colours.inputs[0])
        tree.links.new(colours.outputs[0], bsdf.inputs["Base Color"])


def cloud_sea(scene):
    # Exponential radial spacing keeps high-frequency detail near the summit.
    # A relief surface renders quickly when the camera looks across the inversion.
    phi = np.linspace(0, 2*np.pi, 641)[:-1]
    r = np.geomspace(36, 18000, 265)[:, None]
    x, y = np.cos(phi)*r, np.sin(phi)*r
    # Leave a clear notch over the descending Jieyin approach. Blender's
    # negative Y is south. Fade out at either side of the forested valley.
    flank = np.clip((np.abs(x+150) - 360)/720, 0, 1)
    gap = 1 - flank*flank*(3 - 2*flank)
    z = -194. - np.interp(-y, [280, 410, 580, 920, 1230], [0, 91, 260, 534, 597]) * gap
    rng = np.random.default_rng(3077)
    for size, height in [(860, 73), (370, 43), (140, 34), (62, 18), (24, 8), (10, 4)]:
        field = rng.uniform(-1, 1, (256, 256))
        u, v = x/size, y/size
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        a, b = u-i, v-j
        a, b = a*a*(3-2*a), b*b*(3-2*b)
        n = ((1-a)*((1-b)*field[j%256,i%256] + b*field[(j+1)%256,i%256])
             + a*((1-b)*field[j%256,(i+1)%256] + b*field[(j+1)%256,(i+1)%256]))
        z += height * (.33 - abs(n)) * np.minimum(1., 58*size/r)
    positions = np.column_stack((x.ravel(), y.ravel(), z.ravel()))
    ids = np.arange(z.size).reshape(z.shape)
    following = np.roll(ids, -1, axis=1)
    faces = np.column_stack([p.ravel() for p in
                             (ids[:-1], ids[1:], following[1:], following[:-1])])
    mesh = bpy.data.meshes.new("云海")
    mesh.from_pydata(positions.tolist(), [], faces.tolist(), shade_flat=False)
    mesh.update()
    clouds = bpy.data.objects.new("云海", mesh)
    scene.collection.objects.link(clouds)
    mat = bpy.data.materials.new("云海 · 晨晖")
    mesh.materials.append(mat)
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs["Roughness"].default_value = 1
    bsdf.inputs["Base Color"].default_value = (.92, .88, .85, 1)
    bsdf.inputs["Emission Color"].default_value = (.81, .64, .61, 1)
    bsdf.inputs["Emission Strength"].default_value = .38
    coords = node(tree, "ShaderNodeTexCoord", -760, -70)
    wisps = node(tree, "ShaderNodeTexNoise", -500, -70)
    wisps.inputs["Scale"].default_value = .028
    wisps.inputs["Detail"].default_value = 5
    bump = node(tree, "ShaderNodeBump", -240, -70)
    bump.inputs["Strength"].default_value = .65
    bump.inputs["Distance"].default_value = 3.8
    tree.links.new(coords.outputs["Object"], wisps.inputs[0])
    tree.links.new(wisps.outputs[0], bump.inputs["Height"])
    tree.links.new(bump.outputs[0], bsdf.inputs["Normal"])
    haze(mat, 300, 14000, (.94, .72, .61, 1))


def haze(mat, start, end, fog):
    # Only the mountain surfaces receive this economical distance haze.
    tree = mat.node_tree
    output = next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL')
    previous = output.inputs["Surface"].links[0].from_socket
    x, y = output.location
    output.location.x += 550
    distance = node(tree, "ShaderNodeCameraData", x-240, y+430)
    fade = node(tree, "ShaderNodeMapRange", x, y+440, "大气透视 · 米")
    fade.inputs["From Min"].default_value = start
    fade.inputs["From Max"].default_value = end
    fade.inputs["To Max"].default_value = .825
    fade.interpolation_type = 'SMOOTHSTEP'
    fade.clamp = True
    air = node(tree, "ShaderNodeEmission", x, y-180, "天际")
    air.inputs["Color"].default_value = fog
    mix = node(tree, "ShaderNodeMixShader", x+300, y)
    tree.links.new(distance.outputs["View Distance"], fade.inputs[0])
    tree.links.new(fade.outputs[0], mix.inputs[0])
    tree.links.new(previous, mix.inputs[1])
    tree.links.new(air.outputs[0], mix.inputs[2])
    tree.links.new(mix.outputs[0], output.inputs["Surface"])


def surface_details(emei):
    for mat in bpy.data.materials:
        if mat.name.startswith(("山体", "远山")):
            if emei:
                haze(mat, 80, 15400, (.59, .63, .71, 1))
            else:
                haze(mat, 3500, 21500, (.40, .581, .77, 1))
        if mat.name.startswith("天池 · 岸线"):
            tree = mat.node_tree
            bsdf = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
            bsdf.inputs["Roughness"].default_value = .215
            coords = node(tree, "ShaderNodeTexCoord", -920, -580)
            stretch = node(tree, "ShaderNodeVectorMath", -710, -580)
            stretch.operation = "MULTIPLY"
            stretch.inputs[1].default_value = (.21, .68, 1)
            waves = node(tree, "ShaderNodeTexNoise", -490, -580, "水纹")
            waves.inputs["Scale"].default_value = .48
            waves.inputs["Detail"].default_value = 3
            bump = node(tree, "ShaderNodeBump", -230, -540)
            bump.inputs["Strength"].default_value = .42
            bump.inputs["Distance"].default_value = .39
            tree.links.new(coords.outputs["Object"], stretch.inputs[0])
            tree.links.new(stretch.outputs[0], waves.inputs[0])
            tree.links.new(waves.outputs[0], bump.inputs["Height"])
            tree.links.new(bump.outputs[0], bsdf.inputs["Normal"])


def daylight(scene, emei):
    scene.world = bpy.data.worlds.new("金顶晨光" if emei else "天池晴空")
    tree = scene.world.node_tree
    tree.nodes.clear()
    output = node(tree, "ShaderNodeOutputWorld", 360, 0)
    sky = node(tree, "ShaderNodeTexSky", -380, 0, "高山大气")
    env = node(tree, "ShaderNodeBackground", 0, 0)
    altitude = math.radians(15 if emei else 28)
    azimuth = math.radians(115 if emei else 106)
    sky.sky_type = 'MULTIPLE_SCATTERING'
    sky.altitude = 3077 if emei else 2189
    sky.sun_disc = False
    sky.sun_elevation = altitude
    sky.sun_rotation = azimuth
    sky.aerosol_density = 1.3 if emei else .87
    env.inputs["Strength"].default_value = .445 if emei else .135
    tree.links.new(sky.outputs[0], env.inputs[0])
    tree.links.new(env.outputs[0], output.inputs[0])
    if emei:
        # Low sun colours above the inversion. Sky illumination and reflections
        # still use the physical atmosphere instead of this camera gradient.
        output.location.x = 840
        coords = node(tree, "ShaderNodeTexCoord", -920, -450)
        xyz = node(tree, "ShaderNodeSeparateXYZ", -700, -450)
        up = node(tree, "ShaderNodeMath", -495, -450)
        up.operation = 'ABSOLUTE'
        tint = node(tree, "ShaderNodeValToRGB", -260, -450, "晨霞")
        stops = tint.color_ramp.elements
        stops[0].color = (1.25, .72, .46, 1)
        stops[1].color = (.039, .076, .213, 1)
        stops.new(.052).color = (1.41, .80, .48, 1)
        stops.new(.135).color = (.62, .54, .57, 1)
        stops.new(.235).color = (.29, .39, .56, 1)
        horizon = node(tree, "ShaderNodeBackground", 115, -450)
        path = node(tree, "ShaderNodeLightPath", 150, 365)
        mix = node(tree, "ShaderNodeMixShader", 535, 0)
        tree.links.new(coords.outputs["Generated"], xyz.inputs[0])
        tree.links.new(xyz.outputs["Z"], up.inputs[0])
        tree.links.new(up.outputs[0], tint.inputs[0])
        tree.links.new(tint.outputs[0], horizon.inputs[0])
        tree.links.new(path.outputs["Is Camera Ray"], mix.inputs[0])
        tree.links.new(env.outputs[0], mix.inputs[1])
        tree.links.new(horizon.outputs[0], mix.inputs[2])
        tree.links.new(mix.outputs[0], output.inputs[0])
    sun = bpy.data.lights.new("日光", 'SUN')
    sun.energy = 4.65 if emei else 4.35
    sun.color = (1, .636, .36) if emei else (1, .94, .86)
    sun.angle = math.radians(1.75 if emei else 1.1)
    light = bpy.data.objects.new("日光", sun)
    scene.collection.objects.link(light)
    direction = Vector((math.cos(altitude)*math.sin(azimuth),
                        math.cos(altitude)*math.cos(azimuth), math.sin(altitude)))
    light.location = direction * (450 if emei else 5000)
    light.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()


def render_settings(scene, args, emei):
    scene.render.engine = 'CYCLES'
    cycles = scene.cycles
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX', 'CUDA', 'METAL', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
        except (TypeError, RuntimeError):
            continue
        if any(d.type == backend for d in prefs.devices):
            for device in prefs.devices:
                device.use = device.type == backend
            cycles.device = 'GPU'
            break
    cycles.samples = args.samples
    cycles.use_denoising = True
    cycles.use_adaptive_sampling = True
    cycles.adaptive_threshold = .045
    cycles.max_bounces = 5
    cycles.diffuse_bounces = 2
    cycles.glossy_bounces = 3
    cycles.transparent_max_bounces = 12
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = .42 if emei else .29
    scene.render.resolution_x = args.width
    scene.render.resolution_y = round(args.width * 9/16)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 95
    scene.render.filepath = "//" + args.glb.stem + ".jpg"
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                # Do not store the workstation's home folder in the Shading
                # workspace file browser, even in the unused directory buffer.
                if space.type == 'FILE_BROWSER' and space.params:
                    space.params.directory = b"//" + b"./" * 250
                    space.params.directory = b"//"
            if area.type != "VIEW_3D":
                continue
            space = area.spaces.active
            space.clip_end = 60000
            space.clip_start = .08
            space.camera = scene.camera
            space.overlay.show_overlays = False
            space.region_3d.view_perspective = 'CAMERA'
            space.shading.type = 'MATERIAL'
            space.shading.use_scene_lights = True
            space.shading.use_scene_world = True


def main():
    args = options()
    scene, emei = load_model(args.glb)
    mountains(scene, emei, args.terrain)
    if emei:
        cloud_sea(scene)
    surface_details(emei)
    daylight(scene, emei)
    render_settings(scene, args, emei)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = scene.camera
    bpy.ops.file.pack_all()
    for image in bpy.data.images:
        if image.source == 'FILE' and not image.packed_file:
            raise RuntimeError("Texture not packed: " + image.name)
        if image.packed_file:
            suffix = '.jpg' if image.file_format == 'JPEG' else '.png'
            image.filepath_raw = "//textures/" + image.name + suffix
            for entry in image.packed_files:
                entry.filepath = image.filepath_raw
    if not args.preview_only:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str((args.out / args.glb.name).with_suffix('.blend').resolve()),
                                    compress=True, relative_remap=False)
    scene.render.filepath = str((args.out / args.glb.name).with_suffix('.jpg').resolve())
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
