import * as T from './three.js'
import {makeMomo} from './momo.js?v=atlas'
import {batch} from './scenery.js'

const {PI,sin,cos,abs,floor}=Math
const gold=0xffbf50,oak=0x84412a,ink=0x112b39,ivory=0xffefc8,rose=0xf24c57,
      mint=0x50eac5,blue=0x256b85,wood=0xbd6034,leaf=0x398a46
const light=color=>new T.MeshBasicMaterial({color})
function put(p,o,x=0,y=0,z=0){
 o.position.set(x,y,z);p.add(o);return o
}
const group=(p,...a)=>put(p,new T.Group(),...a)
const shape=(p,geo,c,...a)=>put(p,new T.Mesh(geo,c.isMaterial?c:new T.MeshLambertMaterial({color:c})),...a)
const box=(p,c,x,y,z,w,h,d)=>shape(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const drum=(p,c,x,y,z,r,h,base=r,n=28)=>shape(p,new T.CylinderGeometry(r,base,h,n),c,x,y,z)
function orb(p,c,x,y,z,w,h=w,d=w){
 const o=shape(p,new T.SphereGeometry(1,14,9),c,x,y,z);o.scale.set(w,h,d);return o
}
function hoop(p,c,x,y,z,r,w=.024){
 return shape(p,new T.TorusGeometry(r,w,7,28),c,x,y,z)
}
function arc(p,c,x,y,z,r,w,a){
 const o=shape(p,new T.TorusGeometry(r,w,7,32,a),c,x,y,z)
 o.rotation.x=PI/2
 return o
}
const both=[-1,1]

// The museum keeps a miniature on each stand and a moving, enlarged copy on the turntable.
function artifact(id,p){
 switch(id){
 case 'bag':{
  const basket=drum(p,0xe69a48,0,.31,0,.48,.58,.34,14)
  basket.scale.z=.75
  for(let j=0;j<7;j++){
   const line=hoop(p,[rose,gold,blue,ivory][j%4],0,.05+j*.086,0,.35+j*.021,.031)
   line.rotation.x=PI/2;line.scale.y=.76
  }
  for(const s of both)hoop(p,oak,0,.66,s*.21,.31,.035)
  for(let j=-1;j<=1;j++){
   const x=j*.235
   orb(p,[rose,0xff781a,0xb2da38][j+1],x,.63,.01,.154)
   orb(p,leaf,x+.04,.78,0,.089,.039,.047).rotation.z=.53
  }
  break
 }
 case 'postcard':{
  const card=group(p,0,.402,0);card.rotation.x=-.37
  box(card,ivory,0,0,0,1.09,.787,.06)
  box(card,0x67bfd3,0,.037,.037,.99,.617,.016)
  orb(card,gold,.301,.22,.05,.088,.088,.016)
  for(const [x,y,c,h] of [[.06,-.065,0x4b7286,.203],[-.2,-.15,0x398656,.165],[.24,-.175,leaf,.118]]){
   orb(card,c,x,y,.07,.25,h,.023)
  }
  box(card,blue,0,-.22,.092,.99,.105,.018)
  for(let i=0;i<3;i++){
   const x=-.19+i*.107,h=i===1?.312:.211
   box(card,ivory,x,-.105+h/2,.105,.105,h,.041)
   box(card,ink,x,-.166+h,.135,.033,.061,.016)
   drum(card,rose,x,h-.057,.105,0,.124,.083,4)
  }
  for(let i=0;i<3;i++)box(card,oak,-.315+i*.225,-.327,.033,.182,.017,.011)
  break
 }
 case 'robot':{
  for(const s of both){
   orb(p,ink,s*.16,.075,0,.135,.076,.172)
   orb(p,blue,s*.28,.297,0,.089,.16,.11).rotation.z=s*.3
  }
  orb(p,ivory,0,.316,0,.274,.252,.207)
  orb(p,rose,0,.31,.192,.057)
  const head=group(p,0,.69,0);head.rotation.set(-.26,0,-.1)
  orb(head,ivory,0,0,0,.391,.303,.289)
  orb(head,ink,0,-.014,.169,.324,.215,.15)
  for(const s of both){
   orb(head,light(mint),s*.128,0,.308,.032,.073,.017)
   orb(head,gold,s*.377,0,0,.074,.118,.114)
  }
  drum(head,ink,0,.33,0,.018,.19)
  orb(head,light(rose),0,.451,0,.059)
  break
 }
 case 'notebook':{
  const book=group(p,0,.242,0);book.rotation.x=.47
  for(const s of both){
   const page=group(book,s*.24,0,0);page.rotation.z=s*.104
   box(page,0x772e40,0,0,0,.5,.049,.77)
   box(page,ivory,0,.056,0,.46,.085,.724)
   for(let j=0;j<8;j++){
    const z=-.252+j*.07
    if(s===1)box(page,j===0?rose:blue,-.035,.105,z,j%3?.315:.217,.013,.019)
    else {
     box(page,blue,0,.106,z,.22*abs(cos(j*.73)),.013,.016)
     for(const d of both)orb(page,d===1?rose:mint,d*.109*cos(j*.73),.118,z,.04)
    }
   }
  }
  box(book,rose,.065,.11,.291,.055,.015,.353)
  break
 }
 case 'prototype':{
  box(p,0x12676a,0,.11,0,.91,.14,.68)
  for(let j=0;j<6;j++)for(const s of both)box(p,gold,-.342+j*.136,.191,s*.273,.062,.029,.082)
  box(p,ink,-.195,.239,0,.293,.116,.3)
  for(const s of both){
   drum(p,s<0?rose:mint,.219,.247,s*.119,.084,.141)
   hoop(p,s<0?gold:rose,0,.214,s*.176,.298,.028)
  }
  const screen=group(p,.02,.571,-.19);screen.rotation.x=-.25
  box(screen,ink,0,0,0,.623,.396,.092)
  box(screen,blue,0,0,.049,.557,.327,.024)
  for(let j=0;j<8;j++)box(screen,light(mint),-.21+j*.059,0,.069,.029,.072+.18*abs(sin(j*.83)),.018)
  break
 }
 case 'boots':{
  for(const s of both){
   const boot=group(p,s*.222,0,0);boot.rotation.y=s*.22
   orb(boot,ink,0,.077,.02,.212,.077,.431)
   orb(boot,wood,0,.191,.05,.199,.142,.368)
   orb(boot,oak,0,.36,-.154,.18,.277,.199)
   drum(boot,gold,0,.554,-.162,.187,.087)
   drum(boot,ink,0,.599,-.162,.143,.012)
   for(let j=0;j<4;j++)box(boot,ivory,0,.335+.043*j,.112-j*.022,.233,.024,.034).rotation.z=j%2?.18:-.18
  }
  break
 }
 case 'collar':{
  const band=group(p,0,.367,0);band.rotation.x=.963
  hoop(band,rose,0,0,0,.39,.091)
  for(let j=0;j<10;j++)orb(band,gold,.39*cos(j*.628),.39*sin(j*.628),.086,.033)
  box(band,gold,0,-.392,0,.213,.185,.192)
  box(band,oak,0,-.398,.097,.144,.115,.011)
  drum(p,gold,0,.163,.458,.148,.044).rotation.x=1.2
  orb(p,ink,0,.134,.488,.058,.046,.017)
  for(let j=-1;j<=1;j++)orb(p,ink,j*.059,.209-.02*abs(j),.468,.023)
  break
 }
 case 'drawer':{
  for(const s of both)box(p,wood,s*.463,.3,0,.074,.6,.627)
  box(p,oak,0,.317,-.293,.951,.555,.059)
  for(const y of [.052,.59])box(p,oak,0,y,0,1.063,.104,.701)
  for(const x of [-.402,.402])box(p,gold,x,.649,0,.055,.019,.68)
  break
 }
 }
 batch(p)
 if(id==='drawer'){
  const drawer=group(p);drawer.name='tray'
  box(drawer,ink,0,.143,.035,.83,.058,.541)
  for(const s of both)box(drawer,oak,s*.393,.241,.036,.042,.225,.54)
  box(drawer,wood,0,.318,.299,.827,.396,.083)
  box(drawer,oak,0,.318,.346,.716,.287,.021)
  orb(drawer,gold,0,.32,.392,.085)
  box(drawer,ivory,0,.194,.03,.56,.046,.387).rotation.y=.1
  orb(drawer,rose,.122,.221,.064,.073,.022,.073)
  batch(drawer)
 }
}

function study(id,ctx){
 const {Museum,Journey}=window,{items}=Museum
 const destinations={bag:'momo',postcard:'momo',robot:'evaluation',notebook:'sensors',prototype:'studio',boots:'trail',collar:'meet',drawer:'report'}
 const plinths=group(ctx.root),turn=group(ctx.root,0,.338,0)
 drum(plinths,ink,0,.104,0,1.19,.2,1.251)
 drum(plinths,gold,0,.231,0,1.174,.062,1.218)
 drum(plinths,0x19555c,0,.294,0,1.111,.076)
 const key=group(turn)
 hoop(key,gold,-.384,0,0,.251,.069)
 box(key,gold,.279,0,0,.875,.109,.102)
 for(const x of [.41,.626])box(key,gold,x,-.103,0,.109,.211,.102)
 key.rotation.set(-.442,0,.59);key.position.y=.696
 batch(key)
 const pieces=[0,1,2].map(j=>{
  const piece=arc(ctx.root,light(gold),0,.34,0,1.051,.029,PI*.62)
  piece.rotateZ(j*2*PI/3);return piece
 })
 const slots=[[-1.95,-1.49],[-.741,-2.126],[.741,-2.126],[1.95,-1.49],[2.413,.32],[1.422,1.739],[-1.422,1.739],[-2.413,.32]]
 const stands=items.map(({id,title},i)=>{
  const [x,z]=slots[i],base=group(ctx.root,x,0,z)
  drum(base,ink,0,.076,0,.581,.132,.607)
  drum(base,blue,0,.153,0,.536,.045)
  arc(base,gold,0,.151,0,.558,.026,2*PI)
  batch(base)
  const ring=arc(base,light(mint),0,.18,0,.559,.028,2*PI)
  const trinket=group(base,0,.177,0)
  artifact(id,trinket)
  trinket.rotation.y=-x*.143
  const display=trinket.clone()
  turn.add(display);display.position.y=0;display.rotation.y=0;display.scale.setScalar(1.62)
  ctx.pick(base,()=>select(i),title)
  return {trinket,display,ring}
 })
 batch(plinths)
 let active=-1,open=false,phase=0
 function select(i){
  active=i;phase=0
  const item=items[i],drawer=item?.id==='drawer'
  const before=Journey.get()
  if(item&&(!drawer||Museum.prompt(before))&&!before.museum.includes(item.id))Journey.record('museum',item.id)
  const state=Journey.get(),found=state.museum,prompt=Museum.prompt(state)
  open=drawer&&!!prompt
  key.visible=!item
  stands.forEach(({display,ring},j)=>{
   display.visible=j===i
   ring.visible=found.includes(items[j].id)||j===7&&!!prompt
  })
  pieces.forEach((p,j)=>p.visible=found.length>j)
  const next=items.findIndex(it=>it.id!=='drawer'&&!found.includes(it.id))
  const buttons=[]
  if(prompt&&!drawer&&!found.includes('drawer'))buttons.push(['Open drawer',()=>select(7),'primary'])
  buttons.push([next>=0?'Next find':'Next object',()=>select(next>=0?next:(i+1)%items.length),buttons.length?'':'primary'])
  if(item&&(!drawer||open)){
   const dest=destinations[item.id]
   buttons.push([drawer?'Your report':dest==='momo'?'Lost Atlas':item.action,()=>ctx.run(dest)])
  }
  if(!drawer&&(found.includes('drawer')||!prompt))buttons.push(['Drawer',()=>select(7)])
  const count=Math.min(3,found.length)
  const title=open?'Your design challenge':item?.title||'A key in three pieces'
  let text=item?.text||'Pick any object on the rim. Your first three finds shape a design challenge inside the drawer. Use the arrow keys to browse.'
  if(drawer)text=prompt||'Find '+(3-count)+' more '+(count===2?'object':'objects')+' to unlock the drawer. The first gives you an idea, the second a person and the third a constraint.'
  const status=(item?.place||'My study')+' · '+found.length+'/8 found · '+(prompt?'Drawer unlocked':count+'/3 key pieces')
  ctx.ui({status,title,text,buttons})
 }
 const advance=()=>select((active+1)%items.length)
 ctx.pick(turn,advance,'Next object')
 ctx.key(k=>{
  if(k==='arrowleft'||k==='arrowup')select(active<1?7:active-1)
  else if(k==='arrowright'||k==='arrowdown')advance()
  else if(k==='enter'||k==='e')selectNext()
 })
 function selectNext(){
  const s=Journey.get()
  if(Museum.prompt(s)&&!s.museum.includes('drawer'))return select(7)
  const i=items.findIndex(it=>!s.museum.includes(it.id)&&it.id!=='drawer')
  if(i<0)advance()
  else select(i)
 }
 ctx.tick((t,dt)=>{
  phase+=dt
  turn.rotation.y=.4*sin(1.05*phase)
  turn.position.y=.375+.04*sin(t*2)
  for(const [j,{trinket,display}] of stands.entries()){
   trinket.position.y=.177+(j===active?.109+.053*sin(t*3):0)
   if(j===7)display.getObjectByName('tray').position.z=open?.426*Math.min(1,phase*2.9):0
  }
 })
 select(items.findIndex(it=>it.id===({cabinet:'postcard',tinybot:'robot',chest:'drawer'})[id]))
}

// Each run ends at a puddle, the edge of the board, or the ball.
const ponds=[
 ['.....','.##..','#.#.#','....#','....#'],
 ['...#.','.#...','..#.#','..#..','.....'],
 ['.#...','.#...','#...#','#....','.....']
]
const directions={arrowup:-5,arrowleft:-1,arrowdown:5,arrowright:1,w:-5,a:-1,s:5,d:1}
const names={'-5':'up','-1':'left',5:'down',1:'right'}
const col=i=>i%5,row=i=>floor(i/5),X=i=>(col(i)-2)*.896,Z=i=>(row(i)-2)*.896
const inLine=(pos,d)=>abs(d)===5||row(pos)===row(pos+d)
function slide(map,pos,d){
 while(pos!==4&&inLine(pos,d)&&map[pos+d]==='.')pos+=d
 return pos
}
function solve(map,from){
 const queue=[[from,[]]],seen=new Set([from])
 for(const [p,path] of queue){
  if(p===4)return path
  for(const d of [-5,-1,5,1]){
   const dest=slide(map,p,d)
   if(!seen.has(dest)){
    seen.add(dest);queue.push([dest,path.concat(d)])
   }
  }
 }
 return null
}

function fetchPond(ctx,index){
 const map=ponds[index].join(''),par=solve(map,20).length
 const board=group(ctx.root),history=[],ripples=[],targets=[]
 let pos=20,run=null,won=false
 box(board,ink,0,.063,0,4.57,.125,4.57)
 box(board,gold,0,.138,0,4.565,.032,4.565)
 box(board,0x25638c,0,.165,0,4.523,.037,4.523)
 for(let i=0;i<25;i++){
  const x=X(i),z=Z(i),wet=map[i]==='#'
  const tile=group(ctx.root,x,0,z)
  if(wet){
   box(tile,0x1d97bf,0,.185,0,.869,.04,.869)
   const waves=group(ctx.root,x,.225,z)
   for(let j=0;j<2;j++){
    const line=arc(waves,light(0x84e2ff),-.086,0,-.022,.196+j*.096,.012,PI*1.33)
    line.scale.y=.67;line.rotateZ(.83)
   }
   batch(waves);ripples.push(waves)
   drum(tile,leaf,.196,.218,.157,.123,.022,.129,9)
   for(const s of both)orb(tile,0xff97b4,.188+s*.037,.277,.161,.043,.059,.04).rotation.z=-s*.5
   orb(tile,gold,.181,.279,.181,.039)
  }else{
   box(tile,0x5a774a,0,.22,0,.869,.126,.869)
   box(tile,i%2?0xa5d675:0x82bf6c,0,.294,0,.852,.066,.852)
   for(let j=0;j<3;j++){
    const b=drum(tile,leaf,-.34+j*.058,.379,-.32+sin(i+j)*.042,0,.075+j*.019,.025,5)
    b.rotation.z=.38*(1-j)
   }
   if(i%3===2)orb(tile,ivory,-.296,.439,-.334,.041)
  }
  batch(tile)
  ctx.pick(tile,()=>choose(i),'Row '+(row(i)+1)+', column '+(col(i)+1))
  targets.push(arc(ctx.root,light(0xffed7f),x,.34,z,.257,.036,2*PI))
 }
 batch(board)
 const ball=group(ctx.root,X(4),.572,Z(4))
 orb(ball,0xff3c33,0,0,0,.211)
 for(const s of both)hoop(ball,ivory,0,0,s*.087,.192,.015)
 batch(ball)
 arc(ctx.root,light(gold),X(4),.343,Z(4),.313,.036,2*PI)
 ctx.pick(ball,()=>choose(4),'Fetch the ball')
 const momo=makeMomo(T),dog=put(ctx.root,momo.root,X(pos),.334,Z(pos))
 momo.wear(ctx.scarf?.())
 dog.scale.setScalar(.46);dog.rotation.y=1.54
 const shade=orb(ctx.root,0x507748,X(pos),.328,Z(pos),.238,.013,.162)
 const reset=()=>{ctx.clear();fetchPond(ctx,index)}
 const next=()=>{ctx.clear();fetchPond(ctx,index+1)}
 function show(text='Reach the red ball. Momo runs until water or the edge. Tap a gold ring or use the arrow keys.'){
  const status='Pond '+(index+1)+'/3 · '+history.length+(history.length===1?' move':' moves')+' · Par '+par
  const title=won?(index===2?'Three ponds, four dry paws!':'Got it!'):'Dry paws, please.'
  const buttons=won?[
   index<2?['Next pond',next,'primary']:['Your report',()=>ctx.run('report'),'primary'],
   ['Replay pond',reset],['Keep exploring',()=>ctx.close()]
  ]:[
   ['←',()=>move(-1)],['↑',()=>move(-5)],['↓',()=>move(5)],['→',()=>move(1)],
   ['Undo',history.length?undo:null],['Hint',hint],['Reset',reset]
  ]
  ctx.ui({status,title,text,buttons})
  targets.forEach(t=>t.visible=false)
  if(!won)for(const d of [-5,-1,5,1]){
   const end=slide(map,pos,d)
   if(end!==pos)targets[end].visible=true
  }
 }
 function choose(i){
  if(row(i)===row(pos)&&i!==pos)move(i>pos?1:-1)
  else if(col(i)===col(pos)&&i!==pos)move(i>pos?5:-5)
  else if(!won)show('Choose a gold ring in Momo’s row or column.')
 }
 function travel(dest){
  const dx=X(dest)-X(pos),dz=Z(dest)-Z(pos)
  run={x:X(pos),z:Z(pos),dx,dz,time:0,duration:.12+Math.hypot(dx,dz)*.084}
  dog.rotation.y=Math.atan2(dx,dz)
  pos=dest
 }
 function move(d){
  if(won)return
  const dest=slide(map,pos,d)
  if(dest===pos)return show(inLine(pos,d)&&map[pos+d]==='#'?'Wet paws? No thanks. Try a different direction.':'That’s the edge. Try another way.')
  history.push(pos);travel(dest)
  if(pos===4){
   won=true
   window.Journey.record('fetch',index+1)
   show(history.length===par?'A perfect route. Every paw stayed dry.':'Momo brought back the ball in '+history.length+' moves.')
  }else show(solve(map,pos)?'Momo ran '+names[d]+'. Pick the next gold ring.':'No route from here. Try Undo.')
 }
 function undo(){
  if(!won&&history.length){travel(history.pop());show('One step back.')}
 }
 function hint(){
  if(won)return
  const plan=solve(map,pos)
  show(plan?'Try going '+names[plan[0]]+'.':'No dry route from here. Undo or reset.')
 }
 ctx.key(k=>{
  if(won){
   if(k==='enter'||k==='e'){if(index<2)next();else ctx.run('report')}
  }else if(Object.hasOwn(directions,k))move(directions[k])
  else if(k==='u'||k==='z'||k==='backspace')undo()
  else if(k==='h')hint()
  else if(k==='r')reset()
 })
 ctx.tick((t,dt)=>{
  ripples.forEach((r,j)=>{r.rotation.y=.213*sin(t*2+j);r.position.y=.227+.009*sin(j+3*t)})
  if(run){
   run.time+=dt
   const f=Math.min(1,run.time/run.duration)
   dog.position.set(run.x+run.dx*f,.334+.045*sin(PI*f),run.z+run.dz*f)
   shade.position.set(dog.position.x,.328,dog.position.z)
   if(f>=1)run=null
  }
  if(won&&!run){
   dog.rotation.y=.1*sin(3*t)
   ball.scale.setScalar(.57)
   ball.position.set(X(4),.703+.012*cos(3*t),Z(4)+.396)
  }else{
   ball.position.y=.646+.084*sin(3.34*t);ball.rotation.y=1.61*t
  }
  momo.update(t,run?1:0)
 })
 show()
}

export function collection(id,ctx){
 if(id==='fetch')fetchPond(ctx,0)
 else study(id,ctx)
}
