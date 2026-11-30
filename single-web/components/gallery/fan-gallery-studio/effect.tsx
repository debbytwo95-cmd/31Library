import React, { createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { FanGallery, type FanGalleryProps, type FanGalleryHandle } from './components/fan-gallery';

const defaults = {
  cardWidth: 162, aspectRatio: 0.8, spacing: 0.69, curve: 0.14, tilt: 14.5,
  lift: 42, spread: 0.2, stackFrom: 'left', speed: 0.7, stagger: 0.09,
  bounce: 0.35, hoverSpeed: 0.28, radius: 18, entrance: 'stack', trigger: 'scroll',
  viewportStart: 75, once: true, showTitle: false,
} satisfies Omit<FanGalleryProps, 'items'>;
const mounted = new WeakMap<HTMLElement, ReturnType<typeof mount>>();
function mount(element: HTMLElement, initial: Partial<FanGalleryProps> = {}, items: FanGalleryProps['items'] = [], playButton: HTMLButtonElement | null = null) {
  mounted.get(element)?.destroy();
  const root = createRoot(element), handle = createRef<FanGalleryHandle>();
  let config: FanGalleryProps = { ...defaults, ...initial, items: items.map(item => ({ ...item })) };
  let destroyed = false;
  function render() {
    if (!destroyed) flushSync(() => root.render(<FanGallery {...config} ref={handle} />));
  }
  const api = {
    update(patch: Partial<FanGalleryProps>) { if (destroyed) return; config = { ...config, ...patch }; render(); },
    play() { if (!destroyed) handle.current?.play(); },
    replay() { if (!destroyed) handle.current?.replay(); },
    finish() { if (!destroyed) handle.current?.finish(); },
    reset() { if (destroyed) return; config = { ...defaults, items: config.items, onLayout: config.onLayout }; render(); api.finish(); },
    getConfig() { return { ...config, items: config.items.map(item => ({ ...item })) }; },
    destroy() {
      if (destroyed) return;
      destroyed = true; playButton?.removeEventListener('click', api.replay); flushSync(() => root.unmount()); mounted.delete(element);
    },
  };
  playButton?.addEventListener('click', api.replay);
  mounted.set(element, api); render(); return api;
}
const host = window as typeof window & { LibraryFanGallery?: unknown };
Object.assign(window, { LibraryFanGallery: host.LibraryFanGallery || { defaults: Object.freeze(defaults), mount } });
