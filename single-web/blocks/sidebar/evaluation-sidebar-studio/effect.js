window.SidebarDesign = {
    id:'evaluation', team:'Evaluation workspace', dark:false,
    prompt:'双栏模型池、运行搜索和模型比较。',
    create({all, action, menu, select, icon, brand, avatar, logo, button, tool, text, row, nav, heading, toggle, search, ring, header, body, footer}) {
        const models=['Claude','Gemini','Mistral','DeepSeek'], logos=['claude-ai-icon','gemini','mistral-ai','deepseek'];
        const runs=['Citation accuracy','Tool selection','Retrieval quality'];
        const rail=['layers-03','stars','package-01','git-branch-01','bar-chart-01'];
        const html='<div class="rail">'+logo(1,true)+rail.map((n,i)=>tool(n,'rail',['Experiments','Models','Datasets','Scorers','Recent runs'][i])).join('')+tool('audio-settings-01','add','Model settings')+avatar('account')+'</div>'+
        header(logo(8),tool('plus-01','add','Choose model','sb-box'))+search('Search runs')+body(nav([['layers-03','Experiments','12'],['package-01','Datasets','8'],['target-02','Scorers','5'],['file-05','Prompt versions']])+heading('MODEL POOL',tool('audio-settings-01','add','Choose model'))+models.map((n,i)=>'<div class="sb-row" data-match="'+n+'">'+brand(logos[i])+text(n)+toggle('model',n,i<3)+'</div>').join('')+'<hr>'+heading('RECENT RUNS',tool('dot-horizontal','history','Select run'))+runs.map((n,i)=>button('run',ring([64,96,88][i],['#444','#287454','#c18234'][i])+text(n,['#084 · Running','#083 · 2h ago','#082 · Yesterday'][i])+'<small>'+['64%','96/100','88/100'][i]+'</small>','sb-row','data-match="'+n+'"')).join(''))+footer('<div class="sb-card"><div class="sb-line">Monthly spend <small>42%</small></div><progress value="42" max="100"></progress><small>$84.00 / $200</small></div>'+row('compare',icon('layers-03'),'Compare models'));
        const scores = [96,92,88,90];
        return {html, actions:{
            add(el) {
                menu(el,models,i => all('[data-do=model]')[i].click(),'Toggle model');
            },
            history(el) {
                menu(el,runs,i => all('[data-do=run]')[i].click(),'Recent runs');
            },
            run(el) {
                const index = all('[data-do=run]').indexOf(el);
                menu(el,[['Running · 64%'],['Completed · 96/100'],['Completed · 88/100']][index],() => select(el),runs[index]);
            },
            rail(el) {
                const targets = [action('nav'),action('model'),all('.sb-nav button')[1],all('.sb-nav button')[2],action('run')];
                const target = targets[all('.rail button').indexOf(el)];
                target.focus();
                if (target.dataset.do === 'nav') target.click();
            },
            compare(el) {
                const enabled = all('[data-do=model][aria-checked=true]');
                const results = enabled.map(input => {
                    const name = input.getAttribute('aria-label');
                    return name + ' · ' + scores[models.indexOf(name)] + '/100';
                });
                menu(el,results.length ? results : ['Select a model'],i =>
                    (enabled[i] || action('model')).focus(),'Sample evaluation scores');
            }
        }};
    }
};
