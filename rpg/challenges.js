// Five pocket worlds built on the same table. All movement uses the RPG clock.
import * as T from './three.js'
import {batch} from './scenery.js'

const {sin,cos,PI,min,max,abs}=Math, tau=2*PI
const gold=0xf0b052,brass=0xad612e,oak=0x924629,cream=0xffe2a3,ink=0x102532,
      jade=0x195e61,dark=0x081622,sea=0x52ebef,spring=0x9ef7ac,coral=0xff6945
const names=['River Frequency','Echoes of the Keep','A Market in Balance','The Thirsty Garden','A Window in the Storm']
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const v=(...xyz)=>new T.Vector3(...xyz)
const place=(parent,o,x,y,z)=>{parent.add(o);o.position.set(x,y,z);return o}
const node=(parent,x=0,y=0,z=0)=>place(parent,new T.Group(),x,y,z)
const shine=color=>new T.MeshBasicMaterial({color})
const make=(g,geo,c,x,y,z)=>place(g,new T.Mesh(geo,c?.isMaterial?c:new T.MeshLambertMaterial({color:c})),x,y,z)
const box=(g,c,x,y,z,w,h,d)=>make(g,new T.BoxGeometry(w,h,d),c,x,y,z)
const drum=(g,c,x,y,z,r,h,b=r,n=20)=>make(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
const ring=(g,c,x,y,z,r,t=.032)=>{const o=make(g,new T.TorusGeometry(r,t,6,32),c,x,y,z);o.rotation.x=-PI/2;return o}
function egg(g,c,x,y,z,a,b=a,d=a){
 const m=make(g,new T.SphereGeometry(1,12,8),c,x,y,z);m.scale.set(a,b,d);return m
}
function beam(g,c,a,b,r,r2=r){
 const end=v(...b),start=v(...a),axis=end.clone().sub(start),p=start.lerp(end,.5)
 const o=drum(g,c,p.x,p.y,p.z,r2,axis.length(),r,10)
 o.quaternion.setFromUnitVectors(v(0,1,0),axis.normalize());return o
}
function tube(g,c,points,r,n=24){
 const path=new T.CatmullRomCurve3(points.map(p=>v(...p)))
 return make(g,new T.TubeGeometry(path,n,r,7,false),c,0,0,0)
}
function pin(g,x,z,y=.13){
 drum(g,brass,x,y,z,.073,.048)
 drum(g,gold,x,y+.03,z,.054,.026)
 box(g,oak,x,y+.044,z,.067,.009,.011).rotation.y=.65
}

export function challenge(i,ctx){
 let complete=false,help=false,draw
 const submit=(text,status,buttons,hint)=>{
  if(complete)return
  const options=buttons.map(([label,fn,style])=>[label,()=>{if(!complete){help=false;fn()}},style])
  options.push([help?'Hide hint':'Hint',()=>{help=!help;draw()}])
  ctx.ui({title:names[i],text,status:help?hint:status,buttons:options})
 }
 const target=(mesh,fn,label)=>ctx.pick(mesh,()=>{if(!complete){help=false;fn()}},label)
 const win=()=>{if(!complete){complete=true;ctx.win()}}
 const kit={root:ctx.root,submit,win,target,label:(...args)=>ctx.label(...args),tick:fn=>ctx.tick(fn)}
 draw=[radio,castle,basket,water,pass][i](kit)
 draw()
}

// An oscilloscope tilted toward the player. The gold trace is a continuous tube.
function radio({root,submit,win,target,label,tick}){
 const base=node(root),panel=node(base,0,1.19,-.51)
 panel.rotation.x=-.56
 box(base,oak,0,.19,0,4.78,.36,2.42)
 box(base,brass,0,.32,0,4.84,.09,2.46)
 box(base,jade,0,.405,0,4.72,.1,2.38)
 box(panel,ink,0,0,-.05,4.76,1.79,.62)
 box(panel,gold,0,0,.235,4.65,1.68,.102)
 box(panel,jade,0,0,.298,4.53,1.56,.055)
 box(panel,brass,0,0,.34,3.52,1.27,.06)
 box(panel,dark,0,0,.385,3.42,1.17,.055)
 times(19,j=>box(panel,0x184248,(j-9)*.18,0,.417,.008,1.13,.004))
 times(7,j=>box(panel,0x184248,0,(j-3)*.16,.417,3.37,.008,.004))
 for(const sign of [-1,1]){
  times(6,j=>box(panel,ink,sign*2,(j-2.5)*.147,.341,.32,.069,.06))
  for(const y of [-.648,.648])egg(panel,gold,sign*2.07,y,.335,.056)
  beam(base,cream,[sign*2,.67,-.66],[sign*2.64,2.56,-1.22],.03,.015)
  egg(base,coral,sign*2.64,2.56,-1.22,.068)
 }
 const wave=(s,hz,p)=>.412*sin(tau*(s*hz+p/8))
 times(86,j=>egg(panel,shine(sea),3.2*(j/85-.5),wave(j/85,5,3),.445,.025))
 const screen=node(root,0,1.19,-.51);screen.rotation.copy(panel.rotation)
 const line=tube(screen,shine(0xffc55b),[[0,0,0],[1,0,0],[2,0,0]],.024,164)
 // Change only the tube's positions. Its topology and allocations stay constant.
 const plot=(hz,p)=>{
  const attr=line.geometry.attributes.position
  for(let i=0;i<=164;i++){
   const s=i/164,x=3.2*(s-.5),y=wave(s,hz,p),a=Math.atan2(.412*tau*hz*cos(tau*(s*hz+p/8)),3.2)
   for(let k=0;k<=7;k++){
    const b=tau*k/7,d=.023*cos(b)
    attr.setXYZ(i*8+k,x-d*sin(a),y+d*cos(a),.481+.023*sin(b))
   }
  }
  attr.needsUpdate=true;line.geometry.computeBoundingSphere()
 }
 let steps=[1,6],angles=steps.map(n=>-n*PI/4)
 const dials=[-1,1].map((s,i)=>{
  const x=1.19*s
  drum(base,brass,x,.473,.777,.48,.08)
  times(8,j=>{
   const a=j*PI/4
   box(base,cream,x+.427*sin(a),.515,.777-.427*cos(a),.031,.025,.078).rotation.y=-a
  })
  const knob=node(root,x,.52,.777)
  drum(knob,ink,0,.095,0,.36,.18)
  drum(knob,gold,0,.19,0,.315,.054)
  drum(knob,brass,0,.222,0,.235,.025)
  box(knob,shine(0xfff3c9),0,.242,-.19,.048,.033,.23)
  batch(knob);knob.rotation.y=angles[i]
  target(knob,()=>turn(i,1),i?'Advance phase by 45°':'Advance frequency by 1 Hz')
  return knob
 })
 const lamps=[-.16,.16].map(x=>egg(root,shine(coral),x,.54,.75,.083))
 for(const s of [-1,1])pin(base,s*2.13,.94,.46)
 batch(base)
 const turn=(n,dir)=>{
  steps[n]+=dir;angles[n]-=dir*PI/4;draw()
 }
 function draw(){
  const hz=(steps[0]%8+8)%8+2,p=(steps[1]%8+8)%8
  plot(hz,p)
  lamps[0].material.color.setHex(hz===5?spring:coral)
  lamps[1].material.color.setHex(p===3?spring:coral)
  if(hz===5&&p===3){win();return}
  const clue=hz===5?'Frequency locked. Shift the peaks.':hz>5?'Too many peaks.':'Too few peaks.'
  submit('Turn the brass dials to match the gold signal to the blue dots.',
   hz+' Hz · '+p*45+'° · '+clue,
   [['Hz −',()=>turn(0,-1)],['Hz +',()=>turn(0,1)],['Phase −',()=>turn(1,-1)],['Phase +',()=>turn(1,1)]],
   'The ranger marked five peaks and three eighth-turns. Set 5 Hz and 135°.')
 }
 tick((t,dt)=>dials.forEach((m,i)=>m.rotation.y+=(angles[i]-m.rotation.y)*(1-Math.exp(-21*dt))))
 return draw
}

function castle({root,submit,win,target,label,tick}){
 const structure=node(root),slate=0x3a4366,granite=0x89849c,purple=0x5c4672
 box(structure,ink,0,.1,-.21,5.25,.2,2.17)
 box(structure,brass,0,.198,-.21,5.19,.057,2.13)
 box(structure,0x284e69,0,.232,-.21,5.07,.057,2.01)
 box(structure,slate,0,.53,-.57,4.51,.59,.75)
 times(18,j=>box(structure,granite,(j-8.5)*.24,.89,-.36,.146,.177,.215))
 const pattern=[1,3,0,2,1,0],runes=[],panes=[],halos=[],flags=[]
 let sequence=[],playing=false,step=-1,timer=0,flash=0,mistake=false,replayed=false
 function light(n,bad=false){
  panes.forEach((p,i)=>{
   p.color.setHex(i===n?(bad?coral:0xffff9b):0x2f557f)
   halos[i].visible=n===i
   halos[i].material.color.setHex(bad?coral:0xffdb57)
  })
 }
 const towers=times(4,j=>{
  const x=(j-1.5)*1.23,h=[1.39,1.73,1.73,1.39][j]
  const turret=node(root,x,0,-.14),a=node(turret)
  drum(a,granite,0,h/2+.13,0,.457,h-.26,.49,10)
  for(const y of [.34,.54,h-.09,h+.05])drum(a,slate,0,y,0,.51,.09,.51,10)
  drum(a,gold,0,h+.11,0,.49,.055,.49,12)
  drum(a,purple,0,h+.46,0,.025,.71,.588,10)
  drum(a,brass,0,h+.885,0,.021,.318,.021,8)
  egg(a,gold,0,h+1.04,0,.042)
  const flag=node(root,x,h+.965,-.14)
  box(flag,0xe0444e,.148,0,0,.287,.124,.024)
  flags.push(flag)
  const winY=h-.509
  box(a,brass,0,winY,.439,.502,.65,.11)
  egg(a,gold,0,winY+.287,.441,.254,.215,.059)
  box(a,slate,0,winY-.358,.482,.568,.075,.12)
  box(a,cream,0,winY,.555,.027,.542,.026)
  box(a,cream,0,winY+.061,.556,.45,.027,.026)
  batch(a)
  const pane=shine(ink);panes.push(pane)
  box(turret,pane,0,winY,.509,.412,.55,.044)
  egg(turret,pane,0,winY+.255,.506,.205,.172,.024)
  const halo=ring(turret,shine(gold),0,h+.135,0,.59,.042);halos.push(halo)
  target(turret,()=>press(j),'Tower '+(j+1))
  label(String(j+1),x,.44,.83,.44)
  return turret
 })
 box(structure,ink,0,.106,1.394,3.36,.187,.424)
 times(6,j=>{
  const x=(j-2.5)*.506
  ring(structure,brass,x,.214,1.4,.14,.035)
  runes.push(egg(root,shine(ink),x,.224,1.4,.116,.073,.116))
 })
 batch(structure);light(-1)
 function watch(){
  sequence=[];mistake=false;replayed=true;playing=true;step=-1;timer=.15;flash=0
  light(-1);draw()
 }
 function press(n){
  if(playing)return
  mistake=pattern[sequence.length]!==n
  light(n,mistake);flash=.36
  if(!mistake)sequence.push(n)
  draw()
 }
 function draw(){
  runes.forEach((r,i)=>r.material.color.setHex(i<sequence.length?sea:ink))
  if(sequence.length===6){panes.forEach(p=>p.color.setHex(cream));win();return}
  const seen=sequence.length?' · '+sequence.map(i=>i+1).join('  '):''
  const status=playing?(step<0?'Look up at the towers…':'Flash '+(step+1)+' of 6 · Tower '+(pattern[step]+1)):mistake?'Listen for the echo. Try step '+(sequence.length+1)+' again.':sequence.length+' of 6'+seen
  submit('Watch the windows, then tap the four towers in the same six-beat sequence.',status,
   playing?[]:[[replayed?'Replay':'Watch lights',watch,'primary'],...towers.map((_,i)=>['Tower '+(i+1),()=>press(i)])],
   'Read the towers from left to right. The six flashes are 2, 4, 1, 3, 2, 1.')
 }
 tick((t,dt)=>{
  flags.forEach((f,i)=>f.rotation.y=.45*sin(5*t+i)-.25)
  halos.forEach(h=>{h.position.y=h.userData.origin+.072*sin(t*8)})
  if(playing){
   timer-=dt
   if(timer<=0){
    step++;timer=.84
    if(step===6){playing=false;light(-1)}else light(pattern[step])
    draw()
   }else if(timer<.235)light(-1)
  }else if(flash>0&&(flash-=dt)<=0)light(-1)
 })
 halos.forEach(h=>h.userData.origin=h.position.y)
 return draw
}

function basket({root,submit,win,target,label,tick}){
 const goods=[['Guava',12,100],['Avocado',18,400],['Chiles',22,200],['Papaya',15,500]]
 const base=node(root),sides=[0xd72e50,0x147558,0xe97a21,0x3278b8]
 function fruit(g,j){
  const part=node(g)
  if(j===2){
   const pts=[[.1,.24,0],[.095,.094,0],[-.01,-.076,0],[-.226,-.19,0]]
   beam(part,0xc22523,pts[0],pts[1],.089,.128)
   beam(part,0xf74426,pts[1],pts[2],.128,.084)
   beam(part,0xfe4526,pts[2],pts[3],.084,.009)
   egg(part,0x6d9e3b,.105,.249,0,.098,.074,.09)
   beam(part,0x3d812e,[.105,.272,0],[.15,.367,0],.035,.027)
  }else{
   const skin=[0xb8db51,0x346530,0,0x99b937][j],flesh=[0xff746c,0xcbde6b,0,0xff943d][j]
   const s=j===0?.245:.326
   egg(part,skin,0,0,0,.255,s,.185)
   egg(part,flesh,0,0,.079,.216,s*.879,.128)
   if(j===1)egg(part,0x954524,0,-.066,.174,.116,.124,.087)
   else if(j===3){
    egg(part,0x512621,0,0,.197,.091,.171,.026)
    times(8,k=>egg(part,0x211a1e,.047*sin(2*k),.121*cos(k),.217,.024))
   }else{
    egg(part,0xffb876,0,0,.183,.096,.124,.035)
    times(5,k=>egg(part,cream,.063*sin(k*1.257),.069*cos(k*1.257),.206,.022))
   }
   egg(part,0x65a633,.072,s-.005,0,.117,.042,.049).rotation.z=.51
  }
  part.rotation.x=-.64;part.rotation.z=-.22
  return part
 }
 // Paint and cut brass handles into a long woven market basket.
 const carrier=node(base,0,0,.975)
 box(carrier,0x864926,0,.119,0,4.21,.18,1.16)
 for(const s of [-1,1]){
  times(3,k=>{
   box(carrier,k===1?0xca7436:0xf9b763,0,.205+k*.085,s*.556,4.25,.08,.064)
   box(carrier,k===1?0xca7436:0xf9b763,s*2.081,.205+k*.085,0,.063,.08,1.16)
  })
  times(17,k=>box(carrier,k%2?0xaa5e2b:0xe0883e,(k-8)*.247,.277,s*.596,.056,.284,.04))
  tube(carrier,brass,[[s*2.08,.26,-.344],[s*2.33,.68,-.348],[s*2.33,.68,.348],[s*2.08,.26,.344]],.058)
 }
 const slots=times(5,k=>{
  const x=(k-2)*.81
  ring(carrier,gold,x,.218,0,.32)
  drum(carrier,0x703f2f,x,.225,0,.305,.015)
  const choices=goods.map((_,i)=>{
   const item=node(root,x,.55,.976)
   fruit(item,i);batch(item);item.visible=false;return item
  })
  return choices
 })
 const stocks=goods.map(([name,price,grams],i)=>{
  const x=(i-1.5)*1.31
  const tray=node(root,x,0,-.764)
  box(tray,sides[i],0,.276,0,1.237,.537,1.33)
  for(const s of [-1,1]){
   box(tray,gold,0,.547,.62*s,1.232,.087,.067)
   box(tray,brass,s*.57,.557,0,.093,.114,1.35)
  }
  for(const k of [-1,1]){
   const p=fruit(tray,i);p.position.set(k*.242,.745,-.26);p.rotation.z=k*.44
  }
  const p=fruit(tray,i);p.position.set(0,.942,.157);p.scale.setScalar(1.29)
  batch(tray);target(tray,()=>add(i),'Add '+name)
  label(price+' · '+grams+'g',x,.464,.029,1.08)
  return tray
 })
 batch(base)
 let cart=[],age=0
 function add(i){
  if(cart.length===5)return
  cart.push(i);age=0;draw()
 }
 function undo(){if(cart.length)cart.pop();age=2;draw()}
 function draw(){
  const pesos=cart.reduce((s,i)=>s+goods[i][1],0),grams=cart.reduce((s,i)=>s+goods[i][2],0)
  slots.forEach((items,j)=>items.forEach((f,k)=>f.visible=cart[j]===k))
  if(cart.length===5&&pesos===79&&grams<=1300){win();return}
  const buttons=goods.map(([name,peso],j)=>[name+' '+peso,()=>add(j)])
  if(cart.length===5)buttons.length=0
  if(cart.length)buttons.push(['Undo',undo])
  const error=grams>1300?' · Too heavy':pesos>79?' · Over budget':cart.length===5?' · Swap an item':''
  submit('Pack 5 items for exactly 79 pesos and no more than 1,300 g. Tap a crate to add one.',
   cart.length+'/5 · '+pesos+' pesos · '+grams+' g'+error,buttons,
   'One of each adds up to 67 pesos and 1,200 g. Which fruit fills the gap?')
 }
 tick((t,dt)=>{
  age+=dt
  const p=min(1,age*2.58)
  stocks.forEach((s,i)=>s.position.y=i===cart.at(-1)?-.113*sin(Math.PI*p):0)
  cart.forEach((i,j)=>{
   const f=slots[j][i],x=(j-2)*.81
   if(j!==cart.length-1){f.position.set(x,.554,.975);f.rotation.z=0;return}
   f.position.lerpVectors(v(stocks[i].position.x,1.085,-.689),v(x,.554,.975),p)
   f.position.y+=.991*4*p*(1-p);f.rotation.z=(1-p)*1.57
  })
 })
 return draw
}

function water({root,submit,win,target,label,tick}){
 const initial=[12,6,12,5,5,5,3,9,3],rotations=[3,2,3,1,3,1,2,1,1]
 const spin=n=>(n<<1&15)|(n>>3)
 const bits=initial.map((n,i)=>{for(let k=0;k<rotations[i];k++)n=spin(n);return n})
 const scene=node(root),directions=[[0,-1],[1,0],[0,1],[-1,0]]
 box(scene,0x61321b,0,.105,0,3.56,.19,3.56)
 box(scene,gold,0,.224,0,3.54,.062,3.54)
 box(scene,0x143634,0,.275,0,3.44,.065,3.44)
 const well=shine(sea),soil=0x6d4135,clay=0xb45636
 drum(scene,clay,-2.15,.426,-1.095,.494,.844,.345)
 ring(scene,gold,-2.15,.844,-1.095,.486,.048)
 drum(scene,well,-2.15,.845,-1.095,.436,.052)
 tube(scene,well,[[-2.11,.895,-1.095],[-1.83,.855,-1.095],[-1.665,.63,-1.095],[-1.607,.567,-1.095]],.078)
 const pot=node(scene,2.128,0,1.11)
 drum(pot,clay,0,.339,0,.439,.667,.32)
 drum(pot,soil,0,.674,0,.408,.036)
 ring(pot,gold,0,.624,0,.439,.041)
 beam(pot,0x6bb23d,[0,.62,0],[.05,1.402,0],.042)
 for(const s of [-1,1])egg(pot,0x77b43f,s*.163,.993,0,.229,.072,.11).rotation.z=s*.55
 const bloom=node(root,2.174,1.379,1.085)
 times(8,j=>{
  const a=j*PI/4
  egg(bloom,0xff6597,.245*sin(a),.245*cos(a),0,.133,.222,.107).rotation.z=-a
 })
 egg(bloom,0xffd359,0,0,.089,.2,.2,.098)
 bloom.rotation.x=-.623;bloom.scale.setScalar(.42)
 batch(bloom)
 let focus=0,wet=new Set()
 const tiles=initial.map((n,i)=>{
  const x=(i%3-1)*1.095,z=(Math.floor(i/3)-1)*1.095
  const cell=node(root,x,.365,z),valve=node(cell),plaque=node(cell),lit=shine(0x987444)
  box(plaque,0x3b7474,0,.024,0,1.038,.116,1.038)
  for(const s of [-1,1])pin(plaque,.409*s,.405,.086)
  ring(plaque,0x265658,0,.093,0,.459,.028)
  batch(plaque)
  const body=node(valve)
  for(const [j,[dx,dz]] of directions.entries()){
   if(!(n&(1<<j)))continue
   beam(body,brass,[0,.19,0],[.541*dx,.19,.541*dz],.15)
   beam(body,gold,[.377*dx,.19,.377*dz],[.461*dx,.19,.461*dz],.17)
   beam(valve,lit,[0,.319,0],[.551*dx,.319,.551*dz],.073)
  }
  drum(body,gold,0,.182,0,.229,.251)
  batch(body)
  drum(valve,lit,0,.335,0,.146,.105)
  const pointer=ring(cell,shine(cream),0,.117,0,.445,.022)
  valve.rotation.y=-rotations[i]*PI/2
  target(cell,()=>turn(i),'Rotate pipe '+(i+1))
  return {valve,lit,pointer}
 })
 batch(scene)
 const outlet=beam(root,shine(0x816342),[1.632,.64,1.095],[1.951,.734,1.095],.072)
 function turn(i){
  focus=i;bits[i]=spin(bits[i]);rotations[i]++
  connect();draw()
 }
 function connect(){
  wet=new Set()
  if(bits[0]&8)wet.add(0)
  for(const i of wet)directions.forEach(([dx,dz],k)=>{
   const x=i%3+dx,z=Math.floor(i/3)+dz,j=x+3*z
   if(x>=0&&x<3&&z>=0&&z<3&&(bits[i]&(1<<k))&&(bits[j]&(1<<((k+2)%4))))wet.add(j)
  })
  if(wet.size===9&&(bits[8]&2))outlet.material.color.setHex(sea)
 }
 connect()
 function draw(){
  tiles.forEach(({lit,pointer},i)=>{
   lit.color.setHex(wet.has(i)?sea:0x5d362e);pointer.visible=focus===i
  })
  if(wet.size===9&&(bits[8]&2)){win();return}
  const desc=['N','E','S','W'].filter((_,i)=>bits[focus]&(1<<i)).join(' + ')
  const focusBy=d=>{focus=(focus+d+9)%9;draw()}
  submit('Tap each pipe to turn it clockwise. Guide water from the tank through all nine tiles to the flower.',
   wet.size+'/9 watered · Row '+(Math.floor(focus/3)+1)+', column '+(focus%3+1)+' · '+desc,
   [['Previous',()=>focusBy(-1)],['Turn pipe',()=>turn(focus),'primary'],['Next',()=>focusBy(1)]],
   'Start facing west. Go down the left column, up the center and down the right. The last pipe turns east.')
 }
 tick((t,dt)=>{
  tiles.forEach(({valve,lit},i)=>{
   valve.rotation.y+=(-rotations[i]*PI/2-valve.rotation.y)*(1-Math.exp(-20*dt))
   if(wet.has(i))lit.color.setRGB(.058,.764+.185*sin(t*6-i*1.46),.96)
  })
  const open=wet.size===9&&!!(bits[8]&2)
  bloom.scale.setScalar(open?1:.431+.034*wet.size+.022*sin(3*t))
  bloom.rotation.z=.12*sin(1.86*t)
 })
 return draw
}

// A relief of three mountain passes. Each path carries the marker between camps.
function pass({root,submit,win,target,label,tick}){
 const routes=[[['Lake',3,1],['Scree',1,3]],[['Grove',2,1],['Gully',1,4]],[['Pass',2,1],['Ridge',1,3]]]
 const base=node(root),snow=0xf9fcff,slate=0x57697f,points=[-2.47,-.823,.823,2.47]
 const chosen=[null,null,null]
 let leg=0
 box(base,brass,0,.138,0,5.64,.251,3.15)
 box(base,gold,0,.269,0,5.6,.055,3.12)
 box(base,0x315d5b,0,.318,0,5.5,.077,3.041)
 for(const s of [-1,1])for(const j of [-1,1])pin(base,s*2.61,j*1.383,.362)
 function peak(g,x,z,h,s,col){
  drum(g,col,x,.358+h*.5,z,.012,h,s,6)
  drum(g,snow,x,.358+h*.827,z,.01,h*.35,s*.376,6)
 }
 function pine(g,x,z,h){
  drum(g,oak,x,.461,z,.034,.201,.043,7)
  drum(g,0x133d35,x,.48+h*.43,z,0,h,.211,6)
  drum(g,0x4c9664,x,.48+h*.725,z,0,h*.807,.161,6)
 }
 const camps=points.map((x,j)=>{
  drum(base,ink,x,.416,0,.226,.124,.26,8)
  drum(base,gold,x,.487,0,.186,.036,.187,8)
  const bulb=shine(j===0?sea:cream)
  drum(root,bulb,x,.526,0,.149,.067,.149,8)
  return bulb
 })
 beam(base,oak,[2.49,.49,0],[2.49,1.334,0],.028)
 box(base,0xfd6347,2.29,1.22,0,.39,.214,.039)
 const paths=routes.map((pair,i)=>pair.map(([title],j)=>{
  const s=j?1:-1,x=(points[i]+points[i+1])/2,feature=node(root,x,0,0),terrain=node(feature)
  if(i===0&&j===0){
   egg(terrain,0x49afda,0,.365,-.689,.582,.056,.442)
   for(const dx of [-1,1])peak(terrain,.306*dx,-1.147,.471,.265,slate)
  }else if(i===1&&j===0){
   for(let k=0;k<6;k++)pine(terrain,(k%3-1)*.308,-.713-.41*Math.floor(k/3),.322+.139*(k%2))
  }else{
   const rock=j===1?0x96634d:slate
   peak(terrain,-.263,s*.832,.619,.355,rock)
   peak(terrain,.23,s*.906,i===2?.988:.781,.408,rock)
   if(i===1)tube(terrain,0x5caec4,[[-.126,.386,1.291],[.035,.397,.941],[-.095,.388,.663]],.057)
  }
  const coords=[[-.823,.525,0],[-.572,.566,s*.395],[0,.573,s*.513],[.572,.566,s*.395],[.823,.526,0]]
  tube(terrain,ink,coords,.098)
  batch(terrain)
  const lamp=shine(cream)
  tube(feature,lamp,coords.map(([a,b,c])=>[a,b+.063,c]),.044)
  const dot=egg(feature,lamp,0,.659,s*.512,.118)
  const marker=label(title,x,.853,s*(j?1.425:1.237),.982)
  const pick=()=>choose(i,j)
  target(feature,pick,'Leg '+(i+1)+' · '+title)
  if(marker)target(marker,pick,title)
  return {lamp,dot,route:new T.CatmullRomCurve3(coords.map(([a,b,c])=>v(a+x,b+.258,c)))}
 }))
 batch(base)
 const token=node(root,points[0],.831,0)
 drum(token,coral,0,.092,0,.092,.214,.155,10)
 egg(token,cream,0,.247,0,.136)
 for(const s of [-1,1])drum(token,cream,s*.088,.368,0,.004,.119,.068,6)
 batch(token)
 let progress=0,limit=0
 function choose(i,j){
  chosen[i]=j;leg=chosen.indexOf(null)
  if(leg<0)leg=i
  limit=chosen.includes(null)?chosen.indexOf(null):3
  progress=min(progress,i)
  draw()
 }
 function draw(){
  let hours=0,cost=0
  paths.forEach((pair,i)=>{
   if(chosen[i]!==null){hours+=routes[i][chosen[i]][1];cost+=routes[i][chosen[i]][2]}
   pair.forEach(({lamp},j)=>lamp.color.setHex(chosen[i]===j?sea:chosen[i]===null?cream:0x54757a))
  })
  camps.forEach((m,i)=>m.color.setHex(i<=limit?sea:cream))
  if(limit===3&&hours<=5&&cost<=5){win();return}
  const edit=d=>{leg=(leg+d+3)%3;draw()}
  const buttons=routes[leg].map(([name,h,e],j)=>[name+' · '+h+'h / '+e+' energy',()=>choose(leg,j),chosen[leg]===j?'primary':''])
  const time=hours===5?'Noon':hours>5?(hours-5)+' pm':(hours+7)+' am'
  const issue=limit<3?'':hours>5?' · Late by '+(hours-5)+'h':' · Too steep'
  submit('Leave at 7 am. Choose one path per leg to beat the storm by noon with 5 energy.',
   'Leg '+(leg+1)+' · '+time+' · '+cost+'/5 energy'+issue,
   [['‹ Leg',()=>edit(-1)],...buttons,['Leg ›',()=>edit(1)]],
   'Save two hours on the scree. From there, choose the two paths costing one energy each.')
 }
 tick((t,dt)=>{
  progress=min(limit,progress+dt*1.42)
  const i=min(2,Math.floor(progress)),p=progress-i
  if(chosen[i]!==null)paths[i][chosen[i]].route.getPoint(p,token.position)
  else token.position.set(points[i],.784,0)
  token.position.y+=.031*sin(t*5)
  paths.forEach((pair,i)=>pair.forEach(({dot})=>dot.scale.setScalar(i===leg?.14+.027*sin(t*6):.084)))
 })
 return draw
}
