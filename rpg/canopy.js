// Cubbon Park. The four granite pavers sit along the existing path from
// the chai stall to the gate. Temperatures are illustrative surface readings.
import * as T from './three.js'
import {batch} from './scenery.js'
import {node,shape,box,ball,drum,ring,beam,glow,sign,rock} from './outdoors.js?v=expedition'

const {PI,sin,cos,abs,min,max,exp}=Math
const brass=0xd39641,teal=0x14504e,ivory=0xffecb7,bark=0x5b3426
const hot=0xff7537,cool=0x52ffe2,reading=[47,32]
const names=['Chai','Centre','Gate']
const path=[-5.4,-1.8,1.8,5.4],row=-4,bedRow=-1.56
const beds=names.map((_,i)=>(path[i]+path[i+1])/2)
const inShade=(i,bed)=>Math.abs(path[i]-beds[bed])<2.5
const covers=(ids,i)=>ids.some(bed=>inShade(i,bed))
const coverage=ids=>path.map((_,i)=>covers(ids,i))

// Batch once for all four jacarandas. Each branch ends in several tiers
// of blossom and feathery leaves, with darker violet under the crown.
function jacaranda(){
 const g=new T.Group()
 const limb=(a,b,r)=>beam(g,bark,a,b,r)
 limb([0,0,0],[.16,1.38,.06],.23)
 limb([.16,1.34,.06],[-.12,2.54,-.24],.18)
 for(let i=0;i<9;i++){
  const a=i*2.4,r=i===8?.18:1.88+.18*sin(3*i)
  const x=sin(a)*r,z=cos(a)*r-.56,y=i===8?4.95:3.92+.43*sin(i*3.4)
  const joint=[x*.42,2.48+i*.07,z*.47]
  limb([.085,1.44+i*.107,.01],joint,.124)
  limb(joint,[x,y-.15,z],.083)
  limb([0,.46,0],[sin(a)*.61,.07,cos(a)*.61],.08)
  shape(g,rock,i%2?0x155f44:0x377d4f,x,y-.18,z,1.21,.62,1.08).rotation.y=a
  for(let j=0;j<7;j++){
   const b=j*2.4+a,d=.78*sin(j*1.32)
   const u=x+d*cos(b),v=z+d*sin(b),h=y+.37*cos(b*2)
   shape(g,rock,[0x6c3cbb,0xa368db,0xca80fa,0x9153d5,0xd396ff,0xb476ec,0xaf6bd9][j],u,h,v,.75,.62,.78).rotation.y=b
   shape(g,rock,j%2?0xf4c5ff:0xdca8fe,u+.16,h+.46,v+.09,.39,.22,.36).rotation.y=-b
   if(j%2===0){
    const tip=node(g,u,h-.35,v)
    tip.rotation.z=.28*sin(b)
    for(let k=0;k<3;k++)shape(tip,rock,[0x7141ab,0xb45ae5,0xf49eff][k],.05*sin(k),-.19*k,0,.25-.044*k,.24,.23-.04*k)
   }
  }
 }
 batch(g)
 // The island normally bakes shadows once. Growth needs real-time shade
 // even on low-power devices, so each tree has a separate moving footprint.
 g.traverse(m=>{m.castShadow=false})
 return g
}

function plant(root,prototype,x,z,old=false){
 const base=node(root,x,0,z),pot=node(base)
 drum(pot,teal,0,.13,0,.88,.26)
 drum(pot,0x8f5139,0,.29,0,.83,.17)
 ring(pot,brass,0,.36,0,.84,.069)
 ring(pot,brass,0,.08,0,.86,.044)
 for(let k=0;k<16;k++){
  const a=PI*k/8,u=.75*sin(a),v=.75*cos(a)
  shape(pot,rock,k%3?0x41a462:0x7fc34b,u,.43,v,.1,.22,.115).rotation.z=.48*sin(a)
  ball(pot,k%2?0xff8e29:0xffbf36,u,.6+.05*sin(k),v,.116,.127,.106)
 }
 batch(pot)
 const tree=prototype.clone()
 base.add(tree)
 // Keep the shadow outside the tree node, so the path stays shaded when
 // the trunk would get between the camera and Momo and is temporarily hidden.
 const shade=node(root,x,.032,z-(old?1:1.87))
 const material=new T.MeshBasicMaterial({color:0x222752,transparent:true,opacity:.38,depthWrite:false})
 shape(shade,new T.CircleGeometry(2.78,36),material,0,0,0).rotation.x=-PI/2
 for(let j=0;j<10;j++){
  const a=j*2.4,r=2.91+.17*cos(j)
  shape(shade,rock,material,r*cos(a),.002,r*sin(a),.26,.002,.32).rotation.y=a
 }
 batch(shade)
 return {tree,shade,x,z,level:old?1:0}
}

function paver(root,x,z,label,shaded){
 const g=node(root,x,0,z),stone=node(g)
 // Matching granite and brass trim on both samples. The light is a sensor
 // display, so its colour can change without changing the paving material.
 for(const s of [-1,1])for(const t of [-1,1]){
  box(stone,s===t?0xb69374:0xc7a689,.576*s,.011,.52*t,1.13,.021,1.02)
 }
 for(const d of [-1,1]){
  box(stone,brass,d*1.19,.028,0,.071,.047,2.19)
  box(stone,brass,0,.028,d*1.066,2.42,.047,.061)
 }
 for(let k=0;k<8;k++){
  const a=PI*k/4
  shape(stone,rock,ivory,.722*sin(a),.036,.722*cos(a),.069,.011,.125).rotation.y=a
 }
 const pole=node(stone,0,0,.89)
 drum(pole,teal,0,.14,0,.245,.28)
 drum(pole,brass,0,.83,0,.071,1.28)
 pole.rotation.y=PI
 sign(pole,label,1.46,0,1.14,.47)
 batch(stone)
 const indicator=node(g)
 ring(indicator,glow(0xffffff),0,.049,0,.54,.041)
 ball(indicator,glow(0xffffff),0,.44,.89,.145)
 batch(indicator)
 const lamp=indicator.children[0].material
 lamp.color.setHex(shaded?cool:hot)
 const mercury=drum(g,lamp,0,.81,.89,.095,.74)
 const heat=node(g)
 for(let i=-1;i<=1;i++){
  for(let k=0;k<6;k++){
   const at=s=>[i*.308+.048*sin(1.32*s),s*.109+(1-abs(i))*.131,0]
   beam(heat,glow(k<3?0xff8735:0xffd66f),at(k),at(k+1),.029)
  }
 }
 batch(heat)
 return {lamp,mercury,heat,level:shaded?1:0}
}

export function canopy(ctx){
 const stored=ctx.memory.shadeSurvey
 let scans=Number.isInteger(stored?.scans)?stored.scans&3:0
 let chosen=scans===3&&Array.isArray(stored?.chosen)?
  [...new Set(stored.chosen.filter(i=>Number.isInteger(i)&&i>=0&&i<3))].slice(0,2):[]
 const solved=()=>coverage(chosen).every(Boolean)
 let checked=solved()&&stored.checked===true,finished=false,help=false
 const save=()=>{
  ctx.memory.shadeSurvey={scans,chosen:chosen.slice(),checked}
  ctx.save()
 }
 const prototype=jacaranda()
 const reference=plant(ctx.root,prototype,-3.6,-7.52,true)
 const shaded=paver(ctx.root,-3.6,-8.58,'Shade',true)
 const points=path.map((x,i)=>paver(ctx.root,x,row,String(i+1),covers(chosen,i)))
 const groves=beds.map((x,i)=>{
  const grove=plant(ctx.root,prototype,x,bedRow)
  grove.level=chosen.includes(i)?1:0
  return grove
 })
 const air=new Float32Array(3*36)
 const petals=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(air,3)),
  new T.PointsMaterial({color:0xffbcfb,size:.104,transparent:true,opacity:.89,depthWrite:false}))
 petals.frustumCulled=false
 ctx.root.add(petals)
 const sky=[reference,...groves]
 const colorA=new T.Color(hot),colorB=new T.Color(cool)
 const all=[shaded,...points]
 function animate(t,dt){
  const p=ctx.player
  sky.forEach((o,i)=>{
   const on=i===0||chosen.includes(i-1)
   o.level=max(0,min(1,o.level+(on?.73:-1.23)*dt))
   const n=o.level*o.level*(3-2*o.level)
   o.tree.scale.set(.136+.864*n,.2+.8*n,.136+.864*n)
   o.tree.rotation.z=.019*sin(t*1.8+i)
   const dx=p.x-o.x,dz=p.z-o.z,back=dx*sin(p.cam)-dz*cos(p.cam)
   o.tree.visible=back<.22||back>p.zoom+2||abs(dx*cos(p.cam)+dz*sin(p.cam))>2.78*n+.32
   o.shade.scale.setScalar(.17+.83*n)
   for(let k=0;k<9;k++){
    const u=(t*.217+k*.473+i*.633)%1,a=k*2.4+t*.38
    const j=(i*9+k)*3
    air[j]=o.x+(1.18+.96*sin(k))*cos(a)+.58*sin(u*7)
    air[j+1]=n>.82?(1-u)*4.21:-1
    air[j+2]=o.z+1.96*sin(a)-.75
   }
  })
  petals.geometry.attributes.position.needsUpdate=true
  all.forEach((point,i)=>{
   const target=i===0?1:max(groves[i-2]?.level||0,groves[i-1]?.level||0)
   point.level+=(target-point.level)*(1-exp(-6*dt))
   point.lamp.color.lerpColors(colorA,colorB,point.level)
   point.mercury.scale.y=.74-.51*point.level
   point.mercury.position.y=.44+point.mercury.scale.y/2
   point.heat.visible=point.level<.97
   point.heat.scale.setScalar(1-point.level)
   point.heat.position.set(.046*sin(t*4+i),.23+.077*sin(t*3+i),-.06)
  })
 }
 animate(0,0)
 ctx.tick(animate)

 const shade=ctx.spot({title:'Scan shade',x:-3.6,z:-7.52,r:.78,y:2.24,range:2.72,
  stand:{x:-3.6,z:-9.68},color:'#64f1df',action:()=>scan(1)})
 const sun=ctx.spot({title:'Scan sun',x:path[3],z:row,y:2.19,range:1.58,
  stand:{x:path[3],z:row-1.32},color:'#ff9b42',action:()=>scan(2)})
 let plots=[]
 const walk=(title,spot)=>[title,()=>ctx.walk(spot)]
 const hint=()=>[help?'Hide hint':'Hint',()=>{help=!help;draw()}]
 function scan(bit){
  help=false
  if(scans!==3){
   scans|=bit
   if(scans===3){
    openBeds()
    ctx.face(0,bedRow)
   }
  }else if(bit===2&&solved())checked=true
  save();draw()
 }
 function openBeds(){
  plots=beds.map((x,i)=>ctx.spot({title:names[i],x,z:bedRow,y:1.93,r:.81,range:2.75,
   stand:{x,z:row-.07},color:'#ffbaf9',action:()=>{
    if(solved())return draw()
    help=false
    if(chosen.includes(i))chosen=chosen.filter(j=>i!==j)
    else if(chosen.length<2)chosen.push(i)
    else help=true
    save();draw()
   }}))
 }
 function draw(){
  const status=scans===0?'Cubbon Park · Simulated readings':
   [scans&1?'Shade 32 °C':'Shade ?',scans&2?'Sun 47 °C':'Sun ?'].join(' · ')
  const ui=(title,text,buttons,line=status)=>ctx.ui({title,text,status:line,buttons})
  shade.rename(scans&1?'Shade · 32 °C':'Scan shade')
  shade.mark(!!(scans&1),!(scans&1))
  sun.rename(checked?'Paver 4 · 32 °C':solved()?'Recheck 4':covers(chosen,3)?'Paver 4 · Shaded':scans&2?'Sun · 47 °C':'Scan sun')
  sun.mark(checked||!!(scans&2)&&!solved(),!(scans&2)||solved()&&!checked)
  if(scans!==3){
   const actions=[]
   if(!(scans&1))actions.push(walk('Scan shade',shade))
   if(!(scans&2))actions.push(walk('Scan sun',sun))
   return ui('The Shade Survey',help?'Visit both brass sensors. The one under the jacaranda measures the same kind of granite as sunny paver 4.':
    scans?'Take the second surface reading. The two pavers are made of the same granite.':
    'How hot is the path under Momo’s paws? Walk to both sensors to compare sunny granite with granite under a jacaranda.',[...actions,hint()])
  }
  const covered=coverage(chosen),count=covered.filter(Boolean).length
  plots.forEach((spot,i)=>{
   const planted=chosen.includes(i)
   spot.rename((solved()?'':planted?'Lift ':'Plant ')+names[i]+' · '+(i+1)+'–'+(i+2))
   spot.mark(planted,!solved()&&help&&(i===1?planted:!planted))
  })
  if(checked)return ui('A cooler walk','Paver 4 fell from 47 to 32 °C. The canopy blocked direct sunlight. That 15 °C drop is for the stone’s surface in this model. The air can change much less.',
   [['Finish',()=>{if(!finished){finished=true;ctx.win()}}]],'4/4 shaded · Surface −15 °C')
  if(solved())return ui('Four patches of shade','Fast forward to full growth. Walk back to paver 4 and check the same stone that read 47 °C in the sun.',
   [walk('Recheck 4',sun)],'4/4 shaded · 2 trees planted')
  const buttons=[]
  plots.forEach((spot,i)=>{
   if(chosen.includes(i))buttons.push(walk('Lift '+names[i],spot))
   else if(chosen.length<2)buttons.push(walk('Plant '+names[i],spot))
  })
  const line=chosen.length?count+'/4 shaded · '+(chosen.length===1?'1 tree left':'Both trees used'):status
  let text='Shade all four hot pavers with two trees. Chai covers 1–2, Centre 2–3 and Gate 3–4. Tap a bed to watch it grow.'
  if(chosen.length===2)text='Two crowns overlap. Paver '+(covered.indexOf(false)+1)+' is still hot. Lift a tree and move it to a new bed.'
  else if(chosen.length===1)text='Pavers '+covered.flatMap((v,i)=>v?[i+1]:[]).join(' and ')+' are shaded. Can one tree reach both remaining pavers? Lift a tree to move it.'
  if(help)text='Only Chai reaches paver 1. Only Gate reaches 4. If Centre is planted, lift it first.'
  ui('Shade the path',text,[...buttons,hint()],line)
 }
 if(scans===3)openBeds()
 ctx.face(0,row)
 draw()
}
