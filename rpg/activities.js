import * as T from './three.js'
const {PI,sin,cos}=Math
const gold=0xfeba4d, cream=0xffefc8, jade=0x20ae89, slate=0x374854, blue=0x357781, red=0xc04137, wood=0x753e24
function put(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
const mesh=(p,g,c,x,y,z)=>put(p,new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.62})),x,y,z)
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const disk=(p,c,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,36),c,x,y,z)
const orb=(p,c,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,18,12),c,x,y,z)
function ring(p,c,x,y,z,r,t){const m=mesh(p,new T.TorusGeometry(r,t,8,40),c,x,y,z);m.rotation.x=PI/2;return m}
function brass(p,c,x,y,z,r){return mesh(p,new T.OctahedronGeometry(r),c,x,y,z)}
function keys(ctx,labels,f,active=()=>false,skip=-1){
 return labels.map((label,i)=>{
  if(i===skip)return null
  const x=(i-1)*1.9,hot=active(i),g=group(ctx.root,x,.06,1.26),fn=()=>f(i)
  disk(g,wood,0,.11,0,.73,.2);disk(g,hot?jade:blue,0,.26,0,.66,.2)
  ring(g,hot?cream:gold,0,.37,0,.6,.034)
  const seal=brass(g,hot?0xaeffe8:gold,0,.65,0,.21)
  ctx.tick(t=>{seal.rotation.y=t*1.5;seal.position.y=.65+.058*sin(t*3+i)})
  ctx.pick(g,fn,label)
  ctx.pick(ctx.label(label,x,.29,1.97,Math.min(1.78,.37+label.length*.132),hot?'#10604b':'#1d363e'),fn,label)
  return [label,fn,hot?'primary':'']
 })
}
function files(g,x,y,z,c=cream){
 const paper=group(g,x,y,z)
 box(paper,c,0,.06,0,1.08,.1,1.3)
 for(let i=0;i<5;i++)box(paper,i?slate:red,-.09,.119,-.42+i*.18,i%2?.62:.73,.018,.056)
 return paper
}
function monday(ctx){
   const starts=['Roll it out to everyone','Watch two people use it','Run another workshop']
   const evidence=[
    'By Friday, 80 people have an account. Only two bring the tool back into a real project. You sit in on their next review.',
    'One researcher finishes a first draft in ten minutes. A colleague puts the original customer interviews on a second screen. You stay to watch.',
    'Every attendee can make a draft by the end of the session. A week later, only two have used it again. You ask one to show you what comes next.'
   ]
   const ends=['Make the draft faster','Show the source for each claim','Measure weekly logins']
   const result=[
    'Even an instant draft leaves an hour of checking. I’d time the work all the way to a decision before optimizing the writing step.',
    'For the next pilot, I’d link each claim to the original quote, including the ones that disagree. Then I’d measure how long it takes to get to a decision.',
    'Logins can tell me who came back. I still need to know whether the draft made a colleague’s job harder. I’d measure review time alongside usage.'
   ]
   const followUp=['How long does it take to check a fast first draft?','Which claims can you trace back to evidence?','What would bring someone back for a second try?']
 let first=-1,final=-1
 function draw(){
  ctx.clear()
  const phase=first===-1?0:final===-1?1:2
  const g=group(ctx.root,0,0,-.84)
  disk(g,wood,0,.13,0,1.68,.23,1.74);ring(g,gold,0,.25,0,1.61,.036)
  const screen=group(g,0,1.2,0)
  screen.rotation.x=-.24
  box(screen,slate,0,0,0,2.48,1.64,.16)
  box(screen,cream,0,0,.1,2.27,1.42,.05)
  box(screen,phase===2?jade:blue,-.35,.51,.14,1.31,.14,.02)
  for(let j=0;j<5;j++){
   const h=[.42,.6,.35,.75,phase===1?.12:.89][j]
   box(screen,j===4&&phase===1?red:jade,j*.37-.74,h/2-.56,.15,.195,h,.025)
  }
  for(const side of [-1,1]){
   const person=group(g,1.74*side,0,.22)
   person.rotation.y=-side*.45
   disk(person,side===1?blue:red,0,.43,0,.2,.75,.38)
   orb(person,side===1?0xc47d4d:0xf3bf84,0,1,0,.33)
   for(const k of [-1,1])orb(person,slate,.123*k,1,.29,.035)
   files(person,.22,0,.87).scale.setScalar(.72)
   ctx.tick(t=>person.rotation.z=.052*sin(t*1.8+side))
  }
  ctx.label(['Friday · The demo','Monday · The handoff','Week two · The pilot'][phase],0,2.28,-.87,2.38)
  const pick=i=>{if(!phase)first=i;else{final=i;window.Journey.record('call',{first,final})}draw()}
  const buttons=phase<2?keys(ctx,phase?['Speed','Sources','Logins']:['Rollout','Observe','Workshop'],pick).map((b,i)=>[(phase?ends:starts)[i],b[1]]):[['Try the studio',()=>ctx.play('studio'),'primary'],['Back to the Observatory',ctx.close]]
  ctx.ui({title:['Friday’s demo was a hit','One week to change one thing',ends[final]][phase],
   text:phase===0?'Your team turned 200 customer comments into a one-page brief with AI. Everyone wants access. What’s your first move?':phase===1?evidence[first]+' Checking the claims takes an hour. One quote is impossible to find.':result[final]+' '+followUp[final],
   status:phase===2?'Judgment seal · '+starts[first]:'The Monday test · Fictional scenario · '+(phase+1)+'/2',buttons})
 }
 draw()
}
let response=0
function bakery(id,ctx){
 const {reports,moves,copy}=window.Bakery
 let mask=0,quantity=12,tone=0,source='',tested=false
 const choices=['Open at 6','Preorders','Bundle']
 function draw(){
  ctx.clear()
  const color=[red,blue,jade][id==='snatch'?tone:response]
  const shop=group(ctx.root,0,0,-1)
  box(shop,wood,0,.1,0,3.14,.18,1.68)
  box(shop,0xffca78,0,.84,0,2.9,1.38,1.41)
  for(const x of [-.85,.85]){
   box(shop,wood,x,.76,.71,.89,1,.075)
   box(shop,0x315b66,x,.85,.763,.76,.71,.045)
   box(shop,cream,x,.85,.80,.035,.71,.036)
   for(let j=0;j<3;j++)orb(shop,gold,x-.23+j*.23,.57,.87,.101)
  }
  box(shop,slate,0,.72,.716,.61,1.18,.11)
  orb(shop,gold,.204,.73,.815,.042)
  for(const s of [-1,1])box(shop,color,0,1.89,.45*s,3.18,.14,1.26).rotation.x=.69*s
  box(shop,slate,-.97,2,-.22,.34,.97,.34)
  for(let i=0;i<11;i++){
   const x=(i-5)*.282,c=i%2?cream:color
   box(shop,c,x,1.41,.91,.28,.07,.62).rotation.x=.46
   box(shop,c,x,1.21,1.17,.278,.18,.079)
  }
  ctx.label('Sweet Crumbs',0,2.42,-1,1.95)
  ctx.tick(t=>shop.rotation.y=sin(t*.6)*.095)
  const record=()=>window.Journey.record('find','build-'+id)
  let title,text,buttons,status
  if(id==='scout'){
   const pick=j=>{mask^=1<<j;source=mask&(1<<j)?['“Lights on at 5 this morning!”','“Counter staff needed at 5:30 on weekdays.”','“Next week only, doors open at 6 on weekdays.”'][j]:'';if(mask)record();draw()}
   buttons=keys(ctx,['Review','Job ad','Newsletter'],pick,j=>mask&(1<<j))
   for(const side of [-1,1])files(ctx.root,side*2.14,.06,-.65).rotation.y=-side*.33
   if(mask)buttons.push(['Test a response',()=>ctx.play('sentinel'),'primary'])
   status='Scout · Fictional brief · '+mask.toString(2).replaceAll('0','').length+'/3 sources'
   title=mask?reports[mask][0]:'Is the rival bakery opening earlier?'
   text=mask?(source+' '+reports[mask][1]).trim():'Choose which sources to include. Tap a lit key again to remove that source from your brief.'
  }else if(id==='sentinel'){
   const change=()=>{tested=true;record();draw()}
   buttons=keys(ctx,choices,j=>{response=j;change()},j=>tested&&j===response)
   for(const side of [-1,1]){
    const n=side===1?quantity:40-quantity,adjust=()=>{quantity=Math.max(0,Math.min(40,quantity+side*2));change()}
    const tower=group(ctx.root,side*2.13,0,-.65)
    disk(tower,slate,0,.07,0,.41,.12)
    for(let j=0;j<n/2;j++)disk(tower,side===1?gold:0xd67449,0,.165+j*.084,0,.34,.07)
    ctx.pick(tower,adjust,'Orders')
    ctx.pick(ctx.label(side===1?'+2':'−2',side*2.13,.44,.02,.61),adjust,'Orders')
    buttons.push([side===1?'+2 orders':'−2 orders',adjust])
   }
   const {cost,margin,rival}=moves[response],total=(quantity*margin-cost)*5
   title=tested?choices[response]+' · '+(total===0?'Break even':(total<0?'−':'+')+'$'+Math.abs(total))+' in five days':'How will you compete for commuters?'
   status='Sentinel · '+quantity+' extra orders per day · Simulation'
   text=tested?rival+' $'+margin+' per order, $'+cost+' daily cost. Break even at '+cost/margin+' extra orders.':'A rival opens at 6 next week. Choose a move, then adjust orders with the stacks of coins.'
   if(tested)buttons.push(['Start campaign',()=>ctx.play('snatch')])
  }else{
   const change=()=>{record();draw()}
   buttons=keys(ctx,['Warm','Playful','Elegant'],i=>{tone=i;change()},i=>tone===i)
   choices.forEach((n,j)=>buttons.push([n,()=>{response=j;change()},j===response?'primary':'']))
   ;[title,text]=copy[tone][response];status='Snatch · '+choices[response]+' · Campaign studio'
   for(const side of [-1,1]){
    const flag=group(ctx.root,side*2.15,0,-.67)
    disk(flag,wood,0,.78,0,.045,1.56)
    box(flag,color,0,1.05,0,.78,.81,.06)
    orb(flag,cream,0,1.05,.06,.24);orb(flag,gold,0,1.05,.115,.18)
    ctx.tick(t=>flag.rotation.y=sin(t*1.5+side)*.38)
    ctx.pick(flag,()=>{tone=(tone+1)%3;change()},'Change voice')
   }
  }
  ctx.ui({title,text,status,buttons})
 }
 draw()
}
function lock(id,ctx){
 const pack=id==='!pack',v=window.Village
 let wrong=false
 function draw(){
  ctx.clear()
  const g=group(ctx.root,0,.06,-.72)
  const phase=window.Journey.get().finds.includes('pack-2')?2:window.Journey.get().finds.includes('pack-1')?1:0
  const seals=v.seals(),solved=v.lit()
  if(pack){
   box(g,0x245849,0,.91,0,1.99,1.81,.93)
   for(const side of [-1,1]){
    box(g,0x447e62,side*1.09,.65,0,.38,1.08,.74)
    box(g,wood,side*.61,1,.516,.17,1.78,.12)
    const open=side===-1?phase>=1:phase>=2
    box(g,open?jade:gold,side*.61,.94,.63,.34,.27,.09)
    if(open)orb(g,cream,side*.61,.94,.696,.079)
   }
   const lid=group(g,0,1.77,-.43);box(lid,0xb66535,0,0,.48,2.12,.18,1.14);lid.rotation.x=phase===2?-1.16:0
   if(phase===2){orb(g,gold,.55,1.89,.21,.305);files(g,-.27,2,.04).rotation.x=-1.09}
  }else{
   disk(g,wood,0,.13,0,1.85,.25,1.97);disk(g,blue,0,.29,0,1.71,.12)
   ring(g,gold,0,.38,0,1.61,.036)
   const needle=group(g,0,.52,0)
   box(needle,cream,0,0,0,.082,.09,2.72)
   brass(needle,gold,0,.24,0,.41)
   ctx.tick(t=>{needle.rotation.y=t*(solved?1:.31)})
   const rooms=['work','lab','workshop','harbor','museum','cottage']
   rooms.forEach((k,i)=>{
    const a=i*PI/3,x=1.33*sin(a),z=1.33*cos(a),won=seals.includes(k)
    const m=brass(g,won?gold:slate,x,.59,z,.26)
    ctx.tick(t=>m.rotation.y=t+i)
    ctx.pick(m,()=>ctx.run('@'+k),k)
   })
   if(solved||seals.length<6){
    const missing=rooms.find(k=>!seals.includes(k))
    return ctx.ui({title:solved?'The sky remembers':'A sleeping sundial',text:solved?'The island lights are yours. Turn the dial to change the sky.':'Fill the six sockets to bring the northern lights home. Touch a gem to travel to its building.',status:'Village square · '+seals.length+'/6 seals',buttons:[solved?[v.night()?'Daybreak':'Nightfall',()=>ctx.run('night'),'primary']:['Find a missing seal',()=>ctx.run('@'+missing),'primary'],['Quest log',()=>ctx.run('!journal')]]})
   }
  }
  ctx.tick(t=>g.rotation.y=sin(t*.8)*.2)
  if(pack&&phase===2)return ctx.ui({title:'Packed for the trail',text:'One folded map, a tennis ball and a very well-worn pair of running shoes.',status:'Curiosity seal earned',buttons:[['Play fetch',()=>ctx.play('fetch'),'primary'],['Quest log',()=>ctx.run('!journal')]]})
  const j=pack?phase:2,answers=[['Fossils','Drone','Long run'],['Trip planner','Recipes','Photo filter'],['Sign-ups','Return use','Applause']][j],solution=[2,0,1][j]
  const buttons=keys(ctx,answers,n=>{
   wrong=n!==solution
   if(!wrong){
    if(!pack)return ctx.run('light')
    window.Journey.record('find','pack-'+(phase+1))
   }
   draw()
  },()=>false,v.gift()==='scholar'?(solution+1)%3:-1).filter(Boolean)
  if(!pack)buttons.forEach(b=>{if(b[0]==='Return use')b[0]='Someone uses it again on Monday'})
  buttons.push(['Look for a clue',()=>ctx.run(pack?'!about':'monday')])
  ctx.ui({title:pack?'The trail backpack':'One last question',text:(wrong?'Still locked. ':'')+['How does Janavi like to spend time in the woods?','What did Janavi build to change plans without cell service?','After a great AI demo, which sign would tell Janavi that a tool might last?'][j],status:pack?'Clasp '+(phase+1)+' of 2':'Sundial · Six seals',buttons})
 }
 draw()
}
export function activity(id,ctx){
 if(id==='mondaytest')monday(ctx)
 else if(id.startsWith('!'))lock(id,ctx)
 else bakery(id,ctx)
}
