// Momo, a white northern dog. +Z is forward. All joints and cross-sections are in metres.
export function makeMomo(T){
  const {sin,cos,sqrt,abs,PI,min,max,pow}=Math, tau=PI*2
  const V=(...n)=>new T.Vector3(...n), col=n=>new T.Color(n)
  const group=(parent,x=0,y=0,z=0)=>{
    const node=new T.Group();node.position.set(x,y,z);parent?.add(node);return node
  }
  const root=group(), trunk=group(root), neck=group(trunk,0,.65,.31), head=group(neck,0,.392,.18)
  root.name='Momo'; head.name='Head'
  const matte=new T.MeshLambertMaterial({vertexColors:true})
  const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=(parent,geometry,material=matte)=>{
    const obj=new T.Mesh(geometry,material)
    obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj
  }
  const ivory=col(0xfffdf4),honey=col(0xd7bd99),cool=col(0xb4b2b2)
  const fur=(h=0,s=0)=>ivory.clone().lerp(honey,h).lerp(cool,s)
  const clip=x=>min(1,max(0,x))
  // Reusable ring mesh. For an open grid, i runs along the width of a strip.
  function surface(parent,m,n,loop,shade,material){
    const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(m*n*3),3)
    const colors=[],indices=[]
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const c=shade(i/(loop?n:n-1),j/(m-1),j,i)
      colors.push(c.r,c.g,c.b)
      if(j<m-1&&(loop||i<n-1)){
        const a=j*n+i,b=j*n+(i+1)%n
        indices.push(a,b,a+n,b,b+n,a+n)
      }
    }
    geom.setIndex(indices)
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('position',pos)
    const obj=mesh(parent,geom,material)
    return {obj,pos,finish(dynamic=false){
      pos.needsUpdate=true;geom.computeVertexNormals()
      if(dynamic){obj.frustumCulled=false;pos.setUsage(T.DynamicDrawUsage)}
    }}
  }
  // The oval rings are perpendicular to the local spine in the sagittal plane.
  // Each knot contains [centre X,Y,Z,horizontal radius,vertical radius,optional pitch].
  function loft(parent,rows,n=16,shade=(u,v)=>fur(.06,.16*(1-sin(tau*u))),shape=null,dynamic=false){
    const surf=surface(parent,rows.length,n,true,shade)
    function set(r){
      for(let j=0;j<r.length;j++){
        const before=r[max(0,j-1)],after=r[min(j+1,r.length-1)]
        const [x,y,z,w,h,a=Math.atan2(after[1]-before[1],after[2]-before[2])]=r[j]
        const c=cos(a),s=sin(a)
        for(let i=0;i<n;i++){
          const u=tau*i/n,dx=cos(u)*w,dy=sin(u)*h
          if(shape){
            const pt=shape([x+dx,y+c*dy,z-s*dy],j,cos(u),sin(u))
            surf.pos.setXYZ(j*n+i,...pt)
          }else surf.pos.setXYZ(j*n+i,x+dx,y+c*dy,z-s*dy)
        }
      }
      surf.finish(dynamic)
    }
    set(rows)
    return {obj:surf.obj,set}
  }
  function oval(p,x,y,z,w,h,d,color,shine=false){
    const geo=new T.SphereGeometry(1,12,8)
    const m=mesh(p,geo,shine?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
    m.position.set(x,y,z);m.scale.set(w,h,d);return m
  }
  let seed=1021
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // Individual tapered locks around the ruff, ear edges and feathered tail.
  function locks(parent){
    const pos=[],idx=[],colors=[],blends=[]
    function tuft(start,end,width,color,blend){
      const a=V(...start),b=V(...end),axis=b.clone().sub(a).normalize()
      const normal=axis.clone().cross(abs(axis.y)>.9?V(0,0,1):V(0,1,0)).normalize()
      const side=axis.clone().cross(normal),base=pos.length/3
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        const f=[0,.53,1][j],w=width*[1,.69,.002][j]
        const p=a.clone().lerp(b,f).addScaledVector(normal,cos(tau*i/5)*w).addScaledVector(side,sin(tau*i/5)*w*.64)
        const c=color.clone().lerp(ivory,f*.75)
        pos.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);blends.push(blend)
        if(j<2){const l=base+j*5+i,r=base+j*5+(i+1)%5;idx.push(l,r,l+5,r,r+5,l+5)}
      }
    }
    return {tuft,done(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.setIndex(idx);g.computeVertexNormals()
      const nor=g.attributes.normal
      blends.forEach((blend,i)=>{
        if(!blend)return
        const p=V().fromBufferAttribute(nor,i).lerp(blend,.71).normalize()
        nor.setXYZ(i,p.x,p.y,p.z)
      })
      mesh(parent,g)
    }}
  }

  // Torso contours at the rump, flank, rib cage, shoulder blades and brisket.
  loft(trunk,[
    [-.572,.648,.002,.002],[-.552,.649,.092,.121],[-.493,.643,.157,.18],[-.402,.64,.199,.219],
    [-.315,.638,.207,.22],[-.195,.649,.182,.196],[-.097,.64,.182,.198],[.042,.626,.195,.226],
    [.177,.631,.209,.255],[.29,.65,.22,.259],[.383,.68,.204,.247],[.49,.683,.149,.189],
    [.542,.69,.084,.12],[.565,.7,.002,.002]
  ].map(([z,y,w,h])=>[0,y,z,w,h,0]),24,(u,v)=>fur(.12+.16*sin(v*PI),.47*clip(.33-sin(tau*u))+.15*abs(cos(PI*v))))
  loft(neck,[
    [0,-.207,.061,.052,.094],[0,-.142,.054,.159,.163],[0,-.035,.041,.211,.235],
    [0,.08,.044,.225,.267],[0,.172,.079,.219,.245],[0,.268,.109,.203,.209],
    [0,.338,.141,.168,.169],[0,.416,.18,.099,.103]
  ].map(a=>a.concat(PI/2)),24,(u,v)=>fur(.055+.25*(1-v),.4*clip(.6-v)+.25*clip(v-.6)))
  const ruff=locks(neck)
  for(let j=0;j<84;j++){
    const a=tau*j/84,x=cos(a),z=sin(a),h=.073+.085*rand()
    const r=.215+rand()*.032
    ruff.tuft([.184*x,h,.07+.2*z],[x*r,h-.095-.096*rand(),.028+z*(r+.01)],.023+rand()*.019,fur(.2,.08),V(x,-.14,z))
  }
  ruff.done()

  // Feathering over the haunch and along the nape softens the outline in chase view.
  const hind=locks(trunk),mane=locks(neck)
  for(let k=0;k<116;k++){
    const a=tau*rand(),x=cos(a),z=sin(a),y=.64+rand()*.14
    const p=V(.145*x,y,-.37+.105*z)
    hind.tuft(p.toArray(),[x*(.198+.026*rand()),y-.106-.081*rand(),-.37+z*.182-.019],.025+rand()*.011,fur(.32,.13),V(.85*x,-.28,.85*z))
  }
  for(let k=0;k<78;k++){
    const a=tau*rand(),x=cos(a),z=sin(a)
    const high=.32+rand()*.07
    mane.tuft([.132*x,high,.15+.111*z],[x*(.19+.034*rand()),high-.10-.018*rand(),.084+.208*z],.019+rand()*.012,fur(.09,.067),V(x,.1,z))
  }
  hind.done();mane.done()

  // Skull, cheekbones, muzzle, dark lip, open jaw and tongue.
  loft(head,[
    [-.214,.018,.002,.001],[-.192,.02,.102,.101],[-.136,.019,.166,.156],[-.064,.017,.191,.18],
    [.017,.009,.193,.179],[.084,.006,.178,.157],[.13,-.005,.143,.128],
    [.157,-.015,.097,.099],[.176,-.021,.05,.074],[.187,-.022,.001,.001]
  ].map(([z,y,w,h])=>[0,y,z,w,h,0]),24,(u,v)=>fur(.071,.32*clip(-sin(tau*u))+.16*clip(.3-v)),
    ([x,y,z])=>[x*(1+.11*clip(-8*y)),y,z])
  const cheeks=locks(head),ears=[],eyes=[]
  for(const s of [-1,1]){
    for(let j=0;j<26;j++){
      const y=.062-j*.0055,z=.008+rand()*.059
      cheeks.tuft([s*.151,y,z],[s*(.188+rand()*.033),y-.028-.045*rand(),z-.074],.025,fur(.045,.13),V(s,y,.2))
    }
    // Ear cups curve forward at both edges.
    const ear=group(head,s*.108,.109,-.061);ears.push(ear)
    ear.rotation.z=-s*.19
    ear.rotation.y=s*.25
    const rows=[[0,0,0,.088,.067],[0,.042,-.002,.091,.064],[0,.102,.002,.076,.055],
      [0,.166,.008,.055,.036],[0,.222,.004,.029,.022],[0,.24,0,.018,.015],[0,.249,0,.002,.001]]
    loft(ear,rows.map(a=>a.concat(PI/2)),18,(u,v)=>fur(.3,.26*(1-v)),
      ([x,y,z],j,a,b)=>[x,y,z-.025*clip(-b)**3*sin(PI*j/6)])
    loft(ear,rows.slice(1).map(([x,y,z,w,d],i)=>[x,y-.005,z+d*.7,w*.72,max(.0003,d*.41),PI/2]),12,
      (u,v)=>col(0x92615c).lerp(col(0xffc2ac),.31+.62*v),
      ([x,y,z],j,a,b)=>[x,y,z-.022*clip(-b)**3*sin(PI*(j+1)/6)])
    const eye=group(head,.088*s,.022,.14)
    eye.rotation.y=s*.48;eye.rotation.z=.1*s;eyes.push(eye)
    oval(eye,0,0,0,.044,.029,.017,0x312621)
    oval(eye,0,0,.009,.026,.024,.015,0x865335)
    oval(eye,-s*.003,.002,.016,.019,.019,.009,0x161923)
    oval(eye,-.007,.01,.025,.006,.006,.003,0xfffcee,true)
    const brow=oval(head,s*.093,.061,.13,.05,.014,.016,0xe1d4c0)
    brow.rotation.y=s*.54;brow.rotation.z=-s*.08
  }
  cheeks.done()
  const snout=[[.09,-.035,.114,.102],[.145,-.026,.106,.087],[.19,-.018,.088,.064],[.244,-.019,.078,.053],[.277,-.016,.063,.042],[.3,-.012,.027,.028]]
  loft(head,snout.map(([z,y,w,d])=>[0,y,z,w,d,0]),20,(u,v)=>fur(.09+.18*v,.3*clip(-sin(u*tau))))
  loft(head,[[.269,.003,.04,.029],[.285,.005,.063,.039],[.313,.004,.058,.038],[.328,.004,.036,.026],[.331,.005,.001,.001]]
    .map(([z,y,w,h])=>[0,y,z,w,h,0]),14,(u)=>col(0x171920).lerp(col(0x565659),clip(sin(u*tau))*.69),
    ([x,y,z])=>[x*(1+7*y),y,z])
  const jaw=group(head,0,-.074,.093)
  loft(jaw,[[0,0,0,.119,.054,0],[0,-.02,.055,.094,.063,0],[0,-.026,.122,.076,.046,0],[0,-.028,.167,.051,.025,0],[0,-.03,.185,.001,.001,0]],16,
    (u)=>sin(u*tau)<-.54?fur(.06,.35):col(0x291e23))
  for(const s of [-1,1]){
    oval(head,s*.03,.006,.325,.012,.008,.005,0x0c0d10)
    const lip=oval(head,.084*s,-.067,.116,.013,.019,.055,0x231e22);lip.rotation.x=.34;lip.rotation.y=-.4*s
  }
  loft(jaw,[[0,-.014,.118,.041,.015],[0,-.028,.178,.05,.012],[0,-.042,.207,.045,.014],[0,-.067,.224,.039,.014],[0,-.083,.227,.029,.011],[0,-.094,.228,.002,.001]],14,
    (u,v)=>col(0x943a45).lerp(col(0xf08d97),v))

  // The neckerchief has a dipped triangular bib, a raised knot and two wind-driven tails.
  const red=(u,v,j)=>j===1?col(0xffb74c):col(0xc20e21).lerp(col(0x6a0819),.16+.24*cos(j*2.5)+.14*cos(tau*u*3)).lerp(col(0xff5437),v*.23)
  const band=[[.097,.237,.265],[.11,.24,.264],[.119,.243,.268],[.14,.242,.264],[.184,.227,.25],[.212,.232,.249],[.227,.226,.239],[.234,.203,.205]]
  const bib=loft(neck,band.map(([y,x,z])=>[0,y,.075,x,z,PI/2]),32,red,
    ([x,y,z],j,c,b)=>[x,y+.012*c+.05*b-(.124*pow(clip(-b),7)*(1-j/7)),z])
  const knot=group(neck,.158,.234,-.11)
  oval(knot,0,0,0,.072,.062,.065,0xb41c22).rotation.z=.43
  oval(knot,.033,-.004,.003,.035,.069,.065,0xd62224).rotation.z=-.34
  const tag=group(neck,0,.041,.344)
  oval(tag,0,0,0,.04,.044,.01,0xffb637)
  oval(tag,0,.003,.009,.018,.025,.007,0xffed9b)
  const cloths=[0,1].map(k=>surface(knot,17,6,false,(u,v,j,i)=>{
    if(i===1||i===4)return col(0xf26f35)
    if(i===0||i===5)return col(0xb4101b)
    return col(0xa40a18).lerp(col(0xfb3926),.27+v*.46)
  },cloth))
  function scarf(t,s,turn){
    for(let k=0;k<2;k++){
      const strip=cloths[k],size=k?.77:1,wind=3.5+2*k
      let n=0
      for(let i=0;i<17;i++){
        const q=i/16,a=wind*t-q*6.2
        const x=(.46-.138*s+.085*k)*q+.07*q*sin(a+.5)-turn*q*q*.1
        const y=.055*sin(q*PI)+(.065+.145*s-.11*k)*q+.06*q*cos(a)
        const z=-.71*q*size*(.74+.26*s)
        const tilt=.84+.44*sin(a)-.56*k
        for(let j=0;j<6;j++){
          const d=(j/5-.5)*.119*(.52+.57*sin(q*PI*.83))*size
          strip.pos.setXYZ(n++,x+cos(tilt)*d,y+sin(tilt)*d+.01*sin(7*j/5+q*8),z+q*q*(d*1.1+.04*sin(PI*j/5)))
        }
      }
      strip.finish(true)
    }
  }
  // White plume sweeps up and over the haunch, with its end curling toward the back.
  const plume=group(trunk,0,.746,-.439)
  const plumePath=[
   [0,0,.025,.058,.06],[-.016,.027,-.054,.075,.078],[-.033,.086,-.136,.093,.096],
   [-.045,.167,-.172,.111,.113],[-.052,.258,-.174,.118,.118],
   [-.068,.336,-.138,.122,.117],[-.091,.389,-.063,.119,.109],
   [-.12,.406,.022,.105,.097],[-.152,.391,.107,.091,.089],[-.171,.346,.164,.079,.073],
   [-.186,.286,.203,.062,.055],[-.194,.242,.211,.036,.036],[-.197,.193,.201,.001,.001]]
  loft(plume,plumePath,18,(u,v)=>fur(.18+.24*sin(PI*v),.11+.19*clip(-sin(tau*u))-.09*v))
  const plumeTufts=locks(plume)
  for(let k=1;k<plumePath.length-2;k++){
    const [x,y,z,w,h]=plumePath[k]
    const [ax,ay,az]=plumePath[k-1],[bx,by,bz]=plumePath[k+1]
    const v=V(bx-ax,by-ay,bz-az).normalize(),l=V(0,v.z,-v.y).normalize()
    for(let j=0;j<21;j++){
      const phi=tau*(j+rand())/21
      const dir=V(cos(phi),0,0).addScaledVector(l,sin(phi))
      let start=V(x,y,z).addScaledVector(dir,w*.73)
      const end=start.clone().addScaledVector(dir,w*(.16+rand()*.28)).addScaledVector(v,.045+rand()*.026)
      plumeTufts.tuft(start.toArray(),end.toArray(),.013+.021*rand(),fur(.24,.13),dir)
    }
  }
  plumeTufts.done()

  // Continuous leg skins are re-lofted over the ankle, elbow/stifle and shoulder/hip.
  // The toes translate separately to keep all four planted paws horizontal.
  const legs=[]
  for(const rear of [false,true])for(const side of [-1,1]){
    const offset=side*(rear?.129:.135),z=rear?-.349:.334
    const rows=(rear?
      [[.799,.04,.066],[.748,.079,.132],[.67,.097,.166],[.582,.101,.151],[.477,.085,.117],[.406,.072,.09],[.34,.055,.07],[.261,.043,.059],[.197,.042,.047],[.145,.037,.038],[.088,.038,.04],[.055,.034,.031]]:
      [[.791,.044,.061],[.73,.073,.104],[.642,.083,.121],[.56,.079,.111],[.467,.068,.093],[.393,.057,.063],[.315,.047,.056],[.238,.043,.05],[.189,.042,.049],[.136,.04,.044],[.092,.042,.037],[.055,.036,.036]]
    ).map(([y,w,h])=>[offset,y,z,w,h,-PI*.5])
    const skin=loft(root,rows,12,(u,v)=>fur(.12+.18*(rear?1:0),.12+.28*clip(-side*cos(tau*u))+.26*clip(v-.69)),null,true)
    const paw=group(root,offset,0,z)
    loft(paw,[
      [0,.045,-.065,.001,.001,0],[0,.046,-.045,.041,.039,0],[0,.055,-.016,.055,.055,0],
      [0,.049,.021,.063,.048,0],[0,.042,.055,.065,.041,0],[0,.033,.091,.052,.033,0],[0,.029,.107,.01,.005,0]
      ],12,(u)=>fur(.22,.24*clip(-sin(u*tau))))
    for(const x of [-1,0,1]){
      const toe=oval(paw,.035*x,.031,.079-.009*abs(x),.023,.031,.036,0xece5da)
      toe.rotation.y=x*.2
    }
    legs.push({rear,side,offset,z,rows,skin,paw,baseline:rows.map(r=>r[1])})
  }
  let phase=0,previous=null
  const gait=(leg,bounce,roll,s,run)=>{
    const {rear,side,offset,z,rows,paw,skin,baseline}=leg
    let p=phase+(side===1?0:PI)+(rear?PI:0)
    p+=run*(rear?1:-1)*side*.52
    const stride=sin(p)*s*.42,lift=pow(clip(cos(p)),1.47)*(.115+.08*run)*s
    const toe=.021*side+(rear?-.045:.003)+stride
    const y=lift
    paw.position.set(offset+side*.008*lift,y,z+toe)
    paw.rotation.x=.42*lift/.18
    const shoulder=.025*sin(p)*s
    const elbow=rear?.082:-.058
    const knee=elbow+.43*toe+lift*(rear?1.12:-.42)
    const ankle=(rear?-.057:-.006)+.83*toe-lift*(rear?.26:.62)
    for(let i=0;i<rows.length;i++){
      const f=i/(rows.length-1),q=baseline[i]
      const j=i<=5?i/5:i<=8?(i-5)/3:(i-8)/3
      const a=i<=5?shoulder:i<=8?knee:ankle,b=i<=5?knee:i<=8?ankle:toe
      const pos=a+(b-a)*(j+j*(1-j)*(2*j-1)*.98)
      rows[i][2]=z+pos
      rows[i][1]=q+(bounce+z*roll)*(1-f)+lift*f
      rows[i][0]=offset+side*.018*sin(PI*f)
    }
    skin.set(rows)
  }

  function update(t,speed=0,turn=0){
    const dt=previous==null?0:clip((t-previous)*12)/12
    previous=t
    const s=clip(speed),run=clip((s-.51)/.49),idle=1-s
    phase=(phase+dt*(8.4+s*11.4))%tau
    const bounce=s*(.029+.025*run)*(-cos(phase*2))+.007*idle*sin(3*t)
    const roll=.042*sin(phase)*s+.021*run*sin(2*phase)
    trunk.position.y=bounce
    trunk.rotation.set(-roll,.037*sin(phase)*s,-.11*turn*s)
    for(const leg of legs)gait(leg,bounce,roll,s,run)
    neck.rotation.set(s*.22+idle*.024*sin(2*t)+.033*cos(phase*2)*s,turn*.27,0)
    head.rotation.set(-s*.103+.044*sin(3*t)*idle,-.06+idle*(.22*sin(t*.82)+.42*pow(clip(cos(t*.64)),8))+.16*turn,
      idle*.115*sin(t*1.22)+s*.039*sin(phase)+.068*turn)
    const blink=1-.95*pow(clip(cos(1.81*t+1.03)),260)
    eyes.forEach(e=>e.scale.y=blink)
    ears.forEach((ear,i)=>{
      const twitch=.27*pow(clip(cos(3.18*t+i*2.8)),75)
      ear.rotation.x=-.05-s*.235-.045*s*cos(2*phase+i)-twitch
      ear.rotation.z=(i?1:-1)*(-.19-twitch*.6+.05*sin(t*2.2+i))
    })
    jaw.rotation.x=.062+.049*sin(t*9)+.13*s
    plume.rotation.set(-.065+.13*sin(3.8*t)+.22*s*sin(phase)-.37*s,.12*sin(4.5*t),.095+.32*sin(4*t)+.14*sin(phase)*s+.26*turn)
    tag.rotation.z=.12*sin(4*t)+.1*sin(phase)*s
    scarf(t,s,turn)
  }
  update(0,0,0)
  const clothPieces=[bib.obj,...cloths.map(strip=>strip.obj)].map(o=>{
    const attr=o.geometry.attributes.color
    return [attr,attr.array.slice()]
  })
  const tie=knot.children.slice(0,2).map(o=>[o.material.color,o.material.color.clone()])
  let worn=''
  function wear(colors){
    const key=colors?.join()||''
    if(worn===key)return
    worn=key
    for(const [attr,original] of clothPieces){
      attr.array.set(original)
      if(colors)for(let j=0;j<attr.count;j++){
        const shade=attr.getY(j)>.185?col(colors[1]):col(colors[2]).lerp(col(colors[0]),Math.min(1,attr.getX(j)))
        attr.setXYZ(j,shade.r,shade.g,shade.b)
      }
      attr.needsUpdate=true
    }
    tie.forEach(([c,src],i)=>c.copy(colors?col(colors[i?0:2]):src))
  }
  return {root,update,wear}
}
