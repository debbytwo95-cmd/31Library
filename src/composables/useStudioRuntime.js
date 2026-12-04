import { onMounted, onBeforeUnmount } from 'vue';
import { useSite } from '../site-context.js';

const buildVersion = __LIBRARY_BUILD_VERSION__;

// Preserve standalone runtimes: delivery fetches these exact, unbundled sources.
function loadScript(descriptor) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const url = new URL(descriptor.src, location.href);
    if (url.origin === location.origin) url.searchParams.set('library-build', buildVersion);
    script.src = url.href;
    script.dataset.libraryBuild = buildVersion;
    if (descriptor.type) script.type = descriptor.type;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Failed to load studio runtime: ' + script.src));
    document.body.append(script);
  });
}

export function useStudioRuntime(scripts) {
  const site = useSite();
  let disposed = false;
  let observer;
  let stage;
  let button;
  let destroyColorPickers;
  function report() {
    if (button) stage.style.setProperty('--cover-component-height', button.offsetHeight + 'px');
    parent.postMessage({ type: 'library:cover-size', height: stage.offsetHeight }, location.origin);
  }
  function open(event) {
    if (event.target.closest('button')) parent.postMessage({ type: 'library:cover-open' }, location.origin);
  }
  function blur() { button?.blur(); }
  onMounted(async () => {
    document.documentElement.dataset.libraryBuild = buildVersion;
    if (site.category) document.querySelector('.workspace')?.setAttribute('data-category', site.category);
    for (const script of scripts) {
      if (disposed) return;
      await loadScript(script);
    }
    if (disposed) return;
    if (document.documentElement.hasAttribute('data-cover')) {
      stage = document.getElementById('preview-panel');
      button = stage.querySelector('#mag, #icon-cta, #curve-cta, #hold-cta');
      observer = new ResizeObserver(report);
      observer.observe(button || stage);
      document.fonts.ready.then(() => { if (!disposed) report(); });
      report();
      stage.addEventListener('click', open);
      document.addEventListener('pointerleave', blur);
    } else if (document.querySelector('.main-shell .settings')) {
      await loadScript({ src: site.href('assets/property-controls.js') });
      if (!disposed && document.querySelector('.main-shell .settings input[type=color]')) {
        const { mountPropertyColorPickers } = await import('./property-color-pickers.js');
        if (!disposed) destroyColorPickers = mountPropertyColorPickers(site);
      }
    }
    if (!disposed) document.body.dataset.libraryReady = 'true';
  });
  onBeforeUnmount(() => {
    disposed = true;
    destroyColorPickers?.();
    observer?.disconnect();
    stage?.removeEventListener('click', open);
    document.removeEventListener('pointerleave', blur);
    document.querySelectorAll('*').forEach(node => node.libraryComponent?.destroy?.());
  });
}
