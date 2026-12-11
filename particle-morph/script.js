// Particle Morph Demo — Sahabi Khan
// Canvas particles morph: sphere -> "Sahabi Khan" -> "CSE Student"
// -> "Python • C++ • Java", plus any text the visitor types.
// No library needed: plain Canvas + requestAnimationFrame.

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const labelEl = document.getElementById('current-label');
const form = document.getElementById('morph-form');
const input = document.getElementById('custom-text');
const nextBtn = document.getElementById('next-btn');
const pauseBtn = document.getElementById('pause-btn');

const COLORS = ['#a78bfa', '#c4b5fd', '#f5c542', '#ffffff'];
const SEQUENCE = [
  { kind: 'sphere', label: 'Particle Sphere' },
  { kind: 'text', text: 'Sahabi Khan', label: 'Sahabi Khan' },
  { kind: 'text', text: 'CSE Student', label: 'CSE Student' },
  { kind: 'text', text: 'Python \u2022 C++ \u2022 Java', label: 'Python \u2022 C++ \u2022 Java' },
];

let W = 0, H = 0, dpr = 1;
let particles = [];
let stepIndex = 0;
let paused = false;
let cycleTimer = null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function particleCount() {
  // Fewer particles on small screens so phones stay smooth.
  return window.innerWidth < 560 ? 420 : 950;
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (particles.length === 0) createParticles();
  applyStep(SEQUENCE[stepIndex], false);
}

function createParticles() {
  const n = particleCount();
  particles = [];
  for (let i = 0; i < n; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: 0, vy: 0,
      tx: W / 2, ty: H / 2,
      size: 1.4 + Math.random() * 1.6,
      color: COLORS[i % COLORS.length],
    });
  }
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sampleTextPoints(text) {
  const off = document.createElement('canvas');
  off.width = W;
  off.height = Math.round(H * 0.55);
  const octx = off.getContext('2d');
  // Shrink the font for long text so it always fits.
  let size = Math.min(120, W / Math.max(text.length, 1) * 1.7);
  size = Math.max(34, size);
  octx.fillStyle = '#fff';
  octx.font = '700 ' + size + 'px Inter, system-ui, sans-serif';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(text, W / 2, off.height / 2);
  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const step = 5;
  const points = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (data[(y * off.width + x) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  return shuffle(points);
}

function sampleSpherePoints() {
  const cx = W / 2, cy = H * 0.70;
  const r = Math.min(W, H) * 0.23;
  const points = [];
  for (let i = 0; i < particles.length; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = r * Math.sqrt(Math.random());
    points.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.9 });
  }
  return points;
}

function applyStep(step, animate = true) {
  const cy = H * 0.70;
  const points = step.kind === 'sphere' ? sampleSpherePoints() : sampleTextPoints(step.text);
  // Text points come from a canvas H*0.55 tall, so shift them so their
  // centre sits at cy, below the top panel.
  const top = step.kind === 'sphere' ? cy - Math.min(W, H) * 0.23 : cy - H * 0.275;
  particles.forEach((p, i) => {
    const pt = points[i % points.length];
    // Text points are measured from the top of the offscreen canvas;
    // shift them down so they sit in the middle of the screen.
    p.tx = pt.x;
    p.ty = step.kind === 'sphere' ? pt.y : pt.y + top;
    if (!animate) { p.x = p.tx; p.y = p.ty; p.vx = 0; p.vy = 0; }
  });
  labelEl.textContent = step.label;
}

function goTo(index) {
  stepIndex = (index + SEQUENCE.length) % SEQUENCE.length;
  applyStep(SEQUENCE[stepIndex]);
  restartCycle();
}

function restartCycle() {
  if (cycleTimer) clearInterval(cycleTimer);
  if (!paused) cycleTimer = setInterval(() => goTo(stepIndex + 1), 4000);
}

function drawParticle(p) {
  // Glow: a soft halo first, then the bright core, blended additively
  // like in the reference video.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

function tick() {
  ctx.clearRect(0, 0, W, H);
  for (const p of particles) {
    if (!paused) {
      p.vx += (p.tx - p.x) * 0.02;
      p.vy += (p.ty - p.y) * 0.02;
      p.vx *= 0.86;
      p.vy *= 0.86;
      p.x += p.vx;
      p.y += p.vy;
    }
    drawParticle(p);
  }
  requestAnimationFrame(tick);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  applyStep({ kind: 'text', text, label: text });
  input.value = '';
  restartCycle();
});

nextBtn.addEventListener('click', () => goTo(stepIndex + 1));

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Play' : 'Pause';
  if (!paused) restartCycle();
  else if (cycleTimer) clearInterval(cycleTimer);
});

window.addEventListener('resize', resize);

resize();
if (reducedMotion) {
  // Static frame only, no looping animation.
  applyStep(SEQUENCE[1], false);
  for (const p of particles) drawParticle(p);
} else {
  restartCycle();
  requestAnimationFrame(tick);
}
