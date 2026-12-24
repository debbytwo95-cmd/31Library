# Research Sidebar · 研究侧边栏

入口位于「区块 / 侧边栏」。按提供的 Logoipsum 设计稿约 4 倍比例换算，默认宽度 278px，最大高度 952px，中间列表独立滚动。搜索、模型、来源和工作区使用本地示例数据，不访问外部服务。三种来源的 18、10、14 是演示用分配，总计 42。

品牌使用 `assets/logo/风格=黑色, logo=12.svg`，头像使用 `assets/images/face-orange-petals-blur.jpg`。企业标识从 [SVGL](https://svgl.app/directory/ai) 获取，按原 SVG 文件名添加 `svgl-` 前缀，存入公共目录 `assets/logo/`。导出时内嵌同一份资源。

- [Claude](https://svgl.app/library/claude-ai-icon.svg)
- [Gemini](https://svgl.app/library/gemini.svg)
- [OpenAI](https://svgl.app/library/openai.svg)
- [Google Drive](https://svgl.app/library/drive.svg)
- [X](https://svgl.app/library/x.svg)

红色 Z 使用 [Zotero 官方字标](https://github.com/zotero/zotero/blob/main/chrome/skin/default/zotero/zotero.svg) 的首字母路径，保留原色，按字形裁切视口，存入 `assets/logo/zotero.svg`。

侧栏工具图标从 [Figma 图标页](https://www.figma.com/design/JWmYTvuFkgnHX5DyLpKfIQ/?node-id=102-836) 导出到 `assets/icons/`，文件名沿用原组件名。向下箭头使用 `research-chevron-down.svg` 以保留公共界面的原图标。Cmd N 和 Cmd J 使用文字。封面、预览和离线交付共用同一组资源。

构建并启动预览后，执行 `node scripts/research-sidebar.browser.cjs` 验证索引入口、折叠过程、筛选、模型和来源、工作区、触屏、重置和离线交付。
