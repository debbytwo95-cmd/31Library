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
    // The effect surface can differ from the workbench theme (e.g. a dark canvas).
    let tone = stage.dataset.coverTone || stage.dataset.theme || 'light';
    let channels;
    {
      // A button's own fill is foreground; its caption sits on the cover stage.
      const surface = site.category === 'button' ? stage : stage.querySelector('.field > *');
      const configured = surface?.libraryComponent?.getConfig?.().background;
      const background = getComputedStyle(surface || stage).backgroundColor;
      channels = /^#[\da-f]{6}$/i.test(configured)
        ? configured.slice(1).match(/../g).map(channel => parseInt(channel, 16))
        : background.match(/[\d.]+/g)?.map(Number);
      if (!channels || channels.length < 3 || (channels.length > 3 && channels[3] !== 1)) channels = getComputedStyle(stage).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (channels?.length >= 3 && (channels.length === 3 || channels[3] === 1)) {
        const brightness = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
        if (!stage.dataset.coverTone) tone = brightness < 128 ? 'dark' : 'light';
        else if ((brightness < 128) !== (tone === 'dark')) channels = tone === 'dark' ? [24, 24, 28] : [247, 247, 248];
      } else channels = tone === 'dark' ? [24, 24, 28] : [247, 247, 248];
    }
    parent.postMessage({ type: 'library:cover-size', height: stage.offsetHeight, tone, background: channels.slice(0, 3) }, location.origin);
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
