// A radio tag, two directional antennas, three possible perches.
// These idealized bearings are geometric, not measurements from a real owl.
import {node,shape,ball,box,hoop,drum,beam,ring,sign,cone,rock,glow} from './outdoors.js?v=expedition'
import {batch} from './scenery.js'

const {PI,sin,cos,hypot,exp}=Math
const dark=0x153a43,oak=0x814127,brass=0xd17c39,honey=0xffbd4d,ivory=0xffefbb
const hues=[0x53f6f5,0xffbf3b],lines=['West','East']
const locations=[['Birch',-3,-.55],['Pine',3,-.55],['Maple',0,5.3]]
const here=(ctx,o)=>hypot(ctx.player.x-o.x,ctx.player.z-o.z)<=o.range
const label=i=>lines[i]+' aerial'
const shade=(g,r)=>drum(g,0x976437,0,.045,0,r,.06)

function makeRadio(ctx,x,z,i){
 const g=node(ctx.root,x,0,z),stand=node(g),color=hues[i],mast=node(g,0,2.95,0)
 const plate=node(stand,0,1.47,-.35)
 plate.rotation.y=PI
 shade(stand,1.05)
 ring(stand,brass,0,.1,0,1.06,.09)
 for(let j=0;j<3;j++){
  const a=2*j*PI/3,u=.88*sin(a),v=.88*cos(a)
  beam(stand,oak,[u,0,v],[0,2,0],.092)
  drum(stand,brass,u,.19,v,.13,.32)
 }
 drum(stand,dark,0,2.2,0,.14,1.42)
 for(const h of [1.96,2.48,2.72])drum(stand,color,0,h,0,.18,.11)
 sign(plate,i?'EAST':'WEST',.51,0,1.61,.39)
 box(plate,dark,0,0,0,1.74,.6,.27)
 for(let j=0;j<9;j++)box(plate,0x355056,(j-4)*.175,0,.143,.129,.376,.054)
 const lamps=Array.from({length:9},(_,j)=>box(g,glow(color),(4-j)*.175,1.47,-.544,.122,.365,.08))
 ball(mast,brass,0,0,0,.237)
 beam(mast,dark,[0,0,-.85],[0,0,1.42],.099)
 for(let j=0;j<5;j++){
  const w=1.32-.164*j,b=-.73+.456*j
  beam(mast,ivory,[-w,0,b],[w,0,b],.052)
  for(const side of [-1,1])ball(mast,color,w*side,0,b,.079)
 }
 const arrow=shape(mast,cone,color,0,0,1.49,.215,.47,.215);arrow.rotation.x=PI/2
 batch(mast);batch(stand)
 const sight=node(g),ray=node(sight)
 const distance=hypot(x,5.3-z),a=Math.atan2(-x,5.3-z)
 // Alternate bright chevrons between a receiver and the crown at the far end.
 for(let n=0;n<26;n++){
  const d=(n+.5)*distance/26
  box(ray,glow(color),0,.13,d,.112,.036,.328)
  if(n%4===2)for(const s of [-1,1])box(ray,glow(color),s*.116,.14,d,.067,.05,.388).rotation.y=-s*.72
 }
 beam(ray,glow(color),[0,2.94,1.6],[0,2.94,distance],.019)
 batch(ray)
 const pulse=ring(sight,glow(color),0,2.94,0,.233,.057);pulse.rotation.x=0
 const needle=node(g)
 for(let k=0;k<3;k++)box(needle,glow(color),0,.112,k*.45+1.34,.108,.069,.28)
 batch(needle)
 return {g,x,z,a,range:3.17,distance,needle,lamps,mast,sight,pulse,side:i?1:-1}
}

function perch(ctx,j){
 const [name,x,z]=locations[j],g=node(ctx.root,x,0,z),tree=node(g)
 ctx.block(x,z,.65)
 const bark=[0xece4c7,0x633a26,0x7f3621][j],leaves=[0xf7c44c,0x1f8070,0xe45a26][j]
 shade(tree,1.02)
 drum(tree,bark,0,1.9,0,.244,3.86)
 for(let k=0;k<7;k++){
  const a=k*2.4,y=3.32+(k%3)*.67
  const u=1.21*cos(a),v=.83*sin(a)
  beam(tree,bark,[0,1.85+.17*k,0],[u,y,v],.111)
  if(j===1)continue
  for(let l=-1;l<=1;l++)shape(tree,rock,l===1?j===0?0xf69519:0xb6391c:leaves,u+.48*l,y+.33+.12*l,v,.98,.965,.89).rotation.y=a+l
  if(!j)box(tree,oak,0,.43+.19*k,-.22,.25,.057,.061)
 }
 if(j===1)for(let k=0;k<4;k++)shape(tree,cone,k%2?0x1c644c:leaves,0,2.89+.84*k,0,1.77-.32*k,2.29,1.77-.32*k)
 beam(tree,bark,[0,1.23,0],[.98,1.95,-.92],.143)
 beam(tree,bark,[.64,1.79,-.64],[-1.17,1.85,-.86],.105)
 const plaque=node(tree,0,.85,-.33);plaque.rotation.y=PI
 sign(plaque,name,0,.02,1.51,.455)
 for(let k=0;k<14;k++){
  const a=k*2.4,r=.67+.42*cos(k*2)
  shape(tree,rock,k%2?leaves:0xadbe45,r*sin(a),.104,r*cos(a),.227,.138,.248)
 }
 batch(tree)
 return {x,z,g,name,range:3.33}
}

function makeOwl(ctx){
 const g=node(ctx.root,0,2.37,4.42),body=node(g),head=node(g,0,.49,-.07)
 const brown=0x6b3925,flax=0xe7af63
 ball(body,brown,0,0,0,.51,.659,.431)
 ball(body,ivory,0,-.057,-.192,.415,.523,.32)
 for(let k=0;k<3;k++)for(let l=0;l<3;l++)ball(body,flax,(l-1)*.167,.028-.107*k,-.511+.019*k,.035,.075,.026)
 const wings=[-1,1].map(s=>{
  const wing=node(g,s*.376,.21,0)
  ball(wing,brown,.066*s,-.299,0,.185,.49,.37)
  for(let k=0;k<4;k++)ball(wing,k%2?oak:flax,s*.127,-.52+.053*k,.137*k-.2,.094,.351,.088).rotation.x=-.214
  ball(body,honey,s*.203,-.49,-.069,.142,.101,.211)
  batch(wing);return wing
 })
 ball(head,brown,0,0,0,.57,.51,.476)
 for(const s of [-1,1]){
  ball(head,ivory,s*.23,-.032,-.302,.31,.35,.186)
  ball(head,flax,s*.238,.012,-.446,.152,.16,.065)
  ball(head,0x161c20,s*.238,.012,-.483,.1,.115,.067)
  ball(head,0xfff6de,s*.238-.027,.047,-.538,.036)
  for(let k=0;k<3;k++)ball(head,flax,s*(.12+k*.12),.351-.035*k,-.29,.047,.064,.05)
 }
 shape(head,cone,honey,0,-.126,-.5,.096,.227,.121).rotation.x=PI-.18
 batch(body);batch(head)
 g.visible=false
 return {g,head,wings}
}

export function owl(ctx){
 const prior=ctx.memory.bearings
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const stages=[-2,3].map((start,i)=>Number.isInteger(prior?.angles?.[i])&&Math.abs(prior.angles[i])<=4?prior.angles[i]:start)
 let seen=!!prior?.seen&&stages.every(d=>!d),focus=-1,hint=false,msg='',clock=0
 const missed=new Set()
 const found=()=>stages.every(d=>!d)
 const store=()=>{ctx.memory.bearings={angles:stages.slice(),seen};ctx.save()}
 const radios=[makeRadio(ctx,-6,-6.4,0),makeRadio(ctx,6,-6.4,1)]
 const trees=locations.map((_,i)=>perch(ctx,i)),bird=makeOwl(ctx)
 const strength=d=>Math.round(100*cos(d*PI/10)**2)
 const saved=()=>stages.filter(d=>d===0).length
 function scan(i,delta){
  const s=radios[i]
  if(!here(ctx,s))return ctx.walk(s.handle,()=>scan(i,delta))
  hint=false;focus=i;msg=''
  const initial=stages[i]
  if(delta&&initial){
   stages[i]=Math.max(-4,Math.min(4,initial+delta))
   const d=stages[i]
   msg=!d?'Strongest signal! The glowing line shows a direction.':
    initial===d?'At the stop. Try turning back.':(Math.abs(d)<Math.abs(initial)?'Getting stronger.':'Getting weaker. Try the other way.')
   store()
  }
  if(found()){focus=-1;msg='';if(delta)ctx.face(0,5.3)}
  show()
 }
 function listen(j){
  if(seen)return show()
  if(!found()){msg='June needs both bearings first.';return show()}
  if(j!==2){
   missed.add(j);hint=false
   msg='Only one beam reaches the '+trees[j].name.toLowerCase()+'. Look where the two colors meet.'
  }else{
   seen=true;store();clock=0
   ctx.face(0,5.3)
  }
  show()
 }
 for(const [i,s] of radios.entries()){
  s.handle=ctx.spot({title:label(i),x:s.x,z:s.z,y:3.87,range:s.range,r:1.05,object:s.g,color:i?'#ffbf3b':'#53f6f5',
    stand:{x:s.x,z:s.z-2.85},action:()=>scan(i,0)})
  s.mast.rotation.y=s.a+stages[i]*PI/10
 }
 function show(){
  radios.forEach((s,i)=>{
   s.lamps.forEach((m,j)=>m.visible=j<Math.ceil(strength(stages[i])*9/100))
   s.handle.mark(!stages[i],!seen&&!found()&&i===(focus<0||!stages[focus]?stages.findIndex(Boolean):focus))
   s.handle.rename(label(i)+(stages[i]?'':' ✓'))
   s.sight.visible=!stages[i];s.needle.visible=!!stages[i];s.sight.rotation.y=s.a
  })
  if(found())trees.forEach((p,j)=>{
   if(!p.handle)p.handle=ctx.spot({title:p.name,x:p.x,z:p.z,y:j===2?4.5:2.12,range:p.range,r:.88,
     stand:{x:p.x,z:p.z-3.14},object:p.g,color:'#ffdd96',action:()=>listen(j)})
   p.handle.mark(missed.has(j)||j===2&&seen,hint&&j===2)
  })
  bird.g.visible=seen
  if(seen){
   ctx.ui({title:'An owl in the maple',status:'Triangulation · 2 bearings',text:'June spots the tag through her binoculars. Each aerial gave a direction. Together they narrowed the search to one tree.',buttons:[['Finish',()=>ctx.win(),'primary']]})
   return
  }
  if(found()){
   const choices=trees.map((tree,i)=>[tree.name,()=>ctx.walk(tree.handle)])
   ctx.ui({title:'Where’s the owl?',status:'2/2 bearings · Follow the beams',text:hint?'Walk to the maple. Both rays cross there, beyond the other two trees.':msg||'Follow both beams to the tree where they meet. Stop at the sign to watch for the owl.',buttons:[...choices,[hint?'Hide hint':'Hint',()=>{hint=!hint;show()}]]})
   return
  }
  const i=focus<0||!stages[focus]?stages.findIndex(Boolean):focus
  const s=radios[i],d=stages[i]
  const go=j=>[label(j),()=>ctx.walk(radios[j].handle)]
  const controls=focus===i?[['Turn left',()=>scan(i,1)],['Turn right',()=>scan(i,-1)]]:[go(i),...(!saved()?[go(1-i)]:[])]
  // The receiver faces +Z. Its own left is +X, opposite the overhead compass.
  const clue=focus===i?'Turn '+(d<0?'left':'right')+' '+Math.abs(d)+' more '+(Math.abs(d)===1?'step.':'steps.'):'Walk to the '+label(i).toLowerCase()+'. Use the dial until the signal reads 100%.'
  const text=focus===i?'Turn the aerial until the tag signal peaks at 100%.':saved()?'One beam could point to several trees. Find the second signal.':'Find June’s radio-tagged owl by the Mississippi. Visit both aerials and tune each one.'
  ctx.ui({title:'The River Signal',status:saved()+'/2 bearings'+(focus===i?' · '+lines[i]+' signal '+strength(d)+'%':''),text:hint?clue:(msg?msg+' ':'')+text,buttons:[...controls,[hint?'Hide hint':'Hint',()=>{hint=!hint;show()}]]})
 }
 ctx.tick((t,dt)=>{
  for(const [i,s] of radios.entries()){
   const a=s.a+stages[i]*PI/10
   s.mast.rotation.y+=(a-s.mast.rotation.y)*(1-exp(-10*dt))
   s.needle.rotation.y=s.mast.rotation.y
   s.pulse.visible=!reduced
   s.pulse.position.z=1.6+(t*.53%1)*(s.distance-1.6)
  }
  if(seen){
   clock+=dt
   bird.g.rotation.y=Math.atan2(-ctx.player.x,4.42-ctx.player.z)
   if(reduced)return
   bird.head.rotation.y=.36*sin(2.52*t);bird.head.rotation.z=.13*cos(t*2.49)
   bird.g.scale.setScalar(.96+.04*sin(t*3))
   bird.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.11+(clock<1.67?1.55:.12)*(.5-.5*cos(clock*8))))
  }
 })
 // Show both bearings on the walking compass even after a camera turn.
 ctx.radar?.((c,s)=>{
  radios.forEach((a,i)=>{
   if(stages[i])return
   c.strokeStyle=i?'#ffe38e':'#65fcfb';c.lineWidth=3
   c.beginPath();c.moveTo(a.x*s,a.z*s);c.lineTo(0,5.3*s);c.stroke()
  })
 })
 if(seen)ctx.face(0,5.3)
 else ctx.face(0,1)
 show()
}
