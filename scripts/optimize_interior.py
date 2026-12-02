"""Build the browser demo GLB from the user-provided interior (requires Pillow)."""

import io
import json
import struct
from pathlib import Path

from PIL import Image


SOURCE = Path('public/models/Interior 1.glb')
TARGET = Path('public/models/interior-demo.glb')

with SOURCE.open('rb') as source:
    header = source.read(12)
    if header[:4] != b'glTF' or struct.unpack_from('<I', header, 4)[0] != 2:
        raise ValueError('Expected a GLB version 2 file')
    json_length, json_type = struct.unpack('<I4s', source.read(8))
    if json_type != b'JSON':
        raise ValueError('Missing GLB JSON chunk')
    document = json.loads(source.read(json_length))
    bin_length, bin_type = struct.unpack('<I4s', source.read(8))
    if bin_type != b'BIN\x00':
        raise ValueError('Missing GLB binary chunk')
    binary = source.read(bin_length)

# The export contains loose assets and three separate room modules. Keep the
# furnished living room at x=88–94 so the demo presents one coherent space.
for scene in document['scenes']:
    scene['nodes'] = [
        index for index in scene['nodes']
        if 88 <= document['nodes'][index].get('translation', [0, 0])[0] < 94
        and -12 < document['nodes'][index].get('translation', [0, 0, 0])[2] < 3
        and not (
            document['nodes'][index].get('name', '').startswith('Floor')
            and document['nodes'][index].get('translation', [0, 0])[1] >= 4
        )
    ]

# Keep only dependencies reachable from the visible room. The source export
# includes hundreds of meshes and textures that would otherwise still download.
def index_map(indices):
    return {old: new for new, old in enumerate(sorted(indices))}


visible_nodes = set()


def visit_node(index):
    if index in visible_nodes:
        return
    visible_nodes.add(index)
    for child in document['nodes'][index].get('children', []):
        visit_node(child)


for scene in document['scenes']:
    for root in scene['nodes']:
        visit_node(root)

node_map = index_map(visible_nodes)
mesh_map = index_map({document['nodes'][i]['mesh'] for i in visible_nodes if 'mesh' in document['nodes'][i]})
accessor_indices = set()
material_indices = set()
for old_mesh in mesh_map:
    for primitive in document['meshes'][old_mesh]['primitives']:
        accessor_indices.update(primitive['attributes'].values())
        if 'indices' in primitive:
            accessor_indices.add(primitive['indices'])
        if 'material' in primitive:
            material_indices.add(primitive['material'])
accessor_map = index_map(accessor_indices)
material_map = index_map(material_indices)
texture_indices = set()


def visit_textures(value):
    if isinstance(value, dict):
        for key, child in value.items():
            if key.endswith('Texture') and isinstance(child, dict) and 'index' in child:
                texture_indices.add(child['index'])
            visit_textures(child)
    elif isinstance(value, list):
        for child in value:
            visit_textures(child)


for old_material in material_map:
    visit_textures(document['materials'][old_material])
texture_map = index_map(texture_indices)
image_map = index_map({document['textures'][i]['source'] for i in texture_map})
view_map = index_map(
    {document['accessors'][i]['bufferView'] for i in accessor_map}
    | {document['images'][i]['bufferView'] for i in image_map}
)

for scene in document['scenes']:
    scene['nodes'] = [node_map[i] for i in scene['nodes']]
nodes = [document['nodes'][i] for i in node_map]
for node in nodes:
    if 'children' in node:
        node['children'] = [node_map[i] for i in node['children']]
    if 'mesh' in node:
        node['mesh'] = mesh_map[node['mesh']]
document['nodes'] = nodes

meshes = [document['meshes'][i] for i in mesh_map]
for mesh in meshes:
    for primitive in mesh['primitives']:
        primitive['attributes'] = {name: accessor_map[i] for name, i in primitive['attributes'].items()}
        if 'indices' in primitive:
            primitive['indices'] = accessor_map[primitive['indices']]
        if 'material' in primitive:
            primitive['material'] = material_map[primitive['material']]
document['meshes'] = meshes

materials = [document['materials'][i] for i in material_map]


def remap_textures(value):
    if isinstance(value, dict):
        for key, child in value.items():
            if key.endswith('Texture') and isinstance(child, dict) and 'index' in child:
                child['index'] = texture_map[child['index']]
            remap_textures(child)
    elif isinstance(value, list):
        for child in value:
            remap_textures(child)


for material in materials:
    remap_textures(material)
document['materials'] = materials
textures = [document['textures'][i] for i in texture_map]
for texture in textures:
    texture['source'] = image_map[texture['source']]
document['textures'] = textures
images = [document['images'][i] for i in image_map]
for image in images:
    image['bufferView'] = view_map[image['bufferView']]
document['images'] = images
accessors = [document['accessors'][i] for i in accessor_map]
for accessor in accessors:
    accessor['bufferView'] = view_map[accessor['bufferView']]
document['accessors'] = accessors
document['bufferViews'] = [document['bufferViews'][i] for i in view_map]

images_by_view = {image['bufferView']: image for image in document['images']}
rebuilt = bytearray()
for index, view in enumerate(document['bufferViews']):
    start = view.get('byteOffset', 0)
    payload = binary[start:start + view['byteLength']]
    if index in images_by_view:
        image = Image.open(io.BytesIO(payload)).convert('RGB')
        image.thumbnail((512, 512), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        image.save(output, format='JPEG', quality=88, optimize=True)
        payload = output.getvalue()
        images_by_view[index]['mimeType'] = 'image/jpeg'
    view['byteOffset'] = len(rebuilt)
    view['byteLength'] = len(payload)
    rebuilt.extend(payload)
    rebuilt.extend(b'\x00' * (-len(rebuilt) % 4))

document['buffers'][0]['byteLength'] = len(rebuilt)
json_chunk = json.dumps(document, separators=(',', ':')).encode('utf-8')
json_chunk += b' ' * (-len(json_chunk) % 4)
with TARGET.open('wb') as target:
    target.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(json_chunk) + 8 + len(rebuilt)))
    target.write(struct.pack('<I4s', len(json_chunk), b'JSON'))
    target.write(json_chunk)
    target.write(struct.pack('<I4s', len(rebuilt), b'BIN\x00'))
    target.write(rebuilt)

print(f'{TARGET}: {TARGET.stat().st_size / 1_000_000:.1f} MB')
