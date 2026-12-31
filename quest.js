'use strict'
/* Each trail has a second objective. Their pins travel with saved scarves. */
const pins=[
 ['Snowflake','Bounce from all three piles of maple leaves.'],
 ['Monsoon','Clear two moving auto-rickshaws in the air.'],
 ['Condor','Take the updraft above the last ice floe.'],
 ['Fiesta','Dash through all three piñatas without taking a hit between them.'],
 ['Thistle','Match the three stones to the castle windows.']
]
const pinCount=()=>records.filter(r=>r.pin).length
const completed=()=>records.every(r=>r.cleared)
const newTrip=()=>({pin:false,rides:0,chain:0,frost:0,hits:0,turned:false,gate:false,gateLife:0,wind:false})
let trip,assist=false,night=0
function tellSite(type){
 if(window.parent&&window.parent!==window)window.parent.postMessage({type,id:equipped},location.origin)
}
function earn(){
 if(trip.pin)return
 trip.pin=true
 score+=250;fx('star');hud()
 burst(player.x,player.h+30,['#ffef6d','#e072fe','#85fff5','#ffffff'],40)
 points(player.x,player.h+30,'+250')
 note(pins[level][0]+' pin! Finish the trail to keep it.',2.3)
}
function extendCourse(course,w){
 w.extras=[]
 if(course===0){
  // Gaps fill with low, slick ice after the first checkpoint.
  for(const i of [5,7,8,9,10,12,13]){
   const a=w.tiles[i],x=a.x+a.w
   w.extras.push({i,x,w:w.tiles[i+1].x-x,height:-4,kind:'bridge'})
  }
 }
 if(course===1){
  for(const q of w.traps)if([3,10,14].includes(q.tile.i)){
   q.car=true;q.stop=q.x;q.passed=false
  }
 }
 if(course===2){
  const shelf=w.tiles[15]
  w.loot.push({tile:shelf,x:shelf.x+shelf.w/2,high:84,medal:true})
  w.gust=shelf
 }
 if(course===3){
  // A high path of embroidered canopies over the streets.
  for(const i of [1,3,7,10,13]){
   const a=w.tiles[i],x=a.x-12
   const ledge={i,x,origin:x,w:a.w+26,height:a.height+57,kind:'roof'}
   w.extras.push(ledge)
   for(let j=1;j<=6;j++)w.loot.push({x:x+j*ledge.w/7,tile:ledge,high:15+Math.sin(j*3.14/7)*15})
  }
 }
 if(course===4){
  // The puzzle is optional. The flag can always be reached.
  w.gate=w.tiles[17]
 }
 w.landings=w.tiles.concat(w.extras)
 return w
}
function winter(){
 return level===0&&trip.frost>0
}
function environment(dt,p){
 if(level===0){
  if(!trip.turned&&p.x>=world.tiles[5].x+125){
   trip.turned=true
   note('Winter! Dash on blue ice to skate across the river.',2.2)
  }
  if(trip.turned)trip.frost=Math.min(1,trip.frost+dt*.77)
 }
 if(level===1){
  for(const q of world.traps)if(q.car){
   q.x=q.stop+Math.sin(t*2.1+q.tile.i)*30
   if(!q.passed&&Math.abs(q.x-p.x)<10&&p.h>q.tile.height+24&&t-hurtAt>1){
    q.passed=true;trip.rides++;fx('bop')
    if(trip.rides===2)earn()
    else if(trip.rides===1)note('One more rickshaw jump to earn the Monsoon pin!',2)
   }
  }
 }
 if(level===2){
  const a=world.gust
  if(!trip.wind&&p.x>a.x-130){
   trip.wind=true;note('Jump straight up from the middle of the ice floe!',2.5)
  }
  if(!p.standing&&p.vy>0&&p.x>=a.x+6&&p.x<a.x+a.w-6&&p.h<a.height+63)p.vy+=dt*375
 }
 if(level===4){
  const relative=p.x-world.gate.x
  if(!trip.gate&&relative>0){
   trip.gate=true;castlePuzzle()
  }
  if(trip.pin)trip.gateLife=Math.min(1,trip.gateLife+dt*1.35)
 }
}
function launchBonus(tile){
 if(level===0&&tile.kind==='leaf'&&world.tiles.filter(tile=>tile.launched).length>=3)earn()
}
function pinataBonus(){
 trip.chain++
 if(trip.chain===3)earn()
 else note('¡Fiesta! '+trip.chain+'/3 · Dash recharged.',1.6)
}
function weather(){
 if(winter()){
  rect(0,0,W,H,'rgba(116,188,255,'+trip.frost*.31+')')
  rect(0,ground+9,W,H,'#588de2')
  rect(0,ground+9,W,2,'#eaffff')
 }
 if(reduce)return
 if(winter()||level===2){
  const snow=level===2?Math.max(0,Math.min(1,(player.x/world.end-.56)*3)):trip.frost
  for(let i=0;i<snow*76;i++){
   const x=((rand(i)*W+now*(level===2?62:8)-camera*.12)%W+W)%W
   const y=(rand(i+14)*ground+now*(17+rand(i)*36))%ground
   rect(x,y,i%4?1:2,i%3?1:2,'#f9ffffdb')
  }
 }
 if(level===3){
  for(let i=0;i<36;i++){
   const x=((rand(i)*W+Math.sin(now*2+i)*8-camera*.24)%W+W)%W
   const y=(rand(i+46)*ground+now*(11+rand(i)*21))%ground
   rect(x,y,2,i%3+1,['#ff3292','#ffe12b','#0ed8c0'][i%3])
  }
 }
}
function additions(){
 for(const tile of world.extras){
  const x=tile.x-camera,y=ground-tile.height,w=tile.w
  if(x>W||x+w<0)continue
  if(tile.kind==='bridge'&&winter()){
   rect(x,y,w,10,'#75dfed');rect(x,y,w,3,'#f4ffff')
   for(let d=5;d<w-4;d+=9)rect(x+d,y+5,5,2,'#aff5ff')
  }
  if(tile.kind==='roof'){
   rect(x,y,w,3,'#55204a');rect(x,y+1,w,1,'#faffb6')
   for(let i=0;i<w-10;i+=12){
    rect(x+i,y+3,10,6,i%24?'#f8368d':'#00bea6')
    rect(x+i+1,y+8,8,3,'#fff5a8');rect(x+i+4,y+4,2,2,'#ffe7eb')
   }
  }
 }
 if(level===2){
  const a=world.gust
  for(let i=0;i<12;i++){
   const x=a.x-camera+6+rand(i)*(a.w-12),y=ground-a.height-((rand(i+4)*76+(reduce?0:t*52))%76)
   rect(x,y,2,6,'#a5ffff');rect(x-2,y,6,2,'#f7ffff');rect(x,y-2,2,2,'#fbffff')
  }
 }
 if(level===4){
  const a=world.gate
  drawGate(a.x-camera+84,ground-a.height,trip.gateLife)
 }
}
function snowcap(p,x,y,w){
 if(!winter())return
 const depth=Math.ceil(trip.frost*4)
 rect(x,y,w,depth,'#f1ffff')
 for(let i=0;i<w-6;i+=7){
  const d=Math.floor(rand(i+p.i)*5)
  rect(x+i,y+depth,3,d,'#c4ecff')
  rect(x+i+2,y+2,3,2,'#5cd2e4')
 }
}
function autoRickshaw(q,x){
 const y=ground-q.tile.height
 ctx.save()
 ctx.translate(x,y)
 if(Math.cos(t*2.1+q.tile.i)>0)ctx.scale(-1,1)
 const k='#291b36',h='#ffcf31',g='#179956'
 rect(-16,-16,33,13,k);rect(-14,-14,30,9,g);rect(-16,-8,32,2,'#23db84')
 rect(-9,-25,24,12,k);rect(-7,-24,18,10,'#36223d')
 rect(-12,-23,6,11,k);rect(-14,-19,3,8,k)
 rect(-10,-21,5,8,'#9bf4ff');rect(-12,-17,4,5,'#cefbff')
 rect(-3,-21,7,9,'#ffe1ab');rect(-4,-14,9,5,k);rect(6,-21,7,9,'#8ba9db')
 rect(-10,-27,21,5,k);rect(-13,-25,29,3,k)
 rect(-9,-26,20,4,h);rect(-12,-24,26,2,h)
 rect(-16,-13,30,2,'#ffe153');rect(-16,-12,5,4,'#fffef8')
 rect(13,-10,3,4,'#ff505f')
 for(const dx of [-11,9]){
  rect(dx-4,-7,8,6,k);rect(dx-3,-8,6,8,k);rect(dx-2,-6,4,4,'#cab6cb');rect(dx-1,-5,2,2,k)
 }
 ctx.restore()
}
function drawGate(x,y,progress){
 const stone='#584470',wall='#ad92ac',lit='#ffe16d',shadow='#332344'
 const high=progress*43
 rect(x-37,y-62,74,62,shadow);rect(x-36,y-60,72,59,wall)
 for(let n=-1;n<=1;n++){
  const h=n?70:80,u=x+n*27-12
  rect(u,y-h,24,h,shadow);rect(u+1,y-h,22,h-1,stone)
  for(let j=0;j<3;j++)rect(u+j*9,y-h-7,6,9,stone)
  rect(u,y-h,24,3,wall)
  for(let i=0;i<7;i++)rect(u+2+(i%2)*7,y-h+6+8*i,7,2,'#856e94')
  rect(u+7,y-h+13,10,16,shadow);rect(u+9,y-h+11,6,20,shadow)
  rect(u+9,y-h+14,6,14,lit);rect(u+11,y-h+13,2,16,stone)
  rect(u+6,y-h+19,12,2,stone)
 }
 rect(x-18,y-39,36,39,shadow);rect(x-14,y-43,28,43,shadow)
 if(progress===1)rect(x-16,y-36,32,36,'#ffdb7b')
 for(let i=0;i<5;i++)rect(x+i*7-15,y-38,2,Math.max(0,37-high),'#937b91')
 rect(x-17,y-5-high,34,4,lit)
}
function drawCondor(x,y){
 const flap=reduce?0:Math.round(Math.sin(now*5)*2)
 for(let j=0;j<4;j++){
  rect(x+3+j*3,y+1-j+flap,5,5,'#34203f');rect(x-8-j*3,y+1-j+flap,5,5,'#34203f')
 }
 rect(x-4,y-3,9,10,'#362041');rect(x-2,y-3,6,5,'#fff4e9');rect(x+3,y-1,4,2,'#ffb645')
 rect(x-4,y+6,8,3,'#362041')
 rect(x-1,y-11,2,6,'#ffffb9');rect(x-3,y-9,6,2,'#ffffb9')
}

function castlePuzzle(){
 mode='riddle'
 const set=['Sun','Moon','Star'],marks=['☀︎','☾','★']
 const target=[0,1,2].map(n=>Math.floor(rand(Math.floor(1e4*t)+n)*3))
 if(target.every(n=>n===target[0]))target[2]=(target[0]+1)%3
 const runes=target.map((v,n)=>(v+(n===0?2:1))%3)
 panel('Scotland · Castle gate','The three windows',
 '<p>Turn each stone until it matches the window above it.</p><div class="glyphs">'+target.map(i=>'<span aria-label="'+set[i]+'">'+marks[i]+'</span>').join('')+'</div><div class="glyphs" id="stones"></div><p class="answer" id="gateReply" role="status"></p>',
 [['Check stones',()=>{
   if(runes.every((v,n)=>v===target[n])){
    resume();earn()
   }else{
    const count=runes.filter((v,n)=>v===target[n]).length
    $('gateReply').textContent=(count||'None')+' of 3 match. Tap a stone to turn it.'
   }
  }],['Take the path outside',resume]])
 runes.forEach((value,i)=>{
  const el=document.createElement('button')
  const refresh=()=>{
   const v=runes[i]
   el.textContent=marks[v]
   el.setAttribute('aria-label','Stone '+(i+1)+', '+set[v]+' under '+set[target[i]]+'. Turn stone')
   el.classList.toggle('aligned',v===target[i])
  }
  el.onclick=()=>{
   runes[i]=(runes[i]+1)%3;fx('bop');refresh()
   $('gateReply').textContent=runes.every((v,n)=>v===target[n])?'All three match! Check the stones.':''
  }
  $('stones').append(el);refresh()
 })
 $('stones').firstChild.focus({preventScroll:true})
}
function book(){
 mode='book'
 panel('Momo’s collection','Trail pins',
 '<p>Earn a pin and finish its trail. All five unlock the Aurora scarf.</p><div class="album" id="album"></div>',
 [['Choose a trail',showMap],['Scarves',closet]])
 pins.forEach(([pin,goal],i)=>{
  const b=document.createElement('button')
  b.className='pinrow'+(records[i].pin?' owned':'')
  b.innerHTML='<span class="ribbon" aria-hidden="true">'+['❄','☂','✧','✿','♛'][i]+'</span><span><b>'+levels[i].name+' · '+pin+'</b><span>'+goal+'</span></span><span class="pinstate">'+(records[i].pin?'Won':'Play')+'</span>'
  b.onclick=()=>begin(i)
  $('album').append(b)
 })
 $('album').firstChild.focus({preventScroll:true})
}
function trailAssist(){
 assist=!assist
 if(assist&&raceGhost)$('pace').onclick()
 $('pace').disabled=assist
 $('assist').textContent=assist?'Easy on':'Easy off'
 $('assist').setAttribute('aria-pressed',String(assist))
 $('assist').title='Use easy mode to slow the trail and try again without losing hearts'
 try{localStorage.setItem('janavi.momo.assist',String(assist))}catch{}
}
function pack(){
 mode='pack'
 panel('Trail pack','Pick your pace','<p>Easy mode slows time and gives you unlimited hearts. Your pins, stars and scarves still count. Timed races and high scores use normal speed.</p><p>Finish each trail to unlock a night on the ridge.</p>',[['Back to trails',showMap]])
 $('assist').focus({preventScroll:true})
}
function equipScarf(i){
 equipped=i
 try{localStorage.setItem('janavi.momo.scarf',String(i))}catch{}
 tellSite('momo-scarf')
}

// The last sky is its own tiny game. Find the five starlights and
// watch Momo's paw print form where the day began.
let found=[],finishedSky=false
const skyMarks=[[.16,.51],[.38,.20],[.61,.19],[.82,.48],[.49,.78]]
const skyOrder=[2,0,3,1,4]
const skyNames=['Maple','Monsoon','Glacier','Fiesta','Highland']
function ridge(){
 if(!completed())return
 resetInputs();mode='ridge';showControls()
 night=0;found=[];finishedSky=false
 $('map').hidden=$('shade').hidden=true
 $('ridge').hidden=false
 $('summit').textContent='One last constellation'
 $('skyhint').textContent='Follow the glow. Light all five stars.'
 $('dawn').hidden=true
 $('lights').replaceChildren()
 $('ridge').classList.remove('dawn')
 skyMarks.forEach(([x,y],i)=>{
  const button=document.createElement('button')
  button.style.left=x*100+'%'
  button.style.top=y*100+'%'
  button.setAttribute('aria-label',skyNames[i]+' star')
  button.textContent='✦'
  button.onclick=()=>{
   if(finishedSky||found.includes(i))return
   if(skyOrder[found.length]!==i){
    $('skyhint').textContent='Follow the brightest star.'
    return
   }
   found.push(i)
   button.className='lit'
   button.disabled=true
   fx('star')
   if(found.length===5){
    finishedSky=true
    $('ridge').classList.add('dawn')
    $('summit').textContent='There you are, Momo.'
    $('skyhint').textContent='Five trails. One very good dog.'
    $('dawn').hidden=false
    $('dawn').focus({preventScroll:true});fx('finish')
    try{localStorage.setItem('janavi.momo.ridge','seen')}catch{}
   }else{
    $('skyhint').textContent=levels[i].name+' · '+found.length+' of 5 stars'
    lightNext()
   }
  }
  $('lights').append(button)
 })
 lightNext()
 function lightNext(){
  const next=$('lights').children[skyOrder[found.length]]
  next.className='glow';next.setAttribute('aria-label',skyNames[skyOrder[found.length]]+' star, glowing. Light this one.');next.focus({preventScroll:true})
 }
}
function sky(){
 const light=finishedSky?Math.max(0,1-night*.12):1
 const tint=ctx.createLinearGradient(0,0,0,H)
 tint.addColorStop(0,'rgba(14,15,76,'+(.8*light+.18)+')')
 tint.addColorStop(.45,'rgba(34,32,114,'+.78*light+')')
 tint.addColorStop(1,'rgba(25,21,58,'+(.44*light+.22)+')')
 ctx.fillStyle=tint;ctx.fillRect(0,0,W,H)
 const clock=reduce?0:now
 for(let i=0;i<96*light;i++){
  const dx=rand(400+i)*W,dy=rand(i+13)*H*.52
  rect(dx,dy,1,1,Math.sin(clock*2+i)>.4?'#ffffff':'#d9d6ff87')
 }
 const gradient=ctx.createLinearGradient(0,0,0,H*.5)
 gradient.addColorStop(0,'#4fffca11');gradient.addColorStop(.5,'#5effcf3f');gradient.addColorStop(1,'#ec84ff00')
 if(light>.12){
  ctx.save()
  ctx.globalAlpha=light
  for(let x=0;x<W;x+=2){
   const y=H*(.08+.047*Math.sin(x/W*7-clock*.34)+.019*Math.sin(x*.074+clock*.84))
   rect(x,y,2,H*.26+Math.sin(x*.1-clock*1.2)*10,gradient)
  }
  ctx.restore()
 }
}
function notifyHome(){
 if(window.parent&&window.parent!==window){
  tellSite('momo-home')
 }
 else location.href='./?scene=patagonia#chapter'
}
