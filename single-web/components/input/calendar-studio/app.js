(() => {
    'use strict';
    const $=id=>document.getElementById(id),root=$('calendar'),stage=$('preview-panel'),defaults=LibraryCalendar.defaults;
    const config={...defaults,disabledDates:[]},cover=document.documentElement.hasAttribute('data-cover');let delivery;
    const dateKey=LibraryCalendar.dateKey;
    const runtime=LibraryCalendar.mount(root,{...config,onChange(value){config.value=dateKey(value);runtime.update({value});syncInputs();refresh();},onMonthChange(month){config.month=dateKey(month);runtime.update({month});syncInputs();refresh();}});
    const view=LibraryStudioControls.tabs(stage,()=>{runtime.settle();refresh();});
    function refresh() {if(view.code) delivery?.refresh();}
    const render=LibraryStudioControls.ranges([['width','px'],['duration','ms']],config,sync);
    function syncInputs() {
        for(const name of ['value','minDate','maxDate','locale']) {$(name).value=config[name];$(name).setAttribute('aria-invalid','false');}$('month').value=config.month.slice(0,7);$('month').setAttribute('aria-invalid','false');
        for(const name of ['showToday','blockWeekends']) $(name).checked=config[name];
        $('disabledDates').value=config.disabledDates.join(', ');$('disabledDates').setAttribute('aria-invalid','false');$('calendar-status').textContent=config.value?'已选日期 '+config.value:'请选择日期';
    }
    function sync() {runtime.update(config);render();refresh();}
    for(const name of ['value','month','minDate','maxDate']) $(name).addEventListener('change',event=>{
        const value=name==='month'?(event.target.value?event.target.value+'-01':config.month):event.target.value;
        const min=name==='minDate'?value:config.minDate,max=name==='maxDate'?value:config.maxDate;
        if(min&&max&&min>max) {event.target.setAttribute('aria-invalid','true');return;}
        event.target.setAttribute('aria-invalid','false');config[name]=value;sync();syncInputs();
    });
    $('locale').addEventListener('change',event=>{config.locale=event.target.value;sync();});
    for(const name of ['showToday','blockWeekends']) $(name).addEventListener('change',event=>{config[name]=event.target.checked;sync();});
    $('disabledDates').addEventListener('input',event=>{
        const dates=event.target.value.split(/[,，\s]+/).filter(Boolean);
        const valid=dates.every(value=>{const [y,m,d]=value.split('-').map(Number);return /^\d{4}-\d{2}-\d{2}$/.test(value)&&dateKey(new Date(y,m-1,d))===value;});
        event.target.setAttribute('aria-invalid',String(!valid));if(valid) {config.disabledDates=[...new Set(dates)];sync();}
    });
    $('reset').addEventListener('click',()=>{Object.assign(config,defaults,{disabledDates:[]});syncInputs();document.querySelectorAll('.settings [aria-invalid]').forEach(n=>n.setAttribute('aria-invalid','false'));runtime.reset();sync();runtime.settle();});
    LibraryStudioControls.themes(stage,root,refresh);
    const fit=new ResizeObserver(()=>{if(!stage.hidden) {const field=root.parentElement,style=getComputedStyle(field),height=field.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom),width=field.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);root.style.setProperty('--calendar-fit',Math.min(1,height/root.offsetHeight,width/root.offsetWidth));}});fit.observe(root);fit.observe(root.parentElement);
    const destroyRuntime=runtime.destroy;runtime.destroy=()=>{fit.disconnect();destroyRuntime();};
    if(cover) {
        const reset=()=>{runtime.reset();Object.assign(config,defaults,{disabledDates:[]});};
        stage.addEventListener('pointerleave',reset);document.addEventListener('pointerleave',reset);
        const destroy=runtime.destroy;runtime.destroy=()=>{stage.removeEventListener('pointerleave',reset);document.removeEventListener('pointerleave',reset);destroy();};
    } else delivery=LibraryDelivery.register({
        id:'calendar',title:'Calendar · 滑动日历',
        async bundle() {
            const snapshot=runtime.getConfig(),appearance=root.dataset.appearance;
            const [styles,effect,font,icon]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),LibraryDelivery.read(new URL('../../../../assets/icons/chevron-down.svg',location.href).href)]);
            return {html:'<div class="library-calendar" data-appearance="'+appearance+'"></div>',css:font.replaceAll('LibraryButtonInter','LibraryCalendarInter')+'\n'+styles.replaceAll('Inter,','LibraryCalendarInter,Inter,').replaceAll('../../../../assets/icons/chevron-down.svg','data:image/svg+xml,'+encodeURIComponent(icon)),js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-calendar").forEach(root => {\n  const instance = LibraryCalendar.mount(root, {...config, onChange(value) { instance.update({value}); }, onMonthChange(month) { instance.update({month}); }});\n });\n})();',background:appearance==='dark'?'#18181c':'#ffffff'};
        },
        prompt() {
            const c=runtime.getConfig();return '制作 Calendar · 滑动日历。当前配置 '+JSON.stringify(c)+'，主题 '+root.dataset.appearance+'。Vue 3 + Vite 工作台接入独立 HTML/CSS/JavaScript，无第三方运行依赖。外卡片白底、1px #e2e2e6 边框、18px 圆角、20px内边距，网格宽 '+c.width+' px，最大受父容器限制。主文字#18181c，辅助#7b7b82，悬停#eeeef0，深色背景#18181c、白色主文字、#9999a4辅助。Inter日期13px/400、标题14px/600、星期11px/600、操作12px/600。周日开始，固定六周42个等宽正方形，行列间距4px，星期行高24px、下距6px；头部下距14px，低于260px标题与操作分行。相邻月数字变淡。标题沿方向12px交叉滑移，旧150ms、新200ms；固定高度的月带位置以月份为单位、每页间距16px，临界阻尼解析弹簧感知时长 '+c.duration+' ms，bounce=0，连续点击保留速度，超过2个月的跳转从目标旁一页开始。每个月只有一个选中圆片，按行列坐标直线移动，使用同一morph弹簧；出现缩放.7到1、snappy200ms，淡出150ms。数字换色延迟随直线距离计算。今天数字下4px圆点，选中反色。只有目标月份可聚焦并对辅助技术可见，其他pane inert及aria-hidden。grid/row/gridcell语义，全日期aria-label、aria-selected、今天aria-current=date，一个可用日tabindex=0，无可用日网格可聚焦，月份polite公告。日期value始终受控，onChange(Date)由宿主update确认；month可受控，通过onMonthChange(Date)及update确认，未提供month时内部管理。输入支持本地Date或YYYY-MM-DD，不能用UTC解析本地日期；minDate/maxDate/disabledDates数组或函数/blockWeekends限制。方向键跳过禁用并跨月，Home/End周首尾，PageUp/PageDown月、Shift年，Enter/Space选择；键盘移动不选择。今天按钮返回本地当前月且仅可用时选择，不受禁用限制阻止浏览；本地午夜及恢复焦点更新today。触屏轻触选择、取消不提交，失焦与取消停稳。无自动演示、虚拟光标或闲置循环，减少动态效果即时切换。箭头只使用assets/icons/chevron-down.svg旋转，离线内嵌同一图标、Inter字体及OFL许可。提供LibraryCalendar.mount、update/select/changeMonth/reset/settle/getConfig/inspect/destroy，多实例独立，销毁事件、观察器、计时器、动画；重复挂载先销毁。不包含网站导航或参数面板。文档与提示词同步当前日期、月、参数、主题；验证正常运动中间帧、落定、重置、降动效、键盘、触屏和双实例。';
        }
    });
    syncInputs();render();runtime.settle();
})();
