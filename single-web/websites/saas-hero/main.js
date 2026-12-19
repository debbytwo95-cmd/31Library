(function () {
    'use strict';

    /* ---------- 背景：Light Bloom 边缘光晕（31Library 导出时的参数，原样使用） ---------- */
    var BLOOM_CONFIG = {"variant":"shafts","direction":"top","background":"#000000","baseColor":"#6b2bf5","accentColor":"#fefeff","rise":79,"spread":72,"speed":71,"hover":127,"count":17,"amount":75,"drift":79,"grain":12,"vignette":25};

    var bg = document.querySelector('.hero__bg');
    if (bg && typeof window.mountLightBloom === 'function') {
        try {
            var bloom = window.mountLightBloom(bg, BLOOM_CONFIG);
            window.websiteCover?.onChange(function (active) {
                if (active) bloom.play();
                else bloom.reset();
            });
        } catch (error) {
            bg.dataset.renderer = 'unavailable';
        }
    } else if (bg) {
        bg.dataset.renderer = 'unavailable';
    }

    /* ---------- 后台面板：随鼠标 3D 倾斜 + 边缘光线 ----------
       面板本身不接收指针事件（要让给背景光晕），所以在整个首屏上监听，再按坐标判断鼠标与面板的位置关系。
       · 倾斜：鼠标移到面板上，面板朝鼠标所在的一角微微下沉；移出后缓缓回正。
         maxX / maxY 是上下、左右的最大倾斜角度，perspective 越小透视越强，ease 越大跟手越快。
       · 边缘光线：鼠标在面板上（或离面板不超过 reach 像素）时，离鼠标最近的那段边框亮起，
         光点沿着边框跟随鼠标，换边时绕过圆角滑过去。follow 越大跟手越快。 */
    var TILT = { maxX: 5, maxY: 4, perspective: 1800, ease: 7 };
    var EDGE = { reach: 60, follow: 12 };
    var hero = document.querySelector('.hero');
    var panel = document.querySelector('.app');
    var edge = panel && panel.querySelector('.app__edge');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (hero && panel) {
        var tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;
        /* 光点位置用「沿边框走过的距离」表示：左边自下而上 0→h，上边自左向右 h→h+w，右边自上而下 h+w→h+w+h */
        var edgeAt = 0, edgeAim = 0, edgeOn = false;
        var raf = 0, last = 0;

        var placeEdge = function () {
            if (!edge) return;
            var w = panel.offsetWidth, h = panel.offsetHeight;
            var x = edgeAt <= h ? 0 : edgeAt <= h + w ? edgeAt - h : w;
            var y = edgeAt <= h ? h - edgeAt : edgeAt <= h + w ? 0 : edgeAt - h - w;
            edge.style.setProperty('--edge-x', x.toFixed(1) + 'px');
            edge.style.setProperty('--edge-y', y.toFixed(1) + 'px');
        };

        var render = function (now) {
            var dt = Math.min(.05, (now - last) / 1000);
            last = now;

            var k = 1 - Math.exp(-dt * TILT.ease);
            tiltX += (aimX - tiltX) * k;
            tiltY += (aimY - tiltY) * k;
            var tiltDone = Math.abs(aimX - tiltX) < .01 && Math.abs(aimY - tiltY) < .01;
            if (tiltDone) { tiltX = aimX; tiltY = aimY; }
            var flat = tiltDone && tiltX === 0 && tiltY === 0;
            /* 回正后撤掉 transform，文字恢复最清晰的渲染 */
            panel.style.transform = flat ? '' : 'perspective(' + TILT.perspective + 'px) rotateX(' + tiltX.toFixed(3) + 'deg) rotateY(' + tiltY.toFixed(3) + 'deg)';

            edgeAt += (edgeAim - edgeAt) * (1 - Math.exp(-dt * EDGE.follow));
            var edgeDone = Math.abs(edgeAim - edgeAt) < .5;
            if (edgeDone) edgeAt = edgeAim;
            placeEdge();

            var done = tiltDone && edgeDone;
            if (done && flat && !edgeOn) panel.classList.remove('is-tilting');
            raf = done ? 0 : requestAnimationFrame(render);
        };
        var wake = function () {
            if (raf) return;
            panel.classList.add('is-tilting');
            last = performance.now();
            raf = requestAnimationFrame(render);
        };

        var rest = function () {
            aimX = aimY = 0;
            edgeOn = false;
            if (edge) edge.classList.remove('is-lit');
            wake();
        };

        hero.addEventListener('pointermove', function (event) {
            if (event.pointerType === 'touch') return;
            /* 用布局尺寸而不是 getBoundingClientRect：后者会把当前的倾斜算进去，造成抖动 */
            var box = hero.getBoundingClientRect();
            var w = Math.max(1, panel.offsetWidth), h = Math.max(1, panel.offsetHeight);
            var x = event.clientX - box.left - panel.offsetLeft;
            var y = event.clientY - box.top - panel.offsetTop;
            var inside = x >= 0 && x <= w && y >= 0 && y <= h;
            var near = x >= -EDGE.reach && x <= w + EDGE.reach && y >= -EDGE.reach && y <= h;
            if (!near) { rest(); return; }

            /* 倾斜只在鼠标真正落在面板上时生效；系统开了「减少动态效果」时不倾斜 */
            if (inside && !reduceMotion.matches) {
                aimX = (.5 - y / h) * 2 * TILT.maxX;
                aimY = (x / w - .5) * 2 * TILT.maxY;
            } else {
                aimX = aimY = 0;
            }

            /* 边缘光线：取上、左、右三条边里离鼠标最近的一点（底边渐隐，不参与） */
            var cx = Math.min(w, Math.max(0, x)), cy = Math.min(h, Math.max(0, y));
            var toTop = cy, toLeft = cx, toRight = w - cx;
            edgeAim = toTop <= toLeft && toTop <= toRight ? h + cx : toLeft <= toRight ? h - cy : h + w + cy;
            if (!edgeOn || reduceMotion.matches) edgeAt = edgeAim;   /* 刚亮起时直接就位，不从上次的位置滑过来 */
            edgeOn = true;
            if (edge) { placeEdge(); edge.classList.add('is-lit'); }
            wake();
        });
        hero.addEventListener('pointerleave', rest);
        window.addEventListener('blur', rest);
        reduceMotion.addEventListener('change', rest);
    }

    /* ---------- 导航：窄屏折叠菜单（断点与 styles.css 中的 1040px 保持一致） ---------- */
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
        window.matchMedia('(min-width: 1041px)').addEventListener('change', function (event) {
            if (event.matches) setOpen(false);
        });
    }

    /* ---------- 中英文切换 ----------
       页面上带 data-i18n="键名" 的元素，文字整体替换为词典里的同名条目；
       带 data-i18n-aria 的元素替换 aria-label。新增文案时两种语言各加一条即可。 */
    var I18N = {
        zh: {
            htmlLang: 'zh-CN',
            docTitle: '订阅收入，一屏看清 · 订阅收入分析平台',
            description: '实时汇总月度经常性收入、留存与流失，不用再导表格对数。',
            nav1: '产品', nav2: '解决方案', nav3: '定价', nav4: '客户案例', nav5: '文档',
            login: '登录',
            cta: '免费试用',
            badge: '新功能：AI 流失预警现已上线',
            titleA: '订阅收入',
            titleB: '一屏看清',
            leadA: '实时汇总月度经常性收入、留存与流失，',
            leadB: '不用再导表格对数。',
            /* 后台示意 */
            search: '搜索…',
            m1: '概览', m2: '客户', m3: '订阅', m4: '账单', m5: '报表',
            views: '已保存的视图',
            v1: '企业版客户', v2: '本月新增', v3: '流失风险', v4: '试用即将到期',
            overview: '收入概览',
            seg1: '30 天', seg2: '90 天', seg3: '12 个月',
            k1: '月度经常性收入', k2: '活跃订阅', k3: '净收入留存', k4: '流失率',
            mom: '较上月',
            chartTitle: '月度经常性收入',
            chartRange: '2026 年 1 月 – 12 月',
            y1: '50 万', y2: '40 万', y3: '30 万', y4: '20 万',
            mo1: '1 月', mo2: '2 月', mo3: '3 月', mo4: '4 月', mo5: '5 月', mo6: '6 月',
            mo7: '7 月', mo8: '8 月', mo9: '9 月', mo10: '10 月', mo11: '11 月', mo12: '12 月',
            tableTitle: '最近订阅变动',
            today: '今天',
            th1: '客户', th2: '套餐', th3: '变动', th4: '月收入变化', th5: '时间',
            a1: '青', a2: '北', a3: '云', a4: '海', a5: '拾',
            c1: '青禾科技', c2: '北辰物流', c3: '云杉教育', c4: '海棠医疗', c5: '拾光设计',
            p1: '企业版', p2: '团队版', p3: '基础版',
            tagUp: '升级', tagNew: '新订阅', tagDown: '降级', tagCancel: '取消', tagRenew: '续费',
            t1: '10 分钟前', t2: '1 小时前', t3: '2 小时前', t4: '3 小时前', t5: '5 小时前',
            mix: '套餐构成',
            mixNote: '按月收入',
            mix1: '54% · 312 个订阅', mix2: '34% · 846 个订阅', mix3: '12% · 1,160 个订阅',
            activity: '最近动态',
            f1: '升级到企业版', f2: '开始订阅团队版', f3: '降级到基础版', f4: '取消了订阅', f5: '完成续费',
            aria: {
                home: 'Logoipsum 首页',
                nav: '主导航',
                menu: '菜单',
                lang: '切换语言，当前为中文',
                app: '后台界面示意：收入概览、最近订阅变动与套餐构成',
                bloom: '边缘光晕：移动指针，触屏按住移动，键盘按住 Enter 或空格'
            }
        },
        en: {
            htmlLang: 'en',
            docTitle: 'Subscription revenue, at a glance · Subscription analytics',
            description: 'Track MRR, retention and churn in real time, with no spreadsheets to reconcile.',
            nav1: 'Product', nav2: 'Solutions', nav3: 'Pricing', nav4: 'Customers', nav5: 'Docs',
            login: 'Log in',
            cta: 'Start free trial',
            badge: 'New: AI churn alerts just landed',
            titleA: 'Subscription revenue',
            titleB: 'at a glance',
            leadA: 'Track MRR, retention and churn in real time,',
            leadB: 'with no spreadsheets to reconcile.',
            /* dashboard mock */
            search: 'Search…',
            m1: 'Overview', m2: 'Customers', m3: 'Subscriptions', m4: 'Billing', m5: 'Reports',
            views: 'Saved views',
            v1: 'Enterprise customers', v2: 'New this month', v3: 'Churn risk', v4: 'Trials ending soon',
            overview: 'Revenue overview',
            seg1: '30 days', seg2: '90 days', seg3: '12 months',
            k1: 'MRR', k2: 'Active subs', k3: 'Net retention', k4: 'Churn rate',
            mom: 'MoM',
            chartTitle: 'Monthly recurring revenue',
            chartRange: 'Jan – Dec 2026',
            y1: '500K', y2: '400K', y3: '300K', y4: '200K',
            mo1: 'Jan', mo2: 'Feb', mo3: 'Mar', mo4: 'Apr', mo5: 'May', mo6: 'Jun',
            mo7: 'Jul', mo8: 'Aug', mo9: 'Sep', mo10: 'Oct', mo11: 'Nov', mo12: 'Dec',
            tableTitle: 'Recent subscription changes',
            today: 'Today',
            th1: 'Customer', th2: 'Plan', th3: 'Change', th4: 'MRR change', th5: 'Time',
            a1: 'Q', a2: 'B', a3: 'Y', a4: 'H', a5: 'S',
            c1: 'Qinghe Tech', c2: 'Beichen Logistics', c3: 'Yunshan Edu', c4: 'Haitang Health', c5: 'Shiguang Design',
            p1: 'Enterprise', p2: 'Team', p3: 'Basic',
            tagUp: 'Upgrade', tagNew: 'New', tagDown: 'Downgrade', tagCancel: 'Canceled', tagRenew: 'Renewal',
            t1: '10 min ago', t2: '1 hr ago', t3: '2 hr ago', t4: '3 hr ago', t5: '5 hr ago',
            mix: 'Plan mix',
            mixNote: 'By MRR',
            mix1: '54% · 312 subscriptions', mix2: '34% · 846 subscriptions', mix3: '12% · 1,160 subscriptions',
            activity: 'Recent activity',
            f1: 'upgraded to Enterprise', f2: 'subscribed to Team', f3: 'downgraded to Basic', f4: 'canceled their subscription', f5: 'renewed',
            aria: {
                home: 'Logoipsum home',
                nav: 'Main navigation',
                menu: 'Menu',
                lang: 'Switch language, currently English',
                app: 'Dashboard preview: revenue overview, recent subscription changes and plan mix',
                bloom: 'Light Bloom: move the pointer; on touch, press and move; on keyboard, hold Enter or Space'
            }
        }
    };
    var LANG_KEY = 'saas-hero-lang';
    var cover = window.websiteCover;
    var currentLang = 'en';

    var stored = null;
    try { stored = window.localStorage.getItem(LANG_KEY); } catch (error) { /* 隐私模式等：不记忆即可 */ }
    if (!cover && stored === 'zh') currentLang = 'zh';

    function applyLang(lang) {
        var dict = I18N[lang] || I18N.zh;
        currentLang = dict === I18N.en ? 'en' : 'zh';
        document.documentElement.lang = dict.htmlLang;
        document.title = dict.docTitle;
        var description = document.querySelector('meta[name="description"]');
        if (description) description.setAttribute('content', dict.description);
        document.querySelectorAll('[data-i18n]').forEach(function (node) {
            var text = dict[node.getAttribute('data-i18n')];
            if (typeof text === 'string') node.textContent = text;
        });
        document.querySelectorAll('[data-i18n-aria]').forEach(function (node) {
            var label = dict.aria[node.getAttribute('data-i18n-aria')];
            if (typeof label === 'string') node.setAttribute('aria-label', label);
        });
        document.querySelectorAll('.lang__option').forEach(function (option) {
            option.classList.toggle('is-active', option.getAttribute('data-lang') === currentLang);
        });
    }

    applyLang(currentLang);

    var langSwitch = document.getElementById('lang-switch');
    if (langSwitch) {
        langSwitch.addEventListener('click', function () {
            applyLang(currentLang === 'zh' ? 'en' : 'zh');
            try { window.localStorage.setItem(LANG_KEY, currentLang); } catch (error) { /* 同上 */ }
        });
    }
})();
