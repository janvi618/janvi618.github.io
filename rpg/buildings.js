// Hand-built island landmarks. The front of each building is local +Z.
const palettes=new WeakMap()
export function building(T,key){
 const root=new T.Group(), V=T.Vector3, pi=Math.PI, tau=2*pi, {sin,cos}=Math
 root.name=key
 const stone=0xe7d5ae,honey=0xc89a66,sill=0xfbf0d3,rock=0x86705e,
 wood=0x99502e,oak=0xc77a40,bark=0x552d23,dark=0x2d2325,gold=0xf3ae47,
 amber=0xffcf63,lit=0xffedac,slate=0x25445b,blue=0x38607a,ink=0x182b38,
 wine=0x7a2446,leaf=0x3c7c50,green=0x84ba50,glass=0x499497,sea=0x276165,
 white=0xfffdf0,peach=0xff6478,brick=0xb24325,terra=0xda6235
 let mats=palettes.get(T)
 if(!mats){mats=new Map();palettes.set(T,mats)}
 function material(c){
  if(mats.has(c))return mats.get(c)
  let m=new T.MeshStandardMaterial({color:c,roughness:c===gold?.32:c===glass?.22:.78,metalness:c===gold?.29:.03,flatShading:false})
  if(c===lit||c===amber)m.emissive.setHex(c).multiplyScalar(c===lit?.83:.47)
  mats.set(c,m); return m
 }
 let parent=root
 const unit=new T.BoxGeometry(),bud=new T.IcosahedronGeometry(1),sphere=new T.SphereGeometry(1,12,8)
 function put(geo,c,x=0,y=0,z=0){
  const a=new T.Mesh(geo,material(c));a.position.set(x,y,z);parent.add(a);return a
 }
 function group(x,y,z,angle,fn){
  const was=parent,g=new T.Group()
  g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);parent=g;fn();parent=was;return g
 }
 function box(c,x,y,z,w,h,d){const a=put(unit,c,x,y,z);a.scale.set(w,h,d);return a}
 function ball(c,x,y,z,r,h=r,d=r,geo=bud){const a=put(geo,c,x,y,z);a.scale.set(r,h,d);return a}
 function cyl(c,x,y,z,a,h,b=a,n=12){return put(new T.CylinderGeometry(b,a,h,n),c,x,y,z)}
 function plank(c,a,b,w,d=w){
  const u=new V(...a),v=new V(...b),m=u.clone().lerp(v,.5)
  const p=box(c,m.x,m.y,m.z,w,u.distanceTo(v),d)
  p.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return p
 }
 function profile(c,pts,z,d){
  const sh=new T.Shape(pts.map(p=>new T.Vector2(...p)));sh.closePath()
  return put(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,0,z)
 }
 function arc(c,x,y,z,r,w,d,n=12){
  const pts=[]
  for(let i=0;i<=n;i++)pts.push([x+(r+w*.5)*cos(i*pi/n),y+(r+w*.5)*sin(i*pi/n)])
  for(let i=n;i>=0;i--)pts.push([x+(r-w*.5)*cos(i*pi/n),y+(r-w*.5)*sin(i*pi/n)])
  profile(c,pts,z-d*.5,d)
 }
 function frame(x,y,z,r,h,c,finish,door=false){
  const cy=y+h-r,depth=door?.23:.12,w=door?.2:.135
  const curve=[[x-r,y],[x+r,y]]
  for(let i=0;i<=12;i++)curve.push([x+r*cos(i*pi/12),cy+r*sin(i*pi/12)])
  profile(ink,curve,z-.08,.12)
  const front=z+.08
  for(let i=-1;i<=1;i+=2){
   box(c,x+i*(r+w/2),y+(h-r)*.5,z,w,h-r,depth)
   box(finish,x+i*(r+w*.5),cy,front,w*1.7,.14,depth)
   box(c,x+i*(r+w*.5),y+.12,front,w*1.65,.24,depth)
  }
  arc(c,x,cy,z,r+w*.5,w,depth)
  arc(finish,x,cy,front,r,.053,.06)
  const panes=[]
  for(let i=0;i<=12;i++)panes.push([x+.91*r*cos(i*pi/12),cy+.91*r*sin(i*pi/12)])
  profile(amber,panes,z+.04,.02)
  for(let i=1;i<6;i++)plank(finish,[x,cy,front],[x+r*.95*cos(pi*i/6),cy+r*.95*sin(pi*i/6),front],.05)
  box(finish,x,cy,front,r*2,.1,.1)
  box(c,x,y,z,r*2+w*3,.145,depth*1.7)
  if(!door){
   for(let s of [-1,1]){
    box(amber,x+s*r*.45,y+(cy-y)/2,z+.044,r*.8,cy-y-.13,.038)
    box(lit,x+s*r*.45,y+(cy-y)*.76,z+.065,r*.79,(cy-y)*.4,.04)
   }
   for(let j=1;j<=2;j++)box(finish,x,y+(cy-y)*j/3,front,2*r,.065,.07)
   box(finish,x,y+(cy-y)/2,front,.065,cy-y,.07)
  }
 }
 function lantern(x,y,z){
  box(bark,x,y+.4,z+.15,.08,.09,.38)
  const pos=z+.31
  cyl(lit,x,y,pos,.175,.56,.22,6)
  cyl(gold,x,y+.36,pos,.32,.23,.065,6)
  cyl(gold,x,y-.32,pos,.12,.13,.235,6)
  for(const s of [-1,1])box(bark,x+.15*s,y,pos+.12,.034,.6,.034)
 }
 function entrance(c=stone,trim=gold){
  let z=4.43
  box(rock,0,.08,4.96,4.55,.16,1.23)
  box(stone,0,.207,4.83,4.18,.14,.98)
  box(sill,0,.33,4.65,3.86,.12,.74)
  frame(0,.39,z,1.32,4.12,c,trim,true)
  for(const s of [-1,1]){
   const x=s*.645
   box(bark,x,1.8,4.485,1.26,2.73,.09)
   box(wood,x,1.8,4.54,1.08,2.56,.065)
   for(let j=-1;j<=1;j++)box(j===1?oak:wood,x+j*.3,1.8,4.585,.27,2.38,.055)
   for(let j of [.84,2.75]){
    box(bark,x,j,4.636,1.2,.15,.06)
    for(let i of [-1,1])ball(trim,x+i*.42,j,4.69,.04)
   }
   box(trim,x*.21,1.77,4.65,.12,.41,.075)
   ball(gold,x*.27,1.8,4.73,.115,.115,.115,sphere)
   lantern(s*1.86,3,4.46)
  }
  box(trim,0,4.61,4.58,.32,.32,.15).rotation.z=pi*.25
  ball(lit,0,4.62,4.72,.09)
 }
 function bloom(x,z,y=0,a=1){
  group(x,y,z,0,()=>{
   cyl(terra,0,.37,0,.29,.74,.51,9);cyl(brick,0,.71,0,.54,.15,.54,9)
   ball(leaf,0,.92,0,.62,.4,.64)
   for(let i=0;i<9;i++){
    const u=i*2.4,r=i%3===0?.31:.53
    const x=r*cos(u),z=r*sin(u)
    ball(green,x,.99,z,.18,.32,.15).rotation.z=.75*cos(u)
    ball([peach,white,amber,peach][i%4],x,1.16+.13*sin(u*1.5),z,.16,.16,.14)
   }
  }).scale.setScalar(a)
 }
 function chimney(x,y,z){
  box(brick,x,y,z,1,4,1.1)
  for(let j=0;j<6;j++)box(wood,x+.17*(j%2?1:-1),y+.32*j,z+.555,.51,.23,.03)
  box(rock,x,y+2,z,1.24,.21,1.34)
  box(sill,x,y+2.2,z,1.35,.22,1.48)
  cyl(dark,x,y+2.47,z,.38,.39)
 }
 function gable(x,z,w,y,h,d,c,trim,wall){
  const r=w*.5
  group(x,y,z,0,()=>{
   profile(wall,[[-r+.27,0],[0,h-.15],[r-.27,0]],-d*.5+.27,d-.54)
   for(const side of [-1,1]){
    const b=r*side
    plank(c,[0,h,0],[b,0,0],.28,d)
    box(trim,b,-.08,0,.26,.34,d+.05)
    for(let j=1;j<7;j++){
     const t=j/7
     box(c===brick?terra:blue,b*t+.095*side,h*(1-t)+.13,0,.13,.13,d-.1)
    }
    for(let end of [-1,1])plank(trim,[0,h,d*.5*end],[b,0,d*.5*end],.28,.16)
   }
   box(trim,0,h+.1,0,.25,.22,d+.1)
  })
 }
 function column(x,z,h,r=.36){
  cyl(stone,x,h*.51,z,r,h*.87,r*.84)
  for(const q of [.085,.28,h-.28,h-.085])cyl(q<.2||q>h-.2?sill:honey,x,q,z,r*1.4,.19,r*1.4)
  for(const q of [.43,h-.43])cyl(sill,x,q,z,r*1.22,.12)
 }
 function dome(c,r,h,base){
  const a=put(new T.SphereGeometry(1,32,11,0,tau,0,pi/2),c,0,base,0)
  a.scale.set(r,h,r)
  cyl(gold,0,base+.025,0,r+.085,.17,r+.085,32)
  for(let j=0;j<16;j++){
   const p=tau*j/16
   for(let i=0;i<9;i++){
    const loc=u=>[(r+.027)*cos(p)*cos(u),base+(h+.027)*sin(u),(r+.027)*sin(p)*cos(u)]
    plank(gold,loc(pi*.5*i/9),loc(pi*.5*(i+1)/9),.091)
   }
  }
  cyl(gold,0,base+h,0,.5,.23,.44)
 }
 function roundHall(base,r,h){
  cyl(stone,0,base+h/2,0,r,h,r,24)
  for(const y of [base,base+h]){
   cyl(honey,0,y,0,r+.25,.32,r+.27,24)
   cyl(sill,0,y+.18,0,r+.3,.16,r+.31,24)
  }
  for(let i=0;i<12;i++)group(0,base,0,tau*i/12,()=>{
   box(sill,0,h*.5,r,.25,h,.16)
   if(h>2){
    box(wood,.89,h*.51,r-.145,.82,h-.78,.15).rotation.y=.26
    box(amber,.89,h*.51,r-.045,.68,h-1,.08).rotation.y=.26
    box(gold,.89,h*.51,r+.015,.08,h-1,.08).rotation.y=.26
   }
   else box(gold,.88,h*.56,r-.12,.3,.3,.12).rotation.z=pi/4
  })
 }
 function spire(x,z,h){
  cyl(stone,x,h*.5,z,.82,h,.82,8)
  for(let y of [.35,4.6,h-.3,h])cyl(honey,x,y,z,.93,.26,.93,8)
  cyl(slate,x,h+1.35,z,1.13,2.75,.055,8)
  for(let a=0;a<4;a++)group(x,h,z,pi*a/2,()=>{
   box(ink,0,-1.59,.784,.37,1.22,.06)
   box(amber,0,-1.59,.825,.22,1.1,.05)
   plank(gold,[0,0,1.08],[0,2.72,.05],.055)
  })
  cyl(gold,x,h+3.16,z,.045,1.15)
  ball(gold,x,h+3.76,z,.13)
  profile(terra,[[x,h+3.6],[x+1.19,h+3.24],[x,h+2.94]],z,.043)
 }
 if(key==='work'){
  // University and copper telescope. Barrel rests in a dark shutter.
  box(stone,0,2.83,0,10.75,5.66,7.96)
  box(rock,0,.29,0,11.1,.58,8.18)
  box(honey,0,.69,0,11.15,.2,8.23)
  box(sill,0,5.42,0,11.16,.38,8.3)
  box(slate,0,5.88,0,11.35,.61,8.5)
  for(const k of [-1,1]){
   for(const x of [2.75,4.1])frame(k*x,1.09,4,.455,3.49,sill,gold)
   for(const j of [-1,1])spire(k*4.78,j*3.25,j===1?7.16:8.03)
   group(5.42*k,0,0,k*pi/2,()=>{
    for(const x of [-1.55,0,1.55])frame(x,1.13,0,.5,3.49,sill,wood)
   })
   group(0,0,0,pi,()=>{
    for(const x of [1.03,2.61,4.12])frame(x*k,1.08,4,.5,3.43,sill,gold)
   })
  }
  box(stone,0,3.11,4,4.45,6.22,.8)
  for(const x of [-2.27,2.27])column(x,4.19,6.24,.28)
  box(honey,0,6.17,4,5,.26,1.19)
  box(sill,0,6.39,4,5.19,.23,1.25)
  profile(stone,[[-2.55,6.42],[0,7.55],[2.55,6.42]],3.5,1.1)
  for(const s of [-1,1]){
   plank(sill,[0,7.59,4.66],[2.58*s,6.42,4.66],.15,.32)
   group(3.42*s,0,4.1,0,()=>{
    box(wine,0,4.54,0,.56,1.88,.08)
    profile(wine,[[-.28,3.61],[0,3.25],[.28,3.61]],-.04,.08)
    box(gold,0,4.39,.06,.24,.24,.042).rotation.z=pi/4
    box(gold,0,5.46,0,.85,.12,.16)
   })
   bloom(s*2.82,4.67,0,.96)
  }
  entrance(sill)
  const disc=(c,z,r)=>{cyl(c,0,5.55,z,r,.11,r,20).rotation.x=pi*.5}
  disc(gold,4.48,.59);disc(ink,4.55,.49)
  for(let j=0;j<8;j++)box(gold,0,5.55,4.64,.047,.78,.05).rotation.z=pi*j/4
  ball(lit,0,5.54,4.71,.15)
  roundHall(6.14,3.29,2.41);dome(0xb05d38,3.37,3.22,8.78)
  cyl(gold,0,12.67,0,.095,1.45,.038);ball(gold,0,13.35,0,.15)
  group(0,0,0,.71,()=>{
   ball(ink,0,10.25,2.49,1.37,1.57,.98,sphere)
   const scope=group(0,10.11,2.5,0,()=>{
    cyl(honey,0,2.11,0,.46,4.2,.65,16)
    for(const y of [.88,1.23,3.09,3.66,4.14])cyl(gold,0,y,0,.66,.17,.71,16)
    cyl(bark,0,4.27,0,.68,.21,.65,16)
    cyl(gold,0,4.44,0,.74,.22,.74,16)
    cyl(ink,0,4.58,0,.63,.06,.63,16)
    cyl(glass,0,4.62,0,.44,.06,.44,16)
   })
   scope.rotation.x=pi*.29
  })
 }else if(key==='museum'){
  // The round exhibition hall, with a carved open portico.
  box(stone,0,2.6,0,9.8,5.2,7.57)
  for(const [y,h,w,d,c] of [[.29,.58,10.28,8.22,honey],[.68,.2,10.48,8.39,sill],[5.12,.32,10.43,8.23,honey],[5.37,.23,10.68,8.31,sill],[5.62,.29,10.26,8.1,stone]])box(c,0,y,0,w,h,d)
  for(const s of [-1,1]){
   group(s*4.92,0,0,s*pi/2,()=>{
    for(const x of [-2.6,0,2.6])frame(x,1,0,.72,3.49,sill,gold)
    for(const x of [-3.78,-1.34,1.34,3.78])column(x,.09,5.08,.35)
   })
   frame(4.25*s,1.07,3.79,.55,3.39,sill,gold)
   for(const x of [2.14,3.35])column(x*s,4.31,5.42,.365)
   box(sill,s*5.03,2.6,3.81,.37,4.87,.3)
   bloom(s*4.75,4.62,0,1.06)
   group(0,0,0,pi,()=>{
    for(let x of [.89,2.98])frame(s*x,1.06,3.8,.59,3.39,sill,gold)
   })
  }
  box(stone,0,2.52,4.06,3.74,5.04,.68)
  entrance(sill)
  box(sill,0,5.39,4.25,7.78,.45,1.45)
  for(let m=-10;m<=10;m++)box(honey,m*.356,5.39,5,.12,.21,.12)
  box(honey,0,5.68,4.23,8,.19,1.52)
  profile(stone,[[-3.99,5.77],[0,7.3],[3.99,5.77]],3.61,1.24)
  for(let side of [-1,1]){
   plank(sill,[0,7.31,4.35],[side*4.1,5.76,4.35],.21,1.63)
   for(let j=0;j<3;j++)ball(honey,(j*.53+.59)*side,6.15,4.88,.29,.17,.09).rotation.z=side*.55
  }
  box(gold,0,6.41,4.96,.58,.58,.17).rotation.z=pi*.25
  roundHall(5.65,3.69,1.2);dome(wine,3.72,3.03,7.08)
  cyl(gold,0,10.72,0,.16,1.34,.039);ball(gold,0,10.55,0,.31)
  for(let j=-4;j<=4;j++)for(const s of [-1,1])cyl(sill,s*4.85,5.99,.87*j,.093,.63,.13,8)
  for(const s of [-1,1])box(sill,s*4.85,6.3,0,.23,.16,7.43)
 }else if(key==='lab'){
  // The three vaulted roofs of an iron and glass winter garden.
  function vault(x,z,r,base,len){
   group(x,0,z,0,()=>{
    const ze=len/2
    box(sea,0,base*.5,0,2*r,base,len)
    box(rock,0,.34,0,2*r+.11,.65,len+.05)
    box(honey,0,.72,0,2*r+.19,.19,len+.13)
    const roof=put(new T.CylinderGeometry(r,r,len,16,1,false,-pi/2,pi),glass,0,base,0)
    roof.rotation.x=-pi/2
    for(let s of [-1,1]){
     group(s*r,0,0,s*pi/2,()=>{
      for(let i=-3;i<=3;i++){
       let q=i*len/7
       box(i%2?glass:sea,q,(base+.7)/2,.015,len/7-.08,base-.8,.035)
       box(honey,q+len/14,(base+.7)/2,.063,.087,base-.8,.108)
      }
      for(let y of [base,base-.9])box(gold,0,y,.05,len,.1,.1)
     })
     group(0,0,ze*s,s===1?0:pi,()=>{
      for(let j=-2;j<=2;j++){
       const q=j*2*r/5
       box(glass,q,(base+.76)/2,.032,2*r/5-.065,base-.8,.047)
       box(honey,q+r/5,(base+.76)/2,.075,.079,base-.72,.11)
       if(s===-1||x!==0){
        const tall=1.19+.38*cos(4*j)
        for(let side of [-1,1])ball(j%2?leaf:green,q+side*.078,1.18,.071,.21,tall*.52,.04).rotation.z=.36*side
       }
      }
      for(let j=-1;j<=1;j++)box(gold,0,base+.77*j,.088,r*2+.06,.091,.13)
      for(let j=1;j<10;j++)plank(honey,[0,base,.06],[r*cos(j*pi/10),base+r*sin(j*pi/10),.06],.082)
      arc(gold,0,base,.12,r*.62,.079,.1)
      box(gold,0,base+.08,.15,.52,.52,.13).rotation.z=pi*.25
     })
    }
    for(let i=-3;i<=3;i++)arc(i%3===0?gold:honey,0,base,i*len/6,r+.019,.11,.13,14)
    for(let j=1;j<8;j++)box(honey,r*cos(j*pi/8),base+r*sin(j*pi/8),0,.08,.088,len+.15)
    box(gold,0,base+r+.04,0,.23,.22,len+.42)
    for(let s of [-1,1]){
     cyl(gold,0,base+r+.4,s*ze,.11,.89,.037)
     ball(gold,0,base+r+.67,s*ze,.17)
    }
   })
  }
  for(let s of [-1,1])vault(s*3.95,-.13,1.75,3.62,7.26)
  vault(0,.04,2.26,4.98,8.6)
  for(const s of [-1,1]){
   column(s*2.19,4.23,4.95,.185)
   column(s*5.61,3.5,3.6,.21)
   for(let j=0;j<3;j++)bloom(s*(2.96+j*1.01),4.26,0,[1,.74,1.14][j])
  }
  entrance(honey)
  chimney(-4.55,4.65,-2.09)
 }else{
  const cottage=key==='cottage', mill=key==='workshop'
  const half=mill?4.48:5.22,top=cottage?4.85:5.57,depth=8.21
  const roof=cottage?brick:slate, trim=cottage?bark:oak
  function lattice(x,y,z,w,h,c=bark){
   box(c,x,y,z,w+.1,h+.18,.12)
   box(amber,x,y,z+.083,w-.13,h-.1,.08)
   box(lit,x,y+h*.187,z+.125,w-.23,h*.44,.018)
   for(const j of [-1,1]){
    box(c,x+j*w*.157,y,z+.151,.081,h,.08)
    box(c,x,y+j*h*.172,z+.151,w,.087,.08)
   }
   box(trim,x,y-h*.5-.06,z+.12,w+.31,.17,.41)
   box(trim,x,y+h*.5+.1,z+.11,w+.29,.13,.42)
  }
  function timber(x,y,z,w,h){
   box(bark,x,y,z,.27,h,.22)
   for(const s of [-1,1])plank(oak,[x,y+h*.5-.99,z],[x+s*w,y+h*.5,z],.17,.17)
  }
  function crate(x,y,z,w=.99){
   box(wood,x,y+w*.5,z,w,w,w)
   for(const s of [-1,1]){
    box(oak,x,y+w*(s*.43+.5),z,w+.06,.11,w+.05)
    box(oak,x+s*w*.45,y+w*.5,z,.12,w,w+.08)
   }
   plank(rock,[x-w*.39,y+.09,z+w*.55],[x+w*.39,y+w-.09,z+w*.55],.11,.091)
  }
  function barrel(x,y,z,r=.5){
   cyl(wood,x,y+.62,z,r,1.24,r,12)
   for(const q of [.16,.98])cyl(dark,x,y+q,z,r+.025,.11,r+.025,12)
   cyl(oak,x,y+1.24,z,.91*r,.043,.91*r)
  }
  box(cottage?stone:wood,0,top/2,.21,half*2,top,depth)
  box(rock,0,.4,.21,half*2+.14,.78,depth+.1)
  for(const s of [-1,1]){
   if(!cottage){
    for(let j=0;j<12;j++)box(j%3===1?oak:bark,0,1+j*.373,s*4.138+.21,half*2,.06,.056)
   }else{
    for(let j=0;j<5;j++){
     const y=.9+j*.71
     box(honey,s*(half-.23),y,4.33,.57,.35,.09)
     box(honey,s*(half-.09),y+.35,4.33,.4,.32,.09)
    }
   }
   group(s*half,0,.21,s*pi/2,()=>{
    for(const j of [-1,0,1]){
     lattice(j*2.38,2.76,.045,1.39,1.95)
     box(bark,j*2.38+1.18,top/2,.029,.15,top,.12)
    }
    for(let j of [-1,1])box(bark,j*4,top/2,0,.27,top,.28)
    box(wood,0,top-.24,0,8.15,.35,.4)
   })
   group(0,0,.21,pi,()=>{
    lattice(s*2.83,2.58,4.13,1.59,1.88)
    box(bark,s*(half-.11),top/2,4.12,.23,top,.19)
   })
   const cx=s*3.38
   lattice(cx,2.59,4.365,1.43,1.89)
   timber(s*(half-.21),top*.5,4.32,.69,top)
   timber(s*2.07,top*.5,4.33,.59,top)
   const shutter=cottage?sea:bark
   for(const j of [-1,1]){
    box(shutter,cx+j*.99,2.58,4.395,.42,1.98,.21)
    for(let h of [-1,1])box(cottage?glass:wood,cx+j*.99,2.58+h*.63,4.52,.43,.14,.1)
   }
  }
  box(bark,0,top-.12,4.31,half*2+.35,.27,.41)
  entrance(cottage?sill:oak)
  if(cottage){
   group(0,0,.1,pi*.5,()=>{
    gable(0,0,9.13,top,3.24,11.55,roof,trim,stone)
    for(let s of [-1,1])group(0,0,5.61*s,s===1?0:pi,()=>{
     lattice(0,top+1.09,0,1.51,1.39)
     box(bark,0,top,0,8.9,.2,.33)
    })
   })
   for(let i=-20;i<=20;i++)plank(i%3?terra:brick,[i*.275,4.97,4.66],[i*.275,8.21,0],.13,.13)
   for(let s of [-1,1]){
    let x=s*2.35
    box(stone,x,5.87,2.79,2.05,1.6,1.46)
    gable(x,2.63,2.68,6.62,.91,2.45,roof,trim,stone)
    lattice(x,5.92,3.56,1.19,1.14)
    box(oak,x,5.24,3.56,2.3,.1,.24)
    for(const j of [0,1,2])bloom(s*(2.55+j*1.16),4.91,0,[.83,1,.72][j])
    for(let i=0;i<16;i++){
     const vx=s*(5-.39*Math.max(0,i-10)+.21*sin(i))
     const vy=.45+Math.min(i,10)*.39
     ball(i%2?green:leaf,vx,vy,4.55,.29,.35,.21)
     if(i%3)ball(i%2?white:peach,vx+.08,vy,4.77,.14)
    }
   }
   chimney(3.72,7.31,-.75)
  }else{
   // Planked warehouses. A higher clerestory gives the sawmill its own skyline.
   gable(0,.12,half*2+.68,top,3.25,8.97,roof,bark,stone)
   for(let s of [-1,1])group(0,0,.12,s===1?0:pi,()=>{
    lattice(0,top+1.16,4.24,1.48,1.72)
    for(const side of [-1,1]){
     box(trim,side*1.21,top+1.21,4.331,.16,2.45,.2)
     plank(bark,[side*3.69,top,4.32],[side*1.23,top+2.13,4.32],.21,.18)
     plank(trim,[side*3.14,top+1.03,4.32],[side*1.23,top,4.32],.18,.17)
    }
   })
   if(mill){
    box(wood,0,8.4,-.44,3.84,2.25,6.24)
    gable(0,-.44,4.79,9.53,1.45,7,slate,bark,stone)
    for(let s of [-1,1]){
     group(1.9*s,0,-.44,s*pi/2,()=>{
      for(let j=-1;j<=1;j++)lattice(j*1.95,8.68,.04,1.12,1.21)
     })
     lattice(s*.85,8.85,2.89,.91,.99)
    }
    chimney(-2.93,6.58,-2.55)
    // The wheel sits on the right side of the mill with its axis through the wall.
    group(5.14,3.32,0,pi*.5,()=>{
     const n=26,r=3.065
     for(const z of [-.55,.55]){
      for(let i=0;i<n;i++){
       let a=tau*i/n
       box(oak,cos(a)*r,sin(a)*r,z,.24,.8,.18).rotation.z=a
       ball(dark,cos(a)*r,sin(a)*r,z+.105,.08)
      }
      for(let j=0;j<7;j++)box(wood,0,0,z,6.05,.24,.14).rotation.z=pi*j/7
     }
     for(let i=0;i<n;i++){
      let a=tau*i/n
      box(wood,cos(a)*r,sin(a)*r,0,.4,.11,1.17).rotation.z=a
     }
     cyl(bark,0,0,0,.47,1.69).rotation.x=pi/2
     cyl(gold,0,0,.81,.32,.08).rotation.x=pi/2
    })
    crate(-3.13,0,4.98);crate(-4.11,0,4.93,.95)
    crate(-3.48,.99,4.93,.8);barrel(3.12,0,4.95)
   }else{
    // A small hoist and rigging on the front of the quay.
    box(wood,0,6.35,4.78,.29,.34,1.55)
    box(gold,0,6.27,5.46,.39,.43,.19)
    cyl(bark,0,5.91,5.47,.043,.82)
    const hook=put(new T.TorusGeometry(.21,.065,5,10,1.5*pi),gold,0,5.39,5.47)
    hook.rotation.z=.5*pi
    for(let s of [-1,1]){
     box(wood,s*5.5,2.39,4.57,.34,4.81,.38)
     for(let y of [1.49,4.05])cyl(dark,s*5.49,y,4.57,.29,.17)
     put(new T.TorusGeometry(.52,.14,7,16),terra,s*4.26,1.5,4.72)
     for(let h of [0,pi/2,pi,3*pi/2])box(sill,s*4.26+.52*cos(h),1.5+.52*sin(h),4.72,.32,.22,.32).rotation.z=h
    }
    crate(3.09,0,4.98);barrel(-3.05,0,4.97);barrel(-4.11,0,4.97,.46)
   }
  }
 }
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 return root
}
