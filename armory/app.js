import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './box.js'
const $=s=>document.querySelector(s),main=$('main'),r=new T.WebGLRenderer({alpha:true,antialias:true}),s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
main.prepend(r.domElement)
cam.position.z=20
s.add(new T.HemisphereLight(0xfffaff,0xb4a799,1.7))
for(let [x,y,z,k] of [[-4,9,3,3],[1,4,-5,5],[5,-2,2,.75]]){
 let l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);s.add(l)
}
function group(p){let a=new T.Group;p.add(a);return a}
let root=group(s),gun=group(root),p=gun
function mat(color,metalness=.35){return new T.MeshStandardMaterial({color,metalness,roughness:.52})}
const black=mat(0x17181a),steel=mat(0x41444a),body=mat(0x34363a),tan=mat(0xa18a6b,.12),dark=mat(0x090909),edge=mat(0x656467),glass=mat(0x196575)
function mesh(g,m,x,y,z){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a}
function B(x,y,z,w,h,d,m=black,t=0){let a=mesh(new RoundedBoxGeometry(w,h,d,1,.026),m,x,y,z);a.rotation.z=t;return a}
function C(x,y,z,r,h,m=black,axis='x'){let a=mesh(new T.CylinderGeometry(r,r,h,32),m,x,y,z);if(axis==='x')a.rotation.z=1.571;if(axis==='z')a.rotation.x=1.571;return a}
function shape(points,d,m){let a=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));return mesh(new T.ExtrudeGeometry(a,{depth:d,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),m,0,0,-d/2)}
C(-2.51,.35,0,.18,2,steel)
C(-1.85,.35,0,.22,.21)
shape([[-4.55,.56],[-2.65,.56],[-2.65,.06],[-3.13,-.04],[-4.41,-.89],[-4.56,-.88]],.39,tan)
B(-3.62,.39,0,1.96,.41,.58,tan)
B(-4.58,-.16,0,.18,1.56,.62,black,.085)
B(-3.18,-.16,0,.72,.16,.34,black,.39)
for(let j=0;j<13;j++)B(-4.68+j*.009,-.8+j*.105,0,.06,.045,.58,body)
B(-.55,.34,0,2.4,.51,.55,body)
B(-.51,.08,0,2.35,.14,.56,steel)
B(-.99,-.11,0,1.38,.33,.47,body)
shape([[-.4,0],[.64,0],[.57,-.72],[-.35,-.56]],.5,body)
B(.12,-.64,0,1.03,.095,.59,steel,-.15)
B(-1.43,-.92,0,.52,1.45,.46,tan,-.31)
B(-1.64,-1.58,0,.56,.12,.48,black,-.31)
B(-.83,-.69,0,.98,.08,.19,body)
B(-.9,-.45,0,.09,.38,.1,black,-.27)
B(-.9,-.61,0,.18,.07,.1,black,.28)
B(-1.59,.575,0,.44,.09,.85)
for(let sign of [-1,1]){
 let z=sign
 B(-3.97,-.15,z*.199,.77,.23,.024,black,.53)
 B(-3.92,-.13,z*.215,.49,.115,.025,dark,.53)
 B(-3.58,.33,z*.295,1.71,.09,.02,tan)
 for(let j=0;j<13;j++)B(-1.58+j*.026,-1.44+j*.081,z*.232,.4,.023,.02,body,-.31)
 B(-.27,.35,z*.28,1.26,.24,.05,dark)
 B(-.28,.345,z*.312,1.13,.15,.025,edge)
 B(-.67,.35,z*.327,.29,.145,.03,black)
 B(-1.05,.34,z*.32,.24,.33,.15,body,.38)
 C(-.16,.19,z*.31,.038,1.1)
 B(.1,-.28,z*.254,.75,.41,.035,steel)
 for(let [x,y] of [[-.48,-.13],[-1.42,-.07],[.54,-.04],[-3.14,.36],[-1.23,.38]]){
 C(x,y,z*.3,.066,.06,black,'z');C(x,y,z*.333,.035,.01,edge,'z')
 }
 B(-1.14,-.12,z*.295,.31,.095,.088,black,-.29)
}
let mag=group(gun);p=mag
for(let j=0;j<3;j++){
 let x=.14+j*j*.052,y=-.82-j*.45,t=.12+j*.21
 B(x,y,0,.82,.59,.395,black,t)
 for(let z of [-.2,.2])for(let i=-2;i<=2;i++)B(x+i*.145*Math.cos(t),y+i*.145*Math.sin(t),z,.094,.468,.025,body,t)
}
B(.51,-1.98,0,.9,.13,.45,black,.54)
p=gun
C(2.72,.35,0,.108,4.25,steel)
C(.72,.35,0,.34,.33)
B(2.24,.32,0,2.79,.61,.57,tan)
for(let z of [-1,1]){
 for(let y of [.15,.46])for(let i=0;i<9;i++){
 let x=1.05+i*.294
 B(x,y,z*.286,.23,.112,.022,body)
 B(x,y,z*.298,.198,.077,.015,dark)
 }
 B(2.23,.31,z*.294,2.72,.057,.032,tan)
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
part('Глушитель',false)
C(4.81,.35,0,.235,1.64)
for(let j=0;j<9;j++)C(4.04+j*.062,.35,0,.252,.029,steel)
C(5.64,.35,0,.195,.04,body);C(5.67,.35,0,.098,.03,dark)
part('Рукоятка',true)
B(2.12,-.16,0,.67,.22,.5)
C(2.12,-.69,0,.207,.96,tan,'y')
for(let i=0;i<10;i++)C(2.12,-.39-i*.078,0,.219,.039,black,'y')
C(2.12,-1.17,0,.24,.11,body,'y')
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
let dirty=true,zoom=1,pts=new Map(),canvas=r.domElement
function resize(){
 dirty=true;let w=main.clientWidth,h=main.clientHeight
 r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,h)
 let u=Math.max(11.9,5.9*w/h)/zoom
 cam.left=-u/2;cam.right=u/2;cam.top=u*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(main)
function scale(v){zoom=T.MathUtils.clamp(v,.6,3);resize()}
$('#reset').onclick=()=>{root.rotation.set(.16,-.31,-.045,'YXZ');scale(1)}
$('#reset').click()
$('#plus').onclick=()=>scale(zoom*1.2)
$('#minus').onclick=()=>scale(zoom/1.2)
canvas.onwheel=e=>{e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.001))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
canvas.onpointermove=e=>{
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
 if(loading)return
 held=false;loading=performance.now();$('span').textContent='Зарядка…'
 noise(3400,.14,.4);setTimeout(()=>noise(1600,.21,.65),820);setTimeout(()=>noise(3700,.12,.32),1050)
}
function shoot(t){
 if(!ammo||loading||t-last<100)return
 last=t;ammo--;count()
 let quiet=parts[1][0].visible
 noise(quiet?900:6400,.29,quiet?.42:.85);noise(390,.36,1.5)
}
let fire=$('#fire')
fire.onpointerdown=e=>{fire.setPointerCapture(e.pointerId);held=true;shoot(performance.now())}
fire.onlostpointercapture=()=>held=false
fire.onclick=e=>{if(!e.detail)shoot(performance.now())}
$('#reload').onclick=reload
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat){held=true;shoot(performance.now())}}if(e.code==='KeyR'&&!e.repeat)reload()}
window.onkeyup=e=>{if(e.code==='Space')held=false}
window.onblur=()=>held=false
for(let event of ["pointermove","click","wheel"])window.addEventListener(event,()=>dirty=true)
let active=true
function frame(t){
 requestAnimationFrame(frame)
 if(held)shoot(t)
 if(!active&&!dirty&&!loading&&t-last>150)return
 dirty=false;active=!!loading||t-last<150
 let dt=Math.max(0,t-last),k=Math.max(0,1-dt/115),v=loading?Math.min(1,(t-loading)/1200):0,q=Math.sin(Math.PI*v)
 if(v===1){loading=0;ammo=30;count();$('span').textContent='Перезарядить'}
 gun.position.set(-.31*k,-.05+.22*q,0);gun.rotation.set(.46*q,0,.043*k+.13*q)
 mag.position.set(.5*q,-2*q*q,0);mag.rotation.z=.27*q
 flash.visible=dt<57;flash.position.set(parts[1][0].visible?5.68:4.87,.35,0);flash.scale.setScalar(parts[1][0].visible?.21:1)
 r.render(s,cam)
}
requestAnimationFrame(frame)
