/* Lanyard Badge · 挂绳工牌 — three.js renderer.
   Independent reconstruction of the public Framer preview's look and behaviour; no vendor source. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, ExtrudeGeometry, Shape, Path,
  TubeGeometry, CatmullRomCurve3, LatheGeometry, CylinderGeometry, TorusGeometry, BufferGeometry,
  BufferAttribute, Vector2, Vector3, Plane, Raycaster, CanvasTexture, MeshStandardMaterial, MeshBasicMaterial,
  DirectionalLight, AmbientLight, PMREMGenerator, SRGBColorSpace, ACESFilmicToneMapping, RepeatWrapping, Color, DoubleSide
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createLanyardState, restLanyard, stepLanyard, isLanyardSettled, beginDrag, moveDrag, endDrag, nudgeLanyard, impulseLanyard
} from './physics.js';

export const LANYARD_DEFAULTS = {
  image: '', overlay: 80,
  brand: 'FutureTech\nSummit', role: 'Organizer', name: 'Alexander\nWeber', job: 'Head of AI Innovation', company: 'Nexora Company',
  fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
  background: '#ffffff', strapColor: '#3a3d44', metalColor: '#eceff4',
  cardBase: '#ffffff', cardAccent: '#f5b895', cardSecondary: '#5e2ca5', textColor: '#ffffff',
  strapDrop: 44, gravity: 65, damping: 45, swivel: 55, hoverNudge: 40,
  textFloat: 88, textParallax: 92, textShadow: 70, zoom: 100, restingYaw: -7, draggable: true
};

const CARD_W = 2.56, CARD_H = 3.68, TEX_W = 1024, TEX_H = 1472, HOLE_Y = -0.24, STRAP_W = 0.52, STRAP_T = 0.04;
const HOOK_Y = -0.64; // split-ring centre in the swivel frame; its lower arc passes through the eyelet
const CARD_TOP = HOOK_Y - 0.22 + 0.06 - HOLE_Y; // card top edge in the swivel frame

function roundedRect(target, x, y, w, h, r) {
  target.moveTo(x + r, y); target.lineTo(x + w - r, y); target.quadraticCurveTo(x + w, y, x + w, y + r);
  target.lineTo(x + w, y + h - r); target.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  target.lineTo(x + r, y + h); target.quadraticCurveTo(x, y + h, x, y + h - r);
  target.lineTo(x, y + r); target.quadraticCurveTo(x, y, x + r, y);
  return target;
}

function cardGeometry() {
  const shape = roundedRect(new Shape(), -CARD_W / 2, -CARD_H, CARD_W, CARD_H, 0.17);
  const hole = new Path(); hole.absarc(0, HOLE_Y, 0.13, 0, Math.PI * 2, true); shape.holes.push(hole);
  const depth = 0.044, geometry = new ExtrudeGeometry(shape, { depth, steps: 1, curveSegments: 28, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.014, bevelThickness: 0.014 });
  geometry.translate(0, 0, -depth / 2);
  const position = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) uv.setXY(i, (position.getX(i) + CARD_W / 2) / CARD_W, (position.getY(i) + CARD_H) / CARD_H);
  geometry.computeVertexNormals();
  return geometry;
}

function rimGeometry() {
  const g = 0.018, outer = roundedRect(new Shape(), -CARD_W / 2 - g, -CARD_H - g, CARD_W + g * 2, CARD_H + g * 2, 0.17 + g);
  outer.holes.push(roundedRect(new Path(), -CARD_W / 2, -CARD_H, CARD_W, CARD_H, 0.17));
  const depth = 0.03, geometry = new ExtrudeGeometry(outer, { depth, steps: 1, curveSegments: 28, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.007, bevelThickness: 0.007 });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function eyeletGeometry() {
  const t = 0.034, profile = [[0.124, -t], [0.17, -t * 1.05], [0.186, -t * 0.7], [0.186, t * 0.7], [0.17, t * 1.05], [0.124, t]].map(([x, y]) => new Vector2(x, y));
  const geometry = new LatheGeometry(profile, 48); geometry.rotateX(Math.PI / 2); geometry.translate(0, HOLE_Y, 0);
  return geometry;
}

function claspParts(metal, darkMetal) {
  const root = new Group(), swivel = new Group(), meshes = [];
  const add = (parent, geometry, material) => { const mesh = new Mesh(geometry, material); parent.add(mesh); meshes.push(mesh); return mesh; };
  // D-ring: a straight bar that carries the strap loop, rounding down to a point.
  const ring = new CatmullRomCurve3([
    new Vector3(-0.3, 0, 0), new Vector3(0, 0, 0), new Vector3(0.3, 0, 0), new Vector3(0.36, -0.08, 0),
    new Vector3(0.27, -0.25, 0), new Vector3(0.1, -0.36, 0), new Vector3(0, -0.375, 0),
    new Vector3(-0.1, -0.36, 0), new Vector3(-0.27, -0.25, 0), new Vector3(-0.36, -0.08, 0)
  ], true, 'centripetal', 0.5);
  add(root, new TubeGeometry(ring, 120, 0.042, 20, true), metal);
  swivel.position.set(0, -0.375, 0); root.add(swivel);
  const eye = add(swivel, new TorusGeometry(0.05, 0.016, 12, 28), metal); eye.rotation.y = Math.PI / 2; eye.position.y = -0.03;
  add(swivel, new CylinderGeometry(0.03, 0.03, 0.12, 20), darkMetal).position.y = -0.12;
  const body = [[0, 0], [0.05, -0.005], [0.07, -0.03], [0.06, -0.07], [0.085, -0.1], [0.09, -0.2], [0.07, -0.29], [0.035, -0.33], [0, -0.335]].map(([x, y]) => new Vector2(x, y));
  const claw = add(swivel, new LatheGeometry(body, 32), metal); claw.scale.set(1, 0.75, 0.62); claw.position.y = -0.18;
  // A narrow split ring from the claw threads through the card's eyelet.
  const loop = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; loop.push(new Vector3(0, HOOK_Y + Math.cos(a) * 0.22, Math.sin(a) * 0.075)); }
  add(swivel, new TubeGeometry(new CatmullRomCurve3(loop, true), 64, 0.02, 12, true), metal);
  return { root, swivel, meshes };
}

// Rounded rectangular cross-section of the woven strap: [x, y, nx, ny, u].
const PROFILE = (() => {
  const points = [], hw = STRAP_W / 2, ht = STRAP_T / 2, n = 8;
  for (let i = 0; i <= n; i++) { const u = i / n; points.push([-hw + u * STRAP_W, ht * (1 - 0.25 * Math.pow(2 * u - 1, 8)), 0, 1, u]); }
  points.push([hw + 0.006, 0, 1, 0, 1]);
  for (let i = n; i >= 0; i--) { const u = i / n; points.push([-hw + u * STRAP_W, -ht * (1 - 0.25 * Math.pow(2 * u - 1, 8)), 0, -1, u]); }
  points.push([-hw - 0.006, 0, -1, 0, 0]);
  return points;
})();
const STRAP_MAIN = 72, STRAP_WRAP = 14, STRAP_BACK = 10, STRAP_ROWS = STRAP_MAIN + STRAP_WRAP + STRAP_BACK + 1;

function strapGeometry() {
  const columns = PROFILE.length, count = STRAP_ROWS * columns, geometry = new BufferGeometry(), index = [];
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(count * 2), 2));
  for (let r = 1; r < STRAP_ROWS; r++) for (let c = 0; c < columns; c++) {
    const n = (c + 1) % columns, a = (r - 1) * columns + c, b = (r - 1) * columns + n, d = r * columns + c, e = r * columns + n;
    index.push(a, d, b, b, d, e);
  }
  geometry.setIndex(index);
  return geometry;
}

const _point = new Vector3(), _tangent = new Vector3(), _side = new Vector3(), _normal = new Vector3(), _back = new Vector3();
function updateStrap(geometry, anchor, mid, end, twist) {
  const position = geometry.getAttribute('position').array, normal = geometry.getAttribute('normal').array, uv = geometry.getAttribute('uv').array;
  const columns = PROFILE.length;
  let row = 0, travelled = 0, previous = null;
  const write = (twistAngle, vScale = 1) => {
    _side.set(Math.cos(twistAngle), 0, -Math.sin(twistAngle));
    _side.addScaledVector(_tangent, -_side.dot(_tangent)).normalize();
    _normal.crossVectors(_tangent, _side).normalize();
    if (previous) travelled += _point.distanceTo(previous); previous = (previous || new Vector3()).copy(_point);
    for (let c = 0; c < columns; c++) {
      const [x, y, nx, ny, u] = PROFILE[c], i = (row * columns + c) * 3, j = (row * columns + c) * 2;
      position[i] = _point.x + _side.x * x * vScale + _normal.x * y; position[i + 1] = _point.y + _side.y * x * vScale + _normal.y * y; position[i + 2] = _point.z + _side.z * x * vScale + _normal.z * y;
      normal[i] = _side.x * nx + _normal.x * ny; normal[i + 1] = _side.y * nx + _normal.y * ny; normal[i + 2] = _side.z * nx + _normal.z * ny;
      uv[j] = u; uv[j + 1] = travelled / 1.6;
    }
    row++;
  };
  for (let s = 0; s <= STRAP_MAIN; s++) {
    const t = s / STRAP_MAIN, o = 1 - t;
    _point.set(o * o * anchor.x + 2 * o * t * mid.x + t * t * end.x, o * o * anchor.y + 2 * o * t * mid.y + t * t * end.y, o * o * anchor.z + 2 * o * t * mid.z + t * t * end.z + 0.06 * t * t);
    _tangent.set(2 * o * (mid.x - anchor.x) + 2 * t * (end.x - mid.x), 2 * o * (mid.y - anchor.y) + 2 * t * (end.y - mid.y), 2 * o * (mid.z - anchor.z) + 2 * t * (end.z - mid.z) + 0.12 * t).normalize();
    write(twist * t * t, 1 - Math.max(0, t - 0.85) / 0.15 * 0.1);
  }
  _back.copy(_tangent);
  // Fold around the D-ring bar: from the front, under the bar, to the back.
  const radius = 0.064, centre = new Vector3(end.x, end.y, end.z);
  for (let s = 1; s <= STRAP_WRAP; s++) {
    const a = s / STRAP_WRAP * Math.PI;
    _point.set(centre.x, centre.y - Math.sin(a) * radius, centre.z + Math.cos(a) * radius);
    _tangent.set(0, -Math.cos(a), -Math.sin(a)).normalize();
    write(twist, 0.9);
  }
  const top = _point.clone();
  for (let s = 1; s <= STRAP_BACK; s++) {
    const t = s / STRAP_BACK;
    _point.copy(top).addScaledVector(_back, -t * 0.42); _point.z -= 0.012 * t;
    _tangent.copy(_back).negate();
    write(twist, 0.9 + t * 0.1);
  }
  geometry.attributes.position.needsUpdate = true; geometry.attributes.normal.needsUpdate = true; geometry.attributes.uv.needsUpdate = true;
  geometry.computeBoundingSphere();
}

function canvas(width, height) { const element = document.createElement('canvas'); element.width = width; element.height = height; return element; }

function drawStrapTexture(ctx) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = '#b9babd'; ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) { ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(0, y, w, 3); ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(0, y + 4, w, 3); }
  ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 30; x < w - 30; x += 7) ctx.fillRect(x, 0, 2, h);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, 0, 26, h); ctx.fillRect(w - 26, 0, 26, h);
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(25, 0, 4, h); ctx.fillRect(w - 29, 0, 4, h);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 0; y < h; y += 12) { ctx.fillRect(6, y + 2, 14, 6); ctx.fillRect(w - 20, y + 2, 14, 6); }
}

export function mountLanyardBadge(root, options = {}) {
  let config = { ...LANYARD_DEFAULTS, ...options };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const abort = new AbortController(), signal = abort.signal;
  root.classList.add('library-lanyard');
  if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
  root.setAttribute('role', 'img');
  root.setAttribute('aria-roledescription', '可拖拽工牌');
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { root.dataset.renderer = 'unavailable'; root.style.background = config.background; return { update(next) { config = { ...config, ...next }; root.style.background = config.background; }, getConfig: () => ({ ...config }), reset() {}, release() {}, destroy() { abort.abort(); } }; }
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0, 0);
  const view = renderer.domElement; view.setAttribute('aria-hidden', 'true'); view.className = 'library-lanyard__canvas'; root.append(view);
  root.dataset.renderer = 'webgl';

  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.1, 100), disposables = [];
  const pmrem = new PMREMGenerator(renderer), environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture; pmrem.dispose(); disposables.push(environment);
  scene.add(new AmbientLight(0xdcdff5, 0.5));
  const key = new DirectionalLight(0xffffff, 1.7); key.position.set(-5, 9, 10); scene.add(key);
  const fill = new DirectionalLight(0xd0e0ff, 0.7); fill.position.set(7, 3, 6); scene.add(fill);

  const texture = (element, repeat = false) => { const map = new CanvasTexture(element); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; if (repeat) map.wrapS = map.wrapT = RepeatWrapping; disposables.push(map); return map; };
  const strapCanvas = canvas(256, 512), faceCanvas = canvas(TEX_W, TEX_H), detailCanvas = canvas(TEX_W, TEX_H), headlineCanvas = canvas(TEX_W, TEX_H), shadowCanvas = canvas(512, 736);
  drawStrapTexture(strapCanvas.getContext('2d'));
  const strapMap = texture(strapCanvas, true), faceMap = texture(faceCanvas), detailMap = texture(detailCanvas), headlineMap = texture(headlineCanvas), shadowMap = texture(shadowCanvas);

  const material = options => { const m = new (options.basic ? MeshBasicMaterial : MeshStandardMaterial)(options.params); disposables.push(m); return m; };
  const strapMaterial = material({ params: { map: strapMap, bumpMap: strapMap, bumpScale: 1.4, roughness: 0.84, metalness: 0.03, envMapIntensity: 0.3, side: DoubleSide } });
  const metal = material({ params: { roughness: 0.1, metalness: 0.96, envMapIntensity: 1.5 } });
  const darkMetal = material({ params: { color: '#8e949e', roughness: 0.24, metalness: 0.9, envMapIntensity: 1.1 } });
  const rimMetal = material({ params: { roughness: 0.22, metalness: 0.75, envMapIntensity: 1.1 } });
  const face = material({ params: { map: faceMap, roughness: 0.26, metalness: 0.05, envMapIntensity: 0.7 } });
  const edge = material({ params: { color: '#f4f5f7', roughness: 0.3, metalness: 0.05, envMapIntensity: 0.8 } });
  const shadowMaterial = material({ basic: true, params: { map: shadowMap, transparent: true, depthWrite: false } });
  const detailMaterial = material({ basic: true, params: { map: detailMap, transparent: true, depthWrite: false, toneMapped: false } });
  const headlineMaterial = material({ basic: true, params: { map: headlineMap, transparent: true, depthWrite: false, toneMapped: false } });

  const geometries = [strapGeometry(), cardGeometry(), rimGeometry(), eyeletGeometry(), new PlaneGeometry(CARD_W, CARD_H)];
  const [strapGeom, cardGeom, rimGeom, eyeletGeom, planeGeom] = geometries;
  const strap = new Mesh(strapGeom, strapMaterial); strap.frustumCulled = false; scene.add(strap);
  const clasp = claspParts(metal, darkMetal); scene.add(clasp.root);
  clasp.meshes.forEach(mesh => geometries.push(mesh.geometry));
  const card = new Group(); card.position.set(0, CARD_TOP, 0.004); clasp.swivel.add(card);
  const cardMesh = new Mesh(cardGeom, [face, edge]); card.add(cardMesh);
  card.add(new Mesh(rimGeom, rimMetal)); card.add(new Mesh(eyeletGeom, metal));
  const layer = (materialRef, z, order) => { const mesh = new Mesh(planeGeom, materialRef); mesh.position.set(0, -CARD_H / 2, z); mesh.renderOrder = order; card.add(mesh); return mesh; };
  const shadowLayer = layer(shadowMaterial, 0.04, 1), detailLayer = layer(detailMaterial, 0.2, 2), headlineLayer = layer(headlineMaterial, 0.35, 3);

  const state = createLanyardState(), rig = { anchorY: 3, length: 1.8 };
  const anchor = new Vector3(), raycaster = new Raycaster(), pointer = new Vector2(), dragPlane = new Plane(new Vector3(0, 0, 1), 0), hit = new Vector3();
  let image = null, imageSource = '', frame = 0, last = 0, visible = true, destroyed = false, pointerId = null, lastPointer = null, fontKey = '';

  function physicsConfig() { return { ...config, reducedMotion: reduced.matches, hoverNudge: reduced.matches ? 0 : config.hoverNudge }; }
  function fitCamera() {
    const width = Math.max(1, root.clientWidth), height = Math.max(1, root.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = camera.aspect < 0.62 ? 0.62 / camera.aspect : 1, distance = 12.4 * narrow / Math.max(0.5, config.zoom / 100);
    camera.position.set(0, -1.9, distance); camera.lookAt(0, -1.9, 0); camera.updateProjectionMatrix();
    const anchorY = -1.9 + Math.tan(camera.fov * Math.PI / 360) * distance + 0.3, length = 1 + config.strapDrop / 100 * 2.1;
    const changed = Math.abs(anchorY - rig.anchorY) > 1e-6 || Math.abs(length - rig.length) > 1e-6;
    rig.anchorY = anchorY; rig.length = length; anchor.set(0, anchorY, 0);
    return changed;
  }

  function fonts() {
    const family = config.fontFamily;
    return { brand: `600 36px ${family}`, role: `600 148px ${family}`, name: `500 38px ${family}`, meta: `500 24px ${family}` };
  }
  function lines(text) { return String(text || '').split('\n'); }
  function drawFace() {
    const ctx = faceCanvas.getContext('2d'), w = TEX_W, h = TEX_H;
    ctx.fillStyle = config.cardBase; ctx.fillRect(0, 0, w, h);
    if (image?.naturalWidth) {
      const ratio = image.naturalWidth / image.naturalHeight, target = w / h;
      const dw = ratio > target ? h * ratio : w, dh = ratio > target ? h : w / ratio;
      ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
      const shade = config.overlay / 100 * 0.92, gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, `rgba(6,5,18,${shade * 0.78})`); gradient.addColorStop(0.32, `rgba(6,5,18,${shade * 0.15})`);
      gradient.addColorStop(0.62, `rgba(6,5,18,${shade * 0.6})`); gradient.addColorStop(1, `rgba(6,5,18,${shade * 0.96})`);
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    } else {
      const aurora = ctx.createRadialGradient(w * 0.52, h * 0.68, w * 0.31, w * 0.52, h * 0.68, w * 0.88);
      aurora.addColorStop(0, config.cardBase); aurora.addColorStop(0.41, config.cardBase); aurora.addColorStop(0.53, config.cardAccent);
      aurora.addColorStop(0.68, config.cardSecondary); aurora.addColorStop(1, config.cardBase);
      ctx.fillStyle = aurora; ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1.5;
    for (let x = 86; x < w; x += 106) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 140; y < h; y += 106) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(38, 38, w - 76, h - 76, 48); ctx.stroke();
    faceMap.needsUpdate = true;
  }
  function drawText() {
    const f = fonts(), w = TEX_W, h = TEX_H, detail = detailCanvas.getContext('2d'), headline = headlineCanvas.getContext('2d');
    detail.clearRect(0, 0, w, h); headline.clearRect(0, 0, w, h);
    for (const ctx of [detail, headline]) { ctx.shadowColor = 'rgba(0,0,0,.38)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillStyle = config.textColor; ctx.textBaseline = 'middle'; }
    const spacing = (ctx, value) => { if ('letterSpacing' in ctx) ctx.letterSpacing = value; };
    detail.font = f.brand; spacing(detail, '-0.36px'); detail.textAlign = 'left';
    lines(config.brand).forEach((line, i) => detail.fillText(line, 88, 196 + i * 42));
    detail.font = f.name; spacing(detail, '-0.38px');
    lines(config.name).forEach((line, i) => detail.fillText(line, 86, 1288 + i * 44));
    detail.font = f.meta; spacing(detail, '0px'); detail.textAlign = 'right'; detail.globalAlpha = 0.92;
    [config.job, config.company].forEach((line, i) => detail.fillText(String(line || ''), 938, 1300 + i * 34));
    detail.globalAlpha = 1;
    headline.font = f.role; spacing(headline, '-4.4px'); headline.textAlign = 'left';
    const roles = lines(config.role); roles.forEach((line, i) => headline.fillText(line, 82, h * 0.62 + (i - (roles.length - 1) / 2) * 152));
    const shadow = shadowCanvas.getContext('2d'), sw = shadowCanvas.width, sh = shadowCanvas.height;
    shadow.save(); shadow.clearRect(0, 0, sw, sh); shadow.filter = 'blur(10px)';
    shadow.drawImage(detailCanvas, 0, 0, sw, sh); shadow.drawImage(headlineCanvas, 0, 0, sw, sh);
    shadow.filter = 'none'; shadow.globalCompositeOperation = 'source-in'; shadow.fillStyle = '#000'; shadow.fillRect(0, 0, sw, sh); shadow.restore();
    detailMap.needsUpdate = headlineMap.needsUpdate = shadowMap.needsUpdate = true;
  }
  function loadFonts() {
    const key = config.fontFamily; if (key === fontKey || !document.fonts?.load) return; fontKey = key;
    Promise.allSettled(Object.values(fonts()).map(font => document.fonts.load(font))).then(() => { if (!destroyed) { drawText(); render(); } });
  }
  function loadImage() {
    if (config.image === imageSource) return;
    imageSource = config.image; image = null; root.dataset.image = imageSource ? 'loading' : 'none';
    if (!imageSource) { drawFace(); return; }
    const next = new Image(); next.crossOrigin = 'anonymous'; next.decoding = 'async';
    next.onload = () => { if (destroyed || imageSource !== config.image) return; image = next; root.dataset.image = 'ready'; drawFace(); render(); };
    next.onerror = () => { if (imageSource === config.image) { root.dataset.image = 'error'; drawFace(); render(); } };
    next.src = imageSource;
  }
  function applyAppearance() {
    root.style.background = config.background;
    strapMaterial.color.set(config.strapColor);
    metal.color.set(config.metalColor); darkMetal.color.set(config.metalColor).multiplyScalar(0.62);
    rimMetal.color.set(config.cardAccent).lerp(new Color(config.metalColor), 0.55);
    shadowMaterial.opacity = config.textShadow / 100 * 0.78;
    root.style.cursor = config.draggable ? 'grab' : 'default';
    root.setAttribute('aria-label', `${lines(config.role).join(' ')} 工牌，${config.draggable ? '拖拽卡片拉动挂绳，' : ''}方向键左右轻推`);
  }

  function pose() {
    const p = state.clasp, m = state.mid;
    const strapRoll = Math.atan2(p.x - m.x, m.y - p.y), strapPitch = Math.atan2(p.z - m.z, m.y - p.y);
    clasp.root.position.set(p.x, p.y, p.z);
    clasp.root.rotation.set(-strapPitch * 0.7, state.yaw * 0.5, strapRoll * 0.7);
    clasp.swivel.rotation.set(state.pitch + strapPitch * 0.3, state.yaw * 0.5, state.roll - strapRoll * 0.3);
    updateStrap(strapGeom, anchor, m, p, state.yaw * 0.5 * 0.58);
    const float = Math.max(0, config.textFloat / 100), parallax = Math.max(0, config.textParallax / 100);
    const sx = (Math.sin(state.yaw) + state.look.x * 0.68) * parallax, sy = (Math.sin(state.pitch) - state.look.y * 0.62) * parallax;
    const base = -CARD_H / 2;
    detailLayer.position.set(sx * 0.14, base + sy * 0.12, 0.039 + float * 0.19);
    detailLayer.rotation.set(-sy * 0.08, sx * 0.11, -state.roll * parallax * 0.08);
    headlineLayer.position.set(sx * 0.27, base + sy * 0.23, 0.039 + float * 0.35);
    headlineLayer.rotation.set(-sy * 0.15, sx * 0.2, -state.roll * parallax * 0.14);
    shadowLayer.visible = config.textShadow > 0 && config.textFloat > 2;
    shadowLayer.position.set(-sx * 0.085 + 0.028 * float, base - sy * 0.085 - 0.042 * float, 0.042);
  }
  function render() { if (destroyed) return; pose(); renderer.render(scene, camera); }
  function tick(time) {
    frame = 0; if (destroyed || !visible) { last = 0; return; }
    const dt = last ? Math.min(0.05, Math.max(0.001, (time - last) / 1000)) : 1 / 60; last = time;
    stepLanyard(state, dt, rig, physicsConfig()); render();
    if (isLanyardSettled(state, rig, physicsConfig())) { restLanyardKeepLook(); render(); last = 0; root.dataset.motion = 'rest'; return; }
    frame = requestAnimationFrame(tick);
  }
  function restLanyardKeepLook() { const look = { ...state.look }, target = { ...state.lookTarget }, yaw = state.yaw, pitch = state.pitch; restLanyard(state, rig, config); Object.assign(state.look, look); Object.assign(state.lookTarget, target); state.yaw = yaw; state.pitch = pitch; }
  function wake() { if (!frame && !destroyed && visible) { root.dataset.motion = 'moving'; last = 0; frame = requestAnimationFrame(tick); } }

  function toPointer(event) {
    const rect = root.getBoundingClientRect(); if (!rect.width || !rect.height) return false;
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -((event.clientY - rect.top) / rect.height * 2 - 1));
    raycaster.setFromCamera(pointer, camera); return true;
  }
  function hitCard() { return raycaster.intersectObject(cardMesh, false)[0]; }
  function release(event) {
    if (pointerId === null || (event && event.pointerId !== undefined && event.pointerId !== pointerId)) return;
    try { if (root.hasPointerCapture(pointerId)) root.releasePointerCapture(pointerId); } catch {}
    pointerId = null; endDrag(state); root.dataset.dragging = 'false'; root.style.cursor = config.draggable ? 'grab' : 'default'; wake();
  }
  root.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !config.draggable || !toPointer(event)) return;
    const found = hitCard(); if (!found) return;
    event.preventDefault(); root.focus({ preventScroll: true });
    pointerId = event.pointerId; dragPlane.setFromNormalAndCoplanarPoint(new Vector3(0, 0, 1), found.point);
    const local = cardMesh.worldToLocal(found.point.clone());
    beginDrag(state, found.point, local); root.dataset.dragging = 'true'; root.style.cursor = 'grabbing';
    try { root.setPointerCapture(pointerId); } catch {}
    wake();
  }, { signal });
  root.addEventListener('pointermove', event => {
    if (!toPointer(event)) return;
    state.lookTarget.x = Math.max(-1, Math.min(1, pointer.x)); state.lookTarget.y = Math.max(-1, Math.min(1, pointer.y));
    if (pointerId !== null && event.pointerId === pointerId) { if (raycaster.ray.intersectPlane(dragPlane, hit)) moveDrag(state, hit); }
    else if (event.pointerType !== 'touch' && lastPointer && hitCard()) nudgeLanyard(state, pointer.x - lastPointer.x, pointer.y - lastPointer.y, physicsConfig());
    lastPointer = { x: pointer.x, y: pointer.y }; wake();
  }, { signal, passive: true });
  root.addEventListener('pointerup', release, { signal });
  root.addEventListener('pointercancel', release, { signal });
  root.addEventListener('lostpointercapture', release, { signal });
  root.addEventListener('pointerleave', () => { lastPointer = null; if (pointerId === null) { state.lookTarget.x = state.lookTarget.y = 0; wake(); } }, { signal });
  // Touches that start on the card drag it; elsewhere the page keeps scrolling.
  root.addEventListener('touchstart', event => {
    const touch = event.touches[0]; if (!touch || !config.draggable || !toPointer(touch)) return;
    if (hitCard()) event.preventDefault();
  }, { signal, passive: false });
  root.addEventListener('keydown', event => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return; event.preventDefault(); impulseLanyard(state, direction * (reduced.matches ? 0.4 : 1)); wake();
  }, { signal });
  addEventListener('blur', () => release(), { signal });

  const resize = new ResizeObserver(() => { if (fitCamera() && !state.drag) restLanyardKeepLook(); render(); });
  resize.observe(root);
  const intersection = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? true; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0; } });
  intersection.observe(root);
  document.fonts?.addEventListener?.('loadingdone', drawTextAndRender);
  function drawTextAndRender() { if (!destroyed) { drawText(); render(); } }

  fitCamera(); restLanyard(state, rig, config); applyAppearance(); drawFace(); drawText(); loadImage(); loadFonts(); render();
  root.dataset.motion = 'rest';

  return {
    update(next = {}) {
      const previous = config; config = { ...config, ...next };
      applyAppearance(); loadImage(); loadFonts();
      const faceKeys = ['overlay', 'cardBase', 'cardAccent', 'cardSecondary'], textKeys = ['brand', 'role', 'name', 'job', 'company', 'textColor', 'fontFamily'];
      if (faceKeys.some(k => previous[k] !== config[k])) drawFace();
      if (textKeys.some(k => previous[k] !== config[k])) drawText();
      if (fitCamera() && !state.drag) { wake(); }
      if (previous.restingYaw !== config.restingYaw || previous.textParallax !== config.textParallax) wake();
      render();
    },
    getConfig: () => ({ ...config }),
    release() { release(); state.lookTarget.x = state.lookTarget.y = 0; wake(); },
    reset() { release(); cancelAnimationFrame(frame); frame = 0; fitCamera(); restLanyard(state, rig, config); lastPointer = null; render(); root.dataset.motion = 'rest'; },
    destroy() {
      if (destroyed) return; destroyed = true; abort.abort(); cancelAnimationFrame(frame); resize.disconnect(); intersection.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', drawTextAndRender);
      geometries.forEach(g => g.dispose()); disposables.forEach(d => d.dispose());
      renderer.dispose(); renderer.forceContextLoss(); view.remove();
      delete root.dataset.renderer; delete root.dataset.motion;
    }
  };
}

export const LibraryLanyardBadge = { mount: mountLanyardBadge, defaults: LANYARD_DEFAULTS };
if (typeof window !== 'undefined') window.LibraryLanyardBadge = LibraryLanyardBadge;
