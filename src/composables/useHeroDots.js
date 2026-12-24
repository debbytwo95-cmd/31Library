import { onMounted, onBeforeUnmount } from 'vue';

// Local magnetic pockets drift through the grid; real input adds the same attraction.
export function useHeroDots(host, canvas) {
  let context, observer, intersection, motion, fine, scroller;
  let width = 0, height = 0, ratio = 1, frame = 0, last = 0, time = 0;
  let visible = true, disposed = false;
  let dots = [];
  const pointer = { x: 0, y: 0, active: false };
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function ambientFields() {
    const radius = Math.max(60, Math.min(width * .16, 145));
    return [
      { x: width * (.17 + Math.sin(time * .47) * .055), y: height * (.5 + Math.sin(time * .55) * .22), radius },
      { x: width * (.83 + Math.sin(time * .41 + 1.2) * .05), y: height * (.5 - Math.sin(time * .55) * .22), radius }
    ];
  }
  function attraction(dot, fields) {
    let x = 0, y = 0, energy = 0, totalWeight = 0;
    for (const field of fields) {
      const dx = field.x - dot.x, dy = field.y - dot.y;
      const distance = Math.hypot(dx, dy) / field.radius;
      const weight = falloff(distance);
      x += dx * weight; y += dy * weight; totalWeight += weight;
      energy = Math.max(energy, weight);
    }
    // Share one pull budget: overlapping fields cannot multiply the compression.
    const strength = .32 / (1 + totalWeight);
    return { x: x * strength, y: y * strength, energy };
  }
  function falloff(distance) {
    if (distance >= 2.5) return 0;
    return Math.exp(-distance * distance * 1.4) * (1 - (distance / 2.5) ** 2) ** 3;
  }
  function paint() {
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const ambient = !motion?.matches, fields = ambientFields();
    for (const dot of dots) {
      const energy = ambient ? dot.ambientEnergy : attraction(dot, fields).energy;
      context.beginPath();
      context.fillStyle = `rgba(24,24,28,${Math.min(1, (dot.alpha * (.018 + energy * .25) + dot.energy * .36) * 1.5)})`;
      context.arc(dot.x + (ambient ? dot.ax + dot.dx : 0), dot.y + (ambient ? dot.ay + dot.dy : 0), 1, 0, Math.PI * 2);
      context.fill();
    }
  }
  function resetPointer() {
    pointer.active = false;
    for (const dot of dots) dot.dx = dot.dy = dot.vx = dot.vy = dot.energy = 0;
  }
  function suspend() {
    stop(); resetPointer();
    paint();
  }
  function canAnimate() { return !disposed && visible && !document.hidden && !motion.matches; }
  function tick(now) {
    frame = 0;
    if (!canAnimate()) return;
    const elapsed = Math.min((now - last) / 1000, .04), step = elapsed / 4;
    last = now;
    time += elapsed;
    const fields = ambientFields();
    const input = pointer.active ? { x: pointer.x, y: pointer.y, radius: 145 } : null;
    const combinedFields = input ? [...fields, input] : fields;
    for (const dot of dots) {
      const target = attraction(dot, fields);
      const combined = input ? attraction(dot, combinedFields) : target;
      const influence = input ? falloff(Math.hypot(input.x - dot.x, input.y - dot.y) / input.radius) : 0;
      const tx = combined.x - target.x, ty = combined.y - target.y;
      for (let i = 0; i < 4; i++) {
        dot.avx += ((target.x - dot.ax) * 90 - dot.avx * 19) * step;
        dot.avy += ((target.y - dot.ay) * 90 - dot.avy * 19) * step;
        dot.ax += dot.avx * step;
        dot.ay += dot.avy * step;
        dot.vx += ((tx - dot.dx) * 90 - dot.vx * 19) * step;
        dot.vy += ((ty - dot.dy) * 90 - dot.vy * 19) * step;
        dot.dx += dot.vx * step;
        dot.dy += dot.vy * step;
      }
      dot.ambientEnergy += (target.energy - dot.ambientEnergy) * (1 - Math.exp(-elapsed * 6));
      dot.energy += (influence - dot.energy) * (1 - Math.exp(-elapsed * 12));
      if (Math.abs(tx - dot.dx) < .015 && Math.abs(ty - dot.dy) < .015 && Math.abs(dot.vx) + Math.abs(dot.vy) < .08 && Math.abs(influence - dot.energy) < .001) {
        dot.dx = tx; dot.dy = ty; dot.vx = dot.vy = 0; dot.energy = influence;
      }
    }
    paint();
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (frame || !canAnimate()) return;
    last = performance.now(); frame = requestAnimationFrame(tick);
  }
  function move(event) {
    if (event.pointerType === 'touch' || !canAnimate() || !fine.matches) return;
    const box = host.value.getBoundingClientRect();
    pointer.x = event.clientX - box.left; pointer.y = event.clientY - box.top;
    pointer.active = true; schedule();
  }
  function leave() { pointer.active = false; schedule(); }
  function resize() {
    if (disposed || !context || !host.value || !canvas.value) return;
    stop(); resetPointer();
    const box = host.value.getBoundingClientRect();
    width = box.width; height = box.height; ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.value.width = Math.round(width * ratio); canvas.value.height = Math.round(height * ratio);
    dots = [];
    const fields = ambientFields();
    const gap = 22, start = (width % gap) / 2;
    for (let y = 11; y < height; y += gap) for (let x = start; x < width; x += gap) {
      const nx = x / width, ny = y / height;
      const edge = Math.sin(Math.PI * nx) ** .5 * Math.sin(Math.PI * ny) ** 1.4;
      dots.push({ x, y, ax: 0, ay: 0, avx: 0, avy: 0, ambientEnergy: attraction({ x, y }, fields).energy,
        dx: 0, dy: 0, vx: 0, vy: 0, energy: 0, alpha: edge });
    }
    paint();
    schedule();
  }
  function visibility() { if (document.hidden) suspend(); else schedule(); }
  // A visible preview must keep flowing while the user works in another pane.
  function blur() { resetPointer(); }
  function focus() { schedule(); }
  function preference() { suspend(); schedule(); }
  function scroll() { resetPointer(); }
  onMounted(() => {
    context = canvas.value?.getContext('2d');
    if (!context) return;
    motion = matchMedia('(prefers-reduced-motion: reduce)');
    fine = matchMedia('(hover: hover) and (pointer: fine)');
    observer = new ResizeObserver(resize); observer.observe(host.value);
    intersection = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      visible = entry.isIntersecting;
      if (visible) schedule(); else suspend();
    });
    intersection.observe(host.value);
    host.value.addEventListener('pointermove', move, { passive: true });
    host.value.addEventListener('pointerleave', leave);
    host.value.addEventListener('pointercancel', resetPointer);
    scroller = host.value.closest('.catalog-content');
    scroller?.addEventListener('scroll', scroll, { passive: true });
    motion.addEventListener('change', preference); fine.addEventListener('change', resetPointer);
    window.addEventListener('blur', blur); window.addEventListener('focus', focus); window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', visibility);
    resize();
  });
  onBeforeUnmount(() => {
    disposed = true;
    stop(); observer?.disconnect(); intersection?.disconnect();
    host.value?.removeEventListener('pointermove', move);
    host.value?.removeEventListener('pointerleave', leave);
    host.value?.removeEventListener('pointercancel', resetPointer);
    scroller?.removeEventListener('scroll', scroll);
    motion?.removeEventListener('change', preference); fine?.removeEventListener('change', resetPointer);
    window.removeEventListener('blur', blur); window.removeEventListener('focus', focus); window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    dots = []; context = null;
  });
}
