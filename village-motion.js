/* Weather and wildlife painted in the coordinate space of the village plate.
   All effects leave the underlying landscape and game controls untouched. */
window.VillageMotion = function VillageMotion(canvas) {
  'use strict'
  const ctx=canvas.getContext('2d')
  if(!ctx)return ()=>{}
  const {PI,cos,sin,min,max,abs,floor}=Math, TAU=PI*2
  const w=1100,h=w*9/16, wrap=x=>x-floor(x)
  let seed=991762
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const samples=n=>Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
  const water=samples(134), cloud=samples(21), drops=samples(46)
  const pollen=samples(50), petals=samples(31)
  const dust=[[114,170],[223,212],[418,209],[554,177],[749,240],[714,393],[890,403],[543,539],[317,476],[197,412]]
  const blossoms=[[312,87],[260,78],[806,272],[759,337],[1048,305],[668,433],[849,532]]
  const lights=[[550,120,22],[265,185,16],[554,494,17],[585,490,8],[319,390,9],[885,367,12],[872,152,11]]
  const reflections=[[701,222,16,9],[733,277,16,8],[961,231,23,4],[1090,239,9,12]]
  const cascade=[
    [[1073,28],[1065,71],[1059,156],[1085,215],19],
    [[957,446],[985,458],[973,514],[1007,613],15],
    [[966,192],[966,207],[956,214],[959,232],7]
  ]
  function glow(rgb){
    const plate=document.createElement('canvas')
    plate.width=plate.height=64
    const g=plate.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
    for(const [s,a] of [[0,1],[.23,.74],[.52,.32],[.8,.08],[1,0]])grad.addColorStop(s,'rgba('+rgb+','+a+')')
    g.fillStyle=grad
    g.fillRect(0,0,64,64)
    return plate
  }
  const cream=glow('255,249,229'),ice=glow('218,240,255'),amber=glow('255,184,68')
  function stamp(sprite,x,y,width,height,opacity){
    if(opacity<.006)return
    ctx.globalAlpha=min(1,opacity)
    ctx.drawImage(sprite,x-width*.5,y-height*.5,width,height)
  }
  function light(t){
    ctx.save()
    ctx.translate(34,13)
    ctx.rotate(.04*sin(t*.36))
    const shaft=ctx.createLinearGradient(0,0,75,190)
    shaft.addColorStop(0,'#fff9ca')
    shaft.addColorStop(.45,'#ffd68ca8')
    shaft.addColorStop(1,'#ffc87600')
    ctx.fillStyle=shaft
    for(let j=0;j<7;j++){
      const x=215-j*43
      ctx.globalAlpha=.06+.035*cos(t*.6+j)
      ctx.beginPath()
      ctx.moveTo(-23,-15)
      ctx.lineTo(x-41,228)
      ctx.lineTo(x+10,227)
      ctx.lineTo(-9,-15)
      ctx.fill()
    }
    ctx.restore()
    stamp(cream,34,12,170,110,.45+.13*sin(t*.91))
    for(const [x,y,r] of lights){
      const f=.7+.17*sin(t*3+x)+.09*sin(t*5.7+y)+.04*sin(t*10+y)
      stamp(amber,x,y,r*2.7,r*3.1,.47*f)
      stamp(cream,x,y,r*.56,r,.42*f)
    }
  }
  function smoke(t,x,y,scale,drift){
    for(const [a,b,c,d] of cloud){
      const z=wrap(a+t*(.17+.07*b)), size=scale*(7+z*35)*(1+c*.5)
      const u=x+scale*z*(drift*(.78+.27*b)+10*sin(t*1.22+a*TAU))
      const v=y-scale*z*(55+16*d)+scale*z*6*sin(t+14*b)
      stamp(cream,u,v,size,size*(.86+.5*b),.24*sin(PI*z)**.6)
    }
  }
  function ocean(t){
    ctx.fillStyle='#fffde1'
    for(let j=0;j<water.length;j++){
      const [a,b,c,d,e]=water[j]
      const flicker=sin(t*(1.5+d)+31*e+2*sin(t*.67+a))
      if(flicker<.38)continue
      let x,y
      if(j<32){
        const [u,v,rx,ry]=reflections[j%4]
        x=u+rx*(2*a-1);y=v+ry*(2*b-1)
      }else{
        y=421+b*207
        // Follow the shoreline past the moored ship, pier and foreground rocks.
        const end=y<460?39:y<488?141:y<546?233-(y-488)*1.45:y<580?120:192
        x=end*a
      }
      const z=flicker**5, width=2+c*8
      x+=sin(t*1.19+c*25)*3
      y+=sin(t*1.63+d*17)
      ctx.globalAlpha=.68*z
      ctx.fillRect(x-width*.5,y,width,.55+.65*c)
      if(flicker>.85){
        stamp(cream,x,y,width*2,5,.45*z)
        if(e>.78)stamp(cream,x,y,2.5,width*1.5,.82*z)
      }
    }
  }
  function falls(t,A,B,C,D,span){
    // Thin moving highlights trace the changing direction of each cascade.
    const length=D[1]-A[1],rate=length<60?1.8:.84
    ctx.strokeStyle='#e8f9ff'
    for(const [a,b,c,d] of drops){
      const u=wrap(a+t*rate*(.76+.55*b)),z=u*(.62+.38*u),r=1-z
      const x=r*r*r*A[0]+3*r*r*z*B[0]+3*r*z*z*C[0]+z*z*z*D[0]+(c-.5)*span*(.85+z)
      const y=r*r*r*A[1]+3*r*r*z*B[1]+3*r*z*z*C[1]+z*z*z*D[1]
      const dx=r*r*(B[0]-A[0])+2*r*z*(C[0]-B[0])+z*z*(D[0]-C[0])
      const dy=r*r*(B[1]-A[1])+2*r*z*(C[1]-B[1])+z*z*(D[1]-C[1])
      const k=(.07+d*.17)*(.5+.8*z)
      ctx.globalAlpha=.39*sin(PI*z)
      ctx.lineWidth=.4+1.35*d
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*k,y+dy*k);ctx.stroke()
    }
    for(const [a,b,c,d] of cloud){
      const z=wrap(a+t*(.37+c*.3)), s=span*(1.4+1.7*z)
      stamp(ice,D[0]+span*(2*b-1)*(1+z),D[1]-span*z*1.8*d,s*1.5,s,.18*sin(PI*z))
    }
  }
  function wings(t){
    for(let k=0;k<2;k++){
      const phase=wrap(t/(k?37:31)+(k?.72:.17))
      if(phase>.64)continue
      const p=phase/.64
      const x=k?1130-p*1190:p*1190-45
      const y=k?503-439*p+47*sin(p*5):67+28*sin(7*p)-21*sin(p*PI)
      for(let j=0;j<(k?3:5);j++){
        const size=(k?6:4.2)+.85*cos(j*57)
        const a=x-j*13*(k?-1:1),b=y+sin(t*1.9+j)*3+j*4*(j%2?1:-1)
        const flap=sin(t*11+j*4)*max(0,sin(t*1.5+j*3.3))*.6+.36
        ctx.save()
        ctx.translate(a,b);ctx.rotate(.14*sin(t*2+j))
        ctx.scale(size,size)
        ctx.globalAlpha=(k?.85:.74)*min(1,p*12,(1-p)*12)
        ctx.fillStyle=k?'#fffcde':'#232c3d'
        ctx.beginPath()
        ctx.moveTo(-1,-flap)
        ctx.quadraticCurveTo(-.46,-flap*.95,0,-.1)
        ctx.quadraticCurveTo(.47,-flap*.95,1,-flap)
        ctx.quadraticCurveTo(.48,-flap*.47,0,.23)
        ctx.quadraticCurveTo(-.44,-flap*.47,-1,-flap)
        ctx.fill();ctx.restore()
      }
    }
  }
  function air(t){
    ctx.fillStyle='#fff1a3'
    for(let j=0;j<pollen.length;j++){
      const [a,b,c,d]=pollen[j], [x,y]=dust[j%dust.length]
      const z=wrap(t*(.095+.1*c)+b)
      const u=x+(a-.5)*104+10*sin(t*.95+c*27)+29*z,v=y-65*z+3*sin(t*1.25+b*48)
      const alpha=sin(z*PI)*(.64+.34*sin(t*3.1+d*TAU))
      stamp(amber,u,v,9,9,alpha*.66)
      ctx.globalAlpha=alpha
      ctx.beginPath();ctx.arc(u,v,.6+.75*c,0,TAU);ctx.fill()
    }
    for(let j=0;j<petals.length;j++){
      const [a,b,c,d]=petals[j], [x,y]=blossoms[j%blossoms.length]
      const z=wrap(a+t*(.085+.077*b)),wind=t*1.91+d*17
      const u=x+35*(c-.5)+z*(65+22*b)+12*cos(wind)
      const v=y+z*(99+42*b)+6*sin(wind*1.3)
      ctx.fillStyle=j%2?'#ff99ac':'#ffdfda'
      ctx.globalAlpha=.94*sin(z*PI)**.5
      ctx.beginPath()
      ctx.ellipse(u,v,1.65+c*1.65,.27+1.26*abs(sin(wind*1.6)),wind,0,TAU)
      ctx.fill()
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const body=document.body
  let time=0,id=0,last=0,active=true,visible=true
  function tick(now){
    id=0
    if(!active)return
    id=requestAnimationFrame(tick)
    if(last&&now-last<1000/32) return
    if(last)time+=min(.11,(now-last)*.001)
    last=now
    ctx.clearRect(0,0,w,h)
    if(canvas.clientHeight>canvas.clientWidth){
      smoke(time,108,119,.73,36)
      smoke(time,606,383,.6,42)
      for(const [a,b,c,d] of water){
        const z=sin(time*(2+c*2)+d*34)
        if(z>.35)stamp(cream,12+a*1070,547+57*b,6+c*17,.9+.4*d,z*.85)
      }
      air(time);wings(time);return
    }
    if(!canvas.closest('.night'))light(time)
    ocean(time)
    for(const fall of cascade)falls(time,...fall)
    smoke(time,163,91,1,56)
    smoke(time,608,393,.54,83)
    air(time);wings(time)
  }
  function sync(){
    if(id)cancelAnimationFrame(id)
    id=0;last=0
    if(reduce.matches)ctx.clearRect(0,0,w,h)
    if(!active||reduce.matches||!visible||document.hidden||body.classList.contains('room-open'))return
    id=requestAnimationFrame(tick)
  }
  function size(){
    const width=min(1890,max(560,Math.round(canvas.clientWidth*min(1.55,devicePixelRatio||1))))
    if(canvas.width!==width||canvas.height!==Math.round(width*9/16)){
      canvas.width=width;canvas.height=Math.round(width*9/16)
    }
    ctx.setTransform(width/w,0,0,canvas.height/h,0,0)
    sync()
  }
  const frame=new ResizeObserver(size)
  const rooms=new MutationObserver(sync)
  const view=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
  frame.observe(canvas);view.observe(canvas);rooms.observe(body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',sync)
  reduce.addEventListener('change',sync)
  size()
  return ()=>{
    active=false
    if(id)cancelAnimationFrame(id)
    frame.disconnect();rooms.disconnect();view.disconnect()
    document.removeEventListener('visibilitychange',sync)
    reduce.removeEventListener('change',sync)
    ctx.clearRect(0,0,w,h)
  }
}
