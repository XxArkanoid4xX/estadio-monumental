import { Group } from 'three';
import { PLAZA_LEVEL } from './layout.ts';
import { MeshBatch } from './mesh.ts';

export function marathonFrontage() {
  const ground = new MeshBatch(), blocks = new MeshBatch();
  const grade = PLAZA_LEVEL - 1.36;
  ground.box([-111, grade - .25, 0], [30, .5, 137], '#b7b3a7');
  ground.box([-134, grade - .16, -8], [13, .26, 166], '#555557');
  ground.box([-134, grade - .018, -8], [.14, .023, 164], '#c8a961');
  ground.box([-144, grade - .16, -8], [5, .35, 166], '#a29e92');
  ground.box([-124.6, grade - .16, -8], [5, .35, 166], '#c0bdb0');
  for (let i = -3; i <= 3; i++) ground.box([-134, grade + .005, i * .56], [8.9, .015, .25], '#d0cbbd');
  for (const [index, length] of [18, 24, 18, 27, 17, 19].entries()) {
    const z = -70 + index * 24.7;
    const h = [4.2, 6.5, 4.8, 7.4, 9.8, 4.5][index];
    ground.box([-156, grade - .2, z], [20, .4, length + 3.8], '#a9a393');
    blocks.box([-155.2, grade + h / 2, z], [15, h, length], ['#bdb7a9', '#cbc6b8', '#af9b8b'][index % 3]);
    blocks.box([-155.2, grade + h, z], [15.4, .22, length + .35], '#7f7a72');
    for (let w = -1; w <= 1; w++) {
      blocks.box([-147.61, grade + 2.25, z + w * length * .29], [.18, 1.43, 2.25], '#536263');
    }
  }

  for (const z of [-50, -31, 27, 47]) {
    ground.box([-120, grade + .06, z], [3.6, .12, 8.5], '#697652');
    blocks.box([-120.6, grade + 1.42, z], [.21, 2.8, .21], '#75634d');
    blocks.box([-120.5, grade + 3.35, z], [2.75, 2.6, 3], '#647b57');
  }
  const group = new Group();
  group.add(ground.mesh(undefined, false), blocks.mesh());
  return group;
}
