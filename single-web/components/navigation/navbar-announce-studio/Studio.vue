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
    <header class="topbar"><StudioBreadcrumbs title="Navbar Announce" category="导航" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="公告导航工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><header id="navbar-announce" class="library-navbar-announce"></header></div>
            </div>
            <CodePanel filename="navbar-announce.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="公告折叠 · 自适应菜单" />
          </div>
          <SettingsPanel aria-label="导航参数">
            <section class="intro">
              <div class="eyebrow"><span>NAVBAR ANNOUNCE · 公告导航</span><span class="tag">点击 / 悬停</span></div>
              <div class="title-row"><h1>Navbar Announce<span class="title-period">.</span></h1></div>
              <p class="intro-copy">点击关闭按钮收起公告。<span>刷新后仍保持关闭，更换公告标识可发布新消息。窄屏点击更多按钮展开导航。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div class="na-row">
              <div class="na-heading"><h3>公告内容</h3><button type="button" id="restore">重新显示</button></div>
              <label v-for="[id,label] in [['announcement','标题'],['description','补充说明'],['announcementHref','公告链接'],['announcementId','公告标识'],['brand','品牌名称']]" :key="id">{{ label }}<input :id="id" type="text" autocomplete="off"></label>
              <small hidden id="invalid-link">地址无效，将使用 #</small>
            </div>
            <div v-for="item in [
              {id:'height',label:'公告高度',min:32,max:72,value:40,unit:'px'},
              {id:'duration',label:'折叠时长',min:100,max:1000,value:320,unit:'ms'}
            ]" :key="item.id" class="range-control">
              <label :for="item.id">{{ item.label }}<output :id="item.id + '-output'" :for="item.id">{{ item.value }}<span>{{ item.unit }}</span></output></label>
              <input :id="item.id" type="range" :min="item.min" :max="item.max" step="1" :value="item.value">
            </div>
            <section class="na-editor" aria-label="导航项">
              <div class="na-heading"><h3>导航项</h3><button type="button" id="na-add">新增导航项</button></div>
              <div id="na-rows">
                <div class="na-row">
                  <div class="na-heading">
                    <label><input type="radio" name="na-default">默认选中</label>
                    <button type="button" class="na-remove">删除</button>
                  </div>
                  <label>文字<input name="na-label" placeholder="导航文字" autocomplete="off"></label>
                  <label>链接<input name="na-href" placeholder="#" spellcheck="false" autocomplete="off"></label>
                  <small hidden>地址无效，将使用 #</small>
                </div>
              </div>
            </section>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>关闭记录按公告标识保存在本机浏览器中，存储不可用时仅本次有效。重新显示会清除当前标识的记录，重置会恢复默认公告。用 Tab 聚焦链接，按 Enter 选中，或直接轻触链接。预览只切换选中项，导出后按链接跳转。可填写相对路径、锚点、HTTP(S)、mailto 或 tel 地址，留空或填写 # 时不跳转。用 links 中的 label 和 href 设置文字和地址，activeIndex 从 0 开始指定默认项。</p>
        <p>将带有 library-navbar-announce 类的 header 放在页面顶部，滚动时导航会吸附在容器顶端。引入样式与脚本后调用 <code>LibraryNavbarAnnounce.mount(root, config)</code>，返回的实例支持 update、reset 和 destroy。用 announcementId 区分公告，restore 清除当前关闭记录，signInHref 和 ctaHref 指定登录和注册链接。按 Escape 关闭菜单并返回开关。</p>
        <p hidden data-reference-source>Prestige UI https://prestigeui.com/components/navbar-announce</p>
      </section>
    </main>
  </div>
</template>
