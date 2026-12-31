import * as T from './three.js'

// A single camera on the walkable scene. A station borrows control of it until
// the visitor steps back. No extra renderer, document navigation or RAF loop.
export function makePlay({scene,camera,surface,dog,stop,restore,where,play,api}){
 const village=document.querySelector('#village')
 const hud=document.createElement('section')
 hud.id='station';hud.hidden=true
 hud.innerHTML='<header><button id="stepout"></button><span></span><button id="rewind">Restart</button></header><article><div role="status"><small></small><h2></h2><p></p></div><nav></nav></article>'
 surface.parentElement.append(hud)
 const $=s=>hud.querySelector(s),deck=$('article'),nav=$('nav')
 const ray=new T.Raycaster(),point=new T.Vector2()
 let current=null
 const aim=new T.Vector3(),end=new T.Vector3()
 function close(){
  const c=current;if(!c)return
  current=null
  for(const fn of c.exits)fn()
  c.clear();c.root.removeFromParent()
  if(c.chase)camera.clearViewOffset()
  hud.hidden=true;nav.replaceChildren()
  village.classList.remove('at-station')
  surface.style.cursor=''
  restore()
  if(!api.busy())surface.focus({preventScroll:true})
 }
 function open(setup,mode=false,location='',restart=!!mode){
  const chase=mode==='run'
  close();stop()
  const w=where(),root=new T.Group(),picks=new Map(),exits=[]
  let ticks=[],hotkey=null,elapsed=0,dirty=true,finished=false
  const c=current={root,scarf:api.scarf,exits,chase,dirty:()=>{dirty=true},close,dispose(fn){exits.push(fn)},
   key(fn){hotkey=fn},pick(o,fn,label){picks.set(o,{fn,label});return o},
   tick(fn){ticks.push(fn)},
   clear(){
    picks.clear();ticks=[];hotkey=null
    const materials=new Set(),geos=new Set()
    root.traverse(o=>{
     if(o.isInstancedMesh)o.dispose()
     if(o.geometry&&!o.isSprite)geos.add(o.geometry)
     if(o.material)for(const mat of [].concat(o.material))materials.add(mat)
    })
    for(const g of geos)g.dispose()
    for(const mat of materials){mat.map?.dispose();mat.dispose()}
    root.clear()
   },
   play(id){close();play(id)},
   run(id){close();api.run(id)},
   win(title,text){
    if(finished||current!==c)return
    finished=true;picks.clear();hotkey=null
    c.ui({title:title||'Complete',text,status:'Saved · '+w.name,buttons:[['Keep exploring',close,'primary'],['Play again',()=>open(setup,mode,location,restart)]]})
   },
   label(text,x,y,z,width=1.42,color='#16343c'){
    const cv=document.createElement('canvas'),p=cv.getContext('2d')
    const font='bold 44px Arial,sans-serif'
    p.font=font;cv.width=Math.ceil(p.measureText(text).width+48);cv.height=74
    p.fillStyle=typeof color==='number'?'#'+color.toString(16).padStart(6,'0'):color
    p.beginPath();p.roundRect(1,1,cv.width-2,72,20);p.fill()
    p.strokeStyle='#fff6cda6';p.lineWidth=2;p.stroke()
    p.fillStyle='#fff9e5';p.font=font;p.textBaseline='middle';p.textAlign='center';p.fillText(text,cv.width/2,39)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}))
    sprite.renderOrder=30;sprite.scale.set(width,Math.min(.48,width*74/cv.width),1);sprite.position.set(x,y,z);root.add(sprite);return sprite
   },
   status(text){if(current===c)$('small').textContent=text},
   ui({title,text,status,buttons=[]}){
    if(current!==c)return
    $('h2').textContent=title||'';$('p').textContent=text||'';$('small').textContent=status||''
    nav.replaceChildren()
    buttons.forEach(([label,fn,kind])=>{
     const b=document.createElement('button');b.textContent=label;b.type='button';b.disabled=!fn
     if(kind)b.className=kind
     b.onclick=()=>{if(current===c&&b.isConnected)fn()}
     nav.append(b)
    })
    deck.scrollTop=0;dirty=true
   },
   pickAt(e){
    if(!picks.size||!root.parent)return
    const b=surface.getBoundingClientRect()
    point.set(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
    ray.setFromCamera(point,camera)
    const hits=ray.intersectObjects(Array.from(picks.keys()),true)
    hits.sort((a,b)=>Number(b.object.isSprite||0)-Number(a.object.isSprite||0))
    for(const h of hits){
     let node=h.object
     let v=node;while(v?.visible)v=v.parent
     if(v)continue
     while(node&&node.visible){
      if(picks.has(node))return picks.get(node)
      node=node.parent
     }
    }
   },
   onKey(e,k){
    if(k==='tab'||(k==='enter'||k===' '&&!chase)&&e.target.closest('button:focus-visible'))return
    e.preventDefault();e.stopImmediatePropagation()
    if(e.repeat)return
    if(k==='escape')close()
    else if(/^[1-9]$/.test(k))nav.children[+k-1]?.click()
    else if(hotkey)hotkey(k)
    else if(k==='enter'||k==='e')nav.querySelector('.primary')?.click()
   },
   step(dt){
    elapsed+=dt
    if(chase){
     if(dirty){
      const W=surface.clientWidth,H=surface.clientHeight,low=deck.getBoundingClientRect().top,high=$('header').getBoundingClientRect().bottom
      const half=Math.max(3.10*H/Math.max(100,low-high),4.5*H/W)
      const d=half/Math.tan(Math.PI*camera.fov/360)
      camera.setViewOffset(W,H,0,(H-high-low)*.5,W,H)
      const angle=.37
      aim.copy(root.position);aim.y+=1.87;aim.z+=1.57
      end.copy(aim);end.z+=Math.cos(angle)*d;end.y+=Math.sin(angle)*d
      dirty=false
     }
     camera.position.lerpVectors(origin,end,1-(1-Math.min(1,elapsed/.48))**3)
     camera.lookAt(aim);camera.updateMatrixWorld()
    }
    for(const fn of ticks){if(c!==current)break;fn(elapsed,dt)}
   }
  }
  const origin=camera.position.clone()
  if(chase)origin.set(0,9,14)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)elapsed=.5
  if(chase){
   // The track spans the arrival avenue. Borrow the walking rig, then hand it
   // back to the island before disposing any track geometry.
   root.position.set(0,.02,2);root.scale.setScalar(2.22);scene.add(root)
   c.runner=dog;c.pose=w.pose
   c.dispose(()=>{scene.add(dog);dog.scale.setScalar(1);dog.rotation.set(0,0,0)})
   w.prepare()
  }
  hud.hidden=false;village.classList.add('at-station')
  $('#stepout').textContent='← '+w.name;$('#stepout').onclick=close
  $('header span').textContent=location||w.label
  $('#rewind').hidden=!restart;$('#rewind').onclick=()=>open(setup,mode,location,restart)
  surface.focus({preventScroll:true})
  setup(c)
  return c
 }
 new ResizeObserver(()=>current?.dirty()).observe(deck)
 surface.addEventListener('pointermove',e=>{
  if(!current||e.pointerType!=='mouse')return
  const hit=current.pickAt(e);surface.style.cursor=hit?'pointer':'default'
 })
 surface.addEventListener('click',e=>{
  if(current)current.pickAt(e)?.fn()
 })
 return {open,close,get active(){return !!current},get current(){return current}}
}
