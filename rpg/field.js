import * as T from './three.js'

// A quest owns only its extra scenery, interaction points and journal. World
// navigation, Momo, collision, camera and the render loop stay with the island.
export function releaseProps(root){
 const materials=new Set(),shapes=new Set(),textures=new Set()
 root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.geometry&&!o.isSprite)shapes.add(o.geometry)
  if(o.material)for(const m of [].concat(o.material))materials.add(m)
 })
 for(const g of shapes)g.dispose()
 for(const m of materials){if(m.map)textures.add(m.map);m.dispose()}
 for(const t of textures)t.dispose()
 root.clear()
}

export function createField({surface,player,api,dog,id,clearRoom,close,leave,win,end,register,approach,stop,place,dirty}){
 const root=new T.Group(),key='janavi.onfoot.v1.'+id
 const markers=new Map(),dispose=[],ticks=[],barriers=[]
 let elapsed=0,alive=true,memory={}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&typeof data==='object'&&!Array.isArray(data))memory=data
 }catch{}
 const panel=document.createElement('aside')
 panel.id='onfoot';panel.setAttribute('aria-label','Current challenge')
 panel.innerHTML='<header><button type="button" class="fold" aria-expanded="true"><span></span></button><button type="button" class="leave">Leave</button></header><div class="brief" role="status"><small></small><p></p></div><nav></nav><div class="places" hidden></div>'
 surface.parentElement.append(panel)
 // Measure only when the journal changes size. Labels then avoid even a
 // wrapped instruction, the route picker or an open research note.
 const bounds={right:0,bottom:0}
 const observer=new ResizeObserver(()=>{
  bounds.right=panel.offsetLeft+panel.offsetWidth
  bounds.bottom=panel.offsetTop+panel.offsetHeight
  dirty()
 })
 observer.observe(panel)
 dispose.push(()=>observer.disconnect())
 const $=s=>panel.querySelector(s),nav=$('nav'),places=$('.places')
 if(window.Science?.note(id)){
  const note=document.createElement('div')
  note.className='method'
  note.innerHTML=window.Science.render(id)
  const summary=note.querySelector('summary'),entry=note.querySelector('details')
  const question=summary.textContent
  summary.textContent='The science'
  summary.setAttribute('aria-label','The science behind '+window.Science.note(id)[0])
  entry.ontoggle=()=>{
   summary.textContent=entry.open?question:'The science'
   if(entry.open)panel.scrollTop=note.offsetTop-54
   else panel.scrollTop=0
  }
  panel.append(note)
 }
 const button=(label,fn,kind='')=>{
  const b=document.createElement('button');b.type='button'
  b.textContent=label;b.disabled=!fn;b.className=kind||''
  b.onclick=()=>{if(alive&&b.isConnected){api.sound();fn()}}
  return b
 }
 function fold(hide){
  panel.classList.toggle('folded',hide)
  $('.fold').setAttribute('aria-expanded',String(!hide))
  places.hidden=true
  dirty()
 }
 $('.fold').onclick=()=>fold(!panel.classList.contains('folded'))
 $('.leave').onclick=leave
 function list(){
  if(places.hidden)return
  places.replaceChildren(...Array.from(markers,([h,o])=>button(o.title,()=>walk(h),o.el.classList.contains('tracked')?'primary':'')))
 }
 function toggle(){
  const open=places.hidden
  fold(false);places.hidden=!open;list();panel.scrollTop=0
 }
 function walk(h,fn){
  const o=markers.get(h)
  if(!o||!alive)return
  places.hidden=true
  approach(o,fn)
 }
 function spot({title,x,z,y=2,r=0,range=2.55,stand,action,object,color}){
  const o=register(title,x,z,y,action,'field',range,stand||{x,z:r?z+r+.86:z})
  Object.assign(o,{object,r,color})
  if(color)o.el.style.setProperty('--gem',color)
  const h={
   rename(s){if(o.title===s)return;o.title=s;o.el.lastElementChild.textContent=s;o.el.setAttribute('aria-label',s);dirty();list()},
   mark(earned,tracked){o.el.classList.toggle('earned',!!earned);o.el.classList.toggle('tracked',!!tracked);list();dirty()},
   remove(){if(!markers.delete(h))return;o.el.remove();o.retire();list();dirty()}
  }
  markers.set(h,o);list();dirty();return h
 }
 function run(k){if(alive){close();api.run(k)}}
 const ctx={
  root,id,api,player,dog,memory,walk,spot,run,play:run,close,place,stop,
  block(x,z,r){barriers.push({x,z,r})},
  radar(draw){ctx.drawRadar=draw;dirty()},
  face(x,z){player.cam=player.dir=Math.atan2(x-player.x,player.z-z);dirty()},
  save(){if(alive)try{localStorage.setItem(key,JSON.stringify(memory))}catch{}},
  tick:f=>ticks.push(f),dispose:f=>dispose.push(f),
  end(title,text,buttons){if(alive){close();end(title,text,buttons)}},
  win(title,text){
   if(!alive)return
   try{localStorage.removeItem(key)}catch{}
   close()
   if(win)win()
   else end(title||'Complete',text,[['Keep exploring',()=>{}],['Play again',()=>api.run(id)],['The science',()=>api.run('!science/1')]])
  },
  status(s){$('small').textContent=s||''},
  ui({title,text,status,buttons=[]}){
   if(!alive)return
   fold(false);$('.fold span').textContent=title
   $('p').textContent=text||'';ctx.status(status)
   nav.replaceChildren(...buttons.map(args=>button(...args)))
   panel.scrollTop=0
  }
 }
 return {root,ctx,id,clearRoom,toggle,leave,bounds,barriers,
  key(k){if(k==='escape'&&!places.hidden){places.hidden=true;return true}
   if(/^[1-9]$/.test(k)){(places.hidden?nav:places).children[+k-1]?.click();return true}
   return false
  },
  step(dt){elapsed+=dt;for(const fn of ticks){if(!alive)break;fn(elapsed,dt)}},
  destroy(){
   alive=false;stop()
   for(const f of dispose)f()
   for(const o of markers.values())o.el.remove()
   panel.remove();root.removeFromParent();releaseProps(root);markers.clear()
  }
 }
}
