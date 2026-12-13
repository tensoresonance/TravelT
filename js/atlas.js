(()=>{
'use strict';
const root=document.querySelector('#atlas'), $=s=>root.querySelector(s);
const {geoEqualEarth,geoPath,geoGraticule10,select,zoom,zoomIdentity,points,land}=AtlasGeo;
const region=new Intl.DisplayNames('zh-Hant-HK',{type:'region'});
const codes=new Map(points.map(([c,id,x,y])=>[c,{id,xy:[x,y],label:region.of(c)}]));
const colors=['#97c9ff','#8ce2bc','#ff95b6','#ffdc63','#d2b4ff'];
const states=['走過的足跡','已計劃的將來','待探索'];
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let journal={title:'從香港出發 · 我們的世界足跡',people:['旅人一','旅人二','一起'],records:[]};
let person=-1,status=0,editing=-1,selected=null;
function validate(j){
  const str=x=>typeof x==='string'&&x.length<3000;
  if(!j||!str(j.title)||!Array.isArray(j.people)||j.people.length!==3||!j.people.every(str)||
    !Array.isArray(j.records)||!j.records.every(r=>r&&[0,1,2].includes(r.who)&&states[r.state]&&Number.isInteger(r.state)&&
     codes.has(r.code)&&str(r.name)&&str(r.note)&&(!r.point||(Array.isArray(r.point)&&r.point.length===2&&r.point.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<=(i?90:180))))))throw Error();
  return j;
}
try{journal=validate(window.journalStore.read())}catch{}
root.innerHTML=`
<section class="win"><div class="win-bar yellow"><span class="en-deco">WORLD MAP</span><button id="fold" aria-expanded="true">收起地圖 ▲</button></div>
<div id="book">
<div class="aline"><h2></h2><div><button id="load" class="btn sm primary">匯入足跡</button> <button id="out" class="btn sm">匯出足跡</button> <input id="file" type="file" accept=".json" hidden></div></div>
<div class="aline" id="filters"><div id="people"></div><div id="times"></div></div>
<div id="spread">
<div id="sea"><svg id="globe" viewBox="0 0 800 406" aria-label="可縮放的世界地圖，香港為起點"></svg>
<div id="lens"><button aria-label="放大">＋</button><button aria-label="縮小">−</button><button>全圖</button><button>香港</button><button id="hoverMode" aria-pressed="true" title="停留放大，移開還原；滾輪可自由縮放">懸停放大：開</button></div></div>
<aside><div class="aline"><strong id="count"></strong><button class="btn sm primary" id="add">＋ 留一筆</button></div><div id="entries"></div></aside>
</div>
<div class="aline fine"><span id="saved" role="status"></span><span>國家／地區以代表點標示 · <a target="_blank" rel="noopener" href="https://github.com/topojson/world-atlas">Natural Earth</a> / <a target="_blank" rel="noopener" href="https://www.geonames.org/">GeoNames</a></span></div>
</div></section>
<dialog><form id="record"><h3>記下一站</h3>
<label>旅人<select id="who"></select></label><label>篇章<select id="state"></select></label>
<label>國家或地區<select id="area"></select></label>
<label>足跡名稱<input type="text" id="place" maxlength="120" required></label>
<label>城市、日期或一句回憶<textarea id="memo" maxlength="2000"></textarea></label>
<details><summary>精確標記（選填，預設為地區代表點）</summary>
<label>經度<input type="number" id="lon" step="any" min="-180" max="180"></label><label>緯度<input type="number" id="lat" step="any" min="-90" max="90"></label></details>
<div class="aline"><button type="button" class="btn sm danger" id="remove">刪除</button><button type="button" class="btn sm" id="cancel">取消</button><button class="btn sm primary">儲存足跡</button></div></form>
<div id="replace" hidden><h3>以匯入檔取代目前地圖？</h3><p>如需保留舊足跡，請先取消並匯出。旅行設定不會改變。</p><button class="btn sm" id="no">取消</button> <button class="btn sm primary" id="yes">取代</button></div>
</dialog>`;
const proj=geoEqualEarth().rotate([-20,0]).fitExtent([[9,10],[791,396]],{type:'Sphere'}), path=geoPath(proj);
const svg=select($('#globe')), world=svg.append('g');
world.append('path').attr('d',path({type:'Sphere'})).attr('fill','#a6dfff').attr('stroke','#4c9ecb');
world.append('path').attr('d',path(geoGraticule10())).attr('fill','none').attr('stroke','#d7f4ff').attr('stroke-width',.55);
const countries=world.selectAll('.land').data(land).join('path').attr('d',path).attr('stroke','#526578').attr('stroke-width',.55).attr('vector-effect','non-scaling-stroke');
const markers=svg.append('g'),home=[114.17469,22.27832];
let transform=zoomIdentity;
const behavior=zoom().scaleExtent([1,32]).translateExtent([[0,0],[800,406]]).on('zoom',e=>{
  transform=e.transform;world.attr('transform',transform);position();
});
svg.call(behavior);
// Preview only while hovering. Any intentional navigation owns the view.
let timer,frame,prior=null,enabled=true,armed=false;
const mode=$('#hoverMode'), globe=svg.node();
mode.hidden=!matchMedia('(any-hover: hover)').matches;
function stopPreview(restore=false){
 clearTimeout(timer);cancelAnimationFrame(frame);armed=false;
 const origin=prior;prior=null;
 if(restore&&origin)animateTo(origin);
}
function animateTo(target){
 const start=transform,at=performance.now();
 function tick(now){
  const u=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-at)/210));
  const mix=(a,b)=>a+(b-a)*(1-(1-u)**3);
  svg.call(behavior.transform,u===1?target:zoomIdentity.translate(mix(start.x,target.x),mix(start.y,target.y)).scale(mix(start.k,target.k)));
  if(u<1)frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
}
function schedule(e){
 if(!armed||e.pointerType!=='mouse'||e.buttons)return;
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(!armed||!globe.matches(':hover')||transform.k>=32)return;
  armed=false;prior=transform;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(globe.getScreenCTM().inverse());
  const factor=Math.min(1.8,32/prior.k);
  animateTo(zoomIdentity.translate(p.x+(prior.x-p.x)*factor,p.y+(prior.y-p.y)*factor).scale(prior.k*factor));
 },380);
}
globe.addEventListener('pointerenter',e=>{if(enabled&&e.pointerType==='mouse'&&!e.buttons){armed=true;schedule(e)}});
globe.addEventListener('pointermove',schedule);
globe.addEventListener('pointerleave',()=>{if(armed||prior)stopPreview(true)});
for(const event of ['pointerdown','wheel'])globe.addEventListener(event,()=>stopPreview(),{capture:true,passive:true});
root.addEventListener('click',e=>{if(e.target.closest('#lens button:not(#hoverMode),.locate'))stopPreview()},true);
mode.onclick=e=>{
 e.stopPropagation();enabled=!enabled;mode.setAttribute('aria-pressed',String(enabled));
 mode.textContent='懸停放大：'+(enabled?'開':'關');
};
function position(){markers.selectAll('g').attr('transform',d=>'translate('+transform.apply(proj(d.xy))+')')}
function focus(xy,k=5){const [x,y]=proj(xy);svg.call(behavior.transform,zoomIdentity.translate(400,203).scale(k).translate(-x,-y))}
$('#lens').onclick=e=>{const i=[...e.currentTarget.children].indexOf(e.target);
 if(i===2)svg.call(behavior.transform,zoomIdentity);else if(i===3)focus(home,9);else if(i>=0)svg.call(behavior.scaleBy,i?0.55:1.8)};
const color=r=>colors[r.state?r.state+2:r.who];
const xy=r=>r.point||codes.get(r.code).xy;
function chips(id,items,active,change){
 $(id).innerHTML=items.map(([v,t,c])=>`<button aria-pressed="${active===v}" style="--tint:${c}" value="${v}">${safe(t)}</button>`).join('');
 $(id).onclick=e=>{if(e.target.tagName==='BUTTON'){change(+e.target.value);selected=null;draw()}};
}
function draw(){
 $('h2').textContent=journal.title;
 const all=journal.records, rows=all.filter(r=>r.state===status&&(person===-1||r.who===person)).sort((a,b)=>b.who-a.who);
 chips('#people',[[-1,'全部','#fff'],...[2,0,1].map(i=>[i,journal.people[i]+' '+all.filter(r=>r.who===i&&r.state===status).length,colors[i]])],person,v=>person=v);
 chips('#times',states.map((s,i)=>[i,s,['#fff','#ffdf70','#d7c2ff'][i]]),status,v=>status=v);
 $('#count').textContent=rows.length+' 筆紀錄';
 $('#entries').innerHTML=rows.map(r=>`<div class="entry" style="--tint:${color(r)}"><button class="locate" value="${all.indexOf(r)}"><small>${safe(journal.people[r.who])}</small><b>${safe(r.name)}</b><span>${safe(r.note)}</span></button><button class="modify" value="${all.indexOf(r)}">編輯</button></div>`).join('')||'<p>從香港出發，下一站在哪裏？<br>按「＋ 留一筆」記下目的地，或用「匯入足跡」讀取地圖存檔。</p>';
 const fills=new Map(), pins=new Map();
 for(const r of rows.slice().reverse()){
   const id=codes.get(r.code).id;
   fills.set(id,fills.has(id)&&fills.get(id)!==color(r)&&r.who!==2?'#b4dedf':color(r));
   pins.set(xy(r).join(),{xy:xy(r),r});
 }
 countries.attr('fill',d=>fills.get(d.id)||'#fff9e2');
 markers.selectAll('*').remove();
 const group=markers.selectAll('g').data([...Array.from(pins.values()).filter(d=>!rows.some(r=>r.who===2&&r.code===d.r.code&&d.r.who!==2)),{xy:home}]).join('g').style('cursor','pointer').on('click',(e,d)=>d.r?locate(d.r):focus(home,9));
 group.append('path').attr('d',d=>!d.r?'M0 -18L4 -10L13 -9L6 -3L8 6L0 1L-8 6L-6 -3L-13 -9L-4 -10Z':d.r.who===2?'M0 0L-10 -10V-16H-7V-19H-3L0 -16L3 -19H7V-16H10V-10Z':'M0 0L-5 -7V-13L-2 -16H2L5 -13V-7Z').attr('fill',d=>d.r?color(d.r):'#ffdc50').attr('stroke','#132235').attr('stroke-width',2);
 group.append('title').text(d=>d.r?d.r.name:'香港');
 group.filter(d=>!d.r).append('text').attr('y',23).attr('text-anchor','middle').attr('font-size',16).attr('style','paint-order:stroke;stroke:white;stroke-width:4px').text('香港');
 position();
 if(selected&&rows.includes(selected))highlight(selected);
}
function highlight(r){
 const el=$('.locate[value="'+journal.records.indexOf(r)+'"]');
 root.querySelectorAll('.entry').forEach(n=>n.classList.toggle('chosen',n===el.parentElement));
 $('#entries').scrollTop=el.parentElement.offsetTop;
}
function locate(r){selected=r;focus(xy(r),r.point?10:4);highlight(r)}
$('#entries').onclick=e=>{const btn=e.target.closest('button');if(btn)btn.className==='modify'?edit(+btn.value):locate(journal.records[+btn.value])};
function save(){
 let ok=false;try{ok=window.journalStore.write(journal)}catch{}
 $('#saved').textContent=ok?'已儲存在此瀏覽器 · 與旅行存檔分開':'僅暫存，請匯出足跡備份';
 draw();
}
const dialog=$('dialog');
$('#area').innerHTML=Array.from(codes).sort((a,b)=>a[1].label.localeCompare(b[1].label,'zh-Hant')).map(([c,a])=>`<option value="${c}">${a.label} · ${c}</option>`).join('');
function edit(i){
 editing=i;
 const r=journal.records[i]||{who:person<0?2:person,state:status,code:'HK',name:'',note:''};
 $('#record').hidden=false;$('#replace').hidden=true;
 for(const [id,options] of [['who',journal.people],['state',states]]){
  $('#'+id).innerHTML=options.map((s,j)=>`<option value="${j}">${safe(s)}</option>`).join('');$('#'+id).value=r[id];
 }
 $('#area').value=r.code;$('#place').value=r.name;$('#memo').value=r.note;
 $('#lon').value=r.point?.[0]??'';$('#lat').value=r.point?.[1]??'';
 $('#remove').hidden=i<0;$('#remove').textContent='刪除';dialog.showModal();
}
$('#area').onchange=()=>{$('#lon').value=$('#lat').value='';$('#place').value=codes.get($('#area').value).label};
$('#add').onclick=()=>edit(-1);
$('#cancel').onclick=$('#no').onclick=()=>dialog.close();
$('#remove').onclick=e=>{
 if(e.target.textContent==='刪除'){e.target.textContent='確定刪除？';return}
 journal.records.splice(editing,1);selected=null;dialog.close();save();
};
$('#record').onsubmit=e=>{
 e.preventDefault();
 const lon=$('#lon'),lat=$('#lat');
 if(!lon.value!==!lat.value){const field=lon.value?lat:lon;field.setCustomValidity('請同時填寫經緯度');field.reportValidity();field.setCustomValidity('');return}
 const r={who:+$('#who').value,state:+$('#state').value,code:$('#area').value,name:$('#place').value,note:$('#memo').value,point:lon.value?[+lon.value,+lat.value]:null};
 if(editing<0)journal.records.push(r);else journal.records[editing]=r;
 status=r.state;if(person!==-1)person=r.who;selected=r;dialog.close();save();locate(r);
};
$('#load').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
  const next=validate(JSON.parse(await f.text()));
  const replace=()=>{journal=next;person=-1;status=0;selected=null;dialog.close();svg.call(behavior.transform,zoomIdentity);save()};
  if(!journal.records.length)return replace();
  $('#record').hidden=true;$('#replace').hidden=false;$('#yes').onclick=replace;dialog.showModal();
 }catch{$('#saved').textContent='無法匯入，請選擇足跡 JSON，不是旅行設定存檔。'}
};
$('#out').onclick=()=>{
 const a=document.createElement('a');a.download='TravelT-足跡.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(journal,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
$('#fold').onclick=e=>{const b=$('#book');b.hidden=!b.hidden;e.target.textContent=b.hidden?'展開地圖 ▼':'收起地圖 ▲';e.target.setAttribute('aria-expanded',String(!b.hidden))};
$('#saved').textContent='星星是香港 · 愛心是同行 · 點選紀錄定位';
draw();
})();
