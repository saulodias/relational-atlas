import { axes } from './catalog.mjs';
import { boxCorners, containsPoint, faces, makeCamera, unitBox } from './geometry.mjs?v=0.2.3';

const defaultView = { yaw: -.69, pitch: .49, zoom: 1 };
const axisGuides = [
  [[0, 0, 1], [1, 0, 1]],
  [[0, 0, 1], [0, 1, 1]],
  [[1, 0, 0], [1, 0, 1]],
];
const limit = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));

export function createCube(canvas, onPick, onZoom) {
  const context = canvas.getContext('2d');
  if (!context) return null;

  let view = { ...defaultView };
  let volumes = [];
  let point = null;
  let hitFaces = [];
  let frame = 0;
  let moved = false;
  const pointers = new Map();

  function polygon(points, fill, stroke, width = 1) {
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.stroke();
    }
  }

  function line(start, end, stroke, width = 1) {
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke();
  }

  function drawGrid(camera, corners) {
    for (const { corners: indices, normal } of faces) {
      if (camera.depth(normal) > 0) continue;
      const [a, b, c, d] = indices.map(index => corners[index]);
      polygon([a, b, c, d], '#8065ac12', '#b39ad13d');
      const along = (start, end, t) => ({
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t,
      });
      for (let index = 1; index < 5; index += 1) {
        const t = index / 5;
        line(along(a, b, t), along(d, c, t), '#c7a4ed28');
        line(along(a, d, t), along(b, c, t), '#c7a4ed28');
      }
    }
  }

  function drawAxes(camera, width, height) {
    const center = camera.project([.5, .5, .5]);
    axes.forEach((axis, index) => {
      const [start, end] = axisGuides[index].map(camera.project);
      line(start, end, axis.color, 1.5);
      context.beginPath();
      context.arc(end.x, end.y, 2.8, 0, Math.PI * 2);
      context.fillStyle = axis.color;
      context.fill();

      const midX = (start.x + end.x) / 2;
      const midY = (start.y + end.y) / 2;
      const distance = Math.hypot(midX - center.x, midY - center.y) || 1;
      const labelX = limit(midX + (midX - center.x) * 17 / distance, 12, width - 12);
      const labelY = limit(midY + (midY - center.y) * 17 / distance, 12, height - 12);
      context.beginPath();
      context.roundRect(labelX - 9, labelY - 9, 18, 18, 4);
      context.fillStyle = '#211932';
      context.fill();
      context.strokeStyle = axis.color + '81';
      context.lineWidth = 1;
      context.stroke();
      context.font = '700 11px ui-monospace, monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = axis.color;
      context.fillText(axis.symbol, labelX, labelY);
    });
  }

  function draw() {
    frame = 0;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const camera = makeCamera(view, width, height);
    const corners = boxCorners(unitBox).map(camera.project);
    drawGrid(camera, corners);
    hitFaces = volumes.flatMap(({ region, selected }) => {
      const box = axes.map(({ key }) => region.bounds[key].map(value => value / 100));
      const points = boxCorners(box).map(camera.project);
      return faces.filter(({ normal }) => camera.depth(normal) > 0).map(({ corners: indices, normal }) => {
        const pointsOnFace = indices.map(index => points[index]);
        const depth = pointsOnFace.reduce((sum, point) => sum + point.depth / 4, 0);
        return { points: pointsOnFace, depth, region, selected, top: normal[1] === 1 };
      });
    }).sort((first, second) => first.depth - second.depth);

    for (const { points, region, selected, top } of hitFaces) {
      polygon(points, region.color + (selected ? (top ? '56' : '38') : (top ? '35' : '19')),
        region.color + (selected ? 'e8' : 'a2'), selected ? 1.6 : 1);
    }
    for (const { corners: indices, normal } of faces) {
      if (camera.depth(normal) > 0) polygon(indices.map(index => corners[index]), null, '#d3bce35e');
    }
    drawAxes(camera, width, height);
    if (point) {
      const marker = camera.project(point);
      context.beginPath();
      context.arc(marker.x, marker.y, 8, 0, Math.PI * 2);
      context.fillStyle = '#17132a';
      context.fill();
      context.strokeStyle = '#fff4dd';
      context.lineWidth = 1.8;
      context.stroke();
      context.beginPath();
      context.arc(marker.x, marker.y, 3, 0, Math.PI * 2);
      context.fillStyle = '#ffd382';
      context.fill();
    }
  }

  function render() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    return hitFaces.findLast(face => containsPoint(face.points, event.clientX - rect.left, event.clientY - rect.top))?.region;
  }

  function rotate(horizontal, vertical) {
    view.yaw = (view.yaw + horizontal) % (Math.PI * 2);
    view.pitch = limit(view.pitch + vertical, -1.32, 1.32);
    render();
  }

  function setZoom(value) {
    view.zoom = limit(value, .7, 1.3);
    onZoom?.(view.zoom);
    render();
  }

  function zoom(direction) {
    setZoom(view.zoom + direction * .15);
  }

  function reset() {
    view = { ...defaultView };
    setZoom(view.zoom);
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    if (!pointers.size) moved = false;
    else moved = true;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });

  canvas.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      if (onPick && !pointers.size && event.pointerType === 'mouse') {
        canvas.classList.toggle('is-pickable', Boolean(pick(event)));
      }
      return;
    }
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    canvas.classList.add('is-dragging');
    if (pointers.size === 2) {
      const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)[1];
      const oldDistance = Math.hypot(previous.x - other.x, previous.y - other.y);
      const newDistance = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (oldDistance > 2) setZoom(view.zoom * newDistance / oldDistance);
    } else {
      rotate(dx * .009, dy * .009);
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });

  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (onPick && event.type === 'pointerup' && !moved) {
      const region = pick(event);
      if (region) onPick(region.id);
    }
    if (!pointers.size) canvas.classList.remove('is-dragging');
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, endPointer);
  }
  canvas.addEventListener('pointerleave', () => canvas.classList.remove('is-pickable'));
  const observer = new ResizeObserver(render);
  observer.observe(canvas);
  render();

  return {
    rotate,
    zoom,
    reset,
    setVolumes(nextVolumes) {
      volumes = nextVolumes;
      render();
    },
    setPoint(nextPoint) {
      point = nextPoint;
      render();
    },
    destroy() {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    },
  };
}
