// Glasshouse instruments. Each station owns its geometry, picks and animations.
// Recipes and training examples use the same saved data as the field journal.
import * as T from './three.js'
const {PI,sin,cos,floor,round,sqrt,exp,min,max}=Math, TAU=PI*2
const gold=0xe3a453, brass=0xffd67f, ivory=0xfff0ce, teak=0x643829, ink=0x1d263a
const ocean=0x186075, sea=0x32847c, mint=0x80f2c7, berry=0xdb4058, plum=0x664679
const good='#156259', dark='#19313d', red='#883851'
const mesh=(g,geo,color,x,y,z,lit=false)=>{
 const m=new T.Mesh(geo,color.isMaterial?color:lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
 g.add(m);m.position.set(x,y,z);return m
}
function group(g,x=0,y=0,z=0){
 const obj=new T.Group();g.add(obj);obj.position.set(x,y,z);return obj
}
const block=(g,c,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
function ball(g,c,x,y,z,w,h=w,d=w,lit=false){
 const a=mesh(g,new T.SphereGeometry(1,12,9),c,x,y,z,lit);a.scale.set(w,h,d);return a
}
const drum=(g,c,x,y,z,r,h,b=r,n=24)=>mesh(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
const ring=(g,c,x,y,z,r,d=.035)=>{let a=mesh(g,new T.TorusGeometry(r,d,7,32),c,x,y,z);a.rotation.x=PI/2;return a}
function plate(g,x,z,r,c=ocean){
 const f=group(g,x,0,z)
 drum(f,ink,0,.055,0,r,.10,r*1.04)
 drum(f,c,0,.136,0,r*.94,.1,r)
 ring(f,gold,0,.176,0,r*.92,.031)
 return f
}
function consoleKey(g,x,z,c){
 const f=plate(g,x,z,.43)
 drum(f,c,0,.25,0,.318,.18,.35)
 drum(f,c,0,.372,0,.26,.092,.32)
 ring(f,ivory,0,.397,0,.24,.015)
 return f
}
function carton(ctx,p,x,y,z,scale=1){
 const f=group(ctx.root,x,y,z),c=[berry,0xe79331,0x4a4388][p.choices[2]]
 f.scale.setScalar(scale)
 const cv=window.Studio.paint(document.createElement('canvas'),p),tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 tex.offset.set(29/160,20/200);tex.repeat.set(96/160,149/200)
 block(f,c,0,1.16,0,1.48,2.32,.59)
 const front=new T.MeshBasicMaterial({map:tex})
 mesh(f,new T.PlaneGeometry(1.49,2.32),front,0,1.16,.298)
 block(f,brass,0,2.332,0,1.47,.025,.54)
 block(f,c,0,2.351,.03,1.475,.02,.091)
 for(const s of [-1,1]){
  block(f,ivory,.745*s,1.22,0,.016,1.47,.43)
  for(let i=0;i<7;i++)block(f,i===0?c:ink,.755*s,1.82-i*.112,0,.017,i===0?.091:.036,.28+(i%3)*.032)
  for(let i=0;i<7;i++)block(f,ink,.755*s,.746,.16-.05*i,.017,.227,i%3?.021:.041)
 }
 f.rotation.y=-.21
 ctx.tick(t=>{f.rotation.y=-.21+.13*sin(t*1.25)})
 return f
}
const defaultRecipe={name:'Honey Skies',flavor:'Honey',texture:'Flakes',twist:'No extras',occasion:'Slow Sunday'}
const flavors={Honey:[0xffb539,0xca691f,0xffdf90],Berry:[0xe7556f,0x971c4c,0xffc4d1],Cocoa:[0x905038,0x603435,0xe3af7c]}
function dish(ctx,p,x,z,scale=1,milk=false,snap=1){
 const d=group(ctx.root,x,0,z);d.scale.setScalar(scale)
 const [main,edge,cream]=flavors[p.flavor]||flavors.Honey
 const cup=plate(d,0,0,1.27,ivory)
 const profile=[[.01,.19],[.55,.19],[.57,.27],[.72,.30],[.9,.46],[1.05,.75],[1.08,.95],[1.05,1.01],[.985,.99],[.875,.79],[.01,.77]]
 mesh(cup,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36),ocean,0,0,0)
 ring(cup,gold,0,.948,0,1.077)
 ring(cup,ivory,0,.86,0,1.073,.025)
 ring(cup,ivory,0,.777,0,1.06,.017)
 const fill=drum(d,milk?(p.twist==='Color shift'?cream:0xfff8e4):edge,0,.902,0,.949,.069)
 const pieces=group(d,0,.955,0)
 for(let i=0;i<40;i++){
  const a=i*2.399963,r=.137*sqrt(i+.4)
  const texture=i%3===0&&p.twist==='Two textures'?(p.texture==='Clusters'?'Puffs':'Clusters'):p.texture
  const f=group(pieces,r*sin(a),(i%3)*.018,r*cos(a))
  const color=i%5?main:edge
  if(texture==='Clusters'){
   for(let j=0;j<3;j++)ball(f,j===0?edge:color,.073*sin(j*TAU/3),j*.016,.074*cos(j*TAU/3),.094,.098,.087)
  }else if(texture==='Puffs'){
   ball(f,color,0,0,0,.114)
   ball(f,cream,.022,.081,.041,.052,.036,.043)
  }else{
   const flake=drum(f,color,0,0,0,.145,.062,.116,7)
   flake.scale.z=.71
   flake.rotation.z=.35*sin(i)
   ball(f,cream,.031,.037,.013,.076,.012,.021)
  }
  f.rotation.y=a
 }
 const soften=s=>{pieces.scale.y=.32+.68*s;pieces.position.y=.924+.043*s}
 soften(snap)
 if(milk)ctx.tick(t=>{pieces.rotation.y=.017*sin(t*1.9);pieces.position.x=.012*sin(t*2)})
 return {d,pieces,fill,soften}
}
function robot(ctx,x,z,size,c=sea){
 const f=group(ctx.root,x,0,z);f.scale.setScalar(size)
 plate(f,0,0,.67)
 const a=group(f,0,1.04,0)
 ball(a,c,0,-.18,0,.435,.45,.377)
 ring(a,gold,0,-.38,0,.386,.049)
 ball(a,ivory,0,-.157,.251,.295,.314,.175)
 ball(a,gold,0,-.16,.413,.099,.096,.045)
 ball(a,ivory,0,.49,0,.674,.592,.613)
 ball(a,ink,0,.483,.291,.628,.492,.445)
 const eyes=[]
 for(let s of [-1,1]){
  ball(a,c,s*.61,.427,.071,.132,.254,.217)
  eyes.push(ball(a,mint,.243*s,.517,.717,.073,.131,.044,true))
  ball(a,gold,s*.47,-.15,.04,.091,.265,.12).rotation.z=.59*s
  ball(a,ivory,s*.6,-.33,.04,.169)
 }
 drum(a,brass,0,1.18,0,.037,.36)
 ball(a,mint,0,1.392,0,.104,.104,.104,true)
 for(let i=-2;i<3;i++)ball(a,mint,.055*i,.322+i*i*.013,.716,.025,.025,.025,true)
 ctx.tick(t=>{
  a.position.y=1.04+.08*sin(t*2)
  a.rotation.y=-x*.15+.17*cos(t*1.4)
  a.rotation.x=-.26+.08*cos(t*2.33)
  eyes.forEach(e=>e.scale.y=.131*(1-.96*max(0,sin(t*1.9))**65))
 })
 return f
}
function gauge(ctx,x,z,fraction,c,title){
 const g=plate(ctx.root,x,z,.43)
 drum(g,teak,0,1.07,-.11,.185,1.74)
 const bar=drum(g,c,0,.22,.024,.253,1)
 const top=ring(g,brass,0,.23,.024,.25)
 for(let i=0;i<6;i++)ring(g,gold,0,.25+i*.326,-.11,.187,.016)
 let time=0
 const v=max(.045,min(1,fraction))*1.63
 ctx.tick((t,dt)=>{time+=dt;const h=v*(1-exp(-5*time));bar.scale.y=h;bar.position.y=.21+h*.5;top.position.y=h+.21})
 ctx.label(title,x,2.22,z,1.45,dark)
 return g
}
function effects(ctx){
 const cleanup=[],audio=window.JLab.soundKit(cleanup)
 ctx.dispose(()=>cleanup.forEach(fn=>fn()))
 return (snap,seed=873,gain=1)=>{
  const source=audio.crunch(round(100*snap)/100,seed)
  const bite=gain===1||!source.out?source:{...source,out:source.out.map(x=>x*gain)}
  audio.play(bite,()=>{})
  return bite.envelope
 }
}
function complete(id){
 window.dispatchEvent(new CustomEvent('experiment',{detail:id}))
 window.Journey.refresh()
}
function studio(ctx){
 const {Journey,Studio}=window
 let choices=[...(Journey.get().product||Studio.designs[0]).choices]
 const options=[['On the go','Slow Sunday','School rush'],['Flakes','Clusters','Puffs'],['Berry','Honey','Cocoa'],['Color shift','Two textures','No extras']]
 let stage=0
 const formula=p=>[p.occasion,p.texture,p.flavor,p.twist].join(' · ')
 function product(p){
  ctx.clear()
  plate(ctx.root,-1.04,-.48,1.12,plum)
  const pack=carton(ctx,p,-1.04,.2,-.48)
  const {d}=dish(ctx,p,1.04,-.33,.8,true)
  return {pack,d}
 }
 function draw(){
  const p=Studio.concept(choices),{pack,d}=product(p)
  const change=n=>{choices[stage]=n;draw()}
  ctx.pick(pack,()=>change((choices[stage]+1)%3),'Cycle this ingredient')
  ctx.pick(d,()=>review(0),'Test recipe')
  const buttons=options[stage].map((name,i)=>{
   const x=(i-1)*1.72,picked=choices[stage]===i
   const c=stage===2?[berry,gold,teak][i]:picked?mint:plum
   const f=consoleKey(ctx.root,x,1.36,c)
   if(picked)ring(f,mint,0,.25,0,.43,.047)
   const fn=()=>change(i)
   ctx.pick(f,fn,name)
   const label=ctx.label(name,x,.67,1.36,1.41,picked?good:dark)
   ctx.pick(label,fn,name)
   return [(picked?'✓ ':'')+name,fn]
  })
  if(stage)buttons.push(['Back',()=>{stage--;draw()}])
  buttons.push([stage===3?'Test recipe':'Next',()=>{if(stage===3)review(0);else {stage++;draw()}},'primary'])
  buttons.push(['Remix',()=>{choices=choices.map(i=>(i+1+floor(Math.random()*2))%3);draw()}])
  ctx.ui({title:['When will they eat it?','Choose a texture','Pick a flavor','Add a twist'][stage],text:p.brief,status:(stage+1)+'/4 · '+formula(p),buttons})
 }
 function review(n){
  const p=Studio.concept(choices)
  product(p)
  const voices=['Shopper','Scientist','AI']
  const buttons=p.reviews.map(([name,ok],i)=>{
   const x=(i-1)*1.78,c=ok?sea:berry
   const badge=consoleKey(ctx.root,x,1.42,c)
   if(i===n)ring(badge,brass,0,.22,0,.44,.041)
   const fn=()=>review(i)
   ctx.pick(badge,fn,name)
   const label=ctx.label(voices[i],x,.69,1.42,1.37,ok?good:red)
   ctx.pick(label,fn,name)
   return [voices[i],fn]
  })
  buttons.push(['Prototype',()=>save('Prototype'),'primary'],['Revise',()=>save('Revise')],['Edit',draw])
  const [who,yes,text]=p.reviews[n]
  ctx.ui({title:who+' · '+(yes?'Try it':'Rethink'),text,status:'Simulated panel · '+p.reviews.filter(e=>e[1]).length+'/3 approve '+p.name,buttons})
 }
 function save(decision){
  const p=Studio.concept(choices,decision)
  const {reviews,...saved}=p
  Journey.record('product',saved)
  const {d,pack}=product(p)
  const download=()=>{
   const a=document.createElement('a')
   a.href=Studio.postcard(p,Studio.paint(document.createElement('canvas'),p))
   a.download=p.name.replaceAll(' ','-')+'-concept.png';a.click()
  }
  ctx.pick(d,()=>ctx.play('bowl'),'Test in milk')
  ctx.pick(pack,download,'Save the concept card')
  ctx.ui({title:decision+' · '+p.name,text:p.test,status:'Recipe saved · '+formula(p),buttons:[
   ['Test in milk',()=>ctx.play('bowl'),'primary'],['Teach the AI',()=>ctx.play('critic')],['Edit',draw],['Save PNG',download],['Report',()=>ctx.play('report')],['Done',()=>ctx.close()]]})
 }
 draw()
}
function critic(ctx){
 const {Journey,Studio}=window, data=Journey.get(), base=data.product||Studio.designs[0]
 const target=base.choices, cases=[[0,1,0,2],[1,0,2,1],[2,1,2,0],[0,2,1,1]].map(row=>row.map((n,i)=>(n+target[i])%3))
 const labels=data.model?[...data.model.labels]:[]
 let verdict=data.model?.verdict||data.product?.decision,prior=null
 function draw(){
  ctx.clear()
  const n=labels.length,done=n===4,p=done?base:Studio.concept(cases[n])
  const buttons=[]
  plate(ctx.root,-1.06,-.38,1.04,plum)
  carton(ctx,p,-1.06,.19,-.38,.96)
  robot(ctx,.88,-.58,.89)
  if(done){
   const score=Journey.classify(cases,labels,target)
   const call=score>50?'Prototype':score===50?'Too close to call':'Revise'
   Journey.record('model',{labels:[...labels],score,call,verdict:verdict||null})
   if(verdict){
    gauge(ctx,2.14,-.48,score/100,score>50?mint:berry,'AI · '+score)
    cases.forEach((row,i)=>{
     const x=(i-1.5)*1.34,yes=labels[i],name=(i+1)+' · '+(yes?'Try':'Revise')
     const flip=()=>{prior=score;labels[i]=1-labels[i];draw()}
     const key=consoleKey(ctx.root,x,1.21,yes?mint:berry)
     const label=ctx.label(name,x,.71,1.21,1.2,yes?good:red)
     ctx.pick(key,flip,Studio.concept(row).name)
     ctx.pick(label,flip,Studio.concept(row).name)
     buttons.push([name,flip])
    })
    buttons.push([data.product?'Test in milk':'Invent one',()=>ctx.play(data.product?'bowl':'studio'),'primary'],['Report',()=>ctx.play('report')],['Retrain',()=>{labels.length=0;prior=null;Journey.record('model',null);draw()}])
    const intro=new Set(labels).size===1?'All four decisions match, so the model has no contrasting examples.':'The model learns from four recipes. It can’t predict sales.'
    ctx.ui({title:'AI · '+call,text:intro+' Flip a decision to retrain it.',status:p.name+' · You chose '+verdict+' · Score '+(prior==null?'':prior+' → ')+score+'/100',buttons})
    return
   }
  }
  for(const [i,name] of ['Revise','Prototype'].entries()){
   const x=i?1.05:-1.05
   const fn=()=>{if(done)verdict=name;else labels.push(i);draw()}
   ctx.pick(consoleKey(ctx.root,x,1.26,i?mint:berry),fn,name)
   ctx.pick(ctx.label(name,x,.72,1.26,1.34,i?good:red),fn,name)
   buttons.push([name,fn,i?'primary':''])
  }
  if(n&&!done)buttons.push(['Undo',()=>{labels.pop();draw()}])
  ctx.ui({title:done?'Your call on '+p.name:'Teach the AI · '+(n+1)+'/4',text:(done?'Judge this one before seeing the model’s call. ':n?'':'Choose four times to train your model. ')+p.brief,status:[p.name,p.occasion,p.texture,p.twist].join(' · '),buttons})
 }
 draw()
}

function bowl(ctx){
 const {Journey}=window,product=Journey.get().product||defaultRecipe,fx=effects(ctx)
 let sample=Journey.get().bowl,preview=false
 function pour(){
  const {name,flavor,texture,twist,occasion}=product
  sample={started:Date.now(),name,flavor,texture,twist,occasion}
  Journey.record('bowl',sample)
  draw('pour')
 }
 const elapsed=()=>max(0,floor((Date.now()-sample.started)/1000))
 function taste(){
  sample={...sample,tasted:elapsed()}
  Journey.record('bowl',sample)
  complete('spoonful')
  draw('taste')
 }
 function draw(motion){
  ctx.clear()
  const p=sample||product,done=sample?.tasted!=null
  const seconds=()=>preview?600:done?sample.tasted:sample?elapsed():0
  const rate=p.texture==='Clusters'?410:p.texture==='Puffs'?125:240
  const crisp=()=>exp(-min(seconds(),1800)/rate)
  const snap=()=>p.twist==='Two textures'?(crisp()+sqrt(crisp()))/2:crisp()
  const label=()=>crisp()>.9?'Crisp':crisp()>.67?'Tender edges':crisp()>.35?'Softening':crisp()>.1?'Soft':'Soggy'
  const {d,soften,fill}=dish(ctx,p,0,.15,1.2,!!sample,snap())
  const jug=group(ctx.root,-2.04,0,-.51)
  drum(jug,ivory,0,.57,0,.48,1.12,.53)
  drum(jug,ivory,0,1.26,0,.29,.27,.48)
  drum(jug,ivory,0,1.54,0,.29,.3)
  drum(jug,ocean,0,.63,0,.518,.51,.54)
  ring(jug,gold,0,1.68,0,.293,.052)
  ball(jug,ivory,0,.67,.48,.142,.212,.055)
  ring(jug,ivory,-.47,.95,0,.33,.082).rotation.x=0
  const stream=drum(ctx.root,0xfffce4,-.28,1.602,-.51,.074,1.058)
  stream.visible=false
  const spoon=group(ctx.root,1.97,.26,.68)
  spoon.rotation.set(-.54,.25,.09)
  ball(spoon,brass,0,0,0,.331,.114,.454)
  ball(spoon,teak,0,.061,0,.244,.072,.358)
  block(spoon,gold,0,0,-1.02,.132,.087,1.34)
  ball(spoon,ocean,0,0,-1.61,.151,.11,.474)
  const scale=group(ctx.root,0,.25,1.77)
  block(scale,ink,0,0,0,2.62,.208,.21)
  const bars=Array.from({length:20},(_,i)=>block(scale,mint,(i-9.5)*.126,.104,0,.106,.071,.169))
  let lift=motion==='taste'?0:10,time=0
  const bite=value=>{lift=0;fx(value)}
  if(motion)fx(snap())
  const action=done?()=>bite(snap()):sample?taste:pour
  const name=done?'Play second bite':sample?'Take another bite':'Pour & bite'
  for(const o of [d,jug,spoon])ctx.pick(o,action,name)
  const clockText=s=>p.name+' · '+(sample?floor(s/60)+'m '+s%60+'s · '+label():'Dry')+' · Simulated texture'
  let lastSecond=-1
  function ui(){
   lastSecond=seconds()
   const buttons=[[name,action,'primary']]
   if(done){
    buttons.push(['Play first',()=>bite(1)])
    if(sample.tasted<600)buttons.push([preview?'Real time':'At 10 min',()=>{preview=!preview;draw('taste')}])
    buttons.push(['Report',()=>ctx.play('report')],['Fresh bowl',()=>{sample=null;preview=false;Journey.record('bowl',null);draw()}])
   }else if(sample){
    buttons.push(['Keep exploring',()=>ctx.close()])
    if(['name','twist','occasion'].some(k=>p[k]!==product[k]))buttons.push(['Use new recipe',pour])
   }
   buttons.push(['Redesign',()=>ctx.play('studio')])
   const advice=p.twist==='Color shift'?'Does the milk change color before the crunch fades?':p.twist==='Two textures'?'Compare the shapes separately. Does one make the other seem crispier?':p.occasion==='On the go'?'For travel, try counting the crumbs after a bus ride.':'How long does breakfast take on a busy day? Test the crunch at that time.'
   ctx.ui({title:done?(preview?'Ten-minute preview':'Two bites, one bowl'):sample?'The milk clock':'The last spoonful',
    text:done?advice:sample?'Your first bite was crisp. Compare now or explore the island and return later.':'Tap the jug to try your first bite. The cereal softens in real time.',
    status:clockText(lastSecond),buttons})
  }
  ui()
  ctx.tick((t,dt)=>{
   time+=dt;lift+=dt
   const pouring=motion==='pour'&&time<1.35?min(1,time*3.33,(1.35-time)*3.33):0
   jug.rotation.z=-1.02*pouring;jug.position.set(-2.04+.34*pouring,1.23*pouring,-.51)
   stream.visible=pouring>.98
   if(stream.visible)stream.position.x=-.28+.019*sin(time*37)
   if(motion==='pour')fill.scale.y=min(1,max(.01,(time-.25)*1.8))
   const up=sin(min(1,lift/1.04)*PI)
   spoon.position.set(1.97-1.64*up,.26+1.62*up,.68+.18*up)
   if(lastSecond!==seconds()){lastSecond=seconds();ctx.status?.(clockText(lastSecond))}
   soften(snap())
   bars.forEach((b,i)=>b.visible=i<round(20*snap()))
  })
 }
 draw()
}
function crunch(ctx){
 const play=effects(ctx),sharp=floor(Math.random()*2),heard=new Set(),buttons=[]
 let finished=false
 for(let i=0;i<2;i++){
  const x=i?1.38:-1.38,side=i?'B':'A'
  const base=plate(ctx.root,x,0,1.19,ivory)
  ring(base,sea,0,.186,0,.984,.024)
  const biscuit=group(base,0,.39,0)
  const pieces=[-1,1].map(s=>{
   const half=group(biscuit)
   block(half,0xbd632f,0,0,0,.627,.122,1.26)
   block(half,0xffbd52,0,.071,0,.617,.071,1.232)
   for(let j=0;j<8;j++){
    const u=(j%2-.5)*.312,v=(floor(j/2)-1.5)*.312
    drum(half,teak,u,.107,v,.045,.006)
    ball(half,ivory,u+.076,.113,v+.068,.027,.013,.022)
   }
   return half
  })
  const meter=group(base,0,.64,-1.12);meter.rotation.x=-.55
  block(meter,ink,0,0,0,2.15,.96,.139)
  const bars=Array.from({length:30},(_,j)=>block(meter,j%2?mint:gold,(j-14.5)*.067,0,.093,.05,.042,.082))
  let time=2,env=null
  const listen=()=>{
   if(finished)return
   heard.add(i)
   env=play(.84,48,sharp===i?1:.4);time=0
   ui()
  }
  ctx.pick(base,listen,'Bite '+side)
  ctx.pick(ctx.label('Bite '+side,x,.48,1.21,1.25),listen,'Bite '+side)
  buttons.push(['Bite '+side,listen])
  ctx.tick((t,dt)=>{
   time+=dt
   const p=sin(PI*min(1,time/.76))
   pieces.forEach((h,n)=>{
    h.position.set((n*2-1)*(.314+p*.198),p*.39,0)
    h.rotation.z=(n*2-1)*p*.47
   })
   bars.forEach((bar,j)=>{
    const h=env?min(.8,.065+env[j]*.008):.051
    bar.scale.y=time>j*.013?h*(1+.12*p)/.042:1
   })
  })
 }
 function vote(i){
  if(finished)return
  finished=true
  complete('crunch')
  ctx.win(i===sharp?'You picked the louder bite':'One crunch, two volumes','I played the same crunch twice. '+(sharp?'B':'A')+' was louder. In a potato chip study, amplifying the sound of a bite made chips seem crisper and fresher. Your vote describes what you heard today.')
 }
 function ui(){
  const options=buttons.slice()
  if(heard.size===2)options.push(['A is fresher',()=>vote(0)],['B is fresher',()=>vote(1)],['No difference',()=>vote(2)])
  ctx.ui({title:'The crunch test',text:heard.size===2?'Which cracker seemed fresher? Keep your volume fixed and compare again.':'Choose a comfortable volume. Walk to each cracker and listen with your eyes closed.',status:heard.size+'/2 sampled',buttons:options})
 }
 ui()
}

function aromas(ctx){
   const notes=[
    ['Just picked','Green leaves and a little tartness.',-70,'#9af0af'],
    ['Wild strawberry','A small berry with a floral lift.',-30,'#ffaada'],
    ['Garden berry','Cut fruit in the morning sun.',-14,'#ff647a'],
    ['Ripe strawberry','Juicy, round and bright.',0,'#ffd176'],
    ['Strawberry lemonade','A twist of citrus over fresh fruit.',27,'#fff365'],
    ['Berries & cream','Vanilla softens the berry note.',5,'#ffe9c4'],
    ['Strawberry milk','A mellow, milky finish.',-16,'#ffc6ec'],
    ['Fruit leather','Deep, concentrated, almost tangy.',-46,'#cd8bfc'],
    ['Summer jam','Warm, slow-cooked berries.',-10,'#ff675c'],
    ['Candy shop','A big, bright burst of berry.',82,'#95ffff']
   ]
   let current=2,first=null
 const stand=plate(ctx.root,0,0,1.27,ivory)
 drum(stand,teak,0,.39,0,.71,.43,.54)
 for(let i=0;i<22;i++){
  const a=TAU*i/22
  ball(stand,i%2?gold:brass,.609*sin(a),.424,.609*cos(a),.094,.231,.099)
 }
 ball(stand,ivory,0,.66,0,.746,.267,.746)
 for(let i=0;i<17;i++){
  const a=i*.71,r=.54-i*.021
  ball(stand,i%2?0xffb6c0:0xffd3c5,r*sin(a),.735+i*.028,r*cos(a),.255,.197,.255)
 }
 ball(stand,berry,0,1.442,0,.278,.33,.262)
 for(let i=0;i<7;i++){
  const a=i*TAU/7
  ball(stand,sea,.143*sin(a),1.741,.143*cos(a),.118,.052,.118)
  ball(stand,brass,.268*sin(a),1.415,.255*cos(a),.022,.037,.022)
 }
 const dial=group(ctx.root)
 drum(dial,gold,0,.068,-.69,.04,1.42).rotation.x=PI/2
 drum(dial,brass,0,.068,-1.43,.011,.29,.145,8).rotation.x=-PI/2
 const vapor=Array.from({length:11},()=>ball(ctx.root,ivory,0,1,0,.1,.1,.1,true))
 const bulbs=notes.map(([name,,,c],i)=>{
  const a=i*TAU/10
  const g=plate(ctx.root,2.27*sin(a),-1.77*cos(a),.391)
  const f=group(g)
  ball(f,c,0,.51,0,.313,.337,.313)
  drum(f,c,0,.83,0,.11,.261)
  drum(f,gold,0,.94,0,.151,.129)
  ball(f,ivory,.09,.652,.244,.052,.063,.044,true)
  const band=ring(g,mint,0,.216,0,.355,.047)
  ctx.pick(g,()=>select(i),name)
  return {band,f}
 })
 let done=false
 function select(i){if(!done){current=(i+10)%10;ui()}}
 function vote(index){
  if(done)return
  done=true
  complete('aromas')
  ctx.win(notes[index][0],'You chose this scent for the same strawberry cake. In a taste test, I’d serve both blind and reverse the order for half the tasters.')
 }
 function ui(){
  const [name,description,,color]=notes[current]
  vapor.forEach(v=>v.material.color.set(color))
  bulbs.forEach(({band},i)=>{band.visible=i===current||first===i;band.material.color.set(current===i?mint:brass)})
  const buttons=[['Previous',()=>select(current-1)],['Next',()=>select(current+1)]]
  if(first===null)buttons.push(['Keep this scent',()=>{first=current;select(current+5)},'primary'])
  else if(first!==current)buttons.push(['Pick '+notes[first][0],()=>vote(first)],['Pick '+name,()=>vote(current)])
  else buttons.push(['Compare another',()=>select(current+1),'primary'])
  ctx.ui({title:name,text:description+' '+(first===null?'Tap a bottle to try its note, then keep one to compare.':'Which scent would you pair with this cake?'),status:'Aroma '+(current+1)+'/10 · '+(first===null?'Strawberry cake':'Kept '+notes[first][0]),buttons})
 }
 ctx.tick((t,dt)=>{
  stand.rotation.y=.18*t
  const a=-TAU*current/10-dial.rotation.y
  dial.rotation.y+=Math.atan2(sin(a),cos(a))*(1-exp(-12*dt))
  bulbs.forEach(({f},i)=>f.position.y=i===current?.19+.06*sin(t*3):0)
  vapor.forEach((v,i)=>{
   const p=(t*.43+i/11)%1,b=TAU*(p+i*.63)
   v.position.set(.82*sin(b),.82+1.39*p,.71*cos(b))
   v.scale.setScalar(.091*sin(PI*p))
  })
 })
 ui()
}

function judge(ctx){
   const briefs=[
    ['Oats on the go','A resealable sachet of instant oats. Add hot water and eat on your commute.',4,'The idea is specific. Where would someone on a packed train get hot water and a spoon?'],
    ['The quiet crunch','A cereal for early risers. A new flake promises a satisfying crunch that won’t wake the house.',5,'Which sound would you measure, the one in your mouth or the one your partner can hear?'],
    ['Breakfast, divided','A split cup keeps oat clusters dry until the last bite. A prototype held up for a full bus ride in a backpack.',4,'A working prototype helps. I’d still ask how often people carry breakfast and what the second compartment costs.']
   ]
   let n=0, scores=[]
 function pitch(){
  ctx.clear()
  const [title,text,ai,question]=briefs[n],buttons=[]
  robot(ctx,1.24,-.56,.92)
  const p=window.Studio.designs[n]
  if(n===0){plate(ctx.root,-1.19,-.5,.95);carton(ctx,p,-1.19,.19,-.5,.86)}
  else dish(ctx,p,-1.11,-.52,.87,n===1)
  for(let i=1;i<=5;i++){
   const x=(i-3)*1.06
   const submit=()=>{
    scores[n]=i
    if(n===2){window.Journey.record('rating',scores.slice());complete('judge')}
    compare(i,ai,question)
   }
   ctx.pick(consoleKey(ctx.root,x,1.14,[berry,0xf08245,gold,sea,mint][i-1]),submit,String(i))
   ctx.pick(ctx.label(String(i),x,.722,1.14,.59),submit,String(i))
   buttons.push([String(i),submit])
  }
  ctx.ui({title,text,status:'Pitch '+(n+1)+'/3 · Rate readiness from 1 (needs work) to 5 (ready)',buttons})
 }
 function compare(me,ai,text,final=false){
  ctx.clear()
  gauge(ctx,-1.71,.11,me/5,mint,'You · '+me)
  gauge(ctx,1.71,.11,ai/5,berry,'AI · '+ai)
  const bot=robot(ctx,0,-.51,.94)
  const go=()=>{
   if(n<2){n++;pitch();return}
   const average=values=>(values.reduce((a,b)=>a+b,0)/3).toFixed(2)
   compare(average(scores),average(briefs.map(b=>b[2])),'In my six-case pilot, people averaged 3.17 and AI averaged 4.67. What evidence would change your scores?',true)
  }
  const label=n===2?'See averages':'Next pitch'
  if(!final)ctx.pick(bot,go,label)
  ctx.ui({title:final?'The verdict':'You vs. the AI judge',text,status:'You '+me+' / 5 · Simulated AI '+ai+' / 5',buttons:final?[['Teach your own AI',()=>ctx.play('critic'),'primary'],['Report',()=>ctx.play('report')],['Done',()=>ctx.close()]]:[[label,go,'primary'],['Rate again',pitch]]})
 }
 pitch()
}

function office(ctx){
 let team='',progress=20,trust=50,evidence=0,deadline=0,turn=0,last='',playing=false
   const choices=()=>[
    ['“We’re ready to scale.”',[
      ['Get a signed launch date.','The lead reluctantly agrees to Monday. Her team gets quieter.',-15,25,0,'date'],
      ['Watch someone use the tool.','A draft takes ten minutes. Verifying the quotes takes an hour.',15,5,1,'quotes'],
      ['Audit everyone’s logins.','You find 40 logins during training, then two. The team wants to know who’s on the list.',-10,10,1,'audit']
    ]],
    team==='quotes'?['The analyst shows you a spreadsheet full of quotes.',[
      ['Add links back to each source.','The analyst checks a summary in minutes and volunteers for another test.',10,25,1],
      ['Leave the checks to an intern.','The backlog moves to a different desk.',-10,10,0],
      ['Promise a flawless model next quarter.','Everyone waits for a fix that nobody owns.',-5,5,0]
    ]]:team==='date'?['A designer writes, “I can’t sign off on these summaries.”',[
      ['Have a private conversation.','She spends longer checking sources than she saves on writing.',20,10,1],
      ['Remind her the date is signed.','The dashboard turns green. The designer goes back to her spreadsheet.',-20,30,0],
      ['Quietly move the deadline.','The team has breathing room, but no one knows the plan.',5,-5,0]
    ]]:['The analyst asks if logins affect performance reviews.',[
      ['Share a leaderboard.','People start signing in for the points.',-15,25,0],
      ['Ask why the two users returned.','They need first drafts, but double-checking each quote takes an hour.',20,10,1],
      ['Move the data into an appendix.','The dashboard looks cleaner. The usage gap remains.',-5,5,0]
    ]],
    ['The board wants a recommendation.',[
      ['Launch across all six teams.','Your slide promises a full rollout.',-15,35,0],
      ['Pause and commission a full review.','The team gets time. The trial loses momentum.',10,-10,0],
      ['Run a two-team pilot and time the checks.','You’ll measure how long a verified draft takes.',10,20,1]
    ]]
   ][turn]
 const clock=()=>max(0,Math.ceil(deadline))
 function board(){
  ctx.clear()
  gauge(ctx,-1.96,-.52,trust/100,mint,'Trust '+trust)
  gauge(ctx,1.96,-.52,progress/100,berry,'Progress '+progress)
  robot(ctx,0,-.96,.79,plum)
  const desk=group(ctx.root,0,0,.14)
  block(desk,teak,0,.41,0,2.51,.774,.68)
  block(desk,brass,0,.75,0,2.631,.126,.824)
  block(desk,ocean,0,.42,.353,2.031,.383,.05)
  block(desk,ink,.42,.85,0,.692,.052,.491)
  block(desk,ocean,.42,1.083,.21,.691,.516,.058).rotation.x=.17
  ball(desk,gold,.42,1.11,.249,.071)
  for(let i=0;i<3;i++){
   const f=group(desk,-.91,.849+i*.067,0)
   f.rotation.y=i*.29
   block(f,i<evidence?sea:teak,0,0,0,.491,.071,.39)
   block(f,ivory,0,.041,0,.423,.032,.344)
  }
 }
 function start(limit){
  deadline=limit?90:0;playing=true;next()
 }
 function next(){
  board()
  const [question,options]=choices()
  const buttons=options.map(([name,note,delta,gain,proof,branch],i)=>{
   const x=(i-1)*1.58
   const fn=()=>{
    if(!playing)return
    if(deadline&&!clock()){finish(true);return}
    if(!turn)team=branch
    last=note;trust+=delta;progress=min(100,progress+gain);evidence+=proof;turn++
    if(turn===3)finish();else next()
   }
   const f=consoleKey(ctx.root,x,1.33,[sea,berry,plum][i])
   ctx.pick(f,fn,name)
   ctx.pick(ctx.label('Plan '+(i+1),x,.716,1.33,1.06),fn,name)
   return [(i+1)+'. '+name,fn]
  })
  const status=s=>'Decision '+(turn+1)+'/3 · Evidence '+evidence+(deadline?' · '+s+'s left':'')
  let shown=-1
  const ui=()=>{
   shown=clock()
   ctx.ui({title:question,text:last||'The operations lead wants an answer.',status:status(shown),buttons})
  }
  ui()
  if(deadline)ctx.tick((t,dt)=>{
   if(!playing)return
   deadline-=dt
   if(!clock())finish(true)
   else if(shown!==clock()){shown=clock();ctx.status?.(status(shown))}
  })
 }
 function finish(timedOut=false){
  playing=false
  if(!timedOut)complete('office')
  board()
     const earned=Math.round(progress*Math.min(1,trust/65)*Math.min(1,(evidence+1)/3))
     const verdict=timedOut?'Time’s up':trust<40?'A hollow win':earned>=50?'A credible plan':evidence<2?'A missing piece':'A cautious start'
     const reason=timedOut?'The board met before your plan was ready. Try the untimed version.':trust<40?'The team stopped telling you what was broken. Most of the progress stayed on paper.':earned>=50?'People spoke up and you brought evidence. The board can see what needs to happen next.':evidence<2?'People still have questions about what happened after training. Look for evidence in the work itself.':'You protected trust. Next time, give people one small change they can try immediately.'
  ctx.ui({title:verdict,text:(timedOut?'':last+' ')+reason,status:'Effective progress '+earned+' · Evidence '+evidence+'/3',buttons:[['Try again',()=>ctx.play('office')],['Done',()=>ctx.close(),'primary']]})
 }
 board()
 const buttons=['90 seconds','No timer'].map((name,i)=>{
  const x=i?.96:-.96,fn=()=>start(i===0)
  ctx.pick(consoleKey(ctx.root,x,1.32,i?sea:berry),fn,name)
  ctx.pick(ctx.label(name,x,.71,1.32,1.38),fn,name)
  return [name,fn]
 })
 ctx.ui({title:'Corporate Sabotage',text:'Six teams finished AI training. Only two people used the tool last week. Win the team’s trust and find evidence before the board meeting.',status:'Three decisions · Fictional workplace',buttons})
}

export function experiment(id,ctx){
 return ({studio,bowl,spoonful,critic,judge,office,aromas,crunch})[id](ctx)
}

export { group, ball, drum, ring, block, plate, consoleKey, robot, gauge, gold, brass, ivory, teak, ink, ocean, sea, mint, berry, plum, good, dark }

// The pocket clock lets visitors test a delay without changing a live milk trial.
function spoonful(ctx){
 const recipe=window.Journey.get().product||defaultRecipe,play=effects(ctx)
 let minutes=0,old=null,result='',lift=1
 const {d,soften}=dish(ctx,recipe,-.84,-.33,1.16,true)
 const clock=plate(ctx.root,1.44,-.43,1.05)
 const face=group(clock,0,.868,0)
 face.rotation.x=.832
 drum(face,teak,0,0,0,.969,.283)
 drum(face,ivory,0,.166,0,.891,.099)
 ring(face,gold,0,.21,0,.889,.058)
 const hand=group(face,0,.245,0)
 block(hand,berry,0,0,-.364,.071,.069,.733)
 ball(hand,teak,0,.039,0,.104)
 for(let i=0;i<16;i++){
  const a=TAU*i/16
  const mark=drum(face,i%5?sea:berry,.75*sin(a),.223,-.75*cos(a),i%5?.052:.091,.034)
  ctx.pick(mark,()=>set(i),i+' min')
 }
 const key=consoleKey(ctx.root,0,1.41,mint)
 const level=t=>t<2?'Crisp':t<6?'Tender edges':t<10?'Soft':'Soggy'
 const snap=()=>exp(-minutes/6)
 function set(t){
  minutes=min(15,max(0,t))
  soften(snap())
  ui()
 }
 function eat(){
  lift=0;play(snap())
  if(old!==null&&old!==minutes){
   result=old+' min · '+level(old)+' vs '+minutes+' min · '+level(minutes)+'. How long should the crunch last on a busy morning?'
   complete('spoonful')
  }else result='First taste at '+minutes+' min. Change the clock and compare another bite.'
  old=minutes
  ui()
 }
 function ui(){
  ctx.ui({title:minutes+' min · '+level(minutes),text:result||'Take a bite, tap the clock to skip ahead and try another. Your live bowl stays untouched.',status:recipe.name+' · Simulated time',buttons:[
   ['Take a bite',eat,'primary'],['−1 min',()=>set(minutes-1)],['+1 min',()=>set(minutes+1)],['Text back +2',()=>set(minutes+2)],['Find keys +5',()=>set(minutes+5)],['Refill',()=>{old=null;result='';set(0)}],['Live bowl',()=>ctx.play('bowl')]]})
 }
 ctx.pick(d,eat,'Take a bite')
 ctx.pick(key,eat,'Take a bite')
 ctx.pick(ctx.label('Taste',0,.714,1.41,1.15),eat,'Take a bite')
 ctx.pick(clock,()=>set((minutes+1)%16),'Add a minute')
 ctx.tick((t,dt)=>{
  lift+=dt
  d.position.y=.18*sin(min(1,lift*2)*PI)
  hand.rotation.y+=(-minutes*TAU/16-hand.rotation.y)*(1-exp(-13*dt))
 })
 ui()
}
