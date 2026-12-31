// Surface ripples, distant birds and windblown pollen above the lookout.
window.SummitAir = function(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx)return ()=>{}
 let tick=0,last=0,clock=0,w=0,h=0,visible=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sample=(n)=>Array.from({length:n},()=>Array.from({length:5},Math.random))
 const pollen=sample(53),sea=sample(185),birds=sample(6),tau=Math.PI*2
 const {sin,cos,max,min}=Math
 // Two articulated pieces share a contact point at the cuff. The separate
 // patch behind them reveals the fur underneath the hand as it strokes.
 const photo=document.querySelector('#summit img'),fur=new Image()
 fur.src='assets/lookout-detail.webp'
 const plate=new Path2D('M96 140 L90 159 L88 175 Q117 128 183 95 L214 93 L232 169 Q136 207 100 270 L65 263 L46 250 L38 222 L51 214 L84 192 Z M164 70 L211 27 L322 14 L330 83 L269 114 L208 110 L165 87 Z')
 const sleeve=new Path2D('M28 165 Q51 156 75 163 L79 175 L84 178 L99 169 Q103 164 107 163 L114 155 L122 150 L132 141 Q151 141 160 156 L161 173 L135 195 Q115 225 71 241 Q62 246 48 236 L32 215 Q22 190 28 165Z')
 const hand=new Path2D('M129 151 L138 142 Q143 130 149 125 L166 111 Q173 110 168 118 L158 125 L171 124 L186 118 Q192 119 192 126 L185 129 Q197 126 199 132 L197 138 Q205 139 201 145 L196 148 Q204 147 204 156 L187 159 Q169 167 155 168 L142 175Z')
 const ribbon=new Path2D('M170 70 Q200 45 224 36 L261 29 L271 29 L280 24 L281 28 L275 33 L285 42 L296 40 L309 49 L317 50 L317 54 L305 54 L308 62 L301 55 L274 51 L263 63 L250 62 Q232 75 220 74 L248 82 L260 90 L255 91 L260 98 L254 96 L249 91 L232 92 Q212 108 183 88 L170 81Z')
 // Blend the clean background into the painting only once. Using a shadow
 // as the alpha mask keeps the feathered edge on browsers without ctx.filter.
 let blended
 function background(){
  if(blended)return blended
  blended=document.createElement('canvas');blended.width=334;blended.height=282
  const layer=blended.getContext('2d')
  layer.save()
  layer.translate(-400,0);layer.shadowOffsetX=400
  layer.shadowBlur=13;layer.shadowColor='black';layer.fill(plate)
  layer.restore()
  layer.globalCompositeOperation='source-in'
  layer.drawImage(fur,0,0)
  return blended
 }
 function pair(t){
  if(!(fur.naturalWidth&&photo.naturalWidth&&photo.complete&&fur.complete))return
  ctx.save();ctx.translate(1338,363)
  ctx.drawImage(background(),0,0)
  function paint(path){
   ctx.save();ctx.clip(path)
   ctx.drawImage(photo,1338,363,334,282,0,0,334,282);ctx.restore()
  }
  // Wind tips the loose scarf ends and leaves the knot fixed.
  ctx.save();ctx.translate(175,75);ctx.rotate(.061*sin(t*3.9)+.033*sin(t*5.7+.22));ctx.translate(-175,-75)
  paint(ribbon);ctx.restore()
  // A pair of gentle strokes, then a pause. Elbow stays put, wrist flexes
  // at the top of the arc to follow the curve of Momo's shoulder.
  const time=t%6.8
  const pat=time<3.7?(1-cos(time*tau/1.85))*.5:0
  const arc=-.13*pat+.012*sin(t*2.1)
  ctx.translate(59,208);ctx.rotate(arc);ctx.translate(-59,-208)
  ctx.save()
  ctx.translate(148,153);ctx.rotate(pat*.12);ctx.translate(-148,-153)
  ctx.save();ctx.shadowColor='#2d120f7a';ctx.shadowBlur=5;ctx.shadowOffsetY=3
  ctx.fillStyle='#673425';ctx.fill(hand);ctx.restore()
  paint(hand);ctx.restore()
  ctx.save();ctx.shadowColor='#2d120f8a';ctx.shadowBlur=9;ctx.shadowOffsetY=4
  ctx.fillStyle='#6b2619';ctx.fill(sleeve);ctx.restore()
  paint(sleeve)
  ctx.restore()
  // Wisps catch the same gust as the scarf.
  ctx.save();ctx.lineCap='round'
  for(let j=0;j<19;j++){
   const a=j*1.771,q=sin(2*t+a*.12)+.28*cos(4*t+a)
   const x=1184+17*sin(a),y=399+59*cos(a)
   ctx.beginPath();ctx.moveTo(x+30,y-33)
   ctx.bezierCurveTo(x-8,y+2,x-40+q*9,y-15+18*sin(a),x-37+q*13,y+24+17*cos(a))
   ctx.bezierCurveTo(x-40+q*14,y+40,x-60+q*17,y+40,x-67+q*19,y+33+q*6)
   ctx.strokeStyle=j%3?'#ffcb815e':'#682f1e99';ctx.lineWidth=j%3?.92:1.22;ctx.stroke()
  }
  ctx.restore()
 }
 function draw(now){
   tick=requestAnimationFrame(draw)
   if(now-last<34)return
   const dt=min(.08,(now-last)/1000);last=now;clock+=dt
   const t=clock
   ctx.clearRect(0,0,w,h)
   const tall=w<=h
   const r=1672/941,fh=photo.clientHeight||h,dw=max(w,fh*r),dh=dw/r
   const bx=(w-dw)*(tall?.984:w/h<=1.5?.9:.81),by=tall?0:(fh-dh)*(w/h>=2?.24:.40)
   ctx.save();ctx.translate(bx,by);ctx.scale(dw/1672,dh/941)
   pair(t);ctx.restore()
   ctx.save();ctx.translate(bx,by);ctx.scale(dw,dh)
   ctx.fillStyle='#ffebc4'
   for(const [a,b,c,d,e] of sea){
     const phase=sin(2*t+d*117+sin(t+e*6))
     if(phase<.65)continue
     const x=.27+.35*a,y=.625+.094*b
     ctx.globalAlpha=.44*phase**9
     ctx.fillRect(x+.003*cos(t+c),y+.001*sin(t*1.7+e*12),.001+c*.005,.00045+.00045*e)
   }
   ctx.restore()
   ctx.lineCap='round';ctx.strokeStyle='#0d2129';ctx.lineWidth=max(1,w*.001)
   for(const [a,b,c,d,e] of birds){
     const p=(a*.23+t*.024+.29)%1, x=(.31+.47*p)*w
     const y=h*((tall?.108:.17)+.055*b+.035*sin(p*4.1)+.005*sin(t*1.7+4*e))
     const r=(.0025+c*.0026)*max(880,w),wing=sin(t*(3.2+e)+a*10)*.35-.18
     ctx.globalAlpha=.65*min(1,p*6,(1-p)*6)
     ctx.beginPath();ctx.moveTo(x-r,y+r*wing);ctx.quadraticCurveTo(x-.48*r,y-.43*r,x,y);ctx.quadraticCurveTo(x+.43*r,y-.46*r,x+r,y+r*wing);ctx.stroke()
   }
   ctx.fillStyle='#ffe2a3'
   for(const [a,b,c,d,e] of pollen){
     const f=(d+t*(.036+.017*a))%1, x=(a+.06*f)*w+13*sin(t*.5+b*6), y=(.6+b*.49-.25*f)*h+9*sin(t*.65+c*3)
     const r=.56+c**3*1.31
     ctx.globalAlpha=(.33+.48*e)*sin(f*Math.PI)**2*(.68+.32*sin(e*20+t*2))
     ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
     ctx.globalAlpha*=.14;ctx.beginPath();ctx.arc(x,y,3*r,0,tau);ctx.fill()
   }
   ctx.globalAlpha=1
 }
 function run(){
   cancelAnimationFrame(tick);last=0
   if(visible&&!document.hidden&&!reduced.matches)tick=requestAnimationFrame(draw)
   else ctx.clearRect(0,0,w,h)
 }
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight
   const d=min(1.6,devicePixelRatio||1)
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)
 }
 const watcher=new ResizeObserver(resize);watcher.observe(canvas);watcher.observe(photo)
 document.addEventListener('visibilitychange',run)
 reduced.addEventListener('change',run)
 resize()
 return (on)=>{visible=on;run()}
}
