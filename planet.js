import * as THREE from "three";

const canvas = document.getElementById("planetCanvas");
const orbitFill = document.getElementById("orbitFill");
const orbitPercent = document.getElementById("orbitPercent");
const orbitLabel = document.getElementById("orbitLabel");
const panels = Array.from(document.querySelectorAll(".knowledge-panel"));
const spinHint = document.getElementById("spinHint");

if (!canvas) {
  throw new Error("planetCanvas not found");
}

const CIRCUMFERENCE = 2 * Math.PI * 52;
const MAX_SPIN = Math.PI * 8; // ~4 full turns unlocks everything

const labels = [
  { at: 0, text: "Начните вращение" },
  { at: 8, text: "Планета оживает…" },
  { at: 20, text: "Открываются категории" },
  { at: 44, text: "Знания набирают силу" },
  { at: 68, text: "Появляются ИИ-инструменты" },
  { at: 92, text: "Манифест раскрыт" },
  { at: 100, text: "Вся карта знаний открыта" },
];

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
  failIfMajorPerformanceCaveat: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x040806, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 0.15, 4.2);

const root = new THREE.Group();
scene.add(root);

const ambient = new THREE.AmbientLight(0x6f9a72, 0.55);
const key = new THREE.DirectionalLight(0xcaffb0, 1.35);
key.position.set(4, 3, 5);
const rim = new THREE.DirectionalLight(0x00fabb, 0.55);
rim.position.set(-4, -1, -3);
const fill = new THREE.PointLight(0x42e900, 0.8, 12);
fill.position.set(-2.5, 1.5, 3);
scene.add(ambient, key, rim, fill);

function createPlanetTexture() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  const grd = ctx.createLinearGradient(0, 0, size, size);
  grd.addColorStop(0, "#07160e");
  grd.addColorStop(0.45, "#0f2a1a");
  grd.addColorStop(1, "#0a1c12");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);

  // deep oceans
  ctx.fillStyle = "rgba(4, 28, 40, 0.45)";
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * size,
      Math.random() * size,
      80 + Math.random() * 180,
      50 + Math.random() * 120,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // continents
  for (let i = 0; i < 36; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 50 + Math.random() * 140;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${55 + Math.random() * 90}, ${170 + Math.random() * 70}, ${55 + Math.random() * 50}, 0.95)`);
    g.addColorStop(0.55, `rgba(30, 110, 50, 0.55)`);
    g.addColorStop(1, "rgba(20, 60, 30, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.55 + Math.random() * 0.6), Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // city lights / knowledge nodes
  ctx.fillStyle = "rgba(180, 255, 140, 0.85)";
  for (let i = 0; i < 220; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * 1.8 + 0.4;
    ctx.globalAlpha = 0.35 + Math.random() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // atmosphere haze bands
  ctx.strokeStyle = "rgba(0, 250, 187, 0.08)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.ellipse(size / 2, size / 2, size * 0.35 + i * 20, size * 0.18 + i * 8, 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createBumpTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#777";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i += 1) {
    const v = 80 + Math.floor(Math.random() * 120);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 6, 2 + Math.random() * 6);
  }
  return new THREE.CanvasTexture(c);
}

const planetTexture = createPlanetTexture();
const bumpTexture = createBumpTexture();

const planet = new THREE.Mesh(
  new THREE.SphereGeometry(1.35, 96, 96),
  new THREE.MeshStandardMaterial({
    map: planetTexture,
    bumpMap: bumpTexture,
    bumpScale: 0.045,
    roughness: 0.55,
    metalness: 0.18,
    emissive: new THREE.Color(0x145228),
    emissiveMap: planetTexture,
    emissiveIntensity: 0.55,
  })
);
root.add(planet);

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.46, 64, 64),
  new THREE.MeshBasicMaterial({
    color: 0x42e900,
    transparent: true,
    opacity: 0.14,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
root.add(atmosphere);

const glow = new THREE.Mesh(
  new THREE.SphereGeometry(1.62, 64, 64),
  new THREE.MeshBasicMaterial({
    color: 0x00fabb,
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
root.add(glow);

// orbital ring
const ringGeo = new THREE.RingGeometry(1.85, 2.15, 128);
const ringMat = new THREE.MeshBasicMaterial({
  color: 0x7bc96a,
  transparent: true,
  opacity: 0.28,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2.5;
ring.rotation.y = 0.35;
root.add(ring);

// particle field
const starCount = 900;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i += 1) {
  const r = 6 + Math.random() * 14;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
  starPositions[i * 3 + 2] = r * Math.cos(phi);
}
const stars = new THREE.Points(
  new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPositions, 3)),
  new THREE.PointsMaterial({
    color: 0xc8ffb8,
    size: 0.035,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
scene.add(stars);

// floating knowledge nodes around planet
const nodeGroup = new THREE.Group();
root.add(nodeGroup);
const nodeMats = [];
for (let i = 0; i < 12; i += 1) {
  const mat = new THREE.MeshBasicMaterial({
    color: i % 2 ? 0x42e900 : 0x00fabb,
    transparent: true,
    opacity: 0.15,
  });
  nodeMats.push(mat);
  const node = new THREE.Mesh(new THREE.SphereGeometry(0.035 + Math.random() * 0.03, 12, 12), mat);
  const a = (i / 12) * Math.PI * 2;
  node.position.set(Math.cos(a) * 1.85, Math.sin(a * 1.7) * 0.55, Math.sin(a) * 1.85);
  node.userData.speed = 0.2 + Math.random() * 0.4;
  node.userData.base = node.position.clone();
  nodeGroup.add(node);
}

let width = 0;
let height = 0;
let progress = 0;
let totalSpin = 0;
let targetSpinBoost = 0;
let autoSpin = 0.12;
let dragging = false;
let lastX = 0;
let lastY = 0;
let velX = 0;
let velY = 0;
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

function resize() {
  const parent = canvas.parentElement;
  width = parent.clientWidth;
  height = parent.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(height, 1);
  camera.updateProjectionMatrix();

  // keep planet readable on mobile
  const isMobile = width < 700;
  camera.position.z = isMobile ? 5.1 : 4.2;
  root.position.y = isMobile ? -0.15 : 0.05;
}

function setProgress(next) {
  progress = Math.max(0, Math.min(100, next));
  const offset = CIRCUMFERENCE * (1 - progress / 100);
  orbitFill.style.strokeDasharray = String(CIRCUMFERENCE);
  orbitFill.style.strokeDashoffset = String(offset);
  orbitPercent.textContent = String(Math.round(progress));

  let label = labels[0].text;
  for (const item of labels) {
    if (progress >= item.at) label = item.text;
  }
  orbitLabel.textContent = label;

  for (const panel of panels) {
    const need = Number(panel.dataset.unlock || 0);
    if (progress >= need) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add("is-visible"));
    }
  }

  // brighten planet as more is unlocked
  planet.material.emissiveIntensity = 0.35 + (progress / 100) * 0.55;
  atmosphere.material.opacity = 0.09 + (progress / 100) * 0.1;
  for (const mat of nodeMats) {
    mat.opacity = 0.15 + (progress / 100) * 0.55;
  }
}

function addSpin(amount) {
  totalSpin += Math.abs(amount);
  const next = (totalSpin / MAX_SPIN) * 100;
  if (next > progress) setProgress(next);
}

function onPointerDown(event) {
  dragging = true;
  const point = event.touches ? event.touches[0] : event;
  lastX = point.clientX;
  lastY = point.clientY;
  velX = 0;
  velY = 0;
  autoSpin = 0.02;
  canvas.setPointerCapture?.(event.pointerId);
}

function onPointerMove(event) {
  const point = event.touches ? event.touches[0] : event;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((point.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((point.clientY - rect.top) / rect.height) * 2 + 1;

  if (!dragging) return;

  const dx = point.clientX - lastX;
  const dy = point.clientY - lastY;
  lastX = point.clientX;
  lastY = point.clientY;

  velX = dx * 0.005;
  velY = dy * 0.005;
  planet.rotation.y += velX;
  planet.rotation.x += velY;
  planet.rotation.x = Math.max(-0.9, Math.min(0.9, planet.rotation.x));
  addSpin(Math.hypot(velX, velY));
  targetSpinBoost = Math.min(0.35, targetSpinBoost + Math.hypot(dx, dy) * 0.0008);
}

function onPointerUp(event) {
  dragging = false;
  autoSpin = 0.12;
  if (event.pointerId != null) {
    canvas.releasePointerCapture?.(event.pointerId);
  }
}

canvas.addEventListener("pointerdown", onPointerDown);
canvas.addEventListener("pointermove", onPointerMove);
canvas.addEventListener("pointerup", onPointerUp);
canvas.addEventListener("pointercancel", onPointerUp);
canvas.addEventListener("pointerleave", () => {
  if (!dragging) return;
  dragging = false;
});

// keyboard accessibility: arrow keys spin
window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    const step = 0.12;
    if (e.key === "ArrowLeft") {
      planet.rotation.y -= step;
      addSpin(step);
    }
    if (e.key === "ArrowRight") {
      planet.rotation.y += step;
      addSpin(step);
    }
    if (e.key === "ArrowUp") {
      planet.rotation.x -= step * 0.5;
      addSpin(step * 0.5);
    }
    if (e.key === "ArrowDown") {
      planet.rotation.x += step * 0.5;
      addSpin(step * 0.5);
    }
  }
});

spinHint?.addEventListener("click", () => {
  // gentle auto demo spin burst
  let burst = 0;
  const id = setInterval(() => {
    planet.rotation.y += 0.08;
    addSpin(0.08);
    burst += 1;
    if (burst > 18) clearInterval(id);
  }, 30);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (!dragging) {
    // Visual idle spin does not unlock panels — only user interaction does.
    planet.rotation.y += (autoSpin + targetSpinBoost) * dt;
    planet.rotation.x += velY;
    velX *= 0.94;
    velY *= 0.94;
    planet.rotation.y += velX;
    // Inertia from a real drag still counts as "spinning".
    if (Math.abs(velX) + Math.abs(velY) > 0.0005) {
      addSpin(Math.abs(velX) + Math.abs(velY));
    }
    targetSpinBoost *= 0.97;
  }

  ring.rotation.z = t * 0.12;
  atmosphere.rotation.y = -t * 0.05;
  stars.rotation.y = t * 0.01;
  root.rotation.y = Math.sin(t * 0.15) * 0.03;
  root.position.y += Math.sin(t * 0.8) * 0.0003;

  for (const node of nodeGroup.children) {
    const s = node.userData.speed;
    node.position.x = node.userData.base.x * Math.cos(t * s) - node.userData.base.z * Math.sin(t * s);
    node.position.z = node.userData.base.z * Math.cos(t * s) + node.userData.base.x * Math.sin(t * s);
    node.position.y = node.userData.base.y + Math.sin(t * s * 2) * 0.08;
  }

  // subtle hover highlight
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(planet);
  document.body.style.cursor = hits.length && !dragging ? "grab" : "";

  renderer.render(scene, camera);
}

window.addEventListener("resize", resize);
resize();
setProgress(0);
animate();
