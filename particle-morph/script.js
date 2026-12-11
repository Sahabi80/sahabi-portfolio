// Morphing Particles To Text — Sahabi Khan
// Like the reference video: glowing purple-blue particles form a
// rotating sphere, then disperse and reassemble to spell text.
// Plain Canvas + requestAnimationFrame, no library, no backend.

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const input = document.getElementById('custom-text');
const animateBtn = document.getElementById('animate-btn');
const nextBtn = document.getElementById('next-btn');
const pauseBtn = document.getElementById('pause-btn');

// Purple-blue, like the video — no gold in the particles.
const COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#a78bfa', '#60a5fa', '#c7d2fe'];
const SEQUENCE = [
  { kind: 'sphere', label: 'sphere' },
  { kind: 'text', text: 'Sahabi Khan' },// Morphing Particles To Text — Sahabi Khan
// Like the reference video: glowing purple-blue particles form a
// rotating sphere, then disperse and reassemble to spell text.
// Plain Canvas + requestAnimationFrame, no library, no backend.

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const input = document.getElementById('custom-text');
const animateBtn = document.getElementById('animate-btn');
const nextBtn = document.getElementById('next-btn');
const pauseBtn = document.getElementById('pause-btn');

// Clean neon blue only — one colour, no mixed purple/white/gold.
const COLORS = ['#00e5ff'];
const SEQUENCE = [
  { kind: 'sphere', label: 'sphere' },
  { kind: 'text', text: 'Sahabi Khan' },
  { kind: 'text', text: 'CSE Student' },
  { kind: 'text', text: 'Python \u2022 C++ \u2022 Java' },
];

let W = 0, H = 0, dpr = 1;
let particles = [];
let stepIndex = 0;
let mode = 'sphere'; // 'sphere' | 'text'
let paused = false;
let cycleTimer = null;
let angle = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function particleCount() {
  return window.innerWidth < 560 ? 500 : 900;
}

function center() {
  return { x: W / 2, y: H * 0.52 };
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
  const r = Math.min(W, H) * 0.26;
  particles = [];
  for (let i = 0; i < n; i++) {
    // A random point on a 3D sphere, for the rotating-sphere step.
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: 0, vy: 0,
      tx: W / 2, ty: H / 2,
      sx: s * Math.cos(a) * r, sy: u * r, sz: s * Math.sin(a) * r,
      baseSize: 0.8 + Math.random() * 0.7,
      size: 0.8 + Math.random() * 0.7,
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
  off.height = Math.round(H * 0.5);
  const octx = off.getContext('2d');
  let size = Math.min(130, W / Math.max(text.length, 1) * 1.8);
  size = Math.max(36, size);
  octx.fillStyle = '#fff';
  octx.font = '700 ' + size + 'px Inter, system-ui, sans-serif';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(text, W / 2, off.height / 2);
  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const step = 7;
  const points = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (data[(y * off.width + x) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  return shuffle(points);
}

// morphToText(text): disperse the particles, then reassemble them
// into the given text over about 2 seconds.
function morphToText(text) {
  mode = 'text';
  const points = sampleTextPoints(text);
  const c = center();
  const top = c.y - H * 0.25;
  particles.forEach((p, i) => {
    const pt = points[i % points.length];
    p.tx = pt.x;
    p.ty = pt.y + top;
    // A little random kick so the text disperses first, like the video.
    p.vx += (Math.random() - 0.5) * 14;
    p.vy += (Math.random() - 0.5) * 14;
  });
  input.value = text;
}

function morphToSphere() {
  mode = 'sphere';
}

function applyStep(step, animate = true) {
  if (step.kind === 'sphere') morphToSphere();
  else morphToText(step.text);
  if (!animate) {
    // Snap: used on resize / reduced motion.
    for (const p of particles) { p.x = p.tx; p.y = p.ty; p.vx = 0; p.vy = 0; }
  }
}

function goTo(index) {
  stepIndex = (index + SEQUENCE.length) % SEQUENCE.length;
  applyStep(SEQUENCE[stepIndex]);
  restartCycle();
}

function restartCycle() {
  if (cycleTimer) clearInterval(cycleTimer);
  if (!paused) cycleTimer = setInterval(() => goTo(stepIndex + 1), 4500);
}

function drawParticle(p) {
  // Strong glow, like the video: soft halo + bright core, additive.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

function tick() {
  ctx.clearRect(0, 0, W, H);
  if (mode === 'sphere' && !paused) angle += 0.006;
  const c = center();
  const r = Math.min(W, H) * 0.26;
  for (const p of particles) {
    if (mode === 'sphere' && !paused) {
      // Rotate the 3D sphere around the Y axis, project to 2D.
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const rx = p.sx * cos - p.sz * sin;
      const rz = p.sx * sin + p.sz * cos;
      const scale = 1 + rz / (r * 2.2);
      p.tx = c.x + rx * scale;
      p.ty = c.y + p.sy * scale;
      p.size = Math.max(0.6, p.baseSize * scale);
    }
    if (!paused) {
      p.vx += (p.tx - p.x) * 0.045;
      p.vy += (p.ty - p.y) * 0.045;
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx;
      p.y += p.vy;
    }
    drawParticle(p);
  }
  requestAnimationFrame(tick);
}

function animateCustom() {
  const text = input.value.trim();
  if (!text) return;
  morphToText(text);
  restartCycle();
}

animateBtn.addEventListener('click', animateCustom);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') animateCustom(); });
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
  applyStep(SEQUENCE[1], false);
  for (const p of particles) drawParticle(p);
} else {
  restartCycle();
  requestAnimationFrame(tick);
}

  { kind: 'text', text: 'CSE Student' },
  { kind: 'text', text: 'Python \u2022 C++ \u2022 Java' },
];

let W = 0, H = 0, dpr = 1;
let particles = [];
let stepIndex = 0;
let mode = 'sphere'; // 'sphere' | 'text'
let paused = false;
let cycleTimer = null;
let angle = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function particleCount() {
  return window.innerWidth < 560 ? 600 : 1200;
}

function center() {
  return { x: W / 2, y: H * 0.52 };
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
  const r = Math.min(W, H) * 0.26;
  particles = [];
  for (let i = 0; i < n; i++) {
    // A random point on a 3D sphere, for the rotating-sphere step.
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: 0, vy: 0,
      tx: W / 2, ty: H / 2,
      sx: s * Math.cos(a) * r, sy: u * r, sz: s * Math.sin(a) * r,
      baseSize: 0.9 + Math.random() * 0.9,
      size: 0.9 + Math.random() * 0.9,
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
  off.height = Math.round(H * 0.5);
  const octx = off.getContext('2d');
  let size = Math.min(130, W / Math.max(text.length, 1) * 1.8);
  size = Math.max(36, size);
  octx.fillStyle = '#fff';
  octx.font = '700 ' + size + 'px Inter, system-ui, sans-serif';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(text, W / 2, off.height / 2);
  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const step = 6;
  const points = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (data[(y * off.width + x) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  return shuffle(points);
}

// morphToText(text): disperse the particles, then reassemble them
// into the given text over about 2 seconds.
function morphToText(text) {
  mode = 'text';
  const points = sampleTextPoints(text);
  const c = center();
  const top = c.y - H * 0.25;
  particles.forEach((p, i) => {
    const pt = points[i % points.length];
    p.tx = pt.x;
    p.ty = pt.y + top;
    // A little random kick so the text disperses first, like the video.
    p.vx += (Math.random() - 0.5) * 14;
    p.vy += (Math.random() - 0.5) * 14;
  });
  input.value = text;
}

function morphToSphere() {
  mode = 'sphere';
}

function applyStep(step, animate = true) {
  if (step.kind === 'sphere') morphToSphere();
  else morphToText(step.text);
  if (!animate) {
    // Snap: used on resize / reduced motion.
    for (const p of particles) { p.x = p.tx; p.y = p.ty; p.vx = 0; p.vy = 0; }
  }
}

function goTo(index) {
  stepIndex = (index + SEQUENCE.length) % SEQUENCE.length;
  applyStep(SEQUENCE[stepIndex]);
  restartCycle();
}

function restartCycle() {
  if (cycleTimer) clearInterval(cycleTimer);
  if (!paused) cycleTimer = setInterval(() => goTo(stepIndex + 1), 4500);
}

function drawParticle(p) {
  // Strong glow, like the video: soft halo + bright core, additive.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

function tick() {
  ctx.clearRect(0, 0, W, H);
  if (mode === 'sphere' && !paused) angle += 0.006;
  const c = center();
  const r = Math.min(W, H) * 0.26;
  for (const p of particles) {
    if (mode === 'sphere' && !paused) {
      // Rotate the 3D sphere around the Y axis, project to 2D.
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const rx = p.sx * cos - p.sz * sin;
      const rz = p.sx * sin + p.sz * cos;
      const scale = 1 + rz / (r * 2.2);
      p.tx = c.x + rx * scale;
      p.ty = c.y + p.sy * scale;
      p.size = Math.max(0.6, p.baseSize * scale);
    }
    if (!paused) {
      p.vx += (p.tx - p.x) * 0.045;
      p.vy += (p.ty - p.y) * 0.045;
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx;
      p.y += p.vy;
    }
    drawParticle(p);
  }
  requestAnimationFrame(tick);
}

function animateCustom() {
  const text = input.value.trim();
  if (!text) return;
  morphToText(text);
  restartCycle();
}

animateBtn.addEventListener('click', animateCustom);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') animateCustom(); });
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
  applyStep(SEQUENCE[1], false);
  for (const p of particles) drawParticle(p);
} else {
  restartCycle();
  requestAnimationFrame(tick);
}
