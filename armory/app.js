import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './box.js'
const $=s=>document.querySelector(s),main=$('main'),r=new T.WebGLRenderer({alpha:true,antialias:true}),s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
main.prepend(r.domElement)
cam.position.z=20
s.add(new T.HemisphereLight(0xfffaff,0xb4a799,1.25))
for(let [x,y,z,k] of [[-4,9,4,2.45],[1,4,-5,5],[5,-2,2,.45]]){
 let l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);s.add(l)
}
function group(p){let a=new T.Group;p.add(a);return a}
let root=group(s),gun=group(root),p=gun
// Softbox reflections and fine surface grain
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'));return new T.CanvasTexture(c)
}
let studio=texture(512,256,c=>{
 c.fillStyle='#25262a';c.fillRect(0,0,512,256)
 c.fillStyle='#ededff';c.fillRect(0,40,512,42);c.fillRect(55,93,30,99)
 c.fillStyle='#ffebcc';c.fillRect(280,142,180,22)
})
studio.mapping=T.EquirectangularReflectionMapping;s.environment=studio;s.environmentIntensity=.58
let grain=texture(256,256,c=>{
 let im=c.createImageData(256,256)
 for(let i=0;i<im.data.length;i+=4){let v=Math.random()*45+210;im.data.set([v,v,v,255],i)}
 c.putImageData(im,0,0)
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,3)
function mat(color,metalness=.48,roughness=.45){return new T.MeshStandardMaterial({color,metalness,roughness,map:grain})}
const black=mat(0x202126),steel=mat(0x50545a,.72),body=mat(0x34363a),tan=mat(0xa58b68,.17,.64),dark=mat(0x090909,.05),edge=mat(0x808183,.75),glass=mat(0x15566d,.65,.15),bronze=mat(0x806848,.52),rubber=mat(0x222225,.08,.75)
function panel(points,d,m,holes=[],b=.016){
 const path=ps=>new T.Shape(ps.map(([x,y])=>new T.Vector2(x,y)))
 let outline=path(points);outline.holes=holes.map(path)
 return mesh(new T.ExtrudeGeometry(outline,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:3}),m,0,0,-d/2)
}
function printLabel(x,y,z,w,h,lines,color='#c5c2b9'){
 let map=texture(512,256,c=>{c.fillStyle=color;c.textAlign='center'
 lines.forEach((v,i)=>{c.font='bold '+(i?47:69)+'px monospace';c.fillText(v,256,80+i*67)})})
 let a=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
 if(z<0)a.rotation.y=Math.PI
}
function mesh(g,m,x,y,z){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a}
function B(x,y,z,w,h,d,m=black,t=0){let a=mesh(new RoundedBoxGeometry(w,h,d,1,.026),m,x,y,z);a.rotation.z=t;return a}
function C(x,y,z,r,h,m=black,axis='x'){let a=mesh(new T.CylinderGeometry(r,r,h,32),m,x,y,z);if(axis==='x')a.rotation.z=1.571;if(axis==='z')a.rotation.x=1.571;return a}
function shape(points,d,m){let a=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));return mesh(new T.ExtrudeGeometry(a,{depth:d,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),m,0,0,-d/2)}
C(-2.51,.35,0,.18,2,steel)
C(-1.85,.35,0,.22,.21)
panel([[-4.54,.53],[-2.65,.53],[-2.58,.42],[-2.66,.08],[-3.13,-.04],[-4.29,-.88],[-4.48,-.88]],.36,tan,[
 [[-4.3,-.09],[-3.42,-.09],[-4.22,-.65],[-4.29,-.62]]])
C(-3.59,.36,0,.276,1.92,tan)
B(-3.63,.24,0,1.82,.29,.57,tan)
B(-4.58,-.16,0,.18,1.56,.62,rubber,.085)
B(-3.16,-.145,0,.77,.13,.34,black,.39)
B(-3.75,-.426,0,1.36,.097,.424,bronze,.622)
for(let j=0;j<13;j++)B(-4.608-j*.009,-.8+j*.105,0,.112,.045,.58,body)
for(let i=0;i<7;i++)C(-2.01+i*.024,.35,0,.224,.011,body)
C(-.54,.36,0,.29,2.32,body)
B(-.55,.34,0,2.4,.51,.55,body)
B(-.51,.08,0,2.35,.14,.56,steel)
B(-.99,-.11,0,1.38,.33,.47,body)
shape([[-.4,0],[.64,0],[.57,-.72],[-.35,-.56]],.5,body)
B(.12,-.64,0,1.03,.095,.59,steel,-.15)
panel([[-1.71,-.19],[-1.10,-.21],[-1.06,-.48],[-1.36,-1.47],[-1.32,-1.56],[-1.39,-1.63],[-1.95,-1.56],[-1.88,-1.32],[-1.61,-.58],[-1.59,-.41],[-1.75,-.31]],.38,tan,[],.047)
B(-1.65,-1.603,0,.61,.087,.45,rubber,-.12)
function curve(pts,r,m){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0))),24,r,10),m,0,0,0)}
curve([[-1.24,-.56],[-1.12,-.69],[-.65,-.725],[-.41,-.68],[-.32,-.54]],.048,body)
curve([[-.84,-.23],[-.883,-.38],[-.845,-.51],[-.76,-.55]],.04,black)
const handle=group(gun)
p=handle
B(-1.12,.571,0,1.08,.071,.23,steel)
B(-1.655,.575,0,.216,.127,.91,black)
for(const side of [-1,1]){
 B(-1.674,.577,.418*side,.27,.15,.123,steel)
 for(let i=0;i<5;i++)B(-1.792,.581,(.226+i*.044)*side,.029,.098,.019,body)
}
p=gun
const catchPad=B(-.51,.005,-.321,.174,.26,.073,steel,-.18)
const shutter=B(-.27,.35,.316,1.13,.157,.025,edge)
const grooves=[-.68,-.58,-.2,-.12,.17].map(x=>C(x,.35,.331,.029,.015,black,'z'))
const seam=B(-.715,.35,.334,.036,.148,.01,black)

for(let sign of [-1,1]){
 let z=sign
 B(-3.62,.265,z*.285,1.63,.184,.023,bronze)
 B(-3.62,.288,z*.3,1.53,.1,.017,tan)
 B(-4.416,-.17,z*.2,.087,.52,.034,bronze,-.06)
 for(let j=0;j<8;j++)B(-4.225+j*.048,.255,z*.317,.018,.14,.012,bronze,-.3)
 B(-1.52,-1,z*.231,.406,.937,.017,bronze,-.31)
 for(let j=0;j<24;j++)B(-1.655+j*.0118,-1.42+j*.036,z*.243,.35,.013,.012,tan,-.31)
 printLabel(.104,-.282,z*.279,.64,.294,['ARMORY','M4A1  •  5.56','US  004712'])
 if(z>0){
 B(-.27,.35,z*.28,1.26,.24,.05,dark)
 B(-.266,.35,.306,1.18,.19,.012,dark)
 B(-.27,.45,.319,1.18,.025,.02,steel)
 B(-.27,.242,.319,1.18,.025,.02,steel)
 B(-1.05,.34,z*.32,.24,.33,.15,body,.38)
 C(-.16,.19,z*.31,.038,1.1)
 }else{
 B(-.58,.32,-.278,1.69,.2,.08,body)
 printLabel(-.45,.32,-.322,.73,.265,['AR   //   04','FIELD SERIES'])
 }
 B(.1,-.28,z*.254,.75,.41,.035,steel)
 for(let [x,y] of [[-.48,-.13],[-1.42,-.07],[.54,-.04],[-3.14,.36],[-1.23,.38]]){
 C(x,y,z*.3,.066,.06,black,'z');C(x,y,z*.333,.035,.01,edge,'z')
 }
 B(-1.14,-.12,z*.295,.31,.095,.088,black,-.29)
}
let mag=group(gun);p=mag
// Continuous swept magazine with inset flutes
function sweep(left,right,top,bottom,d,m,b=.009){
 let pts=[]
 for(let side of [left,right])for(let i=0;i<=24;i++){
 let t=top+(bottom-top)*(side===left?i:24-i)/24
 pts.push([.103+side+.09*t+.201*t*t,-.42-t+side*(.1+.36*t)])
 }
 panel(pts,d,m,[],b)
}
sweep(-.404,.404,0,1.5,.375,black)
for(let i=-2;i<=2;i++)sweep(i*.145-.044,i*.145+.044,.34,1.48,.388,body)
sweep(-.44,.44,1.48,1.57,.426,rubber)
sweep(-.418,.418,.39,.45,.407,steel)
p=gun
C(2.72,.35,0,.108,4.25,steel)
C(.72,.35,0,.34,.33)
let slots=[]
for(let y of [.155,.44])for(let i=0;i<9;i++){
 let x=1.054+i*.298
 slots.push(Array.from({length:24},(_,j)=>{
 let t=j*Math.PI/12;return [x+(j<6||j>=18?.063:-.063)+.05*Math.cos(t),y+.05*Math.sin(t)]
 }))
}
panel([[.865,.046],[3.589,.046],[3.633,.13],[3.633,.52],[3.564,.58],[.865,.58]],.507,bronze,slots,.009)
for(let z of [-1,1]){
 B(2.24,.311,z*.263,2.76,.051,.035,tan)
 B(2.24,.555,z*.23,2.75,.074,.097,tan)
 B(2.24,.064,z*.22,2.75,.068,.097,tan)
 for(let x of [.744,3.535]){C(x,.31,z*.294,.06,.044,steel,'z');C(x,.31,z*.318,.032,.006,dark,'z')}
}
for(let j=0;j<52;j++){
 B(-1.47+j*.098,.691,0,.069,.101,.4,black)
 if(j>24)B(-1.47+j*.098,-.018,0,.069,.09,.38,black)
}
B(1,.626,0,5.17,.09,.32,body)
for(let x of [-1.34,3.37]){B(x,.81,0,.35,.13,.39);B(x,.94,0,.1,.24,.23,body)}
for(let x of [3.7,4.27,4.4,4.79])C(x,.35,0,.15,.09)
C(4.63,.35,0,.144,.45)
C(4.86,.35,0,.085,.02,dark)
let parts=[]
function part(name,on){p=group(gun);parts.push([p,name,on])}
part('Коллиматор',true)
B(-.35,.84,0,1.03,.19,.52)
B(-.34,.99,0,.55,.22,.4,steel)
const bore=new T.Shape()
bore.absarc(0,0,.346,0,Math.PI*2,false)
const hole=new T.Path();hole.absarc(0,0,.269,0,Math.PI*2,true);bore.holes.push(hole)
const tube=mesh(new T.ExtrudeGeometry(bore,{depth:1,bevelEnabled:false,curveSegments:36}),black,-.82,1.27,0)
tube.rotation.y=Math.PI/2
C(-.35,1.27,.33,.14,.23,steel,'z');C(-.35,1.61,0,.14,.16,body,'y')
for(let z of [-1,1]){
 C(-.35,1.27,z*.426,.126,.055,black,'z')
 B(-.35,1.27,z*.459,.153,.022,.01,edge,.49)
 for(let x of [-.68,-.08])C(x,.84,z*.261,.061,.052,edge,'z')
 printLabel(-.37,.845,z*.266,.44,.154,['AX • 01','OPTICS'])
}
for(let x of [-.819,.19]){
 let a=mesh(new T.TorusGeometry(.292,.028,12,48),black,x,1.27,0);a.rotation.y=1.571
}
for(let j=0;j<18;j++){
 let t=j*Math.PI/9
 B(-.35+.134*Math.cos(t),1.608,.134*Math.sin(t),.025,.11,.025,black)
}
const lens=texture(256,256,c=>{
 const g=c.createLinearGradient(36,0,228,256)
 ;['#1b2435','#28627a','#71a4b7','#193241','#10202b','#7e463b'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,256,256)
 c.fillStyle='#fffb';c.fillRect(127,125,5,5)
})
lens.colorSpace=T.SRGBColorSpace
const reflection=mesh(new T.CircleGeometry(.262,48),new T.MeshBasicMaterial({map:lens}),-.838,1.27,0)
reflection.material.transparent=true;reflection.material.depthWrite=false;reflection.rotation.y=-Math.PI/2
part('Глушитель'  ,false)
C(4.81,.35,0,.235,1.64)
for(let j=0;j<9;j++)C(4.04+j*.062,.35,0,.252,.029,steel)
C(5.64,.35,0,.195,.04,body);C(5.67,.35,0,.098,.03,dark)
part('Рукоятка',true)
B(2.12,-.16,0,.67,.22,.5)
C(2.12,-.69,0,.207,.96,rubber,'y')
for(let i=0;i<10;i++)C(2.12,-.39-i*.078,0,.215,.022,body,'y')
C(2.12,-1.17,0,.229,.11,black,'y')
part('Фонарь',false)
B(3,.3,.332,.44,.34,.22)
C(3.21,.32,.5,.154,1.05)
C(3.66,.32,.5,.221,.38,steel)
C(3.86,.32,.5,.18,.03,mat(0xffeac3))
for(let [a,name,on] of parts){
 s.add(a);let box=new T.Box3().setFromObject(a),center=box.getCenter(new T.Vector3)
 a.position.sub(center);let wrap=group(s);wrap.add(a);wrap.rotation.set(.26,-.52,0)
 let c=cam.clone(),h=box.getSize(new T.Vector3).y*.65+.16
 c.left=-h*1.65;c.right=h*1.65;c.top=h;c.bottom=-h;c.updateProjectionMatrix()
 root.visible=false;r.setSize(300,182);r.render(s,c)
 let btn=document.createElement('button');btn.innerHTML='<img alt="" src="'+r.domElement.toDataURL()+'">'+name
 $('section').append(btn);gun.add(a);s.remove(wrap);a.position.setScalar(0)
 function set(v){a.visible=v;btn.classList.toggle('on',v);btn.setAttribute('aria-pressed',v)}
 set(on);btn.onclick=()=>set(!a.visible)
}
root.visible=true
const eye=new T.PerspectiveCamera(54,1,.025,65),hall=group(s),targets=[]
s.add(eye)
hall.visible=false
let playing=false,hits=0,shots=0,yaw=0,pitch=0,previous,stored,hitUntil=0
let loaded=0,failed=false
const maps=new Map()
for(const file of ['coast.jpg','sparse_grass.jpg','sandy_gravel.jpg']){
 const img=new Image()
 img.onload=()=>{
  loaded++
  const map=maps.get(file)
  if(map){map.image=img;map.needsUpdate=true}
  if(loaded===3){r.shadowMap.needsUpdate=true;opened=performance.now();document.body.classList.remove('waiting')}
 }
 img.onerror=()=>{failed=true;island=false;sceneMode()}
 img.src='./'+file
 maps.set(file,new T.Texture(img))
}
const outdoor=group(s),indoor=group(hall)
outdoor.visible=false
let island=true,focus=false,blend=0,opened=0,prevFrame=0,sky,dunes
const weave=texture(256,256,c=>{
 c.fillStyle='#aaaca1';c.fillRect(0,0,256,256)
 for(let i=0;i<480;i++){
  c.fillStyle=['#49503a55','#24291d4a','#f7e4c04a'][i%3]
  c.fillRect(Math.random()*256,Math.random()*256,8+Math.random()*24,4+Math.random()*11)
 }
 for(let i=0;i<256;i+=3){c.fillStyle='#0002';c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}
})
const existingLights=s.children.filter(a=>a.isLight)
const sun=new T.DirectionalLight(0xffebc8,3.2)
sun.position.set(-11,18,3);sun.target.position.set(0,0,-8)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-20,right:20,top:19,bottom:-19,near:.5,far:65})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.0002
outdoor.add(sun,sun.target,new T.HemisphereLight(0xd6e8ff,0xd7b290,1.66))
function buildCoast(){
 let seed=31
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function photo(file,n){
  const map=maps.get(file)
  map.colorSpace=T.SRGBColorSpace
  if(n){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(n,n);map.anisotropy=4}
  return map
 }
 sky=photo('coast.jpg');sky.mapping=T.EquirectangularReflectionMapping
 const sand=photo('sandy_gravel.jpg',6),grass=photo('sparse_grass.jpg',6)
 const ground=new T.PlaneGeometry(48,44,106,98);ground.rotateX(-Math.PI/2)
 const attr=ground.attributes.position
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),z=attr.getZ(i)-6
  attr.setY(i,-2.03+T.MathUtils.smoothstep(Math.abs(x),8,19)*(.65+.37*Math.sin(z*.6)+rand()*.36)-Math.max(0,-z-15)*.29)
 }
 ground.computeVertexNormals()
 const groundMat=new T.MeshLambertMaterial({map:sand})
 groundMat.onBeforeCompile=shader=>{
  shader.uniforms.grassMap={value:grass}
  shader.fragmentShader='uniform sampler2D grassMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  vec4 a=texture2D(map,vMapUv);
  vec4 b=texture2D(grassMap,vMapUv*1.72);
  float cover=smoothstep(.35,1.25,abs(vMapUv.x-3.)+.45*sin(vMapUv.y*5.)+b.g*.6);
  diffuseColor*=mix(a,b,cover);`)
 }
 function add(g,m,x,y,z){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;outdoor.add(obj);return obj
 }
 add(ground,groundMat,0,0,-6).castShadow=false
 const paint=c=>new T.MeshLambertMaterial({color:c})
 const lumber=texture(256,512,c=>{
  c.fillStyle='#beae97';c.fillRect(0,0,256,512)
  for(let i=0;i<1800;i++){
   c.fillStyle=rand()<.5?'#53311022':'#fff2'
   c.fillRect(rand()*256,rand()*512,rand()*3,rand()*110)
  }
 })
 const wood=paint(0x756047),white=paint(0xd8c9a7),roof=paint(0x99422b)
 wood.map=white.map=roof.map=lumber
 const box=(x,y,z,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,x,y,z)
 for(let side of [-1,1]){
  let x=side*14
  for(let j=0;j<3;j++){
   let z=1-j*9
   for(let dx of [-2,2])for(let dz of [-2,2])box(x+dx,-.02,z+dz,.17,5,.17,white)
   box(x,-1,z,4.7,.25,4.7,wood)
   for(let h of [-.68,.04])box(x-side*2,h,z,.1,.11,4,white)
   for(let k=-8;k<=8;k++)box(x-side*2,-.44,z+k*.22,.056,.87,.056,white)
   for(let d of [-1,1])box(x+d*1.38,2.77,z,3.13,.14,5.64,roof).rotation.z=-d*.41
  }
  for(let i=0;i<13;i++){
   box(side*10,-1.23,4-i*2,.13,1.76,.13,wood)
  }
  for(let y of [-.67,-1.31])box(side*10,y,-8,.09,.16,24,white)
 }
 for(let x of [-8.7,-5.17,-1.72,1.72,5.17,8.7])box(x,-.34,-15.6,.14,3.7,.16,wood)
 box(0,1.5,-15.6,17.6,.16,.17,wood)
 const positions=[],colors=[]
 function tri(a,b,c,col){
  positions.push(...a,...b,...c)
  const color=new T.Color(col).multiplyScalar(.64+.55*rand())
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 for(let side of [-1,1])for(let i=0;i<8;i++){
  let x=side*(9.6+rand()*2.9),z=6-i*3.86,h=5+rand()*4
  let lean=(rand()-.5)*.49
  const trunk=add(new T.CylinderGeometry(.115,.24,h,11),wood,x,h/2-2,z)
  trunk.rotation.z=lean
  x-=Math.sin(lean)*h/2
  const y=h/2-2+Math.cos(lean)*h/2
  for(let j=0;j<19;j++){
   const angle=j*2.4,len=2.4+rand()*2.5,height=rand()*4.6-.6
   function leaf(t,w,fall){
    const u=t*len+w*.3
    return [x+Math.cos(angle)*u-Math.sin(angle)*w,y+height*t-2.6*t*t-fall,z+Math.sin(angle)*u+Math.cos(angle)*w]
   }
   for(let k=0;k<32;k++){
    const t=k/32,w=.57*Math.sin(t*3.14)**.56
    for(let d of [-1,1]){
     const tip=leaf(t+.07,w*d,.18+rand()*.29)
     tri(leaf(t,0,0),leaf(t+.041,0,0),tip,j%3?0x567226:0x87963f)
    }
   }
  }
 }
 for(let i=0;i<6400;i++){
  let x=(rand()-.5)*35,z=6-rand()*23
  if(Math.abs(x)<7&&z>-9)continue
  let h=.12+rand()*.41,y=-2+Math.max(0,Math.abs(x)-8)*.075
  for(let j=0;j<5;j++)tri([x-.018,y,z],[x+.018,y,z+.04],[x+rand()*.55-.28,y+rand()*h,z+rand()*.4-.2],j%2?0xa38b44:0x818237)
 }
 const leaves=new T.BufferGeometry()
 leaves.setAttribute('position',new T.Float32BufferAttribute(positions,3));leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3));leaves.computeVertexNormals()
 dunes=add(leaves,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0)
}
function sceneMode(){
 const day=playing&&island
 document.body.classList.toggle('waiting',day&&loaded<3)
 if(failed)$('#scene').disabled=true
 if(day&&!sky)buildCoast()
 outdoor.visible=day;indoor.visible=!day
 existingLights.forEach(l=>l.visible=!day)
 r.shadowMap.enabled=day;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=day
 s.environment=day?sky:studio
 s.background=day?sky:playing?new T.Color(0x20232b):null
 s.backgroundRotation.y=day?1.57:0
 s.fog=day?new T.FogExp2(0xe4e1d8,.015):playing?new T.FogExp2(0x344960,.023):null
 $('#scene').textContent=island?'В зал':'На берег'
}
$('#scene').onclick=()=>{island=!island;sceneMode()}
$('#focus').onclick=()=>focus=!focus
window.addEventListener('contextmenu',e=>{if(playing)e.preventDefault()})
window.addEventListener('mousedown',e=>{if(playing&&e.button===2)focus=true})
window.addEventListener('mouseup',e=>{if(e.button===2)focus=false})

function buildHall(){
 const plain=color=>new T.MeshBasicMaterial({color})
 const concrete=mat(0x515963,.1),floor=mat(0x343b43,.12,.76),orange=plain(0xff6027),lit=plain(0xe4faff)
 function block(x,y,z,w,h,d,m){
  if(m.isMeshStandardMaterial){
   m.userData.diffuse??=new T.MeshLambertMaterial({color:m.color})
   m=m.userData.diffuse
  }
  const a=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  indoor.add(a);a.position.set(x,y,z);return a
 }
 // Baked light pools, seams, scuffed concrete and warning paint.
 const finish=(w,h,paint)=>{
  const map=texture(w,h,c=>{
   paint(c)
   let pixels=c.getImageData(0,0,w,h),a=pixels.data
   for(let j=0;j<a.length;j+=4){
    let n=(Math.random()-.5)*18
    for(let k=0;k<3;k++)a[j+k]+=n
   }
   c.putImageData(pixels,0,0)
  })
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  return new T.MeshBasicMaterial({map})
 }
 function pool(c,x,y,w,h,tint){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,tint);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const pavement=finish(1536,1792,c=>{
  c.fillStyle='#18202a';c.fillRect(0,0,1536,1792)
  c.globalCompositeOperation='lighter'
  for(let i=-1;i<=1;i++)for(let y=175;y<1800;y+=338){
   pool(c,768+i*482,y,440,280,'#303e4a')
   pool(c,768+i*482,y,84,255,'#243342')
  }
  for(let i of [110,1426])pool(c,i,840,115,1370,'#662810')
  c.globalCompositeOperation='source-over'
  for(let i=0;i<18000;i++){
   c.fillStyle=Math.random()>.5?'#ffffff0d':'#0002'
   c.fillRect(Math.random()*1536,Math.random()*1792,Math.random()*14,Math.random()*2)
  }
  for(let i=0;i<1800;i+=128){
   c.fillStyle='#0c131aa0';c.fillRect(i,0,2,1792);c.fillRect(0,i,1536,2)
   c.fillStyle='#ffffff22';c.fillRect(i+2,0,1,1792);c.fillRect(0,i+2,1536,1)
  }
  for(let i=-2;i<=2;i++){
   let x=768+i*221
   c.fillStyle='#dadacc77';c.fillRect(x-98,90,3,1180)
   for(let y=100;y<1230;y+=32)c.fillRect(x-97,y,12,2)
   c.font='900 48px monospace';c.fillText('0'+(i+3),x-30,898)
   pool(c,x,705,115,49,'#000b')
  }
  for(let i=0;i<1536;i+=24){
   c.fillStyle='#ef6626';c.fillRect(i,987,14,9)
  }
 })
 const deck=new T.Mesh(new T.PlaneGeometry(24,28),pavement)
 deck.rotation.x=-Math.PI/2;deck.position.set(0,-2.03,-10);indoor.add(deck)
 const tile=finish(512,512,c=>{
  c.fillStyle='#1a2530';c.fillRect(0,0,512,512)
  pool(c,256,95,320,435,'#738e99')
  for(let y=0;y<512;y+=12){
   c.fillStyle='#0a101877';c.fillRect(0,y,512,6)
   c.fillStyle='#ffffff20';c.fillRect(0,y,512,1)
  }
  c.fillStyle='#10171e';c.fillRect(0,380,512,132)
  c.fillStyle='#cc5020';c.fillRect(0,380,512,9)
  pool(c,256,475,256,125,'#502f20')
 })
 const glow=texture(128,128,c=>pool(c,64,64,64,64,'#fff'))
 function halo(x,y,z,w,h,color,opacity){
  let a=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}))
  a.position.set(x,y,z);a.scale.set(w,h,1);indoor.add(a)
 }
 const iron=plain(0x1b242e),trim=plain(0x526576)
 block(0,4.24,-10,24,.4,28,iron)
 block(0,1,4,24,7,.35,tile)
 for(let i=-3;i<=3;i++){
  const x=i*3.45
  block(x,1,-22.77,3.37,6.5,.3,tile)
  block(x,3.39,-22.48,2.1,.07,.07,lit)
  halo(x,3.29,-22.25,4,2,0x88dfff,.48)
  block(x,-1.64,-22.47,2.86,.05,.07,orange)
  halo(x,-1.66,-22.19,4,1.3,0xff6424,.63)
 }
 for(let side of [-1,1]){
  for(let i=-1;i<=6;i++){
   const z=-i*3.5
   block(side*11,1,z,.2,7,3.49,tile)
   block(side*10.67,1,z-1.6,.57,6.6,.32,iron)
   block(side*10.35,.2,z-1.6,.064,3.8,.11,orange)
   halo(side*10.23,.2,z-1.5,1.1,5,0xff6623,.39)
   block(side*10.52,2.98,z,.18,.09,2.32,lit)
   block(side*10.05,3.05,z,.17,2.3,.32,trim).rotation.z=side*.82
  }
 }
 for(let j=0;j<8;j++){
  const z=2-j*3.35
  block(0,3.96,z,22,.24,.28,black)
  block(0,3.16,z,22,.11,.21,trim)
  for(let i=-9;i<=9;i++)block(i*1.14,3.55,z,.084,1.35,.12,iron).rotation.z=i%2?1:-1
  for(let x of [-7,0,7]){
   block(x,3.07,z,3.55,.14,.62,iron)
   block(x,2.982,z,3.22,.06,.37,lit)
   halo(x,2.91,z+.24,5.3,1.27,0xb7e6ff,.58)
   halo(x,2.74,z+.1,4,4,0x71bdff,.12)
  }
 }
 for(let x of [-9,-4,4,9]){
  block(x,3.72,-10,.16,.17,28,trim)
  block(x+.22,3.72,-10,.09,.09,28,bronze)
 }
 const face=texture(512,512,c=>{
  for(let [radius,color] of [[256,'#17202a'],[248,'#f5f3e8'],[210,'#20242b'],[204,'#f5f3e8'],[163,'#20242b'],[122,'#eee'],[118,'#20242b'],[83,'#ff5423'],[39,'#fff'],[34,'#ff5423']]){
   c.fillStyle=color;c.beginPath();c.arc(256,256,radius,0,Math.PI*2);c.fill()
  }
 });face.colorSpace=T.SRGBColorSpace
 const paper=new T.MeshBasicMaterial({map:face})
 for(let i=-2;i<=2;i++){
  let x=3.45*i,z=-[11,14,12][Math.abs(i)],y=[0,.47,-.28][Math.abs(i)]
  hall.add(block(x,1.6,z-.18,3.46,.092,.13,steel))
  for(let dx of [-1.66,1.66]){
   hall.add(block(x+dx,-.23,z-.18,.055,3.65,.069,body))
  }
  hall.add(block(x,1.84,z-.18,.104,.52,.064,body))
  const wire=block(x,(1.6+y)/2,z,.085,1.6-y,.09,steel)
  const trolley=block(x,1.6,z,.6,.18,.38,orange)
  hall.add(wire,trolley)
  halo(x,2.05,z,2.8,1.45,0xff6821,.21)
  const target=new T.Mesh(new T.CircleGeometry(.89,64),paper)
  hall.add(target);target.position.set(x,y,z+.08);targets.push(target);target.userData.wire=wire;target.userData.trolley=trolley;target.userData.home=target.position.clone()
  let number=texture(256,128,c=>{c.fillStyle='#ff6027';c.fillRect(0,0,256,128);c.fillStyle='#15171a';c.font='bold 95px monospace';c.textAlign='center';c.fillText('0'+(i+3),128,98)})
  number.colorSpace=T.SRGBColorSpace
  let sign=new T.Mesh(new T.PlaneGeometry(1.23,.615),new T.MeshBasicMaterial({map:number}))
  sign.position.set(x,2.03,z+.22);hall.add(sign)
 }
}
function view(){
 eye.rotation.set(pitch,yaw,0,'YXZ')
 eye.updateMatrixWorld()
 dirty=true
}
const keys=new Set(),clamp=T.MathUtils.clamp,V=T.Vector3
let stride=0,run=0,sway=0,nod=0,wasStep=0
let fallback=false,wave=1,deadline=0,ended=false,transition=0,clock=0,step=0,jx=0,jy=0
const arms=group(gun),cloth=mat(0x515643,.03,.87),leather=mat(0x34322d,.04,.76)
cloth.map=weave;cloth.bumpMap=weave;cloth.bumpScale=.002
arms.visible=false
function hand(side){
 const palm=group(arms)
 p=palm
 function pad(x,y,z,a,b,c,m){
  const obj=mesh(new T.SphereGeometry(1,16,12),m,x,y,z)
  obj.scale.set(a,b,c);return obj
 }
 pad(0,0,0,.33,.41,.175,leather)
 pad(-.08,-.03,.115*side,.244,.33,.098,rubber)
 const fingers=[]
 for(let i=0;i<4;i++){
  const y=.246-i*.165,len=.37-i*.021
  const joint=group(palm);joint.position.set(.13,y,.048*side);fingers.push(joint);p=joint
  pad(0,0,.068*side,.107,.087,.096,black)
  pad(.126,0,0,len*.52,.089,.111,leather).rotation.z=-.12
  pad(len-.134,-.03,-.155*side,.097,.088,.22,rubber).rotation.y=-side*.24
  pad(len-.215,-.036,-.372*side,.145,.081,.099,leather)
  B(.051,0,.133*side,.067,.112,.019,bronze)
 }
 p=palm
 pad(-.11,.27,-.11*side,.145,.155,.245,leather).rotation.x=.67*side
 pad(.03,.392,-.266*side,.231,.106,.114,rubber).rotation.z=.22
 for(let i=0;i<3;i++)B(-.14+i*.066,-.03,.211*side,.035,.15,.014,bronze,-.24)
 const sleeve=group(arms),cuff=group(sleeve);p=cuff
 C(0,-.17,0,.289,.345,rubber,'y')
 C(0,-.28,0,.309,.116,black,'y')
 for(let j=0;j<20;j++){
  const angle=j*Math.PI/10
  B(.305*Math.cos(angle),-.28,.305*Math.sin(angle),.036,.068,.036,bronze)
 }
 if(side<0){
  const dial=texture(128,128,c=>{
   c.fillStyle='#192223';c.fillRect(0,0,128,128)
   c.translate(64,64)
   for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle='#d5cc9d';c.fillRect(-2,44,4,12)}
   c.fillStyle='#ecf2dd';c.fillRect(-2,-39,4,42);c.rotate(2.2);c.fillRect(-3,-28,6,32)
  })
  const clockFace=mesh(new T.CircleGeometry(.177,36),new T.MeshBasicMaterial({map:dial}),-.128,-.316,-.395)
  clockFace.rotation.y=-2.83
  const rim=mesh(new T.TorusGeometry(.181,.032,10,40),black,-.128,-.316,-.395)
  rim.rotation.y=-2.83
  C(-.112,-.316,-.337,.204,.123,rubber,'z').rotation.y=.31
  B(-.173,-.26,-.234,.29,.29,.119,black).rotation.y=.55
  B(-.211,-.26,-.292,.234,.207,.039,steel).rotation.y=.55
  for(let i=0;i<3;i++)B(-.224,-.21-i*.043,-.313,.141,.018,.012,tan).rotation.y=.55
 }
 p=sleeve
 mesh(new T.CylinderGeometry(.29,.48,1,18),cloth,0,-.5,0)
 for(let i=0;i<11;i++){
  const fold=C(0,-.06-.078*i,0,.325+i*.016,.044,cloth,'y')
  fold.rotation.z=Math.sin(i*7)*.15
 }
 return (pos,elbow,angle,open=0,turn=0,bend=0)=>{
  fingers.forEach((f,i)=>{f.rotation.y=side*open*(.67+i*.11);f.rotation.z=open*(.2-i*.13)})
  palm.position.copy(pos);palm.rotation.set(bend,turn,angle)
  sleeve.position.copy(pos).add(new V(-.145,-.143,0).applyQuaternion(palm.quaternion))
  const path=elbow.clone().sub(sleeve.position)
  sleeve.scale.y=path.length();cuff.scale.y=1/sleeve.scale.y
  sleeve.quaternion.setFromUnitVectors(new V(0,-1,0),path.normalize())
 }
}
const left=hand(-1),right=hand(1)
const spent=mag.clone()
gun.add(spent);spent.visible=false
// Position and Euler channels with time-weighted cubic tangents.
function keyPose(v,frames){
 const i=frames.findIndex(f=>f[0]>=v)
 if(i<=0)return frames[i===0?0:frames.length-1].slice(1)
 const a=frames[i-2]||frames[0],b=frames[i-1],c=frames[i],d=frames[i+1]||c
 const h=c[0]-b[0],u=(v-b[0])/h
 return b.slice(1).map((value,index)=>{
  const j=index+1
  const tangent=(l,m,r)=> (m[j]-l[j])*(r[j]-m[j])>0?(r[j]-l[j])/(r[0]-l[0]):0
  return value+(c[j]-value)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(a,b,c)-u*tangent(b,c,d))
 })
}
const tilt=[
 [0,0,0,0,0,0,0],[.055,-.11,-.16,.04,-.06,.04,-.04],
 [.17,.42,.76,-.38,.68,.12,.19],[.24,.58,.84,-.49,.86,.24,.28],
 [.34,.41,.62,-.28,.72,.24,.19],[.46,.24,.57,-.16,.61,.18,.12],
 [.61,.49,.82,-.38,.84,.13,.25],[.695,.43,.71,-.42,.83,.11,.21],
 [.724,.51,.88,-.39,.89,.16,.29],[.769,.46,.74,-.35,.8,.15,.21],
 [.81,.5,.79,-.35,.82,.16,.24],[.94,-.06,-.07,.05,-.05,-.025,-.03],[1,0,0,0,0,0,0]
]
const replacement=[
 [.38,-1.34,-5.7,-2.17,-.55,-.56,-.56],
 [.48,-.64,-3.38,-1.24,-.31,-.41,-.49],
 [.56,.38,-2.13,-.86,-.24,-.13,-.22],
 [.635,.15,-1.1,-.18,.03,.07,.07],
 [.673,.05,-.79,-.03,0,0,.03],[.72,0,.055,0,0,0,0],[.75,0,0,0,0,0,0]
]
function magazines(v){
 spent.visible=v>0&&v<.55
 mag.visible=v===0||v>=.38
 const pull=T.MathUtils.smoothstep(v,.19,.292)
 const fall=Math.max(0,v-.283)*(playing?2.48:3.1)
 spent.position.set(.13*pull+fall*.85,-1.05*pull-3.1*fall,-.25*pull-1.6*fall)
 spent.position.add(new V(0,-39*fall*fall,0).applyQuaternion(gun.quaternion.clone().invert()))
 spent.rotation.set(-.07*pull+fall*2.7,.15*pull+fall*3,.11*pull-fall*3.1)
 const [x,y,z,rx,ry,rz]=keyPose(v||1,replacement)
 mag.position.set(x,y-(!playing&&v>0?14*(1-T.MathUtils.smoothstep(v,.38,.55)):0),z);mag.rotation.set(rx,ry,rz)
}
let charging=0,emptyReload=false,manual=0,release=0
const cycleTime=1040
function charge(){
 if(loading||charging||(playing&&ended))return
 held=false;charging=performance.now();dirty=true
 const id=charging
 for(const [ms,hz] of [[230,1000],[445,3600],[595,1700],[635,5300]]){
  setTimeout(()=>{if(charging===id)metal(hz)},ms)
 }
}
function metal(hz){
 noise(hz,.081,.29)
 if(!ctx||mute)return
 const g=ctx.createGain(),o=ctx.createOscillator(),t=ctx.currentTime
 o.frequency.value=hz*.63;g.gain.setValueAtTime(.034,t);g.gain.exponentialRampToValueAtTime(.0001,t+.105)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+.11)
}
function animateAction(t,dt,v){
 manual=charging?clamp((t-charging)/cycleTime,0,1):loading?clamp((v-.62)/.38,0,1):0
 if(manual===1)charging=0
 const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 const draw=ease(manual,.235,.469)-ease(manual,.554,.619)
 handle.position.x=-.8*draw
 release=loading&&emptyReload?ease(manual,.44,.55)-ease(manual,.62,.7):0
 catchPad.position.z=-.321+.039*release
 const cycle=ease(dt,0,32)-ease(dt,44,94)
 const locked=!ammo&&dt>=32&&!(loading&&emptyReload&&manual>=.554)
 const travel=locked?1:Math.max(cycle,draw,loading&&emptyReload?1-ease(manual,.554,.619):0)
 const shift=travel*.976
 shutter.scale.x=1-shift/1.13
 shutter.position.x=-.27-shift/2
 seam.position.x=-.715-shift;seam.visible=seam.position.x>-.81
 grooves.forEach((g,i)=>{
  g.position.x=[-.68,-.58,-.2,-.12,.17][i]-shift
  g.visible=g.position.x>-.801
 })
 if(!loading)$('span').textContent=charging?'Взведение…':ammo?'Перезарядить':'Пусто · R'
}
function pose(v,k,t){
 const smooth=(a,b)=>T.MathUtils.smoothstep(v,a,b)
 const [x,y,z,rx,ry,rz]=keyPose(v,tilt)
 const age=Math.max(0,t-last)/1000
 const kick=Math.exp(-age*18)*Math.sin(age*39)
 gun.rotation.set(rx,ry,.098*kick+rz)
 gun.position.set(-.42*k+x,y,z)
 magazines(v)
 const grip=parts[2][0].visible
 const rest=new V(2.07,grip?-.56:-.035,-.299)
 const grab=obj=>new V(.33,-1.34,-.29).applyQuaternion(obj.quaternion).add(obj.position)
 const reach=smooth(.038,.182),release=smooth(.275,.382),back=smooth(.775,.965)
 const pos=rest.clone().lerp(grab(spent),reach)
 pos.z-=.59*Math.sin(reach*Math.PI);pos.y-=.22*Math.sin(reach*Math.PI)
 if(v>.275){
  const loose=new V(.5,-2.46,-.57).lerp(new V(-1.04,-6.8,-2.46),release)
  pos.lerp(loose,smooth(.275,.316))
  pos.lerp(grab(mag),smooth(.369,.434))
  pos.lerp(rest,back)
  pos.z-=.74*Math.sin(back*Math.PI)
  pos.y-=.38*Math.sin(back*Math.PI)
 }
 const open=smooth(.034,.091)-smooth(.121,.188)+smooth(.26,.303)-smooth(.37,.431)+smooth(.754,.809)-smooth(.881,.972)
 const hold=reach-back
 const roll=keyPose(v,[[0,0],[.18,.08],[.29,.21],[.38,-.64],[.55,-.21],[.69,.06],[.77,.04],[.865,-.39],[1,0]])[0]
 const reachHandle=T.MathUtils.smoothstep(manual,0,.23)-T.MathUtils.smoothstep(manual,.57,.97)
 if(reachHandle){
  gun.rotation.x+=(loading?.19:.53)*reachHandle;gun.rotation.z-=.12*reachHandle
  gun.position.x+=(loading?.86:1.17)*reachHandle;gun.position.y+=.16*reachHandle
  const pull=manual>.554?-.8:handle.position.x
  pos.lerp(new V(-1.7+pull,.49,-.548),reachHandle)
  pos.z-=.68*Math.sin(Math.PI*reachHandle)
 }
 const inv=gun.quaternion.clone().invert()
 left(pos,new V(-4.4,-5.7,-4.6-.73*open).applyQuaternion(inv),(grip?0:-.91)*(1-hold)+roll+.57*reachHandle,Math.max(open*(1-reachHandle),Math.sin(Math.PI*reachHandle)),hold*(v<.38?spent.rotation.y:mag.rotation.y),-.32*open)
 right(new V(-1.51,-.85,.313),new V(-4.7,-4.6,2.4+.55*rx).applyQuaternion(inv),-.28,0,0,-.085*rx)
}
function aim(e){
 if(ended)return
 const mouse=e.pointerType==='mouse'
 if(mouse&&document.pointerLockElement!==canvas&&!fallback)return
 const dx=mouse?e.movementX:previous?e.clientX-previous.clientX:0
 const dy=mouse?e.movementY:previous?e.clientY-previous.clientY:0
 if(!mouse)previous=e
 sway=clamp(sway+dx*.00016,-.036,.036);nod=clamp(nod+dy*.00012,-.025,.025)
 yaw-=dx*(mouse?.0024:.004)
 pitch=clamp(pitch-dy*(mouse?.0024:.003),-1.1,1.1)
 view()
}
function score(){
 $('#stats').textContent='Этап '+wave+' / 3    •    '+hits+' из 15    •    '+(shots?Math.round(hits/shots*100):0)+'%'
}
function resetMotion(){
 keys.clear();held=false;jx=jy=0;previous=null
 $('#stick').style.transform=''
}
function startGame(){
 charging=0;last=-1000
 for(let a of [...shells,...mist,...chips])a.visible=false
 stride=run=sway=nod=step=wasStep=0;resetMotion();loading=0;$('span').textContent='Перезарядить'
 ended=false;wave=1;deadline=transition=0;clock=performance.now()
 eye.position.set(0,0,1);yaw=pitch=shots=hits=0;ammo=30;count()
 $('#result').hidden=true;$('#time').textContent='01:00'
 $('#guide').hidden=false
 targets.forEach(a=>{a.visible=true;a.position.copy(a.userData.home)})
 score();view()
}
function finish(win){
 ended=true;resetMotion();document.exitPointerLock?.()
 $('#result').hidden=false
 $('#summary').textContent=win?'Все цели сбиты!':'Время вышло'
 $('#detail').textContent=hits+' из 15   ·   Точность '+Math.round(100*hits/Math.max(1,shots))+'%'
}
$('#again').onclick=startGame
const stick=$('#pad')
function moveStick(e){
 const b=stick.getBoundingClientRect()
 let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const d=Math.max(32,Math.hypot(x,y))
 jx=x/d;jy=y/d;$('#stick').style.transform='translate('+jx*32+'px,'+jy*32+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
stick.onlostpointercapture=()=>{jx=jy=0;$('#stick').style.transform=''}
function walk(t){
 const dt=clamp((t-clock)/1000,0,.09);clock=t
 if(ended)return
 const down=c=>Number(keys.has('Key'+c))
 const x=down('D')-down('A')+jx,z=down('S')-down('W')+jy
 const speed=Math.hypot(x,z),d=dt*(keys.has('ShiftLeft')?6:3.9)/Math.max(1,speed)
 if(!deadline&&(speed||shots))deadline=t+60000
 if(deadline){
  $('#guide').hidden=!!loading||t>deadline-55400
  const sec=Math.max(0,Math.ceil((deadline-t)/1000))
  $('#time').textContent=sec===60?'01:00':'00:'+String(sec).padStart(2,'0')
  if(!sec)return finish(false)
 }
 eye.position.x=clamp(eye.position.x+d*(x*Math.cos(yaw)+z*Math.sin(yaw)),-9.6,9.6)
 eye.position.z=clamp(eye.position.z+d*(z*Math.cos(yaw)-x*Math.sin(yaw)),-8,3.1)
 stride=T.MathUtils.damp(stride,Math.min(speed,1),10,dt)
 run=T.MathUtils.damp(run,keys.has('ShiftLeft')&&!focus&&speed&&!held&&!loading?1:0,7,dt)
 sway*=Math.exp(-dt*9);nod*=Math.exp(-dt*9)
 step+=speed*d*2.7
 if(Math.floor(step/Math.PI)!==wasStep){wasStep=Math.floor(step/Math.PI);noise(360,.12,.19)}
 eye.position.y=.033*stride*Math.sin(step*2)
 if(transition&&t>=transition){
  transition=0;wave++;targets.forEach(a=>a.visible=true);score()
 }
 for(let a of targets){
  const {home:h,wire,trolley}=a.userData
  a.position.x=h.x+(wave>=2?1.12*Math.sin(t*.0016+h.x):0)
  a.position.y=h.y+(wave===3?.54*Math.sin(t*.0025+h.z):0)
  wire.position.x=trolley.position.x=a.position.x
  wire.position.y=(1.6+a.position.y)/2
  wire.scale.y=(1.6-a.position.y)/(1.6-h.y)
  wire.visible=trolley.visible=a.visible
 }
}
// Fixed pools keep burst fire free of per-shot mesh allocation.
const shells=[],chips=[],mist=[]
let shellIndex=0
const brass=mat(0xc89344,.68,.32)
const feather=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff8a');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function flare(parent,color){
 const a=new T.Sprite(new T.SpriteMaterial({map:feather,depthWrite:false,transparent:true,color,blending:T.AdditiveBlending}))
 parent.add(a);return a
}
for(let i=0;i<10;i++){
 const a=group(hall);p=a
 C(0,0,0,.009,.047,brass);C(-.023,0,0,.011,.004,bronze);C(.024,0,0,.007,.002,dark)
 a.visible=false;shells.push(a)
 const puff=flare(hall,0xb5c6cf);puff.visible=false;mist.push(puff)
}
for(let i=0;i<28;i++){
 const a=new T.Mesh(new T.BoxGeometry(.033,.077,.014),new T.MeshBasicMaterial({color:i%3?0xffab43:0xfff0cc}))
 hall.add(a);a.visible=false;chips.push(a)
}
function launch(a,t,origin,v){
 a.visible=true;a.userData={t,origin,v}
}
function eject(t){
 const i=shellIndex++%10
 launch(shells[i],t,gun.localToWorld(new V(-.26,.33,.31)),new V(1.35+Math.random(),.78+Math.random(),.33).applyQuaternion(eye.quaternion))
 launch(mist[i],t,flash.getWorldPosition(new V()),new V(.135,.41,-.24).applyQuaternion(eye.quaternion))
}
function impact(t,o){
 for(const a of chips)launch(a,t,o,new V(Math.random()-.5,Math.random()-.28,Math.random()*.54).multiplyScalar(5.3))
}
function effects(t){
 for(const list of [shells,chips,mist])for(const a of list){
  if(!a.visible)continue
  const d=a.userData,u=Math.max(0,(t-d.t)/1000)
  a.position.copy(d.origin).addScaledVector(d.v,u)
  if(list===mist){
   a.scale.setScalar(.06+u*.44);a.material.opacity=.23*Math.exp(-5*u);a.visible=u<.72
  }else{
   a.rotation.set(u*13,u*27,u*21);a.position.y-=4.9*u*u
   if(list===chips)a.scale.setScalar(Math.max(0,1-u*2.35))
   a.visible=u<.94&&a.position.y>-2
  }
 }
}

function checkHit(t){
 eject(t)
 hall.updateMatrixWorld();eye.updateMatrixWorld()
 shots++
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(),eye)
 const {origin,direction}=ray.ray
 let hit=null
 for(const object of targets){
  if(!object.visible||direction.z>=0)continue
  const d=(object.position.z-origin.z)/direction.z
  const point=ray.ray.at(d,new V())
  if(d>0&&(!hit||d<hit.d)&&point.distanceToSquared(object.position)<=.89**2)hit={object,d}
 }
 if(hit){
  impact(t,ray.ray.at(hit.d,new V()));hits++;hit.object.visible=false;if(hits===15)finish(true);else if(hits%5===0)transition=t+800
  setTimeout(()=>dirty=true,210);setTimeout(()=>dirty=true,1070);hitUntil=t+190;$('#reticle').classList.add('hit')
  setTimeout(()=>noise(5200,.1,.24),75)
 }
 score()
}
$('#enter').onclick=()=>{
 charging=0;playing=!playing;held=false;previous=null;pts.clear()
 document.body.classList.toggle('playing',playing)
 $('#enter').textContent=playing?'← К модели':'В тир →'
 hall.visible=playing
 if(playing){
  if(!targets.length)buildHall()
  stored=root.rotation.clone();eye.add(root)
  arms.visible=true;startGame()
  s.background=new T.Color(0x20232b);s.fog=new T.FogExp2(0x344960,.023)
 }else{
  reflection.material.opacity=1;resetMotion();arms.visible=false;document.exitPointerLock?.();loading=0;$("#result").hidden=true;$("span").textContent="Перезарядить"
  s.add(root);root.rotation.copy(stored);root.position.setScalar(0);root.scale.setScalar(1)
  s.background=null;s.fog=null
 }
 sceneMode();focus=false;blend=0;opened=performance.now();eye.fov=61;resize()
}
function rangeFrame(t,k,q,v){
 walk(t);pose(v,k,t);effects(t)
 if(t>hitUntil)$('#reticle').classList.remove('hit')
 const size=Math.min(1,eye.aspect*1.42)
 const dt=clamp((t-prevFrame)*.001,0,.085);prevFrame=t
 blend=T.MathUtils.damp(blend,focus&&!charging&&!loading&&!ended?1:0,10,dt)
 const ads=T.MathUtils.smoothstep(blend,0,1)
 const entry=1-T.MathUtils.smoothstep(t-opened,0,620)
 const breathing=Math.sin(t*.00235)+.32*Math.sin(t*.00394)
 eye.fov=61-17*ads+run*3;eye.updateProjectionMatrix()
 reflection.material.opacity=.88-.79*ads
 $('#focus').classList.toggle('aimed',focus)
 $('#reticle').classList.toggle('dot',ads>.65)
 
 const bob=Math.cos(2*step)*stride
 const hip=Math.sin(step)*stride
 const turn=Math.min(1,eye.aspect)
 root.scale.setScalar(.097*size)
 root.position.set((.105*turn+.014*hip+sway-.046*run)*size,(-.185+.016*k+.008*bob+.004*breathing+nod-.043*run)*size,(-.771+.041*k-.057*q)*size)
 root.rotation.set(.102+.014*bob+.006*breathing,1.57+.227*turn+.022*hip+.38*run,.022+.021*hip-.144*run,'YXZ')
 root.position.y-=size*(entry*.26+.005*Math.sin(step*3)*stride)
 root.rotation.z+=entry*.46+.009*Math.sin(step*1.5)*stride
 root.rotation.y+=entry*.34
 root.position.lerp(new V(.002*breathing,-.097*(parts[0][0].visible?1.27:1.13)+k*.006,-.472).multiplyScalar(size),ads)
 root.rotation.x*=1-ads;root.rotation.y+=(Math.PI/2-root.rotation.y)*ads;root.rotation.z*=1-ads
 r.render(s,eye)
}
let dirty=true,zoom=1,pts=new Map(),canvas=r.domElement
function resize(){
 $("aside").style.visibility=zoom>1?"hidden":"visible"
 dirty=true;let w=main.clientWidth,h=main.clientHeight
 eye.aspect=w/h;eye.updateProjectionMatrix();dirty=true
 r.setPixelRatio(Math.min(playing?1.35:2,devicePixelRatio));r.setSize(w,h)
 let u=Math.max(11.9,5.9*w/h)/zoom
 cam.left=-u/2;cam.right=u/2;cam.top=u*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(main)
function scale(v){zoom=T.MathUtils.clamp(v,.6,3);resize()}
$('#reset').onclick=()=>{root.rotation.set(.205,-.265,-.066,'YXZ');scale(1)}
$('#reset').click()
$('#plus').onclick=()=>scale(zoom*1.2)
$('#minus').onclick=()=>scale(zoom/1.2)
canvas.onwheel=e=>{if(playing)return;e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.001))}
canvas.onpointerdown=e=>{if(!document.pointerLockElement)canvas.setPointerCapture(e.pointerId);if(playing){if(ended)return;previous=null;if(e.pointerType==="mouse"&&!document.pointerLockElement){if(canvas.requestPointerLock&&!fallback){canvas.requestPointerLock()?.catch(()=>fallback=true);return}}if(e.pointerType!=="mouse")aim(e);if(e.pointerType==="mouse"&&e.button===0){held=true;shoot(performance.now())}return}pts.set(e.pointerId,e)}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)resetMotion()})
window.addEventListener('mouseup',()=>held=false)
canvas.onlostpointercapture=e=>{pts.delete(e.pointerId);previous=null;if(playing&&e.pointerType==="mouse")held=false}
canvas.onpointermove=e=>{
 if(playing){aim(e);return}
 let old=pts.get(e.pointerId);if(!old)return
 let other=[...pts.values()].find(x=>x!==old)
 if(other){let d=a=>Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY);scale(zoom*d(e)/Math.max(1,d(old)))}
 else{root.rotation.y+=(e.clientX-old.clientX)*.009;root.rotation.x+=(e.clientY-old.clientY)*.009}
 pts.set(e.pointerId,e)
}
let ctx,mute=false
$('#sound').onclick=e=>{mute=!mute;e.currentTarget.style.opacity=mute?.4:1;e.currentTarget.title=mute?'Включить звук':'Выключить звук'}
function noise(freq,dur,vol){
 if(mute||!window.AudioContext)return
 ctx??=new AudioContext();ctx.resume()
 let t=ctx.currentTime,b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*dur),ctx.sampleRate),data=b.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 n.buffer=b;f.frequency.value=freq;f.frequency.exponentialRampToValueAtTime(130,t+dur)
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,t+dur)
 n.connect(f).connect(g).connect(ctx.destination);n.start()
}
p=gun
let flash=group(gun);p=flash
for(let i=0;i<9;i++){
 let a=mesh(new T.ConeGeometry(.11,.45+Math.random()*.55,6),new T.MeshBasicMaterial({color:i%2?0xffab22:0xfff8b5}),.29,0,0)
 a.rotation.z=-1.57+Math.random()-.5;a.rotation.y=Math.random()-.5
}
let light=new T.PointLight(0xff9d42,6,3);flash.add(light)
const bloom=flare(flash,0xff9632);bloom.scale.set(2.4,2.4,1)
let ammo=30,last=-1000,loading=0,held=false
function count(){$('b').textContent=String(ammo).padStart(2,'0')}
// Reserve the last 38% for the handle and the return to the front grip.
function reloadDuration(){return (playing?3040:2390)+(emptyReload?180:0)}
function magazinePhase(v){return v<=.62?v*.75/.62:.75+(v-.62)*.25/.38}
function reload(){
 if(charging||loading||(playing&&ended))return; if(playing)$("#guide").hidden=true
 emptyReload=ammo===0;held=false;loading=performance.now();$('span').textContent='Зарядка…'
 const start=loading
 for(const [at,hz] of [[.709,1000],[.797,3600],[.835,1700],[.855,5300]]){
  setTimeout(()=>{if(loading===start)metal(hz)},at*reloadDuration())
 }
 const cues=[[.05,510,.23,.17],[.178,3100,.073,.37],[.218,1250,.19,.39],[.371,570,.24,.2],[.52,920,.16,.18],[.65,2050,.11,.27],[.716,960,.16,.64],[.735,4200,.08,.36],[.81,600,.28,.21],[.937,1800,.105,.25]]
 for(const [at,hz,duration,volume] of cues)setTimeout(()=>{
  if(loading===start)noise(hz,duration,volume)
 },(at<=.75?at*.62/.75:.62+(at-.75)*.38/.25)*reloadDuration())
}
function shoot(t){
 if((playing&&ended)||charging||!ammo||loading||t-last<100)return
 last=t;ammo--;count()
 const dry=ammo===0
 setTimeout(()=>metal(dry?2780:4300),34)
 if(!dry)setTimeout(()=>metal(1560),78)
 if(playing)checkHit(t)
 let quiet=parts[1][0].visible
 noise(quiet?900:6400,.29,quiet?.42:.85);noise(390,.36,1.5)
}
let fire=$('#fire')
fire.onpointerdown=e=>{fire.setPointerCapture(e.pointerId);held=true;shoot(performance.now())}
fire.onlostpointercapture=()=>held=false
fire.onclick=e=>{if(!e.detail)shoot(performance.now())}
$('#reload').onclick=reload;$('#charge').onclick=charge;$('#manualBolt').onclick=charge
window.onkeydown=e=>{if(e.code==="KeyC"&&!e.repeat)charge();if(playing)keys.add(e.code);if(playing&&e.code==="KeyF"&&!e.repeat)focus=!focus;if(playing&&e.code==='Escape')$('#enter').click();if(e.code==='Space'){e.preventDefault();if(!e.repeat){held=true;shoot(performance.now())}}if(e.code==='KeyR'&&!e.repeat)reload()}
window.onkeyup=e=>{keys.delete(e.code);if(e.code==='Space')held=false}
window.onblur=()=>{focus=false;resetMotion()}
for(let event of ["pointermove","click","wheel"])window.addEventListener(event,()=>dirty=true)
let active=true
function frame(t){
 requestAnimationFrame(frame)
 if(held)shoot(t)
 if(!playing&&!active&&!dirty&&!charging&&!loading&&t-last>150)return
 dirty=false;active=!!charging||!!loading||t-last<150
 let dt=Math.max(0,t-last),k=Math.max(0,1-dt/115),v=loading?Math.min(1,Math.max(0,t-loading)/reloadDuration()):0,q=Math.sin(Math.PI*v)
 if(v===1){loading=0;ammo=30;count();$('span').textContent='Перезарядить'}
 animateAction(t,dt,v)
 v=magazinePhase(v)
 gun.position.set(-.31*k,0+.22*q,0);gun.rotation.set(.46*q,0,.043*k+.13*q)
 if(!playing)magazines(v)
 flash.visible=dt<57;flash.position.set(parts[1][0].visible?5.68:4.87,.35,0);flash.scale.setScalar(parts[1][0].visible?.21:1)
 if(playing)rangeFrame(t,k,q,v);else r.render(s,cam)
}
requestAnimationFrame(frame)
