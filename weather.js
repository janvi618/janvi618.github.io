/* Atmospheric layers for the expedition. Coordinates refer to a 1440 × 810 plate. */
window.Weather=(()=>{
  'use strict'
  const {sin,cos,PI,min,max,abs}=Math, TAU=PI*2
  const wrap=x=>x-Math.floor(x)
  const unit=x=>min(1,max(0,x))
  function sprite(w,h,paint){
    const img=document.createElement('canvas')
    img.width=w;img.height=h
    paint(img.getContext('2d'))
    return img
  }
  function halo(rgb){
    return sprite(96,96,c=>{
      const g=c.createRadialGradient(48,48,0,48,48,48)
      for(const [x,a] of [[0,1],[.14,.68],[.39,.27],[.7,.07],[1,0]])g.addColorStop(x,'rgba('+rgb+','+a+')')
      c.fillStyle=g;c.fillRect(0,0,96,96)
    })
  }
  function foliage(petal,color){
    return sprite(80,72,c=>{
      c.translate(40,36)
      c.fillStyle=color
      const shape=new Path2D(petal?
        'M-29 12Q-28-19 23-23Q29 16 4 19Q-12 20-29 12Z':
        'M-29 2L-27-18L-13-12L-21-27L-3-22L0-33L10-17L22-23L17-10L35-5L30 0L35 5L17 10L25 25L7 16L2 27L-11 18L-23 24L-18 9L-28 15Z')
      c.fill(shape);c.clip(shape)
      const g=c.createLinearGradient(-20,18,12,-20)
      g.addColorStop(0,'#591023ad');g.addColorStop(.48,'#f47b3b10');g.addColorStop(1,'#fff7a547')
      c.fillStyle=g;c.fillRect(-40,-36,80,72)
      c.strokeStyle='#fff5aDA0';c.lineWidth=2
      c.beginPath();c.moveTo(-30,petal?12:2);c.quadraticCurveTo(3,3,petal?23:34,petal?-23:0)
      if(!petal){c.moveTo(-19,1);c.lineTo(3,-21);c.moveTo(-18,2);c.lineTo(8,19)}
      c.stroke()
    })
  }
  function wing(color){
    return sprite(48,64,g=>{
      g.fillStyle=color;g.strokeStyle='#402336';g.lineWidth=4
      g.beginPath();g.moveTo(1,34);g.bezierCurveTo(46,-36,58,26,23,36)
      g.bezierCurveTo(53,50,9,82,1,34);g.fill();g.stroke()
      g.fillStyle='#ffe8ab'
      for(const [x,y] of [[31,12],[35,19],[26,48],[21,52]]){
        g.beginPath();g.arc(x,y,2.7,0,TAU);g.fill()
      }
    })
  }
  function start(canvas,index){
    const ctx=canvas.getContext('2d')
    if(!ctx)return ()=>{}
    let seed=7798+index*51
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const points=Array.from({length:168},()=>({a:random(),b:random(),z:random(),q:random()*TAU,u:random()}))
    const gold=halo('255,197,73'),light=halo('255,255,235'),cold=halo('212,248,255')
    const leaves=(index===0?['#e5400b','#ffbd24','#d7210b','#ff7008']:index===2?['#f0006d','#ff79c0','#bc0381','#f5238b']:index===3?['#ac76ea','#dc8cf7']:[]).map(v=>foliage(index!==0,v))
    const wings=index===2?[wing('#ff9419'),wing('#5edefa')]:null
    function stamp(img,x,y,w,h,a){
      ctx.globalAlpha=unit(a)
      ctx.drawImage(img,x-w*.5,y-h*.5,w,h)
    }
    function lamp(t,x,y,r){
      const f=.78+.09*sin(10*t+x)+.06*sin(17*t+y)+.05*sin(27*t)
      stamp(gold,x,y,r*2,r*2,.47*f)
      stamp(light,x,y,r*.55,r*.67,.67*f)
    }
    function shafts(t,x,y,d){
      const rays=ctx.createLinearGradient(x,y,x+d*335,y+370)
      rays.addColorStop(0,'#ffdf91');rays.addColorStop(.6,'#fffedd6b');rays.addColorStop(1,'#ffe78000')
      ctx.fillStyle=rays
      for(let i=0;i<24;i++){
        const p=points[i],distance=170+p.a*489+13*sin(t*.5+p.q)
        ctx.globalAlpha=.024+.043*(.5+.5*sin(p.q+t*.55))
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d*distance,y+521)
        ctx.lineTo(x+d*(distance+12+115*p.z),y+519);ctx.closePath();ctx.fill()
      }
      stamp(gold,x,y,363,337,.29+.06*sin(t*1.3));stamp(light,x,y,89,82,.55)
    }
    function fall(t,count){
      const gust=33*sin(.8*t)+9*sin(2.2*t)
      for(let i=0;i<count;i++){
        const {z,a,b,u,q}=points[i],w=4.5+z*z*(index===0?39:29)
        const f=wrap(b+t*(.044+.052*z+.021*u)),y=-38+f*(660+205*z)+13*sin(t*1.8+q)
        const x=1620*wrap(a+.41*f)-90+27*sin(t+q)+gust*(.6+z)
        const alpha=unit(12*(1-f))*(.68+.32*z)
        if(f>.91)stamp(gold,x,y+8,w*1.3,7,.19*alpha)
        ctx.save();ctx.translate(x,y);ctx.rotate(q+t*(1.5+u)+.55*sin(3.2*t+q))
        ctx.scale(1,.14+.86*abs(sin(t*(1+z)+q)))
        stamp(leaves[i%leaves.length],0,0,w,.96*w,alpha)
        ctx.restore()
      }
    }
    function butterfly(t,x,y,s,n){
      const f=TAU*(t/(14+n*4))+.6+n
      const xx=x+119*sin(f)+19*sin(5*f),yy=y+49*sin(f*2+.8)+11*cos(8*f)+4*sin(t*7)
      ctx.save();ctx.translate(xx,yy);ctx.rotate(cos(f)*.64)
      ctx.globalAlpha=.92;ctx.fillStyle='#301b1a';ctx.fillRect(-1.3,-6,2.6,14)
      const w=(.14+.86*abs(sin(15*t+n)))*14*s
      for(let i=0;i<2;i++){ctx.scale(-1,1);ctx.drawImage(wings[n],0,-13*s,w,24*s)}
      ctx.restore()
    }
    function sparkle(t,low,high,x,w){
      for(let i=0;i<37;i++){
        const {a,b,q,u}=points[i],v=sin(q+t*(1.7+u))**10
        stamp(light,x+a*w,low+(high-low)*b+1.6*sin(t+q),4+32*u,2+u*3,v*.83)
      }
    }
    function rain(t){
      ctx.strokeStyle='#e1fbff'
      for(let i=0;i<150;i++){
        const {a,b,q,z,u}=points[i],f=wrap(t*(.69+.96*z)+b)
        const x=1560*a+50-140*f+8*sin(t*1.85+q),y=f*(522+u*291)+76*f/.84
        if(f<.84){
          const h=4+14*z
          ctx.lineWidth=.75+1.4*z*z;ctx.globalAlpha=.14+.34*z
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-h*.18,y+h);ctx.stroke()
        }else{
          const p=(f-.84)/.16,rx=1+13*p*(.6+u)
          const tx=x+140*(f-.84),ty=.84*(522+u*291)+76
          ctx.globalAlpha=.55*(1-p);ctx.lineWidth=1
          ctx.beginPath();ctx.ellipse(tx,ty,rx,rx*.25,0,0,TAU);ctx.stroke()
          if(p<.51)stamp(light,tx+4*p,ty-6*sin(p*6),6,12,.6)
        }
      }
    }
    const veil=index===0||index===2?null:sprite(540,100,g=>{
      for(let i=0;i<105;i++){
        const x=50+random()*440, size=40+random()*127
        g.globalAlpha=.04+.12*random()
        g.drawImage(cold,x-size*.5,25+random()*24,size,27+random()*28)
      }
    })
    function mist(t,level,height){
      for(let i=0;i<4;i++){
        const x=2460*wrap(i*.25+t*(.006+.002*i))-510
        const h=height*(.74+.11*i)
        stamp(veil,x,level+sin(1.7*i+t*.36)*10+8*i,957-i*27,h,.3+.18*sin(t*.53+1.2*i))
      }
    }
    const beam=index===1?sprite(5,120,g=>{
      const grad=g.createLinearGradient(0,0,0,120)
      grad.addColorStop(0,'#8c85fe00')
      grad.addColorStop(.35,'#b2a0f847')
      grad.addColorStop(.75,'#32ffb2ae')
      grad.addColorStop(.89,'#a1ffcbcf')
      grad.addColorStop(1,'#57d4ca00')
      g.fillStyle=grad;g.fillRect(0,0,5,120)
    }):null
    function aurora(t){
      ctx.globalCompositeOperation='lighter'
      for(let i=0;i<190;i++){
        const p=i/190,x=130+4*i
        const y=108+40*sin(6.5*p-1.1+sin(t*.57)*.42)+16*sin(13*p+t*.39)+4*sin(28*p+t*.61)
        const h=147+61*sin(p*27+t*.7)
        const shine=.22+.10*sin(28*p+t)+.08*sin(48*p+t*.67)+.045*cos(143*p-t*.48)
        stamp(beam,x,y-.5*h,5,h,shine*sin(PI*p))
      }
      ctx.globalCompositeOperation='source-over'
      for(let i=0;i<28;i++){
        const {a,b,q,z}=points[i]
        const v=sin(t*.74+q)**14
        if(v>.02)stamp(light,159+a*800,151*b,3+6*z,3+6*z,v*.7)
      }
    }
    function particles(t){
      for(let i=0;i<78;i++){
        const {q,u,a,b,z}=points[i]
        if(index===4){
          const d=2.8+13*z**3
          const x=wrap(a+t*(.036+.046*z)+.016*sin(t*1.5+q))*1510-37
          const y=wrap(b+t*(.025+.057*z)+.014*cos(t*1.8+q))*855-22
          stamp(light,x,y,d,d,.55+.4*z)
          if(z>.4)stamp(light,x,y,d*.48,d*.48,.9)
        }else{
          const d=1.5+9*u*u
          const x=1490*wrap(a+.010*t*z)-25+10*sin(t+q), y=148+623*b+18*cos(.77*t+q)
          const v=(.5+.5*cos(t*(1.7+u)+q))**2
          stamp(index===1?cold:gold,x,y,d*1.9,d*1.9,v*.48)
          if(v>.12)stamp(light,x,y,d*.7,d*.7,v*.94)
        }
      }
    }
    function draw(t){
      ctx.clearRect(0,0,1440,810)
      switch(index){
        case 0:
          shafts(t,235,-66,1);lamp(t,165,372,82)
          sparkle(t,360,409,550,429);fall(t,34);particles(t)
          break
        case 1:
          aurora(t);mist(t,228,100);sparkle(t,289,326,794,256)
          lamp(t,1380,303,89);lamp(t,537,201,70)
          stamp(gold,858,182,212,118,.32+.06*sin(t))
          particles(t)
          break
        case 2:
          shafts(t,248,247,1);lamp(t,1263,214,39);fall(t,44)
          butterfly(t,421,409,1,0);butterfly(t,975,373,.77,1)
          particles(t)
          break
        case 3:
          shafts(t,364,177,1);mist(t,431,121);lamp(t,1375,299,60);lamp(t,114,316,45)
          fall(t,22);rain(t)
          break
        case 4:
          mist(t,270,146);mist(t,63,115);lamp(t,1333,282,73)
          stamp(gold,1255,202,300,147,.3+.07*sin(t*.7))
          sparkle(t,369,393,921,195);particles(t)
          break
      }
      ctx.globalAlpha=1
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let visible=true,alive=true,frame=0,last=null,t=0
    const field=canvas.closest('.field'),panel=document.getElementById('panel')
    function update(now){
      if(!alive)return
      if(last==null||now-last>15){
        if(last!=null)t+=min(.05,(now-last)*.001)
        last=now;draw(t)
      }
      frame=requestAnimationFrame(update)
    }
    function sync(){
      cancelAnimationFrame(frame);last=null
      if(!alive||document.hidden||!visible||panel?.open||document.getElementById('arcade'))return
      if(reduced.matches){ctx.clearRect(0,0,1440,810);return}
      frame=requestAnimationFrame(update)
    }
    function resize(){
      if(!alive)return
      const w=min(1620,max(480,Math.round(canvas.clientWidth*min(1.5,window.devicePixelRatio||1))))
      const h=Math.round(w*9/16)
      if(canvas.width!==w||canvas.height!==h){
        canvas.width=w;canvas.height=h
      }
      ctx.setTransform(w/1440,0,0,h/810,0,0)
      sync()
    }
    const menus=new MutationObserver(sync)
    if(panel)menus.observe(panel,{attributes:true,attributeFilter:['open']})
    if(field)menus.observe(field.parentElement,{childList:true})
    const size=new ResizeObserver(resize)
    const view=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
    size.observe(canvas);view.observe(canvas)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    resize()
    return ()=>{
      alive=false;menus.disconnect();cancelAnimationFrame(frame);view.disconnect();size.disconnect()
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
      ctx.clearRect(0,0,1440,810)
    }
  }
  return {start}
})()
