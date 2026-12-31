// Surface ripples, distant birds and windblown pollen above the lookout.
window.SummitAir = function(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx)return ()=>{}
 let tick=0,last=0,clock=0,w=0,h=0,visible=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sample=(n)=>Array.from({length:n},()=>Array.from({length:5},Math.random))
 const pollen=sample(53),sea=sample(185),birds=sample(6),tau=Math.PI*2
 const {sin,cos,max,min}=Math
 function draw(now){
   tick=requestAnimationFrame(draw)
   if(now-last<34)return
   const dt=min(.08,(now-last)/1000);last=now;clock+=dt
   const t=clock
   ctx.clearRect(0,0,w,h)
   const tall=w<=h
   const dw=tall?max(w,h*.563):max(w,h*1.777),dh=tall?dw/.563:dw/1.777
   const bx=(w-dw)*(tall?.57:w/h<=1.5?.85:.76),by=tall?0:(h-dh)*(w/h>=2?.24:.40)
   ctx.save();ctx.translate(bx,by);ctx.scale(dw,dh)
   ctx.fillStyle='#ffebc4'
   if(!tall||w/h<.667)for(const [a,b,c,d,e] of sea){
     const phase=sin(2*t+d*117+sin(t+e*6))
     if(phase<.65)continue
     const x=tall?.32*a:.39+.28*a,y=(tall?.39+.046*b:.632+.066*b)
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
 new ResizeObserver(resize).observe(canvas)
 document.addEventListener('visibilitychange',run)
 reduced.addEventListener('change',run)
 resize()
 return (on)=>{visible=on;run()}
}
