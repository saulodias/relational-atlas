import assert from 'node:assert/strict';
import test from 'node:test';
import { boxCorners, containsPoint, faces, makeCamera, unitBox } from '../src/geometry.mjs';

test('cada face conecta quatro vértices no plano correto do cubo', () => {
  const corners = boxCorners(unitBox);
  assert.equal(corners.length, 8);
  assert.equal(new Set(corners.map(String)).size, 8);
  for (const { corners: indices, normal } of faces) {
    const index = normal.findIndex(value => value !== 0);
    const end = normal[index] > 0 ? 1 : 0;
    assert.equal(new Set(indices).size, 4);
    assert.ok(indices.every(point => corners[point][index] === end));
  }
});

test('a câmera mantém três faces frontais em vista oblíqua e preserva o centro durante a rotação', () => {
  const first = makeCamera({ yaw: -.69, pitch: .49, zoom: 1 }, 390, 340);
  const second = makeCamera({ yaw: 2.6, pitch: -.45, zoom: 1.3 }, 390, 340);
  for (const camera of [first, second]) {
    const { x, y, depth } = camera.project([.5, .5, .5]);
    assert.deepEqual([x, y], [195, 149.5]);
    assert.equal(Math.abs(depth), 0);
    assert.equal(faces.filter(({ normal }) => camera.depth(normal) > 0).length, 3);
  }
});

test('seleção espacial só acerta o interior do quadrilátero projetado', () => {
  const polygon = [{ x: 2, y: 0 }, { x: 5, y: 2 }, { x: 2, y: 4 }, { x: -1, y: 2 }];
  assert.equal(containsPoint(polygon, 2, 2), true);
  assert.equal(containsPoint(polygon, 4, .5), false);
  assert.equal(containsPoint(polygon, 7, 2), false);
});
