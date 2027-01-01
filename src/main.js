const $=id=>document.getElementById(id),T=THREE,V=T.Vector3,pi=Math.PI,TAU=pi*2,cv=$('space'),panel=$('panel'),tip=$('tip'),labels=$('labels')
function icon(path){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+path.split(';').map(p=>'<path d="'+p+'"/>').join('')+'</svg>'}
for(let [id,path] of Object.entries({search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 1-1 2M12 17v.1',fs:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',home:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12h.1',plus:'M4 12h16M12 4v16',minus:'M4 12h16',slow:'M12 6l-8 6 8 6zm9 0-8 6 8 6z',fast:'M3 6l8 6-8 6zm9 0 8 6-8 6z',orbit:'M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M3 18A11 5-32 1 0 21 6 11 5-32 1 0 3 18',names:'M3 4h10l9 9-9 9-10-10zM8 9h.3',net:'M7 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M16 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 7l10-2M6 9l6 8M19 8l-5 8',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5'}))$(id).insertAdjacentHTML('afterbegin',icon(path))
$('sky').style.backgroundImage='url('+maps[10]+')'
let W,H,unit,chapter=1,objects=[],selection=null,focus=null,hover=null,clock=0,playing=true,speeds=[.1,.5,1,5,10,50,100],rate=2,orbit=true,names=true,net=false,zoom=1,goal=1,yaw=0,pitch=.52,target=new V(),pan=new V(),save={}
try{save=JSON.parse(localStorage.cosmosNotes||'{}')}catch{}
const state=d=>save[d.name]??={level:0,note:''}
function persist(){try{localStorage.cosmosNotes=JSON.stringify(save)}catch{alert('无法保存，请检查浏览器本地存储设置。')}update()}
function update(){$('progress').innerHTML='✧ <span class=wide>已探索</span> '+all.filter(d=>state(d).level).length+' / '+all.length}
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,500),sys=new T.Group()
scene.add(sys,new T.AmbientLight(0xb6caff,.48),new T.PointLight(0xfff3dc,3.4,0,0))
const fill=new T.DirectionalLight(0xe4f2ff,1.35);scene.add(fill)
function resize(){
 if(W&&((W<650)!=(innerWidth<650))) pitch=innerWidth<650?1.2:.52;W=innerWidth;H=innerHeight;unit=Math.min(W/46,H/29);if(W<650)unit=W/48
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(W,H)
 let c=$('stars'),g=c.getContext('2d');c.width=W;c.height=H
 for(let i=0;i<W*H/330;i++){
 let x=Math.random()*W,y=Math.random()*H,r=Math.random()**5*1.15+.24
 g.fillStyle=['#c9dcff','#ffffff','#ffdbad','#8bbaff'][i%4];g.globalAlpha=.15+Math.random()*.76
 g.beginPath();g.arc(x,y,r*.8,0,TAU);g.fill()
 if(r>1.26){g.globalAlpha=.21;g.fillRect(x-3,y,6,.7);g.fillRect(x,y-3,.7,6)}
 }
}
onresize=resize;resize()
const textures=maps.slice(0,10).map(s=>{let t=new T.TextureLoader().load(s);t.colorSpace=T.SRGBColorSpace;return t})
const sphere=new T.SphereGeometry(1,80,48)
let glow=document.createElement('canvas');glow.width=glow.height=512
let g=glow.getContext('2d'),gradient=g.createRadialGradient(256,256,0,256,256,256)
;[[0,'#fffef7'],[.17,'#fff29f'],[.2,'#ffb239ee'],[.24,'#ff8714a1'],[.32,'#ff660043'],[.5,'#ff55001b'],[1,'#ff4c0000']].forEach(([k,c])=>gradient.addColorStop(k,c));g.fillStyle=gradient;g.fillRect(0,0,512,512)
const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false}))
const colors=['#ffd98d','#ffc286','#65cfff','#ffcf95','#67e3de','#c1a2ff','#ff8b64','#719aff','#f2d7ab','#d3dbe4']
const radii=[2.08,.64,.93,1.29,.87,.74,.81,.98,1.03,.63],dist=[0,4.9,7.3,10.4,12.5,14.6,16.5,18.7,20.5,21.7],start=[0,3.63,.84,2.72,5.35,4.29,3.55,.32,5.94,2.19]
function loadChapter(k){
 chapter=k;sys.remove(halo);sys.traverse(o=>{if(o.geometry&&o.geometry!==sphere)o.geometry.dispose();o.material?.dispose()});sys.clear();labels.replaceChildren();clock=0
 objects=chapters[k].map(d=>{
 let i=d.i,r=radii[i]||.24,b=dist[i]??(i===13?1.42:2.36),tex=Math.min(i,9)
 let mat=i?new T.MeshStandardMaterial({map:textures[tex],roughness:.89}):new T.MeshBasicMaterial({map:textures[0],color:new T.Color(1.4,1.26,1.25)})
 let mesh=new T.Mesh(sphere,mat);mesh.scale.setScalar(r);mesh.rotation.z=.18;sys.add(mesh);if(!i)corona(mesh);else atmosphere(mesh,tex)
 if(!i){halo.scale.setScalar(r*10);sys.add(halo)}
 if(i===3||i===8){
 let ring=new T.Group();ring.rotation.x=1.54;ring.rotation.y=i===3?-.25:.33;mesh.add(ring)
 for(let j=0;j<44;j++){
 if(j===29||j===30)continue
 let l=1.28+j*.018
 ring.add(new T.Mesh(new T.RingGeometry(l,l+.018,128),new T.MeshBasicMaterial({color:j<29?0xf2d2a0:0xc9b89c,transparent:true,opacity:.2+Math.random()*.55,side:T.DoubleSide,depthWrite:false})))
 }mesh.userData.ring=ring
 }
 let path=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:256},(_,j)=>new V(b*Math.cos(TAU*j/256),0,b*Math.sin(TAU*j/256)))),new T.LineBasicMaterial({transparent:true,color:0xaecdf8,opacity:.27}));if(i)sys.add(path)
 let label=document.createElement('div');label.textContent=d.name;label.style.setProperty('--dot',colors[tex]);labels.append(label)
 return {mesh,label,d,r,b,path,phase:start[i]??(i===13?2:(i-10)*TAU/3+.15)}
 })
 $('chapter').textContent='高等数学　/　CH. '+String(k+1).padStart(2,'0')+'　⌄'
 document.querySelector('h1').textContent=chapters[k][0].name
 $('count').textContent='1 颗恒星　·　'+objects.filter(o=>o.d.i&&!o.d.parent).length+' 颗行星　·　'+objects.filter(o=>o.d.parent).length+' 颗卫星'
 reset()
}
function reset(){focus=selection=hover=null;tip.hidden=panel.hidden=true;goal=chapter===1?1:1.48;pan.set(0,0,0);yaw=0;pitch=W<650?1.2:.52}
function fly(d){if(chapter!==d.k)loadChapter(d.k);focus=objects[d.i];if(d.parent||d.i===3||d.i===1)pitch=.87;pan.set(0,0,0);goal=Math.min(W*.13,H*(W<=620?.105:.17))/(unit*focus.r);show(d)}
function change(z){goal=Math.max(.36,Math.min(100,goal*z))}
let last=performance.now()
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(mode>=0){renderLab(dt);return}
 if(playing)clock+=dt*speeds[rate]
 let ease=1-Math.exp(-dt*5)
 zoom*=Math.pow(goal/zoom,ease)
 if(quiet&&playing&&!points.size)yaw+=dt*.026
 if($('stars').parentNode!==$('sky'))$('sky').append($('stars'));$('stars').style.transform='translate('+Math.sin(yaw)*11+'px,'+Math.sin(pitch)*9+'px) scale(1.05)'
 let scale=unit*zoom
 for(let o of objects){
 let {mesh,d:{i,parent},b,path,phase}=o
 let a=phase+clock*(parent?.049:i?.012*(5/b)**.9:0)
 mesh.position.set(b*Math.cos(a),0,b*Math.sin(a))
 if(parent){path.position.copy(objects[parent].mesh.position);mesh.position.add(path.position)}
 if(!mesh.userData.ring)mesh.rotation.y=clock*.036+i
 else {mesh.material.map.wrapS=T.RepeatWrapping;mesh.material.map.offset.x=clock*.004%1}
 if(i)mesh.userData.mist.material.uniforms.phase.value=clock*.002;else mesh.userData.plasma.material.uniforms.phase.value=clock;path.visible=orbit&&!quiet;path.material.opacity=selection===o?.74:parent?.24:.28
 if(i)mesh.material.emissive.setHex(state(o.d).level>=3||state(o.d).lab?0x16383a:0)
 }
 let dir=new V(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)),right=new V(Math.cos(yaw),0,-Math.sin(yaw)),up=dir.clone().cross(right)
 if(focus&&zoom>2){for(let o of objects){let v=o.mesh.position.clone().sub(focus.mesh.position);o.mesh.visible=o===focus||v.dot(dir)<0||v.cross(dir).length()>o.r+focus.r*.78}halo.visible=objects[0].mesh.visible}else{for(let o of objects)o.mesh.visible=true;halo.visible=true}
 let dest=pan.clone();if(focus)dest.add(focus.mesh.position)
 let shift=panel.hidden||!focus?0:W>620?Math.min(210,W*.23):0,dy=focus&&!panel.hidden&&W<=620?-H*.21:0
 dest.addScaledVector(right,shift/scale).addScaledVector(up,dy/scale)
 target.lerp(dest,ease);cam.position.copy(target).addScaledVector(dir,100);cam.up.copy(up);cam.lookAt(target)
 cam.right=-(cam.left=-W/2/scale);cam.top=-(cam.bottom=-H/2/scale);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 fill.position.copy(dir).addScaledVector(up,.85).addScaledVector(right,-.52)
 let boxes=[],lines='',anchor=selection||objects[0],related=net?links(anchor.d):[]
 for(let o of objects){
 let p=o.mesh.position.clone().project(cam)
 o.x=(1+p.x)*W/2;o.y=(1-p.y)*H/2;o.z=p.z;o.rad=o.r*scale
 }
 for(let o of [anchor,...objects.filter(t=>t!==anchor)]){
 let {x,y,rad,label,d}=o
 if(related.includes(d))lines+='<line x1="'+anchor.x+'" y1="'+anchor.y+'" x2="'+x+'" y2="'+y+'" stroke="#77f9e9" opacity=".72" stroke-dasharray="5 5"/>'
 let active=o===selection||o===hover
 if(active)lines+='<circle cx="'+x+'" cy="'+y+'" r="'+(rad+9)+'" stroke="#a2fff2" fill="none" stroke-dasharray="4 6"/>'
 let top=y+rad+9,w=d.name.length*7+10
 let off=!o.mesh.visible||!names||d.parent&&zoom<1.38&&!active||x<-w||x>W+w||top<0||top>H-18||!active&&(boxes.some(([u,v,s])=>Math.abs(x-u)<w+s&&Math.abs(top-v)<23)||objects.some(t=>t!==o&&Math.hypot(t.x-x,t.y-top-9)<t.rad+5))
 if(!label.dataset.ready||!!state(d).lab!==label.dataset.lit.includes("1")){label.dataset.ready="y";label.dataset.lit=state(d).lab?"1":"0";label.textContent=(state(d).lab?'✧ ':'')+d.name}label.hidden=!!off;if(off)continue
 boxes.push([x,top,w]);label.className='label '+(active||related.includes(d)?'active':!d.i?'sun':d.parent?'moon':'')
 label.style.left=Math.min(W-w-4,Math.max(w+4,x))+'px';label.style.top=top+'px';label.style.opacity=net&&o!==anchor&&!related.includes(d)?.42:1
 }
 $('lines').innerHTML=lines
 renderer.render(scene,cam)
}

