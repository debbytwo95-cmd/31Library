import { onMounted, onBeforeUnmount, watch } from 'vue';

// Match the Combobox highlight: critical damping, 0.14s, four integration steps.
export function useCategoryHighlight(list, highlight, selection, categories) {
  const axes = ['x', 'y', 'width', 'height'];
  const position = {}, velocity = {}, target = {};
  let hovered = null, media, observer, frame = 0, last = 0, initialized = false, disposed = false, blurred = false;
  const valid = node => node?.isConnected && list.value?.contains(node) && !node.disabled;
  function current() {
    if (valid(hovered)) return hovered;
    const focused = document.activeElement;
    if (!blurred && valid(focused) && focused.matches('.category')) return focused;
    return list.value?.querySelector('.category.active:not(:disabled)');
  }
  function paint() {
    if (!highlight.value) return;
    Object.assign(highlight.value.style, {
      transform: `translate(${position.x}px, ${position.y}px)`,
      width: position.width + 'px', height: position.height + 'px'
    });
  }
  function cancel() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function tick(now) {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000) / 4, frequency = 5.5 / .14;
    last = now;
    for (let step = 0; step < 4; step++) for (const axis of axes) {
      velocity[axis] += ((target[axis] - position[axis]) * frequency * frequency - 2 * frequency * velocity[axis]) * dt;
      position[axis] += velocity[axis] * dt;
    }
    let moving = false;
    for (const axis of axes) {
      if (Math.abs(target[axis] - position[axis]) < .2 && Math.abs(velocity[axis]) < 4) {
        position[axis] = target[axis]; velocity[axis] = 0;
      } else moving = true;
    }
    paint();
    if (moving) frame = requestAnimationFrame(tick);
  }
  function update(snap = false) {
    if (disposed || !highlight.value || !list.value) return;
    const node = current();
    highlight.value.style.opacity = node ? '1' : '0';
    if (!node) { cancel(); initialized = false; return; }
    Object.assign(target, { x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight });
    if (snap || !initialized || media?.matches || document.hidden) {
      cancel();
      for (const axis of axes) { position[axis] = target[axis]; velocity[axis] = 0; }
      initialized = true; paint();
    } else if (!frame && axes.some(axis => target[axis] !== position[axis])) {
      last = performance.now(); frame = requestAnimationFrame(tick);
    }
  }
  function pointer(event) {
    if (event.pointerType === 'touch') return;
    const node = event.target.closest('.category');
    if (valid(node) && hovered !== node) { hovered = node; update(); }
  }
  function leave(event) { if (event.pointerType !== 'touch') { hovered = null; update(); } }
  function focus() { hovered = null; update(); }
  function focusout() { queueMicrotask(() => update()); }
  function settle() { hovered = null; update(true); }
  function blur() { blurred = true; settle(); }
  function resume() { blurred = false; update(true); }
  function resize() { update(true); }
  function observe() {
    observer?.disconnect();
    if (list.value) {
      observer?.observe(list.value);
      list.value.querySelectorAll('.category').forEach(node => observer?.observe(node));
    }
    update(true);
  }
  watch(selection, () => update(), { flush: 'post' });
  watch(categories, () => { hovered = null; observe(); }, { flush: 'post' });
  onMounted(() => {
    media = matchMedia('(prefers-reduced-motion: reduce)');
    observer = new ResizeObserver(resize); observe();
    media.addEventListener('change', settle);
    window.addEventListener('resize', resize);
    window.addEventListener('blur', blur);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', settle);
    document.fonts.ready.then(() => update(true));
  });
  onBeforeUnmount(() => {
    disposed = true; cancel(); observer?.disconnect();
    media?.removeEventListener('change', settle);
    window.removeEventListener('resize', resize);
    window.removeEventListener('blur', blur);
    window.removeEventListener('focus', resume);
    document.removeEventListener('visibilitychange', settle);
  });
  return { pointer, leave, focus, focusout, settle };
}
