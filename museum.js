/* Janavi’s study. The first three objects form a design prompt, in discovery order. */
window.Museum=(()=>{
 const items=[
  {
   id:'bag', title:'The market bag', place:'Mexico City', action:'Visit Mexico City', destination:'mexico-city',
   text:'I spent a year in Mexico City working in consumer research. “Quick breakfast” sounds like a simple brief. Try packing it for a stranger on a different commute, with different things already in their bag.',
   hint:['a market guide','someone carrying groceries','with one hand free'],
   box:[5,6,17,31,91,85]
  },
  {
   id:'postcard',title:'A Scottish postcard',place:'Scotland', action:'Explore Scotland',destination:'scotland',
   text:'I studied in Scotland for a while. Here I got to go back as a game designer. I gave Momo a castle, a puzzle in three windows and a very patient lake monster.',
   hint:['a walking tour','a student abroad','in an unfamiliar city'],
   box:[25,6,24,25,87,81]
  },
  {
   id:'robot',title:'The tiny robot',place:'Minneapolis', action:'Try judging the AI',story:'evaluation',
   text:'On a screen, an AI can say “I’m listening.” What would it take to believe a little robot was listening? I’m curious about the pause, the tilt of the head, and the moment a machine should stay quiet.',
   hint:['a pocket robot','a first-time robot owner','without using speech'],
   box:[83,5,12,20,86,84]
  },
  {
   id:'notebook',title:'A genetics notebook',place:'Iowa State',action:'See my kitchen study',story:'sensors',
   text:'I studied genetics before I found food science. Years later, putting sensors in kitchens gave me a question worthy of a margin note. Could measuring a habit change the habit itself?',
   hint:['a field notebook','a scientist taking notes','without using words'],
   box:[16,43,34,17,83,71]
  },
  {
   id:'prototype',title:'Still in pieces',place:'The workbench',action:'Build your own idea',story:'studio',
   text:'My favorite stage of a prototype is when it’s just finished enough for someone to disagree with it. A colleague can point at the screen and say, “I’d never do that.” Now I have a place to start.',
   hint:['an AI assistant','a product designer','using only paper and a pen'],
   box:[56,34,29,25,82,80]
  },
  {
   id:'boots',title:'Muddy trail shoes',place:'Patagonia',action:'Visit the trail',destination:'patagonia',
   text:'We moved our hike to Laguna de los Tres up a day. The next morning it rained. That’s my test for a good travel tool. Can I change a whole day’s plan while standing on a trail with no signal?',
   hint:['a route planner','a tired trail runner','without internet access'],
   box:[4,66,22,23,81,74]
  },
  {
   id:'collar',title:'Momo’s collar',place:'Home',action:'Meet the real Momo',story:'meet',
   text:'The star of my game is a white husky mix who loves meeting dogs, takes his time with new people and would rather walk the long way around a puddle. I respect a good design constraint.',
   hint:['a rainy-day game','someone walking a dog','on a rainy morning'],
   box:[30,67,20,18,83,83]
  },
  {
   id:'drawer',title:'The locked drawer',box:[70,64,26,17,82,69]
  }
 ]
 const listOf=s=>Array.isArray(s?.museum)?[...new Set(s.museum)].filter(id=>items.some(item=>item.id===id)):[]
 const picks=s=>listOf(s).filter(id=>id!=='drawer').slice(0,3).map(id=>items.find(item=>item.id===id))
 function prompt(s){
   const three=picks(s)
   return three.length===3?'Design '+three[0].hint[0]+' for '+three[1].hint[1]+' '+three[2].hint[2]+'.':''
 }
 const glyph=(key)=>{
   const shapes={
     spark:'M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2z',
     done:'M0 7h3v2h2v2h1V9h2V7h2V5h2V3h3v4h-2v2h-2v2H9v2H7v2H4v-2H2v-2H0z',
     lock:'M5 0h6v2h2v4h2v10H1V6h2V2h2zm0 6h6V2H5zm2 3h2v4H7z',
     key:'M2 2h6v2h2v3h6v5h-2v-2h-2v2h-2v-2H8v2H2v-2H0V4h2zm1 3v4h4V5z'
   }
   return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="'+shapes[key]+'"/></svg>'
 }
 // Pins stand on the bottom edge of the rug as each destination is visited.
 const pins=[
   ['patagonia','Patagonia','#80d6e9','M1 12l4-7 2 3 3-6 5 10z','M3.85 7l1.15-2 1.3 2.2L5 6.6zM8 6l2-4 2 4-2-1z'],
   ['minneapolis','Minneapolis','#e4bcff','M1 7h2v5H1zm3-3h3v8H4zm4 2h1V2h1v4h1v6H8zm4 2h3v4h-3z','M5 5h1v2H5zm4 2h1v2H9z'],
   ['bengaluru','Bengaluru','#ffb775','M3 5h3V3h1V1h2v2h1v2h3v2h1v2h-1v3H3V9H2V7h1z','M7 8h2v4H7zM4 8h1v2H4zm7 0h1v2h-1z'],
   ['mexico-city','Mexico City','#64e5ac','M7 3h2v9H7V9H4V7H3V4h2v3h2zm2 3h2V4h2v3h-1v1H9z','M7 1h2v2H7z'],
   ['scotland','Scotland','#ff93aa','M2 4h1v1h1V4h1v3h2V2h2v5h2V4h1v1h1V4h1v8H2z','M7 9h2v3H7zM4 7h1v2H4zm7 0h1v2h-1z']
 ]
 function pin([id,label,color,body,detail]){
  return '<svg hidden data-visit="'+id+'" role="img" aria-label="'+label+'" viewBox="0 0 16 16" shape-rendering="crispEdges"><title>'+label+'</title><path fill="#2f1c39" stroke="#ffd989" d="M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2z"/><path fill="'+color+'" d="'+body+'"/><path fill="#fff6d7" d="'+detail+'"/></svg>'
 }
 let root,view,active=-1,lastView='',state={}
 function mount(section){
   root=section
   root.setAttribute('aria-labelledby','museum-title')
   root.innerHTML=`<div class="site-width">
    <div class="ms-top"><h2 id="museum-title">A museum of <em>small things</em></h2>
    <p>Pick any three objects to unlock the desk drawer. The order matters.</p></div>
    <div class="ms-stage">
     <div class="ms-room" role="group" aria-label="Find eight objects in my study">
      <img loading="lazy" src="assets/room.webp" width="1586" height="992" alt="A wooden study with a notebook open by a lamp and the moon shining through the window.">
      <span class="ms-lamp" aria-hidden="true"></span>
      <span class="ms-signal" aria-hidden="true"></span>
      <span class="ms-glow" aria-hidden="true"></span>
      <span class="ms-stars" aria-hidden="true"></span>
      <div class="ms-pins">${pins.map(pin).join('')}</div>
      ${items.map(({id,box:[x,y,w,h,u,v]},i)=>`<button data-find="${id}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--pin-x:${u}%;--pin-y:${v}%;--delay:${i*.68}s" aria-controls="ms-reveal"><span></span></button>`).join('')}
     </div>
     <div class="ms-detail">
      <div class="ms-progress"><span class="ms-score"></span><span class="ms-meter" aria-hidden="true">${items.map(()=>'<i></i>').join('')}</span></div>
      <div id="ms-reveal" aria-live="polite" aria-atomic="true"></div>
      <div class="ms-nav"><button class="ms-action"></button><button class="ms-more"></button></div>
     </div>
    </div>
   </div>`
   view=root.querySelector('#ms-reveal')
   lastView='';active=-1
   root.querySelectorAll('[data-find]').forEach((button,i)=>{
     button.onclick=()=>select(i)
     button.onkeydown=e=>{
       if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return
       e.preventDefault()
       const next=e.key==='Home'?0:e.key==='End'?7:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+items.length)%items.length
       root.querySelectorAll('[data-find]')[next].focus({preventScroll:true})
     }
   })
   update(window.Journey.get())
 }
 function select(i){
   active=i
   const chosen=items[i]
   if((chosen.id!=='drawer'||prompt(state))&&!listOf(state).includes(chosen.id)){
     window.Journey.record('museum',chosen.id)
   }
   update(window.Journey.get())
 }
 function update(s){
   if(!root||!s)return
   state=s
   const seen=listOf(s),three=picks(s),question=prompt(s),unlocked=!!question
   const selected=items[active],drawer=selected?.id==='drawer'
   const robot=s.product||(s.stories||[]).some(id=>['evaluation','scout','sentinel','snatch','signals','frontier'].includes(id))
   const signature=[active,seen.join('|'),s.phase,!!s.labs?.length,!!robot,!!s.product,(s.places||[]).join('|')].join(':')
   if(lastView===signature)return
   lastView=signature
   root.dataset.light=s.phase||'dusk'
   root.classList.toggle('ms-lit',!!s.labs?.length)
   root.classList.toggle('ms-sentient',!!robot)
   root.classList.toggle('ms-heart',!!s.product)
   root.querySelectorAll('[data-visit]').forEach(el=>el.toggleAttribute('hidden',!(s.places||[]).includes(el.dataset.visit)))
   root.querySelector('.ms-score').textContent=seen.length+' of 8 found'
   root.querySelectorAll('.ms-meter i').forEach((el,i)=>el.classList.toggle('lit',i<seen.length))
   root.querySelectorAll('[data-find]').forEach((button,i)=>{
     const item=items[i],done=seen.includes(item.id),isDrawer=item.id==='drawer'
     const title=isDrawer&&unlocked?'The unlocked drawer':item.title
     const icon=done?'done':isDrawer?unlocked?'key':'lock':'spark'
     button.setAttribute('aria-label',title+(done?', found':''))
     button.title=title
     button.dataset.icon=icon
     button.setAttribute('aria-pressed',String(i===active))
     button.querySelector('span').innerHTML=glyph(icon)
   })
   let title='A key in three pieces',tag='A little puzzle'
   let text='There’s a story in everything on this desk. Choose something that catches your eye. Each of your first three finds adds a piece to the key.'
   let action='Start with the robot',intro=()=>select(2)
   if(!selected&&unlocked){
     title='Welcome back';tag='My study'
     text=seen.includes('drawer')?'Everything is right where you left it. Open the drawer to see the design challenge you made.':'You found the three pieces of the key. There’s a design challenge waiting in the drawer.'
     action='Open the drawer';intro=()=>select(7)
   }else if(drawer&&unlocked){
     tag='Your design challenge'
     title=question
     text='Your first find gave you the idea, your second the person and your third the constraint. I’d give it ten minutes and a sheet of paper. What would you sketch first?'
     action='Your report';intro=()=>window.Journey.go('report')
   }else if(drawer||!selected&&seen.length){
     tag=drawer?'The locked drawer':'Welcome back'
     title=['Three pieces to go','Two pieces to go','One piece to go'][three.length]
     text='Find '+(three.length===2?'one more object':three.length===1?'two more objects':'three objects')+' with a glowing star. Each one contributes a different part of your surprise.'
     action='Find a piece';intro=()=>select(items.findIndex(item=>!seen.includes(item.id)))
   }else if(selected){
     title=selected.title;tag=selected.place;text=selected.text;action=selected.action
     intro=()=>selected.destination?window.Journey.place(selected.destination):window.Journey.go(selected.story)
   }
   view.innerHTML=`<span class="ms-label">${tag}</span><h3${drawer&&unlocked?' class="ms-question"':''}>${title}</h3><p>${text}</p>`
   const button=root.querySelector('.ms-action'),more=root.querySelector('.ms-more')
   button.textContent=action;button.onclick=intro
   const ready=unlocked&&!drawer&&selected&&!seen.includes('drawer')
   const next=items.findIndex(item=>!seen.includes(item.id)&&item.id!=='drawer')
   more.hidden=!selected&&!seen.length
   more.textContent=ready?'Unlock drawer':next>=0?'Next object':'Look again'
   more.onclick=()=>select(ready?7:next>=0?next:(active+1)%items.length)
   if(next===-1&&!selected)more.hidden=true
   if((!selected||drawer)&&!unlocked)more.hidden=true
 }
 return {mount,update,prompt,items}
})()
