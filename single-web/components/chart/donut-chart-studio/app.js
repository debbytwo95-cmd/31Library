(() => {
    'use strict';
    const $=id=>document.getElementById(id),root=$('donut-chart'),stage=$('preview-panel');
    const defaults=LibraryDonutChart.defaults;
    const values={month:[16840,8120,5260,6430,2910,640,410],week:[6705,3514,2190,2500,920,267,140],year:[186420,102300,74300,89500,42800,12800,7400]};
    const dates={week:'Sep 15–21, 2026',month:'Aug 23 – Sep 21, 2026',year:'Sep 2025 – Sep 2026'};
    let datasets={},period='month',delivery;
    const initData=()=>{datasets=Object.fromEntries(Object.entries(values).map(([key,list])=>[key,defaults.data.map((d,i)=>({...d,value:list[i]}))]));};initData();
    const config={...defaults,groupBelow:4,data:datasets.month};
    const effectConfig=()=>({...config,groupBelow:config.groupBelow/100,data:datasets[period]});
    const runtime=LibraryDonutChart.mount(root,effectConfig()),{ranges,themes,tabs}=LibraryStudioControls;
    const snapshot=()=>{const value=runtime.getConfig();delete value.onActiveChange;delete value.onHiddenKeysChange;return value;};
    const refresh=()=>{if(view.code)delivery?.refresh();};
    const render=ranges([['size','px'],['thickness','px'],['groupBelow','%'],['maxSegments','段'],['duration','ms']],config,sync);
    const dataText=()=>datasets[period].map(d=>[d.key,d.label,d.value,...(d.color?[d.color]:[])].join(' | ')).join('\n');
    function controls(){render();for(const key of ['label','unit','totalLabel','legendAction'])$(key).value=config[key];$('legend').checked=config.legend;$('data').value=dataText();$('data').removeAttribute('aria-invalid');$('chart-title').textContent=config.label;$('period-description').textContent=dates[period];document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===period)));}
    function sync(){runtime.update(effectConfig());render();refresh();}
    for(const key of ['label','unit','totalLabel'])$(key).addEventListener('input',e=>{config[key]=e.target.value;$('chart-title').textContent=config.label;sync();});
    $('legend').addEventListener('change',e=>{config.legend=e.target.checked;sync();});$('legendAction').addEventListener('change',e=>{config.legendAction=e.target.value;sync();});
    $('data').addEventListener('input',e=>{
        const rows=e.target.value.trim()?e.target.value.trim().split('\n').map(line=>line.split('|').map(s=>s.trim())):[];
        const valid=rows.length<=32&&rows.every(row=>row.length>=3&&row.length<=4&&/^[a-z][a-z0-9-]*$/.test(row[0])&&row[1]&&row[2]!==''&&Number.isFinite(Number(row[2]))&&(!row[3]||CSS.supports('color',row[3])))&&new Set(rows.map(row=>row[0])).size===rows.length;
        $('data').setAttribute('aria-invalid',String(!valid));if(!valid)return;
        datasets[period]=rows.map(([key,label,value,color])=>({key,label,value:Number(value),...(color?{color}:{})}));sync();
    });
    document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',e=>{if(!e.isTrusted)return;period=b.dataset.period;sync();controls();}));
    $('reset').addEventListener('click',()=>{Object.assign(config,defaults,{groupBelow:4});initData();period='month';runtime.update(effectConfig());runtime.reset();controls();refresh();});
    for(const event of ['donut:active-change','donut:hidden-change'])root.addEventListener(event,refresh);
    themes(stage,root,refresh);const view=tabs(stage,refresh);
    if(document.documentElement.hasAttribute('data-cover')) {
        const field=root.closest('.field');const fit=()=>field.style.setProperty('--donut-cover-scale',Math.min(1,(field.clientWidth-32)/560));
        const observer=new ResizeObserver(fit);observer.observe(field);fit();
        const leave=()=>runtime.reset();stage.addEventListener('pointerleave',leave);document.addEventListener('pointerleave',leave);
        const destroy=runtime.destroy;runtime.destroy=()=>{observer.disconnect();stage.removeEventListener('pointerleave',leave);document.removeEventListener('pointerleave',leave);destroy();};
    } else delivery=LibraryDelivery.register({
        id:'donut-chart',title:'Donut Chart · 环形图',
        async bundle(){
            const current=snapshot(),appearance=root.dataset.appearance;
            const [css,js,font]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(true)]);
            return {html:'<div class="library-donut-chart" data-appearance="'+appearance+'"></div>',css:font.split('\n/* Noto Sans SC')[0].replaceAll('LibraryButtonInter','LibraryDonutInter')+'\n'+css.replaceAll('Inter,Arial','LibraryDonutInter,Inter,Arial'),js:js+'\n(() => { const config = '+JSON.stringify(current)+'; document.querySelectorAll(".library-donut-chart").forEach(root => LibraryDonutChart.mount(root, config)); })();',background:appearance==='dark'?'#18181c':'#fff'};
        },
        prompt(){return '制作 Donut Chart · 环形图。当前配置 '+JSON.stringify(snapshot())+'；主题 '+root.dataset.appearance+'。'
            +'使用隔离的 figure、SVG 圆角扇环、图例 button、固定中心读数网格、隐藏摘要和包含归组成员的表格。默认圆环直径208px、厚度24px、外留白7px、弧段间隙3px、圆角上限4px；默认2–6份，阈值0.04、最多6段，至少两项小份额才合为Other，非正数忽略，颜色跟随稳定key。容器宽460px起图例横排，窄容器上下排列，圆环等比缩小。Inter 400/600、图例13px，中心数值24px/29px、600，标签12px/18px，tabular-nums。'
            +'用临界阻尼物理弹簧插值start/end角度而非路径，omega=2PI/(duration/1000*1.2)，默认500ms；连续切换从当前角度和速度继续，隐藏段合拢其余段重分配，消失路径到收拢后移除。选中外移4px，外半径+2px内半径-1px，其余弧段opacity .45，lift弹簧200ms。每个key和总计读数始终挂载于同一网格单元，用上下0.45em位移和透明度滚入，数值及份额按400ms弹簧计数；所有帧批量写DOM，不引起框架逐帧渲染。'
            +'真实鼠标停留、键盘聚焦预览份额；点击圆环固定/取消，图例默认显示隐藏且至少保留一段，legendAction=select改为固定。方向键循环图例，Home/End首尾，Enter/Space激活，Escape清除固定。无图例时圆环可聚焦，方向键浏览份额并播报。图例aria-pressed和数值占比名称、礼貌播报、可访问表格；触屏轻触不模拟悬停，pointercancel/失焦清临时预览。减少动态效果直接落定，初始静止、无自动演示、虚拟光标或循环。'
            +'接入Vue 3 + Vite工作台，独立原生DOM/SVG/requestAnimationFrame运行时，无React/Tailwind/Motion依赖，不带导航、参数面板和周期演示外框。LibraryDonutChart.mount(root,config)返回update/getConfig/inspect/reset/destroy，data为{key,label,value,color?}数组；label/unit/totalLabel为文本，size/thickness单位px，duration单位ms，groupBelow为0–1，maxSegments为段数，legend为布尔值，formatValue可自定义。activeKey/onActiveChange及hiddenKeys/onHiddenKeysChange支持受控状态，回调后用update确认，未确认不提交；默认defaultActiveKey/defaultHiddenKeys管理内部状态。destroy取消帧及全部事件，支持两个实例和销毁重挂载，Vue onMounted挂载/onBeforeUnmount销毁。代码文档内嵌同一effect.js/effect.css、Inter400/600和OFL许可，可独立离线运行。';}
    });
    controls();
})();
