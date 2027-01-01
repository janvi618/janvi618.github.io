// Sun on the Ice. The three gauges, animated runoff and pail all use the
// same energy balance. These are illustrative values, not field readings.
import * as T from './three.js'
import {batch} from './scenery.js'
import {node,shape,box,ball,drum,hoop,ring,beam,glow,sign,rock} from './outdoors.js?v=expedition'

const {PI,sin,cos,min}=Math,tau=PI*2
const brass=0xad5d27,gold=0xffb448,ink=0x143341,cream=0xfff3ce,red=0xed4c20
const sky=0x75e0fb,white=0xf2fbff,water=0x00caff
const patches=[
 // name, x, z, reflected units, top, side
 ['Snow',4.7,3.8,8,white,0xd3edfa],
 ['Bare ice',1.19,9.45,5,0x85e7f9,0x38a5d5],
 ['Dusty ice',-4.7,3.8,2,0x494454,0x5e8198]
]
const incident=10,capacity=8,dialZ=-6.25
const runoff=i=>incident-patches[i][3]
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches

// Crevassed blue ice at the head of the valley. Keep the walking surface at
// ground level and the high ridges beyond the boundary of the playable area.
function valley(root){
 const g=node(root)
 for(let j=-12;j<=12;j++){
  const a=j*.106,r=25.2+1.1*sin(4*j)
  if(!j)continue
  const ridge=node(g,r*sin(a),-.56,r*cos(a))
  ridge.rotation.y=a
  for(let k=0;k<3;k++){
   const h=3.5+1.6*cos(8.1*j+5.7*k)+.78*sin(3.4*j)+.4*k
   const crag=node(ridge,k-1,0,k*.88)
   crag.rotation.z=.24*sin(4*j+k)
   const body=new T.CylinderGeometry(.77,1.28,h,5)
   shape(crag,body,[0x408eb6,0x62c4d8,0xabe7fa][k],0,h/2,0)
   shape(crag,rock,0xcaefff,0,h,0,.86,.49,.83)
   shape(crag,rock,white,.05,h+.22,.08,.7,.35,.75)
  }
 }
 // Thin, scalloped aprons of ice and a pair of meltwater channels.
 for(const d of [-1,1]){
  for(let k=0;k<24;k++){
   const z=-11+k*1.16,x=d*(9.9+1.36*cos(k*.4)+.65*sin(k*.85))
   const b=drum(g,k%3?0xb7e7f6:0xd4f0f7,x,.008+k*.0005,z,2.35+.56*cos(k*1.16),.01)
   b.scale.z=2.1
   if(k>8&&k<17)drum(g,0xd6ecf5,x*.64,.019+k*.0007,z,2.58,.009)
   for(let n=0;n<3;n++){
    const r=.14+.1*cos(n+k*2)
    shape(g,rock,n?white:0x86c7df,x+1.3*sin(k+n*4),.034,z+n*.23,r,.075,r*.8)
   }
   if(k)for(const [width,col,y] of [[.355,0x5db5da,.031],[.2,0x137fae,.039],[.076,sky,.044]]){
    const path=i=>[d*(10.2+.73*sin(.64*i)),y,-11+i*1.16]
    const [x1,,z1]=path(k-1),[x2,,z2]=path(k)
    box(g,col,.5*(x1+x2),y,.5*(z1+z2),width*2,.008,Math.hypot(x2-x1,z2-z1)+.11).rotation.y=Math.atan2(x2-x1,z2-z1)
   }
  }
  for(let k=0;k<7;k++){
   const z=-9+k*1.93,dX=d*(5.55+.57*sin(1.1*k))
   ball(g,0xe1f5ff,dX,.017,z,1.2,.042,1.13)
   for(let j=0;j<4;j++)shape(g,rock,j%2?white:0xafddf3,dX+.59*sin(j*2.4),.055,z+.5*cos(j*2.4),.171,.089,.135)
  }
 }
 batch(g)
}

// A bronze time-lapse dial is set into the trail. Running through it never
// starts a test accidentally. Momo must interact here after reading all sites.
function solarDial(root){
 const dial=node(root,0,0,dialZ),base=node(dial)
 drum(base,brass,0,.037,0,1.73,.074)
 drum(base,ink,0,.072,0,1.61,.025)
 for(const r of [1.63,1.4,.84,.43])ring(base,gold,0,.091,0,r,.025)
 for(let k=0;k<24;k++){
  const spoke=node(base);spoke.rotation.y=k*tau/24
  box(spoke,k%3?gold:cream,0,.095,1.28,k%3?.03:.077,.025,k%3?.2:.58)
  if(k%2===0)box(spoke,gold,0,.099,.642,.158,.03,.158).rotation.y=.25*PI
 }
 drum(base,0xff9a1f,0,.098,0,.345,.03)
 batch(base)
 const needle=node(dial)
 box(needle,glow(cream),0,.132,.63,.076,.042,1.18)
 box(needle,glow(gold),0,.142,1.21,.196,.04,.196).rotation.y=PI*.25
 batch(needle)
 const halo=ring(dial,glow(cream),0,.11,0,1.77,.043)
 const sun=node(root)
 const warm=glow(0xffcb2d)
 ball(sun,glow(0xfff6a1),0,0,0,.69)
 hoop(sun,warm,0,0,0,.735,.074)
 for(let i=0;i<12;i++){
  const ray=node(sun);ray.rotation.z=tau*i/12
  shape(ray,rock,warm,0,1.075,0,.081,i%2?.194:.281,.061)
 }
 batch(sun)
 return {needle,halo,sun}
}

// Equal footprints, with a different top layer on each. The ruler stands
// still while the ice, stream and collection cylinder change around it.
function station(root,i){
 const [name,x,z,reflected,top,side]=patches[i]
 const base=node(root,x,0,z),hardware=node(base),ice=node(base,0,.38,0)
 const yaw=PI+Math.atan2(x,z-dialZ)
 base.rotation.y=yaw
 drum(hardware,0x8dcadf,0,.115,0,2.04,.207)
 drum(hardware,0x185477,0,.232,0,1.82,.052)
 drum(hardware,0x4cd4ec,0,.27,0,1.73,.035)
 for(let k=0;k<14;k++){
  const a=k*tau/14
  shape(hardware,rock,k%2?0xe5fcff:sky,1.75*sin(a),.26,1.75*cos(a),.29,.23+.12*cos(k*3.4),.31)
 }
 // A faceted glacier face with compressed blue strata and an irregular cap.
 for(let k=0;k<7;k++){
  const radius=1.5-.045*k
  shape(ice,new T.CylinderGeometry(radius-.04,radius,.379,9),k<2?0x298cc1:k<4?0x63cfeb:side,0,.185+.37*k,-.155)
 }
 for(let k=0;k<12;k++){
  const a=k*tau/12,h=1.82+.41*sin(k*1.4)
  const shard=node(ice,1.18*sin(a),0,1.18*cos(a)-.155)
  shard.rotation.y=a
  shape(shard,rock,k%2?side:0x64bedb,0,.29+h*.44,.03,.396,h*.55,.281)
  shape(shard,rock,0xe6fcff,0,.49+h*.65,.198,.155,.15,.056).rotation.z=k
  if(k%2===0)shape(shard,rock,0x20759e,0,.51,0,.27,.47,.397)
 }
 drum(ice,top,0,2.576,-.155,1.23,.284)
 for(let j=0;j<20;j++){
  const a=j*2.4,r=j<11?1.013:.571
  shape(ice,rock,i===2&&j%3===1?0x78604f:top,r*sin(a),2.664,r*cos(a)-.155,.356,i===0?.313:.128,.385)
 }
 if(i===2)for(let j=0;j<26;j++){
  const r=.2+.95*(j/26)**.5,a=j*2.4
  shape(ice,rock,j%3===1?0x8c6f54:0x3a2a22,r*sin(a),2.773,r*cos(a)-.155,.099,.045,.095)
 }
 batch(ice)
 ice.children.forEach(m=>m.castShadow=false)
 // Equal light budgets are displayed as ten enamel cells, with reflected
 // units lit on inspection. The fill height of the blue tube is independent.
 for(const d of [-1,1]){
  drum(hardware,ink,d*1.36,1.925,.92,.067,3.64)
  for(const h of [.38,.92,3.21,3.8])drum(hardware,gold,d*1.36,h,.92,.117,.119)
 }
 sign(hardware,name,3.678,.958,2.52,.462)
 box(hardware,ink,0,3.218,.921,2.57,.36,.14)
 const lights=node(base)
 for(let j=0;j<10;j++){
  const u=(j-4.5)*.248
  box(hardware,0x506271,u,3.215,1.002,.196,.216,.042)
  if(j<reflected)box(lights,glow(0xffeb77),u,3.215,1.031,.196,.216,.041)
 }
 batch(lights)
 // Markings on the glass ruler show units of meltwater. A gold band marks 8.
 const tank=node(hardware,-1.21,.37,1.36)
 box(tank,ink,0,.891,0,.66,1.94,.232)
 box(tank,0x245978,0,.889,.116,.509,1.76,.074)
 for(let k=0;k<=8;k++){
  box(tank,k===8?gold:cream,-.233,.074+k*.207,.188,k===8?.405:k%2?.108:.212,.03,.048)
 }
 const level=box(base,glow(water),-1.17,.44,1.54,.39,1,.04)
 const stream=new T.MeshBasicMaterial({color:0x8cfcff,transparent:true,opacity:.8,depthWrite:false})
 const pour=beam(base,stream,[.704,.55,1.61],[.704,1.7,1.61],.09)
 const drops=node(base,.704,.56,1.61)
 for(let k=0;k<7;k++)shape(drops,rock,glow(k%2?sky:white),.208*cos(2.4*k),.04+.13*cos(2.7*k),.21*sin(2.4*k),.041,.063,.044)
 batch(drops)
 drum(hardware,brass,.704,1.06,1.24,.085,1.37)
 beam(hardware,brass,[.704,1.7,.53],[.704,1.7,1.63],.133)
 drum(hardware,gold,.704,1.65,1.63,.146,.139)
 drum(hardware,ink,.704,.337,1.64,.413,.122)
 ring(hardware,gold,.704,.4,1.64,.398,.032)
 batch(hardware)
 const glints=node(base)
 for(let j=0;j<reflected;j++){
  const u=.96*sin(2.4*j+.4),v=.85*cos(2.4*j+.4)-.1
  shape(glints,rock,glow(0xffed93),u,.32*sin(j*2.7),v,.042,.148,.042)
 }
 batch(glints)
 const halo=ring(base,glow(gold),0,.125,0,2.11,.046)
 return {base,ice,level,pour,drops,lights,glints,halo,stand:{x:x+sin(yaw)*3.38,z:z+cos(yaw)*3.38}}
}

function pail(root){
 const p=node(root),body=node(p)
 const taper=new T.CylinderGeometry(.342,.266,.523,16,1,true)
 shape(body,taper,red,0,.271,0)
 drum(body,ink,0,.033,0,.27,.066)
 for(const h of [.09,.426,.532])ring(body,h===.426?cream:gold,0,h,0,.266+.145*h,.032)
 shape(body,new T.TorusGeometry(.341,.032,6,24,PI),ink,0,.451,0)
 box(body,gold,0,.792,0,.26,.074,.081)
 batch(body)
 const fill=drum(p,glow(water),0,.067,0,.255,.027)
 p.traverse(m=>{if(m.isMesh)m.castShadow=false})
 return {p,fill}
}

function lantern(root){
 const lamp=node(root,.74,1.14,.35)
 const light=glow(0xffed83)
 drum(lamp,light,0,0,0,.223,.442)
 for(const y of [-.24,.24]){
  drum(lamp,ink,0,y,0,.294,.091)
  ring(lamp,gold,0,y+.02,0,.294,.017)
 }
 for(let j=0;j<6;j++){
  const a=j*tau/6
  drum(lamp,brass,.219*sin(a),0,.219*cos(a),.027,.463)
 }
 shape(lamp,new T.CylinderGeometry(.103,.311,.21,6),red,0,.377,0)
 hoop(lamp,gold,0,.525,0,.138,.026)
 for(let j=0;j<8;j++){
  const star=node(lamp,.55*cos(j*2.4),.39*sin(j*4.6)+.13,.5*sin(j*2.4))
  shape(star,rock,light,0,0,0,.103,.028,.023)
  shape(star,rock,light,0,0,0,.032,.131,.036)
 }
 return batch(lamp)
}

export function ice(ctx){
 const {root,memory}=ctx
 const prior=memory.albedo||{}
 let guess=Number.isInteger(prior.guess)&&patches[prior.guess]?prior.guess:-1
 let seen=guess<0?0:(prior.seen&7)|(1<<guess)
 let tested=seen===7&&prior.tested===true
 let carrying=tested&&runoff(guess)===capacity&&prior.carrying===true
 let home=carrying&&prior.home===true
 let running=false,progress=tested?1:0,hint=false,complete=false,last=-1
 const lightMotion=!calm()
 const store=()=>{memory.albedo={guess,seen,tested,carrying,home};ctx.save()}
 valley(root)
 const dial=solarDial(root),lamp=lantern(root)
 let view, sun, luz
 const {p,fill}=pail(root)
 const sites=patches.map(([name,x,z],i)=>{
  const site=station(root,i)
  site.spot=ctx.spot({x,z,title:name,y:4.35,r:2.08,range:3.78,stand:site.stand,object:site.base,
   color:['#edfaff','#5fdfff','#d8baa2'][i],action:()=>visit(i)})
  return site
 })
 // The bucket is attached to Momo for the trip home. Reparent it into the
 // field before teardown so the shared cleanup releases it exactly once.
 ctx.dispose(()=>root.add(p))
 function movePail(){
  if(home){root.add(p);p.position.set(.74,.064,.35);p.scale.setScalar(1)}
  else if(guess<0||carrying){
   ctx.dog.add(p);p.position.set(.389,.498,-.059);p.scale.setScalar(.537)
  }else{
   sites[guess].base.add(p);p.position.set(.704,.412,1.64);p.scale.setScalar(1)
  }
  p.rotation.set(0,0,0)
 }
 function visit(i){
  if(running||home||carrying)return
  if(view){
   if(ctx.player.zoom===8.7&&ctx.player.tilt===.145)Object.assign(ctx.player,view)
   view=null
  }
  last=i;hint=false
  if(tested&&runoff(guess)===capacity){
   if(i===guess)carrying=true
  }else{
   if(guess<0||seen===7){
    guess=i;progress=0;tested=false
   }
   seen|=1<<i
  }
  store();movePail();draw()
 }
 function start(){
  if(running||carrying||seen!==7)return
  if(!view)view={zoom:ctx.player.zoom,tilt:ctx.player.tilt}
  ctx.player.zoom=8.7;ctx.player.tilt=.145
  ctx.face(0,5.8)
  running=true;tested=false;progress=0;hint=false
  store();draw()
 }
 function deliver(){
  if(!carrying||home||running)return
  home=true;store();movePail();draw()
 }
 function finish(){
  if(!home||complete)return
  complete=true
  delete memory.albedo
  ctx.win()
 }
 function draw(){
  const chosen=patches[guess]?.[0],full=tested&&runoff(guess)===capacity
  const visited=sites.filter((s,i)=>seen&1<<i).length
  const ui=(title,status,text,buttons=[])=>ctx.ui({title,status,text,buttons})
  const help=[hint?'Close hint':'Hint',()=>{hint=!hint;draw()}]
  const readouts=patches.map(([name,,,r],i)=>name+' '+(tested?runoff(i):seen&1<<i?r:'?')).join(' · ')
  const go=i=>()=>ctx.walk(sites[i].spot)
  const choices=patches.map(([name],i)=>[name,go(i)])
  const launch=['Run the dial',()=>{if(sun)ctx.walk(sun)},'primary']
  const needDial=seen===7&&!tested&&!running
  sites.forEach(({spot,lights,halo},i)=>{
   const scanned=!!(seen&1<<i)
   lights.visible=scanned
   halo.visible=guess===i&&!carrying
   spot.rename(patches[i][0]+(carrying?'':tested?' · '+runoff(i)+' melt':scanned?' · '+patches[i][3]+'/10 back':''))
   spot.mark(scanned,!running&&!carrying&&(full?guess===i:!scanned&&!tested))
  })
  // Only active destinations get marker buttons and navigation shortcuts.
  if(needDial||full&&!carrying){
   sun??=ctx.spot({x:0,z:dialZ,title:'Sundial',y:.93,range:1.34,stand:{x:0,z:dialZ},color:'#ffd558',action:start})
   sun.mark(tested,needDial)
  }else if(sun){sun.remove();sun=null}
  if(carrying&&!home){
   luz??=ctx.spot({x:0,z:0,title:'Luz',y:2.51,range:2.82,stand:{x:0,z:2.27},color:'#f4af76',action:deliver})
   luz.mark(false,true)
  }else if(luz){luz.remove();luz=null}
  dial.halo.visible=needDial
  lamp.visible=home
  if(home)return ui('Luz’s lantern','8/8 · Pail delivered','“That dust lowered the albedo, the share of sunlight reflected. Dusty ice absorbed 8 units to snow’s 2. Four times the meltwater in our model!”',[['Finish',finish,'primary']])
  if(carrying)return ui('A careful trot','8/8 · Pail collected','Bring the meltwater to Luz in the valley. Keep those paws dry.',[['Return to Luz',()=>ctx.walk(luz),'primary']])
  if(running)return ui('Time-lapse','10 light units each · Same time','Watch the ice shrink and the blue gauges rise. All three start at their melting point. Only absorbed sunlight drives this model.',[['See results',()=>advance(1)]])
  if(tested){
   const status=chosen+' · '+runoff(guess)+'/8 in the pail'
   if(full)return ui('A full pail',status,'Meltwater · '+readouts+'. Dusty ice reflected just 2 of 10 light units. Fetch your pail there.',[['Fetch pail',go(guess),'primary'],['Watch again',launch[1]]])
   return ui('A few drops short',status,'Meltwater · '+readouts+'. Move the pail to the patch with the most meltwater. Then run the dial again.',choices)
  }
  if(guess<0)return ui('Sun on the Ice','Luz needs 8 units of meltwater.',hint?'Dark dust can make ice reflect less sunlight. Look for the darkest surface.':'Which patch will melt most in equal sunlight? Walk there first to set down the pail.',[...choices,help])
  const fact=last<0?'':patches[last][0]+' reflects '+patches[last][3]+' of 10 light units. '
  if(seen!==7)return ui('Read the gauges',visited+'/3 checked · Pail on '+chosen,
   hint?'Gold bars show light bouncing back. Visit each remaining patch to compare.':fact+'Check the other gauges. The pail stays put.',[...choices.filter((_,i)=>!(seen&1<<i)),help])
  return ui('Ready for sunlight','Pail on '+chosen+' · 3/3 checked',
   hint?'Fewer gold bars mean more energy for melting. Select a patch to move your pail.':'Reflected out of 10 · '+readouts+'. Tap a patch to move the pail or go to the dial to test.',[launch,help])
 }
 function advance(delta){
  if(!running)return
  progress=min(1,progress+delta)
  if(progress===1){
   tested=true;running=false
   store();draw()
  }
 }
 function animate(t){
  if(home&&lightMotion){
   lamp.rotation.y=t;lamp.position.y=1.24+.058*sin(t*3.2)
  }
  dial.needle.rotation.y=progress*tau
  dial.sun.visible=running
  if(running){
   dial.sun.position.set(7*cos(PI*progress),5.1+1.63*sin(PI*progress),13.2)
   dial.sun.rotation.z=progress*PI
  }
  sites.forEach(({ice,level,pour,drops,glints,halo},i)=>{
   const melt=progress*runoff(i)
   ice.scale.y=1-.086*melt
   level.scale.y=.013+.207*melt
   level.position.y=.44+level.scale.y*.5
   pour.visible=running&&progress>.03
   drops.visible=pour.visible
   if(pour.visible){
    pour.scale.x=pour.scale.z=.024+.013*runoff(i)+.011*sin(26*t)
    drops.position.y=(guess===i?.56+.422*melt/capacity:.51)+.056*sin(23*t)
    drops.rotation.y=4*t
   }
   glints.visible=!!(seen&1<<i)&&!tested
   glints.position.y=ice.scale.y*2.8+.98+(lightMotion?.168*sin(t*3+i):0)
   if(lightMotion){
    glints.rotation.y=t*.55
    halo.position.y=.127+.061*sin(t*4)
   }
  })
  const filled=guess<0?0:progress*runoff(guess)/capacity
  fill.visible=filled>.01;fill.position.y=.075+.422*filled
  fill.scale.x=fill.scale.z=.255+.063*filled
  if(lightMotion&&(guess<0||carrying&&!home))p.rotation.x=.15*sin(t*(ctx.player.speed>.1?9:2))
 }
 ctx.tick((t,dt)=>{advance(lightMotion?dt/4.3:1);animate(t)})
 ctx.player.tilt=.181
 movePail();animate(0);ctx.face(0,5.8);draw()
}
