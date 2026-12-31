/* One local history ties the studio, field notes, museum and trail game together. */
window.Journey=(()=>{
 'use strict'
 const pages={
  mondaytest:['The Monday test','A decision in two moves','monday-test','work'],
  studio:['Invent a breakfast','Invention studio','invent','lab'],
  critic:['Teach the AI','A model you can train','teach','lab'],
  bowl:['The last spoonful','A real-time experiment','bowl','lab'],
  meet:['Meet the real Momo','Off the trail','meet-momo','quest'],
  report:['Your curiosity report','Your visit','report','souvenir']
 }
 const storeKey='janavi.journey.v2'
 const fresh=()=>({pets:0,returns:0,museum:[],places:[],stories:[],product:null,bowl:null,fetchBest:0,call:null,rating:null,model:null,favorite:null,finds:[]})
 const memory=()=>{
  const state=fresh()
  try{
   const a=JSON.parse(localStorage.getItem(storeKey))
   if(!a)return state
   for(const k of ['stories','places','museum','finds'])if(Array.isArray(a[k]))state[k]=a[k].filter(x=>typeof x==='string').slice(0,80)
   const landscapes=Array.from(document.querySelectorAll('.scenery'),el=>el.id)
   state.places=state.places.filter(id=>landscapes.includes(id))
   for(const k of ['pets','returns','fetchBest'])if(Number.isSafeInteger(a[k]))state[k]=Math.max(0,a[k])
   if(a.product?.choices?.length===4&&Array.isArray(a.product.choices)&&a.product.choices.every(i=>[0,1,2].includes(i)))state.product=Studio.concept(a.product.choices,a.product.decision==='Revise'?'Revise':'Prototype')
   if(Number.isFinite(a.bowl?.started)&&a.bowl.started<=Date.now()&&Date.now()-a.bowl.started<86400000&&typeof a.bowl.name==='string'&&/^[\w .’&-]{1,60}$/.test(a.bowl.name)&&(a.bowl.tasted==null||Number.isSafeInteger(a.bowl.tasted)&&a.bowl.tasted>=0))state.bowl=a.bowl
   if(a.call&&[0,1,2].includes(a.call.first)&&[0,1,2].includes(a.call.final))state.call=a.call
   if(Array.isArray(a.rating)&&a.rating.length===3&&a.rating.every(n=>Number.isInteger(n)&&n>0&&n<=5))state.rating=a.rating
   if(['world','village','aurora'].includes(a.favorite)||landscapes.includes(a.favorite))state.favorite=a.favorite
   if(a.model&&Array.isArray(a.model.labels)&&a.model.labels.length===4&&a.model.labels.every(x=>x===1||x===0)
     &&Number.isInteger(a.model.score)&&a.model.score>=0&&a.model.score<=100&&[null,'Revise','Prototype'].includes(a.model.verdict))state.model=a.model
  }catch{}
  return state
 }
 let data=memory(),ready=false,posterVisible=false,posterRevision=0,canStore=true,lastLook='',renderedProduct='',daypart='day',season='spring'
 const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{canStore=false}}
 const get=()=>{
  const [trails,stars,pins]=trailStats()
  return {...data,...atlasProgress(),elapsed:data.bowl?Math.max(0,Math.floor((Date.now()-data.bowl.started)/1000)):null,
    labs:[...completed],trails,stars,pins,phase:daypart,season}
 }
 function clock(){
   const d=new Date(),h=d.getHours()
   daypart=h<6||h>=20?'night':h>=17||h<8?'dusk':'day'
   season=['winter','spring','summer','fall'][Math.floor((d.getMonth()+1)%12/3)]
   if(document.body.dataset.phase!==daypart)document.body.dataset.phase=daypart
   if(document.body.dataset.season!==season)document.body.dataset.season=season
 }
 function record(k,v){
  const arr={story:'stories',place:'places',museum:'museum',find:'finds'}[k]
  if(arr){
   if(data[arr].includes(v))return
   data[arr].push(v)
  }else if(k==='pet')data.pets++
  else if(k==='fetch')data.fetchBest=Math.max(data.fetchBest,v)
  else if(k==='product'){
    if(data.product?.choices?.join()!==v.choices.join()){
     // A running trial keeps the old recipe until the visitor replaces it.
     data.model=null
     if(data.bowl?.tasted!=null)data.bowl=null
    }else if(data.model)data.model.verdict=v.decision
    data.product=v
  }else if(k in data)data[k]=v
  persist()
  if(ready)refresh()
 }
 const go=(id,from=document.activeElement)=>{
   if(!slugs[id])return
   visitStory(id,dialog.open?undefined:(from||document.body))
 }
 const leave=()=>{if(dialog.open)dialog.close()}
 const place=id=>{
  const n=scenes.findIndex(s=>s.id===id)
  if(n!==-1){if(window.Village)window.Village.place(n);else enterPort(n)}
 }
 const duration=seconds=>seconds>=3600?Math.floor(seconds/3600)+'h '+Math.floor(seconds/60)%60+'m':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 function track(){
  const bowl=$('#little-bowl')
  const elapsed=data.bowl?Math.max(0,Math.floor((Date.now()-data.bowl.started)/1000)):null
  bowl.hidden=elapsed===null||data.bowl.tasted!=null
  if(!bowl.hidden)bowl.querySelector('b').textContent=duration(elapsed)
 }
 function refresh(){
  const s=get()
  document.body.classList.toggle('has-journey',!!(s.call||s.product||s.places.length||s.museum.length||s.labs.length||s.model))
  $('#bench-progress').textContent=s.labs.length+' of 5 tried'
  const chosen=s.favorite===scenes[locationIndex].id
  $('#keep-place').setAttribute('aria-pressed',String(chosen))
  $('#keep-place').textContent=chosen?'★ Your favorite':'☆ Save as favorite'
  $('#lab-pour').textContent=s.bowl?'Check your bowl':'Pour a bowl'
  $('[data-open="mondaytest"]').lastChild.textContent=s.call?'Revisit your call':'Take the Monday test'
  const key=s.product?.choices?.join('')||'none'
  if(key!==renderedProduct){
   renderedProduct=key
   const c=all('.studio-sample canvas')
   c.forEach((el,i)=>Studio.paint(el,i===1&&s.product?s.product:Studio.designs[[1,0,2][i]]))
   if(s.product){
    $('#product-name').textContent=s.product.name
    $('#product-label').textContent='Your invention'
    $('#product-intro').textContent=s.product.test
    $('#studio-action').textContent='Revisit my idea'
   }
  }
  $('.studio-sample').setAttribute('aria-label',s.product?'Revisit '+s.product.name:'Design your own cereal package')
  const report=describe(s)
  $('#souvenir-summary').textContent=report.lines[0]+' '+(report.lines[1]||'Pick up an illustrated keepsake of your visit.')
  if(posterVisible)drawPoster(s,report)
  track()
  Museum.update(s);Companion.update(s);window.Village?.refresh(s)
 }
 function drawPoster(s,r){
   const key=JSON.stringify([r,s.labs,s.museum,s.stars,s.trails,s.pages,s.clues,s.places,s.product?.choices])
   if(key===lastLook)return
   lastLook=key
   const ticket=++posterRevision
   const card=document.createElement('canvas')
   Souvenir.paint(card,s,r).then(()=>{if(ticket===posterRevision) $('.souvenir-art').replaceChildren(card)}).catch(()=>{lastLook=''})
 }
 const choices=[
  ['Can AI recognize a good idea?','AI evaluation','feature-0','In a small independent pilot, I gave an AI and two people the same six examples. Which would they take to a decision meeting?','I compared two ways to judge readiness. The AI gave an average of 4.67 out of five. The people gave 3.17.','Even the humans agreed exactly only twice. I’d start by getting everyone to agree on one example that’s ready and one that needs work.','evaluation','Explore the pilot','judge','Try scoring a pitch'],
  ['Who comes back after the demo?','AI adoption','feature-1','A room full of enthusiastic people tells me very little about whether a tool will survive its first week.','I built Corporate Sabotage, a strategy game where getting an answer quickly can cost you the trust you need later.','I’d watch someone check the output. Time saved writing a draft can disappear when a colleague has to verify it.','mondaytest','Make the call','sabotage','Inside the game'],
  ['Can a team spot change early?','Competitive intelligence','bakery','A competitor starts hiring early-morning staff. Is a new shift coming, or just a busy week?','I built Scout to assemble the brief and Sentinel to play out competing responses. Try them on a fictional bakery.','An alert is most useful when it says what evidence would change the plan. A glowing review and a schedule announcement deserve different weight.','scout','Investigate clues','sentinel','Test a response'],
  ['Can a roomful of people become builders?','Learning by making','feature-2','I wanted people to leave a talk on AI with a first project of their own.','I made Cereal Kingdom, a 60-second multiplayer game, then built 24 hands-on challenges for AI Bingo.','A game got people playing together. The question I wanted them to take home was which small part of their own work they could rebuild.','frontier','Explore both games','office','Play a scenario'],
  ['Do we eat the way we remember?','Earlier research · General Mills & Curion','work-1','When I worked in sensory science, I wanted to compare what people remembered with what actually happened in the kitchen.','I co-authored a study pairing survey answers with sensors that measured how much product people used.','The two approaches led to the same recommendation. But did a sensor move the package onto the counter, where it was easier to reach?','sensors','Read the study','spoon','The last spoonful'],
  ['Can one cupcake taste ten ways?','Earlier research · Co-invention','feature-3','Could someone show us which strawberry flavor they meant without tasting ten different recipes?','I co-invented an approach to varying aroma while holding the food constant. The cupcake is an example from our published patent application.','It made me rethink the question. Asking someone to adjust a sample gives them another way to communicate what “fresher” means.','aroma','Read the proposal','aromas','Try the aroma lab']
 ]
 function questions(){
  const menu=$('#question-menu'),focus=$('#case-focus')
  menu.innerHTML=choices.map(([q],i)=>`<button aria-pressed="${i===0}" aria-controls="case-focus">${q}<i class="plus" aria-hidden="true"></i></button>`).join('')
  function select(i,jump){
   const [q,tag,img,a,b,c,key,link,second,more]=choices[i]
   const btn=menu.children[i]
   for(const el of menu.children)el.setAttribute('aria-pressed',String(btn===el))
   focus.innerHTML=`<button class="case-scene ${img==='bakery'?'case-bakery':''}" aria-label="Open the story behind ${q}" data-go="${key}"><img src="assets/${img}.webp" loading="lazy" alt=""></button>
    <div class="case-details"><span class="meta">${tag}</span><h3 tabindex="-1">${q}</h3>
    <p>${a}</p><p><b>${i===4?'What I studied':i===5?'What I proposed':i===0?'What I tested':'What I built'}</b> ${b}</p><p><b>What stayed with me</b> ${c}</p>
    <div class="links"><button class="pill solid" data-go="${key}">${link}</button><button class="under" data-go="${second}">${more}</button></div></div>`
   if(jump){
    record('find',key)
    if(matchMedia('(max-width:850px)').matches){focus.querySelector('h3').focus({preventScroll:true});focus.scrollIntoView({block:'start'})}
   }
  }
  Array.from(menu.children).forEach((btn,i)=>btn.onclick=()=>select(i,true))
  select(0,false)
 }
 function linkStory(id,root){
   const links={evaluation:['critic','Teach a model your criteria'],scout:['sentinel','Go to the simulation'],sentinel:['snatch','Turn this move into a campaign'],snatch:['studio','Design your own product'],sabotage:['office','Try the strategy game'],monday:['mondaytest','Take the Monday test'],frontier:['studio','Try building something'],aroma:['aromas','Adjust the aroma'],sensors:['bowl','Start a real-time test'],spoon:['bowl','Pour your own bowl'],trail:['momo','Play the trails'],plan:['trail','Try my planner'],voice:['judge','Test an AI judge'],signals:['evaluation','See my AI study']}
   const action=links[id]
   if(!action||id==='scout'||id==='sentinel')return
   root.querySelector('.next-read').insertAdjacentHTML('beforebegin',`<button class="pill solid story-action" data-go="${action[0]}">${action[1]}</button>`)
 }

 // The visitor changes the decision after seeing how the work is actually done.
 function monday(root){
   let round=data.call?2:0, first=data.call?.first,final=data.call?.final
   const starts=['Roll it out to everyone','Watch two people use it','Run another workshop']
   const evidence=[
    'By Friday, 80 people have an account. Only two bring the tool back into a real project. You sit in on their next review.',
    'One researcher finishes a first draft in ten minutes. A colleague puts the original customer interviews on a second screen. You stay to watch.',
    'Every attendee can make a draft by the end of the session. A week later, only two have used it again. You ask one to show you what comes next.'
   ]
   const ends=['Make the draft faster','Show the source for each claim','Measure weekly logins']
   const result=[
    'Even an instant draft leaves an hour of checking. I’d time the work all the way to a decision before optimizing the writing step.',
    'For the next pilot, I’d link each claim to the original quote, including the ones that disagree. Then I’d measure how long it takes to get to a decision.',
    'Logins can tell me who came back. I still need to know whether the draft made a colleague’s job harder. I’d measure review time alongside usage.'
   ]
   const followUp=['How long does it take to check a fast first draft?','Which claims can you trace back to evidence?','What would bring someone back for a second try?']
   function paint(focus){
    const last=round===2
    const titles=['It’s Friday. The AI demo went beautifully.','Monday tells a different story.','What would you measure next?']
    const text=[`<p>Your team built a tool that turns 200 customer comments into a one-page brief. Everyone at the demo wants access.</p><p><b>What’s your first move?</b></p>`,
      `<p>${evidence[first]}</p><p>Checking the AI’s claims takes an hour. One quote in particular is impossible to find.</p><p><b>You have one week to change one thing.</b></p>`,
      `<p class="decision-slip">${starts[first]}<br>${ends[final]}</p><p>${result[final]}</p><h3>My Monday test</h3><p>Give someone a tool on Friday. On Monday, see who reaches for it without a reminder. Then stay long enough to see what they do with the result.</p><p>Try it on a breakfast idea. <b>${followUp[final]}</b></p>`]
    root.innerHTML=`<div class="jt-layout"><figure class="jt-image"><img src="assets/${['feature-1','work-0','feature-0'][round]}.webp" alt=""><figcaption>${['Friday · The demo','Monday · The handoff','Next week · The experiment'][round]}</figcaption></figure>
    <div class="jt-copy"><span class="meta">${last?'My take':'Fictional scenario'}</span><h2 id="story-title" tabindex="-1">${titles[round]}</h2>${text[round]}
     ${last?`<div class="links"><button class="pill solid" data-go="studio">Test a product idea</button><button class="under" data-go="evaluation">See my AI study</button><button class="under" data-move="reset">Play again</button></div>`:
      `<div class="move-list">${(round?ends:starts).map((label,i)=>`<button data-move="${i}">${label}</button>`).join('')}</div>`}
    </div></div>`
    root.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>{
      const action=button.dataset.move
      if(action==='reset')round=0
      else if(!round){first=+action;round=1}
      else{final=+action;round=2;record('call',{first,final})}
      paint(true)
    })
    if(focus)top(root)
   }
   paint(false)
 }
 function top(root){root.scrollTop=0;root.querySelector('#story-title').focus({preventScroll:true})}

 // A deliberately small, inspectable model. Fit a logistic classifier on the four
 // choices, with one-hot features, L2 regularization, and no network or pretrained weights.
 function classify(cases,labels,target){
  const w=new Float64Array(13)
  const features=row=>[12,...row.map((x,i)=>i*3+x)]
  const sigmoid=x=>1/(1+Math.exp(-x))
  const score=x=>sigmoid(x.reduce((n,i)=>n+w[i],0))
  const training=cases.map(features)
  for(let n=0;n<120;n++){
   const update=Float64Array.from(w,x=>-.18*x)
   for(let i=0;i<training.length;i++){
    const e=labels[i]-score(training[i])
    for(const idx of training[i])update[idx]+=e
   }
   for(let j=0;j<w.length;j++)w[j]+=.23*update[j]
  }
  const output=score(features(target))
  return Math.round(output*100)
 }
 function critic(root){
   const base=data.product||Studio.designs[0]
   const target=base.choices
   const cases=[[0,1,0,2],[1,0,2,1],[2,1,2,0],[0,2,1,1]].map(row=>row.map((n,i)=>(n+target[i])%3))
   const labels=data.model?[...data.model.labels]:[]
   let verdict=data.model?.verdict,prior=null
   const buttons=`<div class="links"><button data-label="0" class="pill">Revise</button><button data-label="1" class="pill solid">Prototype</button></div>`
   const predict=()=>{
     let score=classify(cases,labels,target)
     return {score,call:score>50?'Prototype':score===50?'Too close to call':'Revise'}
   }
   function save(){const {score,call}=predict();record('model',{labels:[...labels],score,call,verdict:verdict??null})}
   function paint(focus=true){
     const n=labels.length,done=n===4,reviewed=done&&verdict!=null
     const p=done?base:Studio.concept(cases[n])
     let details
     if(done){
       const {score,call}=predict()
       const same=call===verdict
       details=`<span class="meta">${data.product?'Your saved product':'A new idea'} · Model result</span>
       <h2 id="story-title" tabindex="-1">${call}</h2><p>${p.name} · ${p.occasion} · ${p.twist}</p>
       <div class="vote-meter"><div><b>Revise</b><span>Model score ${score}/100</span><b>Prototype</b></div><div><i style="left:${score}%"></i></div></div>
       ${reviewed?`<p>${score===50?'The model is undecided. You chose '+verdict+'.':same?'You and the model agree on this one.':'You chose '+verdict+'. Your model went the other way.'} ${new Set(labels).size===1?'All four examples carry the same label. It has no contrasting example to learn from.':'How much of that call rests on a single example?'}</p>`:
       `<p><b>What’s your own call?</b> ${p.brief}</p>${buttons}`}
       <p class="jt-note">I used a tiny logistic regression model. It learned weights for occasion, texture, flavor and twist from four examples in your browser. The score shows which way it leans. It can’t predict success with shoppers.</p>
       <b>Change a label to retrain it</b>
       <div class="relabel">${cases.map((row,i)=>{const example=Studio.concept(row);return `<button data-flip="${i}"><span>${example.name} · ${example.occasion}</span><b>${labels[i]?'Prototype':'Revise'}</b></button>`}).join('')}</div>
       <div role="status" class="jt-change">${prior==null?'':`Previous score ${prior} · New score ${score}`}</div>
       <div class="links"><button class="pill solid" data-go="${data.product?'bowl':'studio'}">${data.product?'Test it in milk':'Invent your own'}</button><button class="under" data-go="report">Your report</button><button class="under" data-clear>Start over</button></div>`
     }else{
      details=`<span class="meta">Training example ${n+1} of 4</span>
      <h2 id="story-title" tabindex="-1">${n?'Would you build it?':'Teach a tiny AI.'}</h2>
      <p>${n?'Pick an action for this concept.':'Choose which ideas deserve a prototype. A small model will learn from your four decisions, then judge '+(data.product?'your saved design.':'an idea it hasn’t seen.')}</p>
      <div class="sample-brief"><b>${p.occasion}</b><p>${p.brief}</p><strong>${p.name}</strong>
      <p>${p.flavor} ${p.texture.toLowerCase()}. ${['The coating changes the color of milk.','Two textures in each handful.','One familiar texture with no extras.'][p.choices[3]]}</p></div>
      ${buttons}
      ${n?'<button class="under" data-undo>Undo last choice</button>':'<p class="jt-note">Your choices stay in this browser.</p>'}`
     }
     root.innerHTML=`<div class="jt-layout teaching"><figure><canvas aria-label="${p.name} cereal package" role="img"></canvas></figure><div class="jt-copy">${details}</div></div>`
     Studio.paint(root.querySelector('canvas'),p)
     root.querySelectorAll('[data-label]').forEach(btn=>btn.onclick=()=>{
       if(done)verdict=+btn.dataset.label?'Prototype':'Revise'
       else labels.push(+btn.dataset.label)
       if(labels.length===4){if(!done&&data.product)verdict=data.product.decision;save()}
       paint()
     })
     root.querySelectorAll('[data-flip]').forEach(btn=>btn.onclick=()=>{
       const i=+btn.dataset.flip
       prior=predict().score;labels[i]=1-labels[i];save()
       const before=root.scrollTop
       paint(false)
       root.scrollTop=before
       root.querySelectorAll('[data-flip]')[i].focus({preventScroll:true})
     })
     root.querySelector('[data-clear]')?.addEventListener('click',()=>{labels.length=0;verdict=null;prior=null;record('model',null);paint()})
     root.querySelector('[data-undo]')?.addEventListener('click',()=>{labels.pop();paint()})
     if(focus)top(root)
   }
   paint(false)
 }

 function modelCall(score){return score>50?'Prototype':score===50?'Undecided':'Revise'}
 function describe(s){
  const atOdds=s.model?.verdict&&s.model.score!==50&&s.model.verdict!==modelCall(s.model.score)
  const place=s.favorite||s.places.at(-1)||'world'
  const title=[
   ['The curious builder',s.product?5:0],
   ['The trail finder',s.places.length+2*s.trails],
   [atOdds?'The AI skeptic':s.model?'The AI trainer':'The AI reviewer',(s.rating?2:0)+(s.call?2:0)+(s.model?4:0)],
   ['The collector',s.museum.length],
   ['Momo’s teammate',Math.min(s.pets,4)+s.fetchBest*2+s.pages*2],
   ['The experimenter',s.labs.length+(s.bowl?.tasted!=null?3:0)],
   ['The curious guest',.5]
  ].sort((a,b)=>b[1]-a[1])[0][0]
  const lines=[]
  if(s.pages)lines.push(s.pages===5?'You brought every page of the lost atlas home.':'You recovered '+s.pages+(s.pages===1?' page':' pages')+' with Momo.')
  if(s.call)lines.push(['You put a tool in more hands.','You watched two people use a tool.','You gave a new tool another workshop.'][s.call.first])
  if(s.product)lines.push((s.product.decision==='Revise'?'You sent ':'You picked ')+s.product.name+(s.product.decision==='Revise'?' back for changes.':' for a prototype.'))
  if(s.model)lines.push(atOdds?'You and your model disagreed.':s.model.score===50?'Your four examples left the model undecided.':s.model.verdict?'Your model made the same call you did.':'You trained a model on four decisions.')
  if(s.bowl?.tasted!=null)lines.push('You came back for a second bite after '+duration(s.bowl.tasted)+'.')
  if(s.fetchBest===3)lines.push('You got Momo across three puzzles with dry paws.')
  else if(s.pets)lines.push(s.pets===1?'You found time to pet Momo.':'Momo got '+s.pets+' pats. He’s open to more.')
  if(s.museum.includes('drawer'))lines.push('You made a key from three discoveries.')
  if(s.trails)lines.push('You finished '+s.trails+(s.trails===1?' trail':' trails')+' with Momo.')
  if(s.rating)lines.push('You took on an AI judge across three pitches.')
  if(s.stories.includes('scout'))lines.push('You looked for clues at Sweet Crumbs.')
  if(s.stories.includes('snatch'))lines.push('You explored a campaign for Sweet Crumbs.')
  if(s.stories.includes('sentinel'))lines.push('You weighed a bakery’s first move.')
  if(s.labs.includes('crunch'))lines.push('You listened to a cracker for clues.')
  if(s.places.includes('scotland'))lines.push('You took a detour through Scotland.')
  if(s.stories.includes('evaluation'))lines.push('You looked behind the scores in my AI pilot.')
  if(!lines.length)lines.push(s.museum.length?'You found a keepsake in my study.':s.places.length?'You explored a place that shaped my story.':'Every visit starts with a question.')
  if(lines.length===1)lines.push(s.call?'What would you change on Tuesday?':'What would you try next?')
  if(lines.length>3&&['The collector','The trail finder','Momo’s teammate','The experimenter'].includes(title)){
   const relevant=lines.find(v=>v.match(({'The collector':/key/,'The trail finder':/trail|Scotland/,'Momo’s teammate':/pats|paws|pet Momo/,'The experimenter':/bite|cracker/})[title]))
   if(relevant&&!lines.slice(0,3).includes(relevant))lines.splice(2,0,relevant)
  }
  return {title,place,lines:lines.slice(0,3)}
 }
 function report(root){
   const s=get(),r=describe(s)
   const rural=readLocal('janavi.island.v1',{})||{}
   s.seals=window.Village?.seals().length??0
   r.place=s.favorite||(rural.solved&&rural.night?'aurora':'village')
   if(rural.solved){
    r.title='Keeper of the village'
    r.lines=['You earned all six seals and lit the island with Momo.',...r.lines].slice(0,3)
   }
   const clue=s.museum.includes('drawer')?Museum.prompt(s):''
   const found=s.call||s.product||s.places.length||s.model||s.museum.length||s.pets||s.labs.length
   const log=[
    s.call?['Monday test',['You chose faster drafting.','You asked for sources behind each claim.','You chose to track repeat usage.'][s.call.final],'mondaytest']:['The Monday test','Would you ship an AI tool after a great demo?','mondaytest'],
    s.product?['Your invention',s.product.name+' · '+s.product.decision,'studio']:['Invention studio','Design an idea and put it to a vote.','studio'],
    s.model?['Your model',modelCall(s.model.score)+' · '+s.model.score+'/100 toward a prototype. '+(s.model.verdict?'You chose to '+s.model.verdict.toLowerCase()+'.':'Try changing a label.'),'critic']:['Your own AI','Train a model with four examples.','critic'],
    ...(s.bowl?[['Bowl test',s.bowl.tasted==null?'Your cereal is still in milk.':'Time between bites · '+duration(s.bowl.tasted),'bowl']]:[]),
    ...(s.rating?[['AI judge','Your scores · '+s.rating.join(' / '),'judge']]:[]),
    ['Momo’s Quest',s.pages+' / 5 pages · '+s.clues+' / 10 clues · '+s.trails+' bonus trails','momo']
   ]
   root.innerHTML=`<div class="jt-layout journal">
     <div class="r-card"><canvas width="900" height="1100" role="img" aria-label="Your illustrated souvenir"></canvas>
      <div class="report-tools">
       <label>Landscape<select id="report-place"><option value="village">Janavi’s village</option>${rural.solved?'<option value="aurora">Northern lights</option>':''}<option value="world">Sky islands</option>${scenes.map(el=>`<option value="${el.id}">${el.dataset.name.split(',')[0]}</option>`).join('')}</select></label>
       <a hidden download="my-curiosity-report.png" class="pill solid">Save PNG</a><span class="r-pending" role="status">Drawing…</span>
      </div>
     </div>
     <div class="jt-copy"><span class="meta">Your curiosity report · ${s.seals} / 6 seals</span><h2 id="story-title">${r.title}</h2>
      <p>${r.lines.join(' ')}</p>
      <p class="jt-note">${found?'A playful snapshot of your choices.':'Play an experiment or explore a trail to make this card yours.'} ${canStore?'Progress stays in this browser.':'Progress lasts until you leave this page.'}</p>
      ${clue?`<div class="decision-slip"><b>From your secret drawer</b><br>${clue}</div>`:''}
      <div class="r-log">${log.map(([label,item,key])=>`<button data-go="${key}"><b>${label}</b><span>${item}</span></button>`).join('')}</div>
      <div class="links"><button class="under" data-to="museum">${s.museum.length} of 8 museum finds</button><button class="under" data-go="postcard">Make a postcard</button></div>
      <details class="forget"><summary>Manage my visit</summary><p>This clears your village journey, decisions, lab progress, favorite places and museum finds. Your Lost Atlas and bonus trail saves stay here, including any Harbor seal you’ve earned.</p><button class="under" id="erase-visit">Clear this visit</button></details>
     </div></div>`
   const select=$('#report-place'),canvas=root.querySelector('canvas'),download=root.querySelector('[download]'),status=root.querySelector('.r-pending')
   let pending=0
   select.value=r.place
   async function paint(){
    const run=++pending;download.hidden=true;status.hidden=false
    try{
     await Souvenir.paint(canvas,s,{...r,place:select.value})
     if(run!==pending||!canvas.isConnected)return
     download.href=canvas.toDataURL('image/png');download.hidden=false;status.hidden=true
    }catch{status.textContent='Couldn’t draw that scene. Pick a different landscape.'}
   }
   select.onchange=()=>{record('favorite',select.value);paint()};paint()
   $('#erase-visit').onclick=()=>{
    data=fresh();persist()
    try{localStorage.removeItem('janavi.island.v1')}catch{}
    try{localStorage.removeItem('janavi.lab');localStorage.removeItem('janavi.wags')}catch{}
    location.reload()
   }
 }
 function afterLeaving(fn){
  if(history.state?.fromSite)window.addEventListener('popstate',fn,{once:true})
  else dialog.addEventListener('close',fn,{once:true})
  leave()
 }
 function meet(root){
  root.innerHTML=`<div class="jt-layout real-friend">
   <figure class="jt-image"><img src="assets/real-momo.webp" alt="Momo, a white husky mix, smiling on a wooden footbridge."><figcaption>Momo, in real life</figcaption></figure>
   <div class="jt-copy"><span class="meta">My walking partner</span><h2 id="story-title">Meet <em>Momo.</em></h2>
    <p>My rescue husky mix loves other dogs. People take a little longer. If you meet him on a walk, give him a minute to decide you’re interesting.</p>
    <p>I let him ride a lake monster in Scotland. In real life, he’d much rather take the bridge. That’s why there’s a dry route through every game of fetch.</p>
    <div class="links"><button data-fetch class="pill solid">Play fetch</button><button class="under" data-go="momo">Play Momo’s Quest</button></div></div></div>`
  root.querySelector('[data-fetch]').onclick=()=>{
   afterLeaving(()=>requestAnimationFrame(()=>window.Village.fetch()))
  }
 }
 function render(id,root){({mondaytest:monday,studio:Studio.mount,critic,bowl:Bowl.mount,report,meet})[id](root)}
 function sky(t,px,star){
   const color={winter:'#fbfcff',spring:'#ffd7df',summer:'#ffff86',fall:'#fb9c45'}[season]
   for(let i=0;i<28;i++){
    const p=(t*(.045+i%5*.005)+.137*i)%1
    const x=445+(i*267%388)+14*Math.sin(p*5+i)
    const y=14+p*415
    px(x,y,i%3?1:2,2,color,Math.sin(p*Math.PI)*.85)
    if(i%3===0)px(x+1,y+1,2,1,color,.8)
   }
   if(daypart==='night')for(let i=0;i<40;i++)star(405+i*217%410,9+i*47%153,(.6+.34*Math.sin(i+t*1.1)),1)
   const pass=(t+data.returns*11)%50
   if(pass<4){
    for(let j=0;j<28;j++)px(532+pass*78-j,18+pass*27-j*.34,2,1,'#fff9b2',(1-j/28)*Math.sin(pass*.785))
   }
   if(data.call||data.product)star(587,79,.72+.23*Math.sin(t*3),4,'#ffdc72')
 }
 function init(){
  clock()
  try{
   if(localStorage.getItem(storeKey)&&!sessionStorage.getItem('janavi.here'))data.returns++
   sessionStorage.setItem('janavi.here','1')
  }catch{}
  persist()
  if(location.hash==='#chapter')record('place',scenes[locationIndex].id)
  questions()
  Museum.mount($('#museum'));Companion.mount()
  ready=true
  const refreshScene=()=>{
   const favorite=data.favorite===scenes[locationIndex].id
   $('#keep-place').textContent=favorite?'★ Your favorite':'☆ Save as favorite'
   $('#keep-place').setAttribute('aria-pressed',String(favorite))
  }
  new MutationObserver(refreshScene).observe($('#place span'),{childList:true})
  $('#keep-place').onclick=()=>{
    const id=scenes[locationIndex].id
    record('place',id)
    record('favorite',data.favorite===id?null:id)
   }
  new IntersectionObserver(([e])=>{if(e.isIntersecting)record('place',scenes[locationIndex].id)},{threshold:.4}).observe($('#chapter'))
  new IntersectionObserver(([e])=>{posterVisible=e.isIntersecting;if(posterVisible)refresh()},{rootMargin:'320px'}).observe($('.souvenir-art'))
  addEventListener('experiment',()=>refresh())
  document.addEventListener('click',e=>{
   const el=e.target.closest('[data-go],[data-to]')
   if(!el)return
   if(el.dataset.go)go(el.dataset.go,el)
   else{
    afterLeaving(()=>window.Village.travel(el.dataset.to))
   }
  })
  if(!new URL(location.href).searchParams.has('opening')&&daypart==='night'&&data.returns>0)setCover('midnight')
  refresh()
  setInterval(()=>{if(!document.hidden){clock();track()}},1000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){clock();refresh()}})
 }
 return {classify,init,pages,get,record,go,place,leave,render,linkStory,refresh,sky}
})()

