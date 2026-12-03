// Optional asset preparation; the optimized assets are already committed.
// Usage: node scripts/prepare-brain.mjs /path/to/original-point-cloud
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = new URL('../public/', import.meta.url);
if (!process.argv[2]) throw new Error('Supply the original point-cloud directory containing Glass_Brain.gltf and its buffer.');
const original = pathToFileURL(resolve(process.argv[2]) + '/');
const gltf = JSON.parse(await readFile(new URL('Glass_Brain.gltf', original), 'utf8'));
const source = await readFile(new URL(gltf.buffers[0].uri, original));
const points = [];
for (const mesh of gltf.meshes) {
  for (const primitive of mesh.primitives) {
    if (primitive.mode !== 0) continue;
    const a = gltf.accessors[primitive.attributes.POSITION];
    const view = gltf.bufferViews[a.bufferView];
    for (let i = 0; i < a.count; i += 37) {
      const offset = (view.byteOffset || 0) + (a.byteOffset || 0) + i * view.byteStride;
      points.push([0, 1, 2].map(j => source.readFloatLE(offset + j * 4)));
    }
  }
}
const min = [0, 1, 2].map(j => Math.min(...points.map(p => p[j])));
const max = [0, 1, 2].map(j => Math.max(...points.map(p => p[j])));
const scale = 3 / Math.max(...max.map((v, j) => v - min[j]));
const centered = points.map(p => p.map((v, j) => (v - (min[j] + max[j]) / 2) * scale));
const positions = Buffer.alloc(centered.length * 12);
const colors = Buffer.alloc(centered.length * 4);
centered.forEach((p, i) => {
  p.forEach((v, j) => positions.writeFloatLE(v, i * 12 + j * 4));
  // Original RGB is black throughout. A neutral silver makes the original geometry legible.
  const value = Math.round(145 + 85 * (p[2] / 3 + .5));
  colors.set([value, value, value, 255], i * 4);
});
const binary = Buffer.concat([positions, colors]);
const document = {
  asset: { version: '2.0', generator: 'Mapple source point-cloud optimization' },
  scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
  meshes: [{ primitives: [{ mode: 0, attributes: { POSITION: 0, COLOR_0: 1 } }] }],
  buffers: [{ byteLength: binary.length }],
  bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: positions.length, target: 34962 },
    { buffer: 0, byteOffset: positions.length, byteLength: colors.length, target: 34962 }],
  accessors: [{ bufferView: 0, componentType: 5126, type: 'VEC3', count: points.length,
    min: min.map((v, j) => (v - (min[j] + max[j]) / 2) * scale),
    max: max.map((v, j) => (v - (min[j] + max[j]) / 2) * scale) },
    { bufferView: 1, componentType: 5121, normalized: true, type: 'VEC4', count: points.length }],
};
const json = Buffer.from(JSON.stringify(document).padEnd(Math.ceil(JSON.stringify(document).length / 4) * 4));
const header = Buffer.alloc(12); header.writeUInt32LE(0x46546c67); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + json.length + binary.length, 8);
const chunk = (length, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(length); b.writeUInt32LE(type, 4); return b; };
await mkdir(new URL('media/', root), { recursive: true });
await writeFile(new URL('media/brain.glb', root), Buffer.concat([header, chunk(json.length, 0x4e4f534a), json, chunk(binary.length, 0x004e4942), binary]));
// Static projection of the same geometry; works without JavaScript, WebGL or motion.
const projected = centered.filter((_, i) => i % 5 === 0).map(([x, y, z]) => {
  const px = x * .91 + z * .42;
  const depth = z * .91 - x * .42;
  return { x: 300 + px * 148, y: 280 - (y * .96 - depth * .15) * 148, depth };
}).sort((a, b) => a.depth - b.depth);
const circles = projected.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r=".85" opacity="${(.26 + (p.depth + 1.6) * .14).toFixed(2)}"/>`).join('');
await writeFile(new URL('media/brain.svg', root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 560"><g fill="#ff6b61">${circles}</g></svg>`);
console.log(JSON.stringify({ sourceBytes: source.length, points: points.length, glbBytes: 28 + json.length + binary.length }));
