const $=sel=>document.querySelector(sel);
const icons={
  basket:'<path d="M2 9h20l-3 11H5L2 9ZM6 9l4-6m8 6-4-6M9 13v3m6-3v3"/>',
  book:'<path d="M3 4c3-1 6-1 9 2 3-3 6-3 9-2v15c-3-1-6-1-9 1-3-2-6-2-9-1V4Zm9 2v14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',plus:'<path d="M5 12h14M12 5v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h.3m3.7 0h.3m3.7 0h.3"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16V5q0-2 2-2h10"/>',
  pencil:'<path d="m15 5 4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z"/>',
  play:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="m10 8 6 4-6 4Z"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-8 14-8 14 0M16 5a3 3 0 0 1 0 6m1 3q5 1 5 6"/>',
  dish:'<path d="M2 18h20M4 16a8 8 0 0 1 16 0M12 8V5m-2 0h4"/>',
  shine:'<path d="m3 13 3-9m3 11 8-9m-4 14 9-3" stroke-width="2.8"/>'
};
const ico=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const e=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const modal=$('#page'), key='daily-kitchen.1';
const pad=n=>String(n).padStart(2,'0');
const shift=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const md=d=>Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日';
const day=d=>new Date(d+'T12:00Z').getUTCDay();
const weekday=d=>'周'+'日一二三四五六'[day(d)];
const full=d=>d.slice(0,4)+'年'+md(d)+' '+weekday(d);
let stored=true, saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{stored=false}
let {menus={},purchases={},done={},own={}}=saved;
const cookbook=()=>({...recipes,...own});
const dish=id=>recipes[id]||own[id];
const menuFor=d=>(menus[d]??planned[d]??[]).filter(id=>dish(id));
const dates=()=>[...new Set([...Object.keys(planned),...Object.keys(menus)])].filter(d=>menuFor(d).length).sort();
const query=new URLSearchParams(location.search).get('date');
const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d;
let date=valid(query)?query:(menuFor(today()).length?today():(dates().find(d=>d>=today())||dates().at(-1)||today()));
let view='menu',timer;
const menu=()=>menuFor(date);
const items=id=>purchases[date]?.[id]??dish(id).ingredients.filter(row=>row[2]).map(([a,b])=>[a,b]);
const isBought=(id,name)=>done[date]?.[id]?.includes(name)||false;
const tally=()=>menu().flatMap(id=>items(id).map(([name])=>isBought(id,name)));
const stats=()=>{let a=tally(),n=a.filter(Boolean).length;return {n,total:a.length,left:a.length-n}};
function toast(message){
  clearTimeout(timer);
  $('#status').textContent=message;
  $('#status').classList.add('visible');
  timer=setTimeout(()=>$('#status').classList.remove('visible'),2300);
}
function save(){
  try{localStorage.setItem(key,JSON.stringify({menus,purchases,done,own}));stored=true}
  catch{stored=false;toast('浏览器未允许保存，修改仅在本次打开时有效')}
}
function check(id,name,value){
  done[date]??={};
  let checks=new Set(done[date][id]||[]);
  value?checks.add(name):checks.delete(name);
  done[date][id]=[...checks];save();
}
function choose(d){
  if(!valid(d))return;
  date=d;
  const url=new URL(location.href);
  url.searchParams.set('date',d);
  history.replaceState(null,'',url);
  render();
}
function openView(name){
  view=name;render();window.scrollTo(0,0);
}
function clock(r){
  return `<span>${ico('clock',16)}${e(r.time)}</span><span>${ico('people',17)}2 人份</span>`;
}
function datePicker(){
  return `<label class="picker">${ico('calendar',19)}${date.slice(0,4)} 年 ${Number(date.slice(5,7))} 月 ${ico('down',15)}<input type="date" aria-label="选择日期" min="1900-01-01" max="2099-12-31" value="${date}" id="pick"></label>`;
}
function calendar(){
  const start=shift(date,-((day(date)+6)%7));
  return `<div class="dates"><div class="row calendar-top">${datePicker()}<div class="tools">${date!==today()?'<button class="today" data-a="today">回到今天</button>':''}<button class="round" data-a="prev" aria-label="上一周">${ico('left')}</button><button class="round" data-a="next" aria-label="下一周">${ico('right')}</button></div></div>
  <div class="week">${Array.from({length:7},(_,i)=>{const d=shift(start,i);return `<button data-a="date" data-id="${d}" aria-label="${full(d)}${menuFor(d).length?'，有菜单':''}" aria-pressed="${d===date}" class="${menuFor(d).length?'planned':''}"><span>${d===today()?'今天':weekday(d)}</span><strong>${Number(d.slice(8))}</strong><i></i></button>`}).join('')}</div></div>`;
}
function photo(id,n=0,alt=dish(id).title){
  return recipes[id]?`<img src="images/${id}-${n}.webp" alt="${e(alt)}" width="756" height="500">`:`<div class="placeholder">${ico('dish',60)}</div>`;
}
function card(id,book){
  const r=dish(id),included=menu().includes(id);
  const names=items(id).map(([name])=>`<span class="${isBought(id,name)&&included?'marked':''}">${e(name)}</span>`).join('<em>、</em>');
  return `<article class="card">
   <button class="cover" data-a="recipe" data-id="${id}" aria-label="查看${e(r.title)}图解">${photo(id)}<span class="tag">${e(r.kind)}</span></button>
   <div class="cardbody">
    <h3>${e(r.title)}</h3>
    <div class="meta">${clock(r)}</div>
    <div class="summary">${ico('basket',17)}<div>${names?'<b>要买</b>'+names:'无需另买'}</div></div>
    <div class="row cardfoot"><button class="see" data-a="recipe" data-id="${id}">${ico('book',18)}查看做法 ${ico('arrow',17)}</button>
    ${book?`<button class="link small" data-a="toggle" data-id="${id}">${included?'移出菜单':'加入菜单'}</button>`:`<button class="link small" data-a="edit" data-id="${id}">调整食材</button>`}</div>
   </div>
  </article>`;
}
function shop(){
  const {n,total,left}=stats();
  const lines=menu().map(id=>{
    const a=items(id),r=dish(id);
    return `<section class="shopgroup"><div class="row"><button class="groupname" data-a="recipe" data-id="${id}">${e(r.title)} ${ico('right',14)}</button>
    <button class="change" data-a="edit" aria-label="修改${e(r.title)}的清单" data-id="${id}">${ico('pencil',15)}</button></div>
    ${a.map(([name,amount],i)=>`<label class="line"><input type="checkbox" data-shop="${id}" data-i="${i}" ${isBought(id,name)?'checked':''}><i>${ico('check',15)}</i><span>${e(name)}</span><small>${e(amount)}</small></label>`).join('')||'<p class="muted">无需采购</p>'}</section>`;
  }).join('');
  return `<div class="note"><div class="row title"><h2>${ico('basket',25)}买菜清单</h2><span>${md(date)}</span></div>
    <div class="row progress-label"><span>${total&&left===0?'都买齐了':total?'还需买 '+left+' 样':'还没有要买的食材'}</span><b>${n} / ${total}</b></div>
    <div class="progress"><div style="width:${total?n*100/total:0}%"></div></div>
    ${lines||'<p class="empty-note">先给这天选几道菜，食材会自动列在这里。</p>'}
    ${total?`<button class="green copy" data-a="copy">${ico('copy')}复制清单</button>`:''}
    ${!menu().length?`<button class="green copy" data-a="plan">${ico('plus')}安排菜品</button>`:''}
   </div>`;
}
function sharedPrep(){
  const ids=menu();
  if (view!=='menu'||!ids.includes('mash')||!ids.includes('tomato')) return '';
  const steamEgg=ids.includes('custard');
  return `<details class="prep">
    <summary><span>${ico('clock',18)}${steamEgg?'三道菜一起做':'两道牛肉菜一起做'} · 约 45 分钟</span>${ico('down',17)}</summary>
    <p><strong>先备好</strong>　瘦牛肉共 150 克，土豆 1 个，熟番茄 1 个，生米 70 克${steamEgg?'，鸡蛋 1 个，虾仁 4 只，胡萝卜 2 片（可省）':''}。</p>
    <ol>
      <li><b>先蒸土豆。</b>土豆切小块${steamEgg?'，和胡萝卜片一起上锅蒸':''}。利用这段时间把番茄去皮切丁。</li>
      <li><b>牛肉只炒一次。</b>把 150 克瘦牛肉剁细，少油炒至全熟，先别调味。平分成两份，分别留给烩饭和土豆泥。</li>
      <li><b>开始烩饭。</b>原锅熬番茄，加入生米和热水慢煮。土豆蒸软后取出压泥，盖好保温。${steamEgg?'蒸锅接着蒸蛋，快凝固时加煮熟的虾仁，再蒸至蛋液完全凝固。':''}</li>
      <li><b>临上桌再浇汁。</b>米饭煮软后拌入一份牛肉末，重新煮透。另一份牛肉末加水和少许生抽煨热，淋在土豆泥上。${steamEgg?'茶碗蒸点上胡萝卜花。':''}</li>
    </ol>
  </details>`;
}
function render(){
  const book=view==='book',cart=view==='shop';
  document.body.dataset.view=view;
  $('#menuTab').setAttribute('aria-pressed',view==='menu');
  $('#bookTab').setAttribute('aria-pressed',book);
  $('#shopTab').setAttribute('aria-pressed',cart);
  $('#shopTab').innerHTML=ico('basket',19)+'买菜清单 <b>'+stats().left+'</b>';
  $('#menuTab').innerHTML=ico('calendar',18)+'每日菜单';
  $('#bookTab').innerHTML=ico('book',18)+'菜谱集';
  const heading=book?'我的菜谱':date===today()?'今日菜单':md(date)+'菜单';
  $('#top').innerHTML=(book?`<div class="book-date">${datePicker()}<button class="link" data-a="menu">为 ${md(date)} 选菜 ${ico('right',16)}</button></div>`:calendar())+
   `<div class="row heading"><h1>${heading}${ico('shine',23)}</h1>
   <button class="action" data-a="${book?'new':'plan'}">${ico('plus',17)}${book?'新建菜谱':'安排菜品'}</button></div>${sharedPrep()}`;
  const shown=book?Object.keys(cookbook()):menu();
  $('#cards').innerHTML=shown.length?shown.map(id=>card(id,book)).join(''):`<div class="empty">${ico('dish',50)}<h3>这天还没选菜</h3><button data-a="plan" class="green">从菜谱中挑选</button></div>`;
  $('#list').innerHTML=shop();
  $('#foot').innerHTML=`<span>${stored?'菜单修改和勾选仅保存在当前浏览器':'当前浏览器未允许保存，请及时复制清单'}</span><span>用量按两人份估算 · 图片为 AI 制作的烹饪示意图</span>`;
}
function show(title,html,wide=false){
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="row modalhead"><h2 id="modalTitle">${e(title)}</h2><button autofocus class="round" data-a="close" aria-label="关闭">${ico('close',22)}</button></div><div class="inside">${html}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function recipe(id){
  const r=dish(id), buy=items(id), included=menu().includes(id);
  const ingredients=[...new Map([...buy,...r.ingredients].map(([n,a])=>[n,a]))];
  const video=r.source?`<a class="source" href="https://www.bilibili.com/video/${r.source[2]}/" rel="noopener noreferrer" target="_blank">${ico('play',20)}B 站原视频 · ${e(r.source[1])} <small>${e(r.source[0])}</small></a>`:'';
  const ref=id==='chicken'?['https://www.cfs.gov.hk/sc_chi/trade_zone/safe_kitchen/Cooking_and_reheating.html','食物安全中心 · 烹煮及翻热']:id==='saury'?['https://www.foodsafety.gov/blog/safe-selection-and-handling-fish-and-shellfish','FoodSafety.gov · 鱼类熟度']:null;
  show(r.title,`
    <div class="intro">${photo(id)}<div><div class="meta">${clock(r)}</div><p>${e(r.intro)}</p>${video}${own[id]?`<button class="link" data-a="new" data-id="${id}">${ico('pencil',16)}编辑菜谱</button>`:''}</div></div>
    ${r.note?`<div class="notelet">${e(r.note)}</div>`:''}
    <div class="row subheading"><h3>食材与用量</h3><button class="link" data-a="${included?'edit':'toggle'}" data-id="${id}">${included?'调整待购食材':'加入 '+md(date)+' 菜单'} ${ico('right',15)}</button></div>
    <div class="ingredients">${ingredients.map(([n,a])=>{let shop=buy.some(([k])=>k===n);return `<div><strong>${e(n)}</strong>${shop?`<small>${included&&isBought(id,n)?'已买':'要买'}</small>`:''}<span>${e(a)}</span></div>`}).join('')}</div>
    <div class="row subheading"><h3>${recipes[id]?'图解做法':'做法'}</h3>${recipes[id]?'<small>AI 绘制的步骤示意图</small>':''}</div>
    <ol class="steps">${r.steps.map(([title,desc,alt],i)=>`<li>${recipes[id]?photo(id,(i+1)%4,alt):''}<div><h4><b>${pad(i+1)}</b>${e(title)}</h4><p>${e(desc)}</p></div></li>`).join('')}</ol>
    ${r.tip?`<div class="notelet">${e(r.tip)}${ref?` <a href="${ref[0]}" target="_blank" rel="noopener noreferrer">${ref[1]}</a>`:''}</div>`:''}
    ${r.extra?`<details><summary>${r.extra[0]}</summary><p>${r.extra[1]}</p></details>`:''}
    <button class="green end" data-a="close">返回${view==='book'?'菜谱集':view==='shop'?'买菜清单':'菜单'}</button>
  `,true);
}
function plan(){
  show(md(date)+' · 安排菜品',`<form id="planForm">
    ${Object.entries(cookbook()).map(([id,r])=>`<label class="option"><input type="checkbox" name="dish" value="${id}" ${menu().includes(id)?'checked':''}>${photo(id,0,'')}<div><b>${e(r.title)}</b><small>${e(r.time)} · 采购 ${items(id).length} 样</small></div><i>${ico('check')}</i></label>`).join('')}
    <div class="row actions"><button class="link" type="button" data-a="new">${ico('plus')}新建菜谱</button><button class="green">保存菜单</button></div></form>`);
}
function toggle(id){
  const had=menu().includes(id);
  menus[date]=had?menu().filter(k=>k!==id):[...menu(),id];
  save();render();modal.close();
  toast((had?'已移出':'已加入')+md(date)+'菜单');
}
function newRecipe(id=''){
  const r=own[id];
  show(r?'编辑菜谱':'添加到 '+md(date)+' 的菜单',`<form id="newForm" data-id="${id}" class="vform">
  <label>菜名<input required maxlength="20" name="title" placeholder="如，番茄烩牛肉"></label>
  <label>烹饪时间（分钟）<input type="number" min="1" max="1440" name="time" value="30" required></label>
  <label>需要买的食材 <small>每行一样，名称和用量用空格隔开</small><textarea name="buy" rows="3" maxlength="800" placeholder="番茄 2 个&#10;洋葱 1 个"></textarea></label>
  <label>家里已有的食材<textarea name="home" rows="2" maxlength="800" placeholder="牛肉 300 克"></textarea></label>
  <label>做法 <small>每行一步，可暂时留空</small><textarea name="method" rows="4" maxlength="3000"></textarea></label>
  <p class="muted">自建菜谱仅保存在当前浏览器。</p><button class="green">${r?'保存菜谱':'保存并加入菜单'}</button></form>`);
  if(r){
    const fields=$('#newForm').elements;
    fields.title.value=r.title;
    fields.time.value=parseInt(r.time,10);
    for(const k of ['buy','home'])fields[k].value=r.ingredients.filter(x=>Boolean(x[2])===(k==='buy')).map(([n,q])=>n+' '+q).join('\n');
    fields.method.value=r.steps.filter(x=>x[1]!=='暂未填写').map(x=>x[1]).join('\n');
  }
}
function edit(id){
  let a=items(id),all=[...a,...dish(id).ingredients.filter(([n])=>!a.some(([name])=>name===n))];
  show(dish(id).title+' · 采购',`<form id="editForm" data-id="${id}">
    <p class="muted">勾选 ${md(date)} 需要买的食材，右侧可改采购量。</p>
    ${all.map(([n,q],i)=>`<label class="editline"><input type="checkbox" name="name" value="${e(n)}" ${i<a.length?'checked':''}><span>${e(n)}</span><input type="text" aria-label="${e(n)}的采购量" maxlength="25" value="${e(q)}"></label>`).join('')}
    <div class="additional" id="more"></div>
    <div class="row actions"><button class="link" type="button" data-a="more">${ico('plus')}添加食材</button><button class="green">保存清单</button></div></form>`);
}
function copyText(){
  return [full(date)+' · 买菜清单',...menu().filter(id=>items(id).length>0).map(id=>'\n【'+dish(id).title+'】\n'+items(id).map(([name,q])=>(isBought(id,name)?'☑ ':'☐ ')+name+' '+q).join('\n'))].join('\n');
}
async function copyList(){
  const text=copyText();
  try{await navigator.clipboard.writeText(text);toast('清单已复制，可以粘贴到微信')}
  catch{show('复制买菜清单',`<p>全选后复制到微信或备忘录</p><textarea id="copytext" rows="13" readonly>${e(text)}</textarea>`);$('#copytext').select()}
}
document.addEventListener('click',ev=>{
  const btn=ev.target.closest('button[data-a]');
  if(!btn)return;
  const {a,id}=btn.dataset;
  switch(a){
    case 'menu':case 'book':case 'shop':openView(a);break;
    case 'today':choose(today());break;
    case 'date':choose(id);break;
    case 'next':case 'prev':choose(shift(date,a==='next'?7:-7));break;
    case 'plan':plan();break;
    case 'edit':edit(id);break;
    case 'recipe':recipe(id);break;
    case 'close':modal.close();break;
    case 'toggle':toggle(id);break;
    case 'new':newRecipe(id);break;
    case 'copy':copyList();break;
    case 'more':
      $('#more').insertAdjacentHTML('beforeend','<div><input aria-label="新增食材" maxlength="24" placeholder="食材名称"><input aria-label="新增用量" maxlength="25" placeholder="用量"></div>');
      $('#more').lastElementChild.firstElementChild.focus();break;
  }
});
modal.addEventListener('click',ev=>{
  const b=modal.getBoundingClientRect();
  if(ev.target===modal&&(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom))modal.close();
});
document.addEventListener('change',ev=>{
  const input=ev.target;
  if(input.id==='pick'&&input.validity.valid)choose(input.value);
  const {shop:id,i}=input.dataset;
  if(!id)return;
  check(id,items(id)[i][0],input.checked);
  const pos=window.scrollY;
  const kbd=input.matches(':focus-visible');
  render();
  if(kbd)$(`[data-shop="${id}"][data-i="${i}"]`).focus({preventScroll:true});
  window.scrollTo(0,pos);
});
modal.addEventListener('submit',ev=>{
  ev.preventDefault();
  const form=ev.target,f=new FormData(form);
  if(form.id==='planForm'){
    menus[date]=f.getAll('dish');
  }else if(form.id==='editForm'){
    const id=form.dataset.id,rows=new Map();
    for(const l of form.querySelectorAll('.editline')){
      const [box,q]=l.querySelectorAll('input');
      if(box.checked)rows.set(box.value,q.value.trim()||'适量');
    }
    for(const l of form.querySelectorAll('#more div')){
      const [name,q]=l.querySelectorAll('input');
      if(name.value.trim())rows.set(name.value.trim(),q.value.trim()||'适量');
    }
    purchases[date]??={};
    purchases[date][id]=[...rows];
    if(done[date]?.[id])done[date][id]=done[date][id].filter(n=>rows.has(n));
  }else if(form.id==='newForm'){
    const title=f.get('title').trim();
    if(!title){form.elements.title.focus();return}
    const id=form.dataset.id||'r'+Date.now();
    const lines=k=>f.get(k).split(/\n/).map(x=>x.trim()).filter(Boolean);
    const ingredients=new Map();
    for(const k of ['home','buy'])for(const line of lines(k)){
      const [n,...amount]=line.split(/\s+/);ingredients.set(n,[n,amount.join(' ')||'适量',k==='buy']);
    }
    const steps=lines('method').map((x,i)=>['步骤 '+(i+1),x]);
    own[id]={title,kind:'家常菜',intro:title,time:f.get('time')+' 分钟',ingredients:[...ingredients.values()],steps:steps.length?steps:[['做法','暂未填写']]};
    if(!form.dataset.id)menus[date]=[...menu(),id];
  }
  save();modal.close();render();if(stored)toast(form.id==='newForm'&&form.dataset.id?'菜谱已更新':'已保存到 '+md(date));
});
render();

