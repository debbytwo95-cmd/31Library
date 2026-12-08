/* Delivery actions contain the current component, never the site workbench. */
(() => {
    const root = new URL('../', document.currentScript.src);
    const buildVersion = document.currentScript?.dataset?.libraryBuild || document.documentElement?.dataset?.libraryBuild;
    const cache = new Map();
    async function read(url, binary = false) {
        if (buildVersion) {
            const resource = new URL(url, root);
            if (resource.origin === root.origin) resource.searchParams.set('library-build', buildVersion);
            url = resource.href;
        }
        const key = url + ':' + binary;
        if (!cache.has(key)) cache.set(key, fetch(url).then(response => {
            if (!response.ok) throw new Error('Resource unavailable: ' + url);
            return binary ? response.arrayBuffer() : response.text();
        }).catch(error => { cache.delete(key); throw error; }));
        return cache.get(key);
    }
    async function fontCSS(regular = false) {
        const license = await read(new URL('assets/fonts/INTER-OFL.txt', root).href);
        const weights = regular ? [400, 600] : [600];
        const faces = await Promise.all(weights.map(async weight => {
            const bytes = new Uint8Array(await read(new URL(`assets/fonts/inter-${weight}.ttf`, root).href, true));
            let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
            return `@font-face{font-family:LibraryButtonInter;font-weight:${weight === 600 ? '500 700' : weight};font-display:swap;src:url(data:font/ttf;base64,${btoa(binary)}) format('truetype')}`;
        }));
        let cjk = '';
        if (regular) {
            const cjkLicense = await read(new URL('assets/fonts/OFL.txt', root).href);
            cjk = `\n/* Noto Sans SC license; font supplied in the example archive\n${cjkLicense.replace(/\*\//g, '* /')}\n*/\n@font-face{font-family:LibraryControlsSC;font-weight:400;font-display:swap;src:url('./assets/noto-sans-sc-variable.ttf') format('truetype')}`;
        }
        return `/* Inter font license\n${license.replace(/\*\//g, '* /')}\n*/\n` + faces.join('\n') + cjk;
    }
    const escapeScript = code => code.replace(/<\/script/gi, '<\\/script');
    function snippet(bundle) {
        return `<!-- HTML：放入目标页面；每个实例保持完整容器 -->\n${bundle.html}\n\n<!-- CSS：引入一次 -->\n<style>\n${bundle.css}\n</style>\n\n<!-- JavaScript：在结构之后初始化，重复执行会先清理旧实例 -->\n<script${bundle.module ? ' type="module"' : ''}>\n${escapeScript(bundle.js)}\n<\/script>`;
    }
    function example(bundle, title) {
        return `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;padding:32px;background:${bundle.background || '#f7f7f8'}}.library-example{max-width:1320px;margin:auto;display:grid;min-height:calc(100svh - 64px);align-content:center;justify-items:center}.library-example>.library-magnetic-field,.library-example>.library-fluid-glow,.library-example>.library-earth{width:100%}</style></head><body><main class="library-example">\n${snippet(bundle)}\n</main></body></html>`;
    }
    function fenced(content, language) {
        const runs = String(content).match(/`+/g) || [];
        const fence = '`'.repeat(runs.reduce((length, run) => Math.max(length, run.length + 1), 3));
        return `${fence}${language}\n${content}\n${fence}`;
    }
    function codeDocument(bundle, options) {
        const sections = [
            `# ${options.title}\n\n组件：${options.id}`,
            '将此 Markdown 文件作为附件上传给 Agent，并在对话中说明目标页面及修改需求。下方代码包含导出时的当前参数，仅包含组件本身。',
            '## 接入方式\n\n代码按 HTML、CSS、JavaScript 标注分区。将完整 HTML 容器放入目标页面，CSS 引入一次，JavaScript 在容器之后执行。' + (bundle.module ? ' JavaScript 使用 ES module，保留 script 的 type="module"，通过 HTTP 服务运行。' : ''),
        ];
        if (options.archive) sections.push('## 配套资源\n\n此组件需要外部资源。请同时点击工作台的「下载示例（源码包）」，将源码包一并上传给 Agent，并保留包内相对路径及许可文件。本文档不内嵌源码包中的二进制资源。');
        if (options.readme) sections.push('## 组件说明\n\n' + fenced(options.readme, 'text'));
        sections.push('## 当前参数与行为\n\n' + fenced(options.prompt, 'text'));
        sections.push('## 组件代码\n\n' + fenced(snippet(bundle), 'html'));
        return sections.join('\n\n') + '\n';
    }
    async function copy(text) {
        if (navigator.clipboard && isSecureContext) { await navigator.clipboard.writeText(text); return; }
        const input = document.createElement('textarea'); input.value = text; input.style.cssText = 'position:fixed;left:-9999px'; document.body.append(input); input.select();
        const ok = document.execCommand('copy'); input.remove(); if (!ok) throw new Error('Clipboard unavailable');
    }
    // Copy Button's three springs (assets/copy-springs.js), applied only to the delivery button's contents.
    function mountPromptCopy(button, copyPrompt) {
        const roll = button.querySelector('.delivery-copy-roll'), words = button.querySelector('.delivery-copy-words');
        const original = button.querySelector('.delivery-copy-original'), success = button.querySelector('.delivery-copy-success');
        const [label, doneLabel] = words.children;
        let generation = 0, pending = false, copied = false, rowHeight = label.getBoundingClientRect().height;
        const { row, icon, width, media, settle, animate, idle } = window.LibraryCopySprings({ roll, words, original, success, rowHeight: () => rowHeight });
        function setCopied(value) {
            copied = value; row.t = icon.t = value ? 1 : 0;
            width.t = (value ? doneLabel : label).getBoundingClientRect().width;
            button.dataset.copyState = value ? 'copied' : 'idle';
            button.setAttribute('aria-label', value ? '已复制提示词，再次复制' : '复制提示词');
            animate();
        }
        function measure() {
            rowHeight = label.getBoundingClientRect().height;
            width.t = (copied ? doneLabel : label).getBoundingClientRect().width;
            if (idle()) settle();
        }
        function interrupt() {
            generation++; pending = false;
            button.removeAttribute('aria-busy'); settle();
        }
        button.addEventListener('click', async event => {
            if (!event.isTrusted || pending) return;
            pending = true;
            const current = ++generation;
            button.setAttribute('aria-busy', 'true');
            try {
                const ok = await copyPrompt();
                if (current !== generation) return;
                if (ok) setCopied(true);
            } catch {
                if (current === generation) interrupt();
            } finally {
                if (current === generation) { pending = false; button.removeAttribute('aria-busy'); }
            }
        });
        button.addEventListener('pointercancel', interrupt);
        window.addEventListener('blur', interrupt);
        window.addEventListener('pagehide', interrupt);
        document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
        media.addEventListener('change', () => { if (media.matches) settle(); });
        const observer = new ResizeObserver(measure); observer.observe(label); observer.observe(doneLabel);
        document.fonts?.ready.then(measure);
        setCopied(false); settle();
    }
    function download(blob, filename) {
        const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
    // Store-only ZIP: local assets remain byte-for-byte intact, including licenses.
    function zip(files) {
        const encode = text => new TextEncoder().encode(text);
        const chunks = [], central = []; let offset = 0, directorySize = 0;
        for (const [path, content] of Object.entries(files)) {
            const name = encode(path), data = typeof content === 'string' ? encode(content) : new Uint8Array(content);
            let crc = -1;
            for (const byte of data) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); }
            crc = (crc ^ -1) >>> 0;
            const header = new Uint8Array(30 + name.length), h = new DataView(header.buffer);
            h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); header.set(name, 30);
            const entry = new Uint8Array(46 + name.length), c = new DataView(entry.buffer);
            c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 33, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true); entry.set(name, 46);
            chunks.push(header, data); central.push(entry); offset += header.length + data.length; directorySize += entry.length;
        }
        const end = new Uint8Array(22), e = new DataView(end.buffer);
        e.setUint32(0, 0x06054b50, true); e.setUint16(8, central.length, true); e.setUint16(10, central.length, true); e.setUint32(12, directorySize, true); e.setUint32(16, offset, true);
        return new Blob([...chunks, ...central, end], { type: 'application/zip' });
    }
    function register(options) {
        if (document.documentElement.hasAttribute('data-cover')) return { refresh() {} };
        const copyButton = document.getElementById('copy-code'), downloadButton = document.getElementById('download');
        const fileClipboard = document.querySelector('meta[name="library-file-clipboard"]');
        const canCopyFile = fileClipboard?.dataset?.token && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
        const codeLabel = canCopyFile ? '复制代码文档' : '下载代码文档';
        copyButton.querySelector('span') ? copyButton.querySelector('span').textContent = codeLabel : copyButton.textContent = codeLabel;
        if (canCopyFile) {
            copyButton.title = '复制文档文件，在支持文件粘贴的客户端按 Ctrl+V 添加附件';
            const icon = copyButton.querySelector('img');
            if (icon) { icon.src = new URL('assets/icons/copy.svg', root).href; icon.dataset.libraryIcon = 'copy'; }
        }
        const downloadLabel = downloadButton.querySelector('span') || downloadButton;
        downloadLabel.textContent = options.archive ? '下载示例（源码包）' : '下载示例';
        const promptButton = document.createElement('button'); promptButton.id = 'copy-prompt'; promptButton.className = 'delivery-secondary';
        promptButton.type = 'button';
        promptButton.innerHTML = `<span class="delivery-copy-icons" aria-hidden="true"><img class="library-icon design-icon delivery-copy-original" data-library-icon="copy" src="${new URL('assets/icons/copy.svg', root).href}" width="16" height="16" alt=""><span class="delivery-copy-success"></span></span><span class="delivery-copy-roll" aria-hidden="true"><span class="delivery-copy-words"><span>复制提示词</span><span>已复制</span></span></span>`;
        downloadButton.before(promptButton);
        const status = document.createElement('p'); status.className = 'delivery-status'; status.setAttribute('role', 'status'); downloadButton.closest('.guide').after(status);
        const fallback = document.createElement('dialog'); fallback.className = 'delivery-dialog';
        fallback.innerHTML = '<form method="dialog"><strong>手动复制</strong><button>关闭</button></form><textarea aria-label="待复制内容" readonly></textarea>';
        document.body.append(fallback);
        const notify = (message, state = 'info') => { status.dataset.state = state; status.textContent = message; };
        async function copyText(text, message) {
            try { await copy(text); notify(message, 'success'); return true; }
            catch { fallback.querySelector('textarea').value = text; fallback.showModal(); fallback.querySelector('textarea').select(); notify('请在弹窗中手动复制', 'warning'); return false; }
        }
        copyButton.addEventListener('click', async () => {
            if (copyButton.disabled) return;
            copyButton.disabled = true; copyButton.setAttribute('aria-busy', 'true'); notify('正在准备代码文档…');
            try {
                const prompt = options.prompt();
                const bundle = await options.bundle();
                const content = codeDocument(bundle, { ...options, prompt }), filename = options.id + '-component.md';
                if (canCopyFile) {
                    const response = await fetch(fileClipboard.content, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Library-Clipboard': fileClipboard.dataset.token }, body: JSON.stringify({ filename, content }) });
                    if (!response.ok || !(await response.json()).copied) throw new Error('File clipboard unavailable');
                    notify('已复制文档文件，在客户端按 Ctrl+V 粘贴附件', 'success');
                } else {
                    download(new Blob([content], { type: 'text/markdown;charset=utf-8' }), filename);
                    notify('已下载代码文档，可作为附件上传给 Agent', 'success');
                }
            }
            catch { notify(canCopyFile ? '文档复制失败，请重试；若服务已重启，请刷新页面' : '代码文档生成失败，请通过本地服务打开页面后重试', 'danger'); }
            finally { copyButton.disabled = false; copyButton.setAttribute('aria-busy', 'false'); }
        });
        mountPromptCopy(promptButton, () => copyText(options.prompt(), '已复制提示词，包含当前参数'));
        downloadButton.addEventListener('click', async () => {
            downloadButton.disabled = true;
            downloadButton.setAttribute('aria-busy', 'true'); notify('正在准备示例…');
            try {
                const bundle = await options.bundle(true);
                if (options.archive) {
                    download(zip({ 'index.html': example(bundle, options.title), 'README.md': options.readme, 'component.html': snippet(bundle), 'prompt.txt': bundle.prompt || options.prompt(), ...bundle.files }), options.id + '.zip');
                } else download(new Blob([example(bundle, options.title)], { type: 'text/html;charset=utf-8' }), options.id + '.html');
                notify('已下载示例，包含当前参数', 'success');
            } catch { notify('下载失败，请检查本地资源后重试', 'danger'); }
            finally { downloadButton.disabled = false; downloadButton.setAttribute('aria-busy', 'false'); }
        });
        let version = 0;
        async function refresh() {
            const current = ++version;
            if (document.getElementById('code-panel').hidden) return;
            try { const bundle = await options.bundle(); if (current === version) document.getElementById('source-code').textContent = snippet(bundle); }
            catch { if (current === version) document.getElementById('source-code').textContent = '资源读取失败，请通过本地服务打开页面后重试。'; }
        }
        document.getElementById('code-tab').addEventListener('click', refresh);
        document.querySelector('.tabs').addEventListener('keydown', () => queueMicrotask(refresh));
        return { refresh };
    }
    window.LibraryDelivery = { read, fontCSS, snippet, example, codeDocument, zip, register };
})();
