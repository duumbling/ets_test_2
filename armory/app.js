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
B(-1.59,.575,0,.44,.09,.85)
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
 B(-.28,.345,z*.312,1.13,.15,.025,edge)
 B(-.67,.35,z*.327,.29,.145,.03,black)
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
C(-.32,1.27,0,.33,.87)
for(let x of [-.74,.11]){C(x,1.27,0,.36,.15,body);C(x+(x>0?.08:-.08),1.27,0,.274,.022,glass)}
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
part('Глушитель' ,false)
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
function buildHall(){
 const plain=color=>new T.MeshBasicMaterial({color})
 const concrete=mat(0x515963,.1),floor=mat(0x343b43,.12,.76),orange=plain(0xff6027),lit=plain(0xe4faff)
 function block(x,y,z,w,h,d,m){
  if(m.isMeshStandardMaterial){
   m.userData.diffuse??=new T.MeshLambertMaterial({color:m.color})
   m=m.userData.diffuse
  }
  const a=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  hall.add(a);a.position.set(x,y,z);return a
 }
 block(0,-2.16,-10,24,.25,28,floor)
 block(0,4.2,-10,24,.3,28,black)
 block(0,1,4,24,7,.35,body)
 for(let i=-5;i<=5;i++){
  block(i*2,1,3.73,1.92,6,.22,concrete)
  block(i*2,.48,3.58,1.92,.17,.1,orange)
 }
 for(let z of [-8,-4,0,3]){
  for(let side of [-1,1]){
   block(side*10.54,1,z,.35,6,.56,black)
   block(side*10.34,1,z,.07,4,.136,lit)
  }
 }
 for(let i=-16;i<=16;i++)block(i*.62,-2.005,-8.6,.32,.022,.28,orange).rotation.y=.4
 block(0,1,-23,24,7,.3,body)
 for(let i=-5;i<=5;i++){
  block(i*2,1,-22.77,1.94,6, .2,black)
  block(i*2,-2.02,-10,.025,.01,26,steel)
 }
 for(let side of [-1,1]){
  block(side*11,1,-10,.2,7,28,body)
  block(side*10.86,.42,-10,.04,.16,28,orange)
  for(let i=0;i<7;i++){
   block(side*10.8,1,-i*3.5,.28,6,.22,concrete)
   block(side*4,3.8,-i*3.5, .45,.08,2.7,lit)
  }
 }
 for(let j=0;j<12;j++){
  block(0,-2.025,-2*j,22,.01,.024,black)
  block(0,3.96,-2*j,22,.14,.24,body)
 }
 const face=texture(512,512,c=>{
  for(let [radius,color] of [[256,'#17202a'],[248,'#f5f3e8'],[210,'#20242b'],[204,'#f5f3e8'],[163,'#20242b'],[122,'#eee'],[118,'#20242b'],[83,'#ff5423'],[39,'#fff'],[34,'#ff5423']]){
   c.fillStyle=color;c.beginPath();c.arc(256,256,radius,0,Math.PI*2);c.fill()
  }
 });face.colorSpace=T.SRGBColorSpace
 const paper=new T.MeshBasicMaterial({map:face})
 for(let i=-2;i<=2;i++){
  let x=3.45*i,z=-[11,14,12][Math.abs(i)],y=[0,.47,-.28][Math.abs(i)]
  block(x,1.6,z-.18,3.37,.07,.07,steel)
  const wire=block(x,(1.6+y)/2,z,.085,1.6-y,.09,steel)
  const trolley=block(x,1.6,z,.6,.18,.38,orange)
  block(x,-2.01,-11,.06,.02,23,orange)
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
let fallback=false,wave=1,deadline=0,ended=false,transition=0,clock=0,step=0,jx=0,jy=0
const stock=gun.children.filter(o=>{
 if(!o.isMesh)return false
 o.geometry.computeBoundingBox()
 return o.geometry.boundingBox.getCenter(new T.Vector3()).applyQuaternion(o.quaternion).add(o.position).x < -1.78
})
const arms=group(gun),cloth=mat(0x515643,.03,.87),leather=mat(0x34322d,.04,.76)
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
 for(let i=0;i<4;i++){
  const y=.246-i*.165,len=.37-i*.021
  pad(.14,y,.095*side,.118,.089,.092,black)
  pad(.262,y,0,len*.52,.094,.12,leather).rotation.z=-.12
  pad(len,y-.03,-.155*side,.097,.088,.22,rubber).rotation.y=-side*.24
  pad(len-.089,y-.036,-.372*side,.145,.081,.099,leather)
 }
 pad(-.11,.27,-.11*side,.145,.155,.245,leather).rotation.x=.67*side
 pad(.03,.392,-.266*side,.231,.106,.114,rubber).rotation.z=.22
 for(let i=0;i<3;i++)B(-.14+i*.066,-.03,.211*side,.035,.15,.014,bronze,-.24)
 const sleeve=group(arms);p=sleeve
 mesh(new T.CylinderGeometry(.29,.48,1,18),cloth,0,-.5,0)
 for(let i=0;i<6;i++)C(0,-.19-.122*i,0,.34+i*.023,.058,cloth,'y')
 C(0,-.079,0,.319,.157,rubber,'y')
 C(0,-.148,0,.328,.032,bronze,'y')
 return (pos,elbow,angle)=>{
  palm.position.copy(pos);palm.rotation.z=angle
  sleeve.position.copy(pos).add(new V(-.145,-.143,0))
  const path=elbow.clone().sub(sleeve.position)
  sleeve.scale.y=path.length()
  sleeve.quaternion.setFromUnitVectors(new V(0,-1,0),path.normalize())
 }
}
const left=hand(-1),right=hand(1)
function pose(v,k,t){
 const smooth=(a,b)=>T.MathUtils.smoothstep(v,a,b)
 const hold=smooth(0,.22)-smooth(.79,1),dip=smooth(.23,.48)-smooth(.55,.79)
 const lift=smooth(0,.24)-smooth(.77,1)
 gun.rotation.set(.66*lift,0,.052*k+.21*lift)
 gun.position.set(-.31*k+.64*lift,.51*lift,-.47*lift)
 mag.rotation.z=.19*dip
 mag.position.set(.56*dip,-3.9*dip,-.58*dip)
 const grip=parts[2][0].visible
 const pos=new V(2.07,grip?-.56:-.035,-.299)
 const grab=new V(.31,-1.31,-.291).applyEuler(mag.rotation).add(mag.position)
 pos.lerp(grab,hold);pos.z-=.36*Math.sin(hold*Math.PI)
 left(pos,new V(-4.4,-5.7,-4.6).applyQuaternion(gun.quaternion.clone().invert()),grip?0:-.91*(1-hold))
 right(new V(-1.51,-.85,.313),new V(-4.7,-4.6,2.4).applyQuaternion(gun.quaternion.clone().invert()),-.28)
}
function aim(e){
 if(ended)return
 const mouse=e.pointerType==='mouse'
 if(mouse&&document.pointerLockElement!==canvas&&!fallback)return
 const dx=mouse?e.movementX:previous?e.clientX-previous.clientX:0
 const dy=mouse?e.movementY:previous?e.clientY-previous.clientY:0
 if(!mouse)previous=e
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
 resetMotion();loading=0;$('span').textContent='Перезарядить'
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
 step+=speed*d*2.7
 eye.position.y=speed?.039*Math.sin(step*2):0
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
function checkHit(t){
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
  hits++;hit.object.visible=false;if(hits===15)finish(true);else if(hits%5===0)transition=t+800
  setTimeout(()=>dirty=true,210);setTimeout(()=>dirty=true,1070);hitUntil=t+190;$('#reticle').classList.add('hit')
  setTimeout(()=>noise(5200,.1,.24),75)
 }
 score()
}
$('#enter').onclick=()=>{
 playing=!playing;held=false;previous=null;pts.clear()
 document.body.classList.toggle('playing',playing)
 $('#enter').textContent=playing?'← К модели':'В тир →'
 hall.visible=playing;stock.forEach(o=>o.visible=!playing)
 if(playing){
  if(!targets.length)buildHall()
  stored=root.rotation.clone();eye.add(root)
  arms.visible=true;startGame()
  s.background=new T.Color(0x20232b)
 }else{
  resetMotion();arms.visible=false;document.exitPointerLock?.();loading=0;$("#result").hidden=true;$("span").textContent="Перезарядить"
  s.add(root);root.rotation.copy(stored);root.position.setScalar(0);root.scale.setScalar(1)
  s.background=null
 }
 resize()
}
function rangeFrame(t,k,q,v){
 walk(t);pose(v,k,t)
 if(t>hitUntil)$('#reticle').classList.remove('hit')
 const size=Math.min(1,eye.aspect*1.42)
 root.scale.setScalar(.095*size)
 root.position.set((.123*Math.min(eye.aspect,1)+.007*Math.sin(step))*size,(-.19+.017*k+.006*Math.cos(2*step)+.002*Math.sin(t*.003))*size,(-.738+.047*k)*size)
 root.rotation.set(.105,1.704,.018,'YXZ')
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
let ammo=30,last=-1000,loading=0,held=false
function count(){$('b').textContent=String(ammo).padStart(2,'0')}
function reload(){
 if(loading||(playing&&ended))return; if(playing)$("#guide").hidden=true
 held=false;loading=performance.now();$('span').textContent='Зарядка…'
 noise(3400,.14,.4);setTimeout(()=>noise(1600,.21,.65),playing?1320:820);setTimeout(()=>noise(3700,.12,.32),playing?1500:1050)
}
function shoot(t){
 if((playing&&ended)||!ammo||loading||t-last<100)return
 last=t;ammo--;count();if(playing)checkHit(t)
 let quiet=parts[1][0].visible
 noise(quiet?900:6400,.29,quiet?.42:.85);noise(390,.36,1.5)
}
let fire=$('#fire')
fire.onpointerdown=e=>{fire.setPointerCapture(e.pointerId);held=true;shoot(performance.now())}
fire.onlostpointercapture=()=>held=false
fire.onclick=e=>{if(!e.detail)shoot(performance.now())}
$('#reload').onclick=reload
window.onkeydown=e=>{if(playing)keys.add(e.code);if(playing&&e.code==='Escape')$('#enter').click();if(e.code==='Space'){e.preventDefault();if(!e.repeat){held=true;shoot(performance.now())}}if(e.code==='KeyR'&&!e.repeat)reload()}
window.onkeyup=e=>{keys.delete(e.code);if(e.code==='Space')held=false}
window.onblur=resetMotion
for(let event of ["pointermove","click","wheel"])window.addEventListener(event,()=>dirty=true)
let active=true
function frame(t){
 requestAnimationFrame(frame)
 if(held)shoot(t)
 if(!playing&&!active&&!dirty&&!loading&&t-last>150)return
 dirty=false;active=!!loading||t-last<150
 let dt=Math.max(0,t-last),k=Math.max(0,1-dt/115),v=loading?Math.min(1,Math.max(0,t-loading)/(playing?1750:1200)):0,q=Math.sin(Math.PI*v)
 if(v===1){loading=0;ammo=30;count();$('span').textContent='Перезарядить'}
 gun.position.set(-.31*k,0+.22*q,0);gun.rotation.set(.46*q,0,.043*k+.13*q)
 mag.position.set(.5*q,-2*q*q,0);mag.rotation.z=.27*q
 flash.visible=dt<57;flash.position.set(parts[1][0].visible?5.68:4.87,.35,0);flash.scale.setScalar(parts[1][0].visible?.21:1)
 if(playing)rangeFrame(t,k,q,v);else r.render(s,cam)
}
requestAnimationFrame(frame)
