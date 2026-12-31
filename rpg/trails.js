// A travelling miniature track. Positions and jump windows are in track units,
// so slowing the belt for Assist keeps every pickup and obstacle reachable.
import * as T from './three.js'
import {batch} from './scenery.js'

const {sin,cos,PI,min,max,abs}=Math
const gold=0xffbd28, dark=0x163042, ivory=0xffebbd, wood=0x834527, jade=0x0ea58e, coral=0xf24055
const lanes=1.18,zDog=1.14, deck=.18, spacing=2.63
// Each row is a star, a hurdle across the track, a single obstruction or a local objective.
const routes=[
 ['Maple rush','Snowflake',3,'Land on all three leaf piles to spring into the air.',0xa76135,0x95af43,
   's0 b- h0 s+ o+ b0 h0 o- s- b+ h0'],
 ['Loch rider','Thistle',3,'Ride the monster over the three lit stones under the castle windows.',0x176993,0x75a553,
   's+ b0 o0 h0 b+ s- h0 o- b- s0 h0'],
 ['Festival dash','Fiesta',3,'Dash through three piñatas without a collision. Use Shift or Dash.',0xb76f5b,0xd7506d,
   's- h0 b+ o+ s0 b- h0 o0 b+ s0 h0'],
 ['Monsoon traffic','Monsoon',2,'Jump over both green rickshaws in their lanes.',0x364559,0x1b8963,
   's0 o0 b- h0 s+ o+ o0 h0 b+ s- h0'],
 ['Glacier flight','Condor',1,'Jump into the final blue spiral to ride the updraft.',0x468ec0,0xc8f7ff,
   's+ h0 o+ s- h0 o- s0 h0 o0 b+ h0']
]
const cube=new T.BoxGeometry(), gem=new T.IcosahedronGeometry(1,1), cone=new T.ConeGeometry(1,1,8), tube=new T.CylinderGeometry(1,1,1,12)
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function obj(g,geometry,color,x,y,z,w,h=w,d=w,lit=false){
 const m=new T.Mesh(geometry,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}))
 m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
}
const box=(g,...a)=>obj(g,cube,...a), ball=(g,...a)=>obj(g,gem,...a)
function star(g,y){
 const shape=new T.Shape()
 for(let k=0;k<10;k++){
  const a=k*PI/5,r=k%2?.19:.385
  shape[k?'lineTo':'moveTo'](r*sin(a),r*cos(a))
 }
 shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:.115,bevelSize:.028,bevelThickness:.03,bevelSegments:1})
 obj(g,geo,gold,0,y,0,1).rotation.x=-.49
 ball(g,0xffffad,0,y+.07,.13,.104,.104,.08,true)
}
function gate(g,i){
 for(const d of [-1,1]){
  const x=d*1.99
  if(i===1){
   obj(g,tube,0x848b9d,x,.77,0,.34,1.56,.34)
   obj(g,cone,0x313e67,x,1.91,0,.44,.81,.44)
   box(g,gold,x,1.1,.33,.17,.36,.04,true)
  }else if(i===4){
   obj(g,cone,0x51658a,x,.97,0,.62,1.94,.52)
   obj(g,cone,0xe1fcff,x,1.69,0,.23,.72,.21)
  }else{
   box(g,wood,x,1,0,.13,2,.13)
   ball(g,gold,x,2,0,.14)
  }
 }
 if(i===1){
  box(g,0x666c86,0,.44,0,3.72,.88,.2)
  for(let k=-5;k<=5;k++)box(g,0x8891a7,k*.326,.94,0,.19,.23,.19)
 }else if(i!==4){
  for(let k=-6;k<=6;k++){
   const x=k*.295,y=1.47+x*x*.128
   box(g,wood,x,y,0,.315,.034,.05).rotation.z=x*.25
   obj(g,cone,[coral,jade,gold,ivory][(k+6)%4],x,y-.16,0,.156,.34,.046).rotation.z=PI
  }
 }
}
function track(ctx,i,road,edge){
 const base=group(ctx.root)
 box(base,dark,0,.074,-.96,3.95,.146,6.32)
 box(base,road,0,.159,-.96,3.67,.042,6.30)
 for(const d of [-1,1]){
  box(base,edge,d*1.99,.135,-.96,.36,.27,6.2)
  box(base,gold,d*1.81,.217,-.96,.05,.096,6.2)
 }
 gate(group(base,0,0,-4.08),i)
 batch(base)
 // Scrolling lane guides and roadside scenery.
 return Array.from({length:12},(_,k)=>{
  const g=group(ctx.root)
  for(const d of [-1,1]){
   box(g,ivory,d*lanes/2,deck+.004,0,.038,.008,.29)
   if(k%2===0)continue
   const x=2.07*d
   if(i===0||i===3){
    box(g,wood,x,.51,0,.108,.61,.108)
    for(let j=0;j<3;j++)ball(g,i===0?[0xe54628,0xff8e2a,gold][j]:[0x228261,0x56ad46,0x96ca45][j],x+d*(j===1?.14:0),.73+j*.18,0,.35-j*.034,.31,.33)
   }else if(i===2){
    const c=[0xf9a735,0x38bdc4,0xa154a3,coral][(k-1)/2%4]
    box(g,c,x,.59,0,.48,.73,.72)
    box(g,ivory,x,.99,0,.55,.06,.8)
    for(const a of [-1,1])box(g,dark,x+.108*a,.72,.364,.12,.23,.035)
   }else{
    obj(g,cone,i===1?0x267657:0x8fddec,x,.62,0,.37,.83,.32)
    obj(g,cone,i===1?0x408e62:0xf7ffff,x,.89,0,.236,.53,.194)
   }
  }
  return batch(g)
 })
}
function monster(g){
 ball(g,jade,0,.16,0,.45,.22,.55)
 ball(g,jade,0,.38,-.47,.145,.36,.17)
 ball(g,jade,0,.72,-.56,.22,.18,.27)
 ball(g,0x79ebb4,0,.68,-.74,.175,.094,.18)
 for(const d of [-1,1]){
  ball(g,dark,.175*d,.78,-.596,.051)
  ball(g,0x56cebe,d*.44,.08,.12,.21,.07,.15)
  obj(g,cone,ivory,.106*d,.9,-.51,.046,.135,.046)
 }
 for(let k=0;k<4;k++)ball(g,jade,0,.16+k*.037,.47+k*.091,.15-k*.022)
}
function objective(g,i){
 if(i===0){
  for(let j=0;j<12;j++)ball(g,[coral,0xf98421,gold][j%3],.3*cos(j*2),.075+(j%4)*.055,.2*sin(j*2),.195,.127,.172)
 }else if(i===1){
  obj(g,tube,0x556280,0,.088,0,.47,.175,.41)
  obj(g,tube,0x71ffe3,0,.19,0,.33,.05,.31,true)
  obj(g,cone,0x62e9da,0,.44,0,.147,.335,.147)
 }else if(i===2){
  ball(g,0xeb3696,0,.58,0,.28)
  for(let j=0;j<7;j++){
   const a=j*PI*2/7
   obj(g,cone,[gold,jade,0x8e59ef][j%3],sin(a)*.332,.58+cos(a)*.332,0,.144,.38,.147).rotation.z=-a
  }
  for(let j=-1;j<=1;j++)box(g,ivory,j*.13,.175,0,.04,.35,.05)
 }else if(i===3){
  box(g,0x05835e,0,.244,0,.77,.31,.77)
  box(g,dark,0,.51,-.03,.695,.285,.71)
  box(g,0x72cae7,0,.513,.331,.552,.204,.02)
  box(g,gold,0,.708,0,.81,.157,.81)
  for(const d of [-1,1]){
   ball(g,ivory,d*.246,.256,.381,.068,.066,.028,true)
   ball(g,dark,d*.35,.112,-.225,.085,.127,.127)
  }
  ball(g,dark,0,.109,.348,.08,.133,.133)
 }else{
  obj(g,tube,0xe3fcff,0,.06,0,.55,.12,.49)
  for(let j=0;j<24;j++)ball(g,0x54ffff,sin(j*.58)*.34,.13+j*.052,cos(j*.58)*.34,.067,.047,.067,true)
 }
}
function hurdle(g,width){
 for(const d of [-1,1])box(g,dark,d*(width/2-.084),.246,0,.114,.492,.13)
 box(g,coral,0,.345,0,width,.235,.16)
 for(let x=-width/2+.14;x<width/2;x+=.34)box(g,ivory,x,.345,.085,.126,.22,.015).rotation.z=-.378
}

export function trail(i,ctx){
 const [title,pinName,goal,rule,road,edge,script]=routes[i],dog=ctx.runner
 const belt=track(ctx,i,road,edge)
 const rider=group(ctx.root,0,deck,zDog)
 if(i===1){monster(rider);batch(rider)}
 dog.scale.setScalar(i===1?.4:.46);dog.position.set(0,i===1?.339:0,0)
 dog.rotation.y=PI;rider.add(dog)
 const shadow=ball(ctx.root,dark,0,deck+.013,zDog,.29,.012,.383)
 const rows=script.split(' ').map(([type,key],k)=>{
  const lane=key==='-'?-1:key==='+'?1:0
  const g=group(ctx.root,lane*lanes,deck)
  if(type==='s')star(g,.62)
  else if(type==='b')objective(g,i)
  else hurdle(g,type==='h'?3.55:.89)
  return {g:batch(g),type,lane,at:2.78+k*spacing}
 })
 const flags=group(ctx.root,0,deck)
 for(let j=-5;j<=5;j++)for(let k=0;k<2;k++)box(flags,(j+k)%2?dark:ivory,j*.32,.017,k*.32,.32,.034,.32)
 for(const d of [-1,1]){
  box(flags,wood,d*1.67,.67,0,.065,1.34,.065)
  box(flags,coral,d*1.46,1.136,0,.415,.34,.056)
 }
 batch(flags)
 const finish=rows.at(-1).at+spacing
 const splinters=Array.from({length:18},(_,k)=>box(ctx.root,[gold,coral,jade,ivory][k%4],0,0,0,.074,.064,.041,true))
 const windows=i===1?[-1,0,1].map(l=>box(ctx.root,dark,l*lanes,.59,-3.96,.24,.36,.045,true)):[]
 let lane=0,x=0,distance=0,next=0,stars=0,hits=0,bonus=0,lives=3,assist=false,usedAssist=false
 let jumpAt=-8,duration=0,height=0,dashAt=-8,phase='ready',splash=-2,fxX=0,flash=-8,note=''
 const airborne=()=>distance<jumpAt+duration
 function jump(span=1.73,h=1.21){
  jumpAt=distance;duration=span;height=h
 }
 function action(key){
  if(phase==='won')return
  if(key==='assist'){
   assist=!assist;note=assist?'Slower pace and unlimited hearts. Stars and pins still count.':''
   ui();return
  }
  if(phase!=='run'){
   if(phase==='hurt')lives=3
   phase='run';note='';ui();return
  }
  if(key==='pause'){phase='pause';ui();return}
  if(key==='jump'&&!airborne())jump()
  if(key==='dash'&&i===2&&distance-dashAt>1.58)dashAt=distance
  if(key==='right'||key==='left')lane=max(-1,min(1,lane+(key==='right'?1:-1)))
 }
 const start=()=>action('start'),easy=()=>action('assist')
 const status=()=> '★ '+stars+'/3 · '+pinName+' '+bonus+'/'+goal+' · '+(assist?'∞':lives)+' ♥ · '+Math.floor(distance/finish*100)+'%'
 let lastPercent=-1
 function ui(){
  const buttons=phase==='run'?[['←',()=>action('left')],['Jump',()=>action('jump'),'primary'],['→',()=>action('right')]]:[[phase==='ready'?'Start':'Resume',start,'primary']]
  if(phase==='run'&&i===2)buttons.push(['Dash',()=>action('dash')])
  buttons.push([assist?'Assist on':'Assist off',easy])
  if(phase==='run')buttons.push(['Pause',()=>action('pause')])
  const help='Steer with ← →. Tap Momo or press Space to jump red rails.'
  ctx.ui({title,status:status(),
   text:phase==='hurt'?'Catch your breath. Resume here with three hearts.':phase==='pause'?'Paused. '+rule:phase==='ready'?(assist?'Slow pace, unlimited hearts. ':help+' ')+rule:note||rule,buttons})
 }
 ctx.key(k=>{
  const key={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'jump',w:'jump',' ':'jump',p:'pause',shift:'dash',x:'dash',enter:'jump'}[k]
  if(key)action(key)
 })
 ctx.pick(rider,()=>action('jump'),'Jump')
 for(const d of [-1,0,1]){
  const laneHit=box(ctx.root,dark,d*lanes,deck+.015,-1,lanes,.01,6.14)
  laneHit.material.colorWrite=false;laneHit.material.depthWrite=false
  ctx.pick(laneHit,()=>{
   if(phase!=='run')start()
   else if(lane!==d)lane=d
   else action(i===2&&rows[next]?.type==='b'?'dash':'jump')
  },['Left lane','Middle lane','Right lane'][d+1])
 }
 function pass(row){
  const {g,type}=row,aligned=Math.abs(x-g.position.x)<.62
  const up=airborne(),crash=(type==='h'||type==='o'&&aligned||type==='b'&&i===3&&aligned)&&!up
  const earned=type==='b'&&aligned&&[!up,true,distance-dashAt<=1.35,up,up][i]
  const collected=type==='s'&&aligned
  note=''
  if(crash){
   hits++;flash=distance
   if(i===2&&bonus<goal)bonus=0
   if(!assist&&--lives===0)phase='hurt'
   note='Bump! Jump the red rails or dodge a short one.'
  }else if(earned||collected){
   g.visible=false;splash=distance;fxX=x
   if(collected)stars++
   else{
    if(i===0)jump(1.62,1.54)
    if(i===4)jump(3.32,1.84)
    if(i===1)windows[bonus].material.color.setHex(gold)
    bonus++
    note=bonus===goal?pinName+' pin earned! Finish to keep it.':rule
   }
  }else if(type==='b')note='Missed it! '+rule
  ui()
 }
 function render(t){
  belt.forEach((g,k)=>{
   const z=(distance+k*.52)%6.24-4.12
   g.position.z=z;g.scale.y=max(.001,min(1,(3.12-abs(z+1))*3.2))
  })
  for(const row of rows){
   const {g,type,at}=row
   const z=zDog+distance-at
   g.position.z=z
   if(z< -4.08||z>2.04){g.visible=false;continue}
   if(distance<at)g.visible=true
   g.scale.setScalar(min(1,(z+4.08)*2.8,(2.04-z)*3.4))
   if(type==='s'){g.rotation.y=sin(3*t)*.8;g.position.y=deck+.094*sin(5*t)}
   if(type==='b'){
    if(i===2)g.rotation.z=.25*sin(5*t)
    if(i===3)g.position.x=row.lane*lanes+.175*sin(6*t)
    if(i===4)g.rotation.y=t*5
   }
  }
  flags.position.z=zDog+distance-finish
  flags.visible=flags.position.z>-3.99
  const q=airborne()?(distance-jumpAt)/duration:0
  const h=4*q*(1-q)*height*.65
  const dash=i===2&&distance-dashAt<1.35
  rider.position.set(x,deck+h+(i===1?.034*sin(t*5):.01),zDog-(dash?.17:0))
  rider.rotation.z=.115*(x-lane*lanes)+(distance-flash<.64?.192*sin(31*t):0)
  rider.rotation.x=dash?.25:q?(1-2*q)*.235:0
  shadow.position.x=x;shadow.scale.x=.29-h*.082
  ctx.pose(t,phase==='run'&&i!==1?.88:0,(x-lane*lanes)*.5)
  splinters.forEach((m,k)=>{
   const a=k*2.4,p=(distance-splash)/1.48
   m.visible=p<1
   if(m.visible){
    m.position.set(fxX+sin(a)*p*1.25,.55+sin(p*PI)*(1+k%3*.4),zDog+cos(a)*p)
    m.rotation.set(a+p*8,p*6,a)
   }
  })
 }
 ctx.tick((t,dt)=>{
  if(phase==='run'){
   if(assist)usedAssist=true
   const velocity=(1.59+.39*distance/finish)*(assist?.61:1)
   distance=min(finish,distance+min(.08,dt)*velocity)
   x=T.MathUtils.damp(x,lane*lanes,16,dt)
   if(rows[next]&&distance>=rows[next].at)pass(rows[next++])
   const percent=Math.floor(distance/finish*100)
   if(percent!==lastPercent){lastPercent=percent;ctx.status(status())}
   if(distance>=finish){
    phase='won'
    const pin=bonus===goal,perfect=!usedAssist&&hits===0&&stars===3&&pin
    render(t)
    ctx.win({stars,pin,score:usedAssist?0:max(0,500+stars*250+bonus*100+(pin?250:0)-hits*100),perfect})
    return
   }
  }
  if(phase!=='pause')render(t)
 })
 render(0);ui()
}
