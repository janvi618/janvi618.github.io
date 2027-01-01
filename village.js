/* The island is the navigation, with six activity seals and one shared save. */
;(()=>{
'use strict'
const el=s=>document.querySelector(s), root=el('#village'),map=el('#terrain'),buildings=el('#buildings'),room=el('#v-room'),dog=el('#v-dog'),fur=dog.firstElementChild
const reader=el('#reader'),paper=el('#v-paper'),sheet=el('#v-sheet'),status=el('#v-notice'),hint=el('#v-hint'),brand=el('#v-brand'),musicKey=el('#v-music'),bookKey=el('#v-book')
const tall=matchMedia('(orientation: portrait)'), motion=matchMedia('(prefers-reduced-motion: reduce)')
const iconData={
 lab:'M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8M12 17h.1',
 work:'M4 9l11-6 4 8-12 4zM3 10l-2 1 2 4 3-1M15 2l5 10M11 14l-5 8m5-8 5 8m-5-8v6',
 workshop:'M4 21a2 2 0 0 1-1-3l9-9a5.5 5.5 0 0 1 7-7l-3 3 3 3 3-3a5.5 5.5 0 0 1-7 7L6 21Z',
 museum:'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 harbor:'M3 15h18l-4 5H7zM12 2v13m-2-11-6 8h6zm5 2 5 6h-5z',
 cottage:'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9',
 journal:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 6v15',
 music:'M3 11v3m4-7v11m5-15v18m5-14v11m4-7v3',
 compass:'M22 12A10 10 0 1 0 2 12a10 10 0 0 0 20 0M17 7l-3 7-7 3 3-7z',
 star:'M12 1l3.1 7.9L23 12l-7.9 3.1L12 23l-3.1-7.9L1 12l7.9-3.1z',
 close:'M5 5l14 14M19 5L5 19',
 contact:'M18 4H6Q3 4 3 7v8q0 3 3 3h2v4l6-4h4q3 0 3-3V7q0-3-3-3ZM8 11h.1m4 0h.1m4 0h.1',
 check:'M4 12l5 5L20 6',
 key:'M13 14a6 6 0 1 0-3-3l-7 7v3h4v-3h3v-2zM16 8h.1',
 menu:'M3 5h18M3 12h18M3 19h18',
 moon:'M21 14A9.5 9.5 0 0 1 10 3 9 9 0 1 0 21 14Z',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="v-ico"><path d="${iconData[k]||iconData.star}"/></svg>`
const list={
 work:{name:'Observatory',tag:'Work',title:'The Observatory',pic:'observatory',desc:'My work in AI and product design',quest:'Take the Monday test. Make two decisions about a new AI tool.',seal:'Judgment',test:s=>!!s.call,
   spot:[50,26,50,24],path:[[50,38],[50,28]],phone:[[50,36],[50,26]],
   items:[['Career journal','!career',17,58],['The Monday test','mondaytest',50,52],['Research','!research',82,56]]},
 lab:{name:'Lab',tag:'Experiment',title:'The Glasshouse Lab',pic:'glasshouse',desc:'Invent a product or run an experiment',quest:'Save a breakfast invention, train a model or finish one experiment.',seal:'Invention',test:s=>!!(s.product||s.model||s.labs.length||s.bowl?.tasted!=null),
   spot:[21,35,18,32],path:[[41,43],[31,41],[25,38]],phone:[[38,39],[25,35],[22,33]],
   items:[['Invent breakfast','studio',17,55],['Teach the AI','critic',49,53],['Experiments','!experiments',82,55]]},
 workshop:{name:'Workshop',tag:'Projects',title:'The Workshop',pic:'maker',desc:'Railway projects, GitHub and travel tools',quest:'Find evidence in Scout, then test a response in Sentinel.',seal:'Strategy',test:s=>s.finds.includes('build-scout')&&s.finds.includes('build-sentinel'),
   spot:[79,36,82,32],path:[[60,44],[70,41],[74,37]],phone:[[63,39],[72,35],[76,33]],
   items:[['Scout','scout',16,56],['Sentinel','sentinel',49,53],['Project shelf','!projects',83,54]]},
 harbor:{name:'Harbor',tag:'The Lost Atlas',title:'The Harbor',pic:'wharf',desc:'Momo’s five-chapter adventure',quest:'Board the ship. Solve the two locks and restore the first atlas page.',seal:'Adventure',test:s=>s.pages>0,
   spot:[17,68,17,59],path:[[40,56],[34,60],[31,68],[22,69]],phone:[[37,50],[30,54],[25,58]],
   items:[['Travel notes','!places',16,56],['The Lost Atlas','momo',54,52],['Make a postcard','postcard',84,54]]},
 museum:{name:'Museum',tag:'Discover',title:'The Museum',pic:'room',desc:'Hidden objects and a secret drawer',quest:'Find three objects, then open the secret drawer.',seal:'Discovery',test:s=>s.museum.includes('drawer'),
   spot:[82,67,82,60],path:[[60,56],[65,62],[70,68],[77,69]],phone:[[65,51],[71,58],[76,61]]},
 cottage:{name:'Cottage',tag:'About',title:'Janavi’s Cottage',pic:'cottage',desc:'Meet Janavi and Momo',quest:'Read my trail notes and solve the two questions in the backpack.',seal:'Curiosity',test:s=>s.finds.includes('pack-2'),
   spot:[51,83,50,72],path:[[50,60],[49,64]],phone:[[50,54],[50,61]],
   items:[['Field notes','!writing',16,55],['About Janavi','!about',50,46],['Meet Momo','meet',83,58]]}
}
const names=Object.keys(list), saveId='janavi.island.v1',saved=readLocal(saveId,{})||{}
let state={started:!!saved.started,lastStop:names.includes(saved.lastStop)?saved.lastStop:'',night:!!saved.night,solved:!!saved.solved,visited:Array.isArray(saved.visited)?saved.visited.filter(k=>names.includes(k)):[],tracked:names.includes(saved.tracked)?saved.tracked:'',gift:['tracker','scholar'].includes(saved.gift)?saved.gift:''}
let inAtlas=!!saved.inAtlas,activeTrip=saved.activeTrip
let here='',prev='',section='',focusEl,exitRoom,queued='',lastCount=-1,cueTime,init=false,nightArt=null,placeIndex=0,once=false
let stamp=Journey.get()
let seals=()=>names.filter(k=>list[k].test(stamp)),has=k=>list[k]?.test(stamp)
const persist=()=>{try{localStorage.setItem(saveId,JSON.stringify({...state,inAtlas,activeTrip}))}catch{}}
function gift(){
 const pick=readLocal('janavi.atlas.v1',{})?.role
 return ['tracker','scholar'].includes(pick)?pick:state.gift
}
const intro=el('#prologue'),air=window.SummitAir(el('#summit-air')),soundButton=el('#opening-audio')
let onTitle=false,backTrail=[]
const fromRidge=()=>!location.hash||location.hash==='#intro'
let forest=null,starting=false,flat=false,blockedGL=false,resuming=false
const wild=el('#wild'),walker=el('#walkback')
const voices=[
 ['Pip','Keeper of the square','Momo! I saved you a spot by the sundial. We need six seals to wake it. Start at the brass dome across the plaza.','What’s glowing in the grass?','Sunstones! Six fell into the gardens between the buildings. Bring them back and a tiny star will follow you everywhere.'],
 ['Sol','Astronomer','My telescope can see all the way to Monday. Want to find out what happens after an AI demo gets a standing ovation?','What should I look for?','Watch what people do when there’s nobody there to remind them. Try both decisions at the telescope.'],
 ['Bolt','Millwright','A rival bakery opened across the harbor. Help me separate a real threat from a clever headline.','Where do I start?','Inspect the evidence with Scout. Then choose a response at the green radar in Sentinel.'],
 ['Iris','Curator','I put a design challenge in the old drawer. Three objects make a key. Which ones would you choose?','How do I make the key?','Inspect the cases. Each find gives you an idea, someone to design for, or a constraint. Visit the gold lock when you have three.'],
 ['Fig','Keeper of the hearth','Momo, you left the trail pack here again. Two questions guard the clasps. I hope you remember what Janavi likes to do in the woods.','Where are the clues?','Look by the fire for Janavi’s story. Pay attention to her runs and the tool she built for the trail.'],
 ['Bay','Harbormaster','A gust caught Janavi’s atlas and scattered its pages. One page will earn your seal. All five bring the story home.','Where does the ship go?','First stop, Minneapolis. From there, Scotland, Mexico City, Bengaluru and Patagonia. The wheel sets the course.'],
 ['Fern','Inventor','You’re just in time, Momo. We need breakfast and I have a shelf full of ingredients. What would you make?','Can I try something else?','Yes. Train the little AI in the middle, or try an experiment at the bottles. Finish any one for the seal.']
]
const assignments=['!journal','mondaytest','scout','study','!pack','momo','studio']
const tasks=['See the six quests','Take the Monday test','Inspect Scout','Search the collection','Open the backpack','Set sail','Invent breakfast']
const npcIndex={work:1,workshop:2,museum:3,cottage:4,harbor:5,lab:6}
const stoneKey='janavi.sunstones.v1',foundStones=readLocal(stoneKey,[])
const stones=Array.from({length:6},(_,n)=>n).filter(n=>Array.isArray(foundStones)&&foundStones.includes(n))
const playing3=()=>!onTitle&&!flat&&!blockedGL
const busy3=()=>onTitle||flat||blockedGL||!paper.hidden||!!el('dialog[open]')
function mapMode(on){
 hidePaper(false);flat=on;switchWorld();size();paused()
 if(!flat)el('#worldscreen').focus({preventScroll:true})
}
function collectSun(n){
 if(stones.includes(n))return
 stones.push(n)
 try{localStorage.setItem(stoneKey,JSON.stringify(stones))}catch{}
 notify(stones.length===6?'Six sunstones! A little star is following you.':'Sunstone found · '+stones.length+' / 6')
}
function objective(k){
 if(!k){
  if(seals().length===6)return state.solved?['Keeper of the island',stones.length===6?'Your star will follow you anywhere.':'Find six sunstones along the garden path.']:['The final lock','Return to the sundial in the square.']
  const goal=state.tracked||names.find(p=>!has(p))
  return ['Next · '+list[goal].name,goal==='work'?'Talk to Pip or follow the path to the brass dome.':list[goal].quest]
 }
 if(has(k))return [list[k].seal+' seal earned','Visit the door to leave or choose another quest.']
 if(k==='workshop'&&stamp.finds.includes('build-scout'))return ['Strategy quest','Take your evidence to the Sentinel radar.']
 return [list[k].seal+' quest',list[k].quest]
}
// A field stamp records a completed investigation. Story locks, XP and
// chapter checkpoints still belong to the Atlas.
const trips=[
 ['owl','Minneapolis','Track an owl by radio','minneapolis',1,'M3 5 7 7Q12 4 17 7L21 5V14Q19 21 12 21Q5 21 3 14ZM8 10a2 2 0 1 0 .1 0m8 0a2 2 0 1 0 .1 0M11 15l1 1 1-1'],
 ['loch','Scotland','Investigate a ripple in the loch','scotland',4,'M6 2c0 12 12 8 12 20M18 2c0 12-12 8-12 20M7 5h10M9 9h6m-6 6h6m-8 4h10'],
 ['market','Mexico City','Shop for Inés at the market','mexico-city',3,'M2 10h20l-3 10H5ZM6 10l4-6m8 6-4-6m-2 9v4m-5-4 1 4m9-4-1 4'],
 ['canopy','Bengaluru','Grow shade over a park path','bengaluru',2,'M12 22V12m-3 1 3 3 4-5M7 16a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1-1 10M7 22h10'],
 ['ice','Patagonia','Race the sun on a glacier','pat',0,'M2 20 9 6l5 8 3-5 5 11ZM6 12l3 2 3-3M17 2v3m-5-1 1 1m8-1-1 1']
]
const stampKey='janavi.fieldtrips.v1',past=readLocal(stampKey,[])
const fieldStamps=new Set(trips.filter(([id])=>Array.isArray(past)&&past.includes(id)).map(([id])=>id))
const tripFor=id=>trips.find(row=>row[0]===id)
function earnStamp(id){
 fieldStamps.add(id)
 try{localStorage.setItem(stampKey,JSON.stringify([...fieldStamps]))}catch{}
 const offset=trips.findIndex(row=>row[0]===id)
 for(let k=1;k<=trips.length;k++){
  const next=trips[(k+offset)%trips.length][0]
  if(!fieldStamps.has(next))return next
 }
}
function fieldwork(){
 const a=readLocal('janavi.atlas.v1',{})
 const cards=trips.map(([id,place,task,asset,n,art],i)=>{
  const done=fieldStamps.has(id),current=a.won===i&&a.answers?.[i]===3
  const memory=readLocal('janavi.onfoot.v1.'+(current?(id==='market'?'atlas-2':'field-'+id):id),{})
  const progress=Object.keys(memory).length>0
  const verb=blockedGL?'Read':progress?'Resume':current?'Story':done?'Replay':'Play'
  return '<button class="trip-card" data-run="'+(blockedGL?'place/'+n:id)+'"><img alt="" src="assets/'+asset+'.webp"><span><strong>'+place+'</strong><small>'+task+'</small></span><em>'+verb+' →</em><i class="'+(done?'inked':'')+'" aria-label="'+(done?'Stamp earned':'No stamp yet')+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+art+'"/></svg></i></button>'
 }).join('')
 const status=fieldStamps.size===5?'All 5 stamps earned':fieldStamps.size+' / 5 stamps'
 show('The Lost Atlas','Momo’s field journal · '+status,
  '<div class="voyage">'+button('momo',stamp.pages||a.found?.some?.(Boolean)||a.answers?.some?.(Boolean)?'Resume story':'Start the story','gold')+'<span>Recover five pages in order. Solve two locks at each stop.</span></div>'+
  '<h3>Science trips</h3><p>'+(blockedGL?'You can read the travel notes and research here. The 3D trips require WebGL 2.':'Pick any stop to earn a stamp. Only the chapter you’ve unlocked can earn its story page.')+'</p>'+
  '<nav class="trip-list" aria-label="Science trips">'+cards+'</nav><div class="v-actions">'+button('!science/3','Research behind the trips','inline')+'</div>','wide field-trips')
}
const destinations={
 ...Object.fromEntries(trips.map(([id])=>[id,'harbor'])),momo:'harbor',sail:'harbor',mondaytest:'work',studio:'lab',critic:'lab',bowl:'lab',crunch:'lab',aromas:'lab',judge:'lab',office:'lab',spoonful:'lab',
 scout:'workshop',sentinel:'workshop',snatch:'workshop',fetch:'cottage','!pack':'cottage','!sundial':'home',
 cabinet:'museum',study:'museum',tinybot:'museum',chest:'museum',ratings:'work',dilemma:'work','signals-demo':'work','trail-demo':'workshop'
}
let pending=''
function play(id){
 if(blockedGL||!Object.hasOwn(destinations,id))return false
 if(reader.open){leavingViaNavigation=true;reader.close()}
 el('#companion-den[open]')?.close()
 const target=destinations[id]
 if(onTitle&&(id==='momo'||tripFor(id))&&navigator.userActivation?.isActive)beginSound()
 if(routeId())history.replaceState({village:true},'',location.pathname+(id==='momo'||id==='sail'?'#trail-quest':'#'+target))
 if(slugs[id])Journey.record('story',id)
 pending=id
 travel(target)
 return true
}
function arrive(){
 forest.set(here);resuming=false
 if(!pending)return
 const id=pending;pending=''
 forest.play(id)
}
function conversation(n,reply=false){
  const [who,role,welcome,question,clue]=voices[n],done=n&&has(here)
  const message=reply?clue:!n&&state.solved?(stones.length===6?'I see you made a little friend. Shall we take a victory lap?':'The northern lights are back! Help me find the sunstones on the garden path.'):done?'I see the '+list[here].seal+' seal on your collar! '+(seals().length===6?'The sundial is ready.':'There are more friends waiting around the square.'):welcome
  const action=n===2&&stamp.finds.includes('build-scout')?['sentinel','Try Sentinel']:[assignments[n],tasks[n]]
  return {who,role,message,question,action,done}
}
const controls={
 conversation,stamp:earnStamp,
 gift,choose:g=>chooseGift(g,false),
 scarf:()=>{const n=readLocal('janavi.momo.scarf',0);return n?palette[n]:null},
 zone(name,trip){
  inAtlas=!!name;activeTrip=trip;persist()
  drawHead()
  if(!name)return
  const exit=el('.v-home')
  if(exit){exit.dataset.run='@harbor';exit.setAttribute('aria-label','Back to Harbor');exit.innerHTML=icon('harbor')+' Harbor'}
  brand.querySelector('h1').textContent=name
  document.title=name+' · The Lost Atlas'
 },
 names:Object.fromEntries(names.map(k=>[k,list[k].name])),
 items:k=>k==='museum'?[['Star globe','cabinet'],['Tiny robot','tinybot'],['Locked drawer','chest']]:list[k].items,
 lights:()=>stones,collect:collectSun,stones:()=>folio('stones'),
 travel,run,sound:beginSound,owned:seals,tracker:()=>state.gift==='tracker'||(!state.gift&&gift()==='tracker'),
 target:k=>k?(has(k)?'Exit':({work:'The Monday test',workshop:stamp.finds.includes('build-scout')?'Sentinel':'Scout',cottage:'About Janavi',lab:'Invent breakfast',harbor:'The Lost Atlas',museum:'Star globe'})[k]):state.tracked,
 solved:()=>state.solved,night:()=>state.solved&&state.night,todo:objective,busy:busy3,
 resuming:()=>resuming,fallback:()=>noGL()
}
function noGL(){
 blockedGL=true;flat=true
 root.classList.remove('r-loading','roaming')
 switchWorld();notify('3D graphics unavailable. Explore with the illustrated map.')
 inAtlas=false;persist()
 const fallback=pending;pending=''
 if(tripFor(fallback))folio('fieldwork')
 else if(fallback)run(fallback)
}
async function switchWorld(){
 const active=playing3()
 root.classList.toggle('roaming',active)
 root.classList.toggle('reading-map',!active&&!blockedGL&&!onTitle)
 wild.inert=!active
 if(!active){forest?.set(null);root.classList.remove('r-loading');return}
 if(forest){arrive();return}
 if(starting)return
 starting=true;root.classList.add('r-loading')
 try{
  const module=await import('./rpg/engine.js?v=expedition')
  forest=module.boot(controls)
  if(playing3())arrive()
 }catch(err){console.error('Island renderer',err);noGL()}
 finally{starting=false}
}
walker.onclick=()=>mapMode(false)
wild.addEventListener('click',e=>e.stopPropagation())
wild.addEventListener('pointerdown',beginSound)
walker.addEventListener('click',e=>e.stopPropagation())
function openingCopy(){
 const n=seals().length,seen=state.visited.length||state.started||n
 const where=Object.hasOwn(list,state.lastStop)&&state.lastStop
 el('#opening-play span').textContent=seen?'Continue in 3D':'Play in 3D'
 const line=el('#summit-save')
 line.hidden=!seen
 line.textContent=n+' of 6 seals · '+(inAtlas?(tripFor(activeTrip)?'Resume in '+tripFor(activeTrip)[1]:'Resume The Lost Atlas'):where?'Resume in '+list[where].title.replace(/^The /,'the '):'Return to the island')
}
function setTitle(on){
 const was=onTitle
 onTitle=on
 if(on){pending='';forest?.save()}
 document.documentElement.classList.toggle('has-route',!on)
 intro.inert=!on||!paper.hidden
 root.inert=on||!paper.hidden
 if(on){
   stop();openingCopy();document.title='The Curious World of Janavi'
   if(!was){intro.scrollTop=0;el('#summit-title').focus({preventScroll:true})}
 }else if(was){
   root.classList.remove('arrival')
   void root.offsetWidth
   root.classList.add('arrival')
 }
 if(on!==was){air(on);if(on)switchWorld()}
 paused()
}
function opening(){
 forest?.save()
 hidePaper(false)
 if(!fromRidge())history.pushState({village:true},'',location.pathname+'#intro')
 sync()
}
function launch(){
 flat=false;resuming=true
 const k=Object.hasOwn(list,state.lastStop)?state.lastStop:'home'
 beginSound()
 state.started=true
 persist()
 if(inAtlas)return run(tripFor(activeTrip)?activeTrip:'momo')
 travel(k)
}
intro.addEventListener('click',e=>{
 const a=e.target.closest('button')
 if(!a)return
 if(a===soundButton){once=true;soundtrack(tune.paused);return}
 if(a.hasAttribute('data-start'))return launch()
 if(a.hasAttribute('data-atlas'))return folio('fieldwork')
 if(a.hasAttribute('data-meet'))return open('meet',a)
 if(a.dataset.folio)folio(a.dataset.folio)
})
function goBack(){
 if(!backTrail.length)return hidePaper()
 const [name,n,top]=backTrail.pop()
 folio(name,n,true)
 sheet.scrollTop=top
}
function shortcutMenu(){
 const spots=names.map(k=>{
   const d=list[k]
   return '<button data-run="@'+k+'" class="stop-choice" '+(here===k?'aria-current="location"':'')+'>'+
    '<img alt="" src="assets/'+(d.pic||'room')+'.webp"><span><b>'+d.name+'</b><small>'+d.desc+'</small>'+
    (here===k?'<em>You are here</em>':'')+'</span>'+(has(k)?'<i title="Seal earned" aria-label="Seal earned">'+icon('check')+'</i>':'')+'</button>'
 }).join('')
 const quick=[['!about','About'],['!career','Experience'],['!projects','Projects'],['!experiments','Lab'],['!science','Science'],['!contact','Contact']]
 const commands=[['intro','Intro','cottage'],['map','Island map','map'],['!fieldwork','Science trips','compass'],['!journal','Quests · '+seals().length+'/6','journal'],['!help','How to play','key']]
 show('Fast travel','Janavi’s World',`<nav class="stops" aria-label="Game menu">${commands.map(([key,l,mark])=>'<button data-run="'+key+'">'+icon(mark)+l+'</button>').join('')}</nav>
   <div class="stop-list">${spots}</div>
   <nav class="v-actions shortcuts" aria-label="Portfolio shortcuts">${quick.map(([k,label])=>button(k,label)).join('')}${button('momo','The Lost Atlas')}${blockedGL?'':button('market','Mexico City market')}${button('fetch','Play fetch')}</nav>`,'wide compass-menu')
}
function chooseGift(g,showBook=true){
 state.gift=g
 const atlas=readLocal('janavi.atlas.v1',{})
 if(atlas?.role){
   try{localStorage.setItem('janavi.atlas.v1',JSON.stringify({...atlas,role:g}))}catch{}
 }
 persist()
 refresh()
 if(showBook)folio('journal')
}
const waitInput=()=>playing3()||onTitle||!paper.hidden||document.querySelector('dialog[open]')||here==='museum'
const titled=()=>here?list[here].title+' · Janavi':'The Curious World of Janavi'
const button=(key,label,klass='')=>`<button class="v-action ${klass}" data-run="${key}">${label}</button>`
const link=(url,label)=>`<a class="v-action" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
const entry=(key,title,sub='',mark='star')=>`<button data-run="${key}" class="v-listrow">${icon(mark)}<span><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span></button>`
const tab=(k,label,active)=>`<button class="v-tab" data-run="${k}" aria-pressed="${active}">${label}</button>`
const github='https://github.com/janvi618',linkedin='https://www.linkedin.com/in/janavi/'
const label=(k,s)=>`<span class="v-medal">${icon(k)}</span><span class="v-label">${s}</span>`
function notify(msg){
 clearTimeout(cueTime)
 status.textContent=msg;status.classList.add('v-show')
 cueTime=setTimeout(()=>status.classList.remove('v-show'),3800)
}
function sounds(){
 const on=!tune.paused
 soundButton.setAttribute('aria-pressed',on)
 soundButton.title=on?'Pause music':'Play music'
 soundButton.setAttribute('aria-label',soundButton.title)
 musicKey.setAttribute('aria-pressed',on)
 musicKey.setAttribute('aria-label',on?'Pause music':'Play music')
 musicKey.title=on?'Pause Marigold Skies':'Play Marigold Skies'
 musicKey.innerHTML=icon('music')+'<span>'+(on?'Music on':'Music off')+'</span>'
}
function beginSound(){
 if(once||!musicAllowed)return
 once=true
 if(tune.paused)soundtrack(true,false)
}
tune.addEventListener('play',sounds);tune.addEventListener('pause',sounds)
musicKey.onclick=()=>{once=true;soundtrack(tune.paused)}
sounds()
el('#v-menu').innerHTML=icon('menu')+'<span>Menu</span>'
el('#v-intro').innerHTML=icon('cottage')+'<span>Intro</span>'
el('#v-contact').innerHTML=icon('contact')+'<span>Contact</span>'
bookKey.innerHTML=icon('journal')+'<span>Quests</span><b></b>'
function sky(night){
 if(night&&!nightArt){
  nightArt=document.createElement('picture')
  nightArt.id='v-starlight'
  nightArt.innerHTML='<source media="(orientation:portrait)" srcset="assets/starlit-tall.webp"><img alt="" src="assets/starlit.webp">'
  el('#island').after(nightArt)
  nightArt.lastChild.decode().then(()=>nightArt.classList.toggle('lit',state.night)).catch(()=>{})
 }else nightArt?.classList.toggle('lit',night)
 root.classList.toggle('night',night)
}
function paused(){
 document.body.classList.toggle('room-open',playing3()||onTitle||!!here||!paper.hidden||reader.open||!!el('#companion-den[open]'))
}
function syncHint(){
 if(onTitle)openingCopy()
 const complete=seals().length
 const next=state.tracked||names.find(k=>!has(k))
 const k=here||state.tracked
 const finished=here&&has(here)
 let words=k?finished?list[k].seal+' seal earned. Keep exploring or choose another quest.':list[k].quest:'Choose a building or start with the Monday test.'
 if(!here&&complete===6)words=state.solved?'The island is yours. Visit any place to play again.':'All six seals! The sundial has one last question for us.'
 else if(!here&&!k&&complete>0)words='We’ve earned '+complete+' of 6 seals. Pick our next stop.'
 if(here==='workshop'&&!finished&&stamp.finds.includes('build-scout'))words='Evidence collected. Pick a move in Sentinel to earn your seal.'
 if(here==='cottage'&&!finished)words='Find out what Janavi loves, then open the backpack.'
 const heading=here?finished?'Quest complete':list[k].seal+' quest':k&&complete<6?'Tracking · '+list[k].name:'Momo'+(gift()?' · '+(gift()==='tracker'?'Tracker':'Scholar'):'')
 let btn
 if((finished||!here)&&next){
  btn=`<button class="v-trail-btn" data-suggest="${next}">${here?'Next quest':list[next].name}</button>`
 }else if(complete===6){
  btn=`<button class="v-trail-btn" data-run="!sundial">${state.solved?'Day / Night':'Sundial'}</button>`
 }else{
  const actions={work:'mondaytest',harbor:'momo',lab:'studio',cottage:'!pack',workshop:stamp.finds.includes('build-scout')?'sentinel':'scout'}
  btn=`<button class="v-trail-btn" data-run="${actions[here]||'!journal'}">${here==='cottage'?'Backpack':'Play'}</button>`
 }
 if(finished)words=next?list[k].seal+' seal earned. Up next, '+list[next].title.replace(/^The /,'the ')+'.':state.solved?'All six seals earned. Change the sky at the sundial.':'All six seals earned. Solve the last riddle at the sundial.'
 if(here==='museum'){
  const details=room.querySelector('.ms-detail')
  if(details&&finished){
   let line=details.querySelector('.v-onward')
   if(!line){
    line=document.createElement('div');line.className='v-onward'
    details.append(line)
   }
   if(line.dataset.dest!==String(next||state.solved)){
    line.dataset.dest=String(next||state.solved)
    line.innerHTML=`<span>${words}</span>${btn}`
   }
  }
 }
 if(!k&&complete===0)buildings.querySelector('[data-site=work]')?.classList.add('tracked')
 hint.innerHTML=`<button class="v-talk" data-folio="help" aria-label="Momo’s guide and controls"><i></i></button><div><b>${heading}</b><span>${words}</span></div>${btn}`
}
function refresh(s=Journey.get()){
 stamp=s
 const owned=seals(),n=owned.length
 if(n!==lastCount){
  if(lastCount>=0&&n>lastCount){
   const where=owned.find(k=>!el('[data-site="'+k+'"]')?.classList.contains('sealed'))
   queued=n===6?'All six seals collected. Return to the sundial!':(list[where]?.seal||'Village')+' seal earned  ·  '+n+' / 6'
   if(!reader.open&&paper.hidden&&!el('#companion-den[open]'))announce()
  }
  lastCount=n
  bookKey.querySelector('b').textContent=n+'/6'
  bookKey.setAttribute('aria-label','Quest log, '+n+' of 6 seals')
 }
 if(gift()==='tracker'){
  state.tracked=names.find(k=>!has(k)&&!state.visited.includes(k))||names.find(k=>!has(k))||''
 }else state.tracked=''
 const next={work:1,lab:0,harbor:1,cottage:1,workshop:stamp.finds.includes('build-scout')?1:0}
 room.querySelectorAll('[data-station]').forEach(b=>b.classList.toggle('tracked',gift()==='tracker'&&!has(here)&&next[here]===+b.dataset.station))
 for(const k of names){
  const b=el('[data-site="'+k+'"]')
  if(!b)continue
  b.classList.toggle('sealed',has(k))
  b.classList.toggle('tracked',state.tracked===k&&!has(k))
  b.querySelector('.v-medal').innerHTML=icon(has(k)?'check':k)
 }
 el('#v-dial')?.classList.toggle('ready',n===6)
 syncHint()
 if(playing3())forest?.sync()
 checkBowl()
}
function announce(){if(queued){notify(queued);queued=''}}
function checkBowl(){
 const btn=el('#v-timer'),s=Journey.get()
 btn.hidden=!s.bowl||s.bowl.tasted!=null
 if(!btn.hidden)btn.textContent='Check bowl · '+Math.floor(s.elapsed/60)+':'+String(s.elapsed%60).padStart(2,'0')
}
function drawMap(){
 buildings.innerHTML=names.map(k=>{
  const d=list[k],pos=tall.matches?2:0
  return `<button class="v-pin" data-site="${k}" aria-label="${d.name} · ${d.desc}" style="left:${d.spot[pos]}%;top:${d.spot[pos+1]}%">${label(k,d.name)}</button>`
 }).join('')+`<button id="v-dial" aria-label="Village sundial" data-folio="sundial">${icon('star')}</button>`
}
function drawHead(){
 brand.innerHTML=here?`<button class="v-key v-home" data-run="@home" aria-label="Exit to island">${icon('map')} Exit</button><h1 tabindex="-1">${list[here].title}</h1>`:`<div class="v-sign"><h1 tabindex="-1">Janavi’s <em>World</em></h1><span>Island map</span></div>`
}
function changePlace(n){
 if(n<0||n>=scenes.length)return
 placeIndex=n
 showPlace(n)
 folio('places')
}

// Movement is measured against the painting, so the path survives resizing.
let x=50,y=tall.matches?50:54,face=1,walk=0,frame=0,last=0,keys=new Set(),route=[],finish=null,pose=-1,area=map,rect
function size(){
 rect=area.getBoundingClientRect()
 renderDog(false)
}
function renderDog(active){
 if(!rect)return
 const px=rect.left+x/100*rect.width,py=rect.top+y/100*rect.height
 const s=here?1+.008*(y-78):(.92+y*.002)
 dog.style.transform=`translate3d(${px}px,${py}px,0) translate(-50%,-85%) scale(${face*s},${s})`
 const n=active&&!motion.matches?4+Math.floor(walk)%4:0
 if(pose!==n){fur.style.backgroundPosition=(n%4*100/3)+'% '+(n<4?0:100)+'%';pose=n}
 dog.classList.toggle('moving',active)
}
function stop(){
 route=[];finish=null;keys.clear();cancelAnimationFrame(frame);frame=0
 renderDog(false)
}
function startLoop(){
 if(frame)return
 last=performance.now();frame=requestAnimationFrame(advance)
}
function advance(now){
 frame=0
 if(waitInput()||document.hidden){stop();return}
 const dt=Math.min(.24,(now-last)*.001);last=now
 const mx=Number(keys.has('right'))-Number(keys.has('left')),my=Number(keys.has('down'))-Number(keys.has('up'))
 const manual=mx||my
 let step=(manual?Math.min(.066,dt):dt)*(manual?.39:.81)*(gift()==='tracker'?1.27:1)*Math.max(rect.width,rect.height)
 if(manual){
  const div=Math.hypot(mx,my)
  x=Math.min(95,Math.max(5,x+mx/div*step*100/rect.width))
  y=Math.max(here?66:17,Math.min(here?91:84,y+my/div*step*100/rect.height))
  if(mx)face=mx
  walk+=dt*10
 }else while(route.length&&step>0){
  const [tx,ty]=route[0]
  const dx=(tx-x)*rect.width/100,dy=(ty-y)*rect.height/100
  const dist=Math.hypot(dx,dy)
  if(Math.abs(dx)>1)face=Math.sign(dx)
  const part=Math.min(dist,step);walk+=part/Math.max(10,dog.offsetWidth*.26)
  if(dist<=step){x=tx;y=ty;route.shift()}else{x+=(tx-x)*part/dist;y+=(ty-y)*part/dist}
  step-=part
 }
 renderDog(!!(route.length||manual))
 if(route.length||manual)frame=requestAnimationFrame(advance)
 else if(finish){const fn=finish;finish=null;fn()}
}
function move(points,done){
 if(!rect||waitInput())return
 stop()
 beginSound()
 if(motion.matches){[x,y]=points[points.length-1];renderDog(false);done?.();return}
 route=points.slice();finish=done;startLoop()
}
function road(k){return list[k][tall.matches?'phone':'path']}
function select(k){
 const d=list[k]
 if(!d)return
 const path=road(k)
 const from=prev&&Math.hypot(x-road(prev).at(-2)[0],y-road(prev).at(-2)[1])<4?road(prev).slice(0,-2).reverse():[]
 if(prev===k&&from.length)return travel(k)
 const turn=Math.abs(x-50)>13||y<34||y>61
 move(turn?[...from,[50,tall.matches?46:49],...path]:path,()=>travel(k))
}
function interact(index){
 const [,key,px]=list[here].items[index]
 move([[Math.max(25,Math.min(px,75)),76]],()=>run(key))
}
function closest(){
 if(!here&&Math.hypot(x-50,y-(tall.matches?44:47))<8)return run('!sundial')
 let best=1e5,key
 const test=(i,a,b)=>{const d=Math.hypot((a-x)*rect.width,(b-y)*rect.height);if(d<best){best=d;key=i}}
 if(here){list[here].items.forEach((o,j)=>test(j,o[2],75));interact(key)}
 else{names.forEach(k=>test(k,...road(k).at(-1)));select(key)}
}
function prime(k){
 if(list[k]?.pic){const img=new Image();img.src='assets/'+list[k].pic+'.webp'}
}
buildings.onpointerover=e=>{const k=e.target.closest('[data-site]')?.dataset.site;if(k)prime(k)}
function inside(k){
 const info=list[k]
 room.innerHTML=`<div class="v-stage">
 <img src="assets/${info.pic}.webp" alt="" decoding="async" fetchpriority="high">
 <div class="v-flare"></div>
 <div class="v-fireflies">${Array.from({length:18},(_,j)=>`<i style="left:${(j*29)%97}%;top:${19+(j*52)%65}%;animation-delay:-${.73*j}s"></i>`).join('')}</div>
 ${info.items.map(([name,key,px,py],j)=>`<button class="v-pin station" style="left:${px}%;top:${py}%" data-station="${j}">${label(j===0?'journal':j===2?'star':k,name)}</button>`).join('')}
 </div><div class="v-mobile-opts">${info.items.map(([name,key],j)=>`<button data-station="${j}">${icon(j===0?'journal':j===2?'star':k)} ${name}</button>`).join('')}</div>`
}
function setRoom(k){
 if(!Object.hasOwn(list,k))k=''
 if(init&&here===k){paused();if(!reader.open)document.title=titled();return}
 init=true;stop();exitRoom?.();exitRoom=null
 const was=here
 here=k;room.replaceChildren()
 root.dataset.room=k
 room.hidden=!k;map.hidden=!!k
 drawHead();paused()
 if(k){
  room.scrollTop=0
  prev=k
  if(!state.visited.includes(k)){state.visited.push(k);persist()}
  if(k==='museum'){
   const content=document.createElement('div')
   content.className='v-study'
   room.append(content)
   exitRoom=window.enterMuseumRoom(content,{open,leave:()=>travel('home'),refresh:()=>refresh()})
  }else inside(k)
  x=50;y=81
 }else if(was){[x,y]=road(was).at(-2);face=x<50?1:-1}
 area=k?(room.querySelector('.v-stage')||room):map
 if(!reader.open)document.title=titled()
 size();refresh()
 if(!reader.open)brand.querySelector('h1').focus({preventScroll:true})
}
const roomHashes={work:'work',observatory:'work',experience:'work',lab:'lab',workshop:'workshop',railway:'workshop',quest:'harbor',harbor:'harbor',atlas:'harbor',chapter:'harbor',about:'cottage',cottage:'cottage',museum:'museum',notes:'cottage',souvenir:'harbor'}
const sheets={fieldwork:'fieldwork',science:'science',experience:'career',about:'about',notes:'writing',contact:'contact',railway:'projects',atlas:'places',chapter:'places',souvenir:'journal',quests:'journal',projects:'projects',fast:'menu'}
function sync(){
 if(fromRidge()){
   hidePaper(false);setTitle(true);setRoom('');document.title='The Curious World of Janavi'
   return
 }
 if(onTitle)setTitle(false)
 if(routeId()){if(!init)setRoom('');paused();return}
 const hash=location.hash.slice(1)
 if(tripFor(hash)){if(play(hash))return;return folio('fieldwork')}
 hidePaper(false)
 const k=Object.hasOwn(roomHashes,hash)?roomHashes[hash]:''
 setRoom(k)
 switchWorld()
 if((k&&!Object.hasOwn(sheets,hash))||hash==='home'){
   state.lastStop=k
   if(k)state.started=true
   persist()
 }
 if(Object.hasOwn(sheets,hash)&&!reader.open){
  if(sheets[hash]==='places')placeIndex=locationIndex
  folio(sheets[hash])
 }
}
function travel(k){
 flat=false
 hidePaper(false)
 if(onTitle)setTitle(false)
 stop()
 const roomKey=Object.hasOwn(list,k)?k:''
 if(!roomKey)k='home'
 const hash=tripFor(pending)?'#'+pending:(pending==='momo'||pending==='sail')?'#trail-quest':'#'+k
 if(location.hash!==hash)history.pushState({village:true},'',location.pathname+hash)
 state.started=true;state.lastStop=roomKey;inAtlas=hash==='#trail-quest';persist()
 setRoom(roomKey);switchWorld();size();announce()
 if(!root.classList.contains('at-station'))brand.querySelector('h1')?.focus({preventScroll:true})
}
function open(id,source){
 if(!Object.hasOwn(slugs,id))return
 hidePaper(true);stop()
 Journey.go(id,source||document.activeElement||root)
 paused()
}
function fetch(){
 if(play('fetch'))return
 hidePaper();stop()
 Companion.show()
 el('#companion-den [data-cmd=fetch]')?.click()
 paused()
}
function modal(){hidePaper(false);stop();paused()}
function returnFromStory(){
 refresh();paused();announce()
 if(!reader.open)document.title=onTitle?'The Curious World of Janavi':titled()
}
function hidePaper(restore=true){
 if(paper.hidden)return
 root.inert=onTitle;intro.inert=!onTitle;paper.hidden=true;section='';backTrail=[]
 sheet.replaceChildren();paused()
 if(restore&&focusEl?.isConnected)focusEl.focus({preventScroll:true})
 focusEl=null;announce()
}
function show(title,eyebrow,body,kind=''){
 if(paper.hidden)focusEl=document.activeElement
 stop();root.inert=true;intro.inert=true
 sheet.className=kind
 sheet.innerHTML=`${backTrail.length?'<button data-run="back" class="panel-back">Back</button>':''}<button class="v-x" aria-label="Close panel" data-run="close">${icon('close')}</button><div class="v-eyebrow">${eyebrow}</div>
 <h2 tabindex="-1" id="v-subject">${title}</h2>${body}`
 paper.hidden=false;sheet.scrollTop=0;paused()
 el('#v-subject').focus({preventScroll:true})
}
let tabId=0
function folio(name,n=0,popping=false){
 if(!popping&&!paper.hidden&&section&&name!==section){
   if(backTrail.at(-1)?.[0]===name)backTrail.pop()
   else backTrail.push([section,tabId,sheet.scrollTop])
   if(backTrail.length>12)backTrail.shift()
 }
 section=name;tabId=n
 const pills=(...items)=>`<div class="v-actions">${items.map(i=>button(...i)).join('')}</div>`
 const rows=(items)=>{
  const cut=gift()==='scholar'?items.findIndex(a=>a[0]==='miss'):-1
  return `${cut<0?'':'<small class="v-eyebrow">Scholar · One answer ruled out</small>'}<div class="v-list">${items.filter((_,i)=>i!==cut).map(i=>entry(...i)).join('')}</div>`
 }
 const owned=seals()
 switch(name){
 case 'keeper':case 'reply':{
  const {who,role,message,question,action,done}=conversation(n,name==='reply')
  show(who,role,`<p class="npc-words">“${message}”</p>`+pills(...(name==='reply'?[]:[['!reply/'+n,question]]),[...action,'gold'],[done?'!journal':'close',done?'Next quest':'Keep exploring']),'npc-talk')
  break
 }
 case 'stones':show('Six sunstones','Garden trail · '+stones.length+' / 6',`<p>Follow the ring of paths around the village. Each stretch between two buildings hides a spinning gold stone. Walk through one or tap it to collect it.</p>
  <div class="v-charms">${names.map((_,i)=>`<span class="${stones.includes(i)?'won':''}">${icon(stones.includes(i)?'check':'star')}</span>`).join('')}</div>
  <p>${stones.length===6?'A small star now flies at your side.':'Collect all six to give Momo a little star companion.'}</p>${pills(['close','Back to Momo','gold'])}`);break
 case 'help':show('How to play','Momo’s field guide',`<p>Play as Momo, my white husky mix. Six seals are missing from the sundial in the village square. Collect them to light up the sky.</p>
 <div class="v-how">
 <div>${icon('map')}<p><b>Pick a building.</b> Tap the ground to walk, or use WASD or the joystick. Drag to look around. Tap a name to walk over and interact.</p></div>
 <div>${icon('journal')}<p><b>Follow the quest.</b> Talk to Pip in the square. Walk up to the Observatory and press E to enter. Look for a telescope and a two-part decision.</p></div>
 <div>${icon('compass')}<p><b>Explore freely.</b> The round map opens fast travel. Use Menu for the illustrated map, Quests for hints and the gold diamond to track sunstones.</p></div></div>
 <p class="v-small">Sail from the Harbor to find five atlas pages. Tap the mission for a route, or the round map to change chapters. Walk to a stall or machine and press E, or tap its label to walk there and use it. During a challenge, the round map lists all the stops. Tap the challenge title to fold the instructions. Number keys choose actions. Esc steps back. Shift runs. Space jumps. Q and R turn the camera. M opens the map, J opens quests and Esc closes panels. Progress saves in this browser.</p>
 ${pills(onTitle?['start',state.started||state.visited.length?'Continue in 3D':'Play in 3D','gold']:['map','Island map','gold'],['!fieldwork','The Lost Atlas'],['!gifts','Choose a gift'],['!journal','Quest log'])}`);break
 case 'gifts':show('Choose your gift','Momo · Role',`<p>Your choice travels with you from the village to The Lost Atlas. You can switch at any time.</p>
 ${rows([['tracker','Tracker','Move faster. Follow the glowing marker to a missing seal and sniff out clues on your voyage.',gift()==='tracker'?'check':'compass'],['scholar','Scholar','Remove a wrong answer from the backpack, the sundial and each keeper’s questions.',gift()==='scholar'?'check':'journal']])}`);break
 case 'menu':shortcutMenu();break
 case 'fieldwork':fieldwork();break
 case 'science':{
  const groups=[['AI at work',['evaluation','judge','critic','signals','monday','sabotage','frontier']],['Food & perception',['crunch','aroma','spoon','studio','sensors','voice']],['Projects & play',['scout','sentinel','snatch','journal','trail','atlas']],['Science trips',trips.map(([id])=>id)]]
  const [group,ids]=groups[n]||groups[0]
  const sections=ids.map(id=>{
   const [name,,,,,route]=Science.notes[id]
   return '<section class="source-note"><h3>'+name+'</h3>'+Science.render(id,true)+button(blockedGL&&tripFor(route)?'place/'+tripFor(route)[4]:route,(blockedGL&&tripFor(route)?'Travel notes for ':'Explore ')+name+' →','inline')+'</section>'
  }).join('')
  show('The science behind the projects','Janavi’s field notes',`<p>Here are the questions I’m testing, the research I used, and a few studies I’d read alongside each project. I’ve marked those as related research.</p>
  <div class="v-tabs">${groups.map(([k],j)=>tab('!science/'+j,k,k===group)).join('')}</div>${sections}`,'wide')
  break
 }
 case 'contact':show('Let’s talk','A note from Janavi',`<p>What’s one AI tool your team keeps coming back to? I’d love to hear about it.</p>
 <div class="v-actions">${link(linkedin,'Connect on LinkedIn')}${link(github,'Visit my GitHub')}</div>${pills(['!about','About me'],['!career','My experience'])}`);break
 case 'journal':show('The six seals','Quest log · '+owned.length+' / 6',`<p>Help Momo bring the northern lights to the island. Earn a seal in each place, then visit the sundial in the plaza.</p>
 <div class="v-gift"><button data-run="!gifts">${icon('key')} ${gift()?('Change gift · '+(gift()==='tracker'?'Tracker':'Scholar')):'Choose Momo’s gift'}</button><span>${owned.length} / 6</span></div>
 <div class="v-list log">${names.map(k=>entry('@'+k,list[k].name+' · '+list[k].seal,has(k)?'Seal earned':list[k].quest,has(k)?'check':k)).join('')}</div>
 ${pills(['!sundial',owned.length===6?'Visit the sundial':'Inspect the sundial','gold'],['!fieldwork','Science trips'],['report','My report'],['postcard','Postcard'])}
 <p class="v-small">${stamp.pages}/5 atlas pages · ${stamp.clues}/10 clues · ${stamp.museum.length}/8 museum finds · Saved in this browser</p>`);break
 case 'sundial':{
  if(state.solved){
   show('The sky remembers','Sundial · Keeper of the village',`<img class="v-wide-art" src="assets/starlit.webp" alt="Janavi’s village under northern lights">
   <p>You brought the stars home. The harbor is glowing, the lab is still awake and Momo has claimed the warmest spot by the fire.</p>
   ${pills(['night',state.night?'Return to daylight':'Bring out the stars','gold'],['report','My journey'],['postcard','Make a postcard'])}`)
  }else if(owned.length!==6){
   show('A sleeping sundial','The final lock · '+owned.length+' / 6',`<p>There are six spaces in the brass. Each seal fits a different place. Fill them all to light the island after dark.</p>
   <div class="v-charms">${names.map(k=>`<span title="${list[k].seal}" class="${has(k)?'won':''}">${icon(k)}</span>`).join('')}</div>${pills(['!journal','See the quests','gold'],['@'+names.find(k=>!has(k)),'Find a missing seal'])}`)
  }else show('One last question','Sundial · All seals collected',`<p>Janavi’s team has just shown off a new AI tool. Which sign would tell her it might last?</p>
   ${rows([['miss','A long list of sign-ups'],['light','Someone chooses it again on Monday'],['miss','Applause at the demo']])}<p class="v-reply" role="status"></p>${pills(['monday','Read the field note'])}`)
  break}
 case 'experiments':show('The test bench','Glasshouse · Choose an experiment',rows([
   ['judge','You vs. the AI judge','Score three ideas and compare your calls.'],
   ['office','Corporate Sabotage','Keep a rollout alive without losing your team.'],
   ['crunch','Can you hear a crunch?','Listen for a change in texture.'],
   ['aromas','One cupcake, ten aromas','Change the scent and test your expectations.'],
   ['bowl','The last spoonful','Start a real-time breakfast experiment.'],
   ['spoonful','Breakfast time machine','Jump ahead up to 15 minutes and taste again.']
  ].map(([id,t,s])=>[id,t,s,stamp.labs.includes(id==='bowl'?'spoonful':id)?'check':'lab']))+pills(['!science/1','Science behind the experiments']));break
 case 'projects':show('The project shelf','Workshop · Builds and tools',`<p>I built three AI tools for Railway. Try each one on the same fictional bakery, Sweet Crumbs.</p>${rows([
   ['scout','Scout','Choose evidence for a competitor briefing.',stamp.finds.includes('build-scout')?'check':'workshop'],
   ['sentinel','Sentinel','Play out the bakery’s response.',stamp.finds.includes('build-sentinel')?'check':'workshop'],
   ['snatch','Snatch','Create a campaign for the bakery.','workshop'],
   ['trail','Patagonia, offline','Replan a day when a hike runs long.','map'],
   ['!github','Inside j-stack','Three skills from my GitHub collection.','journal']
 ])}<div class="v-actions">${link(github,'All GitHub projects')}${button('!science/2','Science behind the projects')}${button('!research','Research projects')}</div>`);break
 case 'github':show('Inside j-stack','GitHub · My collection',`<p>I turned some of my recurring questions into reusable Claude skills.</p>${Science.render("journal")}<div class="v-list">${[...document.querySelectorAll('.snippets a')].map(a=>`<a class="v-listrow" target="_blank" rel="noopener" href="${a.href}">${icon('journal')}<span>${a.innerHTML}</span></a>`).join('')}</div><div class="v-actions">${link(github+'/j-stack','Browse the collection')}${button('!projects','Project shelf')}</div>`);break
 case 'research':show('What I’ve worked on','Observatory · Research and prototypes',`${pills(['!science','Science & sources','gold'])}<div class="v-list">${[...document.querySelectorAll('.library button')].map(b=>entry(b.dataset.open,b.textContent,stories[b.dataset.open]?.section||'','work')).join('')}</div>${pills(['!career','Experience'],['!projects','Earlier builds'])}`);break

 case 'career':{
  const r=roleTabs[n]||roleTabs[0],job=document.getElementById(r.getAttribute('aria-controls'))
  const rows=['General Mills','Scientific Chair','Mexico City','Earlier research']
  show('My experience','Observatory · Career journal',`<div class="v-tabs">${roleTabs.map((b,j)=>tab('!career/'+j,rows[j],r===b)).join('')}</div>
   <div class="v-career"><small>${r.querySelector('span').textContent} · ${job.querySelector('.meta').textContent}</small><h3>${job.querySelector('h3').innerHTML}</h3>
   ${[...job.querySelectorAll('p,h4')].map(e=>e.outerHTML).join('')}
   <div class="v-actions">${[...job.querySelectorAll('.links > *')].map(b=>b.href?link(b.href,b.textContent):button(b.dataset.open,b.textContent)).join('')}
   ${link(linkedin,'LinkedIn')}</div></div>`,'wide');break}
 case 'writing':show('Field notes','Cottage · From my notebook',rows([['monday','Who opens the tool on Monday?','AI at work','work'],['plan','A perfectly planned day, an hour late','On the trail','map'],['spoon','The last spoonful is a different test','Earlier research','lab']])+pills(['!about','Meet Janavi'],['!pack','Open the backpack','gold']));break
 case 'about':show('I’m Janavi.','About me',`<div class="v-bio"><img src="assets/laguna.webp" alt="Janavi looking over a mountain lake"><div>
 <p>I grew up in Bengaluru and live in Minneapolis. I studied genetics, then food science.</p>
 <p>At General Mills, I lead a team building ${button('evaluation','AI tools for food product design','inline')}. Outside work, I’m building ${button('trail','an offline trip planner','inline')} and ${button('momo','Momo’s Quest','inline')}, a game starring ${button('meet','my rescue husky mix','inline')}.</p>
 <p>If you’re working on AI for product design, building tools for hikers, or know a good trail for a long run in the woods, <a class="v-action inline" href="${linkedin}" rel="noopener noreferrer" target="_blank">I’d love to hear from you</a>.</p>
 </div></div>${pills(['!pack','Open the backpack','gold'],['!writing','Field notes'],['!career','My experience'],['!contact','Contact'])}`,'wide');break
 case 'pack':{
  const part=stamp.finds.includes('pack-1')
  if(has('cottage')){show('Packed for the trail','Curiosity seal · Earned',`<p>A folded map, a tennis ball and one well-worn pair of running shoes. You know us pretty well.</p>${pills(['!journal','Quest log','gold'],['fetch','Play fetch'],['!about','About Janavi'])}`);break}
  show('The trail backpack',part?'Second clasp · 2 of 2':'First clasp · 1 of 2',`<p>${part?'What did Janavi build so she could change her plans without cell service?':'In the woods, how does Janavi like to spend her time?'}</p>
   ${rows(part?[['pack-2','An offline trip planner'],['miss','A recipe book'],['miss','A photo filter']]:[['miss','Hunting for fossils'],['miss','Racing a drone'],['pack-1','Going for a long run']])}
   <p class="v-reply" role="status"></p>${pills(['!about','Look for a clue'])}`);break}
 case 'places':{
  const d=locations[placeIndex],loc=scenes[placeIndex]
  const src=loc.querySelector('img').src
  show('Places I carry','Harbor · Travel notes',`<div class="v-tabs">${scenes.map((s,j)=>tab('place/'+j,s.dataset.name.split(',')[0],j===placeIndex)).join('')}</div>
  <img class="v-wide-art" src="${src}" alt="${loc.querySelector('img').alt}"><div class="v-career"><h3>${d[0]}</h3><p>${d[1]}</p></div>
  ${pills(blockedGL?['sail','Travel with Momo','gold']:[trips.find(t=>t[4]===placeIndex)[0],'Play this science trip','gold'],[d[3]==='career'?'!career/2':d[3],d[2]],['favorite',stamp.favorite===loc.id?'Saved as favorite':'Save as favorite'])}`,'wide')
  break}
 }
}
function run(key,source){
 if(!key||play(key))return
 if(['cabinet','study','tinybot','chest'].includes(key)){
  mapMode(true)
  const pick=key==='cabinet'?'postcard':key==='tinybot'?'robot':key==='chest'?'drawer':null
  if(pick)room.querySelector('[data-find="'+pick+'"]')?.click()
  room.scrollTop=0
  return
 }
 if(key.startsWith('@'))return travel(key.slice(1))
 if(key.startsWith('!')){const [name,n]=key.slice(1).split('/');return folio(name,+n||0)}
 if(key.startsWith('place/'))return changePlace(+key.split('/')[1])
 if(key==='tracker'||key==='scholar')return chooseGift(key)
 if(key==='intro')return opening()
 if(key==='map'){if(onTitle||here)travel('home');mapMode(true);return}
 if(key==='start')return launch()
 if(key==='close')return hidePaper()
 if(key==='back')return goBack()
 if(key==='fetch')return fetch()
 if(key==='favorite'){Journey.record('favorite',scenes[placeIndex].id);return folio('places')}
 if(key==='sail'){showPlace(placeIndex);return open('momo',el('#run-here'))}
 if(key==='miss'){el('.v-reply').textContent=section==='pack'?'That clasp stayed shut. Try the clue in my story.':'The dial is still. What happened after the demo?';return}
 if(key==='pack-1'||key==='pack-2'){Journey.record('find',key);return folio('pack')}
 if(key==='night'||key==='light'){
  if(!state.solved&&seals().length!==6)return
  const first=!state.solved
  state.solved=true;state.night=first||!state.night;persist()
  travel('home');sky(state.night);syncHint();forest?.sync()
  notify(first?'Keeper of the village · The northern lights are yours':state.night?'Nightfall':'Daybreak')
  return
 }
 open(key,source)
}
function click(e){
 const a=e.target.closest('button,a')
 if(a){
  if(a.matches('.scene-link')){e.preventDefault();changePlace(3);return}
  if(a.matches('a')||a===musicKey)return
  if(!reader.open&&!onTitle&&a.dataset.run!=='intro')beginSound()
  const d=a.dataset
  if(d.folio)return run('!'+d.folio)
  if(d.suggest){prime(d.suggest);return here?travel(d.suggest):select(d.suggest)}
  if(d.site){prime(d.site);return select(d.site)}
  if(d.station!=null)return interact(+d.station)
  if(d.play)return open(d.play,a)
  if(d.run)return run(d.run,a)
  return
 }
 if(e.target===paper){hidePaper();return}
 if(waitInput()||!area.contains(e.target)||!rect)return
 const px=Math.max(6,Math.min(94,100*(e.clientX-rect.left)/rect.width))
 const py=Math.min(here?91:83,Math.max(here?66:14,100*(e.clientY-rect.top)/rect.height))
 if(here){
  if(e.clientY/innerHeight<.64)return interact(Math.min(2,Math.floor(px/33.34)))
 }else{
  let closest='',best=.96
  for(const k of names){
   const [bx,by]=list[k].spot.slice(tall.matches?2:0)
   const d=Math.hypot((px-bx)/(tall.matches?16:11),(py-by+(tall.matches?6:11))/(tall.matches?8:14))
   if(d<best){best=d;closest=k}
  }
  if(closest)return select(closest)
 }
 move([[px,py]])
}
root.addEventListener('click',click);paper.addEventListener('click',click)
const dirs={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right'}
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return
 const key=e.key.toLowerCase()
 if(e.key==='Escape'){
  if(!paper.hidden)goBack()
  else if(flat&&!blockedGL)mapMode(false)
  else if(onTitle)return
  else if(here)travel('home')
  else if(route.length)stop()
  else folio('menu')
  e.preventDefault();return
 }
 if(!paper.hidden){
  if(key==='tab'){
   const tabs=sheet.querySelectorAll('button:not([disabled]),a[href]')
   if((document.activeElement===tabs[0]||document.activeElement===el('#v-subject'))&&e.shiftKey){e.preventDefault();tabs[tabs.length-1]?.focus()}
   else if(document.activeElement===tabs[tabs.length-1]&&!e.shiftKey){e.preventDefault();tabs[0]?.focus()}
  }
  return
 }
 if(!e.repeat&&['j','m'].includes(key)){folio(key==='j'?'journal':'menu');return}
 if(onTitle){
   if(e.key==='Enter'&&[document.body,el('#summit-title')].includes(document.activeElement))launch()
   return
 }
 if(playing3()||here==='museum')return
 if(dirs[key]){e.preventDefault();if(!keys.size)stop();keys.add(dirs[key]);beginSound();startLoop()}
 if(key==='e'&&!e.repeat)closest()
})
addEventListener('keyup',e=>keys.delete(dirs[e.key.toLowerCase()]))
addEventListener('blur',stop)
addEventListener('resize',size)
tall.addEventListener('change',()=>{
 stop();drawMap()
 if(!here){x=50;y=tall.matches?50:54;prev=''}
 size();refresh()
})
addEventListener('popstate',sync)
addEventListener('hashchange',()=>{if(!routeId()&&!reader.open)sync()})
el('#companion-den')?.addEventListener('close',()=>{announce();paused()})
el('#story').addEventListener('click',e=>{
 const id=routeId()
 if(earlierBuilds.includes(id)&&e.target.closest('.mini button'))Journey.record('find','build-'+id)
})
el('#story').addEventListener('input',e=>{if(e.target.closest('.sentinel-demo'))Journey.record('find','build-sentinel')})
el('#v-menu').title='Menu and fast travel'
el('.skip').addEventListener('click',e=>{e.preventDefault();travel('work');folio('career')})
window.Village={play,supports3D:()=>!blockedGL,sync,refresh,place:changePlace,travel,modal,returnFromStory,fetch,gift,seals,night:()=>state.night,lit:()=>state.solved}
drawMap()
sky(state.night&&state.solved)
routeChange()
sync()
root.classList.add('v-ready')
window.VillageMotion(el('#v-weather'))
setInterval(()=>{if(!document.hidden)checkBowl()},1000)
})()

