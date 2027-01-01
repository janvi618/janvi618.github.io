import {makePlay} from './play.js?v=lookout'
import {makeAtlas,regions} from './atlas.js?v=expedition'
import {region} from './regions.js?v=perch'
import {experiment} from './experiments.js?v=lookout'
import {createField} from './field.js?v=expedition'
import {floor} from './floor.js'
import {mercado} from './mercado.js?v=expedition'
import {outdoors} from './outdoors.js?v=expedition'
import {owl} from './owl.js?v=perch'
import {loch} from './loch.js?v=expedition'
import {canopy} from './canopy.js?v=expedition'
import {ice} from './ice.js?v=expedition'
import {yard} from './yard.js'
import {activity} from './activities.js?v=lookout'
import {demo} from './demos.js?v=lookout'
import * as T from './three.js'
import {makeMomo} from './momo.js?v=atlas'
import {island,room,sites,keys,keeper,horizon,coast,height} from './scenery.js'
const {PI,sin,cos,hypot,atan2,min,max,abs,round}=Math,TAU=PI*2,V=T.Vector3
const clamp=(n,a,b)=>max(a,min(b,n)),wrap=a=>atan2(sin(a),cos(a)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const $=s=>document.querySelector(s)
const characters=['Pip','Sol','Bolt','Iris','Fig','Bay','Fern']
const sides=['N','NE','E','SE','S','SW','W','NW']
function mark(g,c){
 const ring=new T.Mesh(new T.TorusGeometry(.29,.035,6,24),new T.MeshBasicMaterial({color:c}))
 const star=new T.Mesh(new T.OctahedronGeometry(.19),new T.MeshBasicMaterial({color:0xffecaf}));star.scale.y=1.5
 g.add(ring,star)
}
function floorShade(){
 const cv=document.createElement('canvas');cv.width=cv.height=96
 const ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(48,48,4,48,48,47)
 gr.addColorStop(0,'rgba(15,10,19,.67)');gr.addColorStop(.56,'rgba(25,12,24,.34)');gr.addColorStop(1,'rgba(10,20,25,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
 const m=new T.Mesh(new T.PlaneGeometry(1.6,2.24),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));m.rotation.x=-PI/2
 return m
}
function inHouse(x,z,b,margin){
 const dx=x-b.x,dz=z-b.z
 return abs(dx*b.c+dz*b.s)<5.93+margin&&abs(dz*b.c-dx*b.s)<4.75+margin
}
export function boot(api){
 const root=$('#village'),surface=$('#worldscreen'),labels=$('#waypoints'),radar=$('#radar'),ctx=radar.getContext('2d')
 const gl=surface.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!gl)throw new Error('WebGL 2 unavailable')
 const lite=!!(navigator.deviceMemory&&navigator.deviceMemory<=3)
 const renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:false})
 let pixels=lite?520000:1420000

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.11,255)
 const sun=new T.DirectionalLight(0xffebc6,2.0),hemi=new T.HemisphereLight(0xfff8e0,0xc2aea1,1.67),fill=new T.DirectionalLight(0xadc7ff,.53)
 scene.add(sun,hemi,fill);sun.position.set(33,55,22);fill.position.set(-23,18,-33)
 renderer.shadowMap.enabled=!lite;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true;sun.shadow.mapSize.set(1280,1280)
 sun.shadow.normalBias=.033;sun.shadow.bias=-.00045
 scene.background=new T.Color(0x3983c1);scene.fog=new T.Fog(0xbedce5,28,89)
 const momo=makeMomo(T),dog=momo.root,shade=floorShade(),figShadow=floorShade()
 dog.traverse(m=>{m.castShadow=false;m.receiveShadow=true})
 scene.add(dog,shade,figShadow)
 const field=island(lite),cache=new Map([['',field]]),backdrop=new T.Group(),sky=horizon(backdrop,lite)
 scene.add(backdrop)
 const units=Array.from({length:7},(_,i)=>keeper(i))
 const tapRing=new T.Mesh(new T.RingGeometry(.28,.34,36),new T.MeshBasicMaterial({color:0xfff2b4,transparent:true,side:T.DoubleSide}))
 tapRing.rotation.x=-PI/2;tapRing.visible=false;scene.add(tapRing)
 // A short-lived burst at the actual world position of a find.
 const burst=new T.Group(),shard=new T.OctahedronGeometry(.083),glint=new T.MeshBasicMaterial({color:0xffe686})
 for(let i=0;i<16;i++)burst.add(new T.Mesh(shard,glint))
 scene.add(burst);burst.visible=false
 let sparkleTime=-2
 const familiar=new T.Group();mark(familiar,0x76efdd);familiar.scale.setScalar(.5);scene.add(familiar)
 const aim=new V(),project=new V(),ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0)
 const game={x:0,z:6.8,dir:0,cam:0,tilt:.18,zoom:5.65,lift:0,vy:0,speed:0}
 let area=null,here=null,npc,spots=[],near=null,path=[],end=null,travelling=false,night=false,skyMemo=null
 let destinationYaw=null,isTracker=false,thumb=null,drag=null,joyX=0,joyZ=0,t=0,last=0,frame=0,active=false
 const input=new Set()
 let paused=false,dpr=1,runningSlow=0,width=0,heightPx=0,lastPin='',load=lite?1:0,prevView=''
 let rendered=0,zone=-1,quest=null,original=null,viewBefore=null,arrivalAction=null
 const board=makePlay({scene,camera,surface,dog,stop,api,play:id=>api.run(id),
  where:()=>({
   name:zone>=0?regions[zone].name:api.names[here]||'Square', label:zone>=0?'The Lost Atlas':'Janavi’s World',
   x:0,z:zone>=0?-6.35:here?.8:7,pose:momo.update,
   prepare(){
    familiar.visible=shade.visible=burst.visible=false
    npc.root.visible=figShadow.visible=false
    for(const p of area.walls||[])p.visible=p.userData.wall!=='south'
    for(const p of area.stations||[])p.visible=true
    renderer.shadowMap.needsUpdate=true
   }
  }),
  restore(){
   npc.root.visible=shade.visible=figShadow.visible=true
   renderer.shadowMap.needsUpdate=true;resize();position();sync();resume()
  }
 })
 const trips=['owl','loch','market','canopy','ice']
 const games=[owl,loch,mercado,canopy,ice]
 const atlas=makeAtlas({api,board,startTrial,classic,walk:j=>approach(spots[j]),travel:sail,mark:annotate,sync})
 function endDialogue(title,text,buttons){
  board.open(c=>c.ui({title,text,buttons:buttons.map(([label,fn,kind])=>[label,()=>{c.close();fn()},kind])}),false,zone>=0?regions[zone].name:api.names[here]||'Square')
 }
 function place(x,z,dir=0){
  stop();Object.assign(game,{x,z,dir,cam:dir,lift:0,vy:0});prevView=''
 }
 function closeQuest(){
  if(!quest)return
  const old=quest;quest=null
  old.destroy()
  root.classList.remove('in-field')
  spots=original;original=null;near=null
  for(const spot of spots)if(spot.gem)spot.gem.visible=true
  npc.root.visible=figShadow.visible=true
  Object.assign(game,viewBefore)
  if(blocked(game.x,game.z))place(0,zone>=0?-9.7:here?5.7:6.5)
  $('#r-map span').textContent=zone>=0?'Atlas':'Map'
  $('#r-map').setAttribute('aria-label',zone>=0?'Atlas routes and travel':'Island map and fast travel')
  renderer.shadowMap.needsUpdate=true
  position();sync();resume()
 }
 function fieldGame(id,setup,win,clearRoom=false,leave=closeQuest){
  board.close();closeQuest();stop()
  viewBefore={tilt:game.tilt,zoom:game.zoom}
  original=spots;spots=[];near=null
  for(const o of original){o.el.hidden=true;if(o.gem)o.gem.visible=false}
  root.classList.add('in-field')
  renderer.shadowMap.needsUpdate=true
  $('#r-map span').textContent='Walk to'
  $('#r-map').setAttribute('aria-label','Walk to a challenge location')
  const dirty=()=>{prevView=''}
  const register=(...args)=>{
   const o=annotate(...args)
   o.retire=()=>{if(o===end)clearPath();if(o===near)near=null;spots=spots.filter(v=>v!==o)}
   return o
  }
  quest=createField({surface,player:game,api,dog,id,clearRoom,close:closeQuest,leave,win,end:endDialogue,register,approach,stop,place,dirty})
  scene.add(quest.root)
  if(clearRoom){npc.root.visible=figShadow.visible=false;if(id!=='museum'&&id!=='fetch')place(0,6.36)}
  if(zone>=0&&dist(game,{x:0,z:-9.7})>1.55)place(0,-9.7)
  // Inés greets the player at the counter. Keep the central aisle clear
  // so she doesn't stand between Momo and the camera at the back stalls.
  if(zone===2){
   const host=npc.root
   host.position.set(1.38,1.02,-11.72)
   figShadow.position.set(1.38,.023,-11.72)
   quest.ctx.dispose(()=>{
    host.position.set(0,1.02,0)
    figShadow.position.set(0,.023,0)
   })
  }
  game.tilt=clearRoom?.47:zone>=0?.255:.32;game.zoom=clearRoom?6.7:zone>=0?6.45:5.9
  setup(quest.ctx)
  if(!quest)return
  position();dirty();resume()
  surface.focus({preventScroll:true})
 }
 function classic(i,finish){
  // Preserve the older puzzles and their in-progress saves after the story.
  fieldGame('atlas-'+i,c=>outdoors(i,c),finish)
 }
 function startTrial(i,win){
  // Keep the original market basket and use fresh keys for revised chapters.
  fieldGame(i===2?'atlas-2':'field-'+trips[i],games[i],()=>{
   api.stamp(trips[i]);win()
  })
 }
 function expedition(i){
  // Only the current unlocked challenge can advance the story. A practice
  // trip can be played at any time and never moves an Atlas checkpoint.
  if(atlas.readyFor(i)){sail(i);atlas.trial();return}
  const id=trips[i]
  enter(id);resume()
  const back=()=>api.travel('harbor')
  fieldGame(id,games[i],()=>{
   const next=api.stamp(id)
   back()
   const buttons=[next?['Visit '+regions[trips.indexOf(next)].name,()=>api.run(next),'primary']:['Field journal',()=>api.run('!fieldwork'),'primary'],
    ['The Lost Atlas',()=>api.run('momo')],[i===2?'Shop again':'Play again',()=>api.run(id)]]
   if(next)buttons.push(['Field journal',()=>api.run('!fieldwork')])
   endDialogue(['Owl located','Report sealed','Delivered to Inés','Path cooled','Pail delivered'][i],
    ['Two bearings pointed to the same maple.','Ewan has the evidence from both bays.','Five items, 79 pesos.','Four stretches of path under two trees.','A thin layer of dark dust changed how much light the ice absorbed.'][i]+
    (next?' Field stamp earned. Your story checkpoint is unchanged.':' All five field stamps collected! Your Atlas story is saved separately.'),buttons)
  },false,back)
 }
 function converse(index,reply=false){
  const {who,role,message,question,action,done}=api.conversation(index,reply)
  board.open(c=>{
   const buttons=[[action[1],()=>c.run(action[0]),'primary']]
   if(!reply)buttons.push([question,()=>converse(index,true)])
   if(done)buttons.push(['Next quest',()=>c.run('!journal')])
   buttons.push(['Keep exploring',c.close])
   c.ui({title:who,status:role,text:message,buttons})
  },false,api.names[here]||'The village square')
 }
 function routes(){
  if(quest)return quest.toggle()
  if(zone>=0)return atlas.map()
  const owned=api.owned()
  board.open(c=>c.ui({title:'Where to next?',status:owned.length+'/6 seals · Fast travel',
   text:'Choose a building or set sail from the Harbor. A tick marks a seal you’ve earned.',
   buttons:[...Object.entries(api.names).map(([k,name])=>[name+(owned.includes(k)?' ✓':''),()=>c.run('@'+k)]),
    ['The Lost Atlas',()=>c.play('momo'),'primary'],['Science trips',()=>c.run('!fieldwork')],[here?'Square':'Illustrated map',()=>c.run(here?'@home':'map')]]
  }),false,'Janavi’s World')
 }
 function sail(i){
  board.close();enter('atlas'+i);resume()
 }
 function play(id){
  board.close();resume()
  if(trips.includes(id))return expedition(trips.indexOf(id))
  if(id==='momo'||id==='sail'){
   const fresh=!api.gift()
   sail(atlas.current)
   if(fresh)board.open(c=>{
    const pick=role=>{api.choose(role);c.close();atlas.guide()}
    c.ui({title:'The Lost Atlas',text:'The wind scattered five pages of Janavi’s atlas. Choose a gift for Momo. Tracker runs faster. Scholar rules out a wrong answer at each lock.',status:'Chapter 1 · Minneapolis',buttons:[['Tracker',()=>pick('tracker'),'primary'],['Scholar',()=>pick('scholar')],['Science trips',()=>c.run('!fieldwork')]]})
   },false,'Momo’s Quest')
   else atlas.guide()
   return
  }
  const collection=['study','cabinet','chest','tinybot'].includes(id)
  if(collection||['fetch','!pack','!sundial'].includes(id))
   return fieldGame(collection?'museum':id,c=>yard(id,c),null,collection||id==='fetch')
  const launch=['studio','bowl','critic','judge','office','crunch','aromas','spoonful'].includes(id)?experiment:
    ['dilemma','ratings','signals-demo','trail-demo'].includes(id)?demo:activity
  fieldGame(id,c=>floor(c,world=>launch(id,world)),null,true)
 }
 const inputs=['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright','q','r','shift',' ']
 const light=()=>{
  const midnight=api.night()&&!here
  if(skyMemo===midnight+'-'+here)return
  skyMemo=midnight+'-'+here;night=midnight
  scene.fog.color.setHex(night?0x263762:0xc4dae8)
  const indoor=here&&zone<0
  scene.background.setHex(indoor?0x1d3039:night?0x101638:0x2971bd)
  hemi.color.setHex(indoor?0xfff1db:night?0x9dbefa:0xfffbf5)
  hemi.groundColor.setHex(night?0x807698:0xad9990)
  hemi.intensity=indoor?1.95:night?1.26:1.62
  sun.position.set(indoor?6:32,indoor?28:54,indoor?9:24)
  sun.intensity=indoor?1.48:night?.65:2.07
  sun.color.setHex(night?0x92bbff:0xffe3be)
  fill.intensity=night?.27:.48
  const r=indoor?14:46
  Object.assign(sun.shadow.camera,{top:r,right:r,left:-r,bottom:-r,near:.5,far:120})
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
 }
 function spawn(key,old){
  let x=0,z=key?5.7:6.5,yaw=0
  if(zone>=0)z=12
  const portal=sites.find(b=>b.key===old)
  if(!key&&portal){
    x=portal.dx-portal.s*2.28;z=portal.dz+portal.c*2.28;yaw=atan2(-portal.s,-portal.c)
  }
  if(old===null||api.resuming()||zone>=0||key==="harbor"&&old?.startsWith("atlas")){
   try{
    const pos=JSON.parse(localStorage.getItem('janavi.trailhead.'+(key||'square')))
    if(pos&&[pos.x,pos.z,pos.yaw].every(Number.isFinite)&&!blocked(pos.x,pos.z,.51)){x=pos.x;z=pos.z;yaw=pos.yaw}
   }catch{}
  }
  Object.assign(game,{x,z,dir:yaw,cam:yaw,tilt:here?.225:.155,zoom:here?4.97:5.85,speed:0,lift:0,vy:0})
  position()
 }
 function save(){
  if(here===null)return
  try{localStorage.setItem('janavi.trailhead.'+(here||'square'),JSON.stringify({x:game.x,z:game.z,yaw:game.cam}))}catch{}
 }
 function resize(){
  width=surface.clientWidth||innerWidth;heightPx=surface.clientHeight||innerHeight
  board.current?.dirty()
  camera.aspect=width/heightPx;camera.fov=camera.aspect<.81?68:57;camera.updateProjectionMatrix()
  dpr=min(max(1.25,window.devicePixelRatio||1),1.8,Math.sqrt(pixels/width/heightPx))
  renderer.setPixelRatio(dpr);renderer.setSize(width,heightPx,false)
 }
 function annotate(title,x,z,y,action,kind='object',range=3,stand=null){
  const el=document.createElement('button')
  el.type='button';el.className='r-marker '+kind
  const o={title,x,z,y,action,kind,range,el,stand:stand||{x,z}}
  el.innerHTML='<i></i><span></span>';el.lastElementChild.textContent=title;el.setAttribute('aria-label',title)
  el.onclick=()=>approach(o);labels.append(el);spots.push(o)
  return o
 }
 function enter(key){
  board.close();closeQuest()
  if(key===here)return
  stop()
  save()
  const old=here;near=null;prevView='';last=0
  burst.visible=false
  if(area)scene.remove(area.root,npc.root)
  for(const s of spots)if(s.gem)release(s.gem)
  spots=[];labels.replaceChildren()
  here=key
  zone=key.startsWith('atlas')?Number(key.slice(5)):trips.indexOf(key)
  const areaKey=zone>=0?'atlas'+zone:key
  if(!cache.has(areaKey))cache.set(areaKey,zone<0?room(key):region(zone))
  area=cache.get(areaKey)
  backdrop.visible=!here||zone>=0
  const index=zone>=0?zone+1:keys.indexOf(key)+1
  npc=units[index]
  scene.add(area.root,npc.root)
  const nx=zone>=0?0:here?3:-2.08,nz=zone>=0?0:here?1.1:4.42
  npc.root.position.set(nx,1.02,nz)
  figShadow.scale.set(.76,.47,1);figShadow.position.set(nx,.023,nz)
  if(zone>=0&&!trips.includes(key))atlas.enter(zone)
  api.zone(zone>=0?regions[zone].name:'',trips.includes(key)?key:'')
  $('#r-map span').textContent=zone>=0?'Atlas':'Map'
  $('#r-map').setAttribute('aria-label',zone>=0?'Atlas routes and travel':'Island map and fast travel')
  $('#r-stones').setAttribute('aria-label',zone>=0?'Chapter clues':'Sunstone quest')
  if(zone<0)annotate(characters[index],nx,nz,2.54,()=>converse(index),'person',3.65,{x:nx+(here?-1.38:1.35),z:nz+1.35})
  if(!here){
   for(const p of sites){
    const b=annotate(api.names[p.key],p.dx,p.dz,3.68,()=>api.travel(p.key),'portal',3.32,{x:p.dx-p.s*1.9,z:p.dz+p.c*1.9})
    b.key=p.key
   }
   annotate('Sundial',0,0,2.67,()=>api.run('!sundial'),'dial',3.62,{x:0,z:2.78})
   for(let n=0;n<6;n++){
    if(api.lights().includes(n))continue
    const a=(n+.5)*PI/3,x=16*sin(a),z=-16*cos(a)
    const b=annotate('Sunstone',x,z,1.96,()=>take(b),'stone',2.25)
    b.num=n;b.gem=new T.Group();mark(b.gem,0xffd56d);scene.add(b.gem);b.gem.position.set(x,1.02,z)
   }
  }else if(zone<0){
   const items=api.items(key)
   ;[[-6,-3.5],[0,-5],[6,-3.5]].forEach(([x,z],i)=>{
    const [title,action]=items[i]
    annotate(title,x,z,2.95,()=>api.run(action),'object',3.8,{x,z:z+2.72})
   })
   annotate('Exit',0,8.17,3.14,()=>api.travel('home'),'exit',2.1,{x:0,z:7.35})
  }
  spawn(key,old)
  light()
  if(active){root.classList.remove('r-arrive');void root.offsetWidth;root.classList.add('r-arrive')}
  sync()
 }
 function release(g){
  scene.remove(g)
  for(const m of g.children){m.geometry.dispose();m.material.dispose()}
 }
 function take(s){
  if(!s.gem)return
  burst.position.copy(s.gem.position);burst.visible=true;sparkleTime=t
  release(s.gem);s.gem=null;s.el.remove();spots=spots.filter(o=>o!==s)
  api.collect(s.num);sync()
 }
 function sync(){
  if(here===null)return
  light()
  prevView='';isTracker=api.tracker()
  momo.wear(api.scarf())
  familiar.visible=api.lights().length===6&&!board.current?.chase
  if(quest||trips.includes(here))return
  if(zone>=0){
   const [name,line,clues]=atlas.sync(spots)
   $('#mission-label').textContent=name;$('#mission-text').textContent=line
   $('#stone-total').textContent=clues
   return
  }
  const owned=api.owned()
  for(const s of spots){
   if(s.key)s.el.classList.toggle('earned',owned.includes(s.key))
   s.el.classList.toggle('tracked',isTracker&&api.target(here)===(s.key||s.title))
  }
  $('#stone-total').textContent=api.lights().length+'/6'
  const todo=api.todo(here)
  $('#mission-label').textContent=todo[0];$('#mission-text').textContent=todo[1]
 }
 function blocked(x,z,r=.48){
  if(zone>=0){if(hypot(x,z)>21.7)return true}
  else if(here){
   if(x<-8.17||x>8.17||z<-6.94||z>7.79)return true
  }else{
   if(hypot(x,z)>min(34,coast(x,z)-1.47))return true
   for(const b of sites)if(inHouse(x,z,b,r))return true
  }
  if(quest){
   for(const b of spots)if(b.r>0&&(x-b.x)**2+(z-b.z)**2<(b.r+r)**2)return true
   for(const b of quest.barriers)if((x-b.x)**2+(z-b.z)**2<(b.r+r)**2)return true
   if(quest.clearRoom)return false
  }
  for(const b of area.obstacles)if((x-b.x)**2+(z-b.z)**2<(b.r+r)**2)return true
  if(npc&&(x-npc.root.position.x)**2+(z-npc.root.position.z)**2<(.34+r)**2)return true
  return false
 }
 function free(a,b){
  const count=Math.ceil(dist(a,b)/.23)
  for(let n=1;n<=count;n++)if(blocked(a.x+(b.x-a.x)*n/count,a.z+(b.z-a.z)*n/count,.49))return false
  return true
 }
 function navigate(goal){
  // Shortest walk on a temporary grid, then remove waypoints with clear sight lines.
  if(free(game,goal))return [goal]
  const step=.55,limit=zone>=0?6500:here?1450:15600,start={x:game.x,z:game.z}
  const q=[start],seen=new Set([0]);let best=start,score=dist(start,goal)
  for(let i=0;i<q.length&&i<limit;i++){
   const a=q[i]
   for(let k=0;k<8;k++){
    const x=a.x+step*round(sin(k*PI/4)),z=a.z+step*round(cos(k*PI/4))
    const hash=round((x-start.x)/step)+512*round((z-start.z)/step)
    if(seen.has(hash))continue
    seen.add(hash)
    if(blocked(x,z,.56))continue
    const b={x,z,prev:a};q.push(b)
    const dd=dist(b,goal)
    if(dd<score){score=dd;best=b}
   }
   if(score<.66)break
  }
  const points=[]
  for(let a=best;a!==start;a=a.prev)points.unshift(a)
  if(!blocked(goal.x,goal.z,.49)&&free(best,goal))points.push(goal)
  const out=[]
  for(let i=0;i<points.length;){
   let k=points.length-1
   while(k>i&&!free(out.at(-1)||start,points[k]))k--
   out.push(points[k]);i=k+1
  }
  return out
 }
 function route(goal,obj,fn){
  last=0;stop();path=navigate(goal);end=obj;arrivalAction=fn
  if(path.length){
   travelling=true
   const p=path.at(-1)
   tapRing.position.set(p.x,(here?0:height(p.x,p.z))+.035,p.z)
   tapRing.visible=true
   destinationYaw=atan2(p.x-game.x,game.z-p.z)
  }else clearPath()
 }
 function approach(o,fn){
  if(!active||paused)return
  api.sound()
  if(dist(game,o)<=o.range){execute(o,fn);return}
  route(o.stand,o,fn)
 }
 function clearPath(){
  path=[];end=null;arrivalAction=null;travelling=false;tapRing.visible=false;destinationYaw=null
 }
 function neutral(){
  joyX=0;joyZ=0;thumb=null;drag=null
  $('#thumb i').style.transform=''
  input.clear()
 }
 function stop(){
  neutral();clearPath();game.speed=0
 }
 function execute(o,fn){
  if(!active||paused||!o||!spots.includes(o))return
  stop()
  if(o.kind==='person'||o.kind==='object'||o.kind==='field'&&dist(o,game)>.35){
   game.dir=atan2(o.x-game.x,game.z-o.z)
   if(zone>=0||o.kind==='person'||o.kind==='field'){game.cam=game.dir;position()}
  }
  if(fn)fn();else o.action()
  if(quest&&quest.clearRoom&&blocked(game.x,game.z)){
   // Some recipes swap large machines in place between steps.
   const stand=spots.map(o=>o.stand).filter(p=>!blocked(p.x,p.z)).sort((a,b)=>dist(game,a)-dist(game,b))[0]
   if(stand)place(stand.x,stand.z,game.cam)
  }
 }
 function interact(){
  if(travelling)clearPath()
  else if(near)execute(near)
  else{
   const target=spots.filter(o=>!o.el.hidden).sort((a,b)=>dist(game,a)-dist(game,b))[0]
   if(target)approach(target)
  }
 }
 function position(){
  const {x,z,cam,zoom,tilt}=game,base=here?0:height(x,z),frontX=sin(cam),frontZ=-cos(cam)
  dog.position.set(x,base+game.lift,z);dog.rotation.y=PI-game.dir
  shade.position.set(x,base+.022,z);shade.rotation.z=game.dir
  shade.material.opacity=1-game.lift*.55
  const step=here?1.6:2.4
  let arm=zoom+(camera.aspect<.77&&here?1.19:0)
  if(!here){
   // Keep the camera clear of the wall when leaving a door.
   for(let m=1;m<=zoom;m+=.35){
    if(sites.some(b=>inHouse(x-frontX*m,z-frontZ*m,b,.09))){
     arm=max(4.35,m-.42);break
    }
   }
  }
  const ground=base+.91
  camera.position.set(x-frontX*arm,ground+arm*Math.tan(tilt)+.94,z-frontZ*arm)
  aim.set(x+frontX*step,ground+.67-step*Math.tan(tilt)+game.lift*.24,z+frontZ*step)
  if(zone>=0)area.update(t,game,camera.position)
  else if(here){
   for(const prop of area.stations){
    const u=x-prop.position.x,v=z-prop.position.z,dx=u*frontX+v*frontZ
    prop.visible=!quest?.clearRoom&&(dx<.1||dx>arm+1.4||abs(u*frontZ-v*frontX)>1.91)
   }
   for(const wall of area.walls){
    const p=camera.position
    wall.visible=!({north:p.z<-7.1,south:p.z>8.1,west:p.x<-8.1,east:p.x>8.1})[wall.userData.wall]
   }
  }else{
   for(const tree of field.trees){
    const u=x-tree.position.x,v=z-tree.position.z,dx=u*frontX+v*frontZ
    tree.visible=dx<.06||dx>arm+1||abs(u*frontZ-v*frontX)>1.56
   }
   for(let i=0;i<sites.length;i++)field.houses[i].visible=!inHouse(camera.position.x,camera.position.z,sites[i],.32)
  }
  if(quest&&zone>=0){
   const u=x-npc.root.position.x,v=z-npc.root.position.z,depth=u*frontX+v*frontZ
   npc.root.visible=figShadow.visible=depth<.1||depth>arm+.8||abs(u*frontZ-v*frontX)>1.5
  }
  if(quest)for(const o of spots){
   if(!o.object)continue
   const u=x-o.x,v=z-o.z,depth=u*frontX+v*frontZ
   o.object.visible=depth<.36||depth>arm+1.3||abs(u*frontZ-v*frontX)>max(.72,o.r)
  }
  camera.lookAt(aim);camera.updateMatrixWorld()
 }
 function update(dt){
  const key=k=>input.has(k)?1:0
  let side=joyX+max(key('d'),key('arrowright'))-max(key('a'),key('arrowleft'))
  let ahead=joyZ+max(key('w'),key('arrowup'))-max(key('s'),key('arrowdown'))
  const turn=key('r')-key('q')
  if(turn){destinationYaw=null;game.cam+=turn*dt*1.97}
  let magnitude=min(1,hypot(side,ahead)),moveYaw=game.cam+atan2(side,ahead)
  if(magnitude>.09)clearPath()
  else if(path.length){
   const p=path[0],d=dist(game,p)
   moveYaw=atan2(p.x-game.x,game.z-p.z)
   magnitude=min(1,d/(dt*7.8+.01))
  }else magnitude=0
  if(destinationYaw!=null&&!drag)game.cam+=wrap(destinationYaw-game.cam)*(1-Math.exp(-4.2*dt))
  const sprint=input.has('shift')||travelling||thumb&&magnitude>.91
  const rate=(here?3.6:4.85)*(sprint?1.58:1)*(isTracker?1.18:1)
  const prev=game.dir
  if(magnitude){
   game.dir+=wrap(moveYaw-game.dir)*(1-Math.exp(-14*dt))
   const len=min(dt*rate*magnitude,path.length?dist(game,path[0]):Infinity)
   const dx=sin(moveYaw)*len,dz=-cos(moveYaw)*len
   let moved=false
   if(!blocked(game.x+dx,game.z+dz)){game.x+=dx;game.z+=dz;moved=true}
   else if(!blocked(game.x+dx,game.z)&&abs(dx)>.0001){game.x+=dx;moved=true}
   else if(!blocked(game.x,game.z+dz)&&abs(dz)>.0001){game.z+=dz;moved=true}
   if(!moved&&travelling)clearPath()
   if(!moved)magnitude=0
  }
  if(path.length&&dist(game,path[0])<.11){
   path.shift()
   if(!path.length){
    const o=end,fn=arrivalAction;clearPath()
    if(o&&dist(game,o)<=o.range){execute(o,fn);return}
   }
  }
  if(game.lift>0||game.vy>0){
   game.vy-=14*dt;game.lift=max(0,game.lift+game.vy*dt)
   if(!game.lift)game.vy=0
  }
  game.speed+=((sprint?1:.65)*magnitude-game.speed)*(1-Math.exp(-12*dt))
  momo.update(t,game.speed,clamp(wrap(game.dir-prev)*3,-1,1))
  if(!here){
   field.ship.position.y=-3+sin(t*1.4)*.13;field.ship.rotation.z=.022*cos(t)
   sky(t,night,game)
  }
  if(zone>=0)sky(t,false,game)
  const np=npc.root.position
  npc.root.rotation.y=atan2(game.x-np.x,game.z-np.z)
  npc.update(t,0,dist(game,np)<4)
  if(familiar.visible){
   familiar.position.set(game.x-.9*cos(game.dir),game.lift+1.46+sin(t*3)*.16,game.z-.9*sin(game.dir))
   familiar.rotation.y=t*2
  }
  if(burst.visible){
   const u=(t-sparkleTime)/.81
   if(u>1)burst.visible=false
   else burst.children.forEach((m,i)=>{
    const r=(1-(1-u)**3)*(.55+i%4*.21)
    m.position.set(r*cos(i*2.4),u*(3.35+i%5*.37)-u*u*3.6,r*sin(i*2.4))
    m.rotation.y=i+t*4;m.scale.set(1-u,2*(1-u),1-u)
   })
  }
  for(const b of spots)if(b.gem){
   b.gem.rotation.y=t*1.9;b.gem.position.y=.99+.19*sin(t*2+b.num)
   if(dist(game,b)<1.2){take(b);if(b===end)clearPath();break}
  }
  quest?.step(dt)
  position()
 }
 function overlay(){
  const f=game.cam,front=sin(f),along=-cos(f)
  const view=[game.x,game.z,f,game.tilt,game.zoom,game.lift,width,heightPx,travelling,spots.length,here].join('|')
  if(view===prevView)return
  prevView=view
  near=null;let nearest=Infinity
  const occupied=[]
  for(const o of spots){
   const d=dist(game,o),dx=o.x-game.x,dz=o.z-game.z
   const rank=d+(dx*front+dz*along<-.25?1.4:0)
   if(d<o.range&&rank<nearest){nearest=rank;near=o}
   project.set(o.x,o.y,o.z).project(camera)
   let px=(project.x+1)*width/2,py=(1-project.y)*heightPx/2
   const fromBehind=dx*front+dz*along<-.35
   const hidden=fromBehind||project.z>1||project.z<0||px<13||px>width-13||py<0||py>heightPx*.8||(!here&&d>31)||(o.kind==='stone'&&d>11)
   if(o.el.hidden!==hidden)o.el.hidden=hidden
   if(hidden)continue
   const slim=width<725,full=(d<(slim?13:21)||o.kind==='portal'||here)&&o.kind!=='stone'
   const w=full?min(91,26+o.title.length*3.7):19
   px=clamp(px,w+5,width-w-5)
   const edge=width<=925&&heightPx>560
   const byMap=px+w>width-(slim?120:175)
   const byMission=quest?px-w<quest.bounds.right+8:edge&&px-w<width*(slim?.625:.47)
   const below=quest?min(heightPx-125,quest.bounds.bottom+28):212
   py=max(py,byMap?(slim?260:300):slim?93:102,byMission?below:0)
   for(let i=0;i<4;i++){
    if(!occupied.some(a=>abs(a.px-px)<a.w+w&&abs(a.py-py)<42))break
    py+=44
   }
   occupied.push({px,py,w})
   o.el.classList.toggle('dot',!full)
   o.el.classList.toggle('close',d<o.range)
   o.el.style.transform='translate3d('+round(px)+'px,'+round(py)+'px,0) translate(-50%,-50%)'
  }
  const target=travelling?'Stop walking':near?(near.kind==='person'?'Talk to ':near.kind==='portal'?'Enter ':near.kind==='stone'?'Collect ':'')+near.title:''
  if(target!==lastPin){
   lastPin=target
   $('#interact').hidden=!target
   $('#interact span').textContent=target
  }
  $('#heading3').textContent=sides[((round(f*4/PI)%8)+8)%8]
  const r=radar.width/2,s=r/(zone>=0?25:here?13:36)
  ctx.setTransform(1,0,0,1,r,r);ctx.clearRect(-r,-r,r*2,r*2)
  ctx.fillStyle='#0c3d45';ctx.fillRect(-r,-r,r*2,r*2)
  function dot(x,z,rad,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x*s,z*s,rad,0,TAU);ctx.fill()}
  if(!here){
   dot(0,0,s*32,'#456746');ctx.lineWidth=3*s;ctx.strokeStyle='#b9aa77'
   ctx.beginPath();ctx.arc(0,0,16*s,0,TAU);ctx.stroke()
   for(const b of sites){
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.x*s,b.z*s);ctx.stroke()
    dot(b.x,b.z,5*s,'#163035')
    dot(b.x,b.z,3.7*s,api.owned().includes(b.key)?'#7de5c2':'#ffda82')
    if(isTracker&&api.target('')===b.key){ctx.beginPath();ctx.arc(b.x*s,b.z*s,5.55*s,0,TAU);ctx.strokeStyle='#fffad9';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#b9aa77';ctx.lineWidth=3*s}
   }
   dot(0,0,s*3.5,'#f2deae')
  }else if(zone>=0){
   dot(0,0,s*23.6,'#477365');ctx.strokeStyle='#c4ae78';ctx.lineWidth=2*s;ctx.beginPath()
   for(const [x,z] of [[0,18],[0,-13],[-9,-4],[9,-4],[0,-13],[0,5],[-9,-4],[0,-13],[9,-4],[0,5]])ctx.lineTo(x*s,z*s)
   ctx.stroke()
  }else{
   ctx.fillStyle='#9b7454';ctx.fillRect(-9*s,-8*s,s*18,s*17)
  }
  quest?.ctx.drawRadar?.(ctx,s)
  for(const a of spots)if(!a.key&&a.kind!=='dial')dot(a.x,a.z,a.kind==='stone'?3:6,a.color||(a.kind==='person'?'#82f5f4':'#ffe481'))
  ctx.translate(game.x*s,game.z*s);ctx.rotate(game.cam)
  ctx.fillStyle='#fff7dc47';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-24,-46);ctx.lineTo(24,-46);ctx.fill()
  ctx.fillStyle='#ff7752';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);ctx.closePath();ctx.fill();ctx.stroke()
 }
 function draw(now){
  frame=0
  if(!active||document.hidden)return
  if(api.busy()){
   stop();last=0;paused=true;return
  }
  paused=false
  const moving=board.active||travelling||drag||thumb||input.size||game.lift||burst.visible||game.speed>.025
  const cadence=moving?12:(load===2?350:load===1?62:32)
  if(last&&now-last<cadence){frame=requestAnimationFrame(draw);return}
  const elapsed=last?(now-last)/1000:.016,dt=clamp(elapsed,.001,load===2?.52:.16)
  // Reduce GPU work quickly on browsers with long presentation times.
  if(rendered>1&&last&&load<2){
   const late=elapsed>Math.max(.082,cadence*.00185)
   if(late)runningSlow+=elapsed>.23?3:1
   else runningSlow=max(0,runningSlow-1)
   if(runningSlow>4){
    load=elapsed>.23?2:load+1
    pixels=load===2?325000:680000
    runningSlow=0
    renderer.shadowMap.enabled=false
    resize()
   }
  }
  last=now;light()
  if(board.active){
   const step=min(dt,.125);t+=step
   if(!board.current.chase)momo.update(t,0,0)
   npc.update(t,0,true)
   board.current.step(step)
   if(zone>=0){sky(t,false,game);area.update(t,board.current?.chase?{x:0,z:2}:game,camera.position)}
   else if(!here)sky(t,night,game)
  }else{
  let remaining=dt
  do{
   const delta=min(remaining,.033)
   t+=delta;update(delta)
   remaining-=delta
  }while(remaining>.0001&&!api.busy()&&!board.active)
  }
  if(!active)return
  if(!board.active)overlay()
  renderer.render(scene,camera);rendered++
  root.classList.remove('r-loading')
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function resume(){
  if(!active||document.hidden||api.busy()){stop();return}
  paused=false
  if(!frame){last=0;frame=requestAnimationFrame(draw)}
 }
 function set(key){
  const was=active
  active=key!==null
  if(!active){
   board.close();closeQuest();if(was)save()
   stop();cancelAnimationFrame(frame);frame=0;last=0;return
  }
  if(!was)resize()
  enter(key);sync();resume()
 }
 function ground(e){
  const b=surface.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera)
  // Pick the upright object first. A click on a face or roof needn't hit the floor.
  let closest=null,depth=Infinity
  const hitbox=new T.Box3(),pt=new V()
  for(const o of spots){
   if(o.el.hidden&&o.kind!=='stone')continue
   const w=quest?max(.48,o.r):o.kind==='portal'?3.3:o.kind==='person'?.72:o.kind==='stone'?.6:1.56
   const top=o.kind==='portal'?8:o.kind==='object'?4.15:o.y
   hitbox.min.set(o.x-w,0,o.z-w);hitbox.max.set(o.x+w,top,o.z+w)
   if(ray.ray.intersectBox(hitbox,pt)){
    const d=pt.distanceTo(camera.position)
    if(d<depth){depth=d;closest=o}
   }
  }
  if(closest)return approach(closest)
  const hit=ray.ray.intersectPlane(plane,new V())
  if(!hit)return
  const target=spots.filter(o=>o.kind!=='exit'&&!o.el.hidden&&dist(o,hit)<(quest?max(.65,o.r):o.kind==='portal'?4:2.18)).sort((a,b)=>dist(hit,a)-dist(hit,b))[0]
  if(target)return approach(target)
  if(zone>=0){if(hit.length()>21)hit.setLength(21)}
  else if(here){hit.x=clamp(hit.x,-8,8);hit.z=clamp(hit.z,-6,7.45)}
  else if(hypot(hit.x,hit.z)>32)hit.setLength(32)
  route(hit,null)
 }
 function leap(){if(!game.lift&&game.vy===0){game.vy=5.2;game.lift=.01}}
 surface.onpointerdown=e=>{
  if(!active||paused||drag||board.active)return
  surface.focus({preventScroll:true});api.sound()
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:game.cam,p:game.tilt,moved:false}
  surface.setPointerCapture(e.pointerId)
 }
 surface.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(hypot(dx,dy)>6)drag.moved=true
  if(drag.moved){
   destinationYaw=null;game.cam=drag.a+dx*3.85/min(width,810);game.tilt=clamp(drag.p+dy*.004,-.11,.85)
  }
 }
 surface.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved)ground(e)
  drag=null
 }
 surface.onpointercancel=()=>{drag=null}
 surface.onwheel=e=>{e.preventDefault();if(board.active)return;game.zoom=clamp(game.zoom+e.deltaY*.006,3.2,9)}
 surface.oncontextmenu=e=>e.preventDefault()
 const pad=$('#thumb')
 function joystick(e){
  if(e.pointerId!==thumb)return
  const b=pad.getBoundingClientRect(),u=e.clientX-b.x-b.width*.5,v=e.clientY-b.y-b.height*.5,L=max(b.width*.35,hypot(u,v))
  joyX=u/L;joyZ=-v/L
  pad.firstElementChild.style.transform='translate('+joyX*b.width*.29+'px,'+-joyZ*b.height*.29+'px)'
 }
 pad.onpointerdown=e=>{
  last=0;thumb=e.pointerId;pad.setPointerCapture(thumb);api.sound();joystick(e)
 }
 pad.onpointermove=joystick
 pad.onpointercancel=pad.onlostpointercapture=pad.onpointerup=e=>{
  if(e.pointerId!==thumb)return
  thumb=null;joyX=joyZ=0;pad.firstElementChild.style.transform=''
 }
 $('#interact').onclick=()=>travelling?clearPath():interact()
 $('#leap').onclick=leap
 $('#face').onclick=()=>{game.cam=game.dir;game.tilt=.17;game.zoom=here?4.97:5.85}
 $('#r-map').onclick=routes
 $('#r-mission').onclick=()=>zone>=0?atlas.guide():api.run('!journal')
 $('#r-help').onclick=()=>api.run('!help')
 $('#r-stones').onclick=()=>zone>=0?atlas.guide():api.stones
 function keyDown(e){
  if(!active||api.busy()||e.altKey||e.metaKey||e.ctrlKey)return
  const k=e.key.toLowerCase()
  if(board.active)return board.current.onKey(e,k)
  if(k===' '&&e.target.closest('button:focus-visible')&&!input.size)return
  if(quest&&!e.repeat&&quest.key(k)){e.preventDefault();e.stopImmediatePropagation();return}
  if(!inputs.includes(k)&&!['e','m','escape'].includes(k))return
  e.stopImmediatePropagation();e.preventDefault()
  if(!e.repeat)api.sound()
  if(k==='escape'){if(travelling)clearPath();else if(quest)quest.leave();else api.run('!menu');return}
  if(k==='m'){if(!e.repeat)$('#r-map').click();return}
  if(k==='e'){if(!e.repeat)interact();return}
  if(k===' '){if(!e.repeat)leap();return}
  if(!input.size){last=0;surface.focus({preventScroll:true})}
  input.add(k)
 }
 window.addEventListener('keydown',keyDown,true)
 window.addEventListener('keyup',e=>input.delete(e.key.toLowerCase()))
 window.addEventListener('blur',()=>{neutral();save()})
 window.addEventListener('pagehide',save)
 window.addEventListener('resize',()=>{if(active)resize()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save();resume()})
 new MutationObserver(resume).observe(document.body,{subtree:true,attributes:true,attributeFilter:['inert','open']})
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();api.fallback()})
 return {set,sync,save,play}
}
