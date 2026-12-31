/* The last spoonful. Save a timestamp and the recipe, not a background timer. */
window.Bowl=(()=>{
 'use strict'
 let dispose
 const close=()=>{dispose?.();dispose=null}
 const starter={name:'Honey Skies',flavor:'Honey',texture:'Flakes',twist:'No extras',occasion:'Slow Sunday'}
 const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
 const clock=seconds=>{
   const t=Math.max(0,Math.floor(seconds))
   if(t>=86400)return Math.floor(t/86400)+'d '+Math.floor(t%86400/3600)+'h'
   return (t>=3600?Math.floor(t/3600)+'h ':'')+Math.floor(t%3600/60)+'m '+(t%60)+'s'
 }
 // A sketch of texture loss. The time constants are illustrative.
 function sample(recipe,seconds){
   const t=Math.min(seconds,1800)
   const rate=recipe.texture==='Clusters'?410:recipe.texture==='Puffs'?125:240
   const crisp=Math.exp(-t/rate)
   return {
     crisp,
     snap:recipe.twist==='Two textures'?(crisp+Math.sqrt(crisp))/2:crisp,
     label:crisp>.9?'Crisp':crisp>.67?'Tender edges':crisp>.35?'Softening':crisp>.1?'Soft':'Soggy'
   }
 }
 function scene(recipe,seconds,spoons,motion){
   const {crisp}=sample(recipe,seconds)
   const colors={
    Honey:['#ffad33','#e88d22','#ffc85e','#fff1b1'],
    Cocoa:['#86523c','#a15a3d','#663759','#c49273'],
    Berry:['#dc435a','#ea6c70','#a24066','#ffbfce']
   }[recipe.flavor]||['#ffad33','#e88d22','#ffc85e','#fff1b1']
   const pouring=motion==='pour'
   const milk=recipe.twist==='Color shift'?colors[3]:'#fff9e4'
   const svg=window.JLab.breakfast((1-crisp)*15,spoons,!!motion)
    .replace('viewBox="0 0 200 200"','viewBox="0 12 200 154"')
    .replaceAll('#ffab29',colors[0]).replaceAll('#eda933',colors[1])
    .replaceAll('#b15326',colors[2]).replaceAll('#cb721e',colors[1])
    .replace('rx="39" ry="11" fill="#fff9e4"',`class="b-milk" rx="39" ry="11" fill="${spoons?milk:'#ca8155'}"`)
    .replaceAll('#fff6a7',recipe.flavor==='Berry'?'#ffbd7d':recipe.flavor==='Cocoa'?'#e9ad76':'#fff6a7')
    .replace(/rotate\((-?\d+)\) scale\(1 ([.0-9]+)\)/g,(raw,angle,scale)=>{
       const type=recipe.twist==='Two textures'&&Number(angle)%2?'Clusters':recipe.texture
       return 'rotate('+angle+') scale('+(type==='Puffs'?'.70 '+scale:type==='Clusters'?'1.08 '+scale:'1.13 '+(.63*scale))+')'
    })
   if(!pouring)return svg
   return svg.replace('</svg>',`
    <g class="b-carton">
     <path fill="#52305b" d="M42 4h36v11h8v5h6v10h-9v8H42z"/>
     <path fill="#fff4e6" d="M44 5h32v11h7v6h7v6h-9v7H44z"/>
     <path fill="#3c92bc" d="M44 7h30v8h-6v5h-8v5h-7v10h-9zM75 17h6v6h-6z"/>
     <path fill="#4b99b5" d="M64 27h7v-4h5v6h-4v5h-8z"/>
    </g>
    <g class="b-stream"><path fill="#fffbec" d="M84 28h8v4h4v6h2v9h2v33h1v24h-6V81h-1V49h-1V39h-2v-5h-3v-3h-4z"/><path fill="#c2e6ff" d="M93 40h1v7h2v55h-2V50h-1z"/></g>
    <g class="b-splash"><path fill="#fffbea" d="M84 94h6v4h5v4h6v-5h5v-5h4v7h-3v6h-6v3H91v-6h-5v-5h-2zM78 90h3v4h-3zm37-4h4v3h-4z"/></g>
   </svg>`)
 }
 const btn=(key,label,main=false)=>`<button type="button" data-bite="${key}"${main?' class="b-primary"':''}>${label}</button>`
 function mount(root){
   close()
   const cleanup=[]
   const audio=window.JLab.soundKit(cleanup)
   const {get,record}=window.Journey
   let bowl=get().bowl,product=get().product||starter,clockTimer,drawnAt=-1
   let preview=false
   const fresh=()=>bowl?Math.max(0,Math.floor((Date.now()-bowl.started)/1000)):0
   const sampled=()=>bowl?.tasted!=null
   const trial=()=>preview?600:sampled()?bowl.tasted:fresh()
   const matches=()=>['name','twist','occasion','texture','flavor'].every(k=>product[k]===bowl?.[k])
   root.innerHTML=`<div class="bowl-test">
     <figure><div class="b-illustration"></div><figcaption><b></b><span></span></figcaption></figure>
     <div class="b-notes"></div>
   </div>`
   const panel=root.querySelector('.bowl-test')
   const $=q=>panel.querySelector(q)
   const notes=$('.b-notes')
   dispose=()=>{
     clearInterval(clockTimer);clockTimer=undefined
     cleanup.forEach(fn=>fn())
     panel.remove()
   }
   function sound(seconds,pouring=false){
     const {snap}=sample(bowl||product,seconds)
     let bite=audio.crunch(Math.round(snap*100)/100,873)
     if(pouring&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
       const lead=Math.round(bite.rate*1.08)
       const out=new Float32Array(lead+bite.out.length)
       out.set(bite.out,lead)
       bite={...bite,out}
     }
     audio.play(bite,()=>{
       const message=$('.b-audio')
       if(message)message.textContent='Audio unavailable. The bars show the same comparison.'
     })
   }
   function draw(motion=''){
     const item=bowl||product
     const seconds=trial()
     drawnAt=seconds
     $('.b-illustration').innerHTML=scene(item,seconds,bowl?(sampled()?2:1):0,motion)
     $('figure').dataset.motion=motion
     $('figcaption b').textContent=item.name
     $('figcaption span').textContent=item.texture+' · '+item.flavor+' · '+item.twist
   }
   function tick(){
     if(!bowl||sampled()||preview)return
     const t=fresh()
     const texture=sample(bowl,t)
     $('.b-clock').textContent=clock(t)
     $('.b-bar strong').textContent=texture.label
     $('.b-bar i').style.width=100*texture.snap+'%'
     if(t-drawnAt>=10)draw()
   }
   function bar(seconds,label){
     const {label:note,snap}=sample(bowl||product,seconds)
     return `<div class="b-bar"><div><span>${label}</span><strong>${note}</strong></div><div class="b-track"><i style="width:${snap*100}%"></i></div></div>`
   }
   function recommendation(){
     if(bowl.occasion==='On the go')return 'You designed this to travel dry. Milk is a stress test. I’d pack a portion, take the bus and count the pieces that survived the ride.'
     if(bowl.twist==='Color shift')return 'I’d time two things in a real bowl. Does the milk change color before the crunch starts to fade?'
     if(bowl.twist==='Two textures')return 'I’d taste each shape separately, then together. I want to know if a soft piece makes the other seem even crunchier.'
     if(bowl.occasion==='School rush')return 'I’d ask a family when they pour the milk. A busy morning can mean five minutes between pouring a bowl and sitting down.'
     return 'I’d watch someone eat while reading the paper. Those pauses between spoonfuls tell me how long a new cereal needs to stay crisp.'
   }
   function render(motion='',focus=false){
     clearInterval(clockTimer);clockTimer=undefined
     let title,copy,choices
     if(!bowl){
       title='The last spoonful'
       copy=`<p>${get().product?'You designed '+esc(product.name)+'. Let’s try it in milk.':'I’ve put a bowl of Honey Skies on the table.'} Pour the milk and take the first bite. Then wander through the site. Your cereal will keep softening while you’re away.</p>`
       choices=btn('pour','Pour & take a bite',true)+btn('studio',get().product?'Edit my recipe':'Invent my own')
     }else if(!sampled()){
       title=motion==='pour'?'The clock is running':'Back for another bite?'
       copy=`<p>The first bite was crisp. Explore for a while, then use the little bowl to come back. You can also compare right now.</p>
       ${bar(fresh(),'<span class="b-clock">'+clock(fresh())+'</span> in milk')}`
       choices=btn('taste','Take another bite',true)+btn('leave','Keep exploring')+btn('mondaytest','Try the Monday test')
       if(!matches())choices+=btn('pour','Replace with '+esc(product.name))
     }else{
       const elapsed=bowl.tasted
       const later=trial()
       title=preview?'A little later…':elapsed<15?'That was quick!':'Two bites, one bowl'
       const stayed=sample(bowl,later).label==='Crisp'
       copy=`<p>${preview?'Here’s a simulated preview. Your actual second bite was at '+clock(elapsed)+'.':'You came back after '+clock(elapsed)+'. '+(stayed?'Both bites are still crisp. Try the preview to hear what a longer pause might do.':'Play each bite to hear what changed.')}</p>
       ${bar(0,'First bite')}${bar(later,(preview?'Preview · ':'Second bite · ')+clock(later))}
       <div class="b-play">${btn('first','Play first')}${btn('last',preview?'Play preview':'Play second')}${preview?btn('preview','Real time'):elapsed<600?btn('preview','Preview 10 min'):''}</div>
       <p>${recommendation()}</p>`
       choices=btn('report','Your report',true)+btn('studio','Redesign it')+btn('reset',matches()?'Start over':'Test '+esc(product.name))
     }
     notes.innerHTML=`<h2 id="story-title" tabindex="-1">${title}</h2>${copy}<div class="b-links">${choices}</div>
      <p class="b-fine">Real elapsed time. Simulated textures and sounds. <span class="b-audio" role="status"></span></p>`
     draw(motion)
     if(bowl&&!sampled())clockTimer=setInterval(tick,1000)
     if(focus){root.scrollTop=0;$('#story-title').focus({preventScroll:true})}
   }
   panel.onclick=e=>{
     const button=e.target.closest('[data-bite]')
     if(!button)return
     const key=button.dataset.bite
     if(key==='pour'){
       const {name,texture,flavor,occasion,twist}=product
       preview=false
       bowl={started:Date.now(),name,texture,flavor,occasion,twist}
       record('bowl',bowl)
       render('pour',true)
       sound(0,true)
     }else if(key==='taste'){
       bowl={...bowl,tasted:fresh()}
       record('bowl',bowl)
       window.dispatchEvent(new CustomEvent('experiment',{detail:'spoonful'}))
       render('taste',true)
       sound(bowl.tasted)
     }else if(key==='first'||key==='last'){
       sound(key==='first'?0:trial())
     }else if(key==='preview'){
       preview=!preview
       render('taste')
       $('[data-bite=preview]').focus({preventScroll:true})
       sound(trial())
     }else if(key==='reset'){
       preview=false;bowl=null
       record('bowl',null)
       render('',true)
     }else if(key==='leave')window.Journey.leave()
     else window.Journey.go(key)
   }
   render()
 }
 return {mount,close}
})()
