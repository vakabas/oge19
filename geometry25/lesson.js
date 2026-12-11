'use strict';

if (new URLSearchParams(location.search).get('embed') === '1') {
  document.documentElement.classList.add('geometry-embedded');
}

const diagram = document.querySelector('#diagram');
const position = document.querySelector('#point-d');
const altitude = document.querySelector('#altitude-button');
const drawing = diagram.getContext('2d');
const labels = Object.fromEntries(
  ['base-left', 'base-right', 'area-left', 'area-right', 'area-total', 'base-ratio', 'area-ratio']
    .map(id => [id, document.getElementById(id)])
);
const base = 12;
const height = 6;
let activePointer = null;

function reduceRatio(left, right) {
  let a = left;
  let b = right;
  while (b !== 0) [a, b] = [b, a % b];
  return left / a + ' : ' + right / a;
}

function drawingPoints() {
  const { width, height: viewHeight } = diagram.getBoundingClientRect();
  const scale = Math.min((width - 72) / base, (viewHeight - 70) / height);
  const x = (width - base * scale) / 2;
  const y = (viewHeight + height * scale) / 2 - 5;
  return {
    width, viewHeight, scale,
    A: [x + 5 * scale, y - height * scale],
    B: [x, y],
    C: [x + base * scale, y],
    D: [x + position.valueAsNumber * scale, y],
    H: [x + 5 * scale, y]
  };
}

function strokePath(points, color, width, dashed = false) {
  drawing.beginPath();
  drawing.moveTo(...points[0]);
  points.slice(1).forEach(point => drawing.lineTo(...point));
  drawing.strokeStyle = color;
  drawing.lineWidth = width;
  drawing.setLineDash(dashed ? [5, 5] : []);
  drawing.stroke();
}

function fillTriangle(points, color) {
  drawing.beginPath();
  drawing.moveTo(...points[0]);
  points.slice(1).forEach(point => drawing.lineTo(...point));
  drawing.closePath();
  drawing.fillStyle = color;
  drawing.fill();
}

function point([x, y], label, dx, dy, handle = false) {
  drawing.beginPath();
  drawing.arc(x, y, handle ? 6 : 3, 0, Math.PI * 2);
  drawing.fillStyle = handle ? '#224a9b' : '#172b44';
  drawing.fill();
  drawing.font = 'italic 16px Georgia, serif';
  drawing.fillStyle = '#172b44';
  drawing.fillText(label, x + dx, y + dy);
}

function draw() {
  if (!drawing) return;
  const { width, viewHeight, A, B, C, D, H } = drawingPoints();
  if (width <= 0 || viewHeight <= 0) return;
  const ratio = window.devicePixelRatio || 1;
  const pixelsWide = Math.round(width * ratio);
  const pixelsHigh = Math.round(viewHeight * ratio);
  if (diagram.width !== pixelsWide || diagram.height !== pixelsHigh) {
    diagram.width = pixelsWide;
    diagram.height = pixelsHigh;
  }
  drawing.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawing.clearRect(0, 0, width, viewHeight);
  fillTriangle([A, B, D], '#d7e5fa');
  fillTriangle([A, D, C], '#f5dacd');
  strokePath([A, B, C, A], '#172b44', 2);
  strokePath([A, D], '#224a9b', 2);

  if (altitude.getAttribute('aria-pressed') === 'true') {
    strokePath([A, H], '#216451', 2, true);
    strokePath([[H[0], H[1] - 10], [H[0] + 10, H[1] - 10], [H[0] + 10, H[1]]], '#216451', 1.5);
    // When D reaches the foot of the altitude, the points share one marker.
    if (D[0] !== H[0]) point(H, 'H', -16, -6);
  }

  point(A, 'A', -5, -12);
  point(B, 'B', -12, 21);
  point(C, 'C', 4, 21);
  const coincides = D[0] === H[0] && altitude.getAttribute('aria-pressed') === 'true';
  point(D, coincides ? 'D = H' : 'D', coincides ? -20 : -5, 21, true);
}

function update() {
  const left = position.valueAsNumber;
  const right = base - left;
  const leftArea = left * height / 2;
  const rightArea = right * height / 2;
  const ratio = reduceRatio(left, right);
  labels['base-left'].textContent = left;
  labels['base-right'].textContent = right;
  labels['area-left'].textContent = leftArea;
  labels['area-right'].textContent = rightArea;
  labels['area-total'].textContent = leftArea + rightArea;
  labels['base-ratio'].textContent = ratio;
  labels['area-ratio'].textContent = ratio;
  position.setAttribute('aria-valuetext', 'BD ' + left + ', DC ' + right);
  draw();
}

function nearHandle(event) {
  const rect = diagram.getBoundingClientRect();
  const { D } = drawingPoints();
  return Math.hypot(event.clientX - rect.left - D[0], event.clientY - rect.top - D[1]) <= 18;
}

position.disabled = false;
altitude.disabled = !drawing;
position.addEventListener('input', update);
altitude.addEventListener('click', () => {
  const enabled = altitude.getAttribute('aria-pressed') === 'true';
  altitude.setAttribute('aria-pressed', String(!enabled));
  diagram.setAttribute('aria-label', enabled
    ? 'Треугольник ABC, разделённый отрезком AD на два треугольника. Точка D лежит на стороне BC.'
    : 'В треугольнике ABC проведены отрезок AD и общая высота AH к прямой BC.');
  draw();
});

diagram.addEventListener('pointerdown', event => {
  if (!drawing || !event.isPrimary || event.button !== 0 || !nearHandle(event)) return;
  activePointer = event.pointerId;
  diagram.setPointerCapture(event.pointerId);
  diagram.classList.add('dragging');
});

diagram.addEventListener('pointermove', event => {
  if (activePointer !== event.pointerId) {
    diagram.classList.toggle('drag-handle', nearHandle(event));
    return;
  }
  const rect = diagram.getBoundingClientRect();
  const { B, scale } = drawingPoints();
  const value = Math.round((event.clientX - rect.left - B[0]) / scale);
  position.value = Math.max(Number(position.min), Math.min(Number(position.max), value));
  update();
});

diagram.addEventListener('lostpointercapture', () => {
  activePointer = null;
  diagram.classList.remove('dragging');
});

new ResizeObserver(draw).observe(diagram);
update();
