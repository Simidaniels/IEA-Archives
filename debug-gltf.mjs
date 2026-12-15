import { readFileSync } from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const data = readFileSync('./public/models/astronaut.glb');
loader.parse(data.buffer, './', (gltf) => {
  console.log('=== SCENES ===', gltf.scene ? 'yes' : 'no');
  console.log('=== ANIMATIONS ===', gltf.animations?.length || 0);
  gltf.animations?.forEach((a, i) => {
    console.log('  [' + i + '] name:', JSON.stringify(a.name), 'duration:', a.duration, 'tracks:', a.tracks.length);
    a.tracks.slice(0, 5).forEach(t => console.log('      track:', t.name));
    if (a.tracks.length > 5) console.log('      ... +' + (a.tracks.length - 5) + ' more');
  });
  // Check for skeleton
  let skinned = 0, bones = 0;
  gltf.scene?.traverse((o) => {
    if (o.isSkinnedMesh) { skinned++; if (o.skeleton) bones += o.skeleton.bones?.length || 0; }
  });
  console.log('=== SKINNED MESHES ===', skinned);
  console.log('=== BONES (approx) ===', bones);
  process.exit(0);
}, (err) => {
  console.error('ERR', err);
  process.exit(1);
});
