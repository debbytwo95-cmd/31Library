const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const readTestPage = require('./read-test-page.cjs');

const directory = path.resolve(__dirname, '../single-web/components/card/lanyard-badge-studio');
const physics = () => import(pathToFileURL(path.join(directory, 'physics.js')).href);
const rig = { anchorY: 3, length: 1.9 };
const run = (p, state, seconds, config, hz = 60) => { for (let i = 0; i < seconds * hz; i++) p.stepLanyard(state, 1 / hz, rig, config); return state; };

test('rests motionless until a real input, then settles back to rest', async () => {
  const p = await physics(), config = { ...p.PHYSICS_DEFAULTS }, state = p.restLanyard(p.createLanyardState(), rig, config);
  run(p, state, 2, config);
  assert.ok(p.isLanyardSettled(state, rig, config), 'no idle sway or autonomous motion');
  assert.ok(Math.abs(state.clasp.y - (rig.anchorY - rig.length)) < 1e-9);
  p.beginDrag(state, { x: 0, y: -1, z: 0 }); p.moveDrag(state, { x: 1.2, y: -0.6, z: 0 });
  run(p, state, 0.4, config);
  assert.ok(state.clasp.x > 1, 'clasp follows the dragged card');
  assert.ok(state.clasp.y <= rig.anchorY - 0.6 + 1e-9);
  p.endDrag(state);
  run(p, state, 0.15, config);
  assert.ok(Math.abs(state.velocity.x) > 0.05 || Math.abs(state.clasp.x) > 0.3, 'release keeps swinging');
  run(p, state, 12, config);
  assert.ok(p.isLanyardSettled(state, rig, config), 'swing settles');
});

test('strap stretch is limited and reduced motion damps faster', async () => {
  const p = await physics(), config = { ...p.PHYSICS_DEFAULTS };
  const state = p.restLanyard(p.createLanyardState(), rig, config);
  state.velocity.x = 40; p.stepLanyard(state, 1 / 20, rig, config);
  const reach = Math.hypot(state.clasp.x, state.clasp.y - rig.anchorY, state.clasp.z);
  assert.ok(reach <= rig.length * 1.35 + 1e-9);
  const energy = reduced => { const s = p.restLanyard(p.createLanyardState(), rig, config); p.impulseLanyard(s, 1); run(p, s, 1, { ...config, reducedMotion: reduced }); return Math.abs(s.clasp.x) + Math.abs(s.velocity.x); };
  assert.ok(energy(true) < energy(false));
  const nudged = p.restLanyard(p.createLanyardState(), rig, config);
  p.nudgeLanyard(nudged, 0.2, 0, { ...config, hoverNudge: 0 });
  assert.equal(nudged.velocity.x, 0, 'hover nudge can be disabled');
});

test('integration is consistent across frame rates', async () => {
  const p = await physics(), config = { ...p.PHYSICS_DEFAULTS };
  const at = hz => { const s = p.restLanyard(p.createLanyardState(), rig, config); p.impulseLanyard(s, 1); return run(p, s, 1.5, config, hz).clasp.x; };
  assert.ok(Math.abs(at(60) - at(144)) < 0.02);
});

test('workbench template, runtime and catalog stay connected', () => {
  const page = readTestPage('single-web/components/card/lanyard-badge-studio/index.html');
  for (const id of ['lanyard', 'image', 'overlay', 'brand', 'role', 'name', 'job', 'company', 'textFloat', 'textParallax', 'textShadow', 'strapColor', 'metalColor', 'strapDrop', 'gravity', 'damping', 'swivel', 'hoverNudge', 'zoom', 'restingYaw', 'draggable', 'reset', 'copy-code', 'copy-prompt'])
    assert.match(page, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(page, /LIVE PLAYGROUND/i);
  const bundle = fs.readFileSync(path.join(directory, 'dist/lanyard-badge.js'), 'utf8');
  assert.match(bundle, /LibraryLanyardBadge/);
  assert.doesNotMatch(fs.readFileSync(path.join(directory, 'effect.js'), 'utf8'), /setInterval|idleSway|breeze/i);
  const app = fs.readFileSync(path.join(directory, 'app.js'), 'utf8');
  assert.match(app, /\.\.\/\.\.\/\.\.\/\.\.\/assets\/images\//);
  for (const file of app.match(/[a-z-]+\.jpg/g)) assert.ok(fs.existsSync(path.resolve(__dirname, '../assets/images', file)), file);
  const catalog = fs.readFileSync(path.resolve(__dirname, '../assets/catalog-data.js'), 'utf8');
  assert.match(catalog, /"id": "lanyard-badge-studio"/);
});
