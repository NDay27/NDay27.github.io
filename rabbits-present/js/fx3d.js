// The 3D layer behind the scenes: the owner's real shop photos as trading cards
// that drift, fan out or step aside by scene, warm dust in the air, and the
// proposal shown as a graded card in a glass case. It only draws. Every number on
// the slab arrives as finished text from app.js through updateSlab().

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAN = Math.tan((20 * Math.PI) / 180); // half of the camera's 40 degree view
const TAU = Math.PI * 2;
const CARD_W = 1.43;
const CARD_H = 2.0;
const DUST = 1400;

// How the cards, the dust and the camera behave on each scene. dens -1 means the
// dust follows the budget the owner picks.
const MODES = {
  open: { kind: 'drift', amp: 1, dens: 0.55, camZ: 10, dim: 1 },
  hello: { kind: 'fan', amp: 0.55, dens: 0.35, camZ: 10, dim: 1 },
  today: { kind: 'drift', amp: 0.55, dens: 0.3, camZ: 10.6, dim: 0.5 },
  how: { kind: 'drift', amp: 0.55, dens: 0.3, camZ: 10.6, dim: 0.5 },
  ads: { kind: 'hide', amp: 0.55, dens: 0.15, camZ: 10, dim: 0.5 },
  site: { kind: 'hide', amp: 0.55, dens: 0.15, camZ: 10, dim: 0.5 },
  budget: { kind: 'drift', amp: 0.4, dens: -1, camZ: 10, dim: 0.42 },
  plan: { kind: 'drift', amp: 0.45, dens: 0.3, camZ: 10.4, dim: 0.45 },
  proposal: { kind: 'hide', amp: 0.45, dens: 0.45, camZ: 10, dim: 0.45, slab: true },
};
// On a tall or narrow screen the text fills the width, so the fan becomes a drift.
const PORTRAIT_HELLO = { kind: 'drift', amp: 0.55, dens: 0.35, camZ: 10, dim: 0.45 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// The angle equal to `raw` (give or take whole turns) that is closest to `cur`.
const near = (raw, cur) => raw + Math.round((cur - raw) / TAU) * TAU;

/* ---------- Canvas drawing ---------- */
function rr(x, l, t, w, h, r) {
  x.beginPath();
  x.moveTo(l + r, t);
  x.arcTo(l + w, t, l + w, t + h, r);
  x.arcTo(l + w, t + h, l, t + h, r);
  x.arcTo(l, t + h, l, t, r);
  x.arcTo(l, t, l + w, t, r);
  x.closePath();
}

function fitFont(x, text, weight, size, family, max) {
  let s = size;
  x.font = `${weight} ${s}px ${family}`;
  while (s > 12 && x.measureText(text).width > max) {
    s -= 2;
    x.font = `${weight} ${s}px ${family}`;
  }
  return s;
}

function cover(x, img, l, t, w, h) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const s = Math.max(w / iw, h / ih);
  x.drawImage(img, l + (w - iw * s) / 2, t + (h - ih * s) / 2, iw * s, ih * s);
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function spaced(x, px) {
  if ('letterSpacing' in x) x.letterSpacing = `${px}px`;
}

function drawFront(img, label) {
  const [c, x] = makeCanvas(512, 716);
  rr(x, 0, 0, 512, 716, 28);
  x.fillStyle = '#f3ede2';
  x.fill();
  x.save();
  rr(x, 22, 22, 468, 538, 12);
  x.clip();
  if (img) cover(x, img, 22, 22, 468, 538);
  else {
    x.fillStyle = '#2a231e';
    x.fillRect(22, 22, 468, 538);
  }
  x.restore();
  rr(x, 22, 572, 468, 122, 12);
  x.fillStyle = '#c8202a';
  x.fill();
  const t = label.toUpperCase();
  spaced(x, 1);
  fitFont(x, t, 400, 58, 'Anton', 430);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(t, 256, 636);
  return c;
}

function drawBack() {
  const [c, x] = makeCanvas(512, 716);
  rr(x, 0, 0, 512, 716, 28);
  x.fillStyle = '#c8202a';
  x.fill();
  rr(x, 26, 26, 460, 664, 18);
  x.strokeStyle = '#f3ede2';
  x.lineWidth = 6;
  x.stroke();
  x.fillStyle = '#f3ede2';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  fitFont(x, "Rabbit's", 400, 120, 'Yellowtail', 400);
  x.fillText("Rabbit's", 256, 340);
  spaced(x, 4);
  x.font = '600 26px Inter';
  x.fillText('SPORTS CARDS · MORTON', 256, 440);
  return c;
}

const loadImg = (src) => new Promise((res) => {
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => res(im);
  im.onerror = () => res(null);
  im.src = src;
});

const fontsReady = () => {
  if (!document.fonts?.load) return Promise.resolve();
  const all = Promise.all(['400 58px Anton', '400 120px Yellowtail', '600 36px Inter', '800 30px Inter']
    .map((f) => document.fonts.load(f).catch(() => null)));
  return Promise.race([all, new Promise((r) => { setTimeout(r, 4000); })]);
};

/* ---------- Dust shaders (raw sRGB colors in, raw colors out) ---------- */
const DUST_VS = `
uniform float uTime; uniform float uDensity; uniform float uPx;
attribute float aSeed; attribute float aSpeed; attribute float aSize; attribute float aHot;
varying float vA; varying float vHot;
void main() {
  vec3 p = position;
  p.y = mod(p.y + 8.0 + uTime * aSpeed, 16.0) - 8.0;
  p.x += sin(uTime * 0.3 + aSeed * 20.0) * 0.3;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx * (60.0 / -mv.z) * step(aSeed, uDensity);
  vA = 0.35 + 0.65 * fract(aSeed * 7.0);
  vHot = aHot;
}`;
const DUST_FS = `
uniform float uFade; uniform vec3 uColor; uniform vec3 uHot;
varying float vA; varying float vHot;
void main() {
  float a = (1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5))) * vA * uFade * 0.55;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(uColor, uHot, vHot), a);
}`;

export function createWorld(canvas, { cards: CARDS = [], reduced = false, onLost } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;

  let W = innerWidth;
  let H = innerHeight;
  let portrait = H > W || W <= 860;
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c0b0a, 10, 26);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(renderer);
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();
  room.dispose();

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 60);
  camera.position.set(0, 0, 10);

  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };

  /* ---------- Cards ---------- */
  const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
  const cards = CARDS.map((c, i) => {
    const g = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ alphaTest: 0.5, toneMapped: false });
    const bm = new THREE.MeshBasicMaterial({ alphaTest: 0.5, toneMapped: false });
    const front = new THREE.Mesh(cardGeo, fm);
    const back = new THREE.Mesh(cardGeo, bm);
    back.rotation.y = Math.PI;
    back.position.z = -0.002;
    g.add(front, back);
    g.position.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, -26);
    g.rotation.y = Math.PI;
    g.visible = false;
    scene.add(g);
    return { g, fm, bm, src: c.src, label: c.label, i };
  });
  let cardsReady = false;
  let dim = 1;

  /* ---------- Dust ---------- */
  const dGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(DUST * 3);
  const seed = new Float32Array(DUST);
  const speed = new Float32Array(DUST);
  const size = new Float32Array(DUST);
  const hot = new Float32Array(DUST);
  for (let i = 0; i < DUST; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 22;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 2] = -2 - Math.random() * 14;
    seed[i] = Math.random();
    speed[i] = 0.15 + Math.random() * 0.35;
    size[i] = 0.6 + Math.random() * 1.6;
    hot[i] = Math.random() < 0.14 ? 1 : 0;
  }
  dGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  dGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
  dGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  dGeo.setAttribute('aHot', new THREE.BufferAttribute(hot, 1));
  const uniforms = {
    uTime: { value: 0 },
    uDensity: { value: 0 },
    uFade: { value: 0 },
    uPx: { value: 1 },
    uColor: { value: new THREE.Vector3(0xf3 / 255, 0xed / 255, 0xe2 / 255) },
    uHot: { value: new THREE.Vector3(0xde / 255, 0x2f / 255, 0x39 / 255) },
  };
  const dust = new THREE.Points(dGeo, new THREE.ShaderMaterial({
    uniforms, vertexShader: DUST_VS, fragmentShader: DUST_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  dust.frustumCulled = false;
  scene.add(dust);
  let dens = 0;
  let budgetDens = 0.3;

  /* ---------- The graded slab (proposal) ---------- */
  const slab = new THREE.Group();
  slab.visible = false;
  scene.add(slab);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x111111, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const shell = new THREE.Mesh(new RoundedBoxGeometry(2.4, 3.6, 0.28, 6, 0.12), shellMat);
  shell.renderOrder = 2;
  const inner = (geo, opts) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, ...opts }));
  const backing = inner(new THREE.PlaneGeometry(2.2, 3.4), { color: 0x141110, side: THREE.DoubleSide });
  const [labelC, labelX] = makeCanvas(1024, 464);
  const labelTex = tex(labelC);
  const label = inner(new THREE.PlaneGeometry(2.16, 0.98), { map: labelTex });
  label.position.set(0, 1.18, 0.06);
  const photo = inner(new THREE.PlaneGeometry(1.86, 2.3), {});
  photo.position.set(0, -0.46, 0.06);
  const backFace = inner(new THREE.PlaneGeometry(2.0, 2.8), {});
  backFace.position.z = -0.06;
  backFace.rotation.y = Math.PI;
  slab.add(backing, label, photo, backFace, shell);
  const innerMats = [backing.material, label.material, photo.material, backFace.material];
  let slabReady = false;
  let fontsOk = false;
  let pendingLabel = null;
  let lastLabel = null;
  let slabT = 0;
  let ang = 0;
  let w = 0;
  let grabbed = false;
  const lay = { x: 0, y: 0, s: 1, ok: false };
  const layT = { x: 0, y: 0, s: 1 };
  let laySnap = true;

  function drawLabel(d) {
    if (!fontsOk) { pendingLabel = d; return; }
    const x = labelX;
    const LW = 1024;
    const LH = 464;
    x.clearRect(0, 0, LW, LH);
    x.fillStyle = '#f7f3ea';
    x.fillRect(0, 0, LW, LH);
    x.strokeStyle = '#c8202a';
    x.lineWidth = 10;
    x.strokeRect(5, 5, LW - 10, LH - 10);
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    spaced(x, 3);
    x.fillStyle = '#c8202a';
    x.font = '800 30px Inter';
    x.fillText("RABBIT'S SPORTS CARDS", 44, 72);
    spaced(x, 0);
    x.fillStyle = '#141414';
    fitFont(x, d.planLine, 400, 64, 'Anton', 620);
    x.fillText(d.planLine, 44, 160);
    x.font = '600 36px Inter';
    x.fillText(`${d.day} of ad money`, 44, 236);
    x.fillStyle = '#5b564e';
    x.fillText(`Then ${d.after} a month`, 44, 292);
    spaced(x, 3);
    x.fillStyle = '#c8202a';
    x.font = '800 24px Inter';
    x.fillText('NOLAN DAY STUDIO PROPOSAL', 44, 404);
    rr(x, 700, 40, 290, 384, 14);
    x.fill();
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.font = '800 30px Inter';
    x.fillText('FIRST MONTH', 845, 120);
    spaced(x, 0);
    fitFont(x, d.first, 400, 120, 'Anton', 250);
    x.fillText(d.first, 845, 270);
    x.font = '600 26px Inter';
    x.fillText('incl. ad money', 845, 340);
    labelTex.needsUpdate = true;
    lastLabel = { ...d };
    pendingLabel = null;
  }

  /* ---------- Layout from the page ---------- */
  const fan = { cx: 2.5, cy: -0.15, R: 5.2, s: 1.25, ry: -0.22 };

  function layoutFan() {
    const col = document.querySelector('.hello-col');
    const r = col?.getBoundingClientRect();
    const right = r && r.width ? r.right : W * 0.5;
    if (r && !r.width && fan.set) return;
    fan.set = !!(r && r.width);
    const hh0 = TAN * 10;
    const hw0 = hh0 * (W / H);
    const avail = ((W - right) / W) * 2 * hw0;
    const R = 5.2;
    const s = 1.25;
    const e = R * Math.sin(0.39) + (CARD_W / 2) * s;
    const k = Math.min(1, (avail * 0.9) / (2 * e));
    fan.cx = (((right + W) / 2 / W) * 2 - 1) * hw0;
    fan.cy = -0.15;
    fan.R = R * k;
    fan.s = s * k;
  }

  function layoutSlab() {
    const z = document.querySelector('.slab-hit');
    const r = z?.getBoundingClientRect();
    if (!r || !r.width || !r.height) { lay.ok = false; laySnap = true; return; }
    const hh0 = TAN * 10;
    const hw0 = hh0 * (W / H);
    layT.x = (((r.left + r.width / 2) / W) * 2 - 1) * hw0;
    layT.y = -(((r.top + r.height / 2) / H) * 2 - 1) * hh0;
    const zh = (r.height / H) * 2 * hh0;
    const zw = (r.width / W) * 2 * hw0;
    layT.s = Math.min((zh * 0.8) / 3.6, (zw * 0.8) / 2.4);
    if (laySnap || !lay.ok) { lay.x = layT.x; lay.y = layT.y; lay.s = layT.s; laySnap = false; }
    lay.ok = true;
  }

  /* ---------- Loading: fonts, the shop photos, then textures ---------- */
  const counterSrc = CARDS.find((c) => c.n === 'counter')?.src || CARDS[0]?.src;
  Promise.all([fontsReady(), Promise.all(cards.map((c) => loadImg(c.src))), counterSrc ? loadImg(counterSrc) : null])
    .then(([, imgs, counter]) => {
      if (dead) return;
      fontsOk = true;
      const backTex = tex(drawBack());
      cards.forEach((c, i) => {
        c.fm.map = tex(drawFront(imgs[i], c.label));
        c.bm.map = backTex;
        c.fm.needsUpdate = true;
        c.bm.needsUpdate = true;
        c.g.visible = true;
      });
      cardsReady = cards.length > 0;
      backFace.material.map = backTex;
      backFace.material.needsUpdate = true;
      if (counter) {
        const pt = new THREE.Texture(counter);
        pt.colorSpace = THREE.SRGBColorSpace;
        pt.anisotropy = aniso;
        const r = (counter.naturalWidth / counter.naturalHeight) / (1.86 / 2.3);
        if (r < 1) { pt.repeat.set(1, r); pt.offset.set(0, (1 - r) / 2); } else { pt.repeat.set(1 / r, 1); pt.offset.set((1 - 1 / r) / 2, 0); }
        pt.needsUpdate = true;
        photo.material.map = pt;
        photo.material.needsUpdate = true;
      } else photo.material.color.set(0x2a231e);
      if (pendingLabel) drawLabel(pendingLabel);
      slabReady = true;
      invalidate();
    });

  /* ---------- Motion ---------- */
  let current = 'open';
  const mode = () => (current === 'hello' && portrait ? PORTRAIT_HELLO : MODES[current] || MODES.open);
  const ptr = { x: 0, y: 0 };
  const ptrT = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    ptrT.x = (e.clientX / W) * 2 - 1;
    ptrT.y = (e.clientY / H) * 2 - 1;
    if (!reduced && !paused) start();
  }, { passive: true });

  const tg = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
  function target(i, m, n) {
    if (m.kind === 'fan') {
      const a = (i - (n - 1) / 2) * 0.13;
      tg.x = fan.cx + Math.sin(a) * fan.R;
      tg.y = fan.cy + Math.cos(a) * fan.R - fan.R;
      tg.z = 0.02 * i;
      tg.rx = 0;
      tg.ry = fan.ry;
      tg.rz = -a;
      tg.s = fan.s;
      return tg;
    }
    let z = -3.5 - (i % 3) * 1.6 - (1 - m.amp) * 5;
    if (portrait) z -= 2;
    const hh = TAN * (m.camZ - z);
    const hw = hh * (W / H);
    const th = (i / n) * TAU + 0.35;
    let x = Math.cos(th) * hw * 0.86;
    let y = Math.sin(th) * hh * 0.78 + (reduced ? 0 : Math.sin(t * 0.5 + i) * 0.08);
    if (m.kind === 'hide') { x *= 2.4; y *= 2.4; z -= 4; }
    tg.x = x;
    tg.y = y;
    tg.z = z;
    if (reduced) {
      tg.ry = i % 2 ? 0.3 : -0.3;
      tg.rx = 0;
      tg.rz = 0;
    } else {
      tg.ry = Math.sin(t * 0.25 + i * 1.7) * 0.45 + (i % 3 === 0 ? t * 0.15 : 0);
      tg.rx = Math.sin(t * 0.3 + i) * 0.1;
      tg.rz = Math.sin(t * 0.2 + i * 2) * 0.06;
    }
    tg.s = 1;
    return tg;
  }

  let t = 0;
  function update(dt) {
    const m = mode();
    const ease = (rate) => (reduced ? 1 : 1 - Math.exp(-rate * dt));

    ptr.x += (ptrT.x - ptr.x) * ease(3);
    ptr.y += (ptrT.y - ptr.y) * ease(3);
    const amt = reduced ? 0 : m.slab ? 0.12 : 0.35;
    const drift = !reduced && !m.slab;
    camera.position.x = ptr.x * amt + (drift ? Math.sin(t * 0.11) * 0.25 : 0);
    camera.position.y = -ptr.y * amt * 0.6 + (drift ? Math.cos(t * 0.13) * 0.15 : 0);
    camera.position.z += (m.camZ - camera.position.z) * ease(1.6);

    const dT = m.dens < 0 ? budgetDens : m.dens;
    dens += (dT - dens) * ease(2);
    uniforms.uDensity.value = dens;
    uniforms.uFade.value += (1 - uniforms.uFade.value) * ease(1.5);
    uniforms.uTime.value = t;

    if (cardsReady) {
      dim += ((m.kind === 'fan' ? 1 : m.dim) - dim) * ease(2);
      const n = cards.length;
      cards.forEach((c) => {
        const { g, i } = c;
        const p = target(i, m, n);
        const k = reduced ? 1 : 1 - Math.exp(-(2.4 / (1 + 0.08 * i)) * dt);
        g.position.x += (p.x - g.position.x) * k;
        g.position.y += (p.y - g.position.y) * k;
        g.position.z += (p.z - g.position.z) * k;
        g.rotation.x += (p.rx - g.rotation.x) * k;
        g.rotation.y += (near(p.ry, g.rotation.y) - g.rotation.y) * k;
        g.rotation.z += (p.rz - g.rotation.z) * k;
        g.scale.setScalar(g.scale.x + (p.s - g.scale.x) * k);
        c.fm.color.setScalar(dim);
        c.bm.color.setScalar(dim);
      });
    }

    const on = !!m.slab;
    slabT = reduced ? (on ? 1 : 0) : clamp(slabT + (on ? dt / 1.4 : -dt / 0.4), 0, 1);
    if (grabbed) { /* the finger turns it, see slabDrag */ } else if (Math.abs(w) > 0.6) {
      ang += w * dt;
      w *= Math.exp(-2.2 * dt);
    } else {
      w = 0;
      if (!reduced) ang += (Math.round(ang / TAU) * TAU - ang) * ease(3);
    }
    const k8 = slab.visible ? ease(8) : 1;
    lay.x += (layT.x - lay.x) * k8;
    lay.y += (layT.y - lay.y) * k8;
    lay.s += (layT.s - lay.s) * k8;
    slab.visible = slabT > 0 && lay.ok && slabReady;
    if (slab.visible) {
      const e = 1 - (1 - slabT) ** 3;
      const fly = 1 - e;
      slab.position.set(camera.position.x + lay.x, camera.position.y + lay.y, -9 * fly);
      slab.scale.setScalar(lay.s);
      slab.rotation.y = ang + (reduced ? 0 : Math.sin(t * 0.6) * 0.12) - 1.2 * Math.PI * fly;
      slab.rotation.x = reduced ? 0 : Math.sin(t * 0.45) * 0.06;
      shellMat.opacity = 0.9 * e;
      innerMats.forEach((mm) => { mm.opacity = e; });
    }
  }

  /* ---------- Loop: runs only while something can move ---------- */
  let raf = 0;
  let last = 0;
  let paused = false;
  let dead = false;
  let frames = 0;
  let level = 0;
  let fps = 0;
  let gSum = 0;
  let gN = 0;

  function govern(raw) {
    if (reduced || paused || raw > 0.25 || t < 3 || level >= 2) return;
    gSum += raw;
    gN += 1;
    if (gSum < 2) return;
    const avg = gSum / gN;
    fps = 1 / avg;
    gSum = 0;
    gN = 0;
    if (avg <= 1 / 34) return;
    level += 1;
    if (level === 1) { renderer.setPixelRatio(1); resize(); }
    if (level === 2) dGeo.setDrawRange(0, 500);
  }

  function frame(now) {
    raf = 0;
    if (dead) return;
    const raw = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(raw, 1 / 20);
    t += dt;
    update(dt);
    renderer.render(scene, camera);
    frames += 1;
    govern(raw);
    if (!reduced && !paused && !document.hidden) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function start() {
    if (!raf && !dead) raf = requestAnimationFrame(frame);
  }
  const invalidate = start;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; } else start();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    cancelAnimationFrame(raf);
    raf = 0;
    onLost?.();
  });

  function layout() {
    layoutFan();
    layoutSlab();
    invalidate();
  }

  function resize() {
    W = innerWidth;
    H = innerHeight;
    portrait = H > W || W <= 860;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    uniforms.uPx.value = (renderer.getPixelRatio() * H) / 900;
    layout();
  }
  resize();

  return {
    resize,
    layout,
    setScene(name) {
      if (name === 'proposal' && current !== 'proposal') laySnap = true;
      current = name;
      layout();
    },
    setDensity(d) {
      budgetDens = clamp(d, 0, 1);
      invalidate();
    },
    updateSlab(d) {
      drawLabel(d);
      invalidate();
    },
    pause() { paused = true; },
    resume() {
      paused = false;
      start();
    },
    slabGrab() {
      grabbed = true;
      w = 0;
      start();
    },
    slabDrag(dx) {
      ang += dx * 0.012;
      invalidate();
    },
    slabRelease(vx) {
      grabbed = false;
      w = reduced ? 0 : vx * 1000 * 0.012;
      start();
    },
    slabSpin() {
      grabbed = false;
      if (reduced) ang += Math.PI;
      else w = TAU * 1.6;
      start();
    },
    stats() {
      return {
        fps: Math.round(fps), dpr: renderer.getPixelRatio(), level, lite: level > 0, mode: current, frames,
        ready: cardsReady && slabReady,
        slab: { visible: slab.visible, ang: +ang.toFixed(3), ok: lay.ok, x: +lay.x.toFixed(3), y: +lay.y.toFixed(3), s: +lay.s.toFixed(3) },
        label: lastLabel,
      };
    },
  };
}
