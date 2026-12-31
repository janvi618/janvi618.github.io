// All coordinates are in walkable world space. The four outer walls can be
// independently culled as the camera moves through the doorway.
export function interior(T,key){
 const root=new T.Group(),floor=new T.Group()
 root.add(floor)
 const work=key==='work',lab=key==='lab',mill=key==='workshop',sea=key==='harbor',house=key==='cottage',museum=key==='museum'
 const brass=0xc69040,gilt=0xf3c76b,wood=0x874528,oak=0xb96b39,ebony=0x47241f,ink=0x121e28,ivory=0xffeec3,verdigris=0x28726c,rose=0xbf3a30,
       accent=work?0x16446a:lab?0x317360:mill?0x903a23:sea?0x245367:house?0x952839:0x593454,
       panel=work?0x223348:lab?0x224845:mill?0x552e26:sea?0x294652:house?0x603029:0x44283c
 let seed=137
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pi=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z)
 const mats=new Map(),mat=c=>{
   if(typeof c==='object')return c
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===brass||c===gilt?.38:.81,metalness:c===brass||c===gilt?.33:.01}))
   return mats.get(c)
 }
 const lit=color=>new T.MeshBasicMaterial({color})
 const flame=lit(0xff8324),flame2=lit(0xff5625),light=lit(0xffdf83),spark=lit(0xfff9bd),aqua=lit(0x5afcf0)
 const make=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);p.add(o);return o}
 const group=(p,x=0,y=0,z=0,r=0)=>{const o=new T.Group();p.add(o);o.position.set(x,y,z);o.rotation.y=r;return o}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),bud=new T.SphereGeometry(1,6,4)
 const box=(p,m,x,y,z,a,b,c)=>{const o=make(p,cube,m,x,y,z);o.scale.set(a,b,c);return o}
 const ball=(p,m,x,y,z,a,b=a,c=a)=>{const o=make(p,a<.21?bud:sphere,m,x,y,z);o.scale.set(a,b,c);return o}
 const drum=(p,m,x,y,z,r,h,bot=r,n=12)=>make(p,new T.CylinderGeometry(r,bot,h,n),m,x,y,z)
 const bar=(p,m,a,b,r,s=r,n=8)=>{
   const v=V(...a),delta=V(...b).sub(v)
   v.addScaledVector(delta,.5)
   const o=drum(p,m,v.x,v.y,v.z,s,delta.length(),r,n)
   o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
   return o
 }
 const ring=(p,m,x,y,z,r,d,flat=false,n=32)=>{const o=make(p,new T.TorusGeometry(r,d,6,n),m,x,y,z);if(flat)o.rotation.x=pi/2;return o}
 function paint(w,h,base,draw,emissive=false){
   if(typeof document==='undefined')return mat(base)
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
   const c=canvas.getContext('2d')
   if(!c)return mat(base)
   c.fillStyle='#'+base.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
   draw(c,w,h)
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   return emissive?new T.MeshBasicMaterial({map:tex}):new T.MeshStandardMaterial({map:tex,roughness:.79})
 }
 const plane=(p,m,x,y,z,w,h)=>make(p,new T.PlaneGeometry(w,h),m,x,y,z)
 const top=(p,m,x,y,z,w,h)=>{const o=plane(p,m,x,y,z,w,h);o.rotation.x=-pi/2;return o}
 function floorArt(c,w,h){
   const r=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
   if(lab||museum){
     for(let i=-1;i<20;i++)for(let j=-1;j<20;j++){
       const x=i*64,y=j*64
       r(x+1,y+1,62,62,(i+j)%2?(lab?'#2d7566':'#332d42'):(lab?'#e5c079':'#ac8559'))
       c.fillStyle='#ffe1a7';c.beginPath();c.moveTo(x,y-8);c.lineTo(x+8,y);c.lineTo(x,y+8);c.lineTo(x-8,y);c.fill()
     }
   }else{
     for(let j=0;j<32;j++)for(let i=-1;i<5;i++){
       const x=i*325+(j%3)*98,y=j*32
       r(x+1,y+1,323,30,'hsl('+(21+rand()*8)+',44%,'+(30+rand()*10)+'%)')
       r(x+2,y+1,321,2,'#fff0ae38')
       for(let k=0;k<25;k++)r(x+2+rand()*164,y+2+rand()*28,rand()*150,.65,k%2?'#230c0244':'#ffdfa32a')
       for(let k=0;k<4;k++)r(x+4+313*(k%2),y+(k<2?6:25),2,2,'#411a104e')
     }
   }
   c.save();c.translate(512,512)
   function circle(rad,col,thick=0){
     c.beginPath();c.arc(0,0,rad,0,2*pi)
     if(thick){c.strokeStyle=col;c.lineWidth=thick;c.stroke()}else{c.fillStyle=col;c.fill()}
   }
   if(house||work||museum||sea){
     const fill=house?'#922b31':museum?'#5d3345':'#143c51',edge='#fac472'
     circle(212,'#110d1588');circle(207,fill);circle(203,edge,3);circle(194,edge,2);circle(163,edge,4);circle(152,edge,1.5)
     for(let i=0;i<48;i++){
       c.rotate(pi/24);c.fillStyle=edge
       c.beginPath();c.moveTo(-7,178);c.lineTo(0,168);c.lineTo(7,178);c.lineTo(0,188);c.fill()
     }
     for(let i=0;i<16;i++){
       c.rotate(pi/8)
       c.fillStyle=i%2?'#a67537':'#fed390'
       c.beginPath();c.moveTo(0,0);c.lineTo(-16,-39);c.lineTo(0,i%2?-88:-139);c.lineTo(16,-39);c.fill()
       c.fillStyle=fill;c.beginPath();c.moveTo(0,-7);c.lineTo(0,i%2?-80:-120);c.lineTo(11,-35);c.fill()
     }
     circle(34,fill);circle(33,edge,3);circle(11,edge)
   }
   c.restore()
   // Grazing light and quadrilateral window shadows under the walkable space.
   c.save();c.transform(1,0,-.53,1,200,0)
   const beam=c.createLinearGradient(0,0,0,760);beam.addColorStop(0,'#ffe3a57a');beam.addColorStop(1,'#ffcf7d00')
   c.fillStyle=beam
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)for(let k=0;k<6;k++)c.fillRect(i*350+j*61,30+k*121,56,114)
   c.restore()
   for(let i=0;i<9700;i++)r(rand()*w,rand()*h,rand()*3,1,i%2?'#1309061f':'#fff6d01f')
   const shade=c.createRadialGradient(512,512,290,512,512,660);shade.addColorStop(0,'#2b150f00');shade.addColorStop(1,'#100d1ee0')
   r(0,0,w,h,shade)
   for(const [x,y] of [[170,265],[512,180],[854,265]]){
     const shadow=c.createRadialGradient(x,y,38,x,y,155);shadow.addColorStop(0,'#150916bf');shadow.addColorStop(1,'#15091100')
     r(0,0,w,h,shadow)
   }
 }
 top(floor,paint(1024,1024,ebony,floorArt),0,0,.5,18.2,17.2)
 function windowArt(c,w,h){
   const g=c.createLinearGradient(0,0,0,h)
   const sky=museum?['#213461','#ff9063','#3d3960']:work?['#3a92c4','#ffcf93','#2f94af']:['#1595c8','#ffebbe','#49a799']
   sky.forEach((v,i)=>g.addColorStop(i*.5,v))
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#ffffbd';c.beginPath();c.arc(.68*w,h*.34,36,0,2*pi);c.fill()
   for(let j=0;j<3;j++){
     c.fillStyle=['#948eab','#446585','#214f54'][j];c.beginPath();c.moveTo(0,440)
     for(let x=0;x<=w;x+=5){
       const y=h*(.43+j*.10)+Math.sin(x*.014+j*3)*51+Math.sin(x*.046)*13+rand()*15
       c.lineTo(x,y)
     }
     c.lineTo(w,h*.69);c.lineTo(0,h*.69);c.fill()
   }
   for(let i=0;i<155;i++){
     c.fillStyle=i%2?'#faffdc78':'#1d536855';c.fillRect(rand()*w,370+rand()*142,rand()*43,rand()*3)
   }
   c.strokeStyle='#231d2b';c.lineWidth=7
   for(let i=0;i<=9;i++){c.beginPath();c.moveTo(i*w/9,0);c.lineTo(i*w/9,h);c.stroke()}
   for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,60+120*i);c.lineTo(w,60+120*i);c.stroke()}
   for(let i=0;i<3;i++){
     const x=(i+.5)*w/3;c.beginPath();c.arc(x,184,162,pi,2*pi);c.lineWidth=14;c.stroke()
     c.beginPath();c.arc(x,103,50,0,pi*2);c.lineWidth=6;c.stroke()
   }
 }
 const windowMat=paint(1024,512,0x90c5c1,windowArt,true)
 const tableColors=[0x942f39,0x246059,0xc38a3f,0x325370,0x7f5145,0x42354c]
 function lamp(p,x,y,z){
   box(p,ebony,x,y+.5,z-.13,.16,.19,.52)
   drum(p,brass,x,y+.35,z,.09,.24,.42,6)
   drum(p,light,x,y,z,.30,.54,.24,6)
   drum(p,brass,x,y-.31,z,.30,.1,.18,6)
   for(let s of [-1,1])bar(p,ebony,[x+s*.23,y-.31,z+.11],[x+s*.28,y+.31,z+.13],.03)
 }
 function plant(p,x,y,z,s=1){
   const pot=group(p,x,y,z);pot.scale.setScalar(s)
   drum(p,0xa45432,0,.35,0,.45,.7,.3)
   drum(p,brass,0,.66,0,.47,.09)
   drum(p,ebony,0,.72,0,.39,.04)
   for(let i=0;i<14;i++){
     const k=i*2.4,rad=.13+rand()*.31
     const leaf=ball(pot,[0x487038,0x759638,0x237153][i%3],Math.cos(k)*rad,.83+rand()*.47,Math.sin(k)*rad,.14,.64,.14)
     leaf.rotation.set(Math.sin(k)*rad*2,0,-Math.cos(k)*rad*2)
   }
 }
 for(const [wall,x,z,yaw,w] of [['north',0,-8,0,18],['south',0,9,pi,18],['east',9,.5,-pi/2,17],['west',-9,.5,pi/2,17]]){
   const p=group(root,x,0,z,yaw);p.userData.wall=wall
   box(p,panel,0,4.9,-.2,w,10,.35)
   box(p,wood,0,.71,0,w,1.44,.12)
   for(let i=0;i<20;i++)box(p,ebony,(i/20-.475)*w,.73,.06,.06,1.42,.07)
   for(const y of [.12,1.38,7.16,7.5,9.7]){
     box(p,ebony,0,y,.12,w,.22,.34)
     box(p,brass,0,y,.30,w,.054,.04)
   }
   for(const sign of [-1,1]){
     const a=w*.444*sign
     box(p,wood,a,5,.1,.47,10,.53)
     for(const y of [.34,1.5,6.9,7.63])box(p,brass,a,y,.1,.63,.17,.61)
     lamp(p,a,4,.72)
     if(wall==='north'||wall==='south')plant(p,a-sign*.48,0,.62,1.24)
   }
   if(wall==='south'){
     box(p,ebony,0,2.08,.28,3.45,4.3,.38)
     for(let j=0;j<8;j++)box(p,oak,.358*(j-3.5),1.99,.49,.343,3.96,.10)
     for(let y of [.26,1,3.14,3.78])box(p,ebony,0,y,.55,2.89,.14,.09)
     for(let i of [-1,1]){
       lamp(p,i*2.32,3,.45)
       ring(p,gilt,.32*i,1.84,.65,.15,.03)
       plane(p,windowMat,4.95*i,4.14,.07,3.8,5)
     }
     box(p,brass,0,4.35,.29,3.73,.17,.48)
   }else{
     plane(p,windowMat,0,4.24,.02,w*.85,5.42)
     for(let a of [-1,1]) {
       const d=w*.143*a
       box(p,wood,d,4.21,.16,.26,5.61,.39)
       for(let h of [1.57,6.87])box(p,brass,d,h,.16,.45,.19,.51)
       bar(p,wood,[d,6,.26],[d+a*1.25,7.21,.26],.14)
       bar(p,wood,[d,6,.26],[d-a*1.25,7.21,.26],.14)
     }
     if(lab||house||sea){
       for(let i=-3;i<=3;i++){
         const x=i*2.07
         drum(p,wood,x,6.82,.59,.37,.36,.25)
         for(let j=0;j<6;j++)ball(p,j%2?0x42804b:0x76943c,x+(rand()-.5)*.72,6.95-rand()*.43,.8+rand()*.16,.18,.38,.17).rotation.z=rand()*1.75-.87
       }
     }
   }
   for(let j=-2;j<=2;j++){
     const a=j*3.29
     box(p,accent,a,8.69,.01,3,1.83,.12)
     ring(p,brass,a,8.68,.12,.55,.046,false,12)
     box(p,gilt,a,8.68,.17,.49,.49,.09).rotation.z=pi*.25
   }
 }
 // End bays distinguish places even when the hero is turned away from the three stations.
 for(const p of root.children.slice(1)){
   const side=p.userData.wall
   if(side==='south'){
     const clock=group(p,0,5.75,.38)
     bar(clock,brass,[0,0,-.21],[0,0,.08],1.15,1.15,24)
     bar(clock,ivory,[0,0,.09],[0,0,.12],1,1,24)
     for(let i=0;i<12;i++){
       const a=pi*i/6
       box(clock,ebony,.83*Math.sin(a),.83*Math.cos(a),.16,.063,i%3?.15:.27,.03).rotation.z=-a
     }
     bar(clock,ebony,[0,0,.17],[.54,.4,.17],.032)
     bar(clock,ebony,[0,0,.17],[-.35,.31,.17],.052)
     ball(clock,brass,0,0,.19,.088)
     continue
   }
   if((side==='east'||side==='west')&&(work||house||museum)){
     const shelf=group(p,side==='west'?4.95:-4.95,0,.34)
     box(shelf,ebony,0,3.59,0,4.12,6.88,.34)
     for(const s of [-1,1])box(shelf,oak,s*1.97,3.5,.29,.16,7,.41)
     for(let j=0;j<6;j++){
       box(shelf,wood,0,.8+j*1.06,.34,4.13,.14,.58)
       box(shelf,brass,0,.84+j*1.06,.64,4.13,.033,.03)
       if(j===5)continue
       for(let i=0;i<12;i++){
         const x=(i-5.5)*.31,h=.58+rand()*.33
         box(shelf,tableColors[Math.floor(rand()*6)],x,.88+j*1.06+h/2,.35,.268,h,.46)
         box(shelf,gilt,x,.93+j*1.06+.66*h,.599,.25,.04,.03)
       }
     }
   }
   if(mill||lab){
     for(const s of [-1,1]){
       const x=s*(side==='north'?6.52:5.81)
       bar(p,brass,[x,1.42,.48],[x,6.43,.48],.121)
       bar(p,brass,[x,6.43,.48],[x-s*1.66,6.43,.48],.123)
       for(let j=0;j<4;j++)drum(p,oak,x,2.11+j*1.31,.48,.19,.154)
       if(mill){
         ring(p,brass,x,4.12,.76,1.09,.143)
         for(let j=0;j<8;j++)box(p,wood,x,4.12,.76,2.94,.151,.2).rotation.z=j*pi/8
         bar(p,brass,[x,4.12,.22],[x,4.12,1.02],.327,.327,12)
       }else{
         drum(p,verdigris,x,2.45,.48,.45,1.78,.45)
         for(let j=0;j<=3;j++)drum(p,brass,x,1.59+j*.56,.48,.475,.083)
       }
     }
   }
   if(work||sea||museum){
     for(const s of [-1,1]){
       const flag=group(p,s*6.27,5.61,.5)
       bar(flag,brass,[-.98,1.03,0],[.98,1.03,0],.069)
       box(flag,accent,0,-.11,0,1.47,2.29,.048)
       box(flag,accent,0,-1.26,0,1.036,1.036,.047).rotation.z=pi/4
       ring(flag,gilt,0,-.14,.06,.52,.025,false,18)
       for(let a=0;a<4;a++)box(flag,gilt,0,-.14,.061,.098,a%2?.56:.84,.031).rotation.z=a*pi/4
       ball(flag,gilt,0,-.14,.104,.144)
     }
   }
 }
 const left=group(root,-6,0,-3.5,.38),mid=group(root,0,0,-5),right=group(root,6,0,-3.5,-.38)
 for(const part of [left,mid,right])part.userData.station=true
 function desk(p,w=3.15){
   box(p,ebony,0,.67,0,w,1.31,1.54)
   box(p,wood,0,1.4,0,w+.21,.19,1.74)
   box(p,brass,0,1.29,0,w+.22,.05,1.71)
   for(let i=-1;i<=1;i++){
     box(p,accent,w*.32*i,.68,.784,w*.295,.96,.04)
     box(p,wood,w*.32*i,.68,.816,w*.25,.84,.05)
     box(p,brass,w*.32*i,.68,.863,w*.12,.073,.09)
   }
   for(const i of [-1,1])bar(p,brass,[i*w*.474,.09,.83],[i*w*.474,1.3,.83],.055)
 }
 function journal(p){
   desk(p)
   const book=group(p,0,1.81,.06);book.rotation.x=-.5
   for(let i of [-1,1]){
     const page=group(book,i*.51)
     page.rotation.z=-i*.1
     box(page,0x532531,0,-.13,0,1.1,.07,1.44)
     box(page,ivory,0,-.02,0,1,.16,1.32)
     if(!sea){
       for(let j=0;j<6;j++)box(page,0x795134,0,.065,.15*j-.33,j===5?.43:.77,.012,.04)
       box(page,brass,0,.065,-.49,.61,.012,.085)
     }else{
       for(let j=0;j<4;j++)ball(page,[0x81a58a,0xbc9860,0x8db4bb,0xac813b][j],rand()*.51-.24,.066,-.44+j*.23,.18,.018,.16)
     }
   }
   box(book,rose,.05,.05,.36,.056,.012,.93)
   for(let j=0;j<4;j++)box(p,tableColors[j],-1.28,1.58+.17*j,-.06,.43,.16,.84).rotation.y=rand()*.44
   drum(p,ink,1.28,1.72,0,.16,.42,.2)
   bar(p,gilt,[1.28,1.89,0],[1.52,2.72,0],.029)
   ball(p,ivory,1.49,2.55,0,.12,.41,.085).rotation.z=-.31
 }
 function platform(p){
   drum(p,ebony,0,.15,0,1.7,.3,1.78,24)
   drum(p,brass,0,.34,0,1.68,.09,1.7,24)
   drum(p,accent,0,.42,0,1.55,.1,1.65,24)
 }
 function telescope(p,small=false){
   platform(p)
   const pivot=group(p,0,0,small?-.85:.83)
   if(small)pivot.scale.setScalar(.78)
   for(let j=0;j<3;j++){
     const leg=group(pivot,0,0,0,j*2*pi/3)
     bar(leg,wood,[0,.44,1.28],[0,2.69,.25],.14,.235)
     for(let a of [.15,.71,.93])bar(leg,brass,[0,.44+a*2.25,1.28-a*1.03],[0,.56+a*2.25,1.225-a*1.03],.19+a*.079)
     bar(leg,brass,[0,1.32,0],[0,1.32,.86],.06)
   }
   drum(pivot,brass,0,2.64,0,.52,.52,.63)
   const tube=group(pivot,0,3.19,0)
   tube.rotation.z=-.88
   for(const [c,y,h,r,b] of [[ebony,-1.83,.88,.22,.22],[brass,-2.22,.27,.29,.29],[brass,-1.31,.63,.45,.23],[accent,.2,2.65,.65,.42],[brass,1.65,1.23,.69,.65],[ink,2.34,.59,.76,.76],[aqua,2.64,.04,.69,.69]]){
      drum(tube,c,0,y,0,r,h,b,20)
   }
   for(const [y,r] of [[-1.12,.49],[-.55,.56],[.37,.62],[1.04,.685],[1.98,.76],[2.58,.805]])drum(tube,gilt,0,y,0,r,.112,r,20)
   for(let i of [-1,1])bar(pivot,gilt,[0,2.73,i*.36],[0,3.18,i*.62],.135)
   ball(pivot,gilt,0,3.18,.64,.28)
 }
 function orrery(p){
   desk(p)
   drum(p,brass,0,1.68,0,.38,.4,.68)
   ball(p,light,0,2.96,0,.48)
   for(let i=0;i<4;i++){
     const axis=group(p,0,2.96,0,i*1.28)
     axis.rotation.z=i*.64
     ring(axis,brass,0,0,0,1.14+i*.067,.046)
     ball(axis,[verdigris,0xe8984c,0x6e9ad3,gilt][i],0,1.14+i*.067,0,.18)
   }
 }
 function shelf(p,postcards=false){
   desk(p)
   box(p,ebony,0,2.86,-.54,3.16,2.8,.22)
   for(let i=0;i<=3;i++)box(p,oak,0,1.57+.91*i,-.25,3.24,.099,.83)
   for(let s of [-1,1])box(p,oak,1.49*s,2.9,-.21,.16,2.69,.81)
   for(let row=0;row<3;row++){
     for(let i=0;i<(postcards?3:10);i++){
       let h=.47+rand()*.27,x=postcards?i*.92-.92:i*.268-1.21
       let y=1.64+.91*row+h/2
       const m=tableColors[Math.floor(rand()*6)]
       if(postcards){
         box(p,ivory,x,y,0,.82,.66,.05)
         box(p,m,x,y,.055,.71,.52,.017)
         box(p,0xe69651,x-.11,y-.085,.086,.26,.26,.016).rotation.z=.78
         ball(p,gilt,x+.16,y+.08,.082,.095,.095,.026)
       }else{
         box(p,m,x,y,-.13,.237,h,.45)
         box(p,gilt,x,y+.15,.095,.205,.042,.029)
       }
     }
   }
 }
 function machine(p,radar=false){
   desk(p,3.4)
   box(p,brass,0,2.48,0,3.1,1.86,1.03)
   box(p,verdigris,0,2.48,.1,2.96,1.73,1.04)
   box(p,ink,0,2.48,.16,2.2,1.51,.95)
   for(let i of [-1,1])for(let j of [1,2,3]){
     bar(p,gilt,[1.3*i,1.8+j*.355,.6],[1.3*i,1.8+j*.355,.7],.113)
     if(j===3)ball(p,aqua,1.3*i,3.15,.669,.063)
   }
   if(!radar){
     for(let i of [-1,1]){
       ball(p,aqua,.46*i,2.56,.659,.151,.223,.035)
       bar(p,brass,[.52*i,3.29,0],[.86*i,4.12,0],.044)
       ball(p,light,.86*i,4.12,0,.099)
     }
     for(let i=-3;i<=3;i++)box(p,aqua,i*.073,2.13+i*i*.012,.661,.082,.047,.035)
   }else{
     for(let i=1;i<=3;i++)ring(p,aqua,0,2.48,.65,i*.208,.012)
     bar(p,aqua,[0,2.48,.69],[.47,2.88,.69],.022)
     for(let j=0;j<8;j++)ball(p,j%3?light:aqua,rand()*1.16-.58,2.07+rand()*.85,.68,.033)
     const mast=group(p,0,3.92,0)
     mast.rotation.z=-.44
     drum(mast,brass,0,0,0,.96,.41,.11)
     drum(mast,verdigris,0,.235,0,.9,.05)
     drum(mast,brass,0,.47,0,.04,.56)
     ball(mast,light,0,.76,0,.091)
     drum(p,brass,0,3.62,0,.18,.43)
   }
 }
 function fire(p){
   const stone=[0x856358,0x795444,0xa07352,0x644d47]
   for(let i=0;i<10;i++)for(let k=-2;k<=2;k++){
     if(i<4&&Math.abs(k)<2)continue
     box(p,stone[Math.floor(rand()*4)],k*.72,.39+i*.75,-.5,.69,.717,1.83)
   }
   box(p,ink,0,1.42,-.76,2.32,2.85,.25)
   box(p,wood,0,3.24,.39,3.94,.3,1.07)
   box(p,ink,0,.15,.455,3.65,.3,1.29)
   for(let i=0;i<3;i++)bar(p,wood,[-1,.45,.12+i*.29],[1,.53,.12+i*.26],.144)
   for(let i=-4;i<=4;i++){
     const h=.88+rand()*.86
     drum(p,i%2?flame:flame2,i*.194,.53+h*.5,.38,.01,h,.28,7).rotation.z=rand()*.32-.16
     drum(p,light,i*.181,.58+h*.26,.76,.01,h*.66,.16,7)
   }
   for(let j of [-1,1])lamp(p,j*1.42,4,.72)
   ring(p,gilt,0,4.89,.56,1.05,.084)
   for(let i=0;i<8;i++)box(p,brass,0,4.89,.56,.076,1.86,.067).rotation.z=i*pi/8
 }
 function ship(p){
   platform(p)
   drum(p,brass,0,.69,0,.27,.37,.61)
   for(let j=0;j<5;j++){
     const length=2.18+.33*j
     box(p,j%2?oak:wood,0,.88+j*.15,0,length,.151,.87+j*.103)
     if(j===3)for(let k=-3;k<=3;k++)ball(p,gilt,k*.35,1.34,.59,.092,.092,.042)
   }
   for(const sign of [-1,1]){
     const x=sign*.79,ht=sign===1?2.81:3.34
     drum(p,ebony,x,1.59+ht*.5,0,.052,ht+.16,.084,8)
     for(let j=0;j<2;j++){
       const h=ht*.395,b=1.93+j*(h+.14),w=1.51-j*.29
       bar(p,oak,[x-w*.55,b+h,0],[x+w*.55,b+h,0],.049)
       for(let a=0;a<5;a++){
         const theta=(a-2)*.27
         const o=box(p,rose,x,b+h*(a+.5)/5,.35-.055*Math.pow(a-2,2),w,.234*h,.052)
         o.rotation.x=-theta
       }
       box(p,gilt,x,b,.113,w,.043,.061)
     }
     box(p,brass,x-.22,1.55+ht,0,.49,.21,.06)
   }
 }
 function mixer(p){
   desk(p);plant(p,-1.21,1.5,-.33,.63)
   box(p,verdigris,.16,1.6,0,1.78,.2,1)
   drum(p,verdigris,.83,2.41,0,.31,1.64,.41)
   box(p,verdigris,.19,3.16,0,1.37,.55,.77)
   ball(p,verdigris,-.48,3.17,0,.44,.33,.4)
   box(p,brass,.19,3.11,.38,1.29,.08,.056)
   drum(p,brass,-.41,2.82,0,.075,.43)
   for(let k=0;k<4;k++){
     const o=ring(p,gilt,-.41,2.53,0,.26,.017);o.rotation.y=k*.78;o.scale.y=1.2
   }
   drum(p,brass,-.41,1.995,0,.76,.55,.42)
   drum(p,ivory,-.41,2.26,0,.79,.07)
   for(let i=0;i<15;i++)ball(p,[0xe5a131,0xc94727,0x506c38][i%3],rand()*.8-.79,2.32+rand()*.1,rand()*.62-.3,.124)
 }
 function potions(p){
   desk(p)
   for(let j=-1;j<=1;j++){
     const spot=j*.92,h=j===0?1.31:.79,m=[0x8f508b,0x3fd6b4,0xff9533][j+1]
     drum(p,brass,spot,1.57,0,.41,.16)
     drum(p,m,spot,1.64+h/2,0,.132,h,.46)
     drum(p,ivory,spot,1.69+h,0,.141,.25)
     drum(p,wood,spot,1.91+h,0,.126,.17)
     ring(p,gilt,spot,1.83+h,0,.16,.033,true,14)
     bar(p,brass,[spot,1.95+h,0],[spot,3.71,0],.055)
     ball(p,spark,spot-.14,1.84,.23,.054,.123,.053)
   }
   bar(p,brass,[-1.36,3.72,0],[1.35,3.72,0],.081)
   drum(p,brass,1.33,2.62,0,.115,2.29)
 }
 function bot(p){
   platform(p)
   drum(p,brass,0,1.09,0,.83,1.28,1.04)
   drum(p,accent,0,1.08,0,.842,.91,1)
   ball(p,ivory,0,2.21,0,.61,.63,.47)
   ball(p,ivory,0,3.14,0,1.04,.82,.78)
   ball(p,ink,0,3.14,.39,.96,.643,.53)
   for(let i of [-1,1]){
     ball(p,aqua,i*.32,3.18,.91,.114,.17,.058)
     ball(p,gilt,i*.98,3.16,0,.145,.35,.27)
     bar(p,ivory,[i*.45,2.33,0],[i*.98,2.01+i*.61,0],.19)
     ball(p,brass,i*.98,2.01+i*.61,0,.169)
   }
   drum(p,brass,0,4.08,0,.041,.51)
   ball(p,light,0,4.34,0,.154)
 }
 function chest(p){
   desk(p)
   box(p,verdigris,0,2.01,0,2.54,1.03,1.18)
   drum(p,wood,0,2.49,0,.59,2.54).rotation.z=pi/2
   for(let i of [-1,1]){
     box(p,brass,.91*i,2.08,0,.155,1.04,1.22)
     drum(p,brass,.91*i,2.49,0,.618,.166).rotation.z=pi/2
     box(p,gilt,0,2.06+i*.42,.62,2.64,.098,.081)
   }
   ring(p,gilt,0,2.35,.72,.225,.063)
   box(p,gilt,0,2.05,.71,.617,.55,.14)
   ball(p,ebony,0,2.07,.797,.078,.115,.027)
 }
 function bed(p){
   const base=group(p);base.scale.z=.75
   drum(base,ivory,0,.18,0,1.56,.36,1.53,24)
   ring(base,0xe6b991,0,.42,0,1.39,.281,true)
   ball(base,rose,0,.38,0,1.23,.19,1.15)
   box(base,accent,.56,.58,-.56,1.34,.42,.92).rotation.y=.41
   drum(base,brass,-.18,.658,.47,.38,.2)
   ball(base,gilt,-.18,.738,.89,.13,.135,.05)
   ball(base,0xabc632,1.21,.3,1.22,.239)
   box(base,ivory,-.3,.134,1.86,.84,.096,.132)
   for(const x of [-.73,.13])for(const z of [1.74,1.97])ball(base,ivory,x,.13,z,.126)
 }
 switch(key){
   case 'work': journal(left);telescope(mid);orrery(right);break
   case 'lab': mixer(left);machine(mid);potions(right);break
   case 'workshop': telescope(left,true);machine(mid,true);shelf(right);break
   case 'harbor': journal(left);ship(mid);shelf(right,true);break
   case 'cottage': journal(left);fire(mid);bed(right);break
   case 'museum': orrery(left);bot(mid);chest(right);break
 }
 return root
}
