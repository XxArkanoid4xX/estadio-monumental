import * as T from 'three';
import { PLAZA_LEVEL, type Point } from './layout.ts';
import { MeshBatch, metal } from './mesh.ts';

export type LightingMode = 'day' | 'night';

const pylons: Point[] = [
  [-61, PLAZA_LEVEL, -76], [-72, PLAZA_LEVEL, -31], [-72, PLAZA_LEVEL, 31], [-61, PLAZA_LEVEL, 76],
  [61, PLAZA_LEVEL, -76], [69, PLAZA_LEVEL, -31], [69, PLAZA_LEVEL, 31], [61, PLAZA_LEVEL, 76],
];

export function createLighting(shadows: boolean) {
  const group = new T.Group();
  const sky = new T.HemisphereLight(0xf4f1dc, 0x736e57, 2);
  const sun = new T.DirectionalLight(0xffecd2, 2.7);
  sun.position.set(-76, 96, 35);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(shadows ? 2048 : 1024, shadows ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 105, bottom: -105, near: 1, far: 270 });
  sun.shadow.bias = -.00023;
  sun.shadow.normalBias = .095;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;

  const steel = new MeshBatch(), lamps = new MeshBatch();
  const spots: T.SpotLight[] = [];
  pylons.forEach(([x, base, z], index) => {
    const top = 33.4 + (Math.abs(z) > 60 ? 1.3 : 0);
    const feet = [[-.91,-.91], [.91,-.91], [.91,.91], [-.91,.91]];
    steel.box([x, base + .13, z], [2.4, .36, 2.4], '#898a7e');
    for (let stage = 0; stage < 9; stage++) {
      const low = T.MathUtils.lerp(base, top, stage / 9), high = T.MathUtils.lerp(base, top, (stage + 1) / 9);
      const max = 1 - stage * .063, min = max - .063;
      const color = stage > 4 && stage < 8 ? '#a8584d' : '#cecabd';
      feet.forEach(([dx, dz], corner) => {
        const [nx, nz] = feet[(corner + 1) % 4];
        const a: Point = [x + dx * max, low, z + dz * max], b: Point = [x + dx * min, high, z + dz * min];
        steel.beam(a, b, .096, color);
        steel.beam(a, [x + nx * max, low, z + nz * max], .045, color);
        steel.beam([x + nx * max, low, z + nz * max], b, .059, color);
      });
    }

    const facing = Math.atan2(-x, -z);
    const s = Math.sin(facing), c = Math.cos(facing);
    steel.box([x, top - .02, z], [4.32, 2.62, .58], '#444b47', facing);
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < 7; column++) {
        const horizontal = (column - 3) * .54;
        lamps.box([x + horizontal * c + s * .34, top + (row - 1.5) * .53, z - horizontal * s + c * .34],
          [.4, .38, .15], '#e0e4ce', facing);
      }
    }

    if (index === 1 || index === 3 || index === 4 || index === 6) {
      const spot = new T.SpotLight(0xdde8ff, 0, 213, .76, .78, 1.5);
      spot.position.set(x, top, z);
      spot.target.position.set(Math.sign(x) * 7, 0, Math.sign(z) * 22);
      spots.push(spot);
      group.add(spot, spot.target);
    }
  });
  const lens = new T.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', emissive: '#e5efcd', emissiveIntensity: 0, roughness: .6 });
  group.add(steel.mesh(metal), lamps.mesh(lens, false), sky, sun, sun.target);

  function setMode(mode: LightingMode) {
    const night = mode === 'night';
    sky.color.set(night ? '#bbc9e2' : '#f4f1dc');
    sky.groundColor.set(night ? '#485266' : '#736e57');
    sky.intensity = night ? .91 : 2.05;
    sun.intensity = night ? .31 : 2.48;
    sun.color.set(night ? '#7c9cc7' : '#ffecd2');
    lens.emissiveIntensity = night ? 3.2 : .04;
    spots.forEach(spot => { spot.intensity = night ? 520 : 0; });
  }
  setMode('day');
  return { group, setMode };
}
