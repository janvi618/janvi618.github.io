export const regions=[
 {name:'Minneapolis',id:'minneapolis',guide:'June',job:'Park ranger',trial:'The River Signal',gift:'Brass compass',season:'Stone Arch Bridge',role:'The first signal',
 spots:[[13,63,'Field tent'],[86,65,'Park bench']],keeper:[36,67],
 intro:'An owl flew off with your page, Momo. I can hear her radio tag from the riverbank. Open both locks and we can use the tracking aerials.',
 challenge:'Find the owl’s tree using two radio signals. Start at the radio on the river path.',
 clues:[
 ["A muddy collar","The tag reads “Momo”. A white husky mix who loves other dogs and will take the long way around a puddle. The river path has a bridge for a reason."],
 ["Friday’s memo","Janavi leads AI innovation in product design at General Mills. She watches what happens on Monday. Who opens the new tool without being asked?"]
 ],
 quiz:[
 ['Which route would Momo prefer?', ['A swim across the river','The long dry bridge','A shortcut through puddles'],1],
 ['What does Janavi look for after a great AI demo?',['Who uses it again on Monday','How many slides it took','How many people applauded'],0]
 ],
 finish:'A page floats down from the maple. On the back is a sketch of a long, low ripple in a Scottish loch.'},
 {name:'Scotland',id:'scotland',guide:'Ewan',job:'Keeper of the lights',trial:'Traces in the Loch',gift:'Glass prism',season:'The northern loch',role:'Light across the water',
 spots:[[10,58,'Telescope'],[89,59,'Writing desk']],keeper:[66,64],
 intro:'Something moved under the water by the keep. I have the readings, Momo. Help me decide what I can honestly write on this page.',
 challenge:'Compare the three bays with a control, raise two flags and carry the evidence to the beacon.',
 clues:[
 ['A fogged lens','You can see a castle in the glass. Someone drew a lake monster in the margin. In Janavi’s original game, Momo rides that patient creature across the loch.'],
 ['Postcard from a student','A folded postcard sits inside a textbook. Janavi spent part of her studies in Scotland. In the margin, someone has drawn three tiny bays.']
 ],
 quiz:[
 ['In Momo’s original game, what carries him across the loch?', ['A sailboat','A floating book','A lake monster'],2],
 ['What first brought Janavi to Scotland?', ['A hiking race','Her studies','A market research job'],1]
 ],finish:'Ewan draws a silver eel in the margin. His glass prism casts the colors of a Mexico City market across the next page.'},
 {name:'Mexico City',id:'mexico-city',guide:'Inés',job:'Market baker',trial:'A Market in Balance',gift:'Woven satchel',season:'Bellas Artes rooftop',role:'The morning market',
 spots:[[13,68,'Fruit cart'],[91,65,'Blue door']],keeper:[41,70],
 intro:'The wind dropped a page into my basket. Help me pack this order before the morning rush and I’ll trade it back. I need to check whose notes these are first.',
 challenge:'Walk the stalls and pack five items for Inés. Bring the order back to the Mercado.',
 clues:[
 ['Woven market bag','A note from Janavi’s consumer research in Mexico City asks what a quick breakfast means to someone with one free hand on a crowded commute.'],
 ['The baker’s calendar','Twelve little suns, one for each month. Janavi lived in Mexico City for a year, working in research with Equity Packaging LATAM.']
 ],
 quiz:[
 ['What everyday meal was Janavi thinking about in these notes?', ['A quick breakfast','A midnight snack','A holiday dinner'],0],
 ['How long did Janavi live in Mexico City?', ['A month','Three years','One year'],2]
 ],finish:'The basket settles. A pressed purple blossom slips from the page. Even after all those miles, Momo remembers the scent.'},
 {name:'Bengaluru',id:'bengaluru',guide:'Ravi',job:'Garden keeper',trial:'The Shade Survey',gift:'Jacaranda seed',season:'Cubbon Park',role:'A cooler walk',
 spots:[[11,63,'Tea stall'],[89,66,'Garden gate']],keeper:[62,67],
 intro:'Momo, have you been hopping between patches of shade? I have room for two more trees. Let’s find the best spots for them.',
 challenge:'Measure the paving in sun and shade. Plant two trees to shade four stretches of path.',
 clues:[
 ['Old notebook','Tiny double helices cover the page. Janavi studied genetics before she moved into food science. There is a tea ring over the word “genes”.'],
 ['A note under a stone','“This is where I grew up.” A purple blossom marks Bengaluru on the map. A second note puts her current home in Minneapolis.']
 ],
 quiz:[
 ['What did Janavi study before food science?', ['Architecture','Astronomy','Genetics'],2],
 ['Which city did Janavi grow up in?', ['Bengaluru','Minneapolis','Mexico City'],0]
 ],finish:'Jacaranda petals settle on the cool path. Among them lies a page with a trail to a glacier in Patagonia.'},
 {name:'Patagonia',id:'patagonia',guide:'Luz',job:'Mountain guide',trial:'Sun on the Ice',gift:'Summit lantern',season:'Laguna de los Tres',role:'The way home',
 spots:[[16,59,'Base camp'],[89,60,'Summit cairn']],keeper:[35,67],
 intro:'The last page is frozen in the ice, Momo. I’ve set out a pail and three light gauges. Which way do we go?',
 challenge:'Predict which surface will melt fastest. Take three readings, run the sun dial and bring the pail to Luz.',
 clues:[
 ['The rain log','The hike to Laguna de los Tres moved one day earlier. Rain came the very next morning. Sometimes the right thing to do with a careful plan is to change it.'],
 ['A smudged itinerary','Janavi built a trip planner that works offline. If a long hike ends late, the rest of that day can shift. Tomorrow’s first stop stays exactly where it was.']
 ],
 quiz:[
 ['What did Janavi change before the rain arrived?', ['She waited a week','She hiked a day earlier','She cancelled the climb'],1],
 ['When a hike runs late, what can her planner move?', ['Every day of the trip','Only tomorrow’s start','The rest of that day'],2]
 ],finish:'On the far shore, Janavi is waiting. Your bag is full of paper, petals and a little mud. One shake and the five pages fall into place.'}
]

import {trail} from './trails.js?v=chase'

const saveKey='janavi.atlas.v1',scoresKey='janavi.momo.quest.v1',scarfKey='janavi.momo.scarf'
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const bits=n=>n.toString(2).replaceAll('0','').length
const sum=masks=>masks.reduce((a,b)=>a+bits(b),0)
const order=[0,4,3,1,2]
const neckwear=['Classic','Maple','Orchid','Glacier','Marigold','Highland','Aurora']
export function makeAtlas({board,api,startTrial,classic,walk,travel,mark,sync}){
 const start=read(saveKey,{})
 const masks=a=>regions.map((r,j)=>(a?.[j]||0)&3)
 const s={won:Math.min(5,Math.max(0,start.won|0)),bonus:start.bonus&31,found:masks(start.found),answers:masks(start.answers)}
 let i=Math.max(0,Math.min(4,s.won,start.current|0)),r=regions[i],stored=true
 const scores=read(scoresKey,[])
 const records=regions.map((_,j)=>typeof scores?.[j]==='object'&&scores[j]||{})
 const xp=()=>sum(s.found)*5+sum(s.answers)*10+s.won*40+bits(s.bonus)*20
 const status=()=>s.won+'/5 pages · '+xp()+' XP'+(stored?'':' · Session only')
 const save=()=>{
  s.role=window.Village.gift()||'tracker';s.current=i
  try{localStorage.setItem(saveKey,JSON.stringify(s))}catch{stored=false}
  window.Journey.refresh()
  sync()
 }
 const to=j=>{board.close();walk(j)}
 const back=()=>{board.close();api.travel('harbor')}
 function say(title,text,buttons,info=status()){
  board.open(c=>c.ui({title,text,status:info,buttons}),false,'The Lost Atlas   /   '+r.name)
 }
 function clue(j){
  const fresh=!(s.found[i]&(1<<j))
  s.found[i]|=1<<j;save()
  const [title,text]=r.clues[j],other=1-j
  const buttons=[['Visit '+r.guide,()=>to(2),'primary'],['Find '+r.spots[other][2],()=>to(other)],['Keep walking',board.close]]
  if(s.answers[i]===3)buttons[0]=['Go to the challenge',()=>to(3),'primary']
  say(title,text,buttons,r.spots[j][2]+(fresh?' · +5 XP':'')+' · '+status())
 }
 function quiz(note=''){
  if(s.answers[i]===3)return ready()
  const j=(s.answers[i]&1)?1:0,[question,options,answer]=r.quiz[j]
  const skip=window.Village.gift()==='scholar'?(answer+1)%3:-1
  const buttons=options.map((label,n)=>[label,()=>{
   if(n!==answer)return quiz('Try again. The '+r.spots[j][2].toLowerCase()+' holds a clue. ')
   s.answers[i]|=1<<j;save();quiz('First lock open! +10 XP. ')
  }]).filter((_,n)=>n!==skip)
  buttons.push(['Look for a clue',()=>to(j)])
  say(r.guide+' · Lock '+(j+1)+' of 2',note+question,buttons,status()+(skip>=0?' · Scholar':''))
 }
 function keeper(){
  if(s.answers[i]===3)return ready()
  say(r.guide+' · '+r.job,r.intro,[['Try the locks',()=>quiz(),'primary'],...r.spots.map((a,j)=>[a[2]+(s.found[i]&(1<<j)?' ✓':''),()=>to(j)])])
 }
 function ready(){
  if(s.won>i)return chapter(false)
  say('Both locks open',r.challenge,[['Walk to '+r.trial,()=>to(3),'primary'],['Explore',board.close]])
 }
 function trial(){
  if(s.answers[i]!==3)return say(r.trial,'The mechanism needs two keys. Ask '+r.guide+' to test what you know, or search both sides of the path for clues.',[['Visit '+r.guide,()=>to(2),'primary'],...r.spots.map((a,j)=>[a[2],()=>to(j)])])
  startTrial(i,()=>{
   const fresh=s.won===i
   s.won=Math.max(s.won,i+1);save();chapter(fresh)
  })
 }
 function chapter(fresh){
  const buttons=i<4?[[ 'Sail to '+regions[i+1].name,()=>travel(i+1),'primary']]:[['Return to Harbor',back,'primary']]
  buttons.push([s.bonus&(1<<i)?'Replay bonus trail':'Run bonus trail',bonus],['Replay challenge',trial],['Travel log',map])
  if(i!==2)buttons.push(['Original puzzle',()=>classic(i,()=>chapter(false))])
  say((fresh?'Page restored · ':'')+r.gift,r.finish,buttons,(fresh?'+40 XP · ':'')+status())
 }
 function bonus(){
  if(i>=s.won)return
  board.open(c=>trail(i,{...c,win({stars,pin,score,perfect}){
   const n=order[i],prev=records[n],first=!(s.bonus&(1<<i))
   records[n]={...prev,stars:Math.max(prev.stars||0,stars),pin:!!(pin||prev.pin),score:Math.max(prev.score||0,score),cleared:true,perfect:!!(prev.perfect||perfect)}
   write(scoresKey,records);s.bonus|=1<<i
   const all=records.every(a=>a.pin)
   if(first||all&&!prev.pin)write(scarfKey,all?6:n+1)
   save()
   say('Trail complete · '+'★'.repeat(stars)+'☆'.repeat(3-stars),(pin?'Pin collected! ':'Try again for the hidden pin. ')+(all?'All five pins unlocked the Aurora scarf.':neckwear[n+1]+' scarf unlocked. Collect all five pins to earn the Aurora scarf.'),[['Next stop',()=>chapter(false),'primary'],['Play again',bonus],['Scarves',closet],['Explore',board.close]],(first?'+20 XP · ':'')+status())
  }}),'run',r.name+'  /  Bonus trail')
 }
 function closet(){
  const selected=read(scarfKey,0)
  say('Momo’s scarves','Complete each bonus trail to unlock a new scarf. Collect five pins for Aurora.',[...neckwear.map((name,j)=>[name+(j===selected?' ✓':''),()=>{write(scarfKey,j);sync();board.close()},j===selected?'primary':'']).filter((_,j)=>!j||records[j-1]?.cleared||j===6&&records.every(a=>a.pin)),['Travel log',map]])
 }
 function map(){
  const actions=regions.map((a,j)=>[a.name+(s.won>j?' ✓':''),j<=s.won?()=>j===i?guide():travel(j):null,j===i?'primary':''])
  actions.push(['Science trips',()=>{board.close();api.run('!fieldwork')}])
  say('The Lost Atlas',s.won<5?'Restore each page to open the next route. Choose '+r.name+' to follow a clue or visit the challenge.':'All five pages restored. Return to any chapter to hunt for missing pins.',[...actions,['Scarves',closet],['Harbor',back]],status()+' · '+records.filter(a=>a.pin).length+'/5 pins')
 }
 function objective(){
  if(s.won>i)return [3,'Page restored. Visit the trail or sail on.']
  if(s.answers[i]===3)return [3,'Try '+r.trial+'.']
  if(s.found[i]!==3){
   const j=s.found[i]&1?1:0
   return [j,'Search the '+r.spots[j][2].toLowerCase()+' for a clue.']
  }
  return [2,'Answer '+r.guide+'’s two questions.']
 }
 function guide(){
  const actions=[]
  if(s.won>i){
   if(i<4)actions.push(['Sail to '+regions[i+1].name,()=>travel(i+1),'primary'])
   actions.push(['Bonus trail',bonus],['Replay challenge',()=>to(3)])
  }else if(s.answers[i]===3)actions.push(['Go to challenge',()=>to(3),'primary'])
  else actions.push(['Visit '+r.guide,()=>to(2),'primary'])
  actions.push(...r.spots.map((a,j)=>[a[2]+(s.found[i]&(1<<j)?' ✓':''),()=>to(j)]),['Travel log',map])
  say(r.name+' · '+r.role,(i===0&&!s.won&&!s.found[i]?'A gust scattered five pages of Janavi’s atlas. Help Momo bring them home. ':'')+objective()[1]+' Choose a destination to walk there or explore on your own.',actions)
 }
 function enter(j){
  i=j;r=regions[i]
  mark(r.spots[0][2],-9,-4,3,()=>clue(0),'object',3.8,{x:-9,z:-1.55})
  mark(r.spots[1][2],9,-4,3,()=>clue(1),'object',3.8,{x:9,z:-1.55})
  mark(r.guide,0,0,2.5,keeper,'person',3.65,{x:0,z:2.35})
  mark(r.trial,0,-13,4.2,trial,'object',4.2,{x:0,z:-9.7})
  mark('Harbor',0,18,3,back,'exit',3.4,{x:0,z:15.25})
  window.Journey.record('place',r.id);save()
 }
 return {enter,map,guide,trial,readyFor(j){return j===s.won&&s.answers[j]===3},get current(){return i},get name(){return r.name},sync(spots){
  const [n,line]=objective()
  spots.forEach((a,j)=>{
   a.el.classList.toggle('earned',!![s.found[i]&1,s.found[i]&2,s.answers[i]===3,s.won>i][j])
   a.el.classList.toggle('tracked',n===j)
  })
  return [r.name+' · '+s.won+'/5 pages',line,bits(s.found[i])+'/2']
 }}
}
