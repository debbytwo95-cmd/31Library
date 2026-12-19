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
    <header class="topbar"><StudioBreadcrumbs title="Navbar Pill" category="导航" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="胶囊导航工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><header id="navbar-pill" class="library-navbar-pill"></header></div>
            </div>
            <CodePanel filename="navbar-pill.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="弹簧滑动 · 自适应宽度" />
          </div>
          <SettingsPanel aria-label="导航参数">
            <section class="intro">
              <div class="eyebrow"><span>NAVBAR PILL · 胶囊导航</span><span class="tag">悬停 / 点击</span></div>
              <div class="title-row"><h1>Navbar Pill<span class="title-period">.</span></h1></div>
              <p class="intro-copy">悬停预览，点击选中。<span>胶囊跟随指针滑动，随链接宽度伸缩。移出导航后回到当前页。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div v-for="item in [
              {id:'stiffness',label:'弹簧刚度',min:100,max:600,value:300},
              {id:'damping',label:'阻尼',min:18,max:50,value:32},
              {id:'padding',label:'水平内边距',min:10,max:32,value:24,unit:'px'},
              {id:'size',label:'字号',min:11,max:18,value:13,unit:'px'}
            ]" :key="item.id" class="range-control">
              <label :for="item.id">{{ item.label }}<output :id="item.id + '-output'" :for="item.id">{{ item.value }}<span>{{ item.unit }}</span></output></label>
              <input :id="item.id" type="range" :min="item.min" :max="item.max" step="1" :value="item.value">
            </div>
            <section class="np-editor" aria-label="导航项">
              <div class="np-heading"><h3>导航项</h3><button type="button" id="np-add">新增导航项</button></div>
              <div id="np-rows">
                <div class="np-row">
                  <div class="np-heading">
                    <label><input type="radio" name="np-default">默认选中</label>
                    <button type="button" class="np-remove">删除</button>
                  </div>
                  <label>文字<input name="np-label" placeholder="导航文字" autocomplete="off"></label>
                  <label>链接<input name="np-href" placeholder="#" spellcheck="false" autocomplete="off"></label>
                  <small hidden>地址无效，将使用 #</small>
                </div>
              </div>
            </section>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>用 Tab 聚焦链接，按 Enter 选中，或直接轻触链接。预览只切换选中项，导出后按链接跳转。可填写相对路径、锚点、HTTP(S)、mailto 或 tel 地址，留空或填写 # 时不跳转。用 links 中的 label 和 href 设置文字和地址，activeIndex 从 0 开始指定默认项。</p>
        <p>将带有 library-navbar-pill 类的 header 放在页面顶部，滚动时导航会吸附在容器顶端。引入样式与脚本后调用 <code>LibraryNavbarPill.mount(root, config)</code>，返回的实例支持 update、reset 和 destroy。窄屏自动缩小内边距，超长导航可横向滑动。</p>
        <p hidden data-reference-source>Prestige UI https://prestigeui.com/components/navbar-pill</p>
      </section>
    </main>
  </div>
</template>
