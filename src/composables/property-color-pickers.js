/* Parameter fields reuse the collected Color Picker panel and its interaction runtime. */
import '../../single-web/components/input/color-picker-studio/color-math.js';
import '../../single-web/components/input/color-picker-studio/effect.js';
import '../../single-web/components/input/color-picker-studio/picker.css';

export function mountPropertyColorPickers(site) {
  const events = new AbortController();
  const fields = [];
  let portal, runtime, observer, active, pointerToggle;
  let disposed = false;
  const listen = (target, type, handler, options = {}) => target.addEventListener(type, handler, { ...options, signal: events.signal });
  const isShown = () => portal && (portal.showPopover ? portal.matches(':popover-open') : !portal.hidden);
  function hidePortal() {
    if (!portal) return;
    if (portal.hidePopover) { if (isShown()) portal.hidePopover(); }
    else portal.hidden = true;
  }
  function position() {
    if (!active || !isShown()) return;
    const anchor = active.trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft || 0, top = viewport?.offsetTop || 0;
    const width = viewport?.width || innerWidth, height = viewport?.height || innerHeight;
    if (anchor.bottom < top || anchor.top > top + height || !active.trigger.getClientRects().length) {
      runtime.close(false, true); return;
    }
    const panel = portal.querySelector('.cp-panel');
    const w = panel.offsetWidth, h = panel.offsetHeight, gap = 8, gutter = 16;
    const clamp = (value, min, max) => Math.max(min, Math.min(Math.max(min, max), value));
    const x = clamp(anchor.left, left + gutter, left + width - w - gutter);
    const below = anchor.bottom + gap;
    const y = below + h <= top + height - gutter ? below : anchor.top - h - gap;
    portal.style.left = x + 'px';
    portal.style.top = clamp(y, top + gutter, top + height - h - gutter) + 'px';
  }
  function closeField(restoreFocus) {
    const previous = active;
    active = null;
    if (!previous) return;
    previous.trigger.setAttribute('aria-expanded', 'false');
    previous.trigger.removeAttribute('aria-controls');
    if (previous.initial !== previous.control.value) previous.control.dispatchEvent(new Event('change', { bubbles: true }));
    if (restoreFocus && !previous.trigger.disabled) previous.trigger.focus({ preventScroll: true });
  }
  function createPortal() {
    portal = document.createElement('div');
    portal.className = 'library-property-picker';
    portal.dataset.appearance = 'light';
    if (portal.showPopover) portal.setAttribute('popover', 'manual');
    else portal.hidden = true;
    document.body.append(portal);
    runtime = window.LibraryColorPicker.mount(portal, {
      allowAlpha: false,
      checkIcon: site.icon('check'), addIcon: site.icon('plus-03')
    });
    listen(portal, 'colorchange', event => {
      if (!active) return;
      const value = event.detail.value;
      if (!/^#[\da-f]{6}$/i.test(value) || active.control.value.toLowerCase() === value.toLowerCase()) return;
      active.control.value = value;
      active.control.dispatchEvent(new Event('input', { bubbles: true }));
    });
    listen(portal, 'openchange', event => {
      if (!event.detail.open) closeField(event.detail.restoreFocus);
    });
    listen(portal, 'toggle', event => {
      if (event.newState === 'closed' && active) runtime.close(false, true);
    });
    observer = new MutationObserver(() => {
      if (portal.querySelector('.cp-float').hidden && !active) hidePortal();
    });
    observer.observe(portal.querySelector('.cp-float'), { attributes: true, attributeFilter: ['hidden'] });
  }
  function open(field) {
    if (disposed || field.control.disabled) return;
    if (active === field) { runtime.close(true); return; }
    if (!runtime) createPortal();
    runtime.close(false, true);
    hidePortal();
    active = field;
    field.initial = field.control.value;
    runtime.update({ value: field.control.value, label: field.label, allowAlpha: false });
    portal.querySelector('.cp-panel').setAttribute('aria-label', field.label + '颜色选择器');
    field.trigger.setAttribute('aria-expanded', 'true');
    field.trigger.setAttribute('aria-controls', portal.querySelector('.cp-panel').id);
    if (portal.showPopover) portal.showPopover();
    else portal.hidden = false;
    runtime.open(false);
    position();
    portal.querySelector('.cp-areaThumb').focus({ preventScroll: true });
  }
  function sync() {
    for (const field of fields) {
      field.trigger.style.backgroundColor = field.control.value;
      field.trigger.disabled = field.control.disabled;
    }
    if (!active) return;
    if (active.control.disabled || !active.trigger.getClientRects().length) { runtime.close(false, true); return; }
    if (runtime.snapshot().value.toLowerCase() !== active.control.value.toLowerCase()) runtime.update({ value: active.control.value });
  }
  for (const panel of document.querySelectorAll('.main-shell .settings')) {
    for (const control of panel.querySelectorAll('input[type=color]')) {
      const row = control.closest('.library-property');
      if (!row || row.querySelector('.library-property-color-trigger')) continue;
      const label = row.querySelector('.library-property-label');
      const name = label.textContent.replace(/#[\da-f]{6}/ig, '').trim();
      const trigger = document.createElement('button');
      trigger.type = 'button'; trigger.id = control.id + '-picker';
      trigger.className = 'library-property-color-trigger';
      trigger.setAttribute('aria-label', name + '，打开颜色选择器');
      trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
      const field = { control, trigger, label: name, originalFor: label.htmlFor, originalTab: control.getAttribute('tabindex'), originalAria: control.getAttribute('aria-hidden'), labelNode: label };
      fields.push(field);
      control.classList.add('library-property-native-color');
      control.tabIndex = -1; control.setAttribute('aria-hidden', 'true');
      label.htmlFor = trigger.id;
      control.before(trigger);
      listen(trigger, 'click', event => {
        const closing = event.detail > 0 && pointerToggle === field;
        pointerToggle = null;
        if (!closing) open(field);
      });
    }
    listen(panel, 'library:properties-sync', sync);
  }
  // Capture before the picker's outside-click handler closes its external trigger.
  listen(document, 'pointerdown', event => {
    pointerToggle = active && (active.trigger.contains(event.target) || event.target.closest('label')?.control === active.trigger) ? active : null;
  }, { capture: true });
  listen(document, 'scroll', position, { capture: true, passive: true });
  listen(window, 'resize', position);
  if (window.visualViewport) {
    listen(window.visualViewport, 'resize', position);
    listen(window.visualViewport, 'scroll', position);
  }
  sync();
  return () => {
    disposed = true;
    events.abort(); observer?.disconnect();
    active = null;
    runtime?.destroy(); hidePortal(); portal?.remove();
    for (const field of fields) {
      field.trigger.remove(); field.control.classList.remove('library-property-native-color');
      field.labelNode.htmlFor = field.originalFor;
      for (const [name, value] of [['tabindex', field.originalTab], ['aria-hidden', field.originalAria]]) {
        if (value === null) field.control.removeAttribute(name); else field.control.setAttribute(name, value);
      }
    }
  };
}
