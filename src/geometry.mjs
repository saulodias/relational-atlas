// Cada ponto é [X, Y, Z]. As faces têm a mesma ordem em todo volume.
export const unitBox = [[0, 1], [0, 1], [0, 1]];
export const faces = [
  { corners: [0, 1, 3, 2], normal: [0, 0, -1] },
  { corners: [4, 6, 7, 5], normal: [0, 0, 1] },
  { corners: [0, 4, 5, 1], normal: [0, -1, 0] },
  { corners: [2, 3, 7, 6], normal: [0, 1, 0] },
  { corners: [0, 2, 6, 4], normal: [-1, 0, 0] },
  { corners: [1, 5, 7, 3], normal: [1, 0, 0] },
];

export function boxCorners([x, y, z]) {
  return [z[0], z[1]].flatMap(depth =>
    [y[0], y[1]].flatMap(height =>
      [x[0], x[1]].map(width => [width, height, depth])));
}

export function makeCamera({ yaw, pitch, zoom }, width, height) {
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);
  const scale = Math.min((width - 34) * .62, (height - 78) * .68) * zoom;
  const depth = ([x, y, z]) => (z * cosYaw - x * sinYaw) * cosPitch + y * sinPitch;
  const project = ([x, y, z]) => {
    const a = x - .5;
    const b = y - .5;
    const c = z - .5;
    const rotatedDepth = c * cosYaw - a * sinYaw;
    return {
      x: width / 2 + (a * cosYaw + c * sinYaw) * scale,
      y: (height - 41) / 2 - (b * cosPitch - rotatedDepth * sinPitch) * scale,
      depth: depth([a, b, c]),
    };
  };
  return { project, depth };
}

export function containsPoint(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const start = polygon[i];
    const end = polygon[j];
    if ((start.y > y) !== (end.y > y) &&
        x < (end.x - start.x) * (y - start.y) / (end.y - start.y) + start.x) {
      inside = !inside;
    }
  }
  return inside;
}
