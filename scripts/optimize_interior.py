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
