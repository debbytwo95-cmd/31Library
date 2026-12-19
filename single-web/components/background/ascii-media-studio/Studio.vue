<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src":"effect.js" },
  { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" },
  { "src":"../../../../assets/lab-workbench.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="ASCII Media" category="背景" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" data-category="background" aria-label="字符影像工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab">
            <div class="field"><div id="media" class="library-ascii-media" role="img" aria-label="字符影像：图片或视频被印成一行行字符，指针划过时字符散开再聚拢"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="ascii-media.html" technology="HTML · CSS · JavaScript · Canvas 2D" note="当前参数与画面同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="字符影像参数">
          <section class="intro"><div class="eyebrow"><span>ASCII MEDIA · 字符影像</span><span class="tag">悬停</span></div><div class="title-row"><h1>ASCII Media</h1></div><p class="intro-copy">散落的圆点汇聚成照片或视频，再由一道光扫过。<span>换素材，主体依然清楚。</span></p></section>
          <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">Canvas 2D</span></SettingsHeading>
          <div class="lab-actions" role="group" aria-label="素材"><button id="upload" type="button" aria-describedby="media-name">上传图片或视频</button><button id="restore" type="button">恢复示例图片</button><input id="media-file" class="ascii-media-upload" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" tabindex="-1" aria-hidden="true"></div>
          <p class="ascii-media-file" id="media-name" role="status">素材：示例图片 · 橙色百合柔焦</p>
          <div class="range-control"><label for="cell">字符行高<output id="cell-value" for="cell"></output></label><input id="cell" type="range" min="6" max="24" step="1" value="6"></div>
          <div class="select-control"><label for="style">字符样式</label><select id="style"><option value="dither">抖动圆点</option><option value="blocks">点块</option><option value="dots">圆点</option><option value="ascii">自定义字符</option></select></div>
          <div class="range-control"><label for="characters">字符集<span>任意顺序，按墨量自动排序，最多 24 个</span></label><input id="characters" type="text" maxlength="24" spellcheck="false" autocomplete="off" value=" .:-=+*#%@"></div>
          <div class="toggle-row"><label for="auto">自动分离背景</label><input id="auto" type="checkbox" checked></div>
          <div class="select-control"><label for="polarity">成字区域</label><select id="polarity"><option value="auto">自动</option><option value="dark">仅暗部</option><option value="light">仅亮部</option></select></div>
          <div class="range-control"><label for="bgRemoval">背景去除<output id="bgRemoval-value" for="bgRemoval"></output></label><input id="bgRemoval" type="range" min="0" max="1" step="0.01" value="0.1"></div>
          <div class="range-control"><label for="gain">字符浓度<output id="gain-value" for="gain"></output></label><input id="gain" type="range" min="0.5" max="3" step="0.05" value="1.5"></div>
          <div class="select-control"><label for="fit">显示方式</label><select id="fit"><option value="subject">主体充满</option><option value="contain">完整显示</option><option value="cover">铺满裁切</option></select></div>
          <div class="range-control"><label for="zoom">缩放<output id="zoom-value" for="zoom"></output></label><input id="zoom" type="range" min="0.4" max="3" step="0.05" value="1"></div>
          <div class="range-control"><label for="offsetX">水平位置<output id="offsetX-value" for="offsetX"></output></label><input id="offsetX" type="range" min="-1" max="1" step="0.01" value="0"></div>
          <div class="range-control"><label for="offsetY">垂直位置<output id="offsetY-value" for="offsetY"></output></label><input id="offsetY" type="range" min="-1" max="1" step="0.01" value="0"></div>
          <div class="toggle-row"><label for="intro">载入时汇聚</label><input id="intro" type="checkbox" checked></div>
          <div class="toggle-row"><label for="scan">扫描与亮波</label><input id="scan" type="checkbox" checked></div>
          <div class="toggle-row"><label for="loop">循环扫描</label><input id="loop" type="checkbox"></div>
          <div class="range-control"><label for="speed">动效速度<output id="speed-value" for="speed"></output></label><input id="speed" type="range" min="0.4" max="2" step="0.05" value="1"></div>
          <div class="lab-actions" role="group" aria-label="动效"><button id="replay" type="button">重播动效</button></div>
          <div class="toggle-row"><label for="play">播放视频</label><input id="play" type="checkbox" checked></div>
          <div class="toggle-row"><label for="interactive">指针交互</label><input id="interactive" type="checkbox" checked></div>
          <div class="range-control"><label for="radius">拨散半径<output id="radius-value" for="radius"></output></label><input id="radius" type="range" min="30" max="200" step="5" value="90"></div>
          <div class="range-control"><label for="ink">字符色</label><input id="ink" type="color" value="#4c4d76"></div>
          <div class="range-control"><label for="glow">高亮色</label><input id="glow" type="color" value="#ffffff"></div>
          <div class="range-control"><label for="background">背景色</label><input id="background" type="color" value="#18181c"></div>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>使用原生 Canvas 2D，无第三方依赖。容器按字符行高切成等宽字符格（抖动圆点为正方形格，其余样式列宽为行高 0.6 倍），列宽对齐到整数设备像素，小行高下间距依然均匀。每一格先在 2–3 倍超采样的缓冲里取出所覆盖区域的全部像素，再按透明度加权求平均亮度，所以细节不会因为只取一个点而碎掉；图片在载入时逐级减半生成多份缩小副本，缩小时始终使用最接近的一份。</p>
        <p>“自动分离背景”在 64px 缩略图上分析整幅画面：把画面四周一圈像素的颜色（换算到 OKLab，色相与明暗同样计入）整理成背景色板，渐变背景会留下一串连续的颜色；只占边缘一小段的颜色被当作被边缘裁切的主体而剔除。每一格与色板中最近一色的距离就是它“离背景多远”，离得越远字符越密，所以深色人影、浅色蝴蝶或与天空同亮度的黄色花瓣都能成形。“背景去除”切掉贴近背景的色调，“字符浓度”让主体内部更快到达最密的字符，“成字区域”可以只保留比背景更暗或更亮的一侧。带透明通道的图片直接以透明度作为轮廓。主体贴边铺满、四周没有可分辨背景的照片会自动改为按明暗成像，也可以手动关闭自动分离。视频逐帧重复同一分析并缓动过渡。</p>
        <p>“显示方式”默认为主体充满：图片中的主体会自动居中并放大到接近占满画面，画面里较小的主体也能看清；细长的花茎等末端可能伸出画面。需要看到整幅画面时选“完整显示”，需要铺满容器时选“铺满裁切”，“缩放”与位置在此基础上继续调整。视频的主体会移动，始终按完整画面取景。</p>
        <p>载入素材时，圆点先散落在整个画面，随后各自缓动飞回自己的格子拼出图像；接着一道光线自上而下扫过主体，全部圆点同时闪亮一次，再由主体内部扩散出一圈亮波，最后完全静止。整段约 6 秒，只播放一次，点“重播动效”可再看；打开“循环扫描”后每 6 秒重复扫描。关闭“扫描与亮波”只保留汇聚，关闭“载入时汇聚”则直接显示完整画面。“高亮色”决定光线与点亮的颜色。</p>
        <p>字符样式默认为抖动圆点：所有圆点一样大，明暗靠疏密表达，稀疏处略暗。另有点块（小点、双点与三档方块）、圆点（九档半径）和自定义字符；自定义字符按每个字形实际落下的墨量排序，输入顺序不影响明暗。指针划过时，半径内的圆点被推离原位，约半秒后重新聚拢，其他样式则是降档散落；触屏按住横向滑动同样生效，纵向滑动仍滚动页面。效果依赖指针位置，没有对应的键盘操作。</p>
        <p hidden data-reference-source>字符样式提供点块（小点、双点与三档方块，对应参考画面）、圆点（九档半径）和自定义字符；自定义字符按每个字形实际落下的墨量排序，输入顺序不影响明暗。指针划过时，半径内的字符在约半秒内降档、散落并重新聚拢；触屏按住横向滑动同样生效，纵向滑动仍滚动页面。效果依赖指针位置，没有对应的键盘操作。</p>
        <p>上传 PNG、JPG、WebP 图片或 MP4、WebM 视频，也可以把文件拖到预览区；文件只在浏览器本地处理。图片最长边缩至 1280px 后以 data URI 保存；视频以本地对象地址播放，静音循环。详情页载入视频后默认播放，可用“播放视频”暂停在当前帧；封面保持完整静止画面，指针移入时播放一次动效，移出后恢复静止。重置恢复示例图片与默认参数并停在静止画面。减少动态效果时直接显示完整画面、视频停在当前帧，指针拨散不再闪动并更快复原。</p>
        <p>放置组件结构，引入一次隔离 CSS 与脚本，调用 <code>mountAsciiMedia(root, config)</code>；<code>config.source</code> 为图片地址或 data URI，<code>config.video</code> 为视频地址（填写后优先显示视频，图片作为载入前的画面）。通过 <code>root.libraryComponent</code> 的 <code>update(config)</code>（更换素材时返回 Promise）、<code>play(true)</code>、<code>replay()</code>、<code>reset()</code>、<code>poster()</code>、<code>getConfig()</code>、<code>getState()</code>、<code>destroy()</code> 管理实例，初始素材由 <code>ready</code> 等待。多实例独立；动效结束、没有视频播放且交互余波结束、离开视口或页面隐藏时不逐帧绘制。跨域图片与视频需要服务器允许 CORS，否则浏览器不允许读取像素。代码文档内嵌当前图片；视频不内嵌，文档内嵌当前帧并留出 <code>video</code> 地址。</p>
      </section>

    </main>
  </div>
</template>
