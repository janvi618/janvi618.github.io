// Portfolio recreations. All evidence, economics and copy below are fictional.
// No API calls, visitor storage or access to the original applications.
const Bakery=(()=>{
 const entries={
  scout:{
   section:'Competitive research',title:'Scout',
   body:`<p>I built Scout to read public sources, rank competitor news and write a morning brief. The part I care about most is knowing when the evidence is thin.</p>
    <div class="mini scout-demo">
     <span class="meta">Recreated demo · Fictional data</span>
     <h3>Is the bakery across the street changing its hours?</h3>
     <p>Pick the sources you’d trust for the Sweet Crumbs briefing. Watch how the conclusion changes.</p>
     <div class="clue-list" role="group" aria-label="Include sources in the brief">
      <button aria-pressed="false"><b>Customer review</b>“Saw the lights on at 5 this morning!”</button>
      <button aria-pressed="false"><b>Job posting</b>“Counter staff needed from 5:30 a.m. on weekdays.”</button>
      <button aria-pressed="false"><b>Bakery newsletter</b>“Next week only, doors open at 6 instead of 8, Monday to Friday.”</button>
     </div>
     <div class="brief-output" role="status" aria-atomic="true"></div>
    </div>
    <p class="built-in">I used Next.js, FastAPI and PostgreSQL so readers could ask follow-up questions about the stories in their brief.</p>`
  },
  sentinel:{
   section:'Strategy simulation',title:'Sentinel',
   body:`<p>Once I had a briefing, I wanted to ask “What if we’re wrong?” I built Sentinel to have AI agents play both sides of a market move and identify what would change the decision.</p>
    <div class="mini sentinel-demo">
     <span class="meta">Recreated demo · Fictional data</span>
     <h3>Your rival is testing a 6 a.m. opening for one week.</h3>
     <p>How should Sweet Crumbs compete for commuters? Pick a move, then adjust demand to see where it pays off.</p>
     <div class="demo-switch" role="group" aria-label="Choose your response">
      <button>Open at 6</button><button>Take preorders</button><button>Offer a bundle</button>
     </div>
     <div class="turn" aria-live="polite"></div>
     <div class="forecast"><label for="extra-sales">Extra orders a day</label><output for="extra-sales"></output></div>
     <input id="extra-sales" type="range" min="0" max="50" step="1" value="20">
     <div class="impact" role="status" aria-atomic="true"></div>
    </div>
    <p class="built-in">The original ran on Railway. I used a FastAPI service for the simulations and a Next.js interface for reviewing the competing plans.</p>`
  },
  snatch:{
   section:'Brand & campaign design',title:'Snatch',
   body:`<p>I built Snatch to study a website’s colors, typography and voice, then draft social posts with matching artwork. One early test was a bakery. Here’s a little of what that looked like.</p>
    <div class="mini snatch-demo">
     <span class="meta">Recreated demo · Sample copy</span>
     <h3>Give Sweet Crumbs a voice.</h3>
     <p>Choose a style for the bakery’s website and a morning offer to promote.</p>
     <div class="demo-switch" role="group" aria-label="Brand style">
      <button>Neighborly</button><button>Playful</button><button>Elegant</button>
     </div>
     <div class="poster" aria-live="polite" aria-atomic="true"></div>
     <div class="demo-switch" role="group" aria-label="Morning offer">
      <button>Early hours</button><button>Preorders</button><button>Bundle</button>
     </div>
    </div>
    <p class="built-in">In the original app I used React and TypeScript, Claude for brand analysis and GPT Image for campaign visuals. These examples use prewritten copy and illustrations.</p>`
  }
 }
 const reports=[
  ['Waiting for evidence','Choose one or more sources above to write the first line of the brief.'],
  ['Unconfirmed','Someone was there at 5. Bakers often arrive before the doors open. Check the posted hours.'],
  ['Worth checking','The bakery is hiring for an early shift at the counter. The ad doesn’t say when customers can come in.'],
  ['A possible early opening','The lights and the hiring ad point to activity before 6. Both could be explained by morning prep. Look for a direct announcement.'],
  ['One week confirmed','The bakery announced a 6 a.m. weekday opening next week. Check again on Friday before making a permanent change.'],
  ['One week confirmed','The newsletter confirms 6 a.m. next week. Seeing the lights at 5 doesn’t mean customers can order then.'],
  ['Staffing fits the plan','The bakery announced a one-week trial at 6 a.m. Hiring for 5:30 makes sense, but it doesn’t prove the change will last.'],
  ['One week confirmed, longer hours still uncertain','The newsletter confirms 6 a.m. next week. The hiring ad helps explain how they’ll staff it. The lights add little. Watch whether the trial gets extended.']
 ]
 const moves=[
  {cost:60,margin:3,rival:'They add free coffee until 7. Can you sell enough extra pastries to cover two more hours of staffing?'},
  {cost:18,margin:3,rival:'They set up an express line. Your customers can reserve breakfast the night before and pick it up at 8. Will the saved wait be enough?'},
  {cost:24,margin:2,rival:'They copy your coffee and croissant deal. You’re earning less on each order. How many new customers will make the offer worthwhile?'}
 ]
 // Each row is one voice. Each column continues a different Sentinel decision.
 const copy=[
  [
   ['We saved you a sunny seat.','The coffee’s on at six this week. Come warm up with a croissant.'],
   ['Your usual, waiting by the door.','Tell us tonight and we’ll tuck a croissant away for you tomorrow. Pick up from eight.'],
   ['A little company for your coffee.','We’re pairing your morning cup with a warm croissant. Come by for the breakfast special.']
  ],
  [
   ['The butter beat your alarm clock.','We’re rolling at 6 a.m. all week. Hit snooze at your own risk.'],
   ['Skip the line. Keep the crumbs.','Order tonight. Grab your bag at eight. Leave a flaky little trail to the office.'],
   ['Meet the flakiest duo in town.','Coffee and a croissant, together for one breakfast price. Your desk cereal will understand.']
  ],
  [
   ['First light, fresh layers, doors open.','This week, the first croissants leave the oven at six. Join us at daybreak.'],
   ['A morning ritual, reserved for you.','Reserve your croissant this evening. Your order will be ready from eight tomorrow.'],
   ['Two simple pleasures, one quiet morning.','A butter croissant with our house coffee, served together as the breakfast special.']
  ]
 ]
 let response=0
 function mount(id,story){
  const scene=story.querySelector('.mini')
  const find=q=>scene.querySelector(q)
  const switches=scene.querySelectorAll('.demo-switch')
  function choose(index,initial,select){
   const buttons=Array.from(switches[index].querySelectorAll('button'))
   function set(i){
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)))
    select(i)
   }
   buttons.forEach((button,i)=>button.onclick=()=>set(i))
   set(initial)
  }
  if(id==='scout'){
   const clues=Array.from(scene.querySelectorAll('.clue-list button'))
   const refresh=()=>{
    const mask=clues.reduce((sum,el,i)=>sum+(el.getAttribute('aria-pressed')==='true'?2**i:0),0)
    const [headline,body]=reports[mask]
    find('.brief-output').innerHTML=`<b>${headline}</b> ${body}`
   }
   clues.forEach(el=>el.onclick=()=>{
    el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'))
    refresh()
   })
   refresh()
  }else if(id==='sentinel'){
   const sales=find('input')
   function estimate(){
    const {cost,margin}=moves[response]
    const quantity=Number(sales.value),total=(quantity*margin-cost)*5
    find('output').textContent=quantity
    find('.impact').innerHTML=`<b>${total===0?'Break even':(total>0?'+':'−')+'$'+Math.abs(total)} <small>over five weekdays</small></b>
     $${margin} per extra order after ingredients, less $${cost} a day in added costs. Break even at ${cost/margin} extra orders a day.`
   }
   sales.oninput=estimate
   choose(0,response,i=>{
    response=i
    find('.turn').textContent=moves[i].rival
    estimate()
   })
  }else{
   let tone=0
   function draw(){
    const [headline,post]=copy[tone][response]
    const poster=find('.poster')
    poster.dataset.style=tone
    poster.innerHTML=`<div class="poster-art" aria-hidden="true"></div><div class="poster-copy"><small>Sweet Crumbs</small><strong>${headline}</strong><span>${post}</span></div>`
   }
   choose(0,tone,i=>{tone=i;draw()})
   choose(1,response,i=>{response=i;draw()})
  }
 }
 return window.Bakery={entries,mount,reports,moves,copy}
})()
