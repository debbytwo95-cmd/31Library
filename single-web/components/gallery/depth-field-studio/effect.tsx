import React, { createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { DepthField, type DepthFieldProps, type DepthFieldHandle } from './components/depth-field';

const defaults = {
  textAlign: 'center', title: 'Follow your\ncuriosity.', subtitle: '',
  buttonText: 'Explore components', buttonHref: '../../index.html',
  secondaryButtonText: 'Learn more', secondaryButtonHref: '#controls',
  fontFamily: "'Plus Jakarta Sans', 'Inter Variable', sans-serif",
  background: '#ffffff', color: '#242120', fontSize: 'clamp(2rem, 5.5cqw, 5rem)',
  speed: 5, entryBurst: 70, entryDuration: 2.8, entryDelay: 0, scrollBoost: 50,
  rotationSpeed: 11, rotationDirection: 'counterclockwise', spread: 12, depth: 96,
  count: 36, imageSize: 3.8, imageRadius: 0, paused: false, showText: false,
  imageOrigin: 'center', height: '100svh',
} satisfies Omit<DepthFieldProps, 'images'>;
const mounted = new WeakMap<HTMLElement, ReturnType<typeof mount>>();
function mount(element: HTMLElement, initial: Partial<DepthFieldProps> = {}, images: readonly string[] = []) {
  mounted.get(element)?.destroy();
  const reactRoot = createRoot(element), handle = createRef<DepthFieldHandle>();
  let config: DepthFieldProps = { ...defaults, ...initial, images: [...images] };
  let visible = true, destroyed = false;
  function render() {
    if (destroyed) return;
    flushSync(() => reactRoot.render(<DepthField {...config} paused={config.paused || !visible} ref={handle} />));
  }
  const api = {
    update(patch: Partial<DepthFieldProps>) { config = { ...config, ...patch }; render(); },
    pause() { api.update({ paused: true }); },
    resume() { api.update({ paused: false }); },
    replay() { if (!destroyed) flushSync(() => handle.current?.replay()); },
    reset() { config = { ...defaults, images: config.images, paused: true }; render(); api.replay(); },
    setVisible(value: boolean) { visible = value; render(); },
    getConfig() { return { ...config, images: [...config.images] }; },
    destroy() {
      if (destroyed) return;
      destroyed = true; flushSync(() => reactRoot.unmount()); mounted.delete(element);
    },
  };
  mounted.set(element, api); render(); return api;
}
const host = window as typeof window & { LibraryDepthField?: unknown };
Object.assign(window, { LibraryDepthField: host.LibraryDepthField || { defaults: Object.freeze(defaults), mount } });
