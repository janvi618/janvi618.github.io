/* Momo's Quest • The Lost Atlas */
(()=>{
'use strict'
const $=s=>document.querySelector(s), root=$('#view'),panel=$('#panel'),content=$('#inside')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const store='janavi.atlas.v1', host=window.parent!==window
const icon=id=>`<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`
const face=i=>`<span class="face" style="background-position:${i%3*50}% ${i>2?100:0}%"></span>`
const regions=[
 {name:'Minneapolis',id:'minneapolis',guide:'June',job:'Park ranger',trial:'River Frequency',gift:'Brass compass',season:'Stone Arch Bridge',role:'The first signal',
 spots:[[13,63,'Field tent'],[86,65,'Park bench']],keeper:[36,67],
 intro:'Your human dropped a notebook by the river. I caught a page, but somebody put a voice lock on the radio. Was it you, little wolf?',
 challenge:'A voice on the radio knows where the next page landed.',
 clues:[
 ["A muddy collar","The tag reads “Momo”. A white husky mix who loves other dogs and will take the long way around a puddle. The river path has a bridge for a reason."],
 ["Friday’s memo","Janavi leads AI innovation in product design at General Mills. She watches what happens on Monday. Who opens the new tool without being asked?"]
 ],
 quiz:[
 ['Which route would Momo prefer?', ['A swim across the river','The long dry bridge','A shortcut through puddles'],1],
 ['What does Janavi look for after a great AI demo?',['Who uses it again on Monday','How many slides it took','How many people applauded'],0]
 ],
 finish:'The static clears. A man with a Scottish accent is counting flashes from a tower. Your compass needle swings east.'},
 {name:'Scotland',id:'scotland',guide:'Ewan',job:'Keeper of the lights',trial:'Echoes of the Keep',gift:'Glass prism',season:'The northern loch',role:'Light across the water',
 spots:[[10,58,'Telescope'],[89,59,'Writing desk']],keeper:[66,64],
 intro:'A page is caught in the beacon. The lenses seized in the frost. Remind me why your friend came here and I’ll show you the sequence.',
 challenge:'The keep answers in light. Repeat its signal to free the page.',
 clues:[
 ['A fogged lens','You can see a castle in the glass. Someone drew a lake monster in the margin. In Janavi’s original game, Momo rides that patient creature across the loch.'],
 ['Postcard from a student','A folded postcard sits inside a textbook. Janavi spent part of her studies in Scotland. In the margin, someone has drawn six flashes from a castle window.']
 ],
 quiz:[
 ['In Momo’s original game, what carries him across the loch?', ['A sailboat','A floating book','A lake monster'],2],
 ['What first brought Janavi to Scotland?', ['A hiking race','Her studies','A market research job'],1]
 ],finish:'The last shutter opens. Light passes through a tiny prism and reveals a street market, bright with oranges.'},
 {name:'Mexico City',id:'mexico-city',guide:'Inés',job:'Market baker',trial:'A Market in Balance',gift:'Woven satchel',season:'Bellas Artes rooftop',role:'The morning market',
 spots:[[13,68,'Fruit cart'],[91,65,'Blue door']],keeper:[41,70],
 intro:'The wind dropped a page into my basket. Help me pack this order before the morning rush and I’ll trade it back. I need to check whose notes these are first.',
 challenge:'Balance the delivery using the market’s packing rules.',
 clues:[
 ['Woven market bag','A note from Janavi’s consumer research in Mexico City asks what a quick breakfast means to someone with one free hand on a crowded commute.'],
 ['The baker’s calendar','Twelve little suns, one for each month. Janavi lived in Mexico City for a year, working in research with Equity Packaging LATAM.']
 ],
 quiz:[
 ['What everyday meal was Janavi thinking about in these notes?', ['A quick breakfast','A midnight snack','A holiday dinner'],0],
 ['How long did Janavi live in Mexico City?', ['A month','Three years','One year'],2]
 ],finish:'The basket settles. A pressed purple blossom slips from the page. Even after all those miles, Momo remembers the scent.'},
 {name:'Bengaluru',id:'bengaluru',guide:'Ravi',job:'Garden keeper',trial:'The Thirsty Garden',gift:'Jacaranda seed',season:'Cubbon Park',role:'Roots in the rain',
 spots:[[11,63,'Tea stall'],[89,66,'Garden gate']],keeper:[62,67],
 intro:'A page blew into the greenhouse. I could use your nose, Momo. The rain tank is full, but the last tree is still thirsty. Help me open the valve.',
 challenge:'Turn the pipes to bring the rainwater to a jacaranda sapling.',
 clues:[
 ['Old notebook','Tiny double helices cover the page. Janavi studied genetics before she moved into food science. There is a tea ring over the word “genes”.'],
 ['A note under a stone','“This is where I grew up.” A purple blossom marks Bengaluru on the map. A second note puts her current home in Minneapolis.']
 ],
 quiz:[
 ['What did Janavi study before food science?', ['Architecture','Astronomy','Genetics'],2],
 ['Which city did Janavi grow up in?', ['Bengaluru','Minneapolis','Mexico City'],0]
 ],finish:'A little stream reaches the roots. Under the wet soil is a route to the last page, high above a glacial lake.'},
 {name:'Patagonia',id:'patagonia',guide:'Luz',job:'Mountain guide',trial:'A Window in the Storm',gift:'Summit lantern',season:'Laguna de los Tres',role:'The way home',
 spots:[[16,59,'Base camp'],[89,60,'Summit cairn']],keeper:[35,67],
 intro:'The final page is across the pass. We can beat the storm, but the plan has changed. Show me you know how Janavi travels and I’ll unfold the forecast.',
 challenge:'Choose a safe sequence of trails before the storm covers the pass.',
 clues:[
 ['The rain log','The hike to Laguna de los Tres moved one day earlier. Rain came the very next morning. Sometimes the right thing to do with a careful plan is to change it.'],
 ['A smudged itinerary','Janavi built a trip planner that works offline. If a long hike ends late, the rest of that day can shift. Tomorrow’s first stop stays exactly where it was.']
 ],
 quiz:[
 ['What did Janavi change before the rain arrived?', ['She waited a week','She hiked a day earlier','She cancelled the climb'],1],
 ['When a hike runs late, what can her planner move?', ['Every day of the trip','Only tomorrow’s start','The rest of that day'],2]
 ],finish:'On the far shore, Janavi is waiting. Your bag is full of paper, petals and a little mud. One shake and the five pages fall into place.'}
]
const defaults=()=>({role:'',current:0,found:[0,0,0,0,0],answers:[0,0,0,0,0],won:0,bonus:0})
let state=defaults(),persist=true
try{
 const a=JSON.parse(localStorage.getItem(store))
 if(a&&['tracker','scholar'].includes(a.role)&&[a.found,a.answers].every(list=>Array.isArray(list)&&list.length===5&&list.every(i=>Number.isInteger(i)&&i>=0&&i<=3))&&Number.isInteger(a.won)&&a.won>=0&&a.won<=5){
  state={role:a.role,current:Number.isInteger(a.current)?Math.max(0,Math.min(a.won,a.current,4)):0,found:a.found,answers:a.answers,won:a.won,bonus:Number.isInteger(a.bonus)?a.bonus&31:0}
  for(let k=0;k<state.won;k++)if(state.answers[k]!==3){state.won=k;state.current=Math.min(k,state.current);break}
 }
}catch{persist=false}
const send=(type,info={})=>{if(host)parent.postMessage({type,...info},location.origin)}
const chosen=new URLSearchParams(location.search).get('place')
const pickedGift=new URLSearchParams(location.search).get('gift')
const assigned=['tracker','scholar'].includes(pickedGift)?pickedGift:''
let i=state.current,region=regions[i],scene=null,cleanTrial,closeWorld,mode='',focusBack,toastTimer,playing=false,musicAllowed=true,travelTo
const bits=n=>n.toString(2).replace(/0/g,'').length
const facts=()=>state.found.reduce((n,v)=>n+bits(v),0)
const xp=()=>facts()*5+state.answers.reduce((n,v)=>n+bits(v),0)*10+state.won*40+bits(state.bonus)*20
const rank=()=>['Scout','Pathfinder','Wayfinder','Ranger','Navigator','Atlas keeper'][state.won]
const button=(action,copy,style='')=>`<button data-do="${action}" class="${style}">${copy}</button>`
const audioControl=()=>button('music','<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="music-text">Music</span>','music plain')
const landscape=n=>`assets/realm-${n}.webp`
function syncMusic(){
 for(const el of document.querySelectorAll('.music')){
  el.setAttribute('aria-pressed',String(playing))
  el.setAttribute('aria-label',playing?'Pause music':'Play music')
  el.querySelector('.music-text').textContent=playing?'Music on':'Music off'
 }
}
function music(on){
 if(host)send('atlas-music',{on})
 else{
   const a=$('#solo')
   if(on){a.volume=.56;a.play().then(()=>{playing=true;syncMusic()}).catch(()=>{})}
   else{a.pause();playing=false;syncMusic()}
 }
}
function save(){
 try{localStorage.setItem(store,JSON.stringify(state))}catch{persist=false}
 send('atlas-progress',{won:state.won,facts:facts(),xp:xp(),place:region.id})
}
function toast(text){
 clearTimeout(toastTimer);$('#alert').textContent=text;$('#alert').classList.add('on')
 toastTimer=setTimeout(()=>$('#alert').classList.remove('on'),2700)
}
function dismiss(restore=true){
 if(cleanTrial)cleanTrial()
 cleanTrial=null
 if(panel.open)panel.close()
 content.replaceChildren()
 if(restore&&focusBack?.isConnected)focusBack.focus({preventScroll:true})
 mode=scene?'field':'title'
}
function sheet(title,body,kicker='',style=''){
 if(cleanTrial)cleanTrial()
 cleanTrial=null
 if(!panel.open)focusBack=document.activeElement
 panel.className=style
 content.innerHTML=button('close',icon('close'),'x plain')+`<div class="eyebrow">${kicker}</div><h2 tabindex="-1" id="subject">${title}</h2>${body}`
 content.querySelector('.x').setAttribute('aria-label','Back to adventure')
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;$('#subject').focus({preventScroll:true});mode='panel'
}
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}}
function title(){
 dismiss(false);closeWorld?.();closeWorld=null;scene=null;mode='title'
 root.innerHTML=`<section class="title">
 <div class="title-art"></div><div class="title-top">${audioControl()}</div>
 <div class="titles">
 <div class="eyebrow">${icon('paw')} Momo’s Quest</div>
 <h1>The Lost <em>Atlas</em></h1>
 <p>A gust scattered Janavi’s atlas across five skies. Solve a keeper’s riddles and recover the first page to earn the harbor seal. Bring all five home for the ending.</p>
 <div class="title-actions">${button('start',state.role?(state.won===5?'Revisit the atlas':'Continue in '+regions[state.current].name):'Begin adventure','gold')}${state.role?button('map',icon('map')+' Chapters','pale'):''}</div>
 <div class="title-foot">${state.role?state.won+' / 5 pages &nbsp; · &nbsp; '+xp()+' XP':'Five chapters &nbsp; · &nbsp; '+(assigned?assigned+' gift':'Solo adventure')}${persist?'':' · Session only'}</div>
 </div></section>`
 syncMusic()
}
function chooseRole(){
 sheet('Choose your gift',`<p>Play as Momo. Your gift changes how you uncover Janavi’s story. You can change it in your journal.</p>
 <div class="stack">${button('tracker',icon('paw')+'<span><b>Tracker</b>Follow a scent straight to a hidden clue. Move quicker on the trail.</span>','option')}
 ${button('scholar',icon('book')+'<span><b>Scholar</b>Rule out one false answer at each lock. Look up clues in your journal.</span>','option')}</div>`,'The first page · Your role')
}
function enter(n,announce=true){
 if(!Number.isInteger(n)||n<0||n>4||n>state.won)return
 dismiss(false);closeWorld?.();i=n;state.current=n;region=regions[i];save()
 const r=region
 const old=state.won>i
 root.innerHTML=`<section class="field" aria-label="${r.name} adventure">
 <div id="world">
 <img class="plate" src="${landscape(i)}" alt="" fetchpriority="high" draggable="false">
 <canvas id="air" aria-hidden="true"></canvas>
 <div id="guide" style="left:${r.keeper[0]}%;top:${r.keeper[1]}%;--offset:${i*25}%"><div></div></div>
 <div id="dog" aria-hidden="true"><div id="fur"></div></div>
 <div id="target"></div>
 ${r.spots.map(([x,y,label],k)=>`<button class="spot" style="left:${x}%;top:${y-7}%" data-do="spot${k}" aria-label="Search ${label}"><span>${icon('star')}</span><small>${label}</small></button>`).join('')}
 <button class="spot keeper" style="left:${r.keeper[0]}%;top:${r.keeper[1]-30}%" data-do="talk" aria-label="Talk to ${r.guide}"><span>${icon('talk')}</span><small>${r.guide}</small></button>
 </div>
 <header><button class="identity" data-do="journal" aria-label="Momo’s journal">${face(5)}<span><b>Momo</b><small id="points"></small></span></button>
 <div class="place"><div class="eyebrow">Chapter ${['I','II','III','IV','V'][i]}</div><h2>${r.name}</h2></div>
 <div class="tools">${audioControl()}${button('map',icon('map')+'<span>Map</span>','plain')}${button('journal',icon('book')+'<span>Journal</span>','plain')}</div></header>
 <div class="bottom"><div id="objective"></div>
 <div class="commands">${button('power',icon(state.role==='tracker'?'paw':'book')+(state.role==='tracker'?'Track clue':'Read notes'),'pale')}${button('action','Meet '+r.guide,'gold')}</div></div>
 <div class="edges">${button('spot0',icon('star')+' West','plain')}${button('spot1','East '+icon('star'),'plain')}</div>
 <div id="where" role="status"></div></section>`
 scene=$('#world');mode='field'
 for(const key of ['journal','map'])root.querySelector('.tools [data-do="'+key+'"]').setAttribute('aria-label',key==='map'?'Chapter map':'Field journal')
 syncMusic();refresh()
 closeWorld=walk()
 if(announce&&!old)toast('Tap a landmark or move with the arrow keys.')
 if(n<4){const img=new Image();img.src=landscape(n+1)}
}
function refresh(){
 if(!scene)return
 const done=i<state.won,ready=state.answers[i]===3
 const label=done?region.gift+' found':ready?'Solve '+region.trial:'Ask '+region.guide+' for the page'
 $('#points').textContent=rank()+' · '+xp()+' XP'
 $('#objective').innerHTML=`<div class="eyebrow">${icon(done?'check':'stone')} ${done?'Page recovered':region.role}</div><strong>${label}</strong><small>${bits(state.found[i])}/2 clues &nbsp; · &nbsp; ${bits(state.answers[i])}/2 locks &nbsp; · &nbsp; ${state.won}/5 pages</small>`
 $('.commands .gold').textContent=done?(i===4?'See ending':'Next chapter'):ready?'Play challenge':'Talk to '+region.guide
 region.spots.forEach((_,k)=>{
  const btn=$('.spot[data-do=spot'+k+']'),found=state.found[i]&(1<<k)
  btn.classList.toggle('found',!!found);btn.querySelector('span').innerHTML=icon(found?'check':'star')
 })
}
function walk(){
 const dog=$('#dog'),fur=$('#fur'),guide=$('#guide'),world=scene,cursor=$('#target')
 let width,height,w,h,cx=0,cy=0,x=.5,y=.774,dx=x,dy=y,action=null,dir=region.keeper[0]<50?-1:1,step=0,frame,last=0,lastPose='',keys=new Set()
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
 const stopWeather=Weather.start($('#air'),i),edges=$('.edges')
 function measure(){
  w=root.clientWidth;h=root.clientHeight
  width=Math.max(w*1.045,Math.min(w*2.9,h*1.72))
  height=Math.max(h*1.025,width/1.777)
  world.style.width=width+'px';world.style.height=height+'px'
  camera(true)
 }
 function camera(jump,dt=0){
  // Frame Momo and the keeper together at the trailhead on narrow screens.
  const side=region.keeper[0]/100-.5
  const lead=Math.sign(side)*Math.max(0,Math.abs(side)*width-w*.23)*Math.max(0,1-Math.abs(x-.5)*5)
  const goalX=limit(w*.5-x*width-lead,w-width,0),goalY=limit(.715*h-y*height,h-height,0)
  const smooth=1-Math.exp(-dt*11)
  if(!jump&&Math.abs(cx-goalX)<.02&&Math.abs(cy-goalY)<.02)return
  cx=jump?goalX:cx+(goalX-cx)*smooth
  cy=jump?goalY:cy+(goalY-cy)*smooth
  world.style.transform=`translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`
  edges.children[0].hidden=region.spots[0][0]*width/100+cx>34
  edges.children[1].hidden=region.spots[1][0]*width/100+cx<w-34
 }
 function pose(p){
  if(lastPose===p)return
  lastPose=p;fur.style.backgroundPosition=(p%4*100/3)+'% '+(p<4?0:100)+'%'
 }
 function setPose(active,now){
  const s=.76+(y-.56)*1.08
  dog.style.transform=`translate3d(${(x*width).toFixed(1)}px,${(y*height).toFixed(1)}px,0) translate(-50%,-85%) scale(${dir*s},${s})`
  guide.style.zIndex=y<region.keeper[1]*.01?'4':'2'
  if(active)pose(4+Math.floor(step)%4)
  else if(!reduced.matches&&now%7600<900)pose(3)
  else pose(0)
 }
 function aim(px,py,cb){
  last=performance.now()
  dx=limit(px,.08,.92);dy=limit(py,.61,.87)
  action=cb;cursor.style.left=dx*100+'%';cursor.style.top=dy*100+'%'
  cursor.getAnimations().forEach(a=>a.cancel())
  if(!reduced.matches)cursor.animate([{opacity:1,scale:'.5'},{opacity:0,scale:'1.5'}],{duration:650})
  if(reduced.matches){x=dx;y=dy;camera(true);setPose(false,0);action=null;cb?.()}
 }
 travelTo=aim
 function move(t){
  const dt=Math.max(0,Math.min(.28,(t-last)/1000||0));last=t
  if(!panel.open&&!document.hidden&&mode==='field'){
   const mx=+keys.has('right')-+keys.has('left'),my=+keys.has('down')-+keys.has('up')
   const manual=!!(mx||my)
   const speed=(state.role==='tracker'? .64:.5)*(manual?Math.min(.08,dt):dt)
   if(manual){
    action=null;const k=Math.hypot(mx,my)
    dx=limit(x+mx*speed/k,.08,.92);dy=limit(y+my*speed/k,.61,.87)
   }
   const dist=Math.hypot(dx-x,dy-y),moving=dist>.00005
   if(moving){
    if(Math.abs(dx-x)>.0001)dir=Math.sign(dx-x)
    const ratio=Math.min(1,speed/dist);step+=dist*ratio*42
    x+=(dx-x)*ratio;y+=(dy-y)*ratio
    if(ratio===1&&action){let fn=action;action=null;fn()}
   }else if(action){let fn=action;action=null;fn()}
   if(scene===world){camera(reduced.matches||panel.open,dt);setPose(moving,t)}
  }else keys.clear()
  if(scene===world)frame=requestAnimationFrame(move)
 }
 const dirs={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',w:'up',s:'down',a:'left',d:'right'}
 function key(e){
  if(panel.open||mode!=='field'||e.altKey||e.metaKey||e.ctrlKey)return
  const dir=dirs[e.key]
  if(dir){e.preventDefault();if(e.type==='keydown')keys.add(dir);else keys.delete(dir)}
  if(e.type==='keydown'&&!e.repeat&&e.key.toLowerCase()==='e'){
   const opts=region.spots.concat([region.keeper])
   const d=opts.map(([u,v])=>Math.hypot(u*.01-x,v*.01-y))
   const j=d.indexOf(Math.min(...d))
   visit(j===2?'talk':'spot'+j)
  }
 }
 const blur=()=>keys.clear()
 world.onclick=e=>{
  if(e.target.closest('button')||panel.open)return
  const rect=world.getBoundingClientRect()
  aim((e.clientX-rect.left)/width,(e.clientY-rect.top)/height,null)
 }
 addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',blur)
 const ro=new ResizeObserver(measure);ro.observe(root);measure();setPose(false,1000)
 frame=requestAnimationFrame(move)
 return ()=>{cancelAnimationFrame(frame);ro.disconnect();stopWeather();removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',blur)}
}
function visit(what){
 const k=what==='talk'?2:+what.slice(-1)
 const [x,y]=k===2?region.keeper:region.spots[k]
 travelTo(x*.01+(k===2?(x>50?-.083:.083):0),y*.01+.07,()=>k===2?talk():clue(k))
}
function clue(k){
 const fresh=!(state.found[i]&(1<<k))
 state.found[i]|=1<<k;save();refresh()
 const [title,note]=region.clues[k]
 sheet(title,`<p>${note}</p><div class="line">${button('talk','Talk to '+region.guide,'gold')}${button('close','Keep exploring','pale')}</div>`,icon('book')+(fresh?' Clue saved · +5 XP':' Field note')+' · '+region.name)
}
function talk(){
 const r=region
 if(i<state.won){return completed(false)}
 if(state.answers[i]===3)return trial()
 const n=state.answers[i]===0?0:1
 const [question,opts,answer]=r.quiz[n]
 const wrong=state.role==='scholar'?(answer+2)%3:-1
 const found=state.found[i]&(1<<n)
 sheet(r.guide,`<div class="speaker">${face(i)}<p>${n===0?r.intro:'That’s right. One more thing before I open the way.'}</p></div>
 <div class="eyebrow">Lock ${n+1} of 2${wrong<0?'':' · Scholar eliminated one'}</div><h3>${question}</h3>
 <div class="answers">${opts.map((t,j)=>j===wrong?'':button('answer'+j,t,'option')).join('')}</div>
 <p class="response" role="status"></p>
 <div class="line">${button('spot'+n,icon(found?'book':'paw')+(found?'Review your clue':'Find a clue at the '+r.spots[n][2].toLowerCase()),'text-btn')}</div>`,r.job+' · '+r.name)
}
function answer(el,j){
 const n=state.answers[i]===0?0:1
 if(j!==region.quiz[n][2]){
  el.disabled=true;el.classList.add('rejected')
  $('.response').textContent='That doesn’t match the page. Check the '+region.spots[n][2].toLowerCase()+' or try again.'
  return
 }
 state.answers[i]|=1<<n;save();refresh()
 if(n===0){talk();$('.response').textContent='First lock open · +10 XP';return}
 sheet('The seal opens',`<div class="speaker">${face(i)}<p>${region.challenge}</p></div><div class="line">${button('trial','Play '+region.trial,'gold')}${button('close','Explore first','pale')}</div>`,'Both locks open · +10 XP')
}
function trial(){
 sheet(region.trial,'<div id="trial"></div>',region.name+' · Field challenge','puzzle')
 cleanTrial=Trials.mount($('#trial'),i,()=>{
  const first=i===state.won
  if(first){state.won=i+1;save();refresh()}
  return ()=>completed(first)
 })
}
function completed(first){
 const r=region
 sheet(r.gift,`<img class="reward" src="${landscape(i)}" alt=""><p>${r.finish}</p>
 <div class="line">${button('next',i===4?'Complete the atlas':'Travel to '+regions[i+1].name,'gold')}
 ${button('arcade',state.bonus&(1<<i)?'Replay pixel trail':'Bonus pixel trail','pale')}</div>
 <div class="line">${button('close','Keep exploring','text-btn')}${button('trial','Replay challenge','text-btn')}</div>`,(first?'Page restored · +40 XP':'Page restored')+' · '+(i+1)+' of 5')
}
function ending(){
 sheet('The way home',`<img class="reward" src="assets/lost-atlas.webp" alt="Momo under the mountain peaks">
 <p>Janavi clips the lantern to your pack. In the last patch of light the pages make a map of two sets of footprints. Hers and yours. They run all the way home.</p>
 <p>${facts()===10?'All ten notes revealed a dedication on the cover. “For Momo, who always knows when it’s time to go outside.”':'Find all ten hidden notes to uncover the dedication on the cover.'}</p>
 <div class="line">${button('map','Revisit a chapter','gold')}${button(host?'report':'journal',host?'Your curiosity report':'Your journal','pale')}</div>`,'Atlas keeper · 5 pages · '+xp()+' XP')
}
function map(){
 sheet('Your atlas',`<p>Recover each page to reach the next keeper. ${persist?'The journey saves in this browser.':'Progress lasts for this session only.'}</p>
 <div class="stack">${regions.map((r,n)=>`<button data-do="chapter${n}" class="chapter option" ${n>state.won?'disabled':''}>
 <img src="${landscape(n)}" alt=""><span><b>${r.name}</b>${n<state.won?r.gift:n===state.won?r.role:'Finish '+regions[n-1].name}</span>${icon(n<state.won?'check':n===state.won?'stone':'lock')}</button>`).join('')}</div>
 <div class="line">${button('journal','Open journal','text-btn')}${button('title','Title screen','text-btn')}</div>`,state.won+'/5 pages · '+xp()+' XP')
}
function journal(){
 sheet('Field journal',`<div class="speaker">${face(5)}<p><strong>Momo · ${rank()}</strong><br>${xp()} XP · ${facts()}/10 clues · ${bits(state.bonus)}/5 bonus trails</p></div>
 <p>Tap the ground to move. Choose a landmark to investigate, or talk to a keeper and try the two locks. A solved challenge restores a page.</p>
 <div class="eyebrow">${state.role==='tracker'?'Tracker · Faster travel and scent tracking':'Scholar · One false answer removed'}</div>
 <div class="line">${button('role','Change gift','pale')}${button('map','Open map','pale')}</div>
 <div class="notes">${regions.slice(0,Math.min(5,state.won+1)).map((r,n)=>`<details ${n===i?'open':''}><summary>${r.name} · ${bits(state.found[n])}/2</summary>${state.won>n?`<b>${r.gift} · Page recovered</b>`:''}${r.clues.map(([name,note],j)=>state.found[n]&(1<<j)?`<p><strong>${name}</strong><br>${note}</p>`:button('seek'+n+j,'Search '+r.spots[j][2].toLowerCase(),'text-btn')).join('')}${state.won>n?button('bonus'+n,'Play bonus trail','text-btn'):''}</details>`).join('')}</div>
 <p class="fine">You can also use WASD or arrow keys to walk, E to interact, and Esc to go back. ${persist?'Saved in this browser.':'Session progress only.'}</p>
 ${button('reset','Restart adventure','text-btn')}`,'Travel pack · '+state.won+'/5 pages')
}
function arcade(){
 if(i>=state.won)return
 dismiss(false);mode='arcade'
 const wrap=document.createElement('div');wrap.id='arcade'
 wrap.innerHTML=`<iframe title="Bonus trail in ${region.name}" src="run.html?arcade=1&amp;start=${region.id}"></iframe>`
 root.append(wrap);wrap.querySelector('iframe').focus()
}
addEventListener('message',e=>{
 if(e.origin!==location.origin)return
 if(e.source===parent){
  if(e.data?.type==='atlas-audio'){playing=!!e.data.playing;musicAllowed=!!e.data.allowed;syncMusic()}
  return
 }
 if(e.source!==$('#arcade iframe')?.contentWindow||mode!=='arcade')return
 if(e.data?.type==='momo-complete'&&e.data.place===region.id){
  state.bonus|=1<<i;save()
 }else if(['momo-return','momo-home'].includes(e.data?.type)){
  $('#arcade').remove();mode='field';refresh();completed(false)
 }else if(e.data?.type==='momo-scarf')send('momo-scarf',{id:e.data.id})
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(!el||el.disabled)return
 const a=el.dataset.do
 if(a==='music'){musicAllowed=!playing;music(!playing);return}
 if(a==='start'){
  if(musicAllowed&&!playing)music(true)
  if(!state.role&&assigned)state.role=assigned
  if(!state.role)return chooseRole()
  enter(i,false)
  if(destination>state.won)map()
  return
 }
 if(a==='role')return chooseRole()
 if(a==='tracker'||a==='scholar'){
  state.role=a
  const dest=regions.findIndex(r=>r.id===chosen)
  enter(i)
  if(dest>state.won)map()
  return
 }
 if(a==='title')return title()
 if(a==='close')return dismiss()
 if(a==='map')return map()
 if(a==='journal')return journal()
 if(a==='report'){send('atlas-report');return}
 if(a==='reset')return sheet('Start again?',`<p>Clear your five chapter saves, clues and XP on this browser? Your portfolio report and classic arcade scores are kept separately.</p><div class="line">${button('confirm','Reset adventure','gold')}${button('journal','Cancel','pale')}</div>`,'New journey')
 if(a==='confirm'){state=defaults();i=0;region=regions[0];save();title();return}
 if(a.startsWith('chapter'))return enter(+a.slice(-1))
 if(a.startsWith('answer'))return answer(el,+a.slice(-1))
 if(a==='next')return i===4?ending():enter(i+1)
 if(a==='arcade')return arcade()
 if(a==='trial')return trial()
 if(a==='action'){
  if(i<state.won){if(i===4)ending();else enter(i+1);return}
  if(state.answers[i]===3)return trial()
  return visit('talk')
 }
 if(a==='power'){
  if(state.role==='scholar'||state.found[i]===3)return journal()
  return visit('spot'+(state.found[i]&1?1:0))
 }
 if(a.startsWith('bonus')){enter(+a[5],false);arcade();return}
 if(a.startsWith('seek')){enter(+a[4],false);visit('spot'+a[5]);return}
 if(a.startsWith('spot')||a==='talk'){dismiss(false);visit(a)}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.open&&mode!=='arcade'){
  e.preventDefault()
  if(mode==='field')map()
  else if(host)send('atlas-close')
 }
})
send('atlas-ready')
const destination=regions.findIndex(r=>r.id===chosen)
if(destination!==-1&&state.role){enter(Math.min(destination,state.won),false);if(destination>state.won)map()}
else title()
})()
