<script setup>
import { nextTick } from 'vue';
import { useSite } from '../site-context.js';
import { websites } from '../websites.js';

const site = useSite();
async function browse() {
  site.query.value = '';
  await nextTick();
  const grid = document.getElementById('grid');
  grid.querySelector('a')?.focus({ preventScroll: true });
  grid.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
</script>

<template>
  <div class="title website-intro">
    <button class="announcement" type="button" @click="browse">
      <span class="brands" aria-hidden="true">
        <img v-for="id in ['08', '09', '12']" :key="id" :src="site.href('assets/images/websites/logo/logo-' + id + '.svg')" alt="">
      </span>
      <strong>NEW</strong>
      <span>新增 {{ websites.length }} 个网站案例<span class="categories"> · {{ websites.map(item => item.categoryLabel).join('、') }}</span></span>
      <img :src="site.icon('arrow-right')" width="16" height="16" alt="">
    </button>
    <h1><span>从一个组件，</span><span>到一个完整网站。</span></h1>
    <p id="description"><span>用精心设计的组件、区块与动效，</span><span>构建真实的网站体验。</span><br>探索不同的组合方式，让设计灵感落地。</p>
    <div class="actions">
      <button type="button" @click="browse">浏览网站<img :src="site.icon('arrow-right')" width="17" height="17" alt=""></button>
      <a :href="site.sectionHref('components')"><img :src="site.icon('code')" width="17" height="17" alt="">探索组件</a>
    </div>
    <small>所有网站均由 31Library 中的组件与区块构建。</small>
  </div>
</template>

<style scoped>
.website-intro {
    container-type: inline-size;
    text-align: center;
}
.announcement, .actions > * {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: #fff;
    border: 1px solid #e1e2eb;
    border-radius: 999px;
    box-shadow: 0 5px 12px -6px #11132630;
    font-weight: 500;
}
.announcement { min-height: 42px; padding: 5px 14px 5px 6px; font-size: 13px; }
.brands { display: flex; }
.brands img {
    width: 40px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid white;
    background: linear-gradient(145deg, #19264b, #af5438);
}
.brands img + img { margin-left: -10px; background: linear-gradient(145deg, #9d6cf9, #32058b); }
.brands img:last-child { background: linear-gradient(145deg, #020307, #00794a); }
.announcement strong { font-size: 10px; line-height: 20px; padding: 0 7px; color: white; background: #354fcd; border-radius: 999px; }
.website-intro h1 { margin: 26px 0 6px; font-size: min(48px, 12cqw); line-height: 1.2; letter-spacing: -.04em; font-weight: 700; }
h1 span { display: block; width: fit-content; margin-inline: auto; padding-left: .5em; }
h1 span:last-child {
    background: linear-gradient(90deg, #ff7800 10%, #146bff 92%);
    background-clip: text;
    color: transparent;
}
.website-intro p { margin: 0; font-size: 15px; line-height: 1.7; color: var(--library-text-secondary); text-wrap: balance; }
.actions { display: flex; gap: 10px; justify-content: center; margin: 28px 0 13px; }
.actions > * { min-height: 48px; padding: 0 24px; font-size: 15px; font-weight: 600; }
.actions button { color: white; border-color: #18181c; background: linear-gradient(#303034, #101013); box-shadow: inset 0 1px #ffffff40, 0 6px 12px -5px #11132650; }
.actions button img { filter: invert(1); }
.actions a img { filter: brightness(0) saturate(100%) invert(29%) sepia(97%) saturate(4700%) hue-rotate(229deg); }
.actions > *:hover, .announcement:hover { border-color: #a9acbd; }
.actions button:hover { background: #101013; }
small { display: block; color: var(--library-text-secondary); font-size: 13px; line-height: 20px; }
@media (max-width: 700px) {
    .announcement { gap: 6px; padding-inline: 10px; font-size: 12px; }
    .brands { display: none; }
    .actions > * { padding-inline: 16px; gap: 6px; }
}
@container (max-width: 374px) {
    .website-intro p span { display: inline-block; }
    small { text-wrap: balance; }
}
@container (max-width: 300px) {
    .categories { display: none; }
}
@media (forced-colors: active) { h1 span:last-child { color: CanvasText; } }
</style>
