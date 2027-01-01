function openPane(html,full=false){
 tip.hidden=true;panel.hidden=false;panel.className=full?'full':''
 panel.innerHTML='<button id=close title=关闭>✕</button>'+html
 $('close').onclick=back;panel.scrollTop=0
}
function back(){if(focus&&focus.d.parent){fly(chapters[chapter][focus.d.parent]);return}if(focus)reset();else{panel.hidden=true;selection=null}}
function jump(d,cls='tag'){return '<button class="'+cls+'" data-id="'+all.indexOf(d)+'">'+d.name+(cls==='row'?'<span class=muted>'+chapters[d.k][0].name+'　↗</span>':'')+'</button>'}
panel.onclick=e=>{let b=e.target.closest('[data-id]');if(b)fly(all[b.dataset.id])}
const levels=['未探索','已访问','学习中','已理解','已掌握']
function show(d){
 selection=objects[d.i];let s=state(d);if(!s.level){s.level=1;persist()}
 openPane('<small>CH. '+String(d.k+1).padStart(2,'0')+'　/　'+(!d.i?'恒星':d.parent?'卫星':'行星')+'</small><h2>'+d.name+'</h2><button class="chip on" id=fly>'+(selection===focus?'返回星系':'飞近星体　↗')+'</button><p>'+d.desc+'</p>'+(d.formula?'<div class=formula>'+d.formula+'</div>':'')+(d.proof?'<h4>推导思路</h4><p>'+d.proof+'</p><h4>试一试</h4><p>'+d.q+'</p><details><summary>查看解答</summary><p>'+d.ans+'</p></details>':'')+'<h4>关联知识</h4>'+links(d).map(t=>jump(t)).join('')+'<h4>掌握程度</h4>'+levels.slice(1).map((n,i)=>'<button class="tag level '+(s.level===i+1?'on':'')+'">'+n+'</button>').join('')+'<h4>我的笔记</h4><textarea placeholder="写下思路或易错点…"></textarea><p class=muted>自动保存在当前浏览器中</p>')
 if(lessons.includes(d)){let btn=document.createElement('button');btn.className='primary';btn.style.marginLeft='8px';btn.textContent=s.lab?'✧ 重温实验':'进入飞行实验';btn.onclick=()=>goLab(lessons.indexOf(d));$('fly').after(btn)}
 $('fly').onclick=focus===selection?reset:()=>fly(d)
 panel.querySelectorAll('.level').forEach((el,i)=>el.onclick=()=>{s.level=i+1;persist();panel.querySelector('.level.on')?.classList.remove('on');el.classList.add('on')})
 let note=panel.querySelector('textarea');note.value=s.note;note.oninput=()=>{s.note=note.value;persist()}
}
$('chapter').onclick=$('list').onclick=()=>{
 openPane('<small>ATLAS　/　12 CHAPTERS</small><h2>高等数学</h2><p class=muted>第二章含推导与练习，其余章节为概念速览。</p>'+chapters.map((a,i)=>'<button class="row '+(chapter===i?'on':'')+'">'+String(i+1).padStart(2,'0')+'　'+a[0].name+'<span class=muted>'+a.filter(d=>state(d).level).length+' / '+a.length+'</span></button>').join(''),true)
 panel.querySelectorAll('.row').forEach((b,k)=>b.onclick=()=>loadChapter(k))
}
$('search').onclick=()=>{
 openPane('<h2>搜索星体</h2><input placeholder="输入名称或公式"><div id=results></div>',true)
 let q=panel.querySelector('input');q.oninput=()=>{$('results').innerHTML=all.filter(d=>(d.name+(d.formula||'')).includes(q.value.trim())).map(d=>jump(d,'row')).join('')||'<p>没有找到匹配的知识点</p>'};q.onkeydown=e=>{if(e.key==='Enter')$('results').firstElementChild?.click()};q.oninput();q.focus()
}
$('progress').onclick=()=>openPane('<small>MY COSMOS</small><h2>探索记录</h2>'+levels.slice(1).reverse().map((l,i)=>{let a=all.filter(d=>state(d).level===4-i);return '<h4>'+l+'　'+a.length+'</h4>'+a.map(d=>jump(d)).join('')}).join('')+'<p>点击星球即可记录探索进度。选择「已理解」或「已掌握」后，行星暗面会亮起青色微光。</p>',true)
$('help').onclick=()=>openPane('<h2>探索指南</h2><p>点击顶部任务体验导数与积分。眼睛图标进入自动巡航，Esc 退出。完成实验后星球点亮，✧ 标记会保留。拖动旋转，右键拖动平移。滚轮或双指捏合缩放。点击星球或名称查看知识卡，双击飞近并跟随。</p><p>按空格暂停，按 / 搜索，Esc 返回。右侧准星恢复全景。</p><p>星体越大，知识点越核心。放大可看到卫星名称。选中星球后开启「关联」，查看本章联系。知识卡还可跳往其他章节。</p><p>从「星图」切换章节。学习记录仅保存在此浏览器，请保持文件位置不变。</p>',true)
$('fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('home').onclick=reset;$('plus').onclick=()=>change(1.4);$('minus').onclick=()=>change(1/1.4)
function speed(i){rate=Math.min(6,Math.max(0,i));$('speed').textContent=speeds[rate]+'×'}
$('slow').onclick=()=>speed(rate-1);$('fast').onclick=()=>speed(rate+1);$('speed').onclick=()=>speed((rate+1)%7)
function play(){ $('pause').title=playing?'暂停':'继续';$('pause').innerHTML=icon(playing?'M8 5v14M16 5v14':'M6 4l13 8-13 8z')}
$('pause').onclick=()=>{playing=!playing;play()}
$('orbit').onclick=()=>orbit=$('orbit').classList.toggle('on')
$('names').onclick=()=>names=$('names').classList.toggle('on')
$('net').onclick=()=>net=$('net').classList.toggle('on')
onkeydown=e=>{if(document.body.classList.contains('transit')){if(e.key==='Escape'){document.body.classList.remove('transit');reset()}return}
 if(mode>=0){if(e.key==='Escape')exitLab();return}
 if(quiet){if(e.key==='Escape')watch();return}
 if(e.key==='Escape')return back();if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();$('pause').click()}if(e.key==='/'){e.preventDefault();$('search').click()}}
let points=new Map(),drag=false,prev=0,initial,lastClick=0,old
function pick(x,y){if(quiet)return null;return [...objects].sort((a,b)=>a.z-b.z).filter(o=>o.mesh.visible).find(o=>Math.hypot(x-o.x,y-o.y)<Math.max(10,o.rad+3)||!o.label.hidden&&Math.abs(o.x-x)<o.label.offsetWidth/2+4&&Math.abs(y-o.y-o.rad-18)<12)}
cv.oncontextmenu=e=>e.preventDefault()
cv.onwheel=e=>{e.preventDefault();change(Math.exp(-e.deltaY*.00125))}
function gap(){let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);points.set(e.pointerId,e);initial=e;drag=points.size>1;if(drag)prev=gap();tip.hidden=true}
cv.onpointermove=e=>{
 let a=points.get(e.pointerId)
 if(!a){
 hover=pick(e.x,e.y);cv.style.cursor=hover?'pointer':'grab';tip.hidden=!hover||!panel.hidden
 if(!tip.hidden){tip.innerHTML='<strong>'+hover.d.name+'</strong>　'+levels[state(hover.d).level]+'<br>'+hover.d.desc;tip.style.left=Math.min(W-274,e.x+17)+'px';tip.style.top=Math.max(8,Math.min(H-tip.offsetHeight-10,e.y+20))+'px'}
 return}
 points.set(e.pointerId,e);if(points.size>1){let l=gap();change(l/prev);prev=l;return}
 let dx=e.x-a.x,dy=e.y-a.y
 if(Math.hypot(e.x-initial.x,e.y-initial.y)>4)drag=true
 if(!drag)return
 hover=null
 if(e.buttons===2||e.shiftKey){pan.addScaledVector(new V().setFromMatrixColumn(cam.matrixWorld,0),-dx/unit/zoom).addScaledVector(cam.up,dy/unit/zoom)}
 else{yaw-=dx*.006;pitch=Math.min(1.55,Math.max(-1.55,pitch+dy*.006))}
}
cv.onpointerleave=()=>{tip.hidden=true;hover=null}
cv.onpointercancel=e=>points.delete(e.pointerId)
cv.onpointerup=e=>{
 points.delete(e.pointerId);if(quiet||drag||e.button!==0)return
 let o=pick(e.x,e.y),now=performance.now()
 if(o){if(o===old&&now-lastClick<450)fly(o.d);else show(o.d)}
 else reset()
 old=o;lastClick=now
}
play();loadChapter(1);update();requestAnimationFrame(frame)
