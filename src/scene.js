let mode=-1,quiet=false,quietTimer,labTime=0,travelling=false,flight=0
$('observe').innerHTML=icon('M1 12Q12-4 23 12Q12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0')
function wake(){if(!quiet)return;$('restore').style.opacity='.86';clearTimeout(quietTimer);quietTimer=setTimeout(()=>$('restore').style.opacity='0',2500)}
function watch(){quiet=!quiet;document.body.classList.toggle('quiet',quiet);wake()}
$('observe').onclick=$('restore').onclick=watch
addEventListener('pointermove',wake);addEventListener('pointerdown',wake)
const cloudTex=textures[9].clone();cloudTex.wrapS=T.RepeatWrapping
function atmosphere(parent,idx){
 let mist=new T.Mesh(sphere,new T.ShaderMaterial({uniforms:{tone:{value:new T.Color(colors[idx])},air:{value:idx===2||idx===4?.32:.13},tex:{value:textures[9]},phase:{value:0}},vertexShader:`
 varying vec3 n; varying vec2 u;
 void main(){n=normalMatrix*normal;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n;varying vec2 u;uniform vec3 tone;uniform sampler2D tex;uniform float phase,air;
 void main(){vec3 N=normalize(n);float f=pow(1.-abs(N.z),2.6);float c=smoothstep(.29,.6,texture2D(tex,vec2(fract(u.x+phase),u.y)).r)*air;gl_FragColor=vec4(mix(tone,vec3(.9,.97,1.),.23),.7*f+c);}`,
 transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 mist.scale.setScalar(1.012);parent.add(mist);parent.userData.mist=mist
}
function corona(mesh){
 let plasma=new T.Mesh(sphere,new T.ShaderMaterial({uniforms:{phase:{value:0},map:{value:textures[0]}},vertexShader:`varying vec2 u;varying vec3 n;void main(){u=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec2 u;varying vec3 n;uniform sampler2D map;uniform float phase;
 void main(){float g=texture2D(map,vec2(fract(u.x-phase*.011),u.y)).g;float v=texture2D(map,vec2(fract(u.x+phase*.008),u.y+g*.028)).g;
 float edge=abs(normalize(n).z);gl_FragColor=vec4(1.,.37+v*.55,.12,smoothstep(.28,.52,edge)*v*.66+ smoothstep(.15,.9,v)*.43);}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 plasma.scale.setScalar(1.062);mesh.add(plasma);mesh.userData.plasma=plasma
}
const labScene=new T.Scene(),lc=new T.OrthographicCamera(-1,1,1,-1,1,10000),ship=new T.Group()
lc.position.z=4000
const planet=new T.Mesh(sphere,new T.MeshStandardMaterial({map:textures[2],roughness:.82}));atmosphere(planet,2)
labScene.add(planet,ship,new T.AmbientLight(0x8fafe5,.74))
for(let [x,y,z,c,p] of [[-3,4,1,0xffebcb,4.1],[1,1,-1,0x66caff,4],[0,-2,2,0xc8e3ff,.7]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);labScene.add(l)
}
const hull=new T.MeshStandardMaterial({color:0xf4f4ee,metalness:.32}),foil=new T.MeshStandardMaterial({color:0xef9b31,metalness:.4,roughness:.46}),dark=new T.MeshStandardMaterial({color:0x2a3548}),cell=new T.MeshStandardMaterial({color:0x1f4692,metalness:.22,roughness:.39,emissive:0x051139})
function part(geo,m,x,y,z,rz=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.rotation.z=rz;ship.add(a);return a}
function cube(x,y,z,w,h,d,m){return part(new T.BoxGeometry(w,h,d),m,x,y,z)}
function cyl(x,y,z,r,R,l,m,rot=-pi/2){return part(new T.CylinderGeometry(r,R,l,32),m,x,y,z,rot)}
cyl(0,0,0,.45,.45,1.18,hull)
for(let x of [-.6,-.48,.38,.54])cyl(x,0,0,.46,.46,.055,dark)
cyl(.8,0,0,.19,.46,.48,foil);cyl(1.07,0,0,.19,.19,.13,hull);cyl(1.17,0,0,.13,.13,.1,dark)
cyl(-.85,0,0,.37,.37,.46,foil);cyl(-1.22,0,0,.18,.33,.29,dark)
for(let s of [-1,1]){
 cyl(-.15,.66*s,0,.066,.066,.53,foil,0)
 cube(-.15,1.98*s,0,1.13,2.24,.064,hull)
 for(let j=0;j<8;j++)for(let i=0;i<4;i++)cube(-.55+i*.267,(1.02+j*.274)*s,0,.251,.259,.09,cell)
}
cyl(.04,0,.5,.05,.05,.5,hull).rotation.set(pi/2,0,0)
cyl(.04,0,.76,.48,.1,.17,hull).rotation.set(pi/2,0,0)
cyl(.04,0,.92,.024,.024,.27,foil).rotation.set(pi/2,0,0)
cube(.04,0,1.07,.075,.075,.1,dark)
const jet=new T.Sprite(new T.SpriteMaterial({map:halo.material.map,color:0x62deff,blending:T.AdditiveBlending,depthWrite:false}))
jet.position.x=-1.45;jet.scale.set(1.9,1.3,1);ship.add(jet)
function renderLab(dt){
 labTime+=dt
 let mobile=W<=880,r=Math.max(W*.51,H*.66)
 lc.left=-W/2;lc.right=W/2;lc.top=H/2;lc.bottom=-H/2;lc.updateProjectionMatrix()
 planet.scale.setScalar(r);planet.position.set(W*(mobile?1.29:.8),H*.6,-r-130)
 planet.rotation.set(.2,labTime*.016,1);planet.userData.mist.material.uniforms.phase.value=labTime*.005
 if(travelling){flight+=dt*1.75;if(flight>=endTime()){flight=endTime();travelling=false;$('replay').textContent='▷　回放飞行'}drawPlot()}
 let ratio=(travelling?flight:endTime())**2/49
 let size=Math.min(W*(mobile?.049:.044),H*(mobile?.041:.061))
 ship.scale.setScalar(size);ship.position.set(W*(mobile?-.32+ratio*.61:.03+ratio*.289),H*(mobile?.325:.221)+Math.sin(labTime)*3,10)
 ship.rotation.set(-.4+Math.sin(labTime*.6)*.16,-.62,-.67+Math.sin(labTime*.4)*.08,'ZXY')
 jet.material.opacity=travelling?.95:.42
 renderer.render(labScene,lc)
}
