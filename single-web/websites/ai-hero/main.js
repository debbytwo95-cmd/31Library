(function () {
    'use strict';

    /* ---------- 背景：数据像素弧（31Library 导出时的参数，原样使用） ---------- */
    var ARC_CONFIG = {"background":"#030308","baseColor":"#22ff00","accentColor":"#00ff7d","highlight":"#eafff0","density":183,"dotSize":97,"speed":100,"hover":69,"center":91,"drop":64,"thickness":66,"falloff":600};

    /* density 是「短边格数」：导出值 183 在桌面上每格约 4–6px。
       手机竖屏短边只有 300 多像素，照搬会小到每格 2px、看不出像素方格，
       所以小屏按每格不小于 MIN_CELL 像素折算格数；桌面保持导出参数不变。 */
    var MIN_CELL = 4;

    /* drop（两侧下垂）和 thickness（光带厚度）都按「高度的百分比」计算，导出时的画面是 3:2。
       视口比 3:2 更窄时（平板竖屏、手机），高度相对宽度变大，照搬会让光弧变成又细又高的一根柱子，
       所以按宽高比等比收小：drop 完全跟随，thickness 最多收到一半，光带顶端正好停在按钮下方。 */
    function fitArc(width, height) {
        var short = Math.max(1, Math.min(width, height));
        var narrow = Math.min(1, (width / Math.max(1, height)) / 1.5);
        return {
            density: Math.max(24, Math.min(ARC_CONFIG.density, Math.round(short / MIN_CELL))),
            drop: Math.round(ARC_CONFIG.drop * narrow),
            thickness: Math.round(ARC_CONFIG.thickness * Math.max(.5, narrow))
        };
    }
    function fitKey(fit) { return fit.density + '|' + fit.drop + '|' + fit.thickness; }

    var bg = document.querySelector('.hero__bg');
    if (bg && typeof window.mountDataPixelArc === 'function') {
        try {
            var first = fitArc(bg.clientWidth, bg.clientHeight);
            /* autoplay：波动自动持续播放（组件原本只在悬停时播放）。改为 false 即恢复原行为 */
            var arc = window.mountDataPixelArc(bg, Object.assign({ autoplay: !window.websiteCover }, ARC_CONFIG, first));
            var applied = fitKey(first);
            var refit = function () {
                var fit = fitArc(bg.clientWidth, bg.clientHeight);
                if (fitKey(fit) === applied) return;
                applied = fitKey(fit);
                arc.update(fit);
            };
            if ('ResizeObserver' in window) new ResizeObserver(refit).observe(bg);
            else window.addEventListener('resize', refit);
        } catch (error) {
            bg.dataset.renderer = 'unavailable';
        }
    } else if (bg) {
        bg.dataset.renderer = 'unavailable';
    }

    /* ---------- 标题下方按钮：31Library 曲线填充按钮（参数为组件默认值） ---------- */
    if (window.LibraryCurve && window.gsap) {
        document.querySelectorAll('.hero__cta .library-curve-button').forEach(function (button) {
            button.libraryComponent = window.LibraryCurve.mount(button, { duration: 500, direction: 'all', easing: 'power3.out' });
        });
    }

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
        window.matchMedia('(min-width: 901px)').addEventListener('change', function (event) {
            if (event.matches) setOpen(false);
        });
    }

    /* ---------- 中英文切换 ---------- */
    var I18N = {
        zh: {
            htmlLang: 'zh-CN',
            docTitle: '前沿 AI 模型，更懂智能体 · AI 模型平台',
            description: '一站式 AI 模型平台，调用、微调与部署一步到位，让你的业务不受限制地扩展。',
            nav1: '模型',
            nav2: '应用场景',
            nav3: '定价',
            nav4: '常见问题',
            badge: '新一代推理模型现已开放',
            /* 标题：第一行 titleLead 是普通文字；第二行是单词滚动 = 固定前缀 prefix + 滚动词 words（组件没有后缀） */
            titleLead: '前沿 AI 模型，',
            title: { prefix: '更懂', words: ['推理', '编程', '写作', '搜索', '智能体'], hint: '，切换下一个词组' },
            leadA: '一站式模型平台，调用、微调与部署一步到位，',
            leadB: '让你的业务不受限制地扩展。',
            cta: '免费试用',
            more: '了解更多',
            aria: {
                home: '返回首页',
                menu: '菜单',
                nav: '主导航',
                lang: '切换语言，当前为中文',
                arc: '数据像素弧：移动指针，触屏按住移动，键盘按住 Enter 或空格'
            }
        },
        en: {
            htmlLang: 'en',
            docTitle: 'Frontier AI models built for agents · AI model platform',
            description: 'An all-in-one platform to run, fine-tune and deploy AI models, and scale your product without limits.',
            nav1: 'Models',
            nav2: 'Use Cases',
            nav3: 'Pricing',
            nav4: 'FAQ',
            badge: 'Our next-gen reasoning model is here',
            titleLead: 'Frontier AI models',
            title: { prefix: 'built for', words: ['reasoning', 'coding', 'writing', 'search', 'agents'], hint: ', switch to the next word' },
            leadA: 'An all-in-one platform to run, fine-tune and deploy AI models,',
            leadB: 'and scale your product without limits.',
            cta: 'Try for free',
            more: 'Learn more',
            aria: {
                home: 'Back to home',
                menu: 'Menu',
                nav: 'Main navigation',
                lang: 'Switch language, currently English',
                arc: 'Data Pixel Arc: move the pointer; on touch, press and move; on keyboard, hold Enter or Space'
            }
        }
    };
    var LANG_KEY = 'ai-hero-lang';
    var cover = window.websiteCover;
    var currentLang = 'en';

    /* 语言来源：地址栏 ?lang= 优先，其次是上次的选择（与 index.html <head> 里的首帧脚本同一规则） */
    var stored = null;
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(window.location.search).get('lang'); } catch (error) { /* 旧浏览器：忽略 */ }
    try { stored = window.localStorage.getItem(LANG_KEY); } catch (error) { /* 隐私模式等：不记忆即可 */ }
    if (!cover && (fromUrl || stored) === 'zh') currentLang = 'zh';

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
        document.querySelectorAll('.lang__option').forEach(function (option) {
            option.classList.toggle('is-active', option.getAttribute('data-lang') === currentLang);
        });
    }

    applyLang(currentLang);

    /* ---------- 标题第二行：31Library 单词滚动（间隔、错峰、弹簧均为组件默认值，自动轮换） ---------- */
    var titleRoot = document.getElementById('hero-title');
    if (titleRoot) {
        var titleCopy = I18N[currentLang].title;
        var titleButton = titleRoot.querySelector('.library-word-roll-line');
        /* 组件每次换词都会把按钮的朗读名称写成「前缀 词 + ，切换下一个词组」（中文写死在组件里）。
           这里在它写入后换成当前语言的提示语，不改组件源文件。 */
        var relabel = function () {
            var want = titleCopy.prefix + ' ' + (titleRoot.dataset.word || titleCopy.words[0]) + titleCopy.hint;
            if (titleButton.getAttribute('aria-label') !== want) titleButton.setAttribute('aria-label', want);
        };
        if (window.LibraryWordRoll) {
            titleRoot.libraryComponent = window.LibraryWordRoll.mount(titleRoot, {
                prefix: titleCopy.prefix, words: titleCopy.words,
                interval: 2400, stagger: 28, stiffness: 420, damping: 26
            });
            new MutationObserver(relabel).observe(titleButton, { attributes: true, attributeFilter: ['aria-label'] });
        } else {
            /* 组件脚本没加载：显示静态的第一组词 */
            titleRoot.querySelector('.library-word-roll-lead').textContent = titleCopy.prefix;
            titleRoot.querySelector('.library-word-roll-slot').textContent = titleCopy.words[0];
        }
        relabel();
    }

    if (cover) cover.onChange(function (active) {
        arc?.update({ autoplay: active });
        var words = titleRoot?.libraryComponent;
        if (active) words?.play();
        else {
            words?.pause();
            words?.reset();
        }
    });

    /* 文案就位后再放开内容和入场动画（is-loading 由 <head> 里的首帧脚本加上） */
    document.documentElement.classList.remove('is-loading');

    /* 切换语言 = 记下选择后重新加载页面，整页以新语言重新入场。
       选择存在 localStorage；存不了（隐私模式等）或地址栏本来就带 ?lang= 时，改用地址栏参数带过去。 */
    var langSwitch = document.getElementById('lang-switch');
    if (langSwitch) {
        langSwitch.addEventListener('click', function () {
            var next = currentLang === 'zh' ? 'en' : 'zh';
            var saved = false;
            try { window.localStorage.setItem(LANG_KEY, next); saved = true; } catch (error) { /* 同上 */ }
            langSwitch.disabled = true; /* 刷新前不再响应连点 */
            if (saved && !fromUrl) { window.location.reload(); return; }
            var url = new URL(window.location.href);
            url.searchParams.set('lang', next);
            window.location.assign(url.href);
        });
    }
})();
