// The five shores of the Lost Atlas. All coordinates share the village's walkable plane.
import * as T from './three.js'
import {batch} from './scenery.js'

const {PI,sin,cos,abs,hypot,floor}=Math,turn=2*PI
const brick=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1),orb=new T.IcosahedronGeometry(1,1)
const pole=new T.CylinderGeometry(1,1,1,10),spire=new T.ConeGeometry(1,1,10)
const ivory=0xffeac2,wood=0x8d4927,bark=0x492c27,gold=0xe7a338,ink=0x1c3241,bronze=0xa96934,roof=0x28465a
const pearl=new T.MeshBasicMaterial({color:0xffe293}),ice=new T.MeshBasicMaterial({color:0x8bf5fa})
const names=['Mississippi River','The northern loch','Bellas Artes','Cubbon Park','Laguna de los Tres']
const solids=new Map()
function group(parent,x=0,y=0,z=0,yaw=0){
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=yaw;parent?.add(g)
 return g
}
function put(p,geo,c,x,y,z,w=1,h=w,d=w){
 if(typeof c==='number'){
  if(!solids.has(c))solids.set(c,new T.MeshLambertMaterial({color:c}))
  c=solids.get(c)
 }
 const m=new T.Mesh(geo,c)
 p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d)
 return m
}
const box=(p,...a)=>put(p,brick,...a),rock=(p,...a)=>put(p,stone,...a),ball=(p,...a)=>put(p,orb,...a)
const cone=(p,...a)=>put(p,spire,...a)
const drum=(p,c,x,y,z,r,h,n=10)=>put(p,n===10?pole:new T.CylinderGeometry(1,1,1,n),c,x,y,z,r,h,r)
const loop=(p,c,x,y,z,r,w=.045)=>put(p,new T.TorusGeometry(r,w,5,22),c,x,y,z)
function line(p,c,a,b,r){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),q=u.clone().lerp(v,.5)
 const m=drum(p,c,q.x,q.y,q.z,r,u.distanceTo(v))
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 return m
}
function texture(w,h,paint,unlit=false){
 if(typeof document==='undefined')return 0xb9b782
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 const ctx=cv.getContext('2d')
 if(!ctx)return 0xb9b782
 paint(ctx)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return unlit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
}
function plaque(p,title,y,z,w=2.4){
 box(p,bark,0,y,z,w+.12,w*.283,.14)
 const art=texture(512,128,c=>{
  c.fillStyle='#163337';c.fillRect(0,0,512,128)
  c.strokeStyle='#f4ba64';c.lineWidth=4;c.strokeRect(6,6,500,116)
  c.textAlign='center';c.fillStyle='#fff3cf';c.font='bold 56px Georgia, serif'
  c.fillText(title,256,82,460)
 },true)
 put(p,new T.PlaneGeometry(w,w*.25),art,0,y,z+.077)
}
export function region(index){
 let seed=39+887*index
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[floor(random()*a.length)]
 const root=group(),map=group(root),obstacles=[],anim=[],occluders=[]
 const block=(x,z,r)=>obstacles.push({x,z,r})
 const [river,loch,market,garden,summit]=names.map((_,i)=>i===index)
 const base=['#9dab51','#658645','#dc9980','#729a49','#9fa19c'][index]
 const trail=['#e4c698','#b29c77','#f1c284','#daac7c','#c6baa9'][index]
 const accent=[0x328882,0x5e5caa,0xe2434e,0xcd4779,0xe86b26][index]
 const cobbles=[0x82674e,0x848688,0xb75b45,0x836547,0x748a91][index]
 function prop(x,z,r,yaw=0){
  const g=group(root,x,0,z,yaw)
  occluders.push({g,r})
  return g
 }
 // Keep moving parts out of the static mesh bake, but hide them along
 // with their landmark when it comes between the camera and Momo.
 const fittings=group(null)
 const left=prop(-9,-4,1.65,.43),right=prop(9,-4,1.65,-.43),test=prop(0,-13,2.32)
 block(-9,-4,1.4);block(9,-4,1.4);block(0,-13,2.3);block(0,18,1.9)
 function ground(c){
  c.scale(32,32);c.translate(24,24)
  c.fillStyle=base;c.fillRect(-24,-24,48,48)
  const dot=(x,z,r,col)=>{c.beginPath();c.arc(x,z,r,0,turn);c.fillStyle=col;c.fill()}
  if(market){
   for(let i=-24;i<24;i++)for(let j=-24;j<24;j++){
    c.fillStyle=pick(['#c57962','#be6b57','#dd8870','#d88966'])
    c.fillRect(i+j%2*.5,j,.964,.964)
   }
  }else for(let j=0;j<3000;j++)dot(random()*48-24,random()*48-24,.16+1.3*random(),pick(['#fffbc319','#ffffe710','#2a401418','#10364614']))
  c.lineCap='round';c.lineJoin='round'
  for(const radius of [3.8,3.47]){
   c.lineWidth=radius;c.strokeStyle=radius>3.5?'#86644b8c':trail
   for(const path of [[[0,17],[0,-13]],[[-9,-4],[0,-13],[9,-4],[0,5],[-9,-4]],[[-9,-4],[9,-4]]]){
    c.beginPath();path.forEach(([x,z])=>c.lineTo(x,z));c.stroke()
   }
  }
  for(const [x,z,r] of [[0,0,3.8],[0,-13,4.3],[-9,-4,3.1],[9,-4,3.1]]){
   dot(x,z,r+.17,'#927154');dot(x,z,r,trail)
   for(let j=0;j<36;j++)dot(x+cos(j*turn/36)*(r-.26),z+sin(j*turn/36)*(r-.26),.09,'#825b466d')
  }
  c.save();c.translate(0,7.7)
  for(const [r,k] of [[2.59,'#945d39'],[2.48,'#e9ba70'],[2.28,'#866540'],[2.24,'#265157'],[2.01,'#fbd788'],[1.95,'#23454d']])dot(0,0,r,k)
  for(let i=0;i<16;i++){
   c.rotate(PI/8)
   c.fillStyle=i%2?'#cf9349':'#ffdf95'
   c.beginPath();c.moveTo(-.17,-.36);c.lineTo(0,-(i%4===0?1.9:i%2?.93:1.38));c.lineTo(.17,-.36);c.closePath();c.fill()
  }
  dot(0,0,.46,'#e8be72');dot(0,0,.32,'#ae492f')
  c.restore()
  for(let j=0;j<28500;j++) {
   c.fillStyle=pick(['#422a2d2c','#fcffc935','#fffae136','#0d242522'])
   c.fillRect(random()*48-24,random()*48-24,.03+random()*.14,.032+random()*.09)
  }
  if(garden||loch||market)for(let j=0;j<620;j++)dot(random()*48-24,random()*48-24,.03+random()*.047,garden?'#dbacffb0':loch?'#de98e997':'#ffe78292')
  for(const {x,z,r} of obstacles){
   const a=r*1.75+.6,shade=c.createRadialGradient(x,z,0,x,z,a)
   shade.addColorStop(0,'#24152b9a');shade.addColorStop(1,'#281a1c00')
   dot(x,z,a,shade)
  }
 }
 // Outer terrain drops away into the shared sea.
 drum(map,cobbles,0,-2.77,0,23.97,5.45,96)
 for(let i=0;i<94;i++){
  const a=i*turn/94
  rock(map,cobbles,23.66*sin(a),-2.55,23.66*cos(a),1.24+random(),2+random()*.78,1.7)
 }
 function tent(p,c){
  const shell=new T.CylinderGeometry(1.66,1.66,2.24,3)
  put(p,shell,c,0,.82,0,1,1,1).rotation.x=-PI/2
  for(const side of [-1,1]){
   line(p,ivory,[0,2.54,1.11],[1.45*side,.05,1.11],.055)
   line(p,wood,[0,2.5,-1.11],[1.45*side,.05,-1.11],.04)
  }
  put(p,new T.CylinderGeometry(1.21,1.21,.09,3),ink,0,.6,1.14).rotation.x=-PI/2
  drum(p,gold,1,.22,1.12,.23,.43)
  drum(p,pearl,1,.61,1.12,.16,.36)
  cone(p,ink,1,.92,1.12,.27,.25,.27)
  box(p,ivory,-.31,.16,1.16,.64,.28,.43)
  box(p,accent,-.31,.16,1.16,.19,.294,.441)
 }
 function table(p,w=2.6,h=.94){
  for(let i=-2;i<=2;i++)box(p,i%2?wood:0xb8793b,0,h,i*.299,w,.17,.29)
  for(const x of [-1,1])for(const z of [-1,1])box(p,bark,x*w*.39,h/2,z*.56,.18,h,.18)
 }
 function stall(p,c){
  table(p)
  for(const x of [-1.28,1.28])drum(p,wood,x,1.52,0,.072,3.04)
  for(let i=-4;i<=4;i++){
   const x=i*.37,k=i%2?ivory:c
   box(p,k,x,3.02,0,.37,.13,2.35).rotation.x=.114
   box(p,k,x,2.79,1.14,.37,.27,.11)
   ball(p,k,x,2.67,1.14,.185,.18,.064)
  }
 }
 function produce(p,x,y,z){
  for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
   const dx=x+(j-1.5)*.31,dz=z+k*.32
   ball(p,[0x9ccc36,0x438121,0xe7422d,0xffa328][j],dx,y,dz,.17,.19,.16)
   rock(p,0x447e35,dx+.05,y+.2,dz,.088,.044,.072)
  }
 }
 function tower(p,x,z,h,r,c,pointed=true){
  drum(p,c,x,h*.5,z,r,h,14)
  for(const y of [h*.12,h*.71,h-.29])drum(p,ivory,x,y,z,r*1.09,.22,14)
  for(let j=0;j<7;j++){
   const a=j*turn/7
   box(p,pearl,x+r*sin(a),h*.52,z+r*cos(a),r*.26,h*.17,.06).rotation.y=a
   if(!pointed)box(p,c,x+.92*r*sin(a),h+.26,z+.92*r*cos(a),r*.47,.67,r*.4).rotation.y=a
  }
  if(pointed){cone(p,roof,x,h+r,z,1.25*r,2.2*r,1.25*r);ball(p,gold,x,h+2.15*r,z,.14*r)}
 }
 if(river){
  tent(left,0xcf5525)
  const bench=group(right,0,0,0)
  for(let i=0;i<4;i++){
   box(bench,wood,0,.69,-.42+i*.24,3,.14,.215)
   box(bench,wood,0,.98+i*.226,-.57-i*.035,3,.193,.128)
  }
  for(const x of [-1.05,1.05]){
   box(bench,ink,x,.37,.12,.135,.75,.11)
   box(bench,ink,x,.86,-.54,.13,1.76,.13).rotation.x=-.144
  }
  box(right,ivory,.42,.83,0,.65,.083,.51).rotation.y=.32
  // The set sits on an old switching cabinet. A rotating antenna carries the radio signal.
  drum(test,ink,0,.14,0,2.24,.28,24);drum(test,gold,0,.31,0,2.11,.12,24)
  box(test,wood,0,1.42,0,3.74,2.17,1.74)
  box(test,gold,0,1.46,.88,3.55,1.9,.07);box(test,ink,0,1.46,.94,3.4,1.73,.06)
  for(let i=-3;i<=3;i++)box(test,bronze,-.76,1.41+i*.18,1.01,1.34,.083,.084)
  box(test,ice,.77,1.91,1.01,1.31,.51,.07)
  for(let j=-4;j<=4;j++)box(test,ink,.77+j*.132,1.98,1.061,.024,.19-.09*(j%2),.034)
  for(const x of [.43,1.18]){
   line(test,gold,[x,1.06,1],[x,1.06,1.29],.25)
   box(test,ink,x,1.14,1.311,.05,.21,.04)
  }
  for(const x of [-1,1])line(test,bronze,[x*1.69,2.51,-.5],[x*.11,7.4,-.5],.09)
  for(let j=0;j<6;j++){
   const u=1.55-j*.222
   line(test,ink,[-u,3+j*.66,-.5],[u-.18,3.66+j*.66,-.5],.052)
   line(test,ink,[u,3+j*.66,-.5],[-u+.18,3.66+j*.66,-.5],.052)
  }
  plaque(test,'River radio',3.15,.15,3.2)
  const aerial=group(fittings,0,7.2,-.5)
  ball(aerial,pearl,0,0,0,.24)
  for(const x of [-1,1])for(let r=1;r<4;r++)put(aerial,new T.TorusGeometry(.46*r,.055,5,15,PI*.51),ice,0,0,0).rotation.z=(x<0?PI:0)-PI*.255
  anim.push(t=>aerial.rotation.y=sin(t*1.59)*.59)
  // A curved run of sandstone arches leading to a grain mill and skyline.
  const bridge=group(map,0,0,-33,-.17)
  for(let i=-4;i<=4;i++){
   const x=i*8.3
   box(bridge,0xc28e63,x-4.15,-1,0,1.44,7,3.44)
   box(bridge,0xb1775b,x,4.05,0,8.32,2.12,3.44)
   for(let j=0;j<11;j++){
    const a=(j+.5)*PI/11
    box(bridge,j%2?0xe1b37b:0xd5a574,x+cos(a)*3.87,sin(a)*3.87,0,1.214,1.23,3.59).rotation.z=a-PI/2
   }
   box(bridge,bark,x,5.8,1.59,8.34,.12,.12)
   for(const u of [-3,0,3])box(bridge,ink,x+u,5.42,1.59,.084,.78,.087)
  }
  for(let j=0;j<16;j++){
   const x=j*5.6-41,h=9+random()*15
   const c=pick([0x4f8087,0x44657b,0x854b39,0x5e6b85])
   box(map,c,x,h/2-2,-53,5.55,h+4,5.3)
   box(map,c,x,h+.66,-53,3,1.45,3.2)
   for(let i=0;i<h-1;i+=1.52)box(map,pick([0x9cc4ca,0xb8d5db,pearl]),x,i,-50.28,4.1,.42,.095)
  }
  for(let i=0;i<6;i++){drum(map,ivory,27+i*2.44,3.4,-18,1.29,15);cone(map,roof,27+i*2.44,11.46,-18,1.41,1.26,1.41)}
  box(map,0xad5332,33,13,-18,11,3,3)
 }else if(loch){
  const scope=group(left,0,1.67,0,-.7)
  for(let i=0;i<3;i++)line(left,bark,[0,1.68,0],[1.15*sin(turn*i/3),0,1.15*cos(turn*i/3)],.088)
  scope.rotation.x=.42
  line(scope,bronze,[0,0,-1.52],[0,0,1.18],.23)
  line(scope,ink,[0,0,-1.53],[0,0,-.54],.33)
  for(const z of [-1.46,-.56,.77,1.07])line(scope,gold,[0,0,z],[0,0,z+.14],z<0?.38:.28)
  line(scope,ice,[0,0,1.21],[0,0,1.26],.196)
  table(right)
  for(let j=0;j<3;j++)box(right,[0x6e3253,gold,0x295757][j],-.55,1.08+.14*j,0,.9,.132,.87).rotation.y=j*.16
  box(right,ivory,.54,1.06,.08,.75,.06,.88)
  drum(right,ink,.29,1.29,-.48,.17,.52)
  line(right,gold,[.29,1.52,-.48],[.75,2.52,-.48],.026)
  rock(right,ivory,.74,2.51,-.48,.165,.49,.053).rotation.z=-.46
  const stones=0x817a78
  box(test,stones,0,1.87,0,3.88,3.71,2.4)
  for(const x of [-1.96,1.96])tower(test,x,-.22,4.8,.63,stones)
  for(let j=0;j<6;j++)box(test,stones,j*.66-1.65,3.97,1,.43,.52,.48)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.87
   box(test,ink,x,2.12,1.22,.68,1.92,.12)
   const pane=box(fittings,pearl,x,2.1,1.32,.48,1.59,.09)
   anim.push(t=>pane.scale.y=1.2+.37*sin(3*t-j*1.4))
  }
  plaque(test,'The beacon',.73,1.3,3.4)
  for(const [x,z,s] of [[-11,-38,1],[37,-12,.68]]){
   const keep=group(map,x,0,z,.31);keep.scale.setScalar(s)
   rock(keep,0x524a52,0,-2,0,17,7,12)
   box(keep,stones,0,6,0,18,8,8)
   box(keep,0xa5988a,1,9,-2,9,11,8)
   for(let i=-3;i<=3;i++)box(keep,pearl,i*2,7,4.1,.56,2,.05)
   for(let i=-2;i<=2;i++)tower(keep,i*4.7,i%2?-1:3,10+random()*5,1.72,stones,!!(i%2))
   tower(keep,.6,1,17.5,2.46,0x96857d)
  }
  // A little visitor breaks the surface beside the return ferry.
  const ness=group(root,23,-3.7,18)
  for(let j=0;j<2;j++)loop(ness,0x337d6e,-j*3.1,-.76,0,1.62,.72)
  line(ness,0x337d6e,[1,-.48,0],[2,3.6,0],.51)
  ball(ness,0x48977e,2.21,3.64,0,1.13,.76,.82)
  ball(ness,pearl,2.3,3.75,.79,.093)
  batch(ness)
  anim.push(t=>{ness.position.y=-3.47+.59*sin(1.49*t);ness.rotation.y=-2.2+.32*cos(.79*t)})
 }else if(market){
  stall(left,0xd83936);produce(left,-.56,1.22,0);produce(left,.62,1.22,0)
  for(const x of [-1.24,1.24])loop(left,ink,x,.5,.6,.47,.077)
  box(right,0xee9130,0,1.92,0,3.24,3.84,1)
  box(right,0x117b99,0,1.6,.53,2.24,3.24,.17)
  for(let i=-2;i<=2;i++)box(right,0x154473,i*.37,1.67,.64,.31,2.86,.08)
  for(const x of [-1.22,1.22]){
   drum(right,ivory,x,1.59,.72,.133,3.19)
   drum(right,0xc54425,x,.38,1,.37,.76)
   rock(right,0x267451,x,1,1,.51,.54,.53)
  }
  ball(right,gold,.65,1.57,.78,.143)
  box(right,ivory,0,3.35,.71,2.94,.21,.32)
  plaque(right,'Doce soles',3.68,.78,2.1)
  stall(test,0xd84455);test.scale.set(1.37,1.14,1.22)
  for(let j=0;j<6;j++)drum(test,j%2?bronze:0xc88228,0,1.08+j*.118,0,.76+j*.057,.127,20)
  loop(test,wood,0,1.7,0,.96,.067)
  produce(test,0,1.84,0)
  plaque(test,'Mercado',3.04,1.32,2.54)
  const flaps=[]
  for(const z of [-9,-17]){
   for(const x of [-15,15]){
    drum(map,bark,x,3.65,z,.082,7.3)
    if(hypot(x,z)<22.3)block(x,z,.15)
   }
   for(let i=-9;i<=9;i++){
    const x=1.56*i,y=5.76+x*x*.007
    line(map,bark,[x-.78,y-x*.011,z],[x+.78,y+x*.011,z],.027)
    const color=pick([0xf7b224,0xe42f63,0x12a793,0x6655b9,ivory])
    const flap=group(root,x,y,z);flaps.push(flap);flap.rotation.z=x*.014
    box(flap,color,0,-.54,0,1.31,1.08,.025)
    box(flap,ivory,0,-.55,.022,.412,.412,.022).rotation.z=PI/4
    for(let k=-2;k<=2;k++)box(flap,color,k*.26,-1.17,0,.183,.183,.02).rotation.z=PI/4
    batch(flap)
   }
  }
  anim.push(t=>flaps.forEach((g,j)=>g.rotation.x=-.24+.22*sin(t*2+j*.51)))
  const palace=group(map,1,0,-36)
  box(palace,ivory,0,2,0,31,12,10)
  box(palace,0xd7ab81,0,5,1,14,9,12)
  for(let j=-8;j<=8;j++){
   const x=j*1.72,z=abs(j)<5?7:5
   box(palace,ink,x,3.5,z,.95,6,.08)
   for(const a of [-1,1])drum(palace,ivory,x+.67*a,4,z+.19,.19,8)
  }
  for(const y of [8.06,8.51,9.04])box(palace,ivory,0,y,1,31,.22,12.4)
  for(const x of [-10.5,0,10.5]){
   const r=x?3.29:6.07
   drum(palace,ivory,x,9.55,0,r,2.38,24)
   for(let j=0;j<7;j++){
    const a=j*PI/14
    drum(palace,j<2?0xb84521:j<4?0xe48625:gold,x,10.82+sin(a)*r,0,r*cos(a),.25+r*.218*cos(a),26)
   }
   drum(palace,0x846041,x,11.32+r,0,.45,1.61)
   ball(palace,gold,x,12.16+r,0,.43)
  }
  for(let j=0;j<15;j++){
   const a=.71+4.8*j/14
   const g=group(map,31*sin(a),0,-31*cos(a),-a)
   const h=6+random()*5
   box(g,pick([0xc75f3f,0xd59b52,0x32998f,0xd7455f,0x4984a4]),0,h/2-2,0,9.3,h+4,6)
   for(const y of [h-2,h-5])for(const x of [-3,-1,1,3]){
    box(g,ink,x,y,3.1,1.12,1.82,.073)
    box(g,ivory,x,y-.92,3.1,1.56,.14,.45)
   }
   box(g,ivory,0,h,0,9.5,.23,6.2)
  }
 }else if(garden){
  stall(left,0x3b927b);plaque(left,'Chai',2.9,1.29,1.75)
  ball(left,0xb9562d,-.54,1.48,0,.61,.52,.57)
  line(left,bronze,[-.31,1.37,0],[.31,1.79,0],.102)
  drum(left,gold,-.54,1.97,0,.31,.13)
  for(let i=0;i<3;i++)drum(left,ivory,.71,1.178,.41*i-.4,.17,.307)
  for(const x of [-1.28,1.28]){
   box(right,0xb45132,x,1.81,0,.52,3.62,.52)
   box(right,ivory,x,3.65,0,.69,.19,.65)
   ball(right,pearl,x,3.97,0,.28)
  }
  for(let i=-4;i<=4;i++){
   const x=i*.237,h=2.04+.66*cos(x*1.4)
   drum(right,ink,x,h/2,0,.054,h)
   cone(right,gold,x,h+.139,0,.11,.32,.11)
  }
  for(const y of [.47,1.84])box(right,ink,0,y,0,2.31,.072,.086)
  plaque(right,'Cubbon Park',3.18,.11,2.29)
  // Brass irrigation engine and its jacaranda.
  drum(test,bronze,0,.27,0,2.14,.54,24);drum(test,0x143f47,0,.6,0,2.03,.22,24)
  drum(test,0x22958a,0,1.75,-.24,1.44,2.21,20)
  for(const y of [.91,1.76,2.78])drum(test,gold,0,y,-.24,1.53,.11,20)
  for(const k of [-1,1]){
   line(test,bronze,[k*1.74,.61,.62],[k*1.74,3.16,.62],.144)
   line(test,bronze,[k*1.74,3.16,.62],[k*.85,3.16,.62],.144)
   ball(test,gold,k*1.74,3.16,.62,.188)
  }
  const valve=group(fittings,0,1.73,1.57)
  loop(valve,0xd74334,0,0,0,.76,.109)
  for(let i=0;i<3;i++)box(valve,gold,0,0,0,1.44,.089,.126).rotation.z=i*PI/3
  ball(valve,pearl,0,0,0,.16);batch(valve);anim.push(t=>valve.rotation.z=t*.56)
  drum(test,bark,0,3.78,0,.16,2)
  for(let j=0;j<13;j++)rock(test,pick([0x9955c6,0x764fba,0xd590ef]),random()*2-1,4.4+random(),random()*2-1,.7,.69,.69)
  // Red neoclassical facade framed by the park's trees.
  const hall=group(map,0,0,-35)
  box(hall,0x9c3525,0,3.4,0,35,14.8,8)
  for(const y of [0,5.44,10.83])box(hall,ivory,0,y,0,36,.41,9)
  for(let j=-7;j<=7;j++){
   const x=2.29*j
   for(let y of [2.38,7.82]){
    box(hall,0x421e24,x,y,4.05,1.41,3.5,.13)
    drum(hall,0xe68c5a,x+1.08,y,4.39,.29,5.35)
    box(hall,ivory,x+1.08,y+2.5,4.39,.84,.29,.86)
   }
  }
  for(const k of [-1,1])box(hall,0x9e3727,3.5*k,12.64,4.22,8.2,.68,2.28).rotation.z=-.431*k
  const ped=new T.CylinderGeometry(4.5,4.5,2.1,3)
  put(hall,ped,0xe28853,0,11.63,4,1.68,1,.68).rotation.x=-PI/2
  ball(hall,ivory,0,12.33,5.23,.71,.71,.16)
 }else if(summit){
  tent(left,0xea581c)
  for(let j=0;j<7;j++){
   const r=1.22-.14*j
   rock(right,pick([0x5a5f6e,0x827c77,0x856a5d]),random()*.24-.12,.28+j*.42,0,r,.39,r*.72).rotation.y=j
  }
  drum(right,wood,0,3.45,0,.053,2.59);box(right,0xf4641f,.41,4.31,0,.85,.52,.058)
  for(let j=0;j<6;j++){
   const w=2.33-j*.319
   rock(test,j<4?0x577080:0xe7f6fa,.16*sin(j),.36+j*.51,0,w,.797,w*.71)
  }
  drum(test,bark,0,4,0,.078,2.8)
  for(let j=0;j<3;j++){
   const sign=group(test,0,4.87-.59*j,.15,(j%2?.52:-.52))
   plaque(sign,['Cumbre','Laguna','Refugio'][j],0,.12,2.04)
  }
  const ribbon=box(fittings,0xff6621,.64,5.44,0,1.33,.47,.083)
  anim.push(t=>ribbon.rotation.y=.37*sin(t*3.6))
 }
 // The ferry is moored off the end of a low landing, clear of the arrival camera.
 const landing=prop(0,18,1.9,PI)
 for(let j=0;j<=17;j++)box(landing,j%2?wood:0xbd8142,0,.116,1.38-j*.425,3.6,.26,.401)
 for(const k of [-1,1])for(const z of [1,-1.52,-4.26]){
  drum(landing,bark,k*1.63,.45,z,.136,1.26)
  drum(landing,gold,k*1.63,.913,z,.156,.113)
 }
 plaque(landing,'Harbor',.75,1.14,2.46)
 const skiff=group(root,0,-2.46,27.36,.09)
 for(let j=0;j<4;j++){
  const q=drum(skiff,[ink,wood,accent,ivory][j],0,j*.34,0,1,.36,22)
  q.scale.set(3.63+j*.29,.36,1.43+j*.18)
 }
 box(skiff,wood,0,4,0,.144,8,.144)
 box(skiff,wood,0,7.13,0,6.56,.128,.152)
 for(let j=-2;j<=2;j++)box(skiff,j%2?ivory:accent,j*1.16,5.08,.105,1.16,3.86,.055)
 box(skiff,accent,-.75,7.79,0,1.5,.62,.046)
 batch(skiff)
 anim.push(t=>{skiff.position.y=-2.45+.153*sin(t*1.24);skiff.rotation.z=.047*sin(t)})
 const colors=river?[0xd55b23,0xfbb942,0xcb4225,0x589345]:garden?[0x7343a6,0x9158c7,0xae76dc,0x578e35]:market?[0x4d943c,0x3e8367,0xb26ddc]:[0x19504a,0x235f49,0x396941]
 function tree(x,z,s,low=false){
  const g=low?group(map,x,0,z):prop(x,z,1.47*s);g.scale.setScalar(s)
  const c=pick(colors)
  if(!low)block(x,z,.33*s)
  if(summit||loch){
   drum(g,wood,0,1.46,0,.157,2.99)
   for(let j=0;j<4;j++){
    const size=1.62-.27*j
    cone(g,colors[j%3]||c,0,2.04+j*1.05,0,size,2.88,size)
    if(summit)cone(g,0xdfe6e3,0,2.5+j*1.05,0,size*.73,2.1,size*.73)
   }
  }else{
   drum(g,bark,0,1.74,0,.201,3.57)
   for(let j=0;j<6;j++){
    const a=j*2.4,dx=j?1.39*sin(a):0,dz=j?1.39*cos(a):0,h=j?3.61+random():5.39
    line(g,wood,[0,1.84,0],[dx,h,dz],.108)
    for(let n=0;n<3;n++)rock(g,n===2&&random()>.52?pick(colors):c,dx+random()-.5,h+random()-.43,dz+random()-.5,1.28,1.01,1.29)
   }
  }
 }
 for(const sign of [-1,1]){
  for(const [x,z,s] of [[6,-16,1.02],[15,-8,1.19],[18,1,1.28],[12,9,.91],[9,17,1.18],[4,20,.78]]){
   if(market&&z<0)continue
   tree(sign*x,z,s)
  }
  const post=prop(sign*4.44,7.57,.77,-sign*.31)
  block(sign*4.44,7.57,.28)
  drum(post,ink,0,1.62,0,.098,3.26)
  drum(post,bronze,0,.28,0,.21,.56)
  drum(post,gold,0,2.89,0,.29,.13)
  drum(post,pearl,0,3.27,0,.25,.71)
  cone(post,roof,0,3.85,0,.46,.47,.46)
  if(sign<0)plaque(post,names[index],1.86,.1,2.66)
  else{
   box(post,accent,0,1.75,0,1.26,1.88,.091)
   box(post,ivory,0,1.75,.061,.65,.65,.031).rotation.z=PI/4
   box(post,accent,0,1.75,.094,.4,.4,.03).rotation.z=PI/4
  }
 }
 // Layered geology around the back shore. Jagged snow lines run along triangular facets.
 if(loch||summit||river||garden)for(let j=0;j<27;j++){
  const a=turn*j/27,r=35+random()*9
  if((garden||river)&&cos(a)>.57)continue
  const h=summit?9+random()*6:loch?5+random()*11:4+random()*4
  rock(map,summit?0x667e87:loch?0x54774c:0x3a7554,r*sin(a),-4,-r*cos(a),12,h,9).rotation.y=a
 }
 if(summit||loch){
  for(let j=0;j<30;j++){
   const a=j*turn/30,r=47+random()*9
   const h=(summit?14:7)+random()*(summit?16:9)
   peak(sin(a)*r,-cos(a)*r,h,summit?9:14)
  }
  if(summit)for(let j=-4;j<=4;j++)peak(j*4,-33-abs(j),20-abs(j)*2.8+random()*2.91,4.6)
 }
 function peak(x,z,h,r){
  const top=[x+r*(random()-.5),h,z+r*(random()-.5)]
  const vertices=[],colors=[]
  function tri(a,b,c,tint){
   const col=new T.Color(tint)
   vertices.push(...a,...b,...c)
   for(let j=0;j<3;j++)colors.push(col.r,col.g,col.b)
  }
  const rings=Array.from({length:11},(_,i)=>{
   const a=turn*i/11,R=r*(1+random()*.59)
   const foot=[x+R*cos(a),-4,z+R*sin(a)]
   const k=summit?.27+random()*.33:.11+random()*.24
   const snow=top.map((v,l)=>v+(foot[l]-v)*k)
   return {foot,snow}
  })
  for(let j=0;j<11;j++){
   const a=rings[j],b=rings[(j+1)%11],tint=pick([0x586179,0x676b79,0x6b7485,0x52596b,0x867983])
   tri(a.foot,a.snow,b.foot,tint);tri(b.foot,a.snow,b.snow,tint)
   tri(a.snow,top,b.snow,pick([0xf1ede5,0xc6d6e2,0xebfcff]))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  put(map,geo,0xffffff,0,0,0)
 }
 if(garden||river)for(let j=0;j<34;j++){
  const a=j*turn/34
  if(cos(a)>.75)continue
  tree(28*sin(a),-28*cos(a),1.03+random()*1.17,true)
 }
 // Small banks of flowers and grasses edge the paths without blocking Momo.
 for(let j=0;j<394;j++){
  const x=(random()-.5)*46,z=(random()-.5)*46,r=hypot(x,z)
  if(r>23.65||abs(x)<2.76||abs(z+4)<2.33||abs(abs(x)+z-5)<2.77||abs(abs(x)-z-13)<2.78||market&&r<13)continue
  if(summit||loch&&random()<.32){
   rock(map,pick([0x566d76,0x909aa4,0x8a8377]),x,.035,z,.37,.14+random()*.23,.42).rotation.y=j
  }else{
   rock(map,pick([0x487744,0x6b983b,0x487c2f]),x,.09,z,.49,.41,.48)
   for(let i=0;i<3;i++)rock(map,pick(loch?[0xe28ddd,0xb145aa,ivory]:garden?[0xbe93ee,0xdf9cfd,0xfc9b2c]:[0xfece5f,0xfb8757,0xfbe8b0]),x+random()*.46-.23,.32+random()*.11,z+random()*.46-.23,.133,.148,.135)
  }
 }
 // Drifting petals, sparks and flurries use one draw call.
 const count=summit?362:173,dots=new Float32Array(count*3)
 for(let i=0;i<dots.length;i+=3){dots[i]=random()*41-20.5;dots[i+1]=random()*11;dots[i+2]=random()*41-20.5}
 const drift=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dots,3)),new T.PointsMaterial({color:summit?0xf4fdff:garden?0xffb8f7:0xffce77,size:summit?.069:.054,transparent:true,opacity:.82,depthWrite:false}))
 root.add(drift)
 const start=dots.slice()
 anim.push(t=>{
  for(let i=0;i<dots.length;i+=3){
   dots[i]=start[i]+1.2*sin(t*.69+i)
   dots[i+1]=11-((start[i+1]+t*(summit?1.31:.45))%11)
  }
  drift.geometry.attributes.position.needsUpdate=true
 })
 put(map,new T.CircleGeometry(24,96),texture(1536,1536,ground),0,0,0).rotation.x=-PI/2
 batch(map)
 for(const {g} of occluders)batch(g)
 if(fittings.children.length)test.add(fittings)
 root.name=names[index]
 return {root,obstacles,update(t,player,camera){
  for(const move of anim)move(t)
  if(!player||!camera)return
  const x=camera.x-player.x,z=camera.z-player.z,d=hypot(x,z)
  if(d<.01)return
  for(const {g,r} of occluders){
   const dx=g.position.x-player.x,dz=g.position.z-player.z
   const along=(dx*x+dz*z)/d
   g.visible=along<.15||along>d+r||abs(dx*z-dz*x)>d*r
  }
 }}
}
