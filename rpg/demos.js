// Working models from Janavi's field notes. Use the same station and controls as the Lab.
import {group,ball,drum,ring,block,plate,consoleKey,robot,gauge,gold,brass,ivory,teak,ink,ocean,sea,mint,berry,plum,good,dark} from './experiments.js?v=lookout'
const {sin,cos,PI,min,max,floor,exp}=Math
const read=(ctx,id)=>['Read the story',()=>ctx.run(id)]

function ratings(ctx){
 function view(metric){
  ctx.clear()
  const ai=metric?4.17:4.67,count=metric?3:5
  gauge(ctx,-1.89,-.52,3.17/5,mint,'Human · 3.17')
  gauge(ctx,1.89,-.52,ai/5,berry,'AI · '+ai)
  const toggle=()=>view(1-metric)
  ctx.pick(robot(ctx,0,-.8,.84),toggle,'Change criterion')
  // Count of cases, without assigning invented ratings to individual briefs.
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.56
   const a=plate(ctx.root,x,.385,.235)
   ball(a,i<count?berry:ink,0,.214,0,.173)
   if(i<count)ring(a,ivory,0,.302,0,.161,.021)
  }
  const buttons=['Decision readiness','Feasible differentiation'].map((name,i)=>{
   const x=i?1.13:-1.13,fn=()=>view(i)
   ctx.pick(consoleKey(ctx.root,x,1.59,i===metric?mint:plum),fn,name)
   ctx.pick(ctx.label(i?'Feasibility':'Readiness',x,.59,1.59,1.37,i===metric?good:dark),fn,name)
   return [name,fn,i===metric?'primary':'']
  })
  buttons.push(['Try judging',()=>ctx.play('judge')],read(ctx,'evaluation'))
  ctx.ui({title:metric?'Is it different and feasible?':'Is it ready for a decision?',text:'The AI scored '+count+' of six cases higher than both people did. Tap a key to switch the criterion.',status:'Mean scores out of 5 · Two human reviewers and one AI',buttons})
 }
 view(0)
}

function dilemma(ctx){
 const requests=['A signed Monday rollout','A walk-through of the last use','A month of activity reports']
 const outcomes=[
  'The date looks good on your slide. Now the lead must defend a deadline before either of you knows why people stopped using the tool.',
  'A manager wrote a draft in ten minutes. A colleague spent an hour checking it. You’ve found a specific problem to fix before rollout.',
  'You get a month of logins, but the team spends all afternoon on your report. How would you tell if the tool saved anyone time?'
 ]
 const bot=robot(ctx,0,-1.12,.81)
 const files=[]
 let selected=-1
 const choose=i=>{selected=i;ui()}
 ctx.pick(bot,()=>choose(-1),'Repeat the dilemma')
 const buttons=['Commitment','Walk-through','Reports'].map((name,i)=>{
  const x=(i-1)*1.8,fn=()=>choose(i)
  const base=plate(ctx.root,x,.836,.777,[plum,sea,ocean][i])
  const file=group(base,0,.244,0)
  block(file,gold,0,0,0,1.013,.067,1.1)
  block(file,gold,-.283,0,-.591,.431,.062,.181)
  block(file,ivory,0,.061,0,.91,.069,1)
  block(file,ink,-.09,.101,-.36,.574,.015,.056)
  for(let j=0;j<4;j++)block(file,teak,-.061,.101,-.192+j*.131,.669,.011,.022)
  drum(file,berry,.24,.129,.307,.143,.066)
  drum(file,brass,.24,.164,.307,.084,.011,0,5)
  files.push(file)
  ctx.pick(base,fn,name)
  ctx.pick(ctx.label(name,x,.412,1.61,1.49),fn,name)
  return [requests[i],fn]
 })
 buttons.push(['Play full scenario',()=>ctx.play('office')],read(ctx,'sabotage'))
 function ui(){
  ctx.ui({title:selected<0?'“We’re ready to scale.”':requests[selected],text:selected<0?'Everyone trained, but only two people used the tool last week. What do you ask for? Choose a folder.':outcomes[selected],status:'Corporate Sabotage · Fictional scenario',buttons})
 }
 ctx.tick((t,dt)=>files.forEach((f,i)=>{
  const amount=1-exp(-12*dt)
  f.position.y+=((selected===i?.844:.244)-f.position.y)*amount
  f.rotation.x+=((selected===i?.46:.044)-f.rotation.x)*amount
 }))
 ui()
}

function signals(ctx){
 const quotes=[
  '“The coating is too sweet. I’d eat the middle by itself.”',
  '“Too sweet for breakfast. I’d have it after dinner.”',
  '“It gets too sweet halfway through. Half the size would be perfect.”'
 ]
 const replies=[
  'One person likes the middle, another would eat it after dinner and the third wants a smaller bar. What would you lose by changing the entire recipe?',
  'A thinner coating addresses the first comment. How would you test the eating occasion and portion size?',
  'Three tests follow from the comments. Thin the coating, compare breakfast with dessert and offer a smaller bar.'
 ]
 const pieces=[]
 let focus=-1,answer=-1
 const heard=new Set()
 const inspect=i=>{focus=i;answer=-1;heard.add(i);ui()}
 const choose=i=>{answer=i;focus=-1;ui()}
 const buttons=quotes.map((quote,i)=>{
  const x=(i-1)*1.827,fn=()=>inspect(i)
  const base=plate(ctx.root,x,.139,.855,i===1?ocean:plum)
  const bar=group(base,0,.491,0)
  block(bar,teak,0,0,0,1.233,.446,1.112)
  block(bar,gold,0,.026,0,1.248,.271,1.122)
  for(let j=0;j<3;j++){
   block(bar,0x8a4337,(j-1)*.411,.234,0,.38,.124,1.08)
   for(let k=0;k<4;k++)ball(bar,ivory,(j-1)*.39,.291,.254*sin(k*3.16+j)+.15*k-.24,.048,.029,.053)
  }
  for(let j=0;j<12;j++)ball(bar,j%3?brass:ivory,(j%6-2.5)*.193,j<6?.081:-.03,.562,.079,.046,.029)
  pieces.push(bar)
  const label='Taster '+(i+1)
  ctx.pick(base,fn,label)
  ctx.pick(ctx.label(label,x,.417,1.17,1.18),fn,label)
  return [label,fn]
 })
 function ui(){
  const title=answer!==-1?['Change the whole bar?','A coating test','Three different problems'][answer]:focus===-1?'“Too sweet. Cut the sugar.”':'Taster '+(focus+1)
  const text=answer!==-1?replies[answer]:focus===-1?'The AI says all three tasters want less sugar. Tap each piece to check the original comments.':quotes[focus]
  const options=buttons.slice()
  if(heard.size===3)options.push(...['Cut all sugar levels','Thin the coating','Separate the complaints'].map((label,i)=>[label,()=>choose(i)]))
  options.push(read(ctx,'signals'))
  ctx.ui({title,text,status:'Simulated AI · '+heard.size+'/3 heard'+(heard.size===3?' · What would you test?':''),buttons:options})
 }
 ctx.tick((t,dt)=>pieces.forEach((p,i)=>{
  const up=focus===i||answer===2||answer===0||(answer===1&&i===0)
  p.position.y+=((up?1.14+.081*sin(t*2+i):.491)-p.position.y)*(1-exp(-9*dt))
  p.rotation.y=.12*sin(t*1.32+i)+(i-1)*(answer===2?-.41:-.09)
  p.rotation.x=up?-.31:.03
 }))
 ui()
}

function trail(ctx){
 let delay=0
 const town=plate(ctx.root,0,-.395,2.37,sea)
 for(let i=0;i<5;i++){
  const x=(i-2)*.676,h=[.85,1.52,2.01,1.41,1.08][i]
  drum(town,i%2?ocean:0x527686,x,.179+h*.5,-.84,.018,h,.695,7)
  drum(town,ivory,x,.179+h*.856,-.84,.018,h*.306,.241,7)
 }
 for(let i=0;i<8;i++){
  const x=i<4?-1.54+i*.168:1.54-(i-4)*.149
  const z=-.325+(i%4)*.29
  drum(town,teak,x,.341,z,.049,.379)
  drum(town,sea,x,.631,z,.026,.545,.226,8)
 }
 for(let i=0;i<3;i++){
  const x=(i-1)*1.21,z=1.01-Math.abs(i-1)*.23
  block(town,ivory,x,.412,z,.568,.473,.495)
  drum(town,[berry,brass,ocean][i],x,.818,z,.036,.359,.521,4).rotation.y=PI/4
  block(town,teak,x,.359,z+.254,.146,.315,.023)
  for(let s of [-1,1])block(town,gold,x+s*.175,.491,z+.253,.092,.104,.025)
 }
 const markers=Array.from({length:9},(_,i)=>{
  const x=(i-4)*.503,z=1.25+.31*cos(x)
  const key=plate(ctx.root,x,z,.229)
  const gem=ball(key,gold,0,.213,0,.146)
  ctx.pick(key,()=>set(i*15),i*15+' min')
  return gem
 })
 const flag=group(ctx.root,0,0,1.4)
 drum(flag,ivory,0,.596,0,.025,.641)
 block(flag,berry,.159,.809,0,.316,.202,.055)
 const clock=m=>floor((m+delay)/60)-12+':'+String((m+delay)%60).padStart(2,'0')+' pm'
 function set(n){
  delay=min(120,max(0,n))
  markers.forEach((g,i)=>g.material.color.set(i*15<=delay?mint:gold))
  ctx.ui({title:'El Chaltén · '+delay+' extra minutes',text:'Back in town at '+clock(930)+', empanadas at '+clock(960)+' and the bakery at '+clock(990)+'. Tomorrow still starts at 8 am.',
   status:'Hike starts at 7 am · Tap a marker to change the delay',
   buttons:[['−15 min',delay?()=>set(delay-15):null],['+15 min',delay<120?()=>set(delay+15):null,'primary'],['Reset',()=>set(0)],read(ctx,'trail')]})
 }
 ctx.tick((t,dt)=>{
  flag.position.x+=((delay/15-4)*.503-flag.position.x)*(1-exp(-8*dt))
  flag.position.z=1.25+.31*cos(flag.position.x)
  flag.rotation.y=.2*sin(t*3)
 })
 set(0)
}

export function demo(id,ctx){
 return ({ratings,dilemma,'signals-demo':signals,'trail-demo':trail})[id](ctx)
}
