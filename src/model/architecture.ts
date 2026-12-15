import * as T from 'three';
import { MeshBatch, metal } from './mesh.ts';
import { PLAZA_LEVEL, rim, rowDepth, rowHeight, type Point } from './layout.ts';

const cream = '#dedbd0';

function annulus(batch: MeshBatch, edge: number, inner: number, outer: number, y1: number, y2: number, color: string) {
  for (let i = 0; i < 23; i++) {
    const a = i / 23, b = (i + 1) / 23;
    batch.quad(rim(edge, b, inner, y1), rim(edge, a, inner, y1), rim(edge, a, outer, y2), rim(edge, b, outer, y2), color);
  }
}

function textSurface(content: string, width: number, height: number, color: string, background: string | null) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = Math.round(1024 * height / width);
  const context = canvas.getContext('2d')!;
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.textAlign = 'center'; context.textBaseline = 'middle';
  context.font = '700 ' + Math.round(canvas.height * .58) + 'px Arial';
  context.fillStyle = color; context.fillText(content, 512, canvas.height * .52, 975);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: texture, transparent: !background }));
}

function exterior(built: MeshBatch, group: T.Group) {
  // The public frontage has two tall end piers, a recessed entrance, and a glazed upper strip.
  const x = -80;
  built.box([x, PLAZA_LEVEL + 5.9, 0], [6.7, 5.9, 35.4], cream);
  for (const end of [-1, 1]) {
    built.box([x - 1.1, PLAZA_LEVEL + 6.3, end * 21.5], [7.8, 12.6, 6.2], '#e3dfd6');
    built.box([x - 5.03, PLAZA_LEVEL + 5.68, end * 21.5], [.13, 5.8, 1.78], '#444e50');
    for (let level = 1; level <= 7; level++) {
      built.box([x - 5.1, PLAZA_LEVEL + level * 1.53, end * 21.5], [.07, .05, 6.2], '#b8b5ac');
    }
    built.box([-77.6, PLAZA_LEVEL + 3.45, end * 39], [7, 6.9, 28], '#cdc8bc');
    for (let i = 0; i < 9; i++) {
      const z = end * (26.6 + i * 3.1);
      built.box([-81.18, PLAZA_LEVEL + 3.97, z], [.20, 1.2, 2.64], '#515b58');
      built.box([-81.22, PLAZA_LEVEL + 2.31, z], [.24, .25, 2.64], '#4b514d');
    }
  }
  built.box([-83.41, PLAZA_LEVEL + 3.76, 0], [.17, 1, 34.5], '#626e70');
  for (let i = -5; i <= 5; i++) {
    built.box([-83.55, PLAZA_LEVEL + 3.76, i * 3.04], [.24, 1.04, .095], '#bbbeb6');
  }
  for (let i = -2; i <= 2; i++) {
    built.box([x, PLAZA_LEVEL + 1.52, i * 7.2], [3.4, 3.04, 6.88], '#333a39');
    built.box([-83.4, PLAZA_LEVEL + 1.52, i * 7.2 + 3.3], [1.7, 3.04, .48], cream);
    for (let t = -2; t <= 2; t++) built.box([-82.2, PLAZA_LEVEL + 1.1, i * 7.2 + t * 1.05], [.1, 2.2, .12], '#818780');
  }
  const sign = textSurface('ESTADIO MONUMENTAL', 29, 2.7, '#202524', null);
  sign.position.set(-83.66, PLAZA_LEVEL + 6.49, 0);
  sign.rotation.y = -Math.PI / 2;
  group.add(sign);
  for (let i = 0; i < 7; i++) {
    built.box([-89.9 - i * .45, PLAZA_LEVEL - .11 - i * .14, 0], [5 + i * .9, .23, 51], i % 2 ? '#a3a49b' : '#b7b7aa');
  }
  built.box([-89.9, PLAZA_LEVEL + .6, 0], [1.05, 1.2, 1.05], cream);
}

function westRoof(built: MeshBatch, steel: MeshBatch) {
  const panels = 8;
  const roofStart = -53, roofEnd = 53, span = (roofEnd - roofStart) / panels;
  function patch(panel: number, u: number, v: number): Point {
    const z = roofStart + (panel + u) * span;
    const x = -83 + 20.1 * v;
    const arch = Math.sin(u * Math.PI) * (1.6 + .52 * Math.sin(Math.PI * v));
    return [x, 20.1 + arch - .59 * v, z];
  }
  for (let panel = 0; panel < panels; panel++) {
    for (let i = 0; i < 14; i++) {
      const a = i / 14, b = (i + 1) / 14;
      for (let j = 0; j < 5; j++) {
        const c = j / 5, d = (j + 1) / 5;
        built.quad(patch(panel, a, c), patch(panel, a, d), patch(panel, b, d), patch(panel, b, c), i % 3 === 0 ? '#f0eadc' : cream);
      }
      steel.beam(patch(panel, a, 1), patch(panel, b, 1), .073, '#88847a');
    }
    const z = roofStart + panel * span;
    for (const x of [-82, -67.5]) steel.box([x, PLAZA_LEVEL + 5.7, z], [.62, 11.4, .62], '#c5c1b7');
    steel.beam([-83, 18.8, z], [-62.9, 19.3, z], .15, '#b5b4a7');
    steel.beam([-82, 26, z], [-62.9, 19.45, z], .076, '#9f9b90');
    steel.box([-82, 22.65, z], [.44, 6.7, .51], '#b3b0a5');
    for (let segment = 0; segment < 7; segment++) {
      const x = -83 + 2.85 * segment;
      steel.beam([x, 18.82, z], [x + 2.85, 20.1, z], .039, '#9f9b90');
    }
  }
  steel.box([-81.5, 14.5, 0], [2.3, 1.9, 83.7], '#3e4746');
  for (let z = -40; z <= 40; z += 2.5) steel.box([-80.32, 14.52, z], [.09, 1.9, .08], '#b0ada1');
}


function annexes(built: MeshBatch, steel: MeshBatch, edge: number, back: number) {
  const y = PLAZA_LEVEL - .08;
  annulus(built, edge, 34, 41.4, y, y, '#8f9084');
  annulus(built, edge, 41.4, 49.7, y, y, '#73766d');
  annulus(built, edge, 49.7, 50.6, y, y - .12, '#b1afa3');
  for (let i = 0; i < 22; i++) {
    const a = i / 22, b = (i + 1) / 22;
    built.quad(rim(edge, a, 50.6, y - 1.43), rim(edge, b, 50.6, y - 1.43),
      rim(edge, b, 50.6, y - .12), rim(edge, a, 50.6, y - .12), '#4e544a');
    if (i % 2) {
      const span = (b - a) * .15;
      const t = (a + b) / 2;
      built.quad(rim(edge, t + span, 49.35, y + .014), rim(edge, t - span, 49.35, y + .014),
        rim(edge, t - span, 42.1, y + .014), rim(edge, t + span, 42.1, y + .014), '#c3c0aa');
    }
  }
  if (edge === 7) return;
  // Representative low concourse structures seen behind the bowl in aerial references.
  const count = edge === 3 ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const t = (i + .5) / count;
    const half = .35 / count;
    const a = t - half, b = t + half;
    const inner = Math.max(back + .55, 30);
    const outer = i % 2 ? 41.4 : 39.9;
    const high = y + (edge === 1 || edge === 5 ? 2.9 : 2.3);
    const roofBack = high + .31;
    built.quad(rim(edge, b, inner, high), rim(edge, a, inner, high),
      rim(edge, a, outer, roofBack), rim(edge, b, outer, roofBack), i % 2 ? '#a0a49a' : '#b9b8ac');
    for (const t of [a, b]) {
      built.quad(rim(edge, t, inner, y), rim(edge, t, outer, y), rim(edge, t, outer, roofBack),
        rim(edge, t, inner, high), '#7f8580');
    }
    built.quad(rim(edge, a, outer, y), rim(edge, b, outer, y),
      rim(edge, b, outer, roofBack), rim(edge, a, outer, roofBack), '#363f3a');
    for (const floor of [.31, .85, 1.32, 2.13]) {
      steel.beam(rim(edge, a, outer + .07, y + floor), rim(edge, b, outer + .07, y + floor), .071, floor > 2 ? cream : '#a5a69b');
    }
    const planks = edge === 3 ? 10 : 7;
    for (let plank = 0; plank <= planks; plank++) {
      const t = T.MathUtils.lerp(a, b, plank / planks);
      steel.beam(rim(edge, t, inner, high + .014), rim(edge, t, outer, roofBack + .024), .024, '#c4c4b9');
      if (plank % 2 === 0) steel.beam(rim(edge, t, outer + .1, y), rim(edge, t, outer + .1, roofBack), .059, '#b7b7a9');
    }
  }
}

function screens(built: MeshBatch, steel: MeshBatch, group: T.Group) {
  for (const end of [-1, 1]) {
    const z = end * 88.6;
    const w = end < 0 ? 17.7 : 12.3, h = end < 0 ? 6.85 : 4.6;
    const y = end < 0 ? 18.5 : 17.5;
    for (const side of [-1, 1]) {
      const x = side * w * .36;
      steel.box([x, (y + PLAZA_LEVEL) / 2, z], [.56, y - PLAZA_LEVEL, .7], '#3b4240');
      steel.beam([x, PLAZA_LEVEL, z + end * 2.9], [x, y + .6, z], .19, '#6d7268');
    }
    built.box([0, y, z], [w + .6, h + .6, .62], '#3c413e');
    const display = textSurface(end < 0 ? 'MONUMENTAL' : 'LOCAL     —     VISITA', w, h, '#cdde9f', '#171e19');
    display.position.set(0, y, z - end * .33);
    display.rotation.y = end < 0 ? 0 : Math.PI;
    group.add(display);
  }
}

export function buildArchitecture() {
  const group = new T.Group(), built = new MeshBatch(), steel = new MeshBatch();
  const lastRows = [28, 31, 29, 31, 29, 30, 28, 30];
  for (let edge = 0; edge < 8; edge++) {
    const back = rowDepth(lastRows[edge]) + .8, high = rowHeight(edge, lastRows[edge]);
    annulus(built, edge, back, 34, high - .08, PLAZA_LEVEL - .08, '#b3aea0');
    annexes(built, steel, edge, back);
    // Recessed concourse portals at the upper deck edge.
    for (const t of [.22, .5, .78]) {
      const p = rim(edge, t, back - .12, high - .72);
      const q = rim(edge, t, back + 3, high - .72);
      const yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
      built.box([p[0], p[1], p[2]], [2.9, 1.84, .16], '#3d413b', yaw);
      built.box([p[0], p[1] + 1.05, p[2]], [3.45, .32, 1.03], '#c8c4b6', yaw);
    }
  }
  westRoof(built, steel);
  exterior(built, group);
  screens(built, steel, group);
  for (const end of [-1, 1]) {
    const sign = textSurface(end < 0 ? 'ARICA' : 'MAGALLANES', 8.6, 1.15, '#e6e5db', '#303631');
    sign.position.set(0, PLAZA_LEVEL + 2.36, end * 103.6);
    sign.rotation.y = end < 0 ? Math.PI : 0;
    group.add(sign);
  }
  group.add(built.mesh(), steel.mesh(metal));
  return group;
}
