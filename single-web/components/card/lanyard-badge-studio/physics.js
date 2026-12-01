/* Lanyard Badge physics: a damped strap pendulum with a swivelling card.
   Pure numbers only, so the same model drives preview, covers, exports and tests. */
export const PHYSICS_DEFAULTS = { gravity: 65, damping: 45, swivel: 55, hoverNudge: 40, restingYaw: -7, textParallax: 92 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });

export function createLanyardState() {
  return {
    clasp: vec(), velocity: vec(), mid: vec(), midVelocity: vec(),
    roll: 0, rollVelocity: 0, pitch: 0, pitchVelocity: 0, yaw: 0, yawVelocity: 0,
    look: { x: 0, y: 0 }, lookTarget: { x: 0, y: 0 }, drag: null
  };
}

// rig: { anchorY, length } — the strap hangs `length` below a fixed anchor above the view.
export function restLanyard(state, rig, config = PHYSICS_DEFAULTS) {
  const yaw = (config.restingYaw ?? PHYSICS_DEFAULTS.restingYaw) * Math.PI / 180;
  Object.assign(state.clasp, vec(0, rig.anchorY - rig.length, 0));
  Object.assign(state.velocity, vec());
  Object.assign(state.mid, vec(0, rig.anchorY - rig.length * 0.5, 0));
  Object.assign(state.midVelocity, vec());
  state.roll = state.rollVelocity = state.pitch = state.pitchVelocity = state.yawVelocity = 0;
  state.yaw = yaw;
  state.look.x = state.look.y = state.lookTarget.x = state.lookTarget.y = 0;
  state.drag = null;
  return state;
}

export function beginDrag(state, point, local = { x: 0, y: -1.8 }) {
  state.drag = { start: { ...point }, point: { ...point }, origin: { ...state.clasp }, local: { ...local } };
}
export function moveDrag(state, point) { if (state.drag) state.drag.point = { ...point }; }
export function endDrag(state) { state.drag = null; }

// A cursor sweeping across the card pushes it in the direction of travel.
export function nudgeLanyard(state, dx, dy, config = PHYSICS_DEFAULTS) {
  const strength = (config.hoverNudge ?? PHYSICS_DEFAULTS.hoverNudge) / 100 * 1.8;
  if (!strength || state.drag) return;
  state.velocity.x += dx * strength;
  state.velocity.y += dy * strength * 0.4;
  state.yawVelocity += dx * strength * 4.2;
  state.rollVelocity -= dx * strength * 1.4;
}

// Keyboard impulse: one discrete swing, the same as a short flick.
export function impulseLanyard(state, direction = 1) {
  state.velocity.x += direction * 1.6;
  state.yawVelocity += direction * 2.4;
}

function substep(state, dt, rig, config) {
  const gravity = clamp(config.gravity ?? 65, 0, 100) / 100;
  const damping = clamp(config.damping ?? 45, 0, 100) / 100;
  const swivel = clamp(config.swivel ?? 55, 0, 100) / 100;
  const calm = config.reducedMotion ? 2.2 : 1;
  const rest = vec(0, rig.anchorY - rig.length, 0);
  const restingYaw = (config.restingYaw ?? -7) * Math.PI / 180;
  const parallax = clamp(config.textParallax ?? 92, 0, 100) / 100;
  const ease = rate => 1 - Math.exp(-dt * rate);
  const p = state.clasp, v = state.velocity;
  state.look.x += (state.lookTarget.x - state.look.x) * ease(10);
  state.look.y += (state.lookTarget.y - state.look.y) * ease(10);
  let rollTarget, pitchTarget, yawTarget;
  if (state.drag) {
    const dx = state.drag.point.x - state.drag.start.x, dy = state.drag.point.y - state.drag.start.y;
    const before = { ...p };
    const target = {
      x: clamp(state.drag.origin.x + dx, -2.6, 2.6),
      y: clamp(state.drag.origin.y + dy * 0.75, rig.anchorY - rig.length - 1.4, rig.anchorY - 0.6),
      z: clamp(Math.abs(dx) * 0.12, 0, 0.6)
    };
    const follow = ease(24);
    p.x += (target.x - p.x) * follow; p.y += (target.y - p.y) * follow; p.z += (target.z - p.z) * follow;
    // Carry part of the hand speed into the release, so a flick keeps swinging.
    v.x = (p.x - before.x) / dt * 0.55; v.y = (p.y - before.y) / dt * 0.55; v.z = 0;
    rollTarget = clamp(-state.drag.local.x * 0.18 + dx * 0.16, -0.52, 0.52);
    pitchTarget = 0;
    yawTarget = restingYaw + dx * 0.28;
    state.roll += (rollTarget - state.roll) * ease(14); state.rollVelocity = 0;
    state.yaw += (yawTarget - state.yaw) * ease(12); state.yawVelocity = 0;
    state.pitch += (pitchTarget - state.pitch) * ease(12); state.pitchVelocity = 0;
  } else {
    const k = 24 + gravity * 38, c = (3.2 + damping * 5.5) * calm;
    v.x += (-k * (p.x - rest.x) - c * v.x) * dt;
    v.y += (-k * 1.35 * (p.y - rest.y) - c * 1.15 * v.y) * dt;
    v.z += (-k * (p.z - rest.z) - c * v.z) * dt;
    p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
    // The strap can stretch a little but never further than 1.35× its length.
    const ax = p.x, ay = p.y - rig.anchorY, az = p.z, reach = Math.hypot(ax, ay, az) || 1e-3, limit = rig.length * 1.35;
    if (reach > limit) { const s = limit / reach; p.x = ax * s; p.y = rig.anchorY + ay * s; p.z = az * s; }
    if (p.y > rig.anchorY - 0.6) { p.y = rig.anchorY - 0.6; if (v.y > 0) v.y *= -0.3; }
    const hang = Math.max(1e-3, rig.anchorY - p.y);
    const swing = Math.atan2(p.x, hang), lean = Math.atan2(p.z, hang);
    const ka = 22 + gravity * 28, ca = Math.max(1.2, 5.2 - swivel * 3) * (0.55 + damping * 0.85) * calm;
    rollTarget = swing * 0.45;
    pitchTarget = -lean * 0.45 - state.look.y * parallax * 0.11;
    yawTarget = restingYaw + state.look.x * parallax * 0.16;
    state.rollVelocity += (-ka * (state.roll - rollTarget) - ca * state.rollVelocity - v.x * 0.25) * dt;
    state.pitchVelocity += (-ka * (state.pitch - pitchTarget) - ca * state.pitchVelocity + v.z * 0.25) * dt;
    state.yawVelocity += (-ka * 0.5 * (state.yaw - yawTarget) - ca * 0.7 * state.yawVelocity) * dt;
    state.roll = clamp(state.roll + state.rollVelocity * dt, -0.65, 0.65);
    state.pitch = clamp(state.pitch + state.pitchVelocity * dt, -0.5, 0.5);
    state.yaw += state.yawVelocity * dt;
  }
  // The strap's midpoint trails the clasp, which gives the ribbon its lagging curve.
  const m = state.mid, mv = state.midVelocity, cx = p.x * 0.5, cy = (rig.anchorY + p.y) * 0.5, cz = p.z * 0.5;
  mv.x += (-42 * (m.x - cx) - 6.5 * mv.x) * dt; mv.z += (-42 * (m.z - cz) - 6.5 * mv.z) * dt;
  m.x += mv.x * dt; m.z += mv.z * dt; m.y = cy;
}

export function stepLanyard(state, dt, rig, config = PHYSICS_DEFAULTS) {
  let remaining = clamp(dt, 0, 1 / 20);
  while (remaining > 1e-6) {
    const slice = Math.min(remaining, 1 / 120);
    substep(state, slice, rig, config);
    remaining -= slice;
  }
  return state;
}

export function isLanyardSettled(state, rig, config = PHYSICS_DEFAULTS, epsilon = 2e-3) {
  if (state.drag) return false;
  const yaw = (config.restingYaw ?? -7) * Math.PI / 180;
  const p = state.clasp, v = state.velocity, m = state.mid;
  const parallax = clamp(config.textParallax ?? 92, 0, 100) / 100;
  const values = [
    p.x, p.y - (rig.anchorY - rig.length), p.z, v.x, v.y, v.z, m.x, m.z, state.midVelocity.x, state.midVelocity.z,
    state.roll, state.rollVelocity, state.pitchVelocity, state.yawVelocity,
    state.look.x - state.lookTarget.x, state.look.y - state.lookTarget.y,
    state.yaw - (yaw + state.look.x * parallax * 0.16), state.pitch + state.look.y * parallax * 0.11
  ];
  return values.every(value => Math.abs(value) < epsilon);
}
