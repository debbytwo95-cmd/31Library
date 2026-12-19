(function () {
    'use strict';

    /* ---------- 背景：光珠星环（31Library 导出时的参数，原样使用） ---------- */
    var ORRERY_CONFIG = {"background":"#ffffff","baseColor":"#4E74D4","accentColor":"#E0552C","density":99,"tilt":10,"trail":159,"scale":68,"speed":75,"x":5,"y":0,"angle":28,"centerX":-20,"centerY":36,"horizon":160,"roll":11.4,"rings":59,"particles":4,"innerTurns":9,"loopS":40,"dotSize":1.8,"lineWidth":16,"glow":48,"ambient":100,"dotted":80,"redRings":34,"whiteRings":60,"stars":50,"twinkle":69,"bokeh":58,"bokehSize":66,"bokehTurns":3,"coreColor":"#F2F0F0","exposure":100,"grain":44,"vignette":100,"hover":10};

    /* 组件以 3:2 为基准、按「宽高中较短的一边」缩放。视口比 3:2 更窄时（平板竖屏、手机），
       等比放大到按高度铺满，并把画面略向右移，让星环核心留在画面里；
       宽屏下保持导出参数不变。 */
    function fitOrrery(width, height) {
        var portrait = Math.max(1, (height * 1.5) / Math.max(1, width));
        var factor = Math.min(portrait, 300 / ORRERY_CONFIG.scale);
        return {
            scale: Math.round(ORRERY_CONFIG.scale * factor),
            x: Math.round(ORRERY_CONFIG.x + Math.min(60, (factor - 1) * 20))
        };
    }

    var bg = document.querySelector('.hero__bg');
    if (bg && typeof window.mountSequinOrrery === 'function') {
        try {
            var orrery = window.mountSequinOrrery(bg, ORRERY_CONFIG);
            var applied = '';
            var refit = function () {
                var fit = fitOrrery(bg.clientWidth, bg.clientHeight);
                var key = fit.scale + '|' + fit.x;
                if (key === applied) return;
                applied = key;
                orrery.update(fit);
                if (!window.websiteCover) orrery.play(); /* 标记重绘：降低动态效果、时间冻结时也要刷新一帧 */
            };
            refit();
            if ('ResizeObserver' in window) new ResizeObserver(refit).observe(bg);
            else window.addEventListener('resize', refit);
        } catch (error) {
            bg.dataset.renderer = 'unavailable';
        }
    }

    /* ---------- 导航：fadeUp 依次入场只播一次 ---------- */
    /* 入场结束后去掉标记，之后切换语言重建导航项时不会再次播放 */
    var navEntering = document.querySelector('.nav.is-entering');
    if (navEntering && !window.websiteCover) window.setTimeout(function () { navEntering.classList.remove('is-entering'); }, 1600);

    /* ---------- 导航：窄屏折叠菜单 ---------- */
    var nav = document.getElementById('nav');
    var toggle = nav && nav.querySelector('.nav__toggle');
    var menu = document.getElementById('nav-menu');

    function setOpen(open) {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }

    if (nav && toggle && menu) {
        toggle.addEventListener('click', function () {
            setOpen(!nav.classList.contains('is-open'));
        });
        menu.addEventListener('click', function (event) {
            if (event.target.closest('a')) setOpen(false);
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });
        document.addEventListener('pointerdown', function (event) {
            if (nav.classList.contains('is-open') && !nav.contains(event.target)) setOpen(false);
        });
        window.matchMedia('(min-width: 961px)').addEventListener('change', function (event) {
            if (event.matches) setOpen(false);
        });
    }

    /* ---------- 底部 logo：克隆一组实现无缝滚动 ---------- */
    var track = document.querySelector('.marquee__track');
    var group = track && track.querySelector('.marquee__group');
    if (track && group) {
        var clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('img').forEach(function (img) {
            img.alt = '';
            img.removeAttribute('data-partner');
        });
        track.appendChild(clone);
        track.classList.add('is-ready');
    }

    /* ---------- 中英文切换 ---------- */
    var I18N = {
        zh: {
            htmlLang: 'zh-CN',
            docTitle: '连接每一条链 让价值自由流动 · 跨链流动性协议',
            description: '面向下一代链上应用的跨链流动性协议：一次接入，资产与消息即可在多链之间安全、即时地结算。',
            nav: ['协议', '生态', '开发者', '治理', '文档'],
            titleA: '连接每一条链',
            titleB: '让价值自由流动',
            titleWidth: [7.5, 14.4], /* 逐行上升的段落宽度（em）：两行 / 矮屏单行 */
            lead: '面向下一代链上应用的跨链流动性协议。一次接入，资产与消息即可在多链之间安全、即时地结算。',
            cta: '开始构建',
            partner: '合作伙伴',
            aria: {
                home: '返回首页',
                menu: '菜单',
                nav: '主导航',
                lang: '切换语言，当前为中文',
                partners: '生态合作伙伴',
                orrery: '光珠星环：移动指针扭转光链，点击扩散冲击波；触屏按住移动，键盘按住 Enter 或空格'
            }
        },
        en: {
            htmlLang: 'en',
            docTitle: 'Connect every Chain · Cross-chain liquidity protocol',
            description: 'A cross-chain liquidity protocol for the next generation of on-chain apps. Integrate once and settle assets and messages across chains, securely and instantly.',
            nav: ['Protocol', 'Ecosystem', 'Developers', 'Governance', 'Docs'],
            titleA: 'Connect every Chain',
            titleB: 'Let Value flow freely',
            titleAccent: ['Chain', 'Value'],/* 标题里换成衬线斜体的词 */
            titleWidth: [10.4, 20.4],
            lead: 'A cross-chain liquidity protocol for the next generation of on-chain apps. Integrate once and settle assets and messages across chains, securely and instantly.',
            cta: 'Start building',
            partner: 'Partner',
            aria: {
                home: 'Back to home',
                menu: 'Menu',
                nav: 'Main navigation',
                lang: 'Switch language, currently English',
                partners: 'Ecosystem partners',
                orrery: 'Sequin Orrery: move the pointer to twist the light chains, click to send a shockwave; on touch, press and move; on keyboard, hold Enter or Space'
            }
        }
    };
    var LANG_KEY = 'web3-hero-lang';
    var cover = window.websiteCover;
    var currentLang = 'en';

    var stored = null;
    try { stored = window.localStorage.getItem(LANG_KEY); } catch (error) { /* 隐私模式等：不记忆即可 */ }
    if (!cover && stored === 'zh') currentLang = 'zh';

    /* ---------- 31Library 效果：标题 逐行上升 / 导航 滚动链接 / 按钮 磁吸按钮 ---------- */

    /* 标题：两行；横屏矮视口并为一行。width 是组件自带的段落宽度参数，窄屏时组件会按真实换行重新分行。 */
    var compact = window.matchMedia('(max-height: 520px) and (orientation: landscape)');
    var titleRoot = document.getElementById('hero-title');
    var titleEffect = null;

    function titleConfig() {
        var dict = I18N[currentLang];
        return {
            text: dict.titleA + (compact.matches ? '\u2002' : '\n') + dict.titleB,
            width: dict.titleWidth[compact.matches ? 1 : 0]
        };
    }

    /* 入场时播放一次逐行上升。组件挂载后会在下一帧重新测量分行并取消进行中的动画，
       所以等两帧再播；等待期间先隐藏标题，避免「整段出现 → 再升起」的闪动。 */
    function playTitle(ready) {
        var titleEl = titleRoot.closest('.hero__title');
        var done = false;
        var start = function () {
            if (done) return;
            done = true;
            titleEffect.play();
            /* 入场缓动改为 ease-in。组件内写死的是 cubic-bezier(.23,1,.32,1)，
               这里在播放后改写每行动画的缓动，不改动组件源文件。 */
            titleRoot.querySelectorAll('.library-line-rise-line').forEach(function (line) {
                if (!line.getAnimations) return;
                line.getAnimations().forEach(function (animation) {
                    if (animation.effect && animation.effect.updateTiming) animation.effect.updateTiming({ easing: 'ease-in' });
                });
            });
            titleEl.classList.remove('is-pending');
        };
        titleEl.classList.add('is-pending');
        ready.then(function () {
            requestAnimationFrame(function () { requestAnimationFrame(start); });
            window.setTimeout(start, 400); /* 页面在后台、动画帧被暂停时的兜底 */
        });
    }

    function syncTitle() {
        if (!titleRoot) return;
        var dict = I18N[currentLang];
        if (titleEffect) titleEffect.update(titleConfig());
        else titleRoot.querySelector('.library-line-rise-content').textContent = dict.titleA + '\n' + dict.titleB;
        /* 标题只在入场时播放，不是可操作控件：去掉组件写入的「重新播放」标签，由标题文字本身提供名称 */
        titleRoot.querySelector('.library-line-rise-trigger').removeAttribute('aria-label');
    }

    /* 强调词（英文标题里的 Chain、Value）换成衬线斜体。逐行上升组件用纯文本写入每一行，
       并在宽度、字体、文字变化时重新分行，所以每次分行后把该词重新包进 <em>。 */
    function decorateTitle() {
        var words = I18N[currentLang].titleAccent;
        if (!words || !words.length) return;
        titleRoot.querySelectorAll('.library-line-rise-line').forEach(function (line) {
            if (line.querySelector('.hero__accent')) return;
            var text = line.textContent;
            var parts = [];
            var from = 0;
            while (from < text.length) {
                var at = -1;
                var hit = '';
                words.forEach(function (word) {
                    var found = text.indexOf(word, from);
                    if (found >= 0 && (at < 0 || found < at)) { at = found; hit = word; }
                });
                if (at < 0) break;
                if (at > from) parts.push(document.createTextNode(text.slice(from, at)));
                var accent = document.createElement('em');
                accent.className = 'hero__accent';
                accent.textContent = hit;
                parts.push(accent);
                from = at + hit.length;
            }
            if (!parts.length) return;
            if (from < text.length) parts.push(document.createTextNode(text.slice(from)));
            line.replaceChildren.apply(line, parts);
        });
    }

    if (titleRoot && window.LibraryLineRise) {
        titleEffect = window.LibraryLineRise.mount(titleRoot, titleConfig());
        compact.addEventListener('change', syncTitle);
        new MutationObserver(decorateTitle).observe(titleRoot.querySelector('.library-line-rise-content'), { childList: true });
        decorateTitle();

        /* 入场：字体就绪后播放一次（最多等 1.2 秒）。标题容器不接收指针和键盘操作，之后不会重播。 */
        var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        if (!cover) playTitle(Promise.race([fontsReady, new Promise(function (resolve) { window.setTimeout(resolve, 1200); })]));
    }

    /* 导航：组件把每一项生成为按钮，并在激活时派发 roll-links:activate，跳转地址由页面绑定。 */
    var navEffect = null;
    var navTargets = menu ? Array.prototype.map.call(menu.querySelectorAll('a'), function (link) { return link.getAttribute('href'); }) : [];
    if (menu && window.LibraryRollLinks) {
        navEffect = window.LibraryRollLinks.mount(menu, { words: I18N[currentLang].nav, fontSize: 16 });
        menu.addEventListener('roll-links:activate', function (event) {
            var target = navTargets[event.detail.index];
            if (nav && toggle) setOpen(false);
            if (target) window.location.hash = target;
        });
    }

    function syncNav() {
        var words = I18N[currentLang].nav;
        if (navEffect) navEffect.update({ words: words });
        else if (menu) menu.querySelectorAll('a').forEach(function (link, index) { link.textContent = words[index]; });
    }

    /* 按钮：容器（.hero__cta）就是磁吸感应区，参数为组件默认值。 */
    var ctaField = document.querySelector('.hero__cta');
    var cta = ctaField && ctaField.querySelector('.library-magnetic-button');
    if (ctaField && window.LibraryButtons) {
        ctaField.libraryComponent = window.LibraryButtons.mountMagnetic(ctaField, { radius: 130, strength: 32, stiffness: 170, damping: 13, cornerRadius: 28 });
    }
    if (cta) {
        cta.addEventListener('click', function () {
            var target = cta.getAttribute('data-href');
            if (target) window.location.hash = target;
        });
    }

    function applyLang(lang) {
        var dict = I18N[lang] || I18N.zh;
        currentLang = dict === I18N.en ? 'en' : 'zh';
        document.documentElement.lang = dict.htmlLang;
        document.title = dict.docTitle;
        var description = document.querySelector('meta[name="description"]');
        if (description) description.setAttribute('content', dict.description);
        document.querySelectorAll('[data-i18n]').forEach(function (node) {
            node.textContent = dict[node.getAttribute('data-i18n')];
        });
        document.querySelectorAll('[data-i18n-aria]').forEach(function (node) {
            node.setAttribute('aria-label', dict.aria[node.getAttribute('data-i18n-aria')]);
        });
        document.querySelectorAll('img[data-partner]').forEach(function (img) {
            img.alt = dict.partner + ' ' + img.getAttribute('data-partner');
        });
        document.querySelectorAll('.lang__option').forEach(function (option) {
            option.classList.toggle('is-active', option.getAttribute('data-lang') === currentLang);
        });
        syncTitle();
        syncNav();
    }

    applyLang(currentLang);
    if (cover) cover.onChange(function (active) {
        if (active) {
            orrery?.play();
            titleEffect?.play();
        } else {
            orrery?.reset();
            titleEffect?.reset();
        }
    });

    var langSwitch = document.getElementById('lang-switch');
    if (langSwitch) {
        /* 切换语言：先记住新语言，再刷新页面，让整页（含标题、导航的入场动画）用新语言重新进场。
           记不住（隐私模式等）时刷新会回到默认语言，所以这种情况改为原地切换、不刷新。 */
        langSwitch.addEventListener('click', function () {
            var next = currentLang === 'zh' ? 'en' : 'zh';
            var saved = false;
            try {
                window.localStorage.setItem(LANG_KEY, next);
                saved = window.localStorage.getItem(LANG_KEY) === next;
            } catch (error) { /* 同上 */ }
            if (saved) window.location.reload();
            else applyLang(next);
        });
    }
})();
