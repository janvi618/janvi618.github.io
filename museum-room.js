"use strict";
/* The village borrows the study itself, so its pins, lighting, journal and
   discovery order stay in sync with the rest of Janavi's world. */
window.enterMuseumRoom=function enterMuseumRoom(node,{open,refresh}){

 const study=document.getElementById('museum')
 const q=selector=>study.querySelector(selector)
 const all=selector=>[...study.querySelectorAll(selector)]
 const anchor=document.createComment('Study')
 study.replaceWith(anchor)
 const room=document.createElement('div')
 room.className='relic-room'
 room.append(study)
 node.replaceChildren(room)
 const image=q('.ms-room img')
 image.loading='eager'
 const info=q('#ms-reveal')
 const objects=all('[data-find]')
 const box=q('[data-find="drawer"]')
 const details=q('.ms-detail')
 const action=q('.ms-action')
 const destinations={bag:'momo',postcard:'momo',robot:'evaluation',notebook:'sensors',prototype:'studio',boots:'trail',collar:'meet',drawer:'report'}
 // Positions are in the original 1586 × 992 illustration.
 const pieces={
  bag:['Bag',13,24,23],postcard:['Castle',37,18,25],robot:['Robot',88,15,16],
  notebook:['Notes',24,51,19],prototype:['Heart',73,42,19],boots:['Shoes',14,78,27],collar:['Collar',39,76,20]
 }
 const strip=document.createElement('div')
 strip.className='relic-key'
 strip.setAttribute('role','group')
 strip.setAttribute('aria-label','Your first three finds shape the idea, person and constraint')
 strip.innerHTML=['Idea','Person','Constraint'].map(tag=>`<div class="relic-part">
   <i aria-hidden="true"></i><span>${tag}<b></b></span></div>`).join('')+
   '<button class="relic-chest" type="button" aria-controls="ms-reveal"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"/><path d="M12 14v3"/></svg><span></span></button>'
 const chest=strip.querySelector('button')
 const slots=[...strip.querySelectorAll('.relic-part')]
 const stage=q('.ms-stage')
 stage.append(strip)
 let last='',selected='',removed=false
 const sync=()=>{
  const state=Journey.get()
  const found=state.museum.filter(id=>Object.hasOwn(pieces,id)).slice(0,3)
  const complete=state.museum.includes('drawer'),ready=found.length===3
  const current=q('[data-find][aria-pressed=true]')
  selected=current?.dataset.find||''
  const key=state.museum.join('|')
  const changed=key!==last
  last=key
  if(changed||!strip.dataset.built){
   strip.dataset.built='true'
   strip.classList.toggle('ready',ready)
   strip.classList.toggle('opened',complete)
   slots.forEach((slot,index)=>{
    const id=found[index]
    if(slot.dataset.entry===(id||''))return
    slot.dataset.entry=id||''
    const medal=slot.querySelector('i')
    const name=slot.querySelector('b')
    slot.classList.toggle('filled',!!id)
    if(!id){medal.style.backgroundImage='';name.textContent='Hidden';return}
    const [label,x,y,diameter]=pieces[id]
    // Crop each medallion around its original point in the illustration.
    const side=diameter/100
    const ax=(x-50*side)/(1-side)
    const ay=(y-50*side*1586/992)/(1-side*1586/992)
    medal.style.background=`url(assets/room.webp) ${ax}% ${ay}% / ${100/side}% auto`
    name.textContent=label
   })
   const label=complete?'Read brief':ready?'Open drawer':found.length+' / 3'
   chest.querySelector('span').textContent=label
   chest.setAttribute('aria-label',ready?label:'Locked drawer, '+found.length+' of 3 pieces found')
  }
  const text=info.querySelector('p')
  if(selected==='postcard'){
   text.textContent='I spent part of my studies in Scotland. When I brought Momo here in the game, I gave him a castle full of lights and a very patient lake monster.'
  }
  if(selected==='postcard'||selected==='bag')action.textContent='Play The Lost Atlas'
  if(selected==='boots')action.textContent='See my offline planner'
  if(!selected&&!found.length){
   text.textContent='Choose three glowing objects to open the drawer. The first gives you an idea, the second someone to design for, and the third a twist.'
  }
  if(selected==='drawer'&&complete){
   info.querySelector('.ms-label').textContent='Drawer unlocked · Your design challenge'
   text.textContent='You put this brief together, one find at a time. What would you sketch first? Your report has a copy to take along.'
  }
  room.classList.toggle('relic-revealed',selected==='drawer'&&complete)
  room.classList.toggle('relic-full',state.museum.length===objects.length)
  if(state.museum.length===objects.length)q('.ms-score').textContent='All 8 treasures found'
  if(changed)refresh?.()
 }
 // Let the original study handle every search, including locked drawer attempts.
 // Its inline actions for destinations would have taken us out of the village.
 function visit(e){
  if(!e.target.closest('.ms-action'))return
  const unlocked=Journey.get().museum.includes('drawer')
  if(!selected||selected==='drawer'&&!unlocked)return
  if(!destinations[selected])return
  e.preventDefault();e.stopPropagation()
  open(destinations[selected])
 }
 function afterClick(e){
  if(e.target.closest('[data-find],.ms-nav button'))sync()
 }
 function openDrawer(){
  box.click()
  details.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 const updateAfterStory=new MutationObserver(sync)
 updateAfterStory.observe(info,{childList:true})
 study.addEventListener('click',visit,true)
 study.addEventListener('click',afterClick)
 chest.addEventListener('click',openDrawer)
 // Original selections can persist across visits.
 last=Journey.get().museum.join('|')
 sync()
 return ()=>{
  if(removed)return
  removed=true
  updateAfterStory.disconnect()
  study.removeEventListener('click',visit,true)
  study.removeEventListener('click',afterClick)
  chest.removeEventListener('click',openDrawer)
  details.querySelector(".v-onward")?.remove()
  strip.remove()
  anchor.replaceWith(study)
  room.remove()
 }
}
