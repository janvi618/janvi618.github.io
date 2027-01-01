// Ewan's loch. The readings are fictional clues, distinct from the real Loch Ness survey.
import * as T from './three.js'
import {batch} from './scenery.js'
import {node,shape,box,ball,drum,hoop,ring,beam,glow,sign,rock,cone} from './outdoors.js?v=expedition'

const {sin,cos,PI,min}=Math,tau=2*PI
const ivory=0xffefc4,gold=0xffb845,slate=0x42526b,ink=0x122e45,cedar=0x914124
const glass=0x6bfee4,coral=0xff7e54,blue=0x176fb5
const readings=[
 // Three sheltered pools face inland, at the edge of the walkable terrain.
 {name:'Control',x:2.7,z:-4.1,trace:'Trout',color:coral},
 {name:'Reed Bay',x:12.95,z:16.65,trace:'Eel + trout',color:0x54b8b1},
 {name:'Boat Pier',x:-12.95,z:16.65,trace:'Trout',color:0xe75637},
 {name:'Cairn Cove',x:-18.95,z:9.4,trace:'Eel',color:0x946edf}
]
const bit=i=>1<<i
const bays=[1,2,3]
const all=15,both=bit(1)|bit(3)
const count=bits=>readings.reduce((n,_,i)=>n+Number(!!(bits&bit(i))),0)

// A miniature brass lantern. The two strands and the glass catch the light as it turns.
function lantern(g){
 drum(g,ink,0,0,0,.42,.23)
 for(const y of [.14,1.06])drum(g,gold,0,y,0,.39,.094)
 for(let j=0;j<4;j++)drum(g,ink,.35*sin(j*PI/2+.81),.61,.35*cos(j*PI/2+.81),.029,.9)
 shape(g,cone,0x275676,0,1.27,0,.49,.38,.49)
 ball(g,gold,0,1.48,0,.084)
}
function strands(g){
 const s=node(g)
 for(let i=0;i<=9;i++){
  const a=tau*i/10,y=.22+i*.085,u=.225*sin(a),v=.225*cos(a)
  ball(s,glow(glass),u,y,v,.047)
  ball(s,glow(0xffd375),-u,y,-v,.047)
  beam(s,glow(ivory),[u,y,v],[-u,y,-v],.013)
 }
 return batch(s)
}
function pool(g,i,color){
 // Pale ripples expand from each float towards an irregular stone rim.
 const shore=node(g)
 const water=drum(shore,0x277fa8,0,.185,0,2.86,.39)
 water.scale.z=3.13
 for(let j=0;j<26;j++){
  const a=j*tau/26,r=2.56+.16*sin(j*5.4),x=r*sin(a),z=(r+.25)*cos(a)
  const h=.21+.36*(.5-.5*cos(a))+.134*sin(j*4.2)
  shape(shore,rock,[0x56727c,0x85959e,0x425168][j%3],x,.32,z,.68,h,.63).rotation.y=j*1.7
  if(j%3===0)ball(shore,0x669252,x,.37+h*.79,z,.42,.14,.39)
  if(j%4===0)for(let k=-1;k<=1;k++){
   const px=x+.15*k,y=.7+h+k*.11
   beam(shore,0x487547,[x,.41,z],[px,y,z],.025)
   ball(shore,k?0xf57ecb:0xd9a9ff,px,y,z,.078,.16,.074)
  }
 }
 if(i===1){
  // Swaying water reflections under two stands of bulrushes.
  for(const side of [-1,1])for(let j=0;j<12;j++){
   const x=side*(1.53+.337*sin(j*6.1)),z=.57*cos(j*2.36)-.8
   const h=1.49+.54*cos(j*2.4)
   beam(shore,0x528c56,[x,.37,z],[x+.23*side,h,z+.17],.032)
   if(j%3)ball(shore,0xa85128,x+.23*side,h,z+.17,.082,.296,.086).rotation.z=-.16*side
   else ball(shore,0x89c863,x,.95,z,.108,.74,.143).rotation.z=.28*side
  }
 }else if(i===2){
  for(let j=0;j<6;j++)box(shore,j%2?cedar:0xb47035,-.61,.55,2.62-j*.28,1.24,.14,.266)
  for(const z of [1.18,2.45])for(const x of [-1.23,.02]){
   drum(shore,ink,x,.45,z,.08,.92)
   drum(shore,gold,x,.83,z,.09,.08)
  }
 }else{
  for(let k=0;k<6;k++){
   const r=.75-k*.093
   shape(shore,rock,[slate,0xd5dce1,0x738b8f][k%3],-1.49+sin(k*3)*.22,.64+k*.28,-1.05,r,.226,r*.95).rotation.y=k
  }
  // A few tufts of flowering heather at the foot of the cairn.
  for(let j=0;j<11;j++)ball(shore,j%2?0xe276da:0xb14ee0,-1.72+.36*sin(j*2),.72+.15*sin(j),-.55+.4*cos(j),.16,.34,.14)
 }
 batch(shore)
 const sparkle=new T.CircleGeometry(1,50),p=sparkle.attributes.position
 const surface=shape(g,sparkle,new T.MeshBasicMaterial({vertexColors:true}),0,.46,0,2.54,2.72,1)
 surface.rotation.x=-PI/2
 const tint=new T.Float32BufferAttribute(new Float32Array(3*p.count),3)
 sparkle.setAttribute('color',tint)
 tint.setXYZ(0,.009,.105,.23)
 for(let j=1;j<p.count;j++)tint.setXYZ(j,.031,.53,.57)
 const waves=[0,1,2].map(k=>ring(g,glow(k===1?0xd1ffec:0x6fe5de),0,.51,0,1,.014))
 const boat=i===2?node(g,1.28,.53,-.67):null
 if(boat){
  for(const [h,r,c] of [[.02,.88,ink],[.17,1,color],[.26,1.08,ivory],[.29,.99,cedar]]){
   const plank=drum(boat,c,0,h,0,r,.125)
   plank.scale.x=r*.453
  }
  for(const z of [-.54,0,.54])box(boat,ivory,0,.38,z,.81,.084,.17)
  for(const x of [-1,1])beam(boat,0xdd9936,[0,.43,.27],[x*.76,.29,-.71],.044)
  batch(boat);boat.rotation.y=.31
 }
 return t=>{
  t+=i*.69
  for(let j=1;j<p.count;j++)p.setZ(j,.032*sin(t*2.3+j*.5)+.02*cos(t*1.9+j*.77))
  p.needsUpdate=true
  waves.forEach((m,j)=>{
   const r=((t*.39+j/3)%1)*1.77+.34
   m.scale.set(r,r*.85,1)
   m.position.y=.51+.016*sin(t*2+j)
  })
  if(boat){boat.position.y=.54+.048*sin(2*t);boat.rotation.z=.074*cos(2.2*t)}
 }
}
function site(ctx,i){
 const {x,z,trace,color}=readings[i],bay=i!==0
 const group=node(ctx.root,x,0,z),body=node(group)
 const yaw=bay?Math.atan2(-x,-z):Math.atan2(-x,-9.7-z)
 group.rotation.y=yaw
 const ripple=bay?pool(group,i,color):null
 if(!bay){
  // Sealed reference lantern on a carved pedestal, close to the crossroads.
  for(const [y,r,c] of [[.12,1.13,slate],[.29,1,gold],[.58,.83,ink],[.88,1,slate],[1,1.06,gold]])drum(body,c,0,y,0,r,.2+(y===.58?.43:0))
  for(let j=0;j<12;j++)box(body,gold,.83*sin(j*PI/6),.56,.83*cos(j*PI/6),.1,.46,.11)
  for(const s of [-1,1]){
   beam(body,cedar,[s*.82,1,0],[s*.82,2.59,0],.065)
   for(const y of [1.17,1.91,2.42])drum(body,gold,s*.82,y,0,.092,.111)
  }
  hoop(body,gold,0,1.98,0,.92,.055)
  sign(body,'Control',.62,.9,1.64,.41)
 }else{
  // A striped float and a physical flag pole, all visible from the far shore.
  drum(body,cedar,1.79,1.86,.47,.063,3.67)
  for(const y of [1,2.91,3.58])drum(body,gold,1.79,y,.47,.092,.105)
  ball(body,ivory,1.79,3.74,.47,.105)
 }
 batch(body)
 const buoy=node(group,0,1.1,0)
 if(bay){
  for(let j=0;j<4;j++)drum(buoy,j%2?ivory:color,0,-.58+j*.14,0,.71-.07*j,.15)
  ring(buoy,gold,0,-.48,0,.721,.048)
 }
 lantern(buoy);batch(buoy)
 const dna=strands(buoy)
 const halo=hoop(buoy,glow(gold),0,.62,0,.68,.044)
 const panel=node(group)
 sign(panel,trace,bay?1.53:1.52,bay?1.25:1.03,2.13,.47);batch(panel)
 const flag=node(group,1.79,3.14,.47)
 let raised=0
 if(bay){
  box(flag,blue,-.71,0,0,1.42,.79,.05)
  for(const s of [-1,1])box(flag,ivory,-.71,0,0,1.55,.118,.059).rotation.z=s*.51
  batch(flag)
 }
 return {group,stand:{x:x+(bay?3.84:2.45)*sin(yaw),z:z+(bay?3.84:2.45)*cos(yaw)},
  update(read,flagged){
   panel.visible=read
   halo.material.color.setHex(read?glass:gold)
   flag.visible=flagged
  },
  tick(t,dt){
   ripple?.(t)
   dna.rotation.y=t*1.3+i
   halo.rotation.y=.45*sin(2*t+i)
   if(bay){
    buoy.position.y=1.16+.084*cos(t*2.1+i)
    buoy.rotation.z=.062*sin(t*1.54+i)
    if(flag.visible){
     raised=min(1,raised+dt*1.45)
     flag.position.y=3.14-1.88*(1-raised)**2
     flag.scale.x=.23+.77*raised
    }
    flag.rotation.y=.42*sin(t*4+i)-.25
   }
  }}
}

// A moving constellation against the keep is a reward for the report, not a sighting.
function constellation(ctx){
 const sky=node(ctx.root,0,2.4,-11.38),head=node(sky)
 const stars=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),glow(0xffffff),27)
 stars.frustumCulled=false
 const point=new T.Object3D()
 for(let i=0;i<stars.count;i++)stars.setColorAt(i,new T.Color(i%4?glass:ivory))
 sky.add(stars)
 ball(head,glow(glass),.11,0,0,.36,.213,.196)
 for(const side of [-1,1]){
  ball(head,ink,.23,.054,side*.159,.06)
  ball(head,glow(0xfff3bd),.244,.077,side*.203,.021)
  ball(head,glow(gold),-.18,-.08,side*.14,.22,.07,.078).rotation.z=.46
 }
 batch(head)
 const shimmer=node(sky)
 for(let j=0;j<21;j++){
  const a=tau*j/21
  shape(shimmer,rock,glow(j%2?ivory:glass),2.7*cos(a),1.25*sin(a),-.15,.044,.089,.044)
 }
 batch(shimmer)
 sky.visible=false
 return {show(){sky.visible=true},tick(t){
  if(!sky.visible)return
  for(let i=0;i<stars.count;i++){
   const u=i/26
   point.position.set(1.9-4.1*u+.215*cos(t*1.35),(.31+u*.42)*sin(t*2.32-8*u),.1*sin(6*u+t))
   if(i===0)head.position.copy(point.position)
   point.scale.setScalar(.135*(1-u)+.026)
   point.updateMatrix()
   stars.setMatrixAt(i,point.matrix)
  }
  stars.instanceMatrix.needsUpdate=true
  head.rotation.z=.39*cos(2.32*t)
  shimmer.scale.setScalar(1+.043*sin(2.3*t))
 }}
}
// Momo carries a brass token for each reading. Return the geometry to the
// field on exit so it is disposed along with the rest of the survey.
function carrier(ctx){
 const rig=node(ctx.dog,0,.67,-.091),casework=node(rig)
 for(const z of [-.17,.11]){
  box(casework,0x694027,0,.16,z,.6,.043,.081)
  box(casework,cedar,0,.19,z,.3,.038,.081)
 }
 for(const side of [-1,1]){
  const x=.285*side
  box(casework,ink,x,-.025,0,.176,.24,.434)
  for(const y of [-.127,.077])box(casework,gold,x,y,0,.183,.034,.46)
  box(casework,cedar,x,.103,0,.18,.07,.45)
  box(casework,gold,x,-.013,-.218,.074,.074,.026).rotation.z=PI/4
 }
 batch(casework)
 const tokens=readings.map(({color},i)=>{
  const c=node(rig,i<2?-.285:.285,.161,i%2?-.099:.099)
  drum(c,gold,0,0,0,.083,.046)
  shape(c,rock,glow(color),0,.089,0,.093,.127,.093)
  ring(c,glow(ivory),0,.09,0,.081,.012)
  return batch(c)
 })
 ctx.dispose(()=>ctx.root.add(rig))
 return {update(bits){tokens.forEach((token,i)=>token.visible=!!(bits&bit(i)))},
  tick(t){rig.position.y=.67+.011*sin(t*4)}}
}

export function loch(ctx){
 const saved=ctx.memory.loch
 const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0
 let seen=valid(saved?.seen,all)
 let flags=seen===all?(valid(saved?.flags,all)&both):0
 let solved=flags===both&&saved?.solved===true
 const save=()=>{ctx.memory.loch={seen,flags,solved};ctx.save()}
 const reward=constellation(ctx),kit=carrier(ctx)
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const sites=readings.map(({name,x,z},i)=>{
  const station=site(ctx,i)
  station.spot=ctx.spot({title:name,x,z,y:i?3.98:3.24,r:i?2.96:1.1,range:i?4.23:2.95,
   stand:station.stand,object:station.group,color:i?'#8ffaff':'#ffc852',action:()=>read(i)})
  return station
 })
 const beacon=ctx.spot({title:'Beacon',x:0,z:-13,y:4.56,range:4.12,stand:{x:0,z:-9.65},color:'#ffcf74',action:arrive})
 const go=i=>()=>ctx.walk(sites[i].spot)
 const report=()=>ctx.walk(beacon)
 const status=()=>solved?'Report ready · 2 flags':seen===all?count(flags)+'/2 flags · Trout in control':count(seen)+'/4 readings · Fictional survey'
 const ui=(title,text,buttons)=>ctx.ui({title,text,status:status(),buttons})
 const pending=()=>sites.findIndex((_,i)=>!(seen&bit(i)))
 const next=()=>bays.find(i=>!(flags&bit(i))&&(both&bit(i)))
 const align=()=>{
  kit.update(seen)
  sites.forEach((s,i)=>{
   const read=!!(seen&bit(i)),done=!!(flags&bit(i)),{name,trace}=readings[i]
   s.update(read,done)
   s.spot.rename(name+(done?' · Flagged':read?' · '+trace:''))
   s.spot.mark(done||read&&(!i||seen!==all),!read&&i===pending())
  })
  beacon.rename(solved?'Ewan’s report':flags===both?'Report at beacon':'Beacon')
  beacon.mark(solved,!solved&&flags===both)
  if(solved)reward.show()
 }
 const hint=['Hint',()=>{
  const i=seen===all?next():pending()
  if(i==null)return ready()
  const tip=seen===all?'The control also shows trout. Look for the pair of bays that share eel DNA. Visit each to raise a flag.':
   'Tap a label or press E at a lantern. The control helps spot a misleading signal. You can check the bays in any order.'
  ui('Ewan’s hint',tip,[[readings[i].name,go(i),'primary'],['Back',()=>draw()]])
 }]
 function draw(message=''){
  if(solved)return finish()
  if(flags===both)return ready()
  if(seen===all){
   const choices=bays.filter(i=>!(flags&bit(i))).map(i=>[readings[i].name,go(i)])
   return ui('Raise two flags',message||'Revisit the two bays that share a signal missing from the control. Tap a bay to plant its flag.',[...choices,['Readings',notes],hint])
  }
  const i=pending()
  const intro=seen?'Check the remaining lanterns for DNA traces.':'Ewan saw a ripple. Was it Nessie? Check the control and collect three water readings. Momo can stay dry.'
  ui('Traces in the Loch',message||intro,
   [[readings[i].name,go(i),'primary'],['Readings',notes],hint])
 }
 function notes(){
  const list=readings.map(({name,trace},i)=>name+' · '+(seen&bit(i)?trace:'unread')).join('. ')
  ui('Water records',list+'.',[['Back',()=>draw()],...(flags===both?[]:[hint])])
 }
 function read(i){
  if(solved)return finish()
  if(flags===both)return ready()
  const {name,trace}=readings[i]
  if(seen!==all){
   seen|=bit(i);save();align()
   const result=name+' · '+trace+' DNA. '
   if(seen===all)return draw(result+'Which two bays share a trace missing from the control? Revisit each to raise a flag.')
   return draw(result+(i?'Keep exploring. Compare the readings with the control.':'This should be blank. The trout signal needs a second look.'))
  }
  if(!i)return draw('The control should be blank. Trout shows up here too. Flag both bays that share a different signal.')
  if(!(both&bit(i)))return draw('Boat Pier only shows trout, just like the control. That result needs checking. Look for a trace missing from the control.')
  if(flags&bit(i))return draw(name+' already has a flag. Find the other bay with an eel trace.')
  flags|=bit(i);save();align()
  draw(name+' flagged. Visit the other bay with the same eel signal.')
 }
 function ready(){
  ui('Back to the beacon','Reed Bay and Cairn Cove both show eel DNA. Carry the records to Ewan’s beacon.',[['Beacon',report,'primary'],['Readings',notes]])
 }
 function arrive(text=''){
  if(solved)return finish()
  if(flags!==both)return draw(seen===all?'The beacon needs two flags. Revisit both bays that share a signal missing from the control.':'Check all four lanterns before reporting to Ewan.')
  const choose=claim=>()=>ctx.walk(beacon,()=>{
   if(claim===0)return arrive('These readings cannot measure an eel’s size. Which claim can Ewan defend?')
   if(claim===2)return arrive('A ripple makes a great story. Which trace did Momo actually find in two bays?')
   solved=true;save();align();finish()
  })
  ui('What can we report?',text||'The control showed trout. What do the two flagged readings support?',[['A giant eel',choose(0)],['Eel DNA',choose(1)],['Nessie spotted',choose(2)]])
 }
 function finish(){
  ui('A trail of stars','Two bays show eel DNA. How big were the eels? The readings can’t tell us. Ewan’s beacon lights up the stone.',
   [['Seal report',()=>ctx.win(),'primary'],['See the lights',report]])
 }
 ctx.tick((t,dt)=>{
  if(still){t=0;dt=1}
  for(const s of sites)s.tick(t,dt)
  kit.tick(t);reward.tick(t)
 })
 align()
 if(flags===both)ctx.face(0,-13)
 else ctx.face(0,7)
 draw()
}
