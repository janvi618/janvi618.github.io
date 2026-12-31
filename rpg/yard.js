import * as T from './three.js'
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

// The same room and the same Momo are used throughout. The three entrance
// actions point at their corresponding exhibits, even on a return visit.
const tau=2*PI
function plinth(p,r=1,tint=blue){
 const foot=group(p)
 for(const [y,h,top,base,c] of [
  [.085,.16,1,1.07,ink],[.207,.084,.925,1,gold],[.554,.61,.77,.9,tint],
  [.83,.082,.87,.88,ink],[.91,.09,1,.867,gold],[1,.11,.963,1,ink]
 ])drum(foot,c,0,y,0,r*top,h,r*base,12)
 for(let j=0;j<12;j++){
  const a=j*tau/12
  const post=group(foot,r*.833*sin(a),.541,r*.833*cos(a))
  post.rotation.y=a
  box(post,gold,0,0,0,.047,.59,.049).rotation.x=-.205
 }
 batch(foot)
 return arc(p,light(mint),0,1.062,0,r*.904,.037,tau)
}

function museum(id,ctx){
 const {Museum,Journey}=window,{items}=Museum
 const targets={cabinet:'postcard',tinybot:'robot',chest:'drawer'}
 const placements={
  bag:[-6,1.36,'Market bag','momo','Lost Atlas'],
  postcard:[-6,-3.5,'Postcard','momo','Lost Atlas'],
  robot:[0,-5,'Tiny robot','evaluation','AI judge'],
  notebook:[-3.72,5.77,'Notebook','sensors','Kitchen study'],
  prototype:[6,1.36,'Prototype','studio','Studio'],
  boots:[3.72,5.77,'Trail shoes','trail','The trail'],
  collar:[0,.25,'Collar','meet','Meet Momo'],
  drawer:[6,-3.5,'Locked drawer','report','Your report']
 }
 let active=null,phase=0,open=false
 const exhibits=new Map()
 for(const item of items){
  const [x,z,title,dest,link]=placements[item.id]
  const stand=group(ctx.root,x,0,z),a=Math.atan2(-x,2-z)
  const drawer=item.id==='drawer',large=z<0
  const r=large?1.42:1.01,offset=large?2.55:2.07
  stand.rotation.y=a
  const ring=plinth(stand,r,drawer?0x823744:large?0x583563:blue)
  const prop=group(stand,0,1.067,0)
  artifact(item.id,prop)
  prop.scale.setScalar(large?2.1:1.55)
  const handle=ctx.spot({title,x,z,y:item.id==='robot'?4.08:large?3.3:2.84,
   r,range:offset+.38,stand:{x:x+offset*sin(a),z:z+offset*cos(a)},object:stand,
   color:drawer?'#ff9c6b':'#ffdc81',action:()=>inspect(item)})
  exhibits.set(item.id,{prop,ring,handle,dest,link,stand,r})
 }
 const chest=exhibits.get('drawer'),tray=chest.prop.getObjectByName('tray')
 const key=group(chest.stand,0,2.93,0),parts=[group(key),group(key),group(key)]
 hoop(parts[0],light(gold),-.445,0,0,.233,.074)
 box(parts[1],light(gold),.04,0,0,.565,.107,.13)
 box(parts[2],light(gold),.523,0,0,.402,.107,.13)
 for(const x of [.435,.663])box(parts[2],light(gold),x,-.122,0,.099,.196,.129)
 for(const p of parts)batch(p)
 const go=key=>()=>ctx.walk(exhibits.get(key).handle)
 function inspect(item){
  if(item){
   active=item.id;phase=0
   const [x,z]=placements[active]
   ctx.face(x,z)
   const state=Journey.get()
   if(!state.museum.includes(active)&&(active!=='drawer'||Museum.prompt(state)))Journey.record('museum',active)
  }
  const state=Journey.get(),found=state.museum,question=Museum.prompt(state)
  const count=Math.min(3,found.length),drawer=active==='drawer'
  open=found.includes('drawer')
  parts.forEach((part,j)=>part.visible=j<count)
  const next=items.find(it=>it.id!=='drawer'&&!found.includes(it.id))
  for(const [k,entry] of exhibits){
   const earned=found.includes(k),ready=k==='drawer'&&!!question
   entry.ring.visible=earned||ready
   entry.handle.mark(earned,!earned&&(ready||(!question&&k===next?.id)))
  }
  chest.handle.rename(open?'Design challenge':question?'Open drawer':'Locked drawer')
  let title=item?.title||'A key in three pieces'
  let text=item?.text||'Walk to any three exhibits. Your first find gives you an idea, your second a person and your third a constraint.'
  if(drawer){
   if(question){title='Your design challenge';text=question}
   else text='Find '+(3-count)+' more '+(count===2?'object':'objects')+' to unlock the drawer. Each new discovery adds a piece to the key.'
  }else if(!item&&question){
   title='Welcome back'
   text=open?'Your challenge is still in the drawer. Visit any exhibit to read its story.':'The key is complete. Open the drawer to discover your design challenge.'
  }
  const buttons=[]
  if(!drawer&&question&&!open)buttons.push(['Open drawer',go('drawer')])
  const browse=next||items[(items.indexOf(item)+1)%items.length]
  buttons.push([next?'Next find':'Next object',go(browse.id)])
  if(item&&(!drawer||open)){
   const entry=exhibits.get(active)
   buttons.push([entry.link,()=>ctx.run(entry.dest)])
  }
  if(!drawer&&(open||!question))buttons.push(['Drawer',go('drawer')])
  const status=(item?.place||'Museum')+' · '+found.length+'/8 · '+(open?'Discovery seal earned':question?'Drawer unlocked':count+'/3 key pieces')
  ctx.ui({title,text,status,buttons})
 }
 ctx.tick((t,dt)=>{
  phase+=dt
  for(const [k,{prop}] of exhibits){
   if(k==='drawer')continue
   const live=k===active
   prop.position.y=1.067+(live?.135+.063*sin(t*2.7):0)
   prop.rotation.y=live?.235*sin(phase*1.4):0
  }
  key.rotation.z=.28+.07*sin(t*2)
  key.position.y=2.96+.055*sin(t*2.2)
  tray.position.z+=((open?.43:0)-tray.position.z)*(1-Math.exp(-dt*6))
 })
 if([...exhibits.values()].some(({stand,r})=>Math.hypot(ctx.player.x-stand.position.x,ctx.player.z-stand.position.z)<r+.56))ctx.place(0,5.35)
 inspect(null)
 if(targets[id])go(targets[id])()
 else ctx.face(0,-3)
}
// The clues are also the answers. Momo noses a real pair of shoes, a
// fossil, a trail map, etc. The second clasp swaps the objects in place.
function clue(j,p){
 if(j===2)return artifact('boots',p)
 if(j===0){
  orb(p,0x926957,0,.405,0,.51,.407,.244)
  const shell=group(p,0,.43,.185);shell.rotation.x=-.23
  for(let n=0;n<30;n++){
   const a=.331*n,r=.048+n*.0098
   orb(shell,n%2?0xf7d5a4:0xffe8c7,r*cos(a),r*sin(a),.06,.042+n*.0025,.049+n*.002,.066)
  }
 }else if(j===1){
  orb(p,ivory,0,.418,0,.332,.161,.264)
  for(const s of both){
   box(p,ink,s*.168,.195,0,.046,.284,.05)
   box(p,ink,s*.168,.054,0,.046,.046,.46)
   for(const a of both){
    box(p,ink,s*.252,.432,a*.168,.465,.044,.052).rotation.y=-s*a*.573
    drum(p,rose,.442*s,.506,.296*a,.063,.135)
    box(p,blue,.442*s,.587,.296*a,.446,.028,.067).rotation.y=s*a*.87
   }
  }
  orb(p,ink,0,.345,.245,.108);orb(p,light(mint),0,.345,.346,.05)
 }else if(j===3){
  for(let n=-1;n<2;n++){
   const page=group(p,.335*n,.436,0)
   page.rotation.set(-.217,n===0?-.268:.268,0)
   box(page,ivory,0,0,0,.35,.8,.042)
   box(page,0x74bf8f,0,.024,.022,.321,.721,.018)
   for(let i=0;i<7;i++)orb(page,blue,-.138+.046*i,.122*sin(i*.92+n*1.13),.044,.033,.043,.018)
  }
  for(const s of both){
   drum(p,rose,s*.319,.537,.117,.065,.192,.004,10)
   orb(p,rose,s*.319,.653,.117,.088)
   orb(p,ivory,s*.319,.666,.194,.036)
  }
 }else if(j===4){
  box(p,oak,0,.401,0,.769,.803,.274)
  box(p,ivory,0,.41,.135,.717,.738,.052)
  for(let j=0;j<6;j++)hoop(p,gold,-.369,.104+j*.12,0,.163,.024).rotation.x=PI/2
  drum(p,rose,0,.348,.176,.16,.182,.116)
  for(let n=-2;n<3;n++)orb(p,0xfda99d,n*.063,.474-.018*abs(n),.191,.061,.062,.075)
  orb(p,rose,0,.563,.18,.048)
  for(const y of [.173,.664])box(p,oak,0,y,.17,.37,.023,.017)
 }else if(j===5){
  box(p,rose,0,.344,0,.932,.614,.424)
  box(p,ink,0,.47,.025,.963,.113,.419)
  box(p,ink,-.178,.685,0,.323,.104,.259)
  drum(p,gold,.318,.687,0,.083,.095)
  for(const [z,r,c] of [[.249,.233,ink],[.313,.207,gold],[.354,.17,blue],[.38,.136,ink]])drum(p,c,0,.309,z,r,.077).rotation.x=PI/2
  orb(p,light(mint),.045,.374,.436,.043)
  box(p,ivory,-.341,.557,.225,.108,.092,.045)
 }else if(j===6){
  box(p,wood,0,.452,0,.748,.9,.154)
  box(p,ivory,0,.442,.082,.676,.824,.057)
  for(let n=0;n<5;n++){
   box(p,blue,.076,.15+n*.142,.116,.368,.028,.022)
   orb(p,leaf,-.215,.15+n*.142,.116,.046,.046,.027)
  }
  box(p,gold,0,.871,.131,.389,.112,.059)
 }else if(j===7){
  box(p,blue,0,.408,0,.995,.815,.271)
  box(p,rose,0,.727,.136,.994,.176,.052)
  box(p,ivory,0,.333,.136,.942,.601,.056)
  for(const s of both)hoop(p,gold,s*.336,.796,0,.144,.031).rotation.y=PI/2
  for(let c=-2;c<=2;c++)for(let r=-1;r<=1;r++)box(p,ink,.18*c,.331+.161*r,.171,.101,.075,.021)
  hoop(p,rose,-.36,.491,.193,.103,.026)
  box(p,rose,.044,.491,.198,.521,.038,.027)
  for(const s of both)box(p,rose,.287,.491+s*.041,.196,.128,.043,.031).rotation.z=-s*.779
 }else{
  for(const s of both){
   const palm=group(p,.209*s,.381,0)
   palm.rotation.z=s*.413
   box(palm,blue,0,-.242,0,.311,.123,.229)
   orb(palm,gold,0,-.04,0,.178,.21,.105)
   orb(palm,gold,-s*.151,-.041,.021,.069,.136,.071).rotation.z=s*.45
   for(let n=-1.5;n<2;n++)orb(palm,gold,n*.076,.148,0,.043,.177-.035*abs(n),.071)
   for(let n=0;n<2;n++)box(p,light(gold),s*(.44+n*.122),.77-n*.153,0,.048,.16,.042).rotation.z=-s*(n+.57)
  }
 }
 batch(p)
}

function backpack(ctx,phase){
 const x=Math.hypot(ctx.player.x,ctx.player.z+2.39)<1.7?(ctx.player.x<0?2.64:-2.64):0
 const pack=group(ctx.root,x,0,-2.39)
 const straps=group(pack)
 box(straps,0x276151,0,.874,0,1.93,1.736,1.056)
 box(straps,0x17393c,0,1.75,0,1.731,.034,.836)
 hoop(straps,oak,0,1.837,-.46,.317,.078)
 for(const s of both){
  box(straps,0x488565,s*1.033,.644,0,.373,1.03,.783)
  box(straps,oak,s*1.033,1.163,0,.409,.131,.807)
  box(straps,oak,s*.61,.91,.553,.185,1.655,.131)
  box(straps,gold,s*.61,.918,.658,.369,.32,.099)
  box(straps,ink,s*.61,.918,.712,.243,.196,.034)
 }
 box(straps,0x478869,0,.511,.667,.911,.747,.362)
 box(straps,wood,0,.885,.666,.958,.14,.426)
 hoop(straps,gold,0,.515,.859,.198,.034)
 box(straps,ivory,0,.52,.866,.094,.278,.037).rotation.z=-.54
 batch(straps)
 const clasps=both.map(s=>orb(pack,light(mint),.61*s,.919,.747,.087))
 const lid=group(pack,0,1.789,-.53)
 box(lid,wood,0,0,.598,2.094,.214,1.226)
 for(const s of both)box(lid,oak,s*.61,.106,.554,.18,.062,1.136)
 batch(lid)
 const stash=group(pack)
 orb(stash,0xd8e648,.51,.21,.104,.289)
 box(stash,ivory,-.228,.17,.05,.74,.72,.069).rotation.z=.21
 box(stash,leaf,-.228,.17,.096,.64,.62,.026).rotation.z=.21
 batch(stash)
 ctx.tick((t,dt)=>{
  const n=phase()
  clasps.forEach((m,i)=>m.visible=i<n)
  lid.rotation.x+=((n===2?-1.376:0)-lid.rotation.x)*(1-Math.exp(-dt*6))
  stash.position.y=1.15-lid.rotation.x*.464
 })
 return {pack,x,z:-2.39}
}

function trailCase(root,tint){
 const casework=group(root)
 box(casework,oak,0,.285,0,1.88,.534,1.376)
 box(casework,tint,0,.614,0,1.92,.187,1.41)
 for(const s of both){
  box(casework,ink,s*.639,.368,0,.178,.736,1.425)
  box(casework,gold,s*.639,.471,.724,.242,.211,.041)
  box(casework,oak,s*.639,.471,.753,.144,.116,.027)
  box(casework,gold,s*.201,.372,.748,.073,.073,.138)
 }
 box(casework,ink,0,.369,.81,.451,.068,.083)
 batch(casework)
 return arc(root,light(rose),0,.043,0,1.234,.046,tau)
}

function quiz(ctx,isPack){
 const {Journey,Village}=window
 const finds=Journey.get().finds,scholar=Village.gift()==='scholar'
 let phase=isPack?(finds.includes('pack-2')?2:finds.includes('pack-1')?1:0):2
 const bag=isPack&&backpack(ctx,()=>phase)
 const names=[['Fossils','Drone','Long run'],['Trip planner','Recipes','Photo filter'],['Sign-ups','Use it again Monday','Applause']]
 const questions=['How does Janavi like to spend time in the woods?','What did Janavi build to change plans without cell service?','After a great AI demo, what tells Janavi a tool might last?']
 const places=isPack?[[-5.39,1.75],[0,3.55],[5.39,1.75]]:[[-4.77,-1.64],[0,-5.33],[4.77,-1.64]]
 const entries=[]
 function refresh(wrong=false){
  const won=isPack&&phase===2
  const status=won?'Curiosity seal earned':(isPack?'Clasp '+(phase+1)+' of 2':'Sundial · Six seals')+(scholar?' · Scholar':'')
  if(won)return ctx.ui({title:'Packed for the trail',text:'A folded map, a tennis ball and a very well-worn pair of running shoes.',status,buttons:[['Play fetch',()=>ctx.run('fetch')],['Quest log',()=>ctx.run('!journal')]]})
  const prefix=wrong?'Still locked. ':''
  const text=prefix+questions[phase]+' Walk to your answer.'
  ctx.ui({title:isPack?'The trail backpack':'One last question',text,status,buttons:[['Find a clue',()=>ctx.run(isPack?'!about':'monday')]]})
 }
 if(isPack){
  const {pack,x,z}=bag
  ctx.spot({title:'Backpack',x,z,y:2.71,r:1.14,stand:{x,z:z+2},range:2.48,object:pack,action:()=>refresh()})
 }
 function show(){
  for(const e of entries){e.handle.remove();e.root.visible=false}
  entries.length=0
  const correct=[2,0,1][phase]
  if(isPack&&phase===2){
   ctx.face(bag.x,bag.z);return refresh()
  }
  names[phase].forEach((title,n)=>{
   if(scholar&&n===(correct+1)%3)return
   const [x,z]=places[n],root=group(ctx.root,x,0,z),a=Math.atan2(-x,(isPack?5.7:2)-z)
   const tint=[0x8a4054,blue,0x246c52][n]
   const ring=isPack?trailCase(root,tint):plinth(root,1.03,tint)
   ring.visible=false
   root.rotation.y=a
   const prop=group(root,0,isPack?.75:1.075,0)
   prop.scale.setScalar(1.63);clue(phase*3+n,prop)
   const handle=ctx.spot({title,x,z,y:isPack?2.58:2.97,r:1.05,range:2.55,stand:{x:x+2.13*sin(a),z:z+2.13*cos(a)},object:root,
    action(){
     if(n!==correct){ring.visible=true;ring.material.color.setHex(rose);return refresh(true)}
     if(!isPack)return ctx.run('light')
     Journey.record('find','pack-'+(++phase))
     show()
    }})
   entries.push({root,prop,handle})
  })
  if(entries.some(e=>Math.hypot(e.root.position.x-ctx.player.x,e.root.position.z-ctx.player.z)<1.55)){
   ctx.place(0,isPack?.19:2.88)
  }
  ctx.face(0,isPack?1.72:-2.25)
  refresh()
 }
 ctx.tick(t=>entries.forEach(({prop},n)=>prop.position.y=(isPack?.839:1.151)+.05*sin(t*2+n)))
 show()
}

// Radiating paths line up with the real doors around the village square.
function sundial(ctx){
 const v=window.Village,seals=v.seals(),solved=v.lit()
 const rooms=['work','workshop','museum','cottage','harbor','lab']
 const names=['Observatory','Workshop','Museum','Cottage','Harbor','Lab']
 const keys=[],sparks=[],riddle=!solved&&seals.length===6
 const compass=group(ctx.root)
 for(const [n,k] of rooms.entries()){
  const a=n*PI/3,dx=sin(a),dz=-cos(a),won=seals.includes(k)
  const tint=won?mint:gold
  const spark=shape(compass,new T.OctahedronGeometry(.195),light(tint),dx*1.2,.585,dz*1.2)
  sparks.push(spark)
  if(riddle)continue
  let d=5.16
  if(Math.hypot(ctx.player.x-dx*d,ctx.player.z-dz*d)<1.31)d=Math.hypot(ctx.player.x,ctx.player.z)>5.6?4.25:7
  const x=dx*d,z=dz*d,root=group(ctx.root,x,0,z)
  drum(root,ink,0,.109,0,.698,.207,.78,8)
  drum(root,gold,0,.24,0,.624,.065,.696,8)
  drum(root,blue,0,.417,0,.41,.315,.59,8)
  drum(root,ink,0,.614,0,.554,.126,.416,8)
  arc(root,light(tint),0,.684,0,.479,.023,tau)
  const arch=hoop(root,gold,0,1.494,0,.697,.052);arch.rotation.y=-a
  batch(root)
  const gem=shape(root,new T.OctahedronGeometry(.37),light(tint),0,1.501,0)
  gem.scale.y=1.47
  ctx.tick(t=>{gem.rotation.y=t*1.14+a;gem.position.y=1.501+.101*sin(2*t+a)})
  const handle=ctx.spot({title:names[n],x,z,y:2.6,r:.737,object:root,range:2.3,
   stand:{x:dx*(d-1.95),z:dz*(d-1.95)},action:()=>ctx.run('@'+k),color:won?'#59e8cc':'#ffd577'})
  handle.mark(won,!won&&k===rooms.find(r=>!seals.includes(r)))
  keys.push(handle)
 }
 ctx.tick(t=>sparks.forEach((o,n)=>{
  o.rotation.y=t+n
  o.position.y=.645+.052*sin(2*t+n)
 }))
 if(riddle)return quiz(ctx,false)
 let next
 if(solved){
  const title=v.night()?'Daybreak':'Nightfall'
  const dial=ctx.spot({title,x:0,z:0,y:2.84,r:0,range:3.48,stand:{x:0,z:2.68},action:()=>ctx.run('night')})
  next=[title,()=>ctx.walk(dial)]
 }else{
  const missing=keys[rooms.findIndex(k=>!seals.includes(k))]
  next=['Find a seal',()=>ctx.walk(missing)]
 }
 ctx.face(0,0)
 ctx.ui({title:solved?'The sky remembers':'A sleeping sundial',status:'Village square · '+seals.length+'/6 seals',
  text:solved?'Turn the sundial to change the sky, or visit a gem to travel.':'Earn six seals to bring the northern lights home. Walk to a gold gem to visit a missing seal’s building.',
  buttons:[next,['Quest log',()=>ctx.run('!journal')]]})
}
const ponds=[
 ['.....','.##..','#.#.#','....#','....#'],
 ['...#.','.#...','..#.#','..#..','.....'],
 ['.#...','.#...','#...#','#....','.....']
]
const directions=[-5,1,5,-1],names={'-5':'North',1:'East',5:'South','-1':'West'}
const step=2.59,col=i=>i%5,row=i=>floor(i/5),X=i=>(col(i)-2)*step,Z=i=>(row(i)-2)*step+.35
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

// An embroidered field fills the cottage floor. Only the water changes
// between rounds. Irregular banks merge where two wet squares meet.
function patch(p,c,x,y,z,w,d=w){
 const o=shape(p,new T.CircleGeometry(1,19),c,x,y,z)
 o.rotation.x=-PI/2;o.scale.set(w,d,1)
 return o
}
function meadow(root){
 const rug=group(root,0,0,.35)
 const green=0x6d9f49
 for(const [c,y,w] of [[ink,.003,7.18],[0xc57736,.005,7.07],[gold,.007,6.99],[0x376a49,.009,6.87],[green,.011,6.72]]){
  box(rug,c,0,y,0,w*2,.002,w*2)
 }
 for(const s of both){
  for(let i=-31;i<=31;i++){
   box(rug,i%2?0xcf7949:ivory,i*.222,.011,s*7.244,.133,.013,.298)
   box(rug,gold,s*6.816,.015,i*.213,.087,.014,.087).rotation.y=PI/4
  }
 }
 for(let i=0;i<144;i++){
  const x=sin(i*49.67)*5.89,z=cos(i*31.35+.2)*5.94
  patch(rug,[0x74a94e,0x79ab4e,0x64964a][i%3],x,.014+i*.00002,z,.373+.4*abs(sin(i*2.13)),.258+.26*abs(cos(i*.35)))
  if(i%3)continue
  for(let j=-1;j<=1;j++){
   const blade=drum(rug,0x3f8344,x+j*.083,.076,z+.05*sin(i+j),0,.104+.044*(1-j*j),.039,4)
   blade.rotation.z=-.36*j
  }
  if(i%12===0)orb(rug,ivory,x,.138,z,.057)
 }
 batch(rug)
}
function pondPlants(root,map){
 const floor=group(root),waves=[]
 for(let i=0;i<25;i++)if(map[i]==='#'){
  const x=X(i),z=Z(i)
  for(const [r,c,y] of [[1.376,0x3d673c,.021],[1.289,0xdfbe69,.024],[1.209,0x4acfc4,.029],[1.036,0x208db1,.032]]){
   patch(floor,c,x,y,z,r)
   for(let j=0;j<5;j++){
    const a=i+.4*PI*j
    patch(floor,c,x+.809*cos(a),y,z+.781*sin(a),r*.435)
   }
  }
  const ripple=group(root,x-.184,.051,z-.103)
  for(const j of [0,1]){
   const ring=arc(ripple,light(0x8ce7ef),0,0,0,.526+j*.175,.021,PI*1.33)
   ring.scale.y=.674;ring.rotateZ(.91)
  }
  batch(ripple);waves.push(ripple)
  const lily=group(floor,x+.482,.064,z+.367)
  drum(lily,leaf,0,0,0,.336,.052,.359,11)
  for(let j=0;j<6;j++){
   const petal=group(lily)
   petal.rotation.y=j*PI/3
   orb(petal,j%2?0xf77f9b:0xffcee7,0,.151,.088,.077,.155,.083).rotation.x=.62
  }
  orb(lily,gold,0,.187,0,.104)
  for(let k=0;k<7;k++){
   const a=3.14+.147*k
   const reed=group(floor,x+1.235*cos(a),.02,z+1.235*sin(a))
   reed.rotation.z=.158*sin(i+k)
   drum(reed,0x497e34,0,.214,0,.019,.454,.057,5)
   if(k%2)drum(reed,0x995028,0,.476,0,.06,.19,.044,7)
  }
 }
 batch(floor)
 return waves
}

function pawTrail(root){
 const trail=group(root)
 const ring=arc(trail,light(0xffe564),0,.067,0,.742,.058,tau)
 const prints=[]
 for(let j=0;j<12;j++){
  const foot=group(trail,(j%2?.14:-.14),.047,.81+j*step/3)
  patch(foot,light(0xffda65),0,0,.073,.117,.105)
  for(let k=-1;k<=1;k++)patch(foot,light(0xfff6b7),k*.102,0,-.109+.039*k*k,.042,.059)
  batch(foot);prints.push(foot)
 }
 return {trail,ring,prints}
}

function fetchGame(ctx){
 const {player,memory,dog}=ctx
 let map,par,index,pos,history,water,waves,run=null,reveal=null
 const routes=new Map(),trails=directions.map(()=>pawTrail(ctx.root)),layers=[]
 meadow(ctx.root)
 const ball=group(ctx.root,X(4),.69,Z(4)),head=dog.getObjectByName('Head')
 orb(ball,0xf22e31,0,0,0,.404)
 for(const side of both)hoop(ball,ivory,0,0,side*.157,.378,.026)
 batch(ball)
 // Keep a caught ball attached to Momo's animated head. Return its
 // geometry to the quest for disposal when leaving after a catch.
 ctx.dispose(()=>{if(ball.parent!==ctx.root)ctx.root.add(ball)})
 const halo=arc(ctx.root,light(gold),X(4),.064,Z(4),.562,.039,tau)
 function save(){
  memory.fetch={index,pos,history:history.slice()}
  ctx.save()
 }
 function clearRoutes(){
  for(const target of routes.values())target.handle.remove()
  for(const {trail} of trails)trail.visible=false
  routes.clear();run=null
 }
 function report(text,hint=null){
  const won=pos===4
  const status='Pond '+(index+1)+'/3 · '+history.length+(history.length===1?' move':' moves')+' · Par '+par
  const title=won?(index===2?'Three ponds, four dry paws!':'Got it!'):'Dry paws, please.'
  const buttons=won?[
   index<2?['Next pond',()=>start(index+1)]:['Your report',()=>ctx.run('report')],
   ['Replay',()=>start(index)],index===2?['First pond',()=>start(0)]:['Explore',()=>ctx.close()]
  ]:[
   hint?['Run '+names[hint].toLowerCase(),()=>walk(routes.get(hint))]:['Hint',suggest],
   ...(history.length?[['Undo',undo]]:[]),['Reset',()=>start(index)]
  ]
  ctx.ui({title,status,text,buttons})
 }
 function suggest(){
  if(run)return
  const plan=solve(map,pos)
  if(!plan)return report('No dry route from here. Try Undo or Reset.')
  const d=plan[0],target=routes.get(d)
  for(const [dir,t] of routes)t.handle.mark(false,dir===d)
  ctx.face(X(target.to),Z(target.to))
  report('Try running '+names[d].toLowerCase()+' along the gold paw prints.',d)
 }
 function walk(target){
  if(!target||run||pos===4)return
  run=target
  for(const [direction,other] of routes)if(other!==target){
   other.handle.remove()
   trails[directions.indexOf(direction)].trail.visible=false
   routes.delete(direction)
  }
  ctx.walk(target.handle)
 }
 function addStop(to,d,back=false){
  const x=X(to),z=Z(to),target={to,d,back}
  target.handle=ctx.spot({
   title:back?'Undo':to===4?'Fetch!':names[d],x,z,y:1.1,r:0,range:.25,stand:{x,z},color:'#ffe564',
   action(){
    if(run&&run!==target)return
    if(back)history.pop()
    else history.push(pos)
    pos=to
    if(pos===4)window.Journey.record('fetch',index+1)
    save()
    refresh(back?'One move back.':null)
   }
  })
  routes.set(d,target)
  return target
 }
 function undo(){
  if(run||!history.length)return
  const to=history.at(-1)
  clearRoutes()
  walk(addStop(to,0,true))
 }
 function refresh(text){
  clearRoutes()
  reveal=null
  halo.visible=pos!==4
  if(pos===4){
   ball.scale.setScalar(.333)
   if(head){head.add(ball);ball.position.set(0,-.13,.35)}
   if(Number.isFinite(player.cam))reveal={angle:player.cam,zoom:player.zoom,tilt:player.tilt,elapsed:0}
   return report(history.length===par?'A perfect route. Every paw stayed dry.':'Momo caught the ball in '+history.length+' moves.')
  }
  directions.forEach((d,n)=>{
   const to=slide(map,pos,d)
   if(to===pos)return
   addStop(to,d)
   const {trail,prints}=trails[n]
   trail.visible=true
   trail.position.set(X(to),0,Z(to));trail.rotation.y=-n*PI/2
   prints.forEach((p,j)=>p.visible=j<abs((to-pos)/d)*3)
  })
  report(text||(solve(map,pos)?'Follow a trail of gold paws. Momo runs until he reaches water, the edge or the ball.':'No dry route from here. Try Undo.'))
 }
 function start(i,from=20,previous=[]){
  index=i;map=ponds[i].join('');pos=from;history=previous
  par=solve(map,20).length
  if(water)water.visible=false
  if(!layers[i]){
   const root=group(ctx.root)
   layers[i]={root,waves:pondPlants(root,map)}
  }
  water=layers[i].root;waves=layers[i].waves
  water.visible=true
  if(ball.parent!==ctx.root)ctx.root.add(ball)
  ball.scale.setScalar(1)
  ball.position.set(X(4),.69,Z(4))
  const bearing=Math.atan2(X(4)-X(pos),Z(pos)-Z(4))
  ctx.place(X(pos),Z(pos),abs(bearing-PI/4)<.01?.654:bearing)
  Object.assign(player,{zoom:7,tilt:.52})
  save();refresh('Fetch the red ball. Run along the gold paws or tap a ring. Momo stops at water or the edge.')
 }
 ctx.tick((t,dt)=>{
  waves.forEach((m,i)=>m.rotation.y=.2*sin(2*t+i))
  for(const {ring} of trails)ring.scale.setScalar(1+.071*sin(4*t))
  if(pos===4){
   // Swing around the same dog so the catch is visible in his mouth.
   if(reveal){
    const u=Math.min(1,(reveal.elapsed+=dt)/.79),f=u*u*(3-2*u)
    player.cam=reveal.angle+2.28*f
    player.zoom=reveal.zoom+(4.12-reveal.zoom)*f
    player.tilt=reveal.tilt+(.176-reveal.tilt)*f
    if(u===1)reveal=null
   }
   if(!head)ball.position.set(player.x+.84*sin(player.dir),.87,player.z-.84*cos(player.dir))
   return
  }
  ball.position.y=.658+.189*sin(3.71*t);ball.rotation.y=1.57*t
  const dx=player.x-X(pos),dz=player.z-Z(pos)
  if(!run&&Math.hypot(dx,dz)>.27){
   // The first step of a stick, key or tap chooses a dry lane. Use
   // normal world navigation and Momo's own gait for the entire run.
   const horizontal=abs(dx)>abs(dz)
   let d=horizontal?Math.sign(dx):5*Math.sign(dz)
   if(!routes.has(d)&&abs(abs(dx)-abs(dz))<.09)d=horizontal?5*Math.sign(dz):Math.sign(dx)
   if(routes.has(d))walk(routes.get(d))
   else{
    // Cancel a stray floor tap as well as bringing him back inside the
    // starting ring. Otherwise navigation keeps pushing him into water.
    if(ctx.stop)ctx.stop()
    else ctx.place(X(pos),Z(pos),player.cam)
    player.x=X(pos);player.z=Z(pos)
    ctx.status(inLine(pos,d)&&map[pos+d]==='#'?'Wet paws? Try the gold tracks.':'That’s the edge. Follow the paw prints.')
   }
  }else if(run){
   const sideways=row(run.to)===row(pos),drift=sideways?abs(dz):abs(dx)
   const left=Math.hypot(X(run.to)-player.x,Z(run.to)-player.z)
   // Finish a selected dash even if a held movement key interrupts it.
   if(drift>.35){
    if(sideways)player.z=Z(pos)
    else player.x=X(pos)
   }
   if(left<.18||drift>.35||run.left!==undefined&&left>=run.left-.0001)ctx.walk(run.handle)
   if(run)run.left=left
  }
 })
 const saved=memory.fetch
 if(saved&&Number.isInteger(saved.index)&&ponds[saved.index]&&Array.isArray(saved.history)){
  const layout=ponds[saved.index].join('')
  const moves=[...saved.history,saved.pos]
  if(moves[0]===20&&moves.slice(1).every((dest,k)=>dest!==moves[k]&&directions.some(d=>slide(layout,moves[k],d)===dest)))return start(saved.index,saved.pos,saved.history.slice())
 }
 start(0)
}

export function yard(id,ctx){
 if(id==='fetch')fetchGame(ctx)
 else if(id==='!pack')quiz(ctx,true)
 else if(id==='!sundial')sundial(ctx)
 else museum(id,ctx)
}
