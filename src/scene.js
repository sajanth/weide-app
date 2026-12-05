import * as THREE from 'three';

// ---------- small helpers ----------
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...opts });
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const rand = (a, b) => a + Math.random() * (b - a);

function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// ---------- scene themes per species ----------
const THEMES = {
  beef:    { sky: 0x9fd4f2, fog: 0xcfe9f5, ground: 0x7cc35a, ground2: 0x5ea845, sun: 0xfff2d6, mountains: true, flowers: 0xffffff, props: ['mountains', 'trees', 'flowers', 'hut'] },
  milk:    { sky: 0xa9dcf5, fog: 0xdaf0f8, ground: 0x86c95f, ground2: 0x6cb24c, sun: 0xffffff, props: ['mountains', 'fence', 'flowers', 'trees', 'milkcans'] },
  veal:    { sky: 0xbfe3f0, fog: 0xe4f3f6, ground: 0x93cf68, ground2: 0x79b956, sun: 0xfff5e0, props: ['hills', 'trees', 'flowers', 'hut'] },
  pork:    { sky: 0xf6c79a, fog: 0xf8dcc0, ground: 0xa7b860, ground2: 0x8a9b4c, sun: 0xffd2a1, props: ['barn', 'mud', 'hay', 'trees', 'fence'] },
  chicken: { sky: 0xb7dcf0, fog: 0xe3f0f2, ground: 0x9ccc6a, ground2: 0xc9b37a, sun: 0xfff1d0, props: ['coop', 'trees', 'flowers', 'grain'] },
  eggs:    { sky: 0xf3d9b5, fog: 0xf7e8d2, ground: 0xa9cf73, ground2: 0xd8c48f, sun: 0xffe6bf, props: ['henhouse', 'nests', 'trees', 'flowers'] }
};

// Enclosure per tier: how much room the animals get, and whether they are inside.
const TIER_SPACE = {
  none: { radius: 9, fence: 0, barn: 0, light: 1 },
  S: { radius: 11, fence: 0, barn: 0, light: 1.05 },
  A: { radius: 6.5, fence: 1, barn: 0, light: 1 },
  B: { radius: 3.4, fence: 1, barn: 0.6, light: 0.85 },
  C: { radius: 1.9, fence: 0, barn: 1, light: 0.55 }
};

// ---------- animal models ----------
function makeCow({ dairy = false, calf = false, color = 0x8b5a3c } = {}) {
  const g = new THREE.Group();
  const body = mat(dairy ? 0xffffff : color);
  const spot = mat(dairy ? 0x2b2b2b : 0xf3efe6);
  const dark = mat(0x3a2a20);
  const pink = mat(0xf2a6a6);
  const torso = mesh(new THREE.BoxGeometry(1.5, 0.85, 0.8, 1, 1, 1), body, 0, 0.95, 0);
  g.add(torso);
  // spots
  for (let i = 0; i < 3; i++) {
    const s = mesh(new THREE.BoxGeometry(rand(0.3, 0.5), 0.05, rand(0.3, 0.5)), spot, rand(-0.5, 0.5), 1.38, rand(-0.2, 0.2));
    g.add(s);
    const side = mesh(new THREE.BoxGeometry(rand(0.3, 0.5), rand(0.25, 0.4), 0.05), spot, rand(-0.5, 0.5), rand(0.85, 1.1), i % 2 ? 0.41 : -0.41);
    g.add(side);
  }
  const head = new THREE.Group();
  head.position.set(0.85, 1.3, 0);
  head.add(mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), body));
  head.add(mesh(new THREE.BoxGeometry(0.22, 0.3, 0.46), pink, 0.33, -0.08, 0));
  head.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.08), dark, 0.2, 0.08, 0.2));
  head.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.08), dark, 0.2, 0.08, -0.2));
  head.add(mesh(new THREE.BoxGeometry(0.1, 0.12, 0.3), body, -0.05, 0.15, 0.38));
  head.add(mesh(new THREE.BoxGeometry(0.1, 0.12, 0.3), body, -0.05, 0.15, -0.38));
  if (!calf) {
    const horn = mat(0xf1e6c8);
    head.add(mesh(new THREE.ConeGeometry(0.05, 0.22, 5), horn, -0.08, 0.34, 0.16));
    head.add(mesh(new THREE.ConeGeometry(0.05, 0.22, 5), horn, -0.08, 0.34, -0.16));
  }
  g.add(head);
  const legs = [];
  for (const [x, z] of [[0.55, 0.28], [0.55, -0.28], [-0.55, 0.28], [-0.55, -0.28]]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.6, z);
    leg.add(mesh(new THREE.BoxGeometry(0.2, 0.6, 0.2), body, 0, -0.3, 0));
    leg.add(mesh(new THREE.BoxGeometry(0.21, 0.1, 0.21), dark, 0, -0.58, 0));
    g.add(leg);
    legs.push(leg);
  }
  const tail = mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), body, -0.78, 1.0, 0);
  tail.rotation.z = -0.3;
  g.add(tail);
  if (dairy) g.add(mesh(new THREE.SphereGeometry(0.2, 6, 5), pink, -0.3, 0.5, 0));
  if (calf) g.scale.setScalar(0.62);
  return { group: g, legs, head, tail, kind: 'cow' };
}

function makePig() {
  const g = new THREE.Group();
  const pinkM = mat(0xf7b2b7);
  const dark = mat(0xd9838c);
  const black = mat(0x2a2020);
  const body = mesh(new THREE.SphereGeometry(0.6, 10, 8), pinkM, 0, 0.62, 0);
  body.scale.set(1.35, 0.95, 1);
  g.add(body);
  const head = new THREE.Group();
  head.position.set(0.75, 0.75, 0);
  head.add(mesh(new THREE.SphereGeometry(0.36, 10, 8), pinkM));
  const snout = mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 10), dark, 0.32, -0.04, 0);
  snout.rotation.z = Math.PI / 2;
  head.add(snout);
  head.add(mesh(new THREE.SphereGeometry(0.035, 6, 5), black, 0.4, -0.02, 0.06));
  head.add(mesh(new THREE.SphereGeometry(0.035, 6, 5), black, 0.4, -0.02, -0.06));
  head.add(mesh(new THREE.SphereGeometry(0.045, 6, 5), black, 0.24, 0.12, 0.17));
  head.add(mesh(new THREE.SphereGeometry(0.045, 6, 5), black, 0.24, 0.12, -0.17));
  for (const z of [0.18, -0.18]) {
    const ear = mesh(new THREE.ConeGeometry(0.11, 0.22, 4), dark, 0.02, 0.32, z);
    ear.rotation.z = -0.5;
    head.add(ear);
  }
  g.add(head);
  const legs = [];
  for (const [x, z] of [[0.38, 0.25], [0.38, -0.25], [-0.38, 0.25], [-0.38, -0.25]]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.32, z);
    leg.add(mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.32, 6), pinkM, 0, -0.16, 0));
    g.add(leg);
    legs.push(leg);
  }
  const tail = mesh(new THREE.TorusGeometry(0.08, 0.025, 5, 10, Math.PI * 1.6), dark, -0.82, 0.78, 0);
  tail.rotation.y = Math.PI / 2;
  g.add(tail);
  return { group: g, legs, head, tail, kind: 'pig' };
}

function makeHen({ brown = false } = {}) {
  const g = new THREE.Group();
  const feather = mat(brown ? 0xb86b3c : 0xfaf7f0);
  const red = mat(0xe0443a);
  const yellow = mat(0xf5b331);
  const black = mat(0x1d1d1d);
  const body = mesh(new THREE.SphereGeometry(0.32, 10, 8), feather, 0, 0.42, 0);
  body.scale.set(1.15, 1, 0.95);
  g.add(body);
  const tailF = mesh(new THREE.ConeGeometry(0.16, 0.32, 5), feather, -0.32, 0.58, 0);
  tailF.rotation.z = 0.9;
  g.add(tailF);
  const head = new THREE.Group();
  head.position.set(0.28, 0.72, 0);
  head.add(mesh(new THREE.SphereGeometry(0.15, 8, 7), feather));
  const beak = mesh(new THREE.ConeGeometry(0.05, 0.14, 5), yellow, 0.16, -0.01, 0);
  beak.rotation.z = -Math.PI / 2;
  head.add(beak);
  head.add(mesh(new THREE.BoxGeometry(0.16, 0.1, 0.04), red, 0.0, 0.15, 0));
  head.add(mesh(new THREE.SphereGeometry(0.04, 6, 5), red, 0.12, -0.1, 0));
  head.add(mesh(new THREE.SphereGeometry(0.025, 5, 4), black, 0.09, 0.04, 0.1));
  head.add(mesh(new THREE.SphereGeometry(0.025, 5, 4), black, 0.09, 0.04, -0.1));
  g.add(head);
  const legs = [];
  for (const z of [0.09, -0.09]) {
    const leg = new THREE.Group();
    leg.position.set(0.02, 0.22, z);
    leg.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 4), yellow, 0, -0.11, 0));
    leg.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 0.06), yellow, 0.03, -0.22, 0));
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, legs, head, tail: tailF, kind: 'hen' };
}

function makeEgg() {
  const e = mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(0xf3e3c8, { roughness: 0.5 }));
  e.scale.set(1, 1.3, 1);
  return e;
}

const HERDS = {
  beef: () => Array.from({ length: 6 }, (_, i) => makeCow({ color: [0x8b5a3c, 0xa36a3f, 0x6e4630][i % 3] })),
  milk: () => Array.from({ length: 6 }, () => makeCow({ dairy: true })),
  veal: () => [makeCow({ color: 0xa36a3f }), makeCow({ calf: true, color: 0xb07a4f }), makeCow({ color: 0x8b5a3c }), makeCow({ calf: true, color: 0x9a6a45 }), makeCow({ calf: true, color: 0xc08a5c })],
  pork: () => Array.from({ length: 7 }, () => makePig()),
  chicken: () => Array.from({ length: 10 }, (_, i) => makeHen({ brown: i % 3 === 0 })),
  eggs: () => Array.from({ length: 10 }, (_, i) => makeHen({ brown: i % 2 === 0 }))
};

// ---------- props ----------
function makeTree(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), mat(0x7a5232), 0, 0.5, 0));
  const leaves = mat(0x3f8f45);
  g.add(mesh(new THREE.ConeGeometry(0.9, 1.6, 7), leaves, 0, 1.5, 0));
  g.add(mesh(new THREE.ConeGeometry(0.7, 1.2, 7), leaves, 0, 2.2, 0));
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}
function makeRoundTree(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.1, 6), mat(0x7a5232), 0, 0.55, 0));
  g.add(mesh(new THREE.IcosahedronGeometry(0.9, 0), mat(0x5aa14a), 0, 1.6, 0));
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}
function makeMountains() {
  const g = new THREE.Group();
  const rock = mat(0x8a96a8);
  const snow = mat(0xffffff);
  const peaks = [[-22, -34, 14, 12], [-6, -40, 18, 15], [12, -36, 15, 12], [28, -32, 12, 10], [-36, -28, 10, 9]];
  for (const [x, z, h, r] of peaks) {
    g.add(mesh(new THREE.ConeGeometry(r, h, 6), rock, x, h / 2 - 0.5, z));
    g.add(mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 6), snow, x, h - h * 0.17 - 0.45, z));
  }
  return g;
}
function makeHills() {
  const g = new THREE.Group();
  const m = mat(0x86c26a);
  for (const [x, z, r] of [[-20, -30, 12], [5, -34, 15], [26, -28, 11]]) {
    const h = mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m, x, -1, z);
    h.scale.y = 0.5;
    g.add(h);
  }
  return g;
}
function makeBarn(x, z, s = 1, color = 0xb5433a) {
  const g = new THREE.Group();
  const wall = mat(color);
  const roof = mat(0x5b4a43);
  const white = mat(0xf7f1e6);
  g.add(mesh(new THREE.BoxGeometry(4, 2.6, 3.2), wall, 0, 1.3, 0));
  const r = mesh(new THREE.CylinderGeometry(0.01, 2.6, 1.6, 4, 1), roof, 0, 3.4, 0);
  r.rotation.y = Math.PI / 4;
  r.scale.set(1.15, 1, 0.9);
  g.add(r);
  g.add(mesh(new THREE.BoxGeometry(1.3, 1.7, 0.05), white, 0, 0.85, 1.62));
  g.add(mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), mat(0x7e2f28), 0, 0.8, 1.64));
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}
function makeCoop(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(2, 1.3, 1.6), mat(0xe9c46a), 0, 1.05, 0));
  for (const [px, pz] of [[0.85, 0.65], [-0.85, 0.65], [0.85, -0.65], [-0.85, -0.65]]) g.add(mesh(new THREE.BoxGeometry(0.12, 0.45, 0.12), mat(0x7a5232), px, 0.22, pz));
  const roof = mesh(new THREE.CylinderGeometry(0.01, 1.6, 0.9, 4), mat(0xc0563f), 0, 2.15, 0);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  const ramp = mesh(new THREE.BoxGeometry(0.4, 0.05, 1.1), mat(0x9a6b41), 0, 0.3, 1.25);
  ramp.rotation.x = 0.5;
  g.add(ramp);
  g.add(mesh(new THREE.BoxGeometry(0.45, 0.45, 0.04), mat(0x5a3b24), 0, 0.95, 0.81));
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}
function makeHut(x, z) {
  const g = makeBarn(x, z, 0.7, 0x9a6b41);
  return g;
}
function makeFlowers(n, color, spread = 14) {
  const g = new THREE.Group();
  const cols = [color, 0xffd84d, 0xf28ab2, 0xb39ddb];
  const geo = new THREE.SphereGeometry(0.08, 5, 4);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = rand(3, spread);
    const f = mesh(geo, mat(cols[i % cols.length]), Math.cos(a) * r, 0.1, Math.sin(a) * r);
    f.castShadow = false;
    g.add(f);
  }
  return g;
}
function makeMud() {
  const m = mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.06, 14), mat(0x7a5a3a, { roughness: 0.3 }), 3.5, 0.03, 2.2);
  m.scale.z = 0.7;
  m.castShadow = false;
  return m;
}
function makeHay() {
  const g = new THREE.Group();
  const hay = mat(0xe8c766);
  for (const [x, z, ry] of [[-5, 1, 0.3], [-5.6, 2.2, 1.2], [-4.4, 3.1, 0.7]]) {
    const b = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 10), hay, x, 0.55, z);
    b.rotation.z = Math.PI / 2;
    b.rotation.y = ry;
    g.add(b);
  }
  return g;
}
function makeMilkCans() {
  const g = new THREE.Group();
  const steel = mat(0xc9d1d8, { metalness: 0.5, roughness: 0.4 });
  for (const [x, z] of [[-4.2, 3.4], [-3.7, 3.8]]) {
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 10), steel, x, 0.35, z));
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.18, 10), steel, x, 0.79, z));
  }
  return g;
}
function makeGrain() {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.04, 4, 3);
  const m = mat(0xe3b04b);
  for (let i = 0; i < 60; i++) {
    const s = mesh(geo, m, rand(-2.5, 2.5), 0.03, rand(-1.5, 2.5));
    s.castShadow = false;
    g.add(s);
  }
  return g;
}
function makeNests() {
  const g = new THREE.Group();
  const straw = mat(0xd9b860);
  for (const [x, z] of [[-3.2, 2.5], [-2.2, 3.2], [3.4, 2.8]]) {
    const n = mesh(new THREE.TorusGeometry(0.28, 0.12, 6, 10), straw, x, 0.1, z);
    n.rotation.x = Math.PI / 2;
    g.add(n);
    for (let i = 0; i < 3; i++) {
      const e = makeEgg();
      e.position.set(x + rand(-0.1, 0.1), 0.16, z + rand(-0.1, 0.1));
      g.add(e);
    }
  }
  return g;
}
function makeFenceRing(radius) {
  const g = new THREE.Group();
  const wood = mat(0xa87b4f);
  const posts = Math.max(10, Math.round(radius * 3.2));
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2;
    g.add(mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), wood, Math.cos(a) * radius, 0.4, Math.sin(a) * radius));
  }
  for (const y of [0.35, 0.65]) {
    const rail = mesh(new THREE.TorusGeometry(radius, 0.035, 4, posts * 2), wood, 0, y, 0);
    rail.rotation.x = Math.PI / 2;
    g.add(rail);
  }
  return g;
}
function makeStraightFence(z) {
  const g = new THREE.Group();
  const wood = mat(0xa87b4f);
  for (let x = -12; x <= 12; x += 1.5) g.add(mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), wood, x, 0.4, z));
  for (const y of [0.35, 0.65]) g.add(mesh(new THREE.BoxGeometry(24, 0.07, 0.07), wood, 0, y, z));
  return g;
}

// Indoor shed for tier C: a long, low, grey building with the herd inside.
function makeShed() {
  const g = new THREE.Group();
  const wall = mat(0xb9b5ad);
  const roof = mat(0x6f6a64);
  const w = 6, d = 5, h = 2.3;
  g.add(mesh(new THREE.BoxGeometry(w, h, 0.15), wall, 0, h / 2, -d / 2));
  g.add(mesh(new THREE.BoxGeometry(0.15, h, d), wall, -w / 2, h / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(0.15, h, d), wall, w / 2, h / 2, 0));
  // front wall is low so we can peek in
  g.add(mesh(new THREE.BoxGeometry(w, 0.9, 0.15), wall, 0, 0.45, d / 2));
  const r = mesh(new THREE.BoxGeometry(w + 0.6, 0.15, d + 0.6), roof, 0, h + 0.1, -0.6);
  r.rotation.x = 0.12;
  g.add(r);
  g.add(mesh(new THREE.BoxGeometry(w - 0.3, 0.04, d - 0.3), mat(0x9d9585), 0, 0.03, 0));
  return g;
}

// ---------- the scene controller ----------
// ---------- tap joy: blush, hearts, pop rings ----------
const CHEEKS = { cow: [0.24, -0.04, 0.26, 0.075], pig: [0.24, -0.03, 0.28, 0.075], hen: [0.08, -0.03, 0.135, 0.04] };
const blushMat = new THREE.MeshBasicMaterial({ color: 0xff7f9e, transparent: true, opacity: 0.85 });
function addCheeks(model) {
  const [x, y, z, r] = CHEEKS[model.kind];
  const out = [];
  for (const sz of [z, -z]) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), blushMat);
    c.position.set(x, y, sz);
    c.scale.set(0.4, 1, 1).multiplyScalar(0.001);
    model.head.add(c);
    out.push(c);
  }
  return out;
}

function spriteTex(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const heartPath = (x) => {
  x.beginPath();
  x.moveTo(64, 110);
  x.bezierCurveTo(10, 72, 8, 40, 22, 26);
  x.bezierCurveTo(38, 10, 58, 18, 64, 36);
  x.bezierCurveTo(70, 18, 90, 10, 106, 26);
  x.bezierCurveTo(120, 40, 118, 72, 64, 110);
  x.closePath();
};
const HEART_TEX = spriteTex((x) => {
  heartPath(x);
  x.fillStyle = '#ffffff'; x.fill();
  x.lineWidth = 7; x.strokeStyle = 'rgba(120,20,50,0.35)'; x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.9)';
  x.beginPath(); x.ellipse(40, 40, 10, 6, -0.7, 0, Math.PI * 2); x.fill();
});
const RING_TEX = spriteTex((x) => {
  x.lineWidth = 10; x.strokeStyle = '#ffffff';
  x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.stroke();
});
const HEART_COLORS = [0xff5c8a, 0xff7aa2, 0xff4d6d, 0xffa3c2, 0xff8fab];
const GOLD = 0xffc93c;

export class PastureScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xcfe9f5, 30, 75);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.camTarget = new THREE.Vector3(0, 0.8, 0);
    this.camDist = 17;
    this.camAngle = 0.35;

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x6a8a4a, 0.9);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.position.set(8, 14, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 50;
    this.scene.add(this.sun);

    this.groundMat = mat(0x7cc35a);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 48), this.groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.patchMat = mat(0x5ea845);
    this.patch = new THREE.Mesh(new THREE.CircleGeometry(1, 40), this.patchMat);
    this.patch.rotation.x = -Math.PI / 2;
    this.patch.position.y = 0.01;
    this.patch.receiveShadow = true;
    this.scene.add(this.patch);

    this.props = new THREE.Group();
    this.scene.add(this.props);
    this.herdGroup = new THREE.Group();
    this.scene.add(this.herdGroup);
    this.fence = null;
    this.shed = makeShed();
    this.shed.scale.setScalar(0.001);
    this.scene.add(this.shed);
    this.shedScale = 0;

    this.animals = [];
    this.leaving = [];
    this.space = { ...TIER_SPACE.none };
    this.spaceTarget = { ...TIER_SPACE.none };
    this.colors = {};
    this.colorTargets = {};
    this.lightLevel = 1;
    this.clock = new THREE.Clock();
    this.drag = null;
    this.fx = [];
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);
    this.ray = new THREE.Raycaster();
    this.onJoy = null; // (strength) => void, set by the UI for haptics
    this.bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.renderer.setAnimationLoop(() => this.tick());
  }

  bindInput() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      const hit = this.pick(e.clientX, e.clientY);
      this.drag = { x: e.clientX, y: e.clientY, a: this.camAngle, hit, moved: false, t: performance.now() };
      if (hit) { hit.pressed = true; hit.sqV -= 3; this.onJoy && this.onJoy('press'); }
    });
    window.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) {
        d.moved = true;
        if (d.hit) d.hit.pressed = false; // it was a drag after all
      }
      if (d.moved) {
        this.camAngle = d.a - (e.clientX - d.x) * 0.006;
        this.lastDrag = performance.now();
      }
    });
    const up = (e) => {
      const d = this.drag;
      this.drag = null;
      if (!d || !d.hit) return;
      d.hit.pressed = false;
      if (!d.moved && e.type === 'pointerup') this.pop(d.hit);
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  // Which animal is under the finger? Raycast first, then a forgiving
  // screen-space search so small hens are easy to hit.
  pick(cx, cy) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    this.camera.updateMatrixWorld();
    this.ray.setFromCamera(ndc, this.camera);
    const live = this.animals.filter((a) => a.spawnT >= 1);
    const hits = this.ray.intersectObjects(live.map((a) => a.group), true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.animal) o = o.parent;
      if (o) return o.userData.animal;
    }
    let best = null, bestD = 46;
    const v = new THREE.Vector3();
    for (const a of live) {
      const hh = a.kind === 'cow' ? 1 : a.kind === 'pig' ? 0.65 : 0.45;
      v.set(0, hh * a.baseScale, 0).add(a.group.position).project(this.camera);
      const sx = (v.x + 1) / 2 * r.width + r.left, sy = (1 - v.y) / 2 * r.height + r.top;
      const dd = Math.hypot(sx - cx, sy - cy);
      if (dd < bestD) { bestD = dd; best = a; }
    }
    return best;
  }

  // The satisfying bit: spring release, hop, blush, hearts. Fast taps build a combo.
  pop(a) {
    const now = performance.now();
    a.combo = now - a.lastPop < 900 ? a.combo + 1 : 1;
    a.lastPop = now;
    const c = a.combo;
    const big = c % 5 === 0;
    a.sqV += 7 + Math.min(c, 10) * 0.5;
    a.jumpV = Math.max(a.jumpV, (a.kind === 'hen' ? 3.6 : 3) + Math.min(c, 12) * 0.18 + (big ? 2 : 0));
    if (big) a.spinV = Math.PI * 2 * 2.2;
    a.joy = 1;
    a.idle = Math.max(a.idle, 1.6); // stop and enjoy it
    a.peck = 0;

    const head = new THREE.Vector3();
    a.head.getWorldPosition(head);
    head.y += a.kind === 'hen' ? 0.25 : 0.45;
    const n = big ? 16 : 4 + Math.min(c, 8);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const out = big ? rand(2.2, 3.6) : rand(0.6, 1.6);
      const gold = big && i % 3 === 0;
      this.spawnFx('heart', head, {
        vx: Math.cos(ang) * out, vy: rand(2.6, 4.2) + (big ? 1 : 0), vz: Math.sin(ang) * out,
        size: (a.kind === 'hen' ? 0.42 : 0.6) * rand(0.8, 1.25) * (1 + Math.min(c, 10) * 0.04),
        color: gold ? GOLD : HEART_COLORS[(Math.random() * HEART_COLORS.length) | 0],
        life: rand(1.1, 1.6), delay: i * (big ? 0.008 : 0.02)
      });
    }
    this.spawnFx('ring', head, { size: (a.kind === 'hen' ? 0.9 : 1.4) * (big ? 1.8 : 1), color: big ? GOLD : 0xffffff, life: 0.35 });
    this.onJoy && this.onJoy(big ? 'big' : 'pop', c);
  }

  spawnFx(type, at, o) {
    let f = this.fx.find((f) => f.dead && f.type === type);
    if (!f) {
      const m = new THREE.SpriteMaterial({ map: type === 'heart' ? HEART_TEX : RING_TEX, transparent: true, depthWrite: false, depthTest: false });
      f = { type, sprite: new THREE.Sprite(m) };
      f.sprite.renderOrder = 10;
      this.fxGroup.add(f.sprite);
      this.fx.push(f);
    }
    Object.assign(f, { dead: false, t: -(o.delay || 0), life: o.life, size: o.size, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, sway: Math.random() * 6 });
    f.sprite.position.copy(at);
    f.sprite.material.color.setHex(o.color);
    f.sprite.material.rotation = type === 'heart' ? rand(-0.35, 0.35) : 0;
    f.sprite.visible = false;
  }

  tickFx(dt) {
    for (const f of this.fx) {
      if (f.dead) continue;
      f.t += dt;
      if (f.t < 0) continue;
      const s = f.sprite, k = f.t / f.life;
      if (k >= 1) { f.dead = true; s.visible = false; continue; }
      s.visible = true;
      if (f.type === 'ring') {
        s.scale.setScalar(f.size * (0.3 + ease(k) * 1.2));
        s.material.opacity = (1 - k) * 0.9;
        continue;
      }
      // hearts: burst out, float up with a wobble, elastic pop-in, fade out
      f.vx *= Math.pow(0.12, dt); f.vz *= Math.pow(0.12, dt);
      f.vy = lerp(f.vy, 1.1, 1 - Math.pow(0.05, dt));
      s.position.x += (f.vx + Math.sin(f.t * 5 + f.sway) * 0.35) * dt;
      s.position.y += f.vy * dt;
      s.position.z += f.vz * dt;
      const inT = Math.min(1, f.t / 0.22);
      const elastic = inT >= 1 ? 1 : 1 + Math.sin(inT * Math.PI) * 0.45 * (1 - inT) + (ease(inT) - 1);
      s.scale.setScalar(Math.max(0.001, f.size * elastic * (1 - Math.max(0, k - 0.75) * 2)));
      s.material.opacity = k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35;
    }
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // Where on screen the herd should appear: shift the camera target so the
  // herd sits in the visible top part of the screen above the UI sheet.
  setBand(top, bottom) {
    this.band = { top, bottom };
  }

  setSpecies(id) {
    if (this.species === id) return;
    this.species = id;
    const th = THEMES[id];
    this.colorTargets = { sky: new THREE.Color(th.sky), fog: new THREE.Color(th.fog), ground: new THREE.Color(th.ground), patch: new THREE.Color(th.ground2), sun: new THREE.Color(th.sun) };
    if (!this.colors.sky) for (const k in this.colorTargets) this.colors[k] = this.colorTargets[k].clone();

    // swap props with a little drop-in
    const old = this.props;
    this.leavingProps = old;
    this.props = new THREE.Group();
    this.props.position.y = -6;
    this.scene.add(this.props);
    for (const p of th.props) this.addProp(p);

    // herd out, new herd in
    for (const a of this.animals) { a.leaving = true; a.leaveT = 0; this.leaving.push(a); }
    this.animals = HERDS[id]().map((m, i) => this.spawn(m, i));
  }

  addProp(p) {
    const P = this.props;
    if (p === 'mountains') P.add(makeMountains());
    if (p === 'hills') P.add(makeHills());
    if (p === 'trees') {
      for (const [x, z, s] of [[-14, -8, 1.3], [-11, -12, 1], [13, -10, 1.4], [16, -4, 1], [-17, 2, 1.1]]) P.add(Math.random() > 0.5 ? makeTree(x, z, s) : makeRoundTree(x, z, s));
    }
    if (p === 'flowers') P.add(makeFlowers(70, 0xffffff, 16));
    if (p === 'hut') P.add(makeHut(-9, -8));
    if (p === 'fence') P.add(makeStraightFence(-13));
    if (p === 'milkcans') P.add(makeMilkCans());
    if (p === 'barn') P.add(makeBarn(-7, -7, 1.2));
    if (p === 'mud') P.add(makeMud());
    if (p === 'hay') P.add(makeHay());
    if (p === 'coop') P.add(makeCoop(-6, -5, 1.2));
    if (p === 'henhouse') { P.add(makeCoop(-6, -6, 1.5)); P.add(makeCoop(6.5, -7, 1)); }
    if (p === 'grain') P.add(makeGrain());
    if (p === 'nests') P.add(makeNests());
  }

  spawn(model, i) {
    const g = model.group;
    const ang = Math.random() * Math.PI * 2;
    const r = Math.random() * this.space.radius * 0.8;
    g.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
    g.rotation.y = Math.random() * Math.PI * 2;
    g.scale.multiplyScalar(0.001);
    this.herdGroup.add(g);
    const a = {
      ...model,
      baseScale: model.kind === 'cow' && g.scale.x < 0.0008 ? 0.62 : 1,
      spawnT: -i * 0.08,
      target: new THREE.Vector3(),
      speed: model.kind === 'hen' ? rand(1.1, 1.6) : model.kind === 'pig' ? rand(0.8, 1.1) : rand(0.55, 0.8),
      phase: Math.random() * 10,
      idle: rand(0, 2),
      peck: 0,
      // tap reactions
      sq: 0, sqV: 0, pressed: false, // squash spring (negative = squashed)
      jumpY: 0, jumpV: 0, spin: 0, spinV: 0,
      joy: 0, combo: 0, lastPop: 0,
      cheeks: addCheeks(model)
    };
    g.userData.animal = a;
    return a;
  }

  setTier(tier) {
    this.tier = tier || 'none';
    this.spaceTarget = { ...TIER_SPACE[this.tier] };
    // re-home fence
    if (this.fence) { this.fenceOut = this.fence; this.fenceOutT = 0; }
    this.fence = null;
    if (this.spaceTarget.fence) {
      this.fence = makeFenceRing(this.spaceTarget.radius + 0.6);
      this.fence.scale.setScalar(0.001);
      this.fence.userData.t = 0;
      this.scene.add(this.fence);
    }
    this.burst = 1; // little hop of excitement
  }

  pickTarget(a) {
    const r = this.space.radius;
    const ang = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random()) * r * 0.9;
    a.target.set(Math.cos(ang) * d, 0, Math.sin(ang) * d);
    if (this.tier === 'C') a.target.z = Math.min(a.target.z, 1.8);
  }

  tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // colour tweens
    for (const k in this.colorTargets) this.colors[k].lerp(this.colorTargets[k], 1 - Math.pow(0.02, dt));
    if (this.colors.sky) {
      this.scene.background = this.colors.sky;
      this.scene.fog.color.copy(this.colors.fog);
      this.groundMat.color.copy(this.colors.ground);
      this.patchMat.color.copy(this.colors.patch);
      this.sun.color.copy(this.colors.sun);
    }

    // space tween
    const k = 1 - Math.pow(0.05, dt);
    this.space.radius = lerp(this.space.radius, this.spaceTarget.radius, k);
    this.space.barn = lerp(this.space.barn, this.spaceTarget.barn, k);
    this.lightLevel = lerp(this.lightLevel, this.spaceTarget.light, k);
    this.sun.intensity = 2.2 * this.lightLevel;
    this.hemi.intensity = 0.9 * (0.6 + 0.4 * this.lightLevel);
    this.patch.scale.setScalar(Math.max(0.5, this.space.radius + 1.2));

    // shed in / out
    this.shedScale = lerp(this.shedScale, this.spaceTarget.barn >= 1 ? 1 : this.spaceTarget.barn > 0 ? 0.0 : 0, k);
    const shedOn = this.spaceTarget.barn >= 1;
    this.shedScale = lerp(this.shedScale, shedOn ? 1 : 0, k);
    this.shed.scale.setScalar(Math.max(0.001, ease(this.shedScale)));
    this.shed.visible = this.shedScale > 0.01;

    // tier B gets a barn behind the yard
    if (!this.yardBarn) { this.yardBarn = makeBarn(0, -4.6, 0.9, 0x9a7b5a); this.yardBarn.scale.setScalar(0.001); this.scene.add(this.yardBarn); this.yardBarnS = 0; }
    this.yardBarnS = lerp(this.yardBarnS, this.tier === 'B' ? 0.9 : 0, k);
    this.yardBarn.scale.setScalar(Math.max(0.001, this.yardBarnS));
    this.yardBarn.visible = this.yardBarnS > 0.01;

    // fence grow
    if (this.fence) {
      this.fence.userData.t = Math.min(1, this.fence.userData.t + dt * 1.6);
      this.fence.scale.setScalar(Math.max(0.001, ease(this.fence.userData.t)));
    }
    if (this.fenceOut) {
      this.fenceOutT += dt * 2.5;
      this.fenceOut.scale.setScalar(Math.max(0.001, 1 - ease(Math.min(1, this.fenceOutT))));
      if (this.fenceOutT >= 1) { this.scene.remove(this.fenceOut); this.fenceOut = null; }
    }

    // props drop in
    if (this.props.position.y < 0) this.props.position.y = Math.min(0, this.props.position.y + dt * 14);
    if (this.leavingProps) {
      this.leavingProps.position.y -= dt * 14;
      if (this.leavingProps.position.y < -8) { this.scene.remove(this.leavingProps); this.leavingProps = null; }
    }

    // animals
    for (const a of this.animals) this.updateAnimal(a, dt, t);
    for (const a of this.leaving) {
      a.leaveT += dt * 3;
      const s = Math.max(0.001, a.baseScale * (1 - ease(Math.min(1, a.leaveT))));
      a.group.scale.setScalar(s);
      a.group.position.y = Math.sin(Math.min(1, a.leaveT) * Math.PI) * 0.8;
    }
    this.leaving = this.leaving.filter((a) => { if (a.leaveT >= 1) { this.herdGroup.remove(a.group); return false; } return true; });
    if (this.burst) this.burst = Math.max(0, this.burst - dt * 1.5);
    this.tickFx(dt);

    // camera: slow idle orbit unless the user dragged recently
    if (!this.drag && (!this.lastDrag || performance.now() - this.lastDrag > 2500)) this.camAngle += dt * 0.04;
    const distT = this.tier === 'C' ? 15 : this.tier === 'B' ? 18 : this.tier === 'A' ? 23 : 27;
    this.camDist = lerp(this.camDist, distT, k);
    this.camera.position.set(Math.sin(this.camAngle) * this.camDist, this.camDist * 0.62, Math.cos(this.camAngle) * this.camDist);
    this.camera.lookAt(this.camTarget);
    // shift the projection so the herd sits in the visible band between header and sheet
    const W = this.renderer.domElement.clientWidth, H = this.renderer.domElement.clientHeight;
    const band = this.band || { top: 0.15, bottom: 0.55 };
    const shift = (0.5 - (band.top + band.bottom) / 2) * H;
    this.camera.setViewOffset(W, H, 0, shift, W, H);
    this.renderer.render(this.scene, this.camera);
  }

  updateAnimal(a, dt, t) {
    const g = a.group;
    // pop in
    if (a.spawnT < 1) {
      a.spawnT += dt * 2.2;
      const s = Math.max(0.001, a.spawnT <= 0 ? 0.001 : a.baseScale * (1 + Math.sin(Math.min(1, a.spawnT) * Math.PI) * 0.25) * ease(Math.min(1, a.spawnT)));
      g.scale.setScalar(s);
      if (a.spawnT <= 0) return;
    }
    // keep inside the current space
    const r = this.space.radius;
    const dist = Math.hypot(g.position.x, g.position.z);
    if (dist > r) {
      g.position.x *= r / dist;
      g.position.z *= r / dist;
    }
    if (a.target.lengthSq() === 0 || Math.hypot(a.target.x, a.target.z) > r) this.pickTarget(a);

    let moving = false;
    if (a.idle > 0) {
      a.idle -= dt;
    } else {
      const dx = a.target.x - g.position.x;
      const dz = a.target.z - g.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.2) {
        a.idle = a.kind === 'hen' ? rand(0.4, 1.8) : rand(1.2, 4);
        if (a.kind === 'hen') a.peck = 1;
        this.pickTarget(a);
      } else {
        const crowd = this.tier === 'C' ? 0.35 : this.tier === 'B' ? 0.6 : 1;
        const step = Math.min(d, a.speed * crowd * dt);
        g.position.x += (dx / d) * step;
        g.position.z += (dz / d) * step;
        const want = Math.atan2(-dz, dx);
        let diff = want - g.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        g.rotation.y += diff * Math.min(1, dt * 5);
        moving = true;
      }
    }

    // gentle separation so the herd does not overlap
    for (const b of this.animals) {
      if (b === a) continue;
      const ox = g.position.x - b.group.position.x;
      const oz = g.position.z - b.group.position.z;
      const dd = Math.hypot(ox, oz);
      const min = a.kind === 'cow' ? 1.6 : a.kind === 'pig' ? 1.2 : 0.55;
      const want = this.tier === 'C' ? min * 0.55 : min;
      if (dd > 0.001 && dd < want) {
        g.position.x += (ox / dd) * (want - dd) * 0.5 * dt * 6;
        g.position.z += (oz / dd) * (want - dd) * 0.5 * dt * 6;
      }
    }

    // walk cycle
    const sp = a.kind === 'hen' ? 16 : 8;
    const swing = moving ? Math.sin(t * sp + a.phase) * 0.5 : 0;
    a.legs.forEach((leg, i) => { leg.rotation.z = (i % 2 ? 1 : -1) * swing; });
    const happy = this.tier === 'S' || this.tier === 'none';
    const bob = moving ? Math.abs(Math.sin(t * sp + a.phase)) * (a.kind === 'hen' ? 0.06 : 0.04) : 0;
    const hop = this.burst && happy ? Math.max(0, Math.sin((1 - this.burst) * Math.PI * 2 + a.phase)) * 0.35 * this.burst : 0;
    // squash spring: held down = squashed, release = jiggly overshoot
    const sqTarget = a.pressed ? -0.28 : 0;
    a.sqV += ((sqTarget - a.sq) * 260 - a.sqV * 11) * dt;
    a.sq += a.sqV * dt;
    a.sq = Math.max(-0.4, Math.min(0.45, a.sq));
    // hop + twirl
    if (a.jumpY > 0 || a.jumpV > 0) {
      a.jumpV -= 22 * dt;
      a.jumpY += a.jumpV * dt;
      if (a.jumpY <= 0) { a.jumpY = 0; a.jumpV = 0; a.sqV -= 3.5; } // landing squish
    }
    if (a.spinV > 0) {
      const step = Math.min(a.spinV * dt, Math.PI * 2 - a.spin);
      a.spin += step; g.rotation.y += step;
      if (a.spin >= Math.PI * 2 - 1e-4) { a.spin = 0; a.spinV = 0; }
    }
    a.joy = Math.max(0, a.joy - dt * 0.35);
    const joy = ease(Math.min(1, a.joy * 1.6));
    for (const ch of a.cheeks) ch.scale.set(0.4, 1, 1).multiplyScalar(Math.max(0.001, joy));
    g.position.y = bob + hop + a.jumpY;
    if (a.tail) a.tail.rotation.x = Math.sin(t * (3 + joy * 22) + a.phase) * (0.35 + joy * 0.4);
    if (a.head) {
      if (joy > 0.05) {
        a.head.rotation.z = lerp(a.head.rotation.z, 0.3 * joy, dt * 8); // chin up, happy
        a.head.rotation.x = Math.sin(t * (a.kind === 'hen' ? 14 : 9)) * 0.2 * joy;
      } else if (a.kind === 'hen') {
        a.peck = Math.max(0, a.peck - dt * 1.5);
        a.head.rotation.z = -Math.sin(a.peck * Math.PI * 3) * 0.9 * (a.peck > 0 ? 1 : 0);
      } else if (!moving) {
        a.head.rotation.z = lerp(a.head.rotation.z, -0.45, dt * 2); // graze
      } else {
        a.head.rotation.z = lerp(a.head.rotation.z, 0, dt * 3);
      }
      if (joy <= 0.05) a.head.rotation.x = lerp(a.head.rotation.x, 0, dt * 6);
    }
    if (a.spawnT >= 1) g.scale.set(a.baseScale * (1 - a.sq * 0.5), a.baseScale * (1 + a.sq), a.baseScale * (1 - a.sq * 0.5));
  }
}
