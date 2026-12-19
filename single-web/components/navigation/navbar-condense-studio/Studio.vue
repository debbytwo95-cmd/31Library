<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{ src:'effect.js' }, { src:'../../../../assets/copy-springs.js' }, { src:'../../../../assets/delivery.js' }, { src:'app.js' }]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Navbar Condense" category="导航" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="收缩导航工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field" tabindex="0" role="region" aria-label="滚动预览"><header id="navbar-condense" class="library-navbar-condense"></header></div>
            </div>
            <CodePanel filename="navbar-condense.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="滚动收放 · 自适应菜单" />
          </div>
          <SettingsPanel aria-label="导航参数">
            <section class="intro">
              <div class="eyebrow"><span>NAVBAR CONDENSE · 收缩导航</span><span class="tag">滚动 / 点击</span></div>
              <div class="title-row"><h1>Navbar Condense<span class="title-period">.</span></h1></div>
              <p class="intro-copy">在预览区向下滚动。<span>超过收缩距离后导航变为悬浮圆角条，回到顶部附近展开。窄屏点击更多按钮打开菜单。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div v-for="item in [
              {id:'condenseAt',label:'收缩距离',min:20,max:160,value:40,unit:'px'},
              {id:'expandAt',label:'展开距离',min:1,max:19,value:8,unit:'px'},
              {id:'width',label:'收缩最大宽度',min:740,max:960,value:760,unit:'px'},
              {id:'radius',label:'收缩圆角',min:0,max:28,value:16,unit:'px'},
              {id:'duration',label:'过渡时长',min:100,max:1000,value:500,unit:'ms'}
            ]" :key="item.id" class="range-control">
              <label :for="item.id">{{ item.label }}<output :id="item.id + '-output'" :for="item.id">{{ item.value }}<span>{{ item.unit }}</span></output></label>
              <input :id="item.id" type="range" :min="item.min" :max="item.max" step="1" :value="item.value">
            </div>
            <section class="nc-editor" aria-label="导航项">
              <div class="nc-heading"><h3>导航项</h3><button type="button" id="nc-add">新增导航项</button></div>
              <div id="nc-rows">
                <div class="nc-row">
                  <div class="nc-heading">
                    <label><input type="radio" name="nc-default">默认选中</label>
                    <button type="button" class="nc-remove">删除</button>
                  </div>
                  <label>文字<input name="nc-label" placeholder="导航文字" autocomplete="off"></label>
                  <label>链接<input name="nc-href" placeholder="#" spellcheck="false" autocomplete="off"></label>
                  <small hidden>地址无效，将使用 #</small>
                </div>
              </div>
            </section>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>在预览区滚动、触屏滑动，或聚焦后按 Page Down 和 Home 体验收放。两个阈值之间保持当前形态。用 Tab 聚焦链接，按 Enter 选中，或直接轻触链接。预览只切换选中项，导出后按链接跳转。可填写相对路径、锚点、HTTP(S)、mailto 或 tel 地址，留空或填写 # 时不跳转。用 links 中的 label 和 href 设置文字和地址，activeIndex 从 0 开始指定默认项。</p>
        <p>将带有 library-navbar-condense 类的 header 放在页面顶部，滚动时导航会吸附在容器顶端。引入样式与脚本后调用 <code>LibraryNavbarCondense.mount(root, config)</code>，返回的实例支持 update、reset 和 destroy。组件监听最近的纵向滚动容器或页面，需有足够的滚动内容。用 brand、ctaLabel、ctaHref、signInHref 设置品牌、按钮及登录链接。按 Escape 关闭菜单并返回开关。</p>
        <p hidden data-reference-source>Prestige UI https://prestigeui.com/components/navbar-condense</p>
      </section>
    </main>
  </div>
</template>
