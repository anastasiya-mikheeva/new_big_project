import * as THREE from "three";

const canvas = document.getElementById("planetCanvas");
const orbitFill = document.getElementById("orbitFill");
const orbitPercent = document.getElementById("orbitPercent");
const orbitLabel = document.getElementById("orbitLabel");
const panels = Array.from(document.querySelectorAll(".knowledge-panel"));
const spinHint = document.getElementById("spinHint");
const meteorLayer = document.getElementById("meteorLayer");
const constellation = document.getElementById("constellation");
const hero = document.getElementById("planetHero");

if (!canvas) {
  throw new Error("planetCanvas not found");
}

const CIRCUMFERENCE = 2 * Math.PI * 52;
const MAX_SPIN = Math.PI * 8;
const TEX = "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets";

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
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
camera.position.set(0, 0.2, 5.2);

const root = new THREE.Group();
root.position.y = -0.15;
scene.add(root);

// Lighting: sun + soft fill + rim
const ambient = new THREE.AmbientLight(0x223344, 0.35);
const sun = new THREE.DirectionalLight(0xfff2d8, 2.4);
sun.position.set(5.5, 2.2, 3.5);
const fill = new THREE.DirectionalLight(0x6ea8ff, 0.35);
fill.position.set(-4, -1, -2);
const greenRim = new THREE.PointLight(0x42e900, 0.45, 14);
greenRim.position.set(-3, 1.5, 4);
scene.add(ambient, sun, fill, greenRim);

const loader = new THREE.TextureLoader();
loader.crossOrigin = "anonymous";

function loadTex(url, colorSpace = THREE.SRGBColorSpace) {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = colorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

const planetRadius = 1.32;
const planetGroup = new THREE.Group();
root.add(planetGroup);

const planet = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius, 96, 96),
  new THREE.MeshPhongMaterial({
    color: 0x88aacc,
    shininess: 18,
    specular: new THREE.Color(0x333333),
  })
);
planetGroup.add(planet);

const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius * 1.015, 96, 96),
  new THREE.MeshPhongMaterial({
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    color: 0xffffff,
  })
);
planetGroup.add(clouds);

// Fresnel atmosphere
const atmosphereMat = new THREE.ShaderMaterial({
  uniforms: {
    glowColor: { value: new THREE.Color(0x6ecbff) },
    intensity: { value: 0.65 },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 world = modelMatrix * vec4(position, 1.0);
      vWorldPos = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: `
    uniform vec3 glowColor;
    uniform float intensity;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 3.2);
      gl_FragColor = vec4(glowColor, fresnel * intensity);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  side: THREE.BackSide,
  depthWrite: false,
});
const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius * 1.08, 64, 64),
  atmosphereMat
);
planetGroup.add(atmosphere);

// Soft outer halo
const halo = new THREE.Mesh(
  new THREE.SphereGeometry(planetRadius * 1.28, 64, 64),
  new THREE.MeshBasicMaterial({
    color: 0x42e900,
    transparent: true,
    opacity: 0.04,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
planetGroup.add(halo);

// Moon
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 48, 48),
  new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 0.9, metalness: 0.05 })
);
const moonPivot = new THREE.Group();
moon.position.set(2.75, 0.4, 0);
moonPivot.add(moon);
root.add(moonPivot);

// Satellite
const satPivot = new THREE.Group();
const satBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, 0.05, 0.05),
  new THREE.MeshStandardMaterial({ color: 0xddeeff, metalness: 0.7, roughness: 0.3, emissive: 0x224422, emissiveIntensity: 0.4 })
);
const panelGeo = new THREE.BoxGeometry(0.18, 0.01, 0.06);
const panelMat = new THREE.MeshStandardMaterial({ color: 0x1a3a6a, metalness: 0.6, roughness: 0.25, emissive: 0x113355, emissiveIntensity: 0.5 });
const wingL = new THREE.Mesh(panelGeo, panelMat);
const wingR = new THREE.Mesh(panelGeo, panelMat);
wingL.position.x = -0.14;
wingR.position.x = 0.14;
satBody.add(wingL, wingR);
satBody.position.set(1.95, 0, 0);
satPivot.add(satBody);
satPivot.rotation.z = 0.35;
root.add(satPivot);

// Orbit guide rings (subtle)
function makeOrbitRing(radius, opacity, tiltX, tiltZ) {
  const geo = new THREE.RingGeometry(radius - 0.01, radius + 0.01, 128);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x7bc96a,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = tiltX;
  mesh.rotation.z = tiltZ;
  root.add(mesh);
  return mesh;
}
const ringA = makeOrbitRing(1.95, 0.14, Math.PI / 2.2, 0.2);
const ringB = makeOrbitRing(2.3, 0.08, Math.PI / 2.5, -0.35);

// Stars
const starCount = 1400;
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i += 1) {
  const r = 8 + Math.random() * 40;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
  starPositions[i * 3 + 2] = r * Math.cos(phi);
  const warm = Math.random();
  starColors[i * 3] = warm > 0.7 ? 1 : 0.75;
  starColors[i * 3 + 1] = warm > 0.7 ? 0.92 : 1;
  starColors[i * 3 + 2] = warm > 0.7 ? 0.7 : 0.85;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
const stars = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
scene.add(stars);

// Load realistic textures
let texturesReady = false;
Promise.all([
  loadTex(`${TEX}/earth_atmos_2048.jpg`),
  loadTex(`${TEX}/earth_normal_2048.jpg`, THREE.NoColorSpace),
  loadTex(`${TEX}/earth_specular_2048.jpg`, THREE.NoColorSpace),
  loadTex(`${TEX}/earth_lights_2048.png`),
  loadTex(`${TEX}/earth_clouds_1024.png`),
  loadTex(`${TEX}/moon_1024.jpg`),
])
  .then(([map, normal, specular, lights, cloudMap, moonMap]) => {
    planet.material.dispose();
    planet.material = new THREE.MeshPhongMaterial({
      map,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      specularMap: specular,
      specular: new THREE.Color(0x222222),
      shininess: 15,
      emissiveMap: lights,
      emissive: new THREE.Color(0xffaa55),
      emissiveIntensity: 0.55,
    });
    clouds.material.map = cloudMap;
    clouds.material.needsUpdate = true;
    moon.material.map = moonMap;
    moon.material.needsUpdate = true;
    texturesReady = true;
  })
  .catch((err) => {
    console.warn("Planet textures failed, using fallback", err);
  });

let width = 0;
let height = 0;
let progress = 0;
let totalSpin = 0;
let targetSpinBoost = 0;
let autoSpin = 0.08;
let dragging = false;
let lastX = 0;
let lastY = 0;
let velX = 0;
let velY = 0;
let lastMeteor = 0;
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const camTarget = new THREE.Vector3(0, 0.2, 5.2);

function resize() {
  const parent = canvas.parentElement;
  width = parent.clientWidth;
  height = parent.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(height, 1);
  camera.updateProjectionMatrix();

  const isMobile = width < 860;
  // Desktop: planet in center band. Mobile: keep it under CTAs, above bottom cards.
  if (isMobile) {
    camTarget.z = 6.6;
    camTarget.y = 0.35;
    root.position.y = 0.45;
    planetGroup.scale.setScalar(0.9);
  } else {
    camTarget.z = 5.6;
    camTarget.y = 0.15;
    root.position.y = -0.2;
    planetGroup.scale.setScalar(1);
  }
  updateConstellation();
}

function setProgress(next) {
  const prev = progress;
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

  let latest = null;
  for (const panel of panels) {
    const need = Number(panel.dataset.unlock || 0);
    if (progress >= need) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add("is-visible"));
      if (!latest || need >= Number(latest.dataset.unlock || 0)) latest = panel;
    }
  }
  panels.forEach((p) => p.classList.toggle("is-latest", p === latest));

  // intensify glow as knowledge unlocks
  atmosphereMat.uniforms.intensity.value = 0.85 + (progress / 100) * 0.55;
  halo.material.opacity = 0.04 + (progress / 100) * 0.08;
  if (planet.material.emissiveIntensity != null) {
    planet.material.emissiveIntensity = 0.45 + (progress / 100) * 0.5;
  }

  if (progress >= 100) {
    hero?.classList.add("is-complete");
  }

  if (Math.floor(prev / 12) !== Math.floor(progress / 12)) {
    spawnMeteor();
  }

  updateConstellation();
}

function addSpin(amount) {
  totalSpin += Math.abs(amount);
  const next = (totalSpin / MAX_SPIN) * 100;
  if (next > progress) setProgress(next);
}

function spawnMeteor() {
  if (!meteorLayer) return;
  const el = document.createElement("div");
  el.className = "meteor";
  el.style.left = `${10 + Math.random() * 60}%`;
  el.style.top = `${5 + Math.random() * 35}%`;
  meteorLayer.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function railPoints(railId, heroRect) {
  const rail = document.getElementById(railId);
  if (!rail) return [];
  return Array.from(rail.querySelectorAll(".knowledge-panel.is-visible"))
    .filter((p) => !p.hidden)
    .map((p) => {
      const r = p.getBoundingClientRect();
      return {
        x: r.left + 10 - heroRect.left,
        y: r.top + r.height / 2 - heroRect.top,
      };
    });
}

function updateConstellation() {
  if (!constellation || width < 860) {
    if (constellation) constellation.innerHTML = "";
    return;
  }

  const heroRect = hero.getBoundingClientRect();
  constellation.setAttribute("viewBox", `0 0 ${heroRect.width} ${heroRect.height}`);

  const left = railPoints("railLeft", heroRect);
  const right = railPoints("railRight", heroRect);
  if (left.length + right.length < 2) {
    constellation.innerHTML = "";
    return;
  }

  let html = "";
  const drawChain = (points) => {
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      html += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
    }
    for (const p of points) {
      html += `<circle cx="${p.x}" cy="${p.y}" r="2.5" />`;
    }
  };
  drawChain(left);
  drawChain(right);
  constellation.innerHTML = html;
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

  // subtle camera parallax
  camera.position.x += (pointer.x * 0.18 - camera.position.x) * 0.04;
  camera.position.y += (camTarget.y + pointer.y * 0.1 - camera.position.y) * 0.04;

  if (!dragging) return;

  const dx = point.clientX - lastX;
  const dy = point.clientY - lastY;
  lastX = point.clientX;
  lastY = point.clientY;

  velX = dx * 0.005;
  velY = dy * 0.005;
  planetGroup.rotation.y += velX;
  planetGroup.rotation.x += velY;
  planetGroup.rotation.x = Math.max(-0.7, Math.min(0.7, planetGroup.rotation.x));
  addSpin(Math.hypot(velX, velY));
  targetSpinBoost = Math.min(0.4, targetSpinBoost + Math.hypot(dx, dy) * 0.0008);

  if (Math.hypot(dx, dy) > 28 && performance.now() - lastMeteor > 700) {
    spawnMeteor();
    lastMeteor = performance.now();
  }
}

function onPointerUp(event) {
  dragging = false;
  autoSpin = 0.08;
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

window.addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();
  const step = 0.12;
  if (e.key === "ArrowLeft") {
    planetGroup.rotation.y -= step;
    addSpin(step);
  }
  if (e.key === "ArrowRight") {
    planetGroup.rotation.y += step;
    addSpin(step);
  }
  if (e.key === "ArrowUp") {
    planetGroup.rotation.x -= step * 0.45;
    addSpin(step * 0.45);
  }
  if (e.key === "ArrowDown") {
    planetGroup.rotation.x += step * 0.45;
    addSpin(step * 0.45);
  }
});

spinHint?.addEventListener("click", () => {
  let burst = 0;
  const id = setInterval(() => {
    planetGroup.rotation.y += 0.09;
    addSpin(0.09);
    burst += 1;
    if (burst > 20) clearInterval(id);
  }, 30);
  spawnMeteor();
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (!dragging) {
    planetGroup.rotation.y += (autoSpin + targetSpinBoost) * dt;
    planetGroup.rotation.x += velY;
    velX *= 0.94;
    velY *= 0.94;
    planetGroup.rotation.y += velX;
    if (Math.abs(velX) + Math.abs(velY) > 0.0005) {
      addSpin(Math.abs(velX) + Math.abs(velY));
    }
    targetSpinBoost *= 0.97;
  }

  clouds.rotation.y = t * 0.025;
  moonPivot.rotation.y = t * 0.12;
  satPivot.rotation.y = -t * 0.55;
  satBody.rotation.y = t * 2.2;
  ringA.rotation.z = 0.2 + Math.sin(t * 0.15) * 0.05;
  ringB.rotation.z = -0.35 + Math.cos(t * 0.12) * 0.04;
  stars.rotation.y = t * 0.008;
  root.rotation.y = Math.sin(t * 0.12) * 0.02;

  // keep camera z soft-lerped
  camera.position.z += (camTarget.z - camera.position.z) * 0.05;
  camera.lookAt(0, root.position.y + 0.1, 0);

  // occasional ambient meteors
  if (t - lastMeteor / 1000 > 4.5 && Math.random() < 0.01) {
    spawnMeteor();
    lastMeteor = performance.now();
  }

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(planet);
  document.body.style.cursor = hits.length && !dragging ? "grab" : "";

  renderer.render(scene, camera);
}

window.addEventListener("resize", resize);
window.addEventListener("scroll", () => updateConstellation(), { passive: true });
resize();
setProgress(0);
animate();

// expose for debugging in headless checks
window.__planetReady = () => texturesReady;
