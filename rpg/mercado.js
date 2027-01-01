// A Market in Balance. The stalls share the Bellas Artes plaza and its walking controls.
import * as T from './three.js'
import {batch} from './scenery.js'

const goods=[
 // name, local sign, price, grams, canopy, x, z
 ['Guava','Guayabas',12,100,0xf03572,-5,-5.65],
 ['Avocado','Aguacates',18,400,0x009b86,5,-5.65],
 ['Chiles','Chiles',22,200,0xe94325,-4.25,3.7],
 ['Papaya','Papayas',15,500,0x3564cd,4.25,3.7]
]
const {PI,sin,cos}=Math
const cream=0xffefd1,amber=0xffb526,wood=0x743a25,cane=0xd98439,ink=0x123138,leaf=0x478032
const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1),facet=new T.IcosahedronGeometry(1)
const pole=new T.CylinderGeometry(1,1,1,10),taper=new T.CylinderGeometry(1,.1,1,9)
const materials=new Map()
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g);g.position.set(x,y,z)
 return g
}
function put(p,geometry,c,x,y,z,w=1,h=w,d=w){
 if(typeof c==='number'){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
  c=materials.get(c)
 }
 const m=new T.Mesh(geometry,c)
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m)
 return m
}
const box=(p,...a)=>put(p,cube,...a),oval=(p,...a)=>put(p,orb,...a)
const stem=(p,c,x,y,z,r,h)=>put(p,pole,c,x,y,z,r,h,r)

// Cross sections, curved chile tips and stems keep even the small basket items distinct.
function fruit(p,i,cut=true){
 if(i===2){
  oval(p,0xe31624,.05,.07,0,.124,.202,.106).rotation.z=-.15
  put(p,taper,0xff3521,-.061,-.15,0,.111,.34,.097).rotation.z=-.7
  oval(p,leaf,.07,.234,0,.104,.057,.096)
  stem(p,leaf,.101,.302,0,.032,.16).rotation.z=-.48
  return
 }
 const h=[.216,.288,0,.334][i],skin=[0xc2db41,0x205a34,0,0xffbe18][i]
 oval(p,skin,0,0,0,.227,h,.203)
 if(i===1)oval(p,skin,0,.137,0,.164,.206,.161)
 if(i!==3)put(p,facet,leaf,.077,h+.044,0,.151,.055,.072).rotation.z=.55
 if(!cut)return
 const flesh=[0xff6377,0xd3ee72,0,0xff6016][i]
 oval(p,flesh,0,0,.103,.204,h*.89,.126)
 if(i===1)oval(p,0x953c1d,0,-.047,.206,.114,.125,.072)
 else{
  const pink=i===0
  oval(p,pink?0xff9769:0x5b2518,0,0,.213,.091,pink?.092:.184,.037)
  for(let j=0;j<7;j++)oval(p,pink?cream:0x1b161d,sin(j*2.7)*.053,cos(j*2.7)*(pink?.057:.125),.246,.021)
 }
}
function sign(g,i){
 const [,name,pesos,grams,color]=goods[i]
 box(g,wood,0,2.81,1.216,2.11,.564,.088)
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas')
 cv.width=640;cv.height=162
 const c=cv.getContext('2d')
 if(!c)return
 c.fillStyle='#102f35';c.fillRect(0,0,640,162)
 c.strokeStyle='#ffca65';c.lineWidth=5;c.strokeRect(6,6,628,150)
 c.fillStyle='#fff6dd';c.textAlign='center';c.font='bold 68px Georgia, serif'
 c.fillText(name,320,75)
 c.font='bold 46px Arial, sans-serif';c.fillStyle='#ffcf75'
 c.fillText(pesos+' pesos  ·  '+grams+' g',320,134)
 c.fillStyle='#'+color.toString(16).padStart(6,'0')
 for(const x of [48,592]){
  c.save();c.translate(x,81);c.rotate(PI/4);c.fillRect(-16,-16,32,32);c.restore()
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 put(g,new T.PlaneGeometry(2.035,.51),new T.MeshBasicMaterial({map}),0,2.81,1.27)
}

// Matching miniature shopkeepers, cousins of the Atlas guides.
function shopkeeper(g,i){
 const color=goods[i][4],p=group(g,.46,1.91,-.32)
 oval(p,color,0,-.45,0,.36,.49,.32)
 oval(p,cream,0,0,0,.45,.416,.43)
 oval(p,ink,0,-.023,.166,.419,.341,.339)
 for(const side of [-1,1]){
  oval(p,color,.421*side,0,0,.088,.174,.136)
  oval(p,cream,.14*side,.02,.477,.039,.076,.03)
  oval(p,cream,.4*side,-.45,.306,.114,.126,.118)
 }
 for(let k=-2;k<=2;k++)oval(p,amber,k*.046,-.121+k*k*.009,.49,.018)
 stem(p,0xf3bb64,0,.286,0,.54,.056)
 stem(p,cane,0,.389,0,.319,.169)
 stem(p,color,0,.353,0,.331,.071)
 for(let j=0;j<6;j++)oval(p,color,-.233+.072*cos(j*PI/3),.389+.072*sin(j*PI/3),.282,.059)
 oval(p,amber,-.233,.389,.314,.057)
 return batch(p)
}
function buildStall(root,i){
 const [,,,,color,x,z]=goods[i]
 const g=group(root,x,0,z),yaw=Math.atan2(-x,z<0?-2.7:-4.56)
 g.rotation.y=yaw
 // A woven runner, painted counter, slatted crates and a scalloped, two-sided awning.
 box(g,color,0,.018,.358,3.07,.033,2.65)
 for(let k=0;k<3;k++)box(g,k===1?amber:cream,0,.04,1.382+.091*k,3.065,.009,.049)
 box(g,wood,0,.52,.218,2.89,1.036,1.292)
 box(g,color,0,.56,.878,2.86,.825,.043)
 for(const y of [.246,.875])box(g,amber,0,y,.903,2.89,.061,.035)
 for(let k=-3;k<=3;k++){
  const x=k*.399
  box(g,cream,x,.555,.908,.238,.238,.024).rotation.z=PI/4
  box(g,color,x,.555,.928,.118,.118,.024).rotation.z=PI/4
 }
 for(const side of [-1,1]){
  stem(g,wood,side*1.444,1.68,0,.087,3.36)
  for(const y of [.11,1.07,2.37,3.28])stem(g,amber,side*1.444,y,0,.113,.094)
  for(let j=-4;j<=4;j++){
   const c=j%2?cream:color
   box(g,c,j*.382,3.31,side*.568,.384,.079,1.234).rotation.x=side*.323
   box(g,c,j*.382,3.017,side*1.142,.383,.208,.084)
   oval(g,c,j*.382,2.93,side*1.142,.195,.171,.046)
  }
  // Small dangling tassels at either end of the price board.
  stem(g,amber,1.32*side,2.634,1.014,.02,.45)
  for(let k=0;k<3;k++)oval(g,[amber,color,amber][k],1.32*side,2.595-.133*k,1.014,.082)
  put(g,taper,color,1.32*side,2.16,1.014,.1,.28,.098).rotation.z=PI
 }
 sign(g,i)
 for(const side of [-1,1]){
  const bin=group(g,side*.697,1.06,.467)
  bin.rotation.x=.275
  box(bin,wood,0,0,0,1.36,.08,1.184)
  for(const edge of [-1,1]){
   box(bin,cane,.655*edge,.094,0,.056,.214,1.184)
   box(bin,cane,0,.082,.568*edge,1.361,.183,.071)
   box(bin,0xffca73,0,.161,.572*edge,1.375,.04,.078)
  }
  for(let k=0;k<9;k++){
   const sample=group(bin,(k%3-1)*.406,.237+.033*sin(k*4),.357*(Math.floor(k/3)-1))
   sample.rotation.set(-.55,.16*sin(k),.48*cos(k*3+side))
   sample.scale.setScalar(i===2?1:.83)
   fruit(sample,i,k===7||k===5)
  }
 }
 // A cut fruit hangs like an enamel medallion over the crate.
 stem(g,wood,-.59,2.93,.145,.02,1.005)
 put(g,new T.TorusGeometry(.584,.037,5,32),amber,-.59,1.937,.145)
 stem(g,ink,-.59,1.937,.141,.55,.042).rotation.x=PI/2
 const piece=group(g,-.59,1.937,.25)
 piece.scale.setScalar(1.54);piece.rotation.z=-.28
 fruit(piece,i)
 batch(g)
 const seller=shopkeeper(g,i)
 const stand={x:x+sin(yaw)*2.75,z:z+cos(yaw)*2.75}
 return {g,seller,stand,source:new T.Vector3(x+sin(yaw)*.87,1.43,z+cos(yaw)*.87)}
}

function makeBasket(ctx){
 // A pair of woven panniers sits clear of Momo's tail and moves with his torso.
 const harness=group(ctx.dog,0,.719,-.104)
 for(const s of [-1,1]){
  const p=group(harness,.354*s,0,0)
  box(harness,wood,0,.129,s*.141,.59,.057,.064)
  box(p,wood,0,-.034,0,.298,.181,.501)
  for(let j=0;j<4;j++)box(p,[cane,0xffc16b,0xe63952,amber][j],0,.063*j-.115,0,.319+.012*j,.058,.514+.014*j)
  for(let k=-2;k<=2;k++)box(p,wood,.174*s,-.034,k*.111,.022,.222,.026)
  box(p,wood,0,.096,0,.302,.022,.513)
 }
 batch(harness)
 const slots=Array.from({length:5},(_,k)=>group(harness,k<3?.354:-.354,.159,k<3?(k-1)*.181:(k-3.5)*.224))
 // Reuse one batched model per variety across all pickups, including rapid repeats.
 const models=goods.map((_,i)=>{
  const g=group(ctx.root)
  fruit(g,i);batch(g);g.visible=false
  return g
 })
 let flight=null
 function update(cart,source){
  flight?.piece.removeFromParent()
  flight=null
  slots.forEach((slot,k)=>{
   slot.clear()
   if(k>=cart.length)return
   const piece=models[cart[k]].clone()
   piece.visible=true
   if(source&&k===cart.length-1){
    ctx.root.add(piece);piece.position.copy(source)
    flight={slot,piece,source,t:0}
   }else settle(slot,piece)
  })
 }
 function settle(slot,piece){
  slot.add(piece);piece.position.set(0,0,0);piece.scale.setScalar(.387);piece.rotation.set(-.18,PI+.35,.14)
 }
 const end=new T.Vector3()
 ctx.tick((t,dt)=>{
  harness.position.y=.719+.012*sin(t*4)
  if(!flight)return
  flight.t=Math.min(1,flight.t+dt/.509)
  const {piece,slot,t:u}=flight
  ctx.root.worldToLocal(slot.getWorldPosition(end))
  piece.position.lerpVectors(flight.source,end,u);piece.position.y+=3.45*u*(1-u)
  piece.scale.setScalar(.387+.714*(1-u)+.286*sin(u*PI))
  piece.rotation.set(-.18,ctx.dog.rotation.y+PI+.35+(1-u)*PI*2,.14+sin(u*PI))
  if(u>=1){settle(slot,piece);flight=null}
 })
 ctx.dispose(()=>{
  harness.removeFromParent()
  // Slot clones use the models in ctx.root, disposed with the mission.
  for(const m of harness.children)if(m.isMesh){m.geometry.dispose();m.material.dispose()}
 })
 return update
}

export function mercado(ctx){
 const cart=Array.isArray(ctx.memory.cart)?ctx.memory.cart.filter(i=>Number.isInteger(i)&&goods[i]).slice(0,5):[]
 let estimating=!!ctx.memory.estimating
 const basket=makeBasket(ctx)
 const stalls=goods.map(([name,,price,,color,x,z],i)=>{
  const {g,seller,stand,source}=buildStall(ctx.root,i)
  const handle=ctx.spot({title:name+' · $'+price,x,z,y:3.86,r:1.68,range:3.22,stand,object:g,
   color:'#'+color.toString(16).padStart(6,'0'),action:()=>{
    if(cart.length>=5){draw('full');return}
    cart.push(i);save(source)
   }})
  ctx.tick(t=>{
   seller.position.y=1.91+.049*sin(t*2.1+i*1.7)
   seller.rotation.z=.049*sin(t*1.67+i)
   seller.rotation.y=.19*sin(t*1.19+i*.74)-.095
  })
  return handle
 })
 const checkout=ctx.spot({title:'Mercado',x:0,z:-13,y:3.99,range:3.72,stand:{x:0,z:-9.74},color:'#ffd653',
  action:()=>{if(total().ready)ctx.win();else draw('order')}})
 function total(){
  let pesos=0,grams=0
  for(const i of cart){pesos+=goods[i][2];grams+=goods[i][3]}
  return {pesos,grams,ready:cart.length===5&&pesos===79&&grams<=1300}
 }
 function save(source){
  ctx.memory.cart=cart.slice();ctx.save();basket(cart,source);draw()
 }
 function draw(mode='main',index=0){
  const {pesos,grams,ready}=total(),full=cart.length===5
  const counts=goods.map((_,i)=>cart.filter(k=>k===i).length)
  if(full&&estimating){estimating=false;delete ctx.memory.estimating;ctx.save()}
  const status=cart.length+'/5 · '+(estimating?'?':pesos)+'/79 pesos · '+grams+'/1300 g'
  const estimate=[estimating?'Reveal total':'Hide total',()=>{
   estimating=!estimating;ctx.memory.estimating=estimating;ctx.save()
   draw(estimating?'main':'reveal')
  }]
  const receipt=goods.map(([name],i)=>counts[i]?counts[i]+'× '+name:'').filter(Boolean).join(' · ')
  const back=['Back',()=>draw()],hint=['Hint',()=>draw('hint')],bag=['Basket',()=>draw('bag')],list=['Stalls',()=>draw('list')]
  const deliver=['Deliver',()=>ctx.walk(checkout)]
  const order='Inés needs 5 items for exactly 79 pesos. Carry at most 1,300 g.'
  const ui=(title,text,buttons)=>ctx.ui({title,text,status,buttons})
  checkout.rename(ready?'Deliver to Inés':'Mercado')
  checkout.mark(false,ready)
  stalls.forEach((s,i)=>s.mark(counts[i]>0,false))
  if(mode==='reveal'&&cart.length){
   const diff=pesos-79
   const balance=diff===0?'Exactly on budget.':Math.abs(diff)+' pesos '+(diff>0?'over budget.':'left.')
   return ui(pesos+' pesos',balance+' How close was your guess? In one grocery study, shoppers tended to guess low. See The science below.',[back,bag])
  }
  if(mode==='list'){
   const [name,local,price,weight]=goods[index]
   return ui(local+' · '+(index+1)+'/4',name+' · '+price+' pesos · '+weight+' g. In basket ×'+counts[index]+'.',
    [['Walk & pick',()=>ctx.walk(stalls[index])],['Next',()=>draw('list',(index+1)%4)],back])
  }
  if(mode==='bag'&&cart.length){
   const types=[...new Set(cart.slice().reverse())],i=types[index]
   const remove=()=>{cart.splice(cart.lastIndexOf(i),1);save()}
   const buttons=[['− '+goods[i][0],remove]]
   if(types.length>1)buttons.push(['Next',()=>draw('bag',(index+1)%types.length)])
   return ui('Your basket',receipt,[...buttons,back])
  }
  if(mode==='hint')return ui('Inés’s tip','One of each costs 67 pesos and weighs 1,200 g. What fits in the last 100 g?', [back,...(cart.length?[bag]:[]),...(!full?[list]:[])])
  if(ready)return ui('Order ready',receipt+'. Bring it to the Mercado.',[deliver,bag])
  if(mode==='order')return ui('Inés’s order',order,[back,...(cart.length?[bag]:[]),hint])
  if(estimating){
   return ui('Guess the bill',cart.length?receipt+'. Estimate the cost so far, then reveal the total.':'Pick 3 items. Guess the cost before you reveal the total. The order still needs 5 items for 79 pesos.',[estimate,list,...(cart.length?[bag]:[]),hint])
  }
  if(full||mode==='full'||grams>1300||pesos>=79){
   const reason=grams>1300?'Too heavy':pesos>=79?'Over budget':'Short by '+(79-pesos)+' pesos'
   return ui(reason,receipt+'. Return an item from your basket.',[bag,['Undo',()=>{cart.pop();save()}],hint])
  }
  ui('A Market in Balance',cart.length?receipt+'. Tap a stall to pick another.':'Tap stalls to collect 5 items for Inés. Spend exactly 79 pesos and carry at most 1,300 g.',
   [list,...(cart.length?[bag]:[]),hint,estimate])
 }
 basket(cart)
 draw()
 ctx.face(0,total().ready?-13:-2)
}
