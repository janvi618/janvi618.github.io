// Atlas challenges share the walkable shore, Momo's camera and the exploration clock.
import * as T from './three.js'
import {batch} from './scenery.js'

const {PI,sin,cos,hypot,floor,abs,exp}=Math,tau=2*PI
const ink=0x163343,teal=0x19645f,brass=0xb26a30,gold=0xf8b957,wood=0x944f2a,
 bark=0x522f23,cream=0xffedbd,cyan=0x50f4fc,mint=0x88ffc2,coral=0xff7049
const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1),rock=new T.IcosahedronGeometry(1),
 cylinder=new T.CylinderGeometry(1,1,1,16),cone=new T.ConeGeometry(1,1,8)
const vec=(...p)=>new T.Vector3(...p)
const glow=color=>new T.MeshBasicMaterial({color})
function add(g,m,x,y,z){
 g.add(m);m.position.set(x,y,z);return m
}
const node=(g,x=0,y=0,z=0)=>add(g,new T.Group(),x,y,z)
function shape(g,geo,c,x,y,z,w=1,h=w,d=w){
 const m=add(g,new T.Mesh(geo,c.isMaterial?c:new T.MeshLambertMaterial({color:c})),x,y,z)
 m.scale.set(w,h,d);return m
}
const box=(g,...a)=>shape(g,cube,...a)
const ball=(g,...a)=>shape(g,orb,...a)
const drum=(g,c,x,y,z,r,h)=>shape(g,cylinder,c,x,y,z,r,h,r)
const hoop=(g,c,x,y,z,r,t=.04)=>shape(g,new T.TorusGeometry(r,t,6,32),c,x,y,z)
const ring=(...a)=>{const h=hoop(...a);h.rotation.x=-PI/2;return h}
function beam(g,c,a,b,r){
 const v=vec(...a),delta=vec(...b).sub(v),mid=v.addScaledVector(delta,.5)
 const m=drum(g,c,mid.x,mid.y,mid.z,r,delta.length())
 m.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());return m
}
function sign(g,title,y,z,w,h){
 box(g,bark,0,y,z,w+.12,h+.12,.14)
 box(g,gold,0,y,z+.075,w+.04,h+.04,.03)
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w)
 const c=cv.getContext('2d')
 if(!c)return
 c.fillStyle='#173945';c.fillRect(0,0,512,cv.height)
 c.font='bold '+cv.height*.78+'px Georgia,serif';c.fillStyle='#fff4d1'
 c.textAlign='center';c.textBaseline='middle';c.fillText(title,256,cv.height*.53,470)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 shape(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),0,y,z+.094)
}
const validList=(a,n,limit)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<limit)
export function outdoors(i,ctx){
 const key=['signal','echoes',null,'valves','trail'][i]
 let done=false
 const save=value=>{ctx.memory[key]=value;ctx.save()}
 const win=()=>{
  if(done)return
  done=true
  delete ctx.memory[key];ctx.save();ctx.win()
 }
 const play=[radio,keep,null,garden,pass][i]
 play(ctx,ctx.memory[key],save,win)
}

// Both receivers pick up the same live signal. Only a nearby dish can change its setting.
function radio(ctx,state,save,win){
 const values=validList(state,2,8)?state.slice():[1,6],targets=[3,3]
 let help=false
 const wave=(t,hz,phase)=>.46*sin(tau*(hz*t+phase/8))
 const stations=[-1,1].map((side,i)=>{
  const x=side*10,z=-10.4,base=node(ctx.root,x,0,z),body=node(base)
  base.rotation.y=-side*1.45
  drum(body,ink,0,.13,0,1.68,.26)
  drum(body,brass,0,.27,0,1.56,.1)
  drum(body,teal,0,.35,0,1.45,.1)
  for(const s of [-1,1]){
   beam(body,ink,[s*1.2,.4,.48],[0,3.7,-.2],.095)
   beam(body,gold,[s*1.2,.4,-.48],[0,3.7,-.2],.07)
   drum(body,brass,s*1.2,.42,.48,.16,.16)
  }
  drum(body,ink,0,2,-.2,.16,3.3)
  // The dish has a curved reflector, an enamel rim and a feed suspended over its center.
  const dish=node(base,0,3.48,-.22),bowl=node(dish)
  const profile=Array.from({length:9},(_,k)=>new T.Vector2(k*.17,.008*k*k))
  shape(bowl,new T.LatheGeometry(profile,24),0xe1cfad,0,0,0)
  ring(bowl,teal,0,.515,0,1.36,.09)
  ring(bowl,gold,0,.54,0,1.31,.04)
  for(let j=0;j<3;j++){
   const a=j*tau/3
   beam(bowl,ink,[1.31*sin(a),.52,1.31*cos(a)],[0,1.39,0],.032)
  }
  drum(bowl,brass,0,1.29,0,.15,.34)
  batch(bowl)
  const lamp=glow(coral)
  ball(dish,lamp,0,1.54,0,.164)
  ring(dish,lamp,0,.48,0,1.43,.028)
  const scope=node(body,0,1.97,.73)
  box(scope,ink,0,0,0,3.55,1.49,.31)
  box(scope,gold,0,0,.16,3.41,1.34,.08)
  box(scope,glow(0x092434),0,0,.205,3.28,1.22,.035)
  for(let j=-7;j<=7;j++)box(scope,0x195464,.2*j,0,.226,.011,1.17,.005)
  for(let j=-2;j<=2;j++)box(scope,0x195464,0,.2*j,.226,3.23,.011,.005)
  const reference=glow(cyan)
  for(let j=0;j<=80;j++)shape(scope,rock,reference,3.12*(j/80-.5),wave(j/80,5,3),.247,.036)
  sign(body,i?'PHASE':'FREQUENCY',2.96,.44,2.26,.43)
  const dial=node(base,0,.81,1.04)
  beam(dial,ink,[0,0,-.38],[0,0,0],.426)
  hoop(dial,gold,0,0,0,.385,.062)
  box(dial,cream,0,.192,.038,.092,.31,.075)
  batch(dial);dial.rotation.z=-values[i]*PI/4
  batch(body)
  // A narrow ribbon keeps the waveform legible even on GPUs limited to 1px lines.
  const geometry=new T.PlaneGeometry(1,1,192,1)
  const trace=shape(base,geometry,glow(0xffbc47),0,1.97,1.014)
  const plot=()=>{
   const p=trace.geometry.attributes.position
   for(let j=0;j<=192;j++){
    const t=j/192,y=wave(t,values[0]+2,values[1])
    const angle=Math.atan2(.46*tau*(values[0]+2)*cos(tau*(t*(values[0]+2)+values[1]/8)),3.12)
    for(let row=0;row<2;row++){
     const dy=row?-.022:.022
     p.setXYZ(j+row*193,3.12*(t-.5)-dy*sin(angle),y+dy*cos(angle),0)
    }
   }
   p.needsUpdate=true;trace.geometry.computeBoundingSphere()
  }
  const locked=()=>values[i]===targets[i]
  const spot=ctx.spot({title:i?'Phase':'Frequency',x,z,y:3.32,r:1.65,range:3.55,
   stand:{x:x-3.05*side,z:z+.38},object:base,color:'#ffcb63',action:()=>{
    if(locked())return
    values[i]=(values[i]+1)%8
    stations[i].angle-=PI/4
    save(values);draw()
   }})
  return {spot,dish,lamp,plot,dial,locked,angle:dial.rotation.z,x,z}
 })
 function draw(){
  const labels=[values[0]+2+' Hz',values[1]*45+'°']
  const buttons=[]
  stations.forEach(({plot,spot,lamp,locked},i)=>{
   plot();lamp.color.setHex(locked()?mint:coral)
   spot.rename((i?'Phase ':'Frequency ')+labels[i])
   spot.mark(locked(),!locked())
   if(!locked())buttons.push([i?'Phase +45°':'+1 Hz',()=>ctx.walk(spot)])
  })
  if(!buttons.length)return win()
  buttons.push([help?'Hide hint':'Hint',()=>{help=!help;draw()}])
  const clue=stations[0].locked()?'Frequency locked':values[0]<3?'Too few peaks':'Too many peaks'
  ctx.ui({title:'River Frequency',text:help?'Tune the west dish to 5 Hz and the east dish to 135°. Each dial wraps around.':'Visit both dishes. Turn the dials until the gold wave follows the blue dots.',
   status:labels.join(' · ')+' · '+(stations[1].locked()?'Phase locked':clue),buttons})
 }
 ctx.tick((t,dt)=>stations.forEach(({dish,dial,angle,locked},j)=>{
  dial.rotation.z+=(angle-dial.rotation.z)*(1-exp(-15*dt))
  dish.rotation.x=.77+.1*sin(t*1.2+j)
  dish.rotation.y=locked()?0:.34*sin(t*1.8+j)
 }))
 const first=stations.find(s=>!s.locked())
 if(first)ctx.face(first.x,first.z)
 draw()
}

// Looking south from the beacon, the four towers read left to right.
function keep(ctx,state,save,win){
 const tune=[1,3,0,2,1,0],slate=0x3f4768
 let count=Number.isInteger(state)&&state>=0&&state<tune.length?state:0
 let playing=false,step=-1,time=0,flash=0,mistake=false,help=false
 const towers=[6.8,2.05,-2.05,-6.8].map((x,j)=>{
  const z=abs(x)>4?11.4:10.25,h=abs(x)>4?3.45:4.02
  const tower=node(ctx.root,x,0,z),body=node(tower)
  tower.rotation.y=PI+Math.atan2(x,z+9.7)
  drum(body,slate,0,.19,0,1.48,.38)
  drum(body,0x898699,0,h/2,0,1.13,h)
  for(let k=0;k<4;k++){
   drum(body,k%2?0x6a6c82:0xafa9a9,0,.45+k*.31,0,1.16,.088)
   const trim=node(body);trim.rotation.y=k*PI/2
   box(trim,ink,0,h-1.02,1.07,.89,1.48,.16)
   ball(trim,ink,0,h-.34,1.07,.445,.355,.093)
   box(trim,cream,0,h-1.78,1.11,1.01,.145,.31)
   box(trim,gold,0,h-1,1.24,.065,1.59,.083)
   box(trim,gold,0,h-.7,1.24,.78,.078,.083)
   if(k%2===0)sign(trim,String(j+1),.95,1.18,.76,.73)
  }
  for(const y of [h+.13,h+.44])drum(body,slate,0,y,0,1.35,.19)
  for(let k=0;k<12;k++){
   const a=k*PI/6
   box(body,k%2?0x898699:0xaaa1a5,1.18*sin(a),h+.72,1.18*cos(a),.37,.51,.295).rotation.y=a
  }
  shape(body,cone,0x4e5174,0,h+1.06,0,1.13,1.64,1.13)
  drum(body,brass,0,h+2.23,0,.048,1.14)
  ball(body,gold,0,h+2.86,0,.093)
  batch(body)
  const flag=node(tower,0,h+2.4,0)
  box(flag,0x185eab,.62,0,0,1.2,.72,.05)
  for(const s of [-1,1])box(flag,0xfdfcf0,.62,0,0,1.31,.102,.061).rotation.z=s*.51
  batch(flag)
  const light=node(tower)
  for(let k=0;k<4;k++){
   const f=node(light);f.rotation.y=k*PI/2
   box(f,glow(0xffffff),0,h-1.02,1.17,.72,1.28,.055)
   ball(f,glow(0xffffff),0,h-.38,1.17,.36,.298,.05)
  }
  ring(light,glow(0xffffff),0,h+.28,0,1.32,.093)
  batch(light)
  const halo=ring(tower,glow(gold),0,h+.6,0,1.54,.055)
  const spot=ctx.spot({title:'Tower '+(j+1),x,z,y:h+.66,r:1.42,range:3.1,stand:{x,z:z-2.39},
   object:tower,color:'#d4bbff',action:()=>{
    if(playing)return
    mistake=tune[count]!==j
    if(!mistake){count++;save(count)}
    signal(j,mistake);flash=.66;draw()
   }})
  return {spot,flag,halo,h,glass:light.children[0].material}
 })
 function signal(n,bad=false){
  towers.forEach(({halo,glass,spot},j)=>{
   const col=bad?coral:0xffea70
   glass.color.setHex(n===j?col:0x325d85)
   halo.visible=n===j;halo.material.color.setHex(col)
   spot.mark(false,n===j&&!bad)
  })
 }
 function replay(){
  playing=true;step=-1;time=.63;flash=0;mistake=help=false
  signal(-1);draw()
 }
 function draw(){
  if(count===tune.length)return win()
  const log=tune.slice(0,count).map(x=>x+1).join('  ')
  const status=playing?(step<0?'Watch the windows…':'Flash '+(step+1)+'/6 · Tower '+(tune[step]+1)):
   mistake?'Try beat '+(count+1)+' again. Your earlier steps are safe.':count+'/6 echoes'+(count?' · '+log:'')
  const buttons=playing?[]:[['Replay lights',replay],[help?'Hide hint':'Hint',()=>{help=!help;draw()}]]
  if(help)buttons.push(['Visit '+(tune[count]+1),()=>ctx.walk(towers[tune[count]].spot)])
  ctx.ui({title:'Echoes of the Keep',text:help?'Follow 2, 4, 1, 3, 2, 1. Next up is tower '+(tune[count]+1)+'.':
   playing?'Remember the six flashes. Each window lights up in turn.':'Walk to the towers and light them in the order they flashed.',status,buttons})
 }
 ctx.tick((t,dt)=>{
  towers.forEach(({flag,h,halo},j)=>{
   flag.rotation.y=.49*sin(4*t+j)-.28
   halo.position.y=h+.58+.21*sin(t*6)
  })
  if(playing){
   time-=dt
   if(time<=0){
    step++;time=1.04;playing=step<tune.length
    signal(playing?tune[step]:-1);draw()
   }else if(time<.29&&time+dt>=.29)signal(-1)
  }else if(flash>0&&(flash-=dt)<=0)signal(-1)
 })
 ctx.face(0,10.8)
 if(count){signal(-1);draw()}else replay()
}

// Each rotor sits in the grass. Its two brass mouths and the graph share the same NESW mask.
function garden(ctx,state,save,win){
 const step=3.3,north=-8.45,south=north+step*2
 const directions=[[0,-1],[1,0],[0,1],[-1,0]]
 const inlet=[12,6,12,5,5,5,3,9,3],spin=n=>(n<<1&15)|(n>>3)
 const turns=validList(state,9,4)?state.slice():[3,2,3,1,3,1,2,1,1]
 const route=[0,3,6,7,4,1,2,5,8]
 const bits=inlet.map((n,i)=>{for(let k=0;k<turns[i];k++)n=spin(n);return n})
 const pipes=node(ctx.root),well=node(pipes,-6,0,north),tree=node(pipes,6,0,south)
 const water=glow(cyan),soil=0x6a3924
 for(const [a,b] of [[[-1.7,.22,-13],[-6,.22,-13]],[[-6,.22,-13],[-6,.22,north]],[[-6,.22,north],[-4.95,.22,north]]]){
  beam(pipes,teal,a,b,.195);beam(pipes,water,[a[0],.38,a[2]],[b[0],.38,b[2]],.075)
 }
 ball(pipes,brass,-6,.22,-13,.29)
 drum(well,teal,0,.4,0,.77,.8)
 for(const h of [.19,.65,.83])ring(well,gold,0,h,0,.75,.065)
 drum(well,water,0,.813,0,.705,.048)
 drum(well,brass,0,.98,0,.126,.36)
 ball(well,water,0,1.2,0,.157)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  beam(well,water,[0,1.22,0],[.32*sin(a),1.33,.32*cos(a)],.032)
  beam(well,water,[.32*sin(a),1.33,.32*cos(a)],[.56*sin(a),.82,.56*cos(a)],.033)
 }
 beam(pipes,brass,[4.95,.22,south],[6,.22,south],.208)
 drum(tree,soil,0,.24,0,.91,.48);ring(tree,brass,0,.46,0,.88,.089)
 beam(tree,wood,[0,.46,0],[.04,2.21,0],.11)
 const petals=node(ctx.root,6,2.3,south)
 for(let j=0;j<7;j++){
  const a=j*2.4,h=1.71+.161*j,r=j===6?.09:.75,x=sin(a)*r,z=cos(a)*r
  beam(tree,bark,[0,h-.76,0],[x,h,z],.051)
  ball(tree,0x448938,x,h,z,.45,.24,.4)
  for(let k=0;k<4;k++){
   shape(petals,rock,[0xab66f4,0x8856d9,0xf298ff,0xcf8ef1][k],x+.23*sin(k*1.57),h-2.13+.055*k,z+.19*cos(k*1.57),.44,.34,.42)
  }
 }
 batch(pipes);batch(petals)
 const outlet=beam(ctx.root,glow(soil),[4.95,.39,south],[5.47,.39,south],.085)
 const history=[]
 let focus=0,help=false,wet=new Set()
 const tiles=inlet.map((n,j)=>{
  const x=(j%3-1)*step,z=north+floor(j/3)*step,base=node(ctx.root,x,0,z)
  const rotor=node(base),hardware=node(rotor),flow=node(rotor)
  drum(hardware,0x386460,0,.106,0,.68,.21)
  for(let d=0;d<4;d++){
   if(!(n&1<<d))continue
   const [dx,dz]=directions[d],a=dx*step/2,b=dz*step/2
   beam(hardware,brass,[0,.22,0],[a,.22,b],.218)
   for(const f of [.47,.91])beam(hardware,gold,[f*a,.22,f*b],[(f+.071)*a,.22,(f+.071)*b],.253)
   beam(flow,glow(0xffffff),[0,.411,0],[a,.411,b],.101)
  }
  drum(hardware,ink,0,.39,0,.46,.41)
  ring(hardware,0xce3d3a,0,.674,0,.485,.079)
  for(let n=0;n<3;n++)box(hardware,gold,0,.651,0,.965,.079,.078).rotation.y=n*PI/3
  drum(flow,glow(0xffffff),0,.695,0,.212,.148)
  ring(flow,glow(0xffffff),0,.465,0,.458,.042)
  batch(hardware);batch(flow)
  const pointer=ring(base,glow(cream),0,.077,0,.85,.034)
  const angle=-turns[j]*PI/2;rotor.rotation.y=angle
  const spot=ctx.spot({title:'Valve '+(j+1),x,z,y:1.41,r:.49,range:1.95,
   stand:{x:x+(x>0?-1.13:1.13),z:z-1.09},color:'#73e7ef',action:()=>turn(j,1)})
  return {rotor,pointer,angle,spot,lamp:flow.children[0].material}
 })
 function turn(j,d){
  if(d>0){
   history.push(j)
   if(history.length>64)history.shift()
  }
  focus=j
  turns[j]=(turns[j]+d+4)%4
  bits[j]=d>0?spin(bits[j]):spin(spin(spin(bits[j])))
  tiles[j].angle-=d*PI/2
  save(turns);draw()
 }
 function draw(){
  wet=new Set()
  if(bits[0]&8)wet.add(0)
  for(const j of wet)directions.forEach(([dx,dz],d)=>{
   const x=j%3+dx,z=floor(j/3)+dz,k=x+3*z
   if(x>=0&&x<3&&z>=0&&z<3&&(bits[j]&1<<d)&&(bits[k]&1<<((d+2)%4)))wet.add(k)
  })
  const next=route.find(j=>bits[j]!==inlet[j])
  if(next!=null&&help)focus=next
  tiles.forEach(({lamp,spot,pointer},j)=>{
   pointer.visible=j===focus
   lamp.color.setHex(wet.has(j)?cyan:0x5c3020)
   spot.mark(wet.has(j)&&(j!==8||!!(bits[8]&2)),j===focus)
   spot.rename('Valve '+(j+1)+' · '+['N','E','S','W'].filter((_,d)=>bits[j]&1<<d).join(''))
  })
  if(wet.size===9&&(bits[8]&2)){
   outlet.material.color.setHex(cyan);petals.scale.setScalar(1);return win()
  }
  const buttons=[['Turn '+(focus+1),()=>ctx.walk(tiles[focus].spot)]]
  if(history.length)buttons.push(['Undo',()=>turn(history.pop(),-1)])
  buttons.push([help?'Hide hint':'Hint',()=>{help=!help;draw()}])
  ctx.ui({title:'The Thirsty Garden',
   text:help?'Go down the left, up the middle and down the right. Turn the marked valve until water flows.':'Walk to each valve and turn it clockwise. Carry blue water through all nine to the sapling.',
   status:wet.size===9?'9/9 flowing · Point valve 9 east to the tree.':
    wet.size+'/9 flowing · Valve '+(focus+1)+' opens '+['N','E','S','W'].filter((_,d)=>bits[focus]&1<<d).join(' + '),buttons})
 }
 ctx.tick((t,dt)=>{
  tiles.forEach(({rotor,angle,lamp},j)=>{
   rotor.rotation.y+=(angle-rotor.rotation.y)*(1-exp(-17*dt))
   if(wet.has(j))lamp.color.setRGB(.086,.8+.17*sin(t*5-route.indexOf(j)*1.34),1)
  })
  petals.scale.setScalar(.35+.064*wet.size+.015*sin(3*t))
  petals.rotation.y=.036*sin(1.7*t)
 })
 focus=route.find(j=>bits[j]!==inlet[j])??0
 ctx.face(0,-4)
 draw()
}

// The clock advances by the marked walking time, so exploring between arches is free.
function pass(ctx,state,save,win){
 const routes=[[['Lake',3,1],['Scree',1,3]],[['Grove',2,1],['Gully',1,4]],[['Pass',2,1],['Ridge',1,3]]]
 const chosen=Array.isArray(state)&&state.length<=3&&validList(state,state.length,2)?state.slice():[]
 const snow=0xf2fbff,slate=0x506780
 let help=false,active=[],armed=false
 const arches=routes.map((pair,i)=>pair.map(([name,h,e],j)=>{
  const side=j?1:-1,x=side*[3.28,7.8,6.4][i],z=[-2.4,4.65,12.6][i]
  const arch=node(ctx.root,x,0,z),frame=node(arch),color=j?0xe9682c:0x178d8c
  arch.rotation.y=PI+(i===0?.43:i===1?.31:0)*side
  for(const s of [-1,1]){
   const u=1.68*s
   drum(frame,wood,u,1.71,0,.148,3.42)
   for(let k=0;k<3;k++)shape(frame,rock,k%2?0x849197:slate,u,.27+.295*k,0,.59-.1*k,.35,.475-.064*k)
   for(let k=0;k<4;k++)drum(frame,k%2?cream:color,u,1.32+.222*k,0,.155,.225)
   beam(frame,bark,[u,2.34,0],[u*.58,3.26,0],.107)
   beam(frame,wood,[u*1.22,3.05,0],[0,3.91,0],.18)
   beam(frame,snow,[u*1.23,3.2,0],[0,4.06,0],.102)
   ball(frame,gold,u,3.37,0,.21)
   // A carved trail crest at each post, with terrain matching the route.
   const crest=node(frame,u*1.53,0,-.26)
   if(name==='Grove'){
    drum(crest,bark,0,.55,0,.097,1.1)
    for(let k=0;k<3;k++)shape(crest,cone,k%2?0x246e55:0x194b4b,0,1+k*.55,0,.84-k*.147,1.44,.84-k*.147)
   }else if(name==='Lake'||name==='Gully'){
    ball(crest,0x329ecc,0,.059,0,.795,.063,name==='Lake'?1.46:2.21)
    for(let k=-2;k<=2;k++)ball(crest,snow,.19*sin(k*1.6),.122,k*.469,.33,.016,.046)
    for(let k=-1;k<=1;k++)shape(crest,rock,slate,.59*s,.27,k*.72,.27,.4+.15*k,.38)
   }else{
    for(let k=0;k<4;k++){
     const r=.72-k*.106
     shape(crest,rock,k===3?snow:name==='Scree'?0x956346:slate,.099*sin(2*k),.259+k*.35,0,r,.31,r*.8).rotation.y=k
    }
   }
  }
  beam(frame,bark,[-1.86,3.14,0],[1.86,3.14,0],.153)
  sign(frame,name,3.23,.16,2.31,.568)
  sign(frame,h+'h  /  '+e+' energy',2.722,.14,2.12,.355)
  drum(frame,bark,0,4.36,0,.06,1.21)
  const flag=node(arch,0,4.71,0)
  box(flag,color,.53,0,0,1.06,.51,.053)
  for(let k=0;k<=i;k++)box(flag,cream,.24+k*.279,0,0,.117,.31,.067)
  batch(flag);batch(frame)
  const lamps=node(arch)
  for(const s of [-1,1])drum(lamps,glow(0xffffff),1.68*s,2.31,0,.191,.46)
  ring(lamps,glow(0xffffff),0,.063,0,1.33,.058)
  batch(lamps)
  return {x,z,name,h,e,flag,light:lamps.children[0].material}
 }))
 function choose(i,j){
  if(i!==chosen.length)return
  chosen.push(j);help=false
  save(chosen);advance()
 }
 function undo(all=false){
  if(all)chosen.length=0
  else chosen.pop()
  save(chosen);help=false;advance()
 }
 const inside=({x,z})=>hypot(ctx.player.x-x,ctx.player.z-z)<1.11
 function advance(){
  for(const handle of active)handle.remove()
  active=[]
  const leg=chosen.length
  arches.forEach((pair,i)=>pair.forEach(({light},j)=>light.color.setHex(chosen[i]===j?mint:i===leg?gold:0x526670)))
  if(leg<3){
   const pair=arches[leg]
   armed=!pair.some(inside)
   active=pair.map(({name,x,z,h,e},j)=>ctx.spot({title:name+' · '+h+'h / '+e+' energy',x,z,r:0,y:3.95,
    range:1.17,stand:{x,z},color:j?'#ff9957':'#5eead5',action:()=>choose(leg,j)}))
   ctx.face(abs(ctx.player.x)>2?pair[Number(ctx.player.x>0)].x:0,pair[0].z)
  }
  draw()
 }
 function draw(){
  let hours=0,energy=0
  chosen.forEach((j,i)=>{hours+=arches[i][j].h;energy+=arches[i][j].e})
  const leg=chosen.length
  if(leg===3&&hours<=5&&energy<=5)return win()
  const clock=hours===5?'Noon':hours<5?(7+hours)+' am':(hours-5)+' pm'
  let text='Walk through one arch per leg. Reach the pass by noon using at most 5 energy.'
  const buttons=[]
  if(leg===3){
   text=(hours>5?'The storm arrived '+(hours-5)+'h ago.':'You used '+(energy-5)+' extra energy.')+' Retrace a leg or try a new route.'
   buttons.push(['Undo',()=>undo()],['Restart',()=>undo(true)])
  }else{
   arches[leg].forEach(({name,h,e},j)=>buttons.push([name+' '+h+'h / '+e+'e',()=>ctx.walk(active[j])]))
   if(leg)buttons.push(['Undo',()=>undo()])
  }
  if(buttons.length<3)buttons.push([help?'Hide hint':'Hint',()=>{help=!help;draw()}])
  if(help)text='Take Scree to save two hours. Grove and Pass each cost just one energy.'
  ctx.ui({title:'A Window in the Storm',text,status:(leg===3?'Finish':'Leg '+(leg+1)+'/3')+' · '+clock+' · '+energy+'/5 energy used',buttons})
 }
 ctx.tick(t=>{
  arches.forEach((pair,i)=>pair.forEach(({flag},j)=>flag.rotation.y=.53*sin(t*4+i+j)-.24))
  const leg=chosen.length
  if(leg>=3)return
  const j=arches[leg].findIndex(inside)
  if(j<0)armed=true
  else if(armed)choose(leg,j)
 })
 advance()
}

export {node, shape, box, ball, drum, hoop, ring, beam, glow, sign, rock, cone, cube, orb, cylinder, vec}
