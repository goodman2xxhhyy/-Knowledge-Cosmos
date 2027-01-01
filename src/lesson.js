const range=$('adjust'),lessons=[chapters[1][1],chapters[4][1]]
function placeSlider(){
 if(innerWidth<=880)$('graphbox').append($('controls'))
 else $('outputNote').before($('controls'))
}
addEventListener('resize',placeSlider);placeSlider()
function endTime(){return mode===0?5+delta():5}
function delta(){return range.value==100?0:Math.max(.001,Math.round(2000*(1-range.value/100)**2)/1000)}
function slices(){return 2**Number(range.value)}
function enterLab(m){
 if(quiet)watch()
 mode=m;travelling=false;flight=0;labTime=0;tip.hidden=true
 document.body.classList.add('lab');$('lab').hidden=false;$('lab').scrollTop=0;range.blur()
 range.max=m?8:100;range.value=m?2:0;range.setAttribute('aria-label',m?'时间分段数量':'缩短时间间隔')
 $('replay').textContent='▷　回放飞行'
 $('stage').textContent=m?'02　/　定积分　 ·　重建航迹':'01　/　导数　 ·　失联的探测器'
 $('question').innerHTML=m?'前 5 秒，<br>它飞了多远？':'第 5 秒末，<br>探测器有多快？'
 $('story').innerHTML=m?'探测器沿直线前进，速度 <strong>v(t) = 2t</strong>。把前 5 秒分成小段，每段用起点速度乘以时长，再把这些路程相加。':'探测器失去了速度信号。地面只收到直线飞行的位置记录 <strong>s(t) = t²</strong>，时间以秒计，位置以米计。试着让第二次测量越来越靠近第 5 秒。'
 $('ends').innerHTML=m?'<span>1 段</span><span>256 段</span>':'<span>间隔 2 秒</span><span>趋近 0</span>'
 $('skip').textContent=m?'重看导数':'直接探索积分　↗'
 let s=state(lessons[m]);s.level=Math.max(1,s.level);persist();refresh()
}
function exitLab(){mode=-1;travelling=false;$('lab').hidden=true;document.body.classList.remove('lab');reset()}
function goLab(m){
 exitLab();fly(lessons[m]);panel.hidden=true;document.body.classList.add('transit')
 setTimeout(()=>{if(!document.body.classList.contains('transit'))return;document.body.classList.remove('transit');enterLab(m)},800)
}
$('launch').onclick=()=>goLab(0)
$('return').onclick=exitLab
$('skip').onclick=()=>goLab(1-mode)
$('replay').onclick=()=>{flight=0;travelling=true;$('replay').textContent='↻　重新播放'}
range.oninput=()=>{travelling=false;$('replay').textContent='▷　回放飞行';refresh()}
function refresh(){
 let h=delta(),n=slices(),done=mode?n===256:h===0
 let val=mode?25*(1-1/n):10+h
 $('rule').textContent=mode?'Δt = 5 / '+n+' s　·　左端点求和':done?'v(5) = lim (10 + Δt) = 10　 (Δt → 0)':'Δs / Δt = [(5 + Δt)² − 25] / Δt'
 $('readout').innerHTML=val.toFixed(3)+' <em>'+(mode?'m':'m/s')+'</em>'
 $('measure').innerHTML=mode?'估算路程　·　<strong>'+n+' 段</strong>':done?'瞬时速度　·　<strong>切线斜率</strong>':'平均速度　·　<strong>Δt = '+h.toFixed(3)+' s</strong>'
 $('mobileRead').textContent=(mode?n+' 段':done?'瞬时速度':'Δt = '+h.toFixed(3)+' s')+'　·　'+val.toFixed(3)+(mode?' m':' m/s')
 $('outputNote').innerHTML=mode?(done?'仍少算 0.098 米。让段数趋于无穷，矩形总面积就趋于三角形的面积。<br><strong>∫₀⁵ 2t dt = ½ × 5 × 10 = 25 米</strong>':'每段都用较慢的起点速度，金色缺口就是漏算的路程。向右拖动，看看缺口怎样变化。'):done?'两次测量重合时不能直接除以零。先约去 Δt，得到 10 + Δt，再取极限。<strong>这就是位置在第 5 秒末的导数。</strong>':'金色割线的斜率是平均速度。向右拖动，让两点靠近，观察它和青色切线之间的夹角。'
 $('next').textContent=done?(mode?'返回已点亮的星球　✧':'从速度推回路程　→'):(mode?'继续细分　＋':'缩短间隔　→')
 $('next').onclick=()=>{
 if(!done){range.value=mode?Math.min(8,+range.value+2):Math.min(100,+range.value+25);range.oninput();return}
 if(mode){exitLab();fly(lessons[1])}else goLab(1)
 }
 if(done){let s=state(lessons[mode]);s.level=Math.max(2,s.level);s.lab=true;persist()}
 drawPlot()
}
function drawPlot(){
 let m=mode,h=delta(),n=slices(),t=travelling?flight:endTime()
 let X=a=>42+456*a/(m?5:8),Y=b=>224-195*b/(m?10:64)
 let mint='#8efae2',gold='#ffcb84',pale='#a4b9d2',grid='#95b7df30'
 let line=(x,y,a,b,c,w=1,d='')=>'<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(a)+'" y2="'+Y(b)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'
 let txt=(x,y,s,c=pale,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="13" fill="'+c+'" text-anchor="'+anchor+'">'+s+'</text>'
 let dot=(x,y,c)=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="'+c+'" stroke="#0a1c29" stroke-width="1.5"/>'
 let svg='<defs><clipPath id="clip"><rect x="42" y="15" width="464" height="209"/></clipPath></defs>'
 for(let i=0;i<=(m?5:8);i++)svg+=line(i,0,i,m?10:64,grid)+txt(X(i),245,i)
 for(let y=0;y<=(m?10:64);y+=m?2:16)svg+=line(0,y,m?5:8,y,grid)+txt(30,Y(y)+4,y,pale,'end')
 svg+=txt(16,14,m?'m/s':'m')+txt(514,245,'s')
 svg+='<g clip-path="url(#clip)">'
 if(m){
 svg+='<path d="M42 224 L498 29 V224Z" fill="#fbb3586b"/>'
 for(let j=0;j<n;j++){
 let a=j*5/n
 svg+='<rect x="'+X(a)+'" y="'+Y(2*a)+'" width="'+456/n+'" height="'+(224-Y(2*a))+'" fill="#268c89" stroke="#8ffae9" stroke-width="'+(n>32?.25:1)+'"/>'
 }
 svg+=line(0,0,5,10,gold,2)
 }else{
 svg+='<path d="M42 224 Q270 224 498 29" fill="none" stroke="#a4c6ff" stroke-width="3"/>'
 svg+=line(0,-25,8,55,mint,2.3)
 if(h)svg+=line(0,-25-5*h,8,55+3*h,gold,2.3)+line(5,25,5+h,25,gold,1,'4 4')+line(5+h,25,5+h,(5+h)**2,gold,1,'4 4')
 svg+=line(5,0,5,25,mint,1,'4 4')+dot(5,25,mint)
 if(h)svg+=dot(5+h,(5+h)**2,gold)
 }
 svg+='</g>'
 if(travelling)svg+=line(t,0,t,m?2*t:t*t,'#fff',1,'3 4')+dot(t,m?2*t:t*t,'white')
 $('plot').innerHTML=svg
 $('plot').setAttribute('aria-label',m?'速度随时间线性增加，矩形表示每段估算路程':'位置随时间呈抛物线增长，第五秒末切线斜率为十')
 $('legend').innerHTML=m?'速度与时间　<span>真实速度</span> <strong>估算路程</strong>':'位置与时间　<span>'+(h?'割线 · 平均速度':'')+'</span> <strong>切线 · 瞬时速度</strong>'
 $('probeCaption').textContent='T + '+t.toFixed(3)+' s　 /　 '+(t*t).toFixed(3)+' m'
}
