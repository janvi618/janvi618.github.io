/* Janavi’s lab. Each run owns its DOM, sound and clock. */
(() => {
 'use strict'
 let active = null
 const close = () => {
   if (!active) return
   const old = active
   active = null
   for (const cleanup of old.cleanup) cleanup()
   old.box.remove()
 }
 const open = (id, host) => {
   close()
   const start = {crunch,aromas,judge,spoonful,office}[id]
   if (typeof start !== 'function') return
   const box = document.createElement('div')
   box.className = 'jlab'
   box.innerHTML = '<div class="jl-layout"><div class="jl-stage"></div><div class="jl-copy"></div></div>'
   host.replaceChildren(box)
   const $ = selector => box.querySelector(selector)
   const all = selector => [...box.querySelectorAll(selector)]
   const stage = $('.jl-stage'), copy = $('.jl-copy')
   const cleanup = []
   let won = false
   const complete = () => {
      if (!won && active?.box===box) {
        won=true
        window.dispatchEvent(new CustomEvent('experiment',{detail:id}))
      }
   }
   active = {box, cleanup}
   const actions = {}
   box.addEventListener('click',e=>{
     const b=e.target.closest('button[data-jla]')
     if (b && !b.disabled && actions[b.dataset.jla]) actions[b.dataset.jla](+b.dataset.i,b)
   })
   start({$,all,stage,copy,actions,complete,cleanup})
   copy.querySelector('h2')?.setAttribute('id','story-title')
 }
 window.JLab = {open,close,soundKit,breakfast}

 const range = n => Array.from({length:n},(_,i)=>i)
 const button = (name,label,i=0,cls='',attrs='') => `<button class="${cls}" type="button" data-jla="${name}" data-i="${i}" ${attrs}>${label}</button>`
 const external = (url,label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
 const spark = (x,y,shade='#fffbd6',time=0) => `<path class="jl-spark" style="animation-delay:-${time}s" fill="${shade}" d="M${x} ${y}h1v3h1v1h2v1h-2v1h-1v3h-1v-3h-1v-1h-2v-1h2v-1h1z"/>`
 const photo = (n,alt) => `<img src="assets/feature-${n}.webp" alt="${alt}">`
 const focusLine = el => {
   if(el.tagName!=='BUTTON')el.setAttribute('tabindex','-1')
   el.focus({preventScroll:true})
   el.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 const mark = (el,n) => el.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
 const patent = 'https://patents.google.com/patent/US20240382643A1/en'

 function soundKit(cleanup) {
   let ctx,source
   // A repeatable chain of short, filtered fracture transients, never a recording.
   const cache = new Map()
   function crunch(snap, seed=1337) {
     const key=snap+'-'+seed
     if (cache.has(key)) return cache.get(key)
     const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
     const rate=32000, out=new Float32Array(rate*.67)
     const envelope = new Float32Array(30)
     const bursts=Math.floor(11+snap*35)
     for(let j=0;j<bursts;j++) {
       const pos=Math.floor((j===0?0:random()**1.65)*rate*.49)
       const volume=(.14+.9*random())*(1-pos/out.length)
       const duration=(.003+random()*.011)*(1.82-snap)
       const cutoff=.145+.81*snap
       let last=0,low=0
       for(let i=0;i<4*duration*rate && i+pos<out.length;i++) {
         const sample=2*random()-1
         low+=cutoff*(sample-low)
         out[i+pos]+=((low-last)*.47*snap+low*(1.16-.65*snap))*volume*Math.exp(-i/(rate*duration))
         last=low
       }
     }
     let peak=.001
     for(const v of out) peak=Math.max(peak,Math.abs(v))
     for(let i=0;i<out.length;i++){
       out[i]=Math.tanh(out[i]/peak*1.75)*(.23+.29*snap)
       const p=Math.floor(i/out.length*envelope.length)
       envelope[p]+=Math.abs(out[i])
     }
     const data={out,rate,envelope}
     cache.set(key,data)
     return data
   }
   cleanup.push(()=>{if (ctx && ctx.state!=='closed') ctx.close().catch(()=>{})})
   return {
     crunch,
     play(data,error){
       try{
         ctx??=new (window.AudioContext || window.webkitAudioContext)()
         if (ctx.state==='suspended') ctx.resume().catch(error)
         source?.stop()
         const buffer=ctx.createBuffer(1,data.out.length,data.rate)
         buffer.getChannelData(0).set(data.out)
         source=ctx.createBufferSource()
         source.buffer=buffer
         source.connect(ctx.destination)
         source.start()
       } catch {error()}
     }
   }
 }

 function cracker() {
   const holes=range(16).map(i=>{
      const x=23+(i%4)*11,y=22+Math.floor(i/4)*10
      return `<path d="M${x} ${y}h3v3h-3z" fill="#ffec99"/><path d="M${x} ${y}h2v2h-2z" fill="#ac481e"/>`
   }).join('')
   const half = flip=>`<g class="jl-chip${flip?' jl-chip-r':''}"><g transform="${flip?'translate(82,0) scale(-1,1)':''}">
    <path fill="#703137" d="M41 10H21v2h-6v3h-3v5h-2v6h2v4h-2v6h2v5h-2v6h2v4h-2v6h2v5h3v4h5v2h6v-2h3v2h7v-2h5z"/>
    <path fill="#c76027" d="M41 12H19v3h-4v5h-2v39h3v4h5v2h20z"/>
    <path fill="#eb8829" d="M41 12H25v2h-7v3h-3v4h-2v35h3v4h4v2h21z"/>
    <path fill="#ffbc3e" d="M41 13h-5v2h-6v-2h-5v2h-5v2h-3v5h-2v5h2v4h-2v5h2v5h-2v5h2v4h-2v5h4v4h22z"/>
    <path fill="#ffda66" d="M41 16H24v2h-4v4h-2v31h2v3h21z"/>
    <path fill="#fff1af" d="M41 15H25v2h-5v2h-2v5h2v-3h4v-3h17zm-11 9h2v2h-2zm-8 4h1v1h-1zm5 12h2v2h-2zm8 7h3v1h-3z"/>
    <path fill="#df7927" d="M29 35h1v2h-1zm-8 10h2v1h-2zm17-18h3v2h-3zm-18-2h1v2h-1zm5 12h1v1h-1z"/>
   </g></g>`
   return `<svg aria-hidden="true" viewBox="0 0 82 79" shape-rendering="crispEdges">
    <ellipse cx="41" cy="69" rx="30" ry="4" fill="#f2cc89"/><g class="jl-sway"><g transform="rotate(-11 41 38)">${half(false)}${half(true)}${holes}</g></g>
    <g class="jl-chip-bits"><path fill="#f3912f" d="M7 42h3v3H7zM11 56h3v2h-3zM73 26h4v3h-4zM54 6h3v3h-3zM68 62h3v3h-3z"/></g>
    ${spark(10,10,'#ec743a')}${spark(75,38,'#eca531',1.15)}</svg>`
 }

 function crunch({$,all,stage,copy,actions,complete,cleanup}){
   const audio=soundKit(cleanup)
   let bright, heard
   stage.classList.add('jl-audio')
   copy.innerHTML=`<h2>Can you hear a crunch?</h2>
    <p>Tap both crackers. Listen to the bites or compare the sound waves. Which one seems fresher?</p>
    <div class="jl-group">
    <b>My pick</b><div class="jl-row">${['A','B','No difference'].map((x,i)=>button('vote',i===2?x:'Cracker '+x,i,'','aria-pressed="false" disabled')).join('')}</div>
    <p class="jl-fine" role="status" id="jl-status"></p>
    <div class="jl-result" aria-live="polite"></div></div>`
   function reset(){
     bright=Math.random()<.5?0:1; heard=new Set()
     stage.innerHTML='<div class="jl-gallery">'+['A','B'].map((x,i)=>button('listen',cracker()+
       '<span class="jl-wave" aria-hidden="true">'+range(30).map(()=>'<i></i>').join('')+'</span><span class="jl-word">Play '+x+'</span>',i,'jl-sample')).join('')+'</div>'
     all('[data-jla=vote]').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed','false')})
     $('.jl-result').innerHTML=''
     $('#jl-status').textContent='Play both samples to vote.'
   }
   reset()
   actions.listen=(i,b)=>{
     const label=i===0?'A':'B'
     heard.add(i)
     const original=audio.crunch(.84,48)
     const data=i===bright?original:{...original,out:original.out.map(x=>x*.4)}
     const wave=b.querySelectorAll('.jl-wave i')
     wave.forEach((el,j)=>{
       el.style.height=Math.min(90,5+data.envelope[j]*.86)+'%'
       el.style.animationDelay=j*.015+'s'
     })
     all('.jl-sample').forEach(n=>n.classList.remove('jl-active'))
     void b.offsetWidth
     b.classList.add('jl-active')
     const desc=i===bright?'a louder snap':'a quieter snap'
     b.querySelector('.jl-word').textContent='Replay '+label
     b.setAttribute('aria-label','Replay '+label+', '+desc)
     const message='Sample '+label+' has '+desc+'.'
     $('#jl-status').textContent=message
     if (heard.size===2) all('[data-jla=vote]').forEach(b=>b.disabled=false)
     const status=$('#jl-status')
     audio.play(data,()=>status.textContent='Sound unavailable. '+message)
   }
   actions.vote=(i)=>{
     if(heard.size<2)return
     mark(all('[data-jla=vote]'),i)
     $('.jl-result').innerHTML=`<div class="jl-pop"><strong>Only the sound changed.</strong>
     <p>Both pictures show the same cracker. I gave ${bright?'B':'A'} the louder crunch. ${i===bright?'You picked the louder bite.':i===2?'You heard no difference in freshness.':'You picked the quieter bite.'} Neither sound tells us when it was baked.</p>
     <p class="jl-fine">I’d test this with the same cracker, a randomized soundtrack and a freshness rating after every bite. Both samples use one synthesized snap.</p>${window.Science?.render("crunch")||""}
     <div class="jl-row">${button('again','Mix them up')}</div></div>`
     complete()
     $('.jl-result').scrollIntoView({block:'nearest'})
   }
   actions.again=()=>{reset();focusLine($('.jl-sample'))}
 }


 function aromas({$,stage,copy,actions,complete}) {
   const notes=[
    ['Just picked','Green leaves and a little tartness.',-70,'#9af0af'],
    ['Wild strawberry','A small berry with a floral lift.',-30,'#ffaada'],
    ['Garden berry','Cut fruit in the morning sun.',-14,'#ff647a'],
    ['Ripe strawberry','Juicy, round and bright.',0,'#ffd176'],
    ['Strawberry lemonade','A twist of citrus over fresh fruit.',27,'#fff365'],
    ['Berries & cream','Vanilla softens the berry note.',5,'#ffe9c4'],
    ['Strawberry milk','A mellow, milky finish.',-16,'#ffc6ec'],
    ['Fruit leather','Deep, concentrated, almost tangy.',-46,'#cd8bfc'],
    ['Summer jam','Warm, slow-cooked berries.',-10,'#ff675c'],
    ['Candy shop','A big, bright burst of berry.',82,'#95ffff']
   ]
   let current=2,first=null
   stage.innerHTML=photo(3,'An illustrated strawberry cupcake with a ribbon of aroma.')+`
   <svg viewBox="0 0 160 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke-linecap="round" class="jl-stream" stroke-dasharray="2 16 11 9" stroke-width="1.4"><path d="M12 98C-5 53 160 86 113 49S25 51 79 2"/></g>
    ${range(18).map(i=>spark(20+i*37%116,9+(i*19)%80,i%2?'white':'currentColor',i*.37)).join('')}
   </svg><div class="jl-image-label"></div>`
   copy.innerHTML=`<h2>One cupcake, ten aromas</h2>
   <p>Keep the vanilla cake exactly the same. Turn the dial to find your idea of a fresh strawberry.</p>
   <div class="jl-console">
    <div class="jl-wheel" aria-hidden="true">
     <svg viewBox="-52 -52 104 104">
       <g fill="none" stroke-width="2.5" stroke-linecap="round">
         ${range(10).map(i=>`<path d="M0 -41V-46" transform="rotate(${i*30-135})" stroke="${i<3?'#438455':i<6?'#e68238':'#ab2b59'}"/>`).join('')}
       </g>
       <circle r="35" cy="2" fill="#513049"/>
       <circle r="35" fill="#ffce98" stroke="#513049" stroke-width="2"/>
       <circle r="31" fill="#fff1cb" stroke="#e9a16a"/>
       <path class="jl-needle" d="M-2 -33H2V-21H-2Z" fill="#ac254b"/>
       <g shape-rendering="crispEdges">
        <path d="M-13 -5H-9V-8H9V-5H13V5H10V10H7V14H3V17H-3V14H-7V10H-10V5H-13Z" fill="#892743"/>
        <path d="M-12 -4H-8V-7H8V-4H11V5H7V9H5V12H1V15H-2V12H-6V8H-9V4H-12Z" fill="#f04959"/>
        <path fill="#ffda97" d="M-8 -2h2v3h-2zM-3 3h2v3h-2zM4 -2h2v3H4zM6 5h2v2H6zM0 9h2v2H0z"/>
        <path fill="#2c7157" d="M0 -9v-5h4v5h7v4H5v3H1v-4h-5v2h-4v-3h-4v-4h6v2z"/>
        <path fill="#7caa43" d="M3 -8h6v2H3zm-13 -2h5v2h-5z"/>
       </g>
     </svg>
    </div>
    <div class="jl-slider">
     <label for="jl-dial"><b>Strawberry dial</b></label><span class="jl-small"></span>
     <input type="range" class="jl-track" id="jl-dial" min="1" max="10" step="1" value="3">
     <div class="jl-track-caption"><span>Leafy</span><span>Candied</span></div>
    </div>
   </div>
   <div class="jl-group">
     <div class="jl-profile" aria-live="polite"></div>
     <div class="jl-row">${button('keep','Save for comparison',0,'jl-main')}</div>
     <div class="jl-compare" aria-live="polite"></div>
   </div>
   <p class="jl-fine">These imagined profiles illustrate a system I co-invented to deliver aromas during tasting. Here you see the change. A physical device would supply the scent. ${external(patent,'Read the patent application')}</p>`
   function render(){
     const [name,desc,hue,color]=notes[current]
     $('.jl-stage img').style.filter='hue-rotate('+hue*.6+'deg)'
     $('.jl-needle').style.transform='rotate('+(current*30-135)+'deg)'
     $('.jl-stage svg').style.color=color
     $('.jl-stream').style.stroke=color
     $('.jl-image-label').textContent=name
     $('#jl-dial').value=current+1
     $('#jl-dial').setAttribute('aria-valuetext',name+', '+(current+1)+' of 10')
     $('.jl-slider .jl-small').textContent=(current+1)+' / 10'
     $('.jl-profile').innerHTML='<strong>'+name+'</strong><p>'+desc+'</p>'
     const keep=$('[data-jla=keep]')
     keep.textContent=first!==null?'Start over':'Save for comparison'
     $('.jl-compare').innerHTML=first===null?'':first===current?'<p class="jl-note">Saved. Turn the dial to choose another profile.</p>':
       `<h3>Which feels fresher?</h3><div class="jl-row">${button('fresh',notes[first][0],first)}${button('fresh',name,current)}</div>`
   }
   const wheel=$('.jl-wheel')
   function rotate(e){
     const rect=wheel.getBoundingClientRect()
     const x=e.clientX-rect.left-rect.width/2, y=e.clientY-rect.top-rect.height/2
     if(Math.hypot(x,y)<rect.width*.15) return
     const angle=Math.atan2(x,-y)*180/Math.PI
     current=Math.min(9,Math.max(0,Math.round((angle+135)/30)))
     render()
   }
   wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);rotate(e)}
   wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))rotate(e)}
   $('#jl-dial').oninput=e=>{current=Number(e.target.value)-1;render()}
   actions.keep=()=>{
     if(first!==null){first=null;current=2}
     else {first=current;current=(current+5)%10}
     render()
     if(first!==null)$('.jl-compare').scrollIntoView({block:'nearest'})
   }
   actions.fresh=(i)=>{
     first=i
     current=i
     render()
     $('.jl-compare').innerHTML=`<p class="jl-note">You picked <b>${notes[i][0]}</b>. I’d ask tasters to repeat that choice blind. Would they agree on “fresh” without the names or colors?</p>`
     complete()
     focusLine($('.jl-compare'))
   }
   render()
 }

 function judge({$,all,copy,stage,actions,complete}){
   const briefs=[
    ['Oats on the go','A resealable sachet of instant oats. Add hot water and eat on your commute.',4,'The idea is specific. Where would someone on a packed train get hot water and a spoon?'],
    ['The quiet crunch','A cereal for early risers. A new flake promises a satisfying crunch that won’t wake the house.',5,'Which sound would you measure, the one in your mouth or the one your partner can hear?'],
    ['Breakfast, divided','A split cup keeps oat clusters dry until the last bite. A prototype held up for a full bus ride in a backpack.',4,'A working prototype helps. I’d still ask how often people carry breakfast and what the second compartment costs.']
   ]
   let n=0, scores=[]
   stage.innerHTML=photo(0,'A pixel robot scoring a breakfast idea in a laboratory.')+
     '<div class="jl-image-label"></div>'
   copy.innerHTML='<h2>You vs. the AI judge</h2><div class="jl-round"></div>'
   function present(){
     $('.jl-image-label').textContent='Breakfast brief '+(n+1)+' / 3'
     $('.jl-round').innerHTML=`<p>How ready is this idea for a decision meeting?</p>
     <div class="jl-group jl-pop"><span class="jl-tag">Fictional pitch ${n+1} of 3</span><h3>${briefs[n][0]}</h3>
     <p>${briefs[n][1]}</p></div>
     <div class="jl-row jl-rating" role="group" aria-label="Rate readiness from 1 to 5">${range(5).map(i=>button('rate',i+1,i+1)).join('')}</div>
     <div class="jl-track-caption" style="margin-top:5px"><span>Needs work</span><span>Ready now</span></div>
     <div class="jl-response" aria-live="polite"><p class="jl-fine">Score all three to see what happened in my real pilot. The AI scores in this exercise are simulated.</p></div>`
   }
   const chart=(label,score,alt=false)=>`<div class="jl-legend"><span>${label}</span><b>${score} / 5</b></div><div class="jl-rate"><i class="${alt?'alt':''}" style="width:${score*20}%"></i></div>`
   actions.rate=i=>{
      scores[n]=i
      mark(all('[data-jla=rate]'),i-1)
      const score=briefs[n][2]
      $('.jl-response').innerHTML=`<div class="jl-group jl-pop">${chart('Your judgment',i,true)}${chart('Simulated AI',score)}
      <p>${briefs[n][3]}</p>
      <div class="jl-row">${button('next',n===2?'Compare the results':'Next pitch',0,'jl-main')}</div></div>`
      if(scores.length===3){Journey.record('rating',scores.slice());complete()}
      $('[data-jla=next]').scrollIntoView({block:'nearest'})
   }
   actions.next=()=>{
      if(n<2){n++;present();focusLine($('.jl-round'));return}
      const dif=scores.reduce((total,s,i)=>total+briefs[i][2]-s,0)/3
      $('.jl-image-label').textContent='Review complete'
      $('.jl-round').innerHTML=`<p>You scored these three pitches ${dif===0?'the same on average as the simulated AI.':Math.abs(dif).toFixed(2)+' points '+(dif>0?'lower':'higher')+' on average than the simulated AI.'}</p>
      <div class="jl-group"><h3>My actual pilot</h3><p>Two human reviewers and an AI rated six different cases for decision readiness.</p><br>
      ${chart('Two reviewers, mean',3.17,true)}${chart('AI evaluator, mean',4.67)}
      <p>The AI rated five of six ideas higher than both people. Even the two people agreed exactly only twice.</p>
      <p class="jl-fine">Six cases make a small pilot. Next time I’d agree on what a ready example looks like before scoring anything.</p>
      <div class="jl-row">${button('repeat','Review again')}<button data-go="critic" class="jl-main">Train your own judge</button></div></div>`
      focusLine($('.jl-round'))
   }
   actions.repeat=()=>{n=0;scores=[];present();focusLine($('.jl-round'))}
   present()
 }


 function breakfast(time,spoons,bite=false){
   const soggy=time/15
   const kitchen=range(20).map(i=>{
     const x=i*10,y=57+(i*27)%18
     return `<path fill="#9c6890" d="M${x} ${y}h10v28h-10z"/><path fill="#ffd890" d="M${x+2} ${y+3}h2v4h-2zm4 0h2v4h-2zm-4 7h2v4h-2z"/>`
   }).join('')
   const oats=range(48).slice(Math.min(42,spoons*6)).map(i=>{
     const radius=35*Math.sqrt((i+.5)/48),theta=i*2.39996
     const x=100+Math.round(radius*Math.cos(theta)), y=104+Math.round(radius*.29*Math.sin(theta))+Math.floor(soggy*2)
     return `<g transform="translate(${x} ${y}) rotate(${i*17%58-29}) scale(1 ${1-soggy*.4})">
       <path fill="#99542e" d="M-4 0v-2h2v-1h5v1h2v4h-2v1h-5v-1h-2z"/>
       <path fill="${i%2?'#ffab29':'#eda933'}" d="M-4 0v-2h2v-1h5v1h2v3h-3v1h-3v-1h-3z"/>
       <path fill="#fff6a7" d="M-3 0v-2h3v-1h3v1h-2v1h-3v1z"/>
       <path fill="#b15326" d="M-1 -1h3v2h-3z"/><path fill="#fff6dc" d="M0 0h2v1h-2z"/>
     </g>`
   }).join('')
   return `<svg viewBox="0 0 200 200" aria-hidden="true" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice">
   <defs>
    <linearGradient id="jl-morning" x2="0" y2="1"><stop stop-color="#9684cc"/><stop offset=".58" stop-color="#ffc1a0"/><stop offset="1" stop-color="#fff695"/></linearGradient>
    <linearGradient id="jl-bowl"><stop stop-color="#a53f5e"/><stop offset=".33" stop-color="#ec615e"/><stop offset=".85" stop-color="#e23a48"/><stop offset="1" stop-color="#9e2851"/></linearGradient>
    <linearGradient id="jl-table" x2="0" y2="1"><stop stop-color="#ffcca0"/><stop offset="1" stop-color="#d27770"/></linearGradient>
   </defs>
   <rect width="200" height="200" fill="#4b2749"/>
   <rect width="200" height="88" fill="url(#jl-morning)"/>
   <circle fill="#ffecad" cx="${61+time}" cy="${55-time}" r="17"/>
   <path fill="#ffe4c7" d="M2 37h9v-2h5v-4h15v3h8v3h9v2H2zm133-12h12v-3h5v-3h16v4h10v2h7v2h-50z"/>
   ${kitchen}
   <path fill="#602e4e" d="M0 1h6v90H0zm41 0h6v90h-6zm115 0h6v90h-6zm38 0h6v90h-6zM0 44h200v4H0zM0 85h200v7H0z"/>
   <path fill="#ffbe84" d="M7 0h2v89H7zm40 0h2v89h-2zm115 0h2v89h-2zM0 48h200v1H0zM0 83h200v2H0z"/>
   <path fill="#fff7bc" opacity=".23" d="M48 48h32L46 88H14zm40 0h9L63 88h-9z"/>
   <path fill="#458273" d="M19 71H9v-8H4v-9h12v5h3v-9h7v-5h6v15h-6v6h6v-5h9v10H27v10h-8z"/>
   <path fill="#9aca5b" d="M19 59v-9h7v-5h4v7h-6v7zm-11 0v-5h6v3h4v2zm20 9v-4h5v-3h6v3h-5v4z"/>
   <path fill="#913345" d="M12 73h22v5h-3v9H15v-9h-3z"/><path fill="#ff8957" d="M12 73h14v4H12zm4 6h8v8h-8z"/>
   <rect y="92" width="200" height="108" fill="url(#jl-table)"/>
   <path fill="#974955" opacity=".46" d="M0 112h200v1H0zm0 27h200v1H0zm0 31h200v2H0z"/>
   <path fill="#fff7c6" opacity=".44" d="M35 93h109L46 200H0v-63zm121 0h14L70 200H56z"/>
   <ellipse cx="109" cy="144" rx="53" ry="7" fill="#a4455d" opacity=".6"/>
   <path fill="#7b2749" d="M54 104h92v12h-3v8h-4v6h-6v6h-7v5h-6v4H80v-4h-6v-5h-7v-6h-6v-6h-4v-8h-3z"/>
   <path fill="url(#jl-bowl)" d="M56 105h88v10h-3v8h-4v6h-6v5h-7v5H76v-5h-7v-5h-6v-6h-4v-8h-3z"/>
   <path fill="#ffad76" d="M66 117h4v7h-4zm5 7h3v3h-3zm39-2h4v2h-4z"/>
   <ellipse cx="100" cy="104" rx="46" ry="16" fill="#71314c"/><ellipse cx="100" cy="104" rx="44" ry="15" fill="#ffefc2"/>
   <ellipse cx="100" cy="104" rx="41" ry="13" fill="#f3c895"/><ellipse cx="100" cy="106" rx="39" ry="11" fill="#fff9e4"/>
   <g opacity="${1-soggy*.62}">${oats}</g>
   <g class="${bite?'jl-scoop':''}" transform="translate(125 100) rotate(${-47+Math.min(8,spoons)*3})">
    ${bite?'<g class="jl-spoon"><ellipse cx="-6" cy="-1" rx="12" ry="6" fill="#594160"/><ellipse cx="-6" cy="-2" rx="11" ry="5" fill="#fff4df"/><path fill="#cb721e" d="M-13 -4h6v4h-6zm8 0h7v5h-7z"/></g>':''}
    <path fill="#594160" d="M0 0v-5h54v7H0Z"/><path fill="#b8afcd" d="M0 -4h53v5H0z"/><path fill="#ffffff" d="M9 -4h42v2H9z"/>
   </g>
   ${time<6?spark(76,77)+spark(110,66,'#fffbd6',.8)+spark(121,81,'white',1.3):''}
   </svg>`
 }
 function spoonful({$,stage,copy,actions,complete,cleanup}){
   const audio=soundKit(cleanup)
   let time=0,spoons=0,old=null
   copy.innerHTML=`<h2>The last spoonful</h2>
    <p>The milk just hit the bowl. Try a bite, go live a little and come back for another.</p>
    <div class="jl-slider"><label for="jl-time"><b>Time in milk</b></label><span class="jl-small"></span>
    <input class="jl-track" type="range" id="jl-time" min="0" max="15" step="1" value="0"></div>
    <div class="jl-row jl-time" style="margin-top:0">${button('wait','Text back +2 min',2)}${button('wait','Find keys +5 min',5)}</div>
    <div class="jl-group"><div class="jl-legend"><b>Crunch</b><span class="jl-caption"></span></div>
    <div class="jl-rate"><i></i></div>
    <div class="jl-row">${button('bite','Take a bite',0,'jl-main')}${button('reset','Refill bowl')}</div></div>
    <div class="jl-result" aria-live="polite">Try two bites at different times.</div>
    <p class="jl-fine">An illustrative model with bite sounds. Real cereals soften at different rates.</p>`
   const snap=t=>Math.exp(-t/6)
   const level=t=>t<2?'Crisp':t<6?'Tender edges':t<10?'Soft':'Soggy'
   function draw(bite=false){
     stage.innerHTML=breakfast(time,spoons,bite)
     $('.jl-caption').textContent=level(time)
     $('.jl-rate i').style.width=(100*snap(time))+'%'
     $('.jl-slider .jl-small').textContent=time+' min'
     $('#jl-time').value=time
     $('#jl-time').setAttribute('aria-valuetext',time+' minutes, '+level(time))
     for(const b of copy.querySelectorAll('[data-jla=wait]')) b.disabled=time===15
   }
   $('#jl-time').oninput=e=>{time=+e.target.value;draw()}
   actions.wait=i=>{time=Math.min(time+i,15);draw()}
   actions.bite=()=>{
     spoons++
     draw(true)
     const out=$('.jl-result')
     if (old!==null && old!==time) {
       out.innerHTML=`<strong>${old} min · ${level(old)} &nbsp; / &nbsp; ${time} min · ${level(time)}</strong>
       <p>Same bowl, two moments. I’d ask what people do between the first bite and the last. How long should the crunch last on a busy morning?</p>`
       complete()
       out.scrollIntoView({block:'nearest'})
     }else out.textContent='At '+time+' min it’s '+level(time).toLowerCase()+'. Move the clock and take another bite.'
     old=time
     audio.play(audio.crunch(snap(time),873),()=>{})
   }
   actions.reset=()=>{time=spoons=0;old=null;draw();$('.jl-result').textContent='Try two bites at different times.'}
   draw()
 }


 function office({$,stage,copy,actions,complete,cleanup}){
   stage.classList.add('jl-office')
   stage.innerHTML=photo(1,'Two colleagues in a rain-soaked office at dusk.')+
      '<div class="jl-rain" aria-hidden="true">'+range(48).map(i=>`<i style="left:${i*79%100}%;animation-delay:-${i*.472}s;animation-duration:${.6+(i*7%9)*.08}s"></i>`).join('')+'</div><div class="jl-image-label"></div>'
   copy.innerHTML='<h2>Corporate Sabotage</h2><div class="jl-round"></div>'
   let team,progress,trust,evidence,deadline,timer,turn,last,playing=false
   const room=$('.jl-round')
   const clock=()=>Math.max(0,Math.ceil((deadline-Date.now())/1000))
   const banner=()=>{$('.jl-image-label').textContent='Trust '+trust+'  ·  Progress '+progress}
   const reset=()=>{
     clearInterval(timer)
     deadline=null;trust=50;progress=20;evidence=0;turn=0;last='';team='';playing=false
     $('.jl-image-label').textContent='Board meeting at four'
     room.innerHTML=`<p>Six teams have finished AI training. Only two people opened the tool last week. You have three decisions before the board meeting.</p>
       <div class="jl-group"><b>Can you make progress and keep people’s trust?</b>
       <div class="jl-row">${button('start','Play for 90 seconds',1,'jl-main')}${button('start','No timer')}</div></div>
       <p class="jl-fine">A miniature version of my workplace game. All events and characters are fictional. ${external('https://github.com/janvi618/corporate-sabotage','Explore the full game on GitHub')}</p>`
   }
   cleanup.push(()=>clearInterval(timer))
   const choices=()=>[
    ['“We’re ready to scale.”',[
      ['Get a signed launch date.','The lead reluctantly agrees to Monday. Her team gets quieter.',-15,25,0,'date'],
      ['Watch someone use the tool.','A draft takes ten minutes. Verifying the quotes takes an hour.',15,5,1,'quotes'],
      ['Audit everyone’s logins.','You find 40 logins during training, then two. The team wants to know who’s on the list.',-10,10,1,'audit']
    ]],
    team==='quotes'?['The analyst shows you a spreadsheet full of quotes.',[
      ['Add links back to each source.','The analyst checks a summary in minutes and volunteers for another test.',10,25,1],
      ['Leave the checks to an intern.','The backlog moves to a different desk.',-10,10,0],
      ['Promise a flawless model next quarter.','Everyone waits for a fix that nobody owns.',-5,5,0]
    ]]:team==='date'?['A designer writes, “I can’t sign off on these summaries.”',[
      ['Have a private conversation.','She spends longer checking sources than she saves on writing.',20,10,1],
      ['Remind her the date is signed.','The dashboard turns green. The designer goes back to her spreadsheet.',-20,30,0],
      ['Quietly move the deadline.','The team has breathing room, but no one knows the plan.',5,-5,0]
    ]]:['The analyst asks if logins affect performance reviews.',[
      ['Share a leaderboard.','People start signing in for the points.',-15,25,0],
      ['Ask why the two users returned.','They need first drafts, but double-checking each quote takes an hour.',20,10,1],
      ['Move the data into an appendix.','The dashboard looks cleaner. The usage gap remains.',-5,5,0]
    ]],
    ['The board wants a recommendation.',[
      ['Launch across all six teams.','Your slide promises a full rollout.',-15,35,0],
      ['Pause and commission a full review.','The team gets time. The trial loses momentum.',10,-10,0],
      ['Run a two-team pilot and time the checks.','You’ll measure how long a verified draft takes.',10,20,1]
    ]]
   ][turn]
   function next(){
     const [question,options]=choices()
     banner()
     room.innerHTML=`<div class="jl-overtime"><span>Decision ${turn+1} / 3</span><span role="timer">${deadline?clock()+'s':'No timer'}</span></div>
       <div class="jl-pop">${last?'<p class="jl-note">'+last+'</p>':'<p>An operations lead leans in.</p>'}
       <h3>${question}</h3>
       <div class="jl-stack">${options.map((o,i)=>button('decide',o[0],i)).join('')}</div></div>`
     focusLine(room)
   }
   function finish(timedOut=false){
     clearInterval(timer)
     playing=false
     const earned=Math.round(progress*Math.min(1,trust/65)*Math.min(1,(evidence+1)/3))
     banner()
     const verdict=timedOut?'Time’s up':trust<40?'A hollow win':earned>=50?'A credible plan':evidence<2?'A missing piece':'A cautious start'
     const reason=timedOut?'The board met before your plan was ready. Try the untimed version.':trust<40?'The team stopped telling you what was broken. Most of the progress stayed on paper.':earned>=50?'People spoke up and you brought evidence. The board can see what needs to happen next.':evidence<2?'People still have questions about what happened after training. Look for evidence in the work itself.':'You protected trust. Next time, give people one small change they can try immediately.'
     room.innerHTML=`<div class="jl-pop"><span class="jl-tag">Board verdict</span>
       <h3>${verdict}</h3><p>${timedOut?'':last+' '}${reason}</p>
       <div class="jl-group"><b>${earned} of ${progress} progress points held up.</b>
       <div class="jl-rate"><i class="alt" style="width:${earned}%"></i></div>
       <p class="jl-fine">In this game, low trust and too little evidence shrink what you can deliver.</p></div>
       <div class="jl-row">${button('restart','Play again',0,'jl-main')}</div></div>`
     if(!timedOut)complete()
     focusLine(room)
   }
   actions.start=i=>{
     if(i){
       deadline=Date.now()+90000
       timer=setInterval(()=>{
         if(!clock())finish(true)
         else $('[role=timer]').textContent=clock()+'s'
       },250)
     }
     playing=true
     next()
   }
   actions.decide=i=>{
     if(!playing)return
     if(deadline && !clock())return finish(true)
     const [,note,delta,gain,proof,branch]=choices()[1][i]
     if(!turn)team=branch
     last=note;trust+=delta;progress=Math.min(100,progress+gain);evidence+=proof
     turn++
     if(turn===3)finish()
     else next()
   }
   actions.restart=()=>{reset();focusLine(room)}
   reset()
 }
})()
