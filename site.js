const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const header=$('#header'), menu=$('.menu'), hero=$('#chapter'), dialog=$('#reader')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function pixelArt(node,rows,palette){
 const ns='http://www.w3.org/2000/svg', canvas=document.createElementNS(ns,'svg')
 canvas.setAttribute('viewBox','0 0 '+Math.max(...rows.map(row=>row.length))+' '+rows.length)
 canvas.setAttribute('shape-rendering','crispEdges')
 rows.forEach((row,y)=>[...row].forEach((symbol,x)=>{
  if(!palette[symbol])return
  const pixel=document.createElementNS(ns,'rect')
  for(const [k,v] of Object.entries({x,y,width:1,height:1,fill:palette[symbol]})) pixel.setAttribute(k,v)
  canvas.append(pixel)
 }))
 $(node).append(canvas)
}
const inks={x:'#281a37',g:'#ffbd42',l:'#ffde74',o:'#f58745',w:'#fff8d5',p:'#e6556a',v:'#9175e4'}
pixelArt('.pencil',[
'.............xxx..',
'............xpppx.',
'...........xpplppx',
'..........xwwppppx',
'.........xglwwppx.',
'........xlgolwwx..',
'.......xlgggogx...',
'......xlgggogx....',
'.....xlgggogx.....',
'....xlgggogx......',
'...xwgggogx.......',
'..xwwwgogx........',
'..xwwwwgx.........',
'.xxxwwwx..........',
'.xxxxxx...........',
'xxxx..............'],inks)
function navState(open){
 header.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'Close menu':'Open menu')
}
menu.onclick=()=>navState(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))navState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){navState(false);menu.focus()}})
const navigation=all('#navigation a')
function pagePosition(){
 header.classList.toggle('compact',scrollY>45)
 navigation.forEach(link=>{
  const box=$(link.hash).getBoundingClientRect(),active=box.top<=150&&box.bottom>150
  link.classList.toggle('active',active)
  if(active)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
}
addEventListener('scroll',pagePosition,{passive:true})
addEventListener('resize',pagePosition)
pagePosition()
const scenes=all('.scenery')
let locationIndex=0,speechTimer=0,petCount=0
function showPlace(nextIndex){
 Journey.record("place",scenes[nextIndex].id)
 locationIndex=nextIndex
 scenes.forEach((scene,index)=>{
  scene.classList.toggle('visible',index===locationIndex)
  scene.setAttribute('aria-hidden',index!==locationIndex)
 })
 $('#place span').textContent=scenes[locationIndex].dataset.name
 hero.dataset.scene=document.body.dataset.place=locationIndex
 paintChapter(locationIndex)
 atmosphere.change()
 $('.bubble').classList.remove('show')
}
function readPlace(){
 const selected=new URL(location.href).searchParams.get('scene')
 const index=scenes.findIndex(scene=>scene.id===selected)
 if(Math.max(index,0)!==locationIndex)showPlace(Math.max(0,index))
}
function switchPlace(step){
 showPlace((locationIndex+step+scenes.length)%scenes.length)
 const address=new URL(location.href)
 address.searchParams.set('scene',scenes[locationIndex].id)
 address.hash='chapter'
 history.replaceState(history.state,'',address)
}
$('.next').onclick=()=>switchPlace(1)
$('.prev').onclick=()=>switchPlace(-1)
$('.places').addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();switchPlace(e.key==='ArrowLeft'?-1:1)}
})
let touchStart
hero.addEventListener('touchstart',e=>{touchStart=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null},{passive:true})
hero.addEventListener('touchend',e=>{
 if(!touchStart)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY
 if(Math.abs(dx)>68&&Math.abs(dx)>1.8*Math.abs(dy))switchPlace(dx<0?1:-1)
 touchStart=null
},{passive:true})
$('.pet').onclick=()=>{
 Journey.record('pet')
 clearTimeout(speechTimer)
 const messages=['Hi, I’m Momo!','More pets, please.','Did you say snack?','Race you home!']
 const bubble=$('#reply')
 $('.pet').classList.add('petted')
 bubble.replaceChildren(document.createTextNode(messages[petCount++%messages.length]))
 bubble.classList.add('show')
 speechTimer=setTimeout(()=>{bubble.classList.remove('show');$('.pet').classList.remove('petted')},2600)
}
const sound=$('.sound'),tune=$('#tune')
const musicButtons=[sound,$('#pocket-sound'),$('#dialog-sound')]
let musicAllowed=true,hasMusic=false
try{musicAllowed=localStorage.getItem('janavi.music')!=='off'}catch{}
tune.volume=.56
function audioNotice(){
 const game=$('#story iframe')
 if(game&&dialog.classList.contains('arcade'))game.contentWindow?.postMessage({type:'atlas-audio',playing:!tune.paused,allowed:musicAllowed},location.origin)
}
function soundState(playing){
 for(const item of musicButtons){
   item.setAttribute('aria-pressed',String(playing))
   item.setAttribute('aria-label',playing?'Pause background music':'Play background music')
   item.title='Marigold Skies · '+(playing?'Pause':'Play')
 }
 $('#sound-text').textContent=playing?'Marigold Skies':'Play music'
 document.body.classList.toggle('groove',playing)
 if(playing)hasMusic=true
 $('#pocket-sound').hidden=!hasMusic
 audioNotice()
}
async function soundtrack(on,explicit=true){
 if(explicit){
  musicAllowed=on
  try{localStorage.setItem('janavi.music',on?'on':'off')}catch{}
 }
 if(!on){tune.pause();soundState(false);return}
 if(!musicAllowed)return
 try{await tune.play();soundState(!tune.paused)}
 catch{soundState(false);$('#sound-text').textContent='Play music'}
}
musicButtons.forEach(item=>item.onclick=()=>soundtrack(tune.paused))
tune.addEventListener('play',()=>soundState(true))
tune.addEventListener('pause',()=>soundState(false))

/* All motion uses the illustration's coordinate space, including on cropped screens.
   The painted scene itself stays still, so Momo always lines up with the pet button. */
const atmosphere=(()=>{
 const canvas=$('#atmosphere'), c=canvas.getContext('2d')
 canvas.width=864;canvas.height=486
 c.imageSmoothingEnabled=false
 const {sin,cos,round,min,max,abs,PI}=Math
 const clamp=x=>max(0,min(1,x))
 const loop=(phase,t,seconds)=>(phase+t/seconds)%1
 const fade=p=>clamp(min(p,1-p)*8)
 const mix=(a,b,f)=>a+(b-a)*f
 const cycle=(phase,t,seconds)=>.5-.5*cos((phase+t/seconds)*PI*2)
 // Stable spacing keeps the first frame balanced and makes switching scenes predictable.
 const noise=i=>{const n=sin(16.21*i+31.9)*9423.3;return n-Math.floor(n)}
 const samples=(n,f)=>Array.from({length:n},(_,i)=>f(i,noise(i),noise(i+51),noise(i+91)))
 const box=(x,y,w,h,ink,a=1)=>{
  c.fillStyle=ink;c.globalAlpha=clamp(a)
  c.fillRect(round(x),round(y),w,h)
 }
 function sprite(rows,colors){
  const img=document.createElement('canvas')
  img.width=max(...rows.map(r=>r.length));img.height=rows.length
  const brush=img.getContext('2d')
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
   if(colors[ch]){brush.fillStyle=colors[ch];brush.fillRect(x,y,1,1)}
  }))
  return img
 }
 function draw(img,x,y,a=1,scale=1){
  c.globalAlpha=clamp(a)
  const w=round(img.width*scale),h=round(img.height*scale)
  c.drawImage(img,round(x-w/2),round(y-h/2),w,h)
 }
 // Allow the headline and controls to take up more space on narrow phones.
 let titleX=520,titleY=155
 function measure(){
  const area=canvas.getBoundingClientRect(),title=$('.intro').getBoundingClientRect()
  if(!area.width||!area.height)return
  titleX=(title.right-area.left)*canvas.width/area.width
  titleY=(title.bottom-area.top)*canvas.height/area.height
 }
 function clearOfTitle(x,y,r=10){
  return clamp((max(x-titleX,y-titleY)-r)/22)
 }
 new ResizeObserver(measure).observe($('.intro'))
 new ResizeObserver(measure).observe(canvas)
 const sparks=samples(54,(i,a,b,d)=>[a*864,353+b*130,d*6])
 function glow(x,y,a,ink='#fffadc'){
  box(x-2,y,5,1,ink,a)
  box(x,y-2,1,5,ink,a)
  box(x-1,y-1,3,3,ink,a*.43)
  if(a>.8){box(x-4,y,9,1,ink,a*.4);box(x,y-3,1,7,ink,a*.4)}
 }
 function pollen(t,ink){
  for(const [x,y,s] of sparks){
   const a=sin(t*(.84+s*.18)+s)
   if(a<=0)continue
   const u=x+8*cos(t*.76+s),v=y+13*sin(t*.72+s)
   if(u>532&&u<778&&v<395)continue
   box(u,v,2,2,ink,a*.8)
   if(a>.96)box(u-1,v,4,1,ink,(a-.96)*11)
  }
 }

 // Broken, softly coloured wisps drift across the open sky and the Scottish hills.
 const wisp=samples(60,(i,a,b,d)=>[round(70*(a-.5)),round(14*(b-.5)),round(5+22*d),a*d*4])
 function cloud(t,x,y,period,ink,light=.35){
  const travel=cycle(.22,t,period)
  for(const [dx,dy,n,s] of wisp){
   const u=x+travel*93+dx+4*sin(t*.24+s),v=y+dy-dx*.12+sin(t*.3+s)
   const a=(.15+.14*cos(t*.5+s))*light*clearOfTitle(u,v,5)
   box(u,v,n,1,ink,a)
   if(abs(dy)<5)box(u-4,v+1,n+1,1,ink,a*.53)
  }
 }

 // The shoreline masks reserve sky, land, the bench, and both characters.
 const water={
  patagonia:new Path2D('M320 320 L555 323 L551 351 L493 363 L454 369 L393 394 L311 406 L189 432 L133 425 L110 401 L250 380 L323 367 L348 359 Z'),
  minneapolis:new Path2D('M69 359 L222 336 L535 330 L549 369 L510 399 L470 390 L430 401 L353 408 L251 440 L122 415 L62 398 Z'),
  scotland:new Path2D('M0 315 L272 315 L268 328 L581 327 L580 344 L530 367 L524 381 L478 390 L454 404 L330 404 L204 442 L31 418 L0 400 Z')
 }
 const gleams=samples(215,(i,a,b,d)=>[a*590,317+109*b,d*7,noise(i+200)])
 function shimmer(id,t){
  c.save();c.clip(water[id])
  for(const [x,y,s,d] of gleams){
   const v=sin(t*(1.35+d*1.5)+s)
   if(v<-.5)continue
   const u=x+7*sin(t*.77+s)+4*cos(t*1.11+y)
   const a=(v+.5)/1.5
   box(u,y,round(3+d*11),1,d<.27?'#342f77':'#fff2c9',a*.53)
   if(v>.25){
    box(u+4,y+2,round(4*d)+1,1,'#fffcee',a*.49)
    if(d>.62&&v>.85)glow(u,y,(v-.85)*6)
   }
  }
  c.restore()
 }
 function wake(t,x,y,direction,n){
  for(let i=0;i<15;i++){
   const k=loop(i/15,t,2.3)
   const u=x-direction*(n+23*k),v=y+round(1+4*k*noise(i)+sin(t*2+i))
   box(u,v,2+round(noise(i)*5),1,'#fffbda',.85*(1-k))
   box(u+2,v+2,3,1,'#6d5082',.5*(1-k))
  }
 }
 function canoe(t){
  const x=137+368*cycle(.376,t,44),y=362+6*sin(t*.23)+sin(t*2)
  const dir=sin((.376+t/44)*PI*2)>0?1:-1,stroke=t*3.2
  wake(t,x,y,dir,11)
  box(x-13,y,27,2,'#4e3d5d',.65)
  box(x-10,y+3,17,1,'#ff8950',.65)
  box(x-9+sin(t*5),y+5,13,1,'#723755',.6)
  const sailor=x-dir*2+sin(stroke)*1.2
  box(sailor-2,y-10,4,7,'#382838')
  box(sailor-1,y-9,2,4,'#ffcc45')
  box(sailor-1,y-14,3,4,'#392542')
  box(sailor-2,y-14,5,1,'#e44732')
  box(sailor+dir,y-12,1,2,'#ffc289')
  for(let i=-16;i<=16;i++){
   const v=y-3-round(2*(i/16)**4)
   box(x+i,v,1,abs(i)>12?2:4,'#5a2c50')
   box(x+i,v+1,1,abs(i)>12?1:2,i<0?'#f05725':'#ff8326')
   if(abs(i)<15)box(x+i,v,1,1,'#ffcd54')
  }
  // Sweep the paddle back through the water, then lift the blade for recovery.
  for(let i=-4;i<=8;i++){
   const u=sailor+dir*(2+i*cos(stroke)),v=y-7+i*(.97+.17*sin(stroke))
   box(u,v,i>=6?3:1,i>=6?2:1,'#342342')
   if(i===8&&sin(stroke)>0)box(u+dir*2,v-1,4,1,'#ffffd4',.9)
  }
 }
 function sail(t){
  const x=155+330*cycle(.42,t,51),y=360+6*sin(t*.31)+sin(t*1.5)
  const dir=sin((.42+t/51)*2*PI)>0?1:-1
  wake(t,x,y,dir,10)
  for(let i=1;i<10;i++){
   const w=round(11-i*.92)
   box(x-w+3*sin(t*2+i),y+i*2,2*w,1,i<3?'#432e53':'#ffd1a6',.75-i*.055)
  }
  const tip=x-1+1.2*sin(t*.95)
  for(let i=0;i<23;i++){
   const mast=mix(tip,x,i/23),w=round(i*.47+1.4*sin(i*.13+t*.8))
   if(w>0)box(mast+(dir>0?-w:1),y-28+i,w,1,i===18||i===19?'#e67552':'#fff3cf')
   if(i>7)box(mast+(dir>0?2:-1-round((i-7)*.58)),y-28+i,round((i-7)*.58),1,'#ffc194')
   box(mast,y-28+i,1,1,'#59425c')
  }
  box(tip-(dir>0?5:0),y-28,5,2,'#eb574c')
  box(x-13,y-5,27,2,'#49324d')
  box(x-11,y-3,23,2,'#ae4b3d')
  box(x-9,y-1,19,2,'#44234b')
  box(x-7,y-2,10,1,'#ffca88')
 }

 // Long glides punctuated by slow wingbeats for condors, quick beats for gulls.
 function bird(t,x,y,size,offset,gull,opacity){
  const a=clearOfTitle(x,y,size)*.93*opacity
  const ink=gull?'#665681':'#3d2746'
  const beat=gull?sin(t*4.1+offset):sin(t*2.9+offset)*max(0,sin(t*.74+offset))
  const bank=sin(.97*t+offset)*.18
  const span=round(size*(1-.22*abs(beat)))
  for(let side=-1;side<=1;side+=2)for(let i=0;i<span;i++){
   const q=i/span,v=y+i*(bank*side+beat*.57)-sin(q*2.9)*span*.2
   const h=gull?1:max(1,round(size*.22*(1-q*.8)))
   box(x+i*side,v,1,h,ink,a)
   if(gull&&q<.8)box(x+i*side,v-1,1,1,'#fffdf3',a)
   if(!gull&&q>.83&&i%2)box(x+i*side,v-1,1,1,ink,a)
   if(!gull&&q>.22&&q<.6)box(x+i*side,v,1,1,'#fbe0bc',a*.82)
  }
  box(x-1,y-1,3,gull?2:4,ink,a)
  if(!gull&&size>10)box(x-1,y-1,3,1,'#ffeac1',a)
 }
 function flock(t,gull){
  const n=gull?4:3
  for(let i=0;i<n;i++){
   const p=loop(.29+i*.128,t,gull?16:23)
   const x=mix(gull?680:771,527,p),y=(gull?109:91)-p*31+6*sin(t*.86+i)+i*16
   if(p<.01||p>.99)continue
   bird(t,x,y,(gull?10:18)-i*2,i*2.6,gull,fade(p))
  }
 }
 const leaves=[
  sprite(['...h....','.h.hh.h.','.hyhyyh.','hyyyyyoo','.yooyo..','..oooy..','...x....','..x.....'],{h:'#ffcb39',y:'#ff8316',o:'#d14022',x:'#984034'}),
  sprite(['..l...', '.hhhl.','lhhmp.', '.hpmp.', '..pm..'],{l:'#ffcdf3',h:'#e994fa',p:'#c157e2',m:'#8225bd'}),
  sprite(['...l..','..lhl.','.hhhrh','lhhrp.','.hrp..','..p...'],{l:'#ffd4df',h:'#fd679a',r:'#ee135b',p:'#aa1049'})
 ]
 const drifters=samples(34,(i,a,b,d)=>[i/34,a,b,d])
 function falling(t,kind){
  const img=leaves[kind]
  for(const [phase,a,b,d] of drifters){
   const p=loop(phase,t,6+6*d)
   const x=541+a*348-(57+62*b)*p+(8+14*b)*sin(p*11+d*12)
   const y=46+b*64+p*340
   const alpha=fade(p)*clearOfTitle(x,y)*clamp(max(281-y,568-x,x-752)/25)
   if(alpha<=.02)continue
   const turn=sin(t*(2+d)+a*7)
   const w=round(img.width*(.24+.95*abs(turn))*(.65+b*.6))
   c.globalAlpha=alpha*.93
   c.drawImage(img,round(x),round(y),max(1,w),round(img.height*(.55+b*.52)))
  }
 }

 const auto=sprite([
  '....kkkkkkkkkk...','...kyyyyyyyyyyk..','..kyhyyyyyyyyyyk.','..kkkkkkkkkkkkkk.',
  '..kggggggkaakbak.','..kggggggkbbkbbk.','..kggggggkkkkkkk.','..kgyyyggkgghggk.',
  '..kgroooggkgggrk.','..kggggggggggggk.','..kkkkkkkkkkkkkk.','...kkk......kkk..'
 ],{k:'#352a42',y:'#fca825',h:'#ffefa9',g:'#08854b',a:'#c9edfb',b:'#546584',o:'#e7bb61',r:'#ff491c'})
 const lane=new Path2D('M65 427 L260 386 L277 409 L254 430 L221 438 L204 446 L184 446 L144 451 L124 465 L86 452 Z')
 function rickshaw(t){
  const p=loop(.4,t,6.5),x=67+204*p,y=479-x*.167
  const z=1.52-p*.67
  c.save();c.clip(lane)
  box(x-8*z,y,round(z*15),2,'#322d54',.55*fade(p))
  draw(auto,x,y-6*z+sin(33*t)*.45,fade(p),z)
  c.restore()
 }
 function parakeets(t){
  for(let i=0;i<3;i++){
   const p=loop(.25-i*.064,t,9),x=758-246*p,y=117+21*sin(p*6.3+i*.85)+i*4
   const a=fade(p)*clearOfTitle(x,y),wing=round(5*sin(t*7.5+i*1.5))
   box(x-5,y-2,4,4,'#27645a',a)
   box(x-6,y,2,2,'#ef573d',a)
   box(x-3,y-1,8,3,'#215262',a)
   box(x-3,y-1,8,2,'#75a930',a)
   for(let j=0;j<6;j++){
    box(x+j,y+j*wing/5,2,2,j<3?'#469744':'#16656b',a)
    box(x+4+j,y+1+j*.25,2,1,'#236b79',a)
   }
  }
 }
 function butterfly(t,x,y,ink,accent){
  const u=x+51*sin(t*.96)+10*cos(2*t),v=y+16*sin(2*t)+9*sin(3*t)
  const flutter=sin(t*15)
  const span=2+round(3*abs(flutter))
  for(const side of [-1,1]){
   for(let i=1;i<=span;i++){
    const a=round(i/span*3)
    box(u+i*side,v-a,1,5,'#3c243d')
    if(i<span)box(u+i*side,v-a+1,1,3,ink)
   }
   box(u+side*(span-1),v-2,1,1,accent)
   box(u+2*side,v+2,2,2,'#40274b')
   box(u+2*side,v+2,1,1,ink)
  }
  box(u,v,1,4,'#342638')
 }
 function coffee(t){
  for(let j=0;j<14;j++){
   const p=loop(j/14,t,2.1)
   box(601+2.6*sin(t*1.8+4*p)+3*p,370-17*p,2,2,'#fff4ec',.56*fade(p)*(1-p))
  }
 }

 const balloon=sprite([
  '.......kkkkkk.......','.....kkyyyyyykk.....','...kkyrrhyhyrrykk...','..kyrrohyyyyhrrryk..',
  '.kyrrohyyyyyyhrrryk.','.kyrrrhyyyyyyhrrryk.','kyrorrhyyyyyyhrroryk','kyrorrhyyyyyyhrroryk',
  'kyrrrrhyyyyyyhrrorok','kyrorrhyyyyyyhrroook','kyroorhyyyyyyhrroook','.kroorhyyyyyyhrrook.',
  '.kroorhyyyyyyhrrokk.','..koorhyyyyyyhrook..','...koorhyyyyhrook...','....koohyyyyhook....',
  '.....kohyyyyhok.....','......koyyyyok......','.......kkkkkk.......','.......k....k.......',
  '........k..k........','........kkkk........','........koak........','........kkkk........'
 ],{k:'#8b3f58',y:'#ffaf3d',h:'#ffeb96',r:'#fa4e46',o:'#c13652',a:'#ffd286'})
 function balloons(t){
  for(let i=0;i<2;i++){
   const p=loop(.29+i*.18,t,19),x=599-63*p+49*i+5*sin(t*.42+i*4)
   const y=165-p*108+sin(t*.7)*3
   draw(balloon,x,y,fade(p)*clearOfTitle(x,y,14)*clamp((y-72)/17)*(i?.74:.98),i?.65:1.13)
  }
 }
 const lamps={
  minneapolis:[[619,198],[674,219],[732,222],[819,261],[708,231],[576,234],[661,246],[650,168]],
  'mexico-city':[[561,230],[592,171],[634,233],[700,216],[714,150],[707,87],[450,307],[389,320]],
  scotland:[[439,258],[449,267],[461,259],[478,248],[534,244],[557,256],[581,246],[683,286],[707,285],[759,290],[796,296]]
 }
 function lights(t,id){
  lamps[id].forEach(([x,y],i)=>{
   const a=sin(t*(.84+noise(i))+i*2.15)
   if(a<=0)return
   box(x-3,y-3,7,7,'#ffb235',a*.11)
   glow(x,y,a**3*.86)
  })
 }
 const heart=sprite(['.kk.kk.','krrkrrk','kwhrrrk','krrrrrk','.krrrk.','..krk..','...k...'],{k:'#532342',r:'#ff476f',w:'#fffde8',h:'#ffa399'})
 let elapsed=0,started=0,last,frame,onScreen=false,petAt=-5
 $('.pet').addEventListener('click',()=>{petAt=elapsed})
 function paint(){
  const t=elapsed-started,scene=scenes[locationIndex],id=scene.id
  c.clearRect(0,0,864,486)
  if(reduced.matches)return
  if(water[id])shimmer(id,t)
  if(lamps[id])lights(t,id)
  switch(id){
   case 'patagonia':
    cloud(t,464,104,36,'#fff4da',.62)
    flock(t,false)
    butterfly(t,483,405,"#ff9736","#ffed9c")
    break
   case 'minneapolis':
    canoe(t)
    cloud(t,448,137,34,'#fff8e6',.79)
    falling(t,0)
    break
   case 'bengaluru':
    rickshaw(t)
    parakeets(t)
    falling(t,1)
    coffee(t)
    butterfly(t,486,381,"#61e7f6","#f5f4ac")
    break
   case 'mexico-city':
    cloud(t,483,130,36,'#fff9eb',.8)
    balloons(t)
    falling(t,2)
    break
   case 'scotland':
    cloud(t,554,218,33,'#fbf2ff',.4)
    cloud(t,720,236,27,'#e2deff',.56)
    flock(t,true)
    sail(t)
    break
  }
  pollen(t,scene.dataset.glow)
  if(elapsed-petAt<1.45)for(let i=0;i<5;i++){
   const p=(elapsed-petAt-i*.09)/1.08
   if(p>0&&p<1)draw(heart,694+(i%2?1:-1)*(9+42*p)+sin(8*p+i)*7,331-75*p,fade(p),1+(i%3)*.24)
  }
 }
 function tick(now){
  if(last==null||now-last>=15){
   if(last!=null)elapsed+=min(.1,(now-last)/1000)
   last=now
   paint()
  }
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);last=null
  if(reduced.matches)paint()
  else if(onScreen&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;sync()}).observe(hero)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 function change(){
  started=elapsed;petAt=-5
  c.clearRect(0,0,864,486)
  if(!reduced.matches)canvas.animate?.([{opacity:0},{opacity:1}],{duration:680,easing:'ease-in-out'})
 }
 return {sync,change}
})()
function checkMotion(){atmosphere.sync()}
const locations=[
 ['A day early','We moved our hike to Laguna de los Tres up a day. The rain arrived the next morning. I want my travel tools to be as willing to change their plans as I am.','Try my offline planner','trail'],
 ['The Monday test','Minneapolis is home. At General Mills, I lead a team testing how AI can help people design food. My favorite test is simple. Who opens the tool again on Monday without a reminder?','Read the field note','monday'],
 ['Where I grew up','I grew up in Bengaluru. I went on to study genetics and food science. I still love that one bite of a cracker can raise questions about chemistry, psychology and even sound.','Try the crunch test','crunch'],
 ['A year in Mexico City','I spent a year here in consumer research. I keep coming back to the phrase “a quick breakfast.” How much of that breakfast belongs to the person, and how much to their commute?','Read about the work','career'],
 ['A change of scene','I spent part of my studies in Scotland. These days my favorite way to learn something is to turn it into a game. Momo’s Scottish adventure involves a castle, three stones and one very patient lake monster.','Explore how I teach','frontier']
]
const chapters=all('.port')
const target=$('#chapter')
function photo(state){
 target.classList.toggle('reveal',state)
 $('#reveal span').textContent=state?'Back to pixel art':'See my photo'
 $('#reveal').setAttribute('aria-pressed',String(state))
 $('.real').setAttribute('aria-hidden',String(!state))
 $('.photocap').hidden=!state
}
$('#reveal').onclick=()=>photo(!target.classList.contains('reveal'))
function paintChapter(i){
 const [title,desc,cta,detail]=locations[i]
 $('.intro h3').textContent=title
 $('.intro p').textContent=desc
 $('#local-link').textContent=cta
 $('#local-link').onclick=()=>{
  if(detail==='career'){changeRole($('#role-mexico'));location.hash='experience'}
  else visitStory(detail,$('#local-link'))
 }
 chapters.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.port)===i))
 $('#reveal').hidden=i!==0
 photo(false)
}
function enterPort(index){
 switchPlace(index-locationIndex)
 target.scrollIntoView({block:'start'})
 $('.prev').focus({preventScroll:true})
}
chapters.forEach(b=>b.onclick=()=>enterPort(+b.dataset.port))
all('.scene-link').forEach(a=>a.onclick=e=>{
 e.preventDefault();const sid=new URL(a.href).searchParams.get('scene')
 enterPort(scenes.findIndex(s=>s.id===sid))
})
all('[data-panel]').forEach((b,i)=>b.onclick=()=>{
 all('.casebook').forEach((paper,j)=>paper.hidden=i!==j)
 all('[data-panel]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
})
const labItems={crunch:'Can you hear a crunch?',aromas:'One cupcake, ten aromas',judge:'You vs. the AI judge',spoonful:'The last spoonful',office:'Corporate Sabotage'}
const collection=Object.keys(labItems)
const completed=new Set()
const readLocal=(key,def)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}}
const doneData=readLocal('janavi.lab',[])
collection.forEach(k=>{
 const items=all('.lab-stage [data-open="'+(k==="spoonful"?"bowl":k)+'"]')
 const emphasis=flag=>items.forEach(b=>b.classList.toggle('hover',flag))
 for(const b of items){
  b.onpointerenter=b.onfocus=()=>emphasis(true)
  b.onpointerleave=b.onblur=()=>emphasis(false)
 }
 if(Array.isArray(doneData)&&doneData.includes(k))experimentDone(k)
})
function experimentDone(id){
 if(!collection.includes(id))return
 completed.add(id)
 for(const b of all('.lab-stage [data-open="'+(id==='spoonful'?'bowl':id)+'"]')){
  b.classList.add('done')
  b.querySelector('.counter,span:first-child').textContent='✓'
  b.setAttribute('aria-label',labItems[id]+', completed, play again')
 }
}
addEventListener('experiment',e=>{
 experimentDone(e.detail)
 try{localStorage.setItem('janavi.lab',JSON.stringify([...completed]))}catch{}
})
let selectedCover='world',coverMotion,coverTimer
const coverInfo={
 world:['Sky islands','Janavi and Momo look across floating islands at sunset.'],
 morning:['Breakfast','A bowl of cereal in a sunny Minneapolis kitchen, with a tiny robot peeking over a stack of books.'],
 midnight:['Midnight lab','A little robot inspects a strawberry through a magnifying glass beneath the stars.']
}
const coverKeys=Object.keys(coverInfo),covers=all('[data-cover]')
function setCover(id,update=false){
 if(!coverKeys.includes(id))id='world'
 const changed=selectedCover!==id
 selectedCover=id
 $('#home').dataset.opening=id
 covers.forEach((btn,i)=>{
  const active=btn.dataset.cover===id
  btn.setAttribute('aria-pressed',active)
  all('.opening')[i].hidden=!active
 })
 const img=$('#cover-art')
 if(changed)img.src='assets/'+id+'.webp'
 img.alt=coverInfo[id][1]
 $('#scene-name').textContent=coverInfo[id][0]
 if(changed&&!reduced.matches)img.animate([{opacity:0},{opacity:1}],{duration:460})
 if(update){
   const url=new URL(location.href)
   if(id==='world')url.searchParams.delete('opening')
   else url.searchParams.set('opening',id)
   history.replaceState(history.state,'',url)
 }
 coverMotion?.()
}
covers.forEach((b,i)=>{
 b.onclick=()=>setCover(b.dataset.cover,true)
 b.onkeydown=e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
  e.preventDefault()
  const next=(i+(e.key==='ArrowRight'?1:2))%3
  covers[next].focus();covers[next].click()
 }
})
let startSwipe=null
$('#home').addEventListener('touchstart',e=>startSwipe=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null,{passive:true})
$('#home').addEventListener('touchend',e=>{
 if(!startSwipe)return
 const dx=e.changedTouches[0].clientX-startSwipe.clientX,dy=e.changedTouches[0].clientY-startSwipe.clientY
 if(Math.abs(dx)>56&&Math.abs(dx)>1.8*Math.abs(dy))setCover(coverKeys[(coverKeys.indexOf(selectedCover)+(dx>0?2:1))%3],true)
 startSwipe=null
},{passive:true})
function loadCover(){setCover(new URL(location.href).searchParams.get('opening'))}
loadCover();addEventListener('popstate',loadCover)
const palette=[['#ff6236','#ffad41','#ef3d39'],['#df4426','#ffbb3d','#a42a39'],['#bc55e0','#ffb1fc','#801d96'],['#41bffe','#a8ffff','#216ae7'],['#ff3580','#fff05d','#b6177b'],['#16c897','#fff39c','#006657'],['#6841ca','#7effd6','#e34d99']]
let currentScarf=0,petTime=-10000,previousVisits=0
try{previousVisits=+localStorage.getItem('janavi.wags')||0}catch{}
function atlasProgress(){
 const a=readLocal('janavi.atlas.v1',null)
 if(!a||!Number.isInteger(a.won)||a.won<0||a.won>5)return {pages:0,clues:0}
 const clues=Array.isArray(a.found)?a.found.slice(0,5).reduce((x,n)=>x+([0,1,1,2][n]||0),0):0
 return {pages:a.won,clues}
}
function trailStats(){
 const saved=readLocal('janavi.momo.quest.v1',[])
 const scores=Array.isArray(saved)?saved.slice(0,5):[]
 return [scores.filter(r=>r?.cleared).length,scores.reduce((n,r)=>n+(Number.isInteger(r?.stars)?r.stars:0),0),scores.filter(r=>r?.pin).length]
}
function reloadStats(value=readLocal('janavi.momo.scarf',currentScarf)){
 currentScarf=Number.isInteger(value)&&palette[value]?value:0
 const [done,stars,pins]=trailStats()
 const {pages,clues}=atlasProgress()
 $('#record').textContent=pages+' / 5 pages  ·  '+clues+' / 10 clues  ·  '+done+' / 5 trails'
 $('.box-art span').textContent=pages||clues?'Continue adventure':'Begin adventure'
}
reloadStats()
$('#best-friend').onclick=()=>{
 Journey.record('pet')
 const line=$('.puptalk')
 const notes=[previousVisits?'Welcome back!':'I’m Momo!', 'You found my spot.', 'Have you tried the telescope?', 'Meet you on the trail!']
 clearTimeout(coverTimer)
 petTime=performance.now()
 line.textContent=notes[petCount++%notes.length]
 line.classList.add('show')
 coverTimer=setTimeout(()=>line.classList.remove('show'),2550)
 try{localStorage.setItem('janavi.wags','1')}catch{}
}
$('#hidden-note').onclick=()=>setCover('midnight',true)


paintChapter(0)
readPlace()
if(location.hash==='#home'&&location.search.includes('scene=')){
 history.replaceState(null,'','#chapter')
 target.scrollIntoView({behavior:'instant'})
}
addEventListener('popstate',readPlace)
const cards=all('.library button')
const roleList=$('.history'),roleTabs=all('.history button')
function roleMode(){
 roleList.setAttribute('aria-orientation',matchMedia('(max-width:850px)').matches?'horizontal':'vertical')
}
roleMode()
addEventListener('resize',roleMode)
function changeRole(button,focus=false){
 roleTabs.forEach(el=>{
  const selected=el===button
  el.tabIndex=selected?0:-1
  el.setAttribute('aria-selected',selected)
  document.getElementById(el.getAttribute('aria-controls')).hidden=!selected
 })
 if(focus)button.focus({preventScroll:true})
 if(roleList.getAttribute('aria-orientation')==='horizontal'){
  roleList.scrollTo({left:button.offsetLeft-(roleList.offsetWidth-button.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'})
 }
}
roleTabs.forEach((button,index)=>{
 button.onclick=()=>changeRole(button)
 button.onkeydown=event=>{
  const horizontal=roleList.getAttribute('aria-orientation')==='horizontal'
  const k=event.key
  const offset=k===(horizontal?'ArrowRight':'ArrowDown')?1:k===(horizontal?'ArrowLeft':'ArrowUp')?-1:0
  if(!offset&&!['Home','End'].includes(k))return
  event.preventDefault()
  changeRole(roleTabs[k==='Home'?0:k==='End'?roleTabs.length-1:(index+offset+roleTabs.length)%roleTabs.length],true)
 }
})
const earlierBuilds=Object.keys(Bakery.entries)
const stories={
 ...Bakery.entries,
 evaluation:{
  section:'AI evaluation · August 2026',title:'Who judges the AI judge?',
  body:`<p>I set myself a $50 spending limit and tried three tools on three fictional food innovation briefs. I expected to come away with a favorite. Instead, I found a reason to question the scores.</p>
  <h3>Same answers, different verdict</h3>
  <p>I used Wharton’s AIBO to compare two ways of prompting a model. One evaluator passed 11 of the 12 responses. A second, more detailed check found that all 12 met the hard constraints. I’d changed the test without changing a single answer.</p>
  <div class="exercise ratings">
   <span class="meta">Concord &nbsp; / &nbsp; Six blind cases</span>
   <h3>Would you put this idea in front of a decision-maker?</h3>
   <div role="group" aria-label="Choose a rating criterion" class="metric"><button data-rate="0" aria-pressed="true">Decision readiness</button><button data-rate="1" aria-pressed="false">Feasible differentiation</button></div>
   <div class="chart" aria-live="polite">
    <div>Two human reviewers <strong>3.17 / 5</strong></div><div class="rail"><i style="width:63.4%"></i></div>
    <div>AI evaluator <strong id="ai-score">4.67 / 5</strong></div><div class="rail"><i id="ai-meter" style="width:93.4%"></i></div>
    <p id="ai-finding">The AI rated five of six ideas higher than both people did.</p>
   </div>
   <p class="fine">Mean ratings on a five-point scale. The human value averages the two reviewers’ scores across the same six examples.</p>
  </div>
  <p>Even the people agreed exactly on only two of six cases for each criterion. Their ratings were always within one point. That’s a useful starting point for deciding how much disagreement to tolerate from an automated judge.</p>
  <h3>What I’d do before the next test</h3>
  <p>I’d have reviewers pick two examples together. One would be a good working draft. The other would be ready to take into a decision meeting. Then I’d ask them to explain the difference before anyone scored the next batch.</p>
  <p class="fine">This was an exploratory pilot using Artificial Analysis Optima, Wharton AIBO and Concord. The small sample only tells us about the cases tested.</p>`
 },
 sabotage:{
  section:'Learning game · December 2026',title:'Corporate Sabotage',
  body:`<p>It’s eight weeks into an AI rollout. Six teams say everything is fine. The board meets at four. What can you learn in the time you have left?</p>
  <p>I built a fictional office you can walk through. You can talk to team leads, inspect documents and choose how to intervene. The hard part was making trust matter when you’re under pressure to show progress.</p>
  <div class="exercise office">
   <span class="meta">A sample dilemma</span>
   <blockquote>“We’ve trained everyone. We’re ready to scale.”</blockquote>
   <p>Only two people used the tool last week. What do you ask for?</p>
   <div class="choices"><button data-action="0" aria-pressed="false">A signed commitment to roll out on Monday</button><button data-action="1" aria-pressed="false">A walk-through of the last time someone used it</button><button data-action="2" aria-pressed="false">Every activity report from the past month</button></div><p id="decision" role="status"></p>
  </div>
  <h3>What counts as progress?</h3>
  <p>In the full game you can pull rank and gain 20 points of progress on paper, but you lose 15 points of trust. At the board meeting, that trust determines how much of the promised work holds up. You can replay the same pattern in a merger, a reorganization or a return to the office.</p>
  <p class="fine">The example above illustrates the trade-off. All characters and situations are fictional.</p>
  <a class="under" target="_blank" rel="noopener" href="https://github.com/janvi618/corporate-sabotage">Explore Corporate Sabotage on GitHub</a>`
 },
 frontier:{
  section:'Teaching AI · November 2026',title:'Cereal Kingdom & AI Bingo',
  body:`<p>At the end of a talk about how fast AI is changing, what do you want people to do? I wanted them to try building something they’d have ruled out a few months earlier.</p>
  <h3>One minute in Cereal Kingdom</h3>
  <p>For <em>Lessons from the AI Frontier</em>, I built a 3D game with AI. Players join from their phones, chase golden rings and face the Great Sog halfway through a 60-second round. A shared leaderboard puts the top ten names on the big screen.</p>
  <p>The game gave the room a concrete example of something you can make with AI. The follow-up was a way to practice.</p>
  <h3>Twenty-four ways to try it</h3>
  <p>My AI Bingo card has three difficulty levels. Each square includes a prompt, a way to judge the result and a harder version. I put the quick activities in a row through the free square so a beginner can win in four tries.</p>
  <div class="exercise"><span class="meta">Try a square &nbsp; / &nbsp; 5–10 minutes</span><blockquote>Explain the same idea to a ten-year-old and a CFO.</blockquote><p>Pick something you know well. Ask an AI to explain it to each audience. Which detail did it simplify correctly? Which important caveat disappeared?</p></div>
  <div class="links"><a class="under" target="_blank" rel="noopener" href="https://github.com/janvi618/cereal-kingdom">Cereal Kingdom on GitHub</a><a class="under" target="_blank" rel="noopener" href="https://github.com/janvi618/gpd-ai-bingo">AI Bingo on GitHub</a></div>`
 },
 aroma:{
  section:'Published patent application · 2024',title:'One cupcake, ten aromas',
  body:`<p>Imagine you’re trying to decide what kind of strawberry flavor belongs in a cupcake. You could bake a batch for each idea. Or you could take a vanilla cupcake and change the strawberry aroma a person experiences with it.</p>
  <h3>What stays the same?</h3>
  <p>The cupcake is one example in a General Mills patent application I co-invented with Scott Daniel Klimek and Christine Ng. It describes a system that delivers adjustable aromas while someone tastes a food.</p>
  <p>The proposal would let a researcher explore ten strawberry profiles while holding the base recipe constant. I like the question that comes next. If someone says they want a fresher strawberry flavor, can they show us which version they mean?</p>
  <p class="fine">This is a proposed use in the application, published November 21, 2024. The example describes a research design.</p>
  <a href="https://patents.google.com/patent/US20240382643A1/en" class="under" target="_blank" rel="noopener">Read US20240382643A1 on Google Patents</a>`
 },

 signals:{
  section:'Applied AI · Interactive demo',title:'What did the AI miss?',
  body:`<p>A summary can get every word right and still point a product team toward the wrong decision. Here’s a small example of the kind of problem I care about when building AI tools for researchers.</p>
  <div class="exercise"><span class="meta">Simulated AI summary</span>
  <blockquote>“All three tasters found the bar too sweet. Reduce the sugar.”</blockquote>
  <ol><li>“The coating is too sweet. I’d eat the middle by itself.”</li><li>“Too sweet for breakfast. I’d have it after dinner.”</li><li>“It gets too sweet halfway through. Half the size would be perfect.”</li></ol>
  <fieldset class="choices"><legend>What would you do next?</legend>
  <button data-answer="0" aria-pressed="false">Cut sugar in the whole bar</button>
  <button data-answer="1" aria-pressed="false">Test a thinner coating</button>
  <button data-answer="2" aria-pressed="false">Separate the three complaints</button>
  </fieldset><div id="reason" role="status"></div></div>
  <p>Here’s the feature I’d build into a research tool. When the AI recommends a change, you can click the recommendation to see the exact comments behind it, including any that challenge it.</p>
  <p class="fine">This exercise uses fictional comments and a simulated AI summary. It contains no company research or participant data.</p>`
 },
 sensors:{
  section:'Research · SSP 2024',title:'What the kitchen remembers',
  body:`<p>Try remembering exactly how much cereal you poured a week ago. Even an honest answer is probably a guess. That’s a tricky starting point for a team trying to understand how long a package lasts.</p>
  <h3>Putting two kinds of evidence side by side</h3>
  <p>I co-authored a study with colleagues at General Mills and Curion. We paired survey responses with measurements from sensors that tracked how much of a food product people used at home over time. We compared a new product with alternatives already on the shelf.</p>
  <h3>What changed?</h3>
  <p>In this case, the usage data supported the recommendation we’d made from the survey. At least three in four participants said the sensors were easy to use.</p>
  <p>The part I keep coming back to is where people put the product. The equipment may have changed how they stored it. If something moves from the back of a cupboard to the counter, might you reach for it more often?</p>
  <p class="fine">Rebecca Maine presented our work at the 2024 Society of Sensory Professionals conference. The cereal illustration is an example.</p>
  <a class="under" href="https://curioninsights.com/resources/article/use-of-sensors-to-track-usage-and-behaviors-of-a-better-for-you-product/" target="_blank" rel="noopener">Read the research summary at Curion</a>`
 },
 voice:{
  section:'Research · Pangborn 2023',title:'When both hands are busy',
  body:`<p>Picture a child trying to open a snack while a parent holds the bag steady. If we ask them to stop and type out what happened, we interrupt the moment we want to learn about.</p>
  <p>Alexandra Kuzmina, Courtney Schlossareck and I explored whether a voice survey in a web browser could help parents and kids give feedback while trying out packaging at home.</p>
  <h3>Whose voice is it?</h3>
  <p>In a household, even a simple question gets complicated. Did the child answer first? Did a parent finish the thought? How does a survey keep track of the person speaking?</p>
  <p>We looked at how participants identified themselves, how well the technology worked, how to design the questions and how engaged people felt. We adapted an existing engagement questionnaire to make the experience of taking part something we could measure.</p>
  <a class="under" href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4550095" target="_blank" rel="noopener">Read our Pangborn abstract</a>`
 },
 trail:{
  section:'Personal build · Interactive demo',title:'Patagonia, offline',
  body:`<p>On a trip through Patagonia, I wanted one place to find the next trailhead, the route and the plan for the rest of the day. Out there, opening a dozen tabs to piece it all together isn’t an option.</p>
  <p>I built an offline guide with maps, a timeline and a way to mark stops complete. One small feature made it much easier to improvise. I could set the clock to the time we actually finished a hike and let the rest of that day move with us.</p>
  <div class="exercise">
  <span class="meta">Sample day in El Chaltén</span>
  <label for="delay"><b>Extra time on the trail</b><output for="delay" id="delta">0 min</output></label>
  <input type="range" id="delay" min="0" max="120" step="15" value="0">
  <ul class="route" aria-live="polite"><li>Start the hike <time>7:00 am</time></li><li>Back in town <time data-min="930">3:30 pm</time></li><li>Stop for empanadas <time data-min="960">4:00 pm</time></li><li>Walk to the bakery <time data-min="990">4:30 pm</time></li></ul>
  <p class="fine" id="tomorrow">Tomorrow’s start stays at 8:00 am.</p></div>
  <p>The same idea worked in Buenos Aires. A long café stop can change a city walk just as easily as a steep climb changes a hike.</p>`
 },
 spoon:{
  section:'Field notes · Sensory science',title:'The last spoonful is a different test',
  body:`<p>Think about the first spoonful of cereal. The milk is still cold. The flakes have sharp edges. Each bite makes a small, satisfying noise.</p>
  <p>Now think about the spoonful you have after you’ve answered a text, looked for your keys and packed your bag. You could give those two spoonfuls to someone blindfolded and they might ask if you’d switched brands.</p>
  <p>This is why I like asking people to walk me through a meal. “How crunchy was it?” gets you a score. “What were you doing between the first bite and the last?” might tell you how long the crunch needs to last.</p>
  <p>There’s a product brief hiding in that little pause.</p>`
 },
 monday:{
  section:'Field notes · AI at work',title:'Who opens the tool on Monday?',
  body:`<p>Here’s a test I’d give an AI prototype. Show it to a team on Friday. On Monday, resist the urge to send everyone the link again.</p>
  <p>I want to know who remembers it when a real piece of work lands on their desk. More interesting still, where do they leave it?</p>
  <p>Imagine a researcher uses the tool to summarize 200 comments. Then she copies the summary into a spreadsheet and spends an hour finding a quote to back up each line. She’s just handed us a very specific design problem.</p>
  <p>My next prototype would let her click a sentence to see the comments behind it. Then I’d watch what she does the following Monday.</p>`
 },
 plan:{
  section:'Field notes · On the trail',title:'A perfectly planned day, an hour late',
  body:`<p>I can spend an entire evening planning a day on the trail. I’ll check elevation, look up where to get breakfast and save the coordinates of a parking lot I might never use.</p>
  <p>Then a cloud lifts off a mountain. Of course I’m going to stay.</p>
  <p>For a travel planner, that’s an interesting design problem. If I linger for an extra hour, which parts of my day are actually broken? A walk through town can slide. A bus departure can’t. Tomorrow morning has very little to do with any of it.</p>
  <p>I gave my itinerary a button that shifts the rest of one day. For the next version, I’d like it to ask just one question before it moves anything. What time do you absolutely have to be somewhere?</p>`
 }
}
const story=$('#story')
const projects=cards.map(item=>item.dataset.open)
const notes=all('.entries [data-open]').map(el=>el.dataset.open)
const expand=$('#expand')
function sizeGame(grow){
 dialog.classList.toggle('large-game',grow)
 expand.setAttribute('aria-pressed',grow)
 expand.textContent=grow?'Shrink':'Expand'
}
expand.onclick=()=>{
 sizeGame(!dialog.classList.contains('large-game'))
 $('#story iframe')?.contentWindow.focus()
}
expand.onpointerdown=e=>e.preventDefault()
let opener=null
function openStory(id,source){
 if(source&&!dialog.open)opener=source
 JLab.close();Bowl.close()
 const game=id==='momo',lab=collection.includes(id),card=id==='postcard'
 dialog.classList.toggle('lab-modal',lab)
 for(const key in Journey.pages)dialog.classList.toggle(key+'-modal',key===id)
 Journey.record('story',id)
 if(lab||id==="bowl"){musicPlaying=!tune.paused||musicPlaying;if(musicPlaying)tune.pause()}
 else if(musicPlaying){musicPlaying=false;soundtrack(true,false)}
 if(game&&source&&musicAllowed)soundtrack(true,false)
 sizeGame(game)
 $('#dialog-sound').hidden=game||lab||id==='bowl'||!hasMusic
 clearTimeout(copyTimer)
 expand.hidden=!game
 $('#copy').hidden=game||id==='report'
 $('#copy').textContent='Copy link'
 dialog.classList.toggle('arcade',game)
 if(Journey.pages[id]){
  $('#section-name').textContent=Journey.pages[id][1]
  dialog.setAttribute('aria-labelledby','story-title')
  story.replaceChildren()
  Journey.render(id,story)
 }else if(lab){
  $('#section-name').textContent='Janavi’s Lab'
  dialog.setAttribute('aria-labelledby','story-title')
  JLab.open(id,story)
 }else if(card){
  $('#section-name').textContent='From my world'
  dialog.setAttribute('aria-labelledby','story-title')
  createPostcard()
 }else if(game){
  $('#section-name').textContent='Momo’s Quest · The Lost Atlas'
  dialog.setAttribute('aria-labelledby','section-name')
  const iframe=document.createElement('iframe')
  iframe.title='Momo’s Quest · The Lost Atlas'
  const trail=source?.id==='run-here'||(location.search.includes('scene=')&&!source)
  const opts=new URLSearchParams()
  if(trail)opts.set('place',scenes[locationIndex].id)
  const selectedGift=window.Village?.gift()||readLocal('janavi.island.v1',{})?.gift
  if(selectedGift)opts.set('gift',selectedGift)
  iframe.src='adventure.html'+(opts.size?'?'+opts:'')
  iframe.allow='autoplay'
  iframe.onload=()=>{if(dialog.open){iframe.contentWindow.focus();audioNotice()}}
  story.replaceChildren(iframe)
 }else{
  const entry=stories[id],isProject=projects.includes(id),early=earlierBuilds.includes(id)
  const series=early?earlierBuilds:isProject?projects:notes
  const next=series[(series.indexOf(id)+1)%series.length]
  $('#section-name').textContent=entry.section
  dialog.setAttribute('aria-labelledby','story-title')
  story.innerHTML='<div class="reading"><h2 id="story-title">'+entry.title+'</h2>'+entry.body+
  '<button class="next-read"><span class="meta">'+(early?(next==='scout'?'Start again':'Next build'):isProject?'Next project':'Next note')+'</span><b>'+stories[next].title+'</b></button></div>'
  $('.next-read').onclick=()=>visitStory(next)
  if(early)Bakery.mount(id,story)
  Journey.linkStory(id,story)
  const demoKey={evaluation:'ratings',sabotage:'dilemma',signals:'signals-demo',trail:'trail-demo'}[id]
  if(demoKey&&window.Village?.supports3D()){
   const b=document.createElement('button')
   b.className='pill solid story-action'
   b.textContent={evaluation:'Compare the ratings in 3D',sabotage:'Try the 3D dilemma',signals:'Investigate the summary in 3D',trail:'Replan the hike in 3D'}[id]
   b.onclick=()=>window.Village.play(demoKey)
   story.querySelector('.exercise').replaceWith(b)
  }else if(id==='evaluation'){
   all('[data-rate]').forEach(button=>button.onclick=()=>{
    const metric=Number(button.dataset.rate)
    all('[data-rate]').forEach(el=>el.setAttribute('aria-pressed',el===button))
    $('.ratings h3').textContent=metric?'Is the idea both different and feasible?':'Would you put this idea in front of a decision-maker?'
    $('#ai-score').textContent=(metric?'4.17':'4.67')+' / 5'
    $('#ai-meter').style.width=metric?'83.4%':'93.4%'
    $('#ai-finding').textContent='The AI rated '+(metric?'three':'five')+' of six ideas higher than both people did.'
   })
  }
  else if(id==='sabotage'){
   const outcomes=[
    'The Monday date looks good on your slide. But you’ve just asked the lead to defend a deadline before either of you knows why people stopped using the tool.',
    'A manager shows you a draft she made in ten minutes. Her colleague spent an hour checking it. You now have a specific problem to fix before the next rollout.',
    'You get a month of logins, but the team spends the afternoon preparing your report. What evidence could tell you whether the tool saved anyone time?'
   ]
   all('[data-action]').forEach(button=>button.onclick=()=>{
    all('[data-action]').forEach(el=>el.setAttribute('aria-pressed',el===button))
    $('#decision').textContent=outcomes[button.dataset.action]
    $('#decision').scrollIntoView({block:'nearest'})
   })
  }
  else if(id==='signals'){
   const replies=[
    'That’s the move the summary suggests. But the first person likes the middle as it is, the second would eat it for dessert, and the third wants a smaller portion. What might you lose by changing the whole recipe?',
    'A promising test for the first taster. A thinner coating might help, but the other two comments raise questions about when people eat the bar and how big it is. What would you test for them?',
    'That’s where I’d start. The same word points to three different tests. Try a thinner coating, compare breakfast with dessert, and offer a smaller bar. Each test now has an observation behind it.'
   ]
   all('[data-answer]').forEach(button=>button.onclick=()=>{
    all('[data-answer]').forEach(option=>option.setAttribute('aria-pressed',option===button))
    $('#reason').textContent=replies[button.dataset.answer]
    $('#reason').scrollIntoView({block:'nearest'})
   })
  }
  else if(id==='trail'){
   const slider=$('#delay')
   slider.oninput=()=>{
    const difference=Number(slider.value)
    $('#delta').value=difference+' min'
    slider.setAttribute('aria-valuetext',difference+' extra minutes')
    all('time[data-min]').forEach(el=>{
     const minutes=Number(el.dataset.min)+difference
     el.textContent=Math.floor(minutes/60)-12+':'+String(minutes%60).padStart(2,'0')+' pm'
    })
   }
  }
 }
 if(!dialog.open)dialog.showModal()
 window.Village?.modal()
 story.scrollTop=0
 $('#close').focus({preventScroll:true})
 checkMotion()
}
let musicPlaying=false,returnHome=false
const slugs={...Object.fromEntries(Object.entries(Journey.pages).map(([k,v])=>[k,v[2]])),scout:"scout",sentinel:"sentinel",snatch:"snatch",postcard:'postcard',crunch:'crunch',aromas:'aroma-lab',spoonful:'breakfast',judge:'ai-judge',office:'play-sabotage',aroma:'one-cupcake',frontier:'teaching-ai',sabotage:'corporate-sabotage',evaluation:'ai-evaluation',signals:'ai-summary',sensors:'kitchen-sensors',voice:'voice-research',trail:'patagonia-offline',spoon:'last-spoonful',monday:'monday',plan:'one-hour-late',momo:'trail-quest'}
const routeId=()=>location.hash==='#snack-run'?'momo':Object.keys(slugs).find(k=>slugs[k]===location.hash.slice(1))
let copyTimer=0, leavingViaNavigation=false
const baseTitle=document.title
function visitStory(id,from){
 if(window.Village?.play(id))return
 const hash='#'+slugs[id]
 if(from)history.pushState({fromSite:true},'',hash)
 else history.replaceState(history.state,'',hash)
 renderEntry(id,from)
}
function renderEntry(id,from){
 const title=Journey.pages[id]?.[0]||labItems[id]||(id==='postcard'?'Your postcard':id==='momo'?'Momo’s Quest · The Lost Atlas':stories[id].title)
 document.title=title+' — Janavi'
 openStory(id,from)
}
function routeChange(){
 const id=routeId()
 if(id&&window.Village?.play(id))return
 if(id)renderEntry(id)
 else if(dialog.open){
  leavingViaNavigation=true
  dialog.close()
 }
}
addEventListener('popstate',routeChange)
all('[data-open]').forEach(button=>{
 button.setAttribute('aria-haspopup','dialog')
 button.onclick=()=>visitStory(button.dataset.open,button)
})
$('#copy').onclick=async()=>{
 const copy=$('#copy')
 try{
  await navigator.clipboard.writeText(location.href)
  copy.textContent='Copied!'
 }catch{
  const link=document.createElement('input')
  link.value=location.href
  link.readOnly=true
  link.id='manual'
  link.setAttribute('aria-label','Page link to copy')
  story.prepend(link)
  story.scrollTop=0
  link.focus()
  link.select()
  link.onblur=()=>link.remove()
 }
 clearTimeout(copyTimer)
 copyTimer=setTimeout(()=>copy.textContent='Copy link',2000)
}
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
dialog.addEventListener('close',()=>{
 JLab.close();Bowl.close()
 if(musicPlaying){musicPlaying=false;soundtrack(true,false)}
 reloadStats();Journey.refresh()
 sizeGame(false)
 document.title=baseTitle
 const id=routeId()
 if(returnHome){
  returnHome=false;opener=null;history.replaceState(null,'','#home')
  window.Village?.sync()
 }else if(!leavingViaNavigation&&id){
  if(history.state?.fromSite)history.back()
  else{
   const landing=Journey.pages[id]?.[3]||(id==='momo'&&location.search.includes('scene=')?'chapter':
    id==='momo'||id==='postcard'?'home':labItems[id]?'lab':earlierBuilds.includes(id)?'railway':projects.includes(id)?'work':'notes')
   history.replaceState(null,'','#'+landing)
   window.Village?.sync()
  }
 }
 leavingViaNavigation=false
 story.replaceChildren()
 if(opener)opener.focus({preventScroll:true})
 opener=null;checkMotion();coverMotion();window.Village?.returnFromStory()
})


window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==$('#story iframe')?.contentWindow)return
 if(e.data?.type==='atlas-ready')audioNotice()
 if(e.data?.type==='atlas-music')soundtrack(e.data.on===true)
 if(e.data?.type==='atlas-close')dialog.close()
 if(e.data?.type==='atlas-report')visitStory('report')
 if(e.data?.type==='atlas-progress'){
  if(scenes.some(el=>el.id===e.data.place))Journey.record('place',e.data.place)
  reloadStats();Journey.refresh()
 }
 if(e.data?.type==='momo-home'){returnHome=true;dialog.close()}
 if(e.data?.type==='momo-scarf'){reloadStats(e.data.id);coverMotion()}
})

function pup(ctx,now,move=false){
 const classic=SCARVES[0],scarves=SCARVES.map(scarf=>({scarf})),reduce=reduced.matches,base=22,y=32,j=0,portrait=true,mode=move?'play':'wait',player={vx:30,dir:1},t=now,hurtAt=-8,palette=SCARVES[currentScarf]
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 const stamp=(x,y,rows,ink)=>rows.forEach((row,j)=>[...row].forEach((key,i)=>{if(ink[key])rect(x+i,y+j,1,1,ink[key])}))
 const running=mode==='play'&&Math.abs(player.vx)>12,phase=running?Math.sin(t*24):0,lifting=j>1;
 const bob=lifting||reduce?0:Math.round(Math.sin(now*4)*.65+(mode==='play'?Math.abs(phase)*1.6:0));
 const x=base-17;

 if(!reduce&&!portrait&&t-hurtAt<.92&&Math.floor((t-hurtAt)*12)%2)return;
 ctx.save();ctx.translate(Math.round(x),Math.round(y-bob));if(!portrait&&player.dir<0){ctx.translate(33,0);ctx.scale(-1,1)}
 const stroke='#342948',grey='#b6a7c6',white='#fff9e9';
 const paw=(px,py,dx,col)=>{
   rect(px-1,py,5,5,stroke);rect(px,py,3,4,col);
   rect(px+Math.round(dx/2)-1,py+3,5,4,stroke);rect(px+Math.round(dx/2),py+3,3,3,col);
   rect(px+dx-1,py+5,6,3,stroke);rect(px+dx,py+5,4,2,col);
 };
 const p=mode==='play'?Math.round(phase*3):0;
 paw(12,-8,-p+1,grey);paw(22,-8,p-1,grey);
 const wag=reduce?0:Math.round(Math.sin(now*8)*1.4);
 stamp(-1,-21+wag,['...kkkkkk....','..kwwwwwwk...','.kwwwwwwwwk..','kwwwwgggwwk..','kwwwgkkkgwk..','kwwwgk..kkk..','kwwwgk.......','.kwwwkk...k..','.kgwwwkkkkw..','..kggwwwwww..','...kkgggwwg..','.....kkkkkk..'],{k:stroke,w:white,g:grey});
 paw(9,-8,lifting?-3:p,white);paw(20,-8,lifting?3:-p,white);
 stamp(7,-15,['...kkkkkkkkkkkkkk..','..kwwwwwwwwwwwwwwk.','.kwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk','kgwwwwwwwwwwwwwwwgk','.kggwwggggggggwwgk.','..kwgggkkkkkkgggk..','...kwk........kwk..'],{k:stroke,w:white,g:grey});
 stamp(18,-27,['..k.......k.....','.kwk.....kwk....','.kwwk...kwwk....','.kwpwkkkwwpk....','kwwpwwwwwwpk....','kwwwwwwwwwwwk...','kwwwwwwwwwgwk...','kwwwwwwwwkkwk...','kwwwwwwwwkkwkkk.','kwwwwpwwwwwwwkkk','.kwwwwwwwwwwwkkk','kggwwwwwwwkkkk..','.kggwwwwwwwwkpk.','..kggggggggkkpk.','...kkkkkkkk..k..'],{k:stroke,w:white,g:grey,p:'#fa96a3'});
 rect(18,-14,10,4,stroke);rect(18,-14,10,3,palette[0]);rect(18,-15,4,4,palette[1])
 rect(14,-16,5,3,palette[2]);rect(10,-17+wag,5,3,palette[0])
 if(palette!==classic){rect(12,-17+wag,1,3,palette[1]);rect(24,-14,1,3,palette[1])}
 if(palette===scarves[6].scarf){
  for(let j=0;j<9;j++){
   const py=-17+Math.round(Math.sin((reduce?0:now*7)+j*.5)*2)
   rect(9-j,py,1,3,palette[j%3])
  }
 }
 ctx.restore();
}

const SCARVES=palette
// The stage shares the original artwork's coordinates. Particle positions are
// independent of portrait cropping, resolution and frame rate.
coverMotion=(()=>{
 const screen=$('#weather'),c=screen.getContext('2d'), dogButton=$('#pixel-pup'),d=dogButton.getContext('2d')
 screen.width=836;screen.height=471
 const {sin,cos,round,abs,PI,min,max}=Math
 let frame,last=-99,inView=true,playing=false,gameView=false
 const seed=i=>{let n=sin(i*123.443+1.2)*8732.45;return n-Math.floor(n)}
 const spots=Array.from({length:115},(_,i)=>[seed(i),seed(i+201),seed(i+510),seed(i+380)])
 const px=(x,y,w,h,col,a=1)=>{
   c.globalAlpha=Math.min(1,Math.max(0,a));c.fillStyle=col;c.fillRect(round(x),round(y),w,h)
 }
 const star=(x,y,a,z=2,col='#fff9b8')=>{
   px(x-z,y,2*z+1,1,col,a)
   px(x,y-z,1,z*2+1,col,a)
   px(x-1,y-1,3,3,col,a*.57)
 }
 function falls(t){
   for(let i=0;i<130;i++){
     const a=seed(2*i),b=seed(2*i+1)
     const p=(a+t*(.48+.32*b))%1
     px(606+b*39-9*p,366+p*104,1,round(1+6*a),'#ddffff',sin(PI*p)*.54)
     if(i<36)px(603+16*b,94+36*p,1,2,'#fff4eb',sin(PI*p)*.46)
   }
 }
 function effect(ms){
   const t=ms/1000
   c.clearRect(0,0,836,471)
   if(selectedCover==='world'){
     if(currentScarf){
       const [main,light,dark]=palette[currentScarf]
       c.save()
       c.globalAlpha=1
       c.beginPath();c.moveTo(643,237);c.lineTo(650,233);c.lineTo(665,229);c.lineTo(671,232);c.lineTo(668,236);c.lineTo(657,236);c.lineTo(645,242);c.fillStyle=main;c.fill()
       for(let i=0;i<24;i++){
         px(667+i,231+sin(i*.19+t*1.6)*3,1,3,main)
         px(667+i,234+sin(i*.19+t*1.6)*3,1,1,dark)
         px(667+i,235+sin(i*.18-t*1.4)*2+i*.11,1,3,main)
         if(i%9===1)px(667+i,231+sin(i*.19+t*1.6)*3,1,3,light)
       }
       c.restore()
     }
     if(reduced.matches)return
     falls(t)
     Journey.sky(t,px,star)
     for(const [a,b,d,s] of spots){
       const q=sin(4*a+(1+d)*t)
       if(b>.3&&a>.53)px(440+a*400+11*sin(t+s*15),130+((480*b-t*8+351*(1+Math.floor(t*8/351)))%351),2,2,'#fff7b2',.3+q*.46)
       if(b<.47)px(56+300*a,424+20*b,round(8*d+1),1,'#fff4ba',q*.68)
       if(d<.25)star(445+b*367,65+s*242+12*sin(t*.37+b*5),q**12*.94,round(1+b*2))
     }
     // Swifts circle between the mountains and the observatory.
     for(let i=0;i<3;i++){
       const z=(.32+t/20+i*.095)%1
       const x=830-341*z,y=116+i*6-19*sin(z*PI*2)
       for(let j=-6;j<=6;j++){
         const u=abs(j)/6
         px(x+j,y+u*(-2+sin(i*3+t*2.7)*3)-2*sin(u*PI),1,1,'#513355',sin(PI*z)*.9)
       }
     }
     for(let j=0;j<4;j++){
       const p=(performance.now()-petTime-150*j)/1200
       if(p<0||p>1)continue
       const x=662+12*sin(4*p+j*2),y=209-p*45
       ;['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'].forEach((s,k)=>[...s].forEach((l,u)=>{if(l==='x')px(x+u,y+k,1,1,'#ff4268',1-p*p)}))
     }
   }else if(!reduced.matches&&selectedCover==='midnight'){
     for(const [a,b,d,s] of spots){
       const p=sin(t*.7+d*15)
       if(a>.4&&b<.32)star(836*a,400*b,p**12*.84,s>.84?2:1)
       if(b>.77)px(a*395,345+b*72,2,1,'#fddb7e',p*.76)
     }
     const p=(t/6)%1
     for(let j=0;j<44;j++)px(444+p*235-j,120-p*94+j*.4,2,1,'#ddeaff',(1-j/44)*sin(p*PI))
     star(690,141,.8+.2*sin(t*4),3,'#ffb031')
   }else if(!reduced.matches){
     for(const [a,b,d,s] of spots){
        const q=sin(a*23+t*(.7+s))
        if(a>.54&&d>.5)star(410+b*320,100+260*d+cos(t+a)*16,q**24*.96,round(1+s*3),'#fffee8')
        if(b<.49)px(372+a*320+sin(s+4*t)*2,220-((t*20+d*110)%97),round(1+2*s),2,'#fffff6',q*.7)
     }
   }
 }
 function update(ms){
   if(ms-last>15){
     if(inView)effect(ms)
     if(gameView||last<0){d.clearRect(0,0,47,36);pup(d,ms/1000,playing)}
     last=ms
   }
   frame=requestAnimationFrame(update)
 }
 function sync(){
   cancelAnimationFrame(frame);last=-99
   d.clearRect(0,0,47,36);pup(d,0)
   if(reduced.matches){effect(0);return}
   if(!document.hidden&&!dialog.open&&(inView||gameView))frame=requestAnimationFrame(update)
 }
 dogButton.onpointerenter=()=>playing=true;dogButton.onpointerleave=()=>playing=false
 const observer=new IntersectionObserver(entries=>{
    for(const el of entries){
      if(el.target===dogButton)gameView=el.isIntersecting
      else inView=el.isIntersecting
    }
    sync()
 })
 observer.observe(dogButton);observer.observe(screen)
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
 reduced.addEventListener('change',sync)
 return sync
})()
coverMotion()
function createPostcard(){
 story.innerHTML='<div class="reading"><h2 id="story-title">A little souvenir</h2><p>Choose a scene and take Momo home. Your postcard includes your progress on this browser.</p><canvas id="cardCanvas" width="1500" height="1100" aria-label="Illustrated souvenir with your progress"></canvas><div class="card-actions"><select aria-label="Postcard landscape" id="destination"></select><a id="download" class="pill solid" download="Momos-postcard.png" hidden>Save PNG</a></div><div id="postcard-note" role="status"></div></div>'
 const canvas=$('#cardCanvas'),select=$('#destination'),save=$('#download'),note=$('#postcard-note'),ctx=canvas.getContext('2d')
 scenes.forEach((p,i)=>select.add(new Option(p.dataset.name,i)))
 select.value=String(locationIndex)
 let latest=0
 async function fill(){
  const req=++latest,scene=scenes[+select.value]
  save.hidden=true
  const img=new Image()
  img.src=scene.querySelector('img').src
  note.textContent='Drawing your postcard…'
  try{
   await Promise.all([img.decode(),document.fonts.ready])
   if(req!==latest||!canvas.isConnected)return
   ctx.fillStyle='#fff5de';ctx.fillRect(0,0,1500,1100);ctx.drawImage(img,30,30,1440,810)
   ctx.fillStyle='#271939';ctx.font='68px Fraunces';ctx.fillText(scene.dataset.name,60,925)
   const [clears,stars,pins]=trailStats()
   const count=(number,unit)=>number+' '+unit+(number===1?'':'s')
   ctx.font='32px Mono';ctx.fillText([count(window.Village?.seals().length||0,'seal'),count(atlasProgress().pages,'page'),count(completed.size,'experiment'),count(clears,'trail')].join('  ·  '),65,992,1350)
   ctx.font='italic 42px Fraunces';ctx.fillText('The curious world of Janavi',64,1055)
   ctx.save();ctx.translate(1170,853);ctx.scale(5.8,5.8);pup(ctx,0);ctx.restore()
   save.href=canvas.toDataURL('image/png');save.hidden=false;note.textContent=''
  }catch{note.textContent='Couldn’t draw this view. Choose another landscape to try again.'}
 }
 select.onchange=fill;fill()
}

Journey.init()

// An optional travelling companion, with no frame loop when off screen.
;(()=>{
 const walk=$('#walk'),button=$('#walker'),ctx=$('#walker canvas').getContext('2d')
 let resting=false,on=false,frame,last=0,dist=0
 function draw(ms){
   ctx.clearRect(0,0,47,36)
   if(resting){
     const ink='#342948',fur='#fffbed'
     ctx.fillStyle=ink;ctx.fillRect(6,20,33,11);ctx.fillRect(10,17,22,13);ctx.fillRect(25,14,5,6);ctx.fillRect(34,14,5,6)
     ctx.fillStyle=fur;ctx.fillRect(7,21,31,9);ctx.fillRect(11,18,21,10);ctx.fillRect(26,15,3,7);ctx.fillRect(35,15,3,9)
     ctx.fillStyle=palette[currentScarf][0];ctx.fillRect(22,20,3,9)
     ctx.fillStyle=ink;ctx.fillRect(28,25,3,1);ctx.fillRect(34,25,3,1);ctx.fillRect(37,28,3,2)
   }else pup(ctx,ms/1000,true)
   const left=dist>1?2-dist:dist
   button.style.transform='translateX('+Math.round(left*Math.max(0,walk.clientWidth-button.offsetWidth))+'px)'
   ctx.canvas.style.transform=dist>1?'scaleX(-1)':''
 }
 function move(ms){
   if(ms-last>=56){
     dist=(dist+Math.min(80,ms-last)/16000)%2
     draw(ms);last=ms
   }
   frame=requestAnimationFrame(move)
 }
 function sync(){
   cancelAnimationFrame(frame);last=performance.now()
   draw(last)
   if(on&&!resting&&!reduced.matches&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(move)
 }
 button.onclick=()=>{
   resting=!resting;button.classList.toggle('asleep',resting)
   button.setAttribute('aria-label',resting?'Wake Momo':'Give Momo a break');sync()
 }
 new IntersectionObserver(e=>{on=e[0].isIntersecting;sync()}).observe(walk)
 new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
})()
