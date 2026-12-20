/* CL interior enhancements: progressive enhancement; original content is rendered serverlessly as HTML. */
(function(){
'use strict';
const root=document.documentElement,en=root.lang==='en',t=(ru,eng)=>en?eng:ru;
const main=document.getElementById('cl-main'),content=main?.querySelector('.cl-content');
if(!content)return;
const kind=document.body.dataset.pageKind,byId=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[\u2010-\u2015\u2212]/g,'-').trim();
const matches=(text,query)=>norm(query).split(/\s+/).filter(Boolean).every(word=>norm(text).includes(word));
const theme=byId('cl-theme');
function setTheme(dark){root.classList.toggle('dark',dark);theme.setAttribute('aria-pressed',String(dark));}
try{setTheme(localStorage.getItem('cl-theme')==='dark');}catch(_){}
theme.addEventListener('click',()=>{const dark=!root.classList.contains('dark');setTheme(dark);try{localStorage.setItem('cl-theme',dark?'dark':'light');}catch(_){}});
const menu=byId('menu-btn'),nav=byId('navigation'),catalog=document.querySelector('.cl-catalog');
const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');};
menu.addEventListener('click',()=>{menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));if(catalog)catalog.open=false;});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(catalog)catalog.open=false;}});
document.addEventListener('click',e=>{if(catalog?.open&&!catalog.contains(e.target))catalog.open=false;});
const dialog=byId('cl-search-dialog'),open=byId('cl-open-search');
open.addEventListener('click',()=>{dialog.showModal();byId('site-search-input')?.focus();});
byId('cl-close-search').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>open.focus());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const used=new Set([...document.querySelectorAll('[id]')].map(n=>n.id));let headingIndex=0;
function anchorFor(node){if(node.id)return node.id;let id;do{id='cl-section-'+(++headingIndex);}while(used.has(id));node.id=id;used.add(id);return id;}
function anchor(node,label){const a=el('a','',label||node.textContent.trim());a.href='#'+anchorFor(node);return a;}
function createControls(target,items,opts,filterFn){
 if(!target||!items.length)return;
 const wrap=el('div','cl-controls'),label=el('label','',opts.label),input=el('input');input.type='search';input.placeholder=opts.placeholder||opts.label;
 label.htmlFor=input.id='cl-filter-'+(++headingIndex);const buttons=el('div','cl-filterbar');buttons.setAttribute('role','group');buttons.setAttribute('aria-label',t('Категории','Categories'));
 let cat='all';const choices=opts.categories||[];
 choices.forEach(([key,name])=>{const b=el('button','',name);b.type='button';b.dataset.category=key;b.setAttribute('aria-pressed',String(key===cat));buttons.append(b);b.addEventListener('click',()=>{cat=key;buttons.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));update();});});
 const status=el('div','cl-count');status.setAttribute('role','status');
 wrap.append(label,input);if(choices.length)wrap.append(buttons);wrap.append(status);target.before(wrap);
 function update(){let n=0;items.forEach(item=>{const pass=filterFn(item,input.value,cat);item.hidden=!pass;if(pass)n++;});opts.after?.();status.textContent=n?t('Найдено: ','Found: ')+n:t('Ничего не найдено. Измените запрос или фильтр.','No matches. Change the query or filter.');}
 input.addEventListener('input',update);update();
}
function topicFor(card){const path=card.getAttribute('href')||'';
 if(/guide|case-|practice|experimental/.test(path))return 'practice';
 if(/documents|gu12|acts|etrn/.test(path))return 'docs';
 if(/regulations|technical|convention|rules|dangerous/.test(path))return 'rules';
 return 'reference';
}
if(kind==='hub'){
 const intro=content.querySelector('article');if(intro&&!intro.querySelector('h2,table,.grid'))intro.classList.add('cl-simple-hub');
 const grids=[...content.querySelectorAll('.grid')];grids.forEach(grid=>{
  const cards=[...grid.querySelectorAll('a.card')];if(!cards.length)return;
  const cats=location.pathname.endsWith('rail-freight.html')?[['all',t('Все','All')],['practice',t('Практика','Practice')],['docs',t('Документы','Documents')],['rules',t('Нормативы','Rules')],['reference',t('Справочник','Reference')]]:[];
  createControls(grid,cards,{label:t('Поиск по материалам раздела','Search this section'),placeholder:t('Название или термин','Title or term'),categories:cats},(item,q,c)=>matches(item.textContent,q)&&(c==='all'||topicFor(item)===c));
 });
}
if(kind==='admin'){
 const article=content.querySelector('article'),headings=[...article.children].filter(n=>n.tagName==='H2'),entries=[];
 headings.forEach(h=>{const section=el('section','cl-admin-entry');h.before(section);section.append(h);while(section.nextElementSibling&&section.nextElementSibling.tagName!=='H2')section.append(section.nextElementSibling);entries.push(section);});
 const catFor=section=>{const heading=norm(section.querySelector('h2').textContent);return /аналитик|кейс|article|analysis|case/.test(heading)?'practice':/этрн|etrn|коэффициент|тариф|tariff|регулир|regulation|ограничен|restriction/.test(heading)?'rules':'other';};
 createControls(entries[0],entries,{label:t('Поиск по сообщениям','Search updates'),categories:[['all',t('Все сообщения','All updates')],['rules',t('Регулирование и документы','Regulation and documents')],['practice',t('Аналитика и практика','Analysis and practice')],['other',t('Другие сообщения','Other updates')]]},(item,q,c)=>matches(item.textContent,q)&&(c==='all'||catFor(item)===c));
 const rss=el('p','cl-rss-link');const a=el('a','',t('Отдельная автоматическая лента новостей рынка','Separate automated market news feed'));a.href='news.html';rss.append(a);article.append(rss);
}
if(kind==='terms'){
 const tables=[...content.querySelectorAll('table')],rows=tables.flatMap(table=>[...table.querySelectorAll('tbody tr')]);
 if(tables.length===2&&rows.length===11){
  const headings=tables.map(table=>table.previousElementSibling);
  createControls(headings[0],rows,{label:t('Поиск по 11 правилам Инкотермс','Search the 11 Incoterms rules'),placeholder:t('Код или наименование: FCA, FOB, CIF…','Code or name: FCA, FOB, CIF…'),categories:[['all',t('Все правила','All rules')],['any',t('Любой транспорт','Any mode')],['sea',t('Водный транспорт','Water transport')]],after:()=>{tables.forEach((table,i)=>{const empty=![...table.querySelectorAll('tbody tr')].some(r=>!r.hidden);const block=table.parentElement.classList.contains('cl-table-scroll')?table.parentElement:table;block.hidden=empty;headings[i].hidden=empty;});}},(row,q,c)=>matches(row.textContent,q)&&(c==='all'||(c==='any'?tables[0].contains(row):tables[1].contains(row))));
 }
}
if(kind==='glossary'){
 const tables=[...content.querySelectorAll('table')];if(tables.length===1){
  const table=tables[0],rows=[...table.querySelectorAll('tbody tr')].filter(r=>!r.classList.contains('glossary-group')&&r.cells.length>1);
  createControls(table,rows,{label:t('Поиск по терминам','Search terms'),after:()=>{[...table.querySelectorAll('tr.glossary-group')].forEach(group=>{let next=group.nextElementSibling,found=false;while(next&&!next.classList.contains('glossary-group')){if(!next.hidden)found=true;next=next.nextElementSibling;}group.hidden=!found;});}},(row,q)=>matches(row.textContent,q));
 }
}
if(kind==='guide'){
 const article=content.querySelector('article'),options=[...article.querySelectorAll('h2')].slice(0,2),steps=[...article.querySelectorAll('h3')].filter(h=>/^(шаг|step)\s+\d+/i.test(h.textContent.trim()));
 if(options.length===2&&steps.length){
  const panel=el('details','cl-checklist');panel.open=true;panel.append(el('summary','',t('Интерактивный чек-лист','Interactive checklist')));
  panel.append(el('p','',t('Дополнение к полной инструкции ниже. Отметки хранятся только до перезагрузки страницы.','Supplement to the full instructions below. Checks reset when the page reloads.')));
  const choose=el('div','cl-filterbar');
  options.forEach((h,i)=>{const a=anchor(h,i===0?t('Без подъездного пути','No siding'):t('Свой подъездной путь','Own siding'));a.className='cl-button';choose.append(a);});panel.append(choose);
  const status=el('p','cl-count'),progress=el('progress');progress.max=steps.length;progress.value=0;progress.setAttribute('aria-label',t('Выполнение шагов','Step completion'));status.setAttribute('role','status');panel.append(status,progress);
  const reset=el('button','cl-button',t('Сбросить отметки','Reset checks'));reset.type='button';panel.append(reset);
  const checks=steps.map(h=>{const row=el('div','cl-check-row'),input=el('input');input.type='checkbox';input.setAttribute('aria-label',t('Выполнено: ','Completed: ')+h.textContent.trim());row.append(input,anchor(h));panel.append(row);return input;});
  const update=()=>{let n=checks.filter(x=>x.checked).length;progress.value=n;status.textContent=t(n+' из '+steps.length+' выполнено',n+' of '+steps.length+' completed');};
  checks.forEach(c=>c.addEventListener('change',update));reset.addEventListener('click',()=>{checks.forEach(c=>c.checked=false);update();});update();options[0].before(panel);
 }
}
// Actual table content is unchanged. Add scroll container for narrow screens only.
content.querySelectorAll('table').forEach(table=>{if(table.parentElement.classList.contains('cl-table-scroll'))return;const wrap=el('div','cl-table-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',t('Таблица, горизонтальная прокрутка','Table, horizontal scrolling'));if(table.hidden){wrap.hidden=true;table.hidden=false;}table.before(wrap);wrap.append(table);});
// Sidebar is generated from real headings, not a duplicate editorial summary.
if(!['admin','news','hub','glossary'].includes(kind)){
 const heads=[...content.querySelectorAll('article h2'+(kind==='guide'?',article h3':''))];if(heads.length>=2){
  const toc=el('aside','cl-toc');toc.setAttribute('aria-label',t('Оглавление','Contents'));
  const disclosure=el('details','cl-toc-menu'),narrow=window.matchMedia('(max-width:680px)');
  disclosure.open=!narrow.matches;disclosure.append(el('summary','',t('На этой странице','On this page')));
  narrow.addEventListener('change',e=>{disclosure.open=!e.matches;});
  heads.forEach(h=>{const a=anchor(h);if(h.tagName==='H3')a.className='cl-subheading';a.addEventListener('click',()=>{if(narrow.matches)disclosure.open=false;});disclosure.append(a);});toc.append(disclosure);main.prepend(toc);main.classList.add('cl-has-toc');
 }
}
if(kind==='article'||kind==='guide'){const bar=el('div','cl-readbar');bar.setAttribute('aria-hidden','true');document.body.append(bar);const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?Math.max(0,Math.min(100,100*scrollY/max)):0)+'%';};window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();}
})();
