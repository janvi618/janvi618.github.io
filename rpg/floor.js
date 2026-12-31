import * as T from './three.js'
import {releaseProps} from './field.js'

// Give the existing lab instruments, case files and workshop machines room to
// stand on their own. A control on the journal and its physical twin take the
// same walk, even when several parts of a machine operate the same control.
export function floor(ctx,setup){
 const root=new T.Group()
 root.scale.set(2.33,1.72,2.34);root.position.set(0,.03,-1)
 ctx.root.add(root)
 let items=[],ticks=[],targets=[],built=false
 function clear(){
  for(const h of targets)h.remove()
  items=[];ticks=[];targets=[];built=false
  releaseProps(root)
 }
 ctx.tick((t,dt)=>{const now=ticks;for(const f of now){if(now!==ticks)break;f(t,dt)}})
 function label(text,x,y,z,width=1.42,color='#16343c'){
  const cv=document.createElement('canvas'),p=cv.getContext('2d')
  const font='bold 44px Arial,sans-serif'
  p.font=font;cv.width=Math.ceil(p.measureText(text).width+48);cv.height=74
  p.fillStyle=typeof color==='number'?'#'+color.toString(16).padStart(6,'0'):color
  p.beginPath();p.roundRect(1,1,cv.width-2,72,20);p.fill()
  p.strokeStyle='#fff6cda6';p.lineWidth=2;p.stroke()
  p.fillStyle='#fff9e5';p.font=font;p.textBaseline='middle';p.textAlign='center';p.fillText(text,cv.width/2,39)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  sprite.scale.set(width,Math.min(.52,width*98/cv.width),1)
  sprite.position.set(x,y,z);root.add(sprite);return sprite
 }
 function pick(o,fn,name){
  if(o.isSprite)o.visible=false
  else items.push({o,fn,name})
  return o
 }
 function build(){
  if(built)return
  built=true
  root.updateMatrixWorld(true)
  const clock=items.some(a=>a.name==='Add a minute')
  for(const a of items){
   if(clock&&/^\d+ min$/.test(a.name))continue
   const {x,y,z}=a.o.getWorldPosition(new T.Vector3())
   const title=a.name==='Orders'?(x<0?'−2 orders':'+2 orders'):a.name
   const box=new T.Box3().setFromObject(a.o)
   const height=box.max.y
   const r=Math.min(2.8,Math.max(.26,.44*Math.min(box.max.x-box.min.x,box.max.z-box.min.z)))
   const d=Math.hypot(x,z+1)
   const stand=ctx.id==='aromas'?{x:x+1.62*x/d,z:z+1.62*(z+1)/d}:
    {x,z:Math.min(7.25,Math.max(box.max.z+.78,z+r+.95,a.name==='Cycle this ingredient'?z+3.25:-7))}
   a.target=ctx.spot({title,x,z,y:Math.min(4.35,Math.max(1.4,Number.isFinite(height)?height+.3:y+.8)),
    r,range:Math.hypot(stand.x-x,stand.z-z)+.24,stand,action:a.fn,object:a.o})
   targets.push(a.target)
  }
 }
 const compact=s=>s.replace(/^(?:✓ |\d+\. )/,'').toLowerCase()
 function ui(info){
  build()
  const buttons=info.buttons.map(([label,fn,kind])=>{
   if(!fn)return [label,null]
   let a=items.find(i=>i.target&&i.fn===fn)||items.find(i=>i.target&&compact(i.name)===compact(label))
   if(!a&&items.some(i=>i.name==='Add a minute')&&/min|\+\d|Refill/.test(label))a=items.find(i=>i.name==='Add a minute')
   if(ctx.id==='aromas'){
    const current=parseInt(info.status.slice(6),10)-1
    if(label==='Next'||label==='Compare another')a=items[(current+1)%10]
    if(label==='Previous')a=items[(current+9)%10]
    if(label==='Keep this scent')a=items[current]
    if(label.startsWith('Pick '))a=items.find(i=>'Pick '+i.name===label)
   }
   if(ctx.id==='trail-demo'&&['−15 min','+15 min','Reset'].includes(label)){
    const now=parseInt(info.title.split(' · ')[1],10)
    a=items[label==='Reset'?0:now/15+(label[0]==='+'?1:-1)]
   }
   if(!a)return [label,fn,kind]
   // Actions like adding five minutes share a dial, but turn it by a
   // different amount. The override belongs to this walk alone.
   return [label,()=>ctx.walk(a.target,fn),kind]
  })
  ctx.ui({...info,buttons})
 }
 setup({...ctx,root,clear,label,pick,tick:f=>ticks.push(f),ui})
}
