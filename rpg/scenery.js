import * as T from './three.js'
import {building} from './buildings.js'
import {interior} from './interior.js'
const {PI,sin,cos,hypot,abs,max,min,floor,atan2,sqrt}=Math,tau=PI*2
const V=T.Vector3, C=T.Color
let seed=129,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)]
const group=()=>new T.Group()
const box=new T.BoxGeometry(), gem=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1), cylinder=new T.CylinderGeometry(1,1,1,10)
const matCache=new Map()
function mat(c){
 if(typeof c==='object')return c
 if(!matCache.has(c))matCache.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}))
 return matCache.get(c)
}
function obj(g,geo,c,x,y,z,w=1,h=w,d=w){
 const m=new T.Mesh(geo,mat(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
const cube=(g,...args)=>obj(g,box,...args),rock=(g,...args)=>obj(g,gem,...args),ball=(g,...args)=>obj(g,round,...args),tube=(g,...args)=>obj(g,cylinder,...args)
function beam(g,c,a,b,r){
 const v=new V(...a),u=new V(...b),mid=v.clone().lerp(u,.5)
 const m=tube(g,c,mid.x,mid.y,mid.z,r,v.distanceTo(u),r)
 m.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize())
 return m
}
const lamp=new T.MeshBasicMaterial({color:0xffeeb1})
export const keys=['work','workshop','museum','cottage','harbor','lab']
export const sites=keys.map((key,i)=>{
 const a=i*tau/6,s=sin(a),c=cos(a),r=i===4?28:26
 return {key,x:s*r,z:-c*r,dx:s*(r-5),dz:-c*(r-5),s,c}
})
export const coast=(x,z)=>{const t=atan2(z,x);return 37.1+1.1*sin(5*t)+1.5*cos(3*t)+.85*sin(8*t)+.55*sin(13*t)}
export const height=(x,z)=>{const r=hypot(x,z);return r<31?0:-.055*(r-31)**2}
export function batch(root){
 // Bake local transforms and vertex tints into indexed buffers, retaining textured art.
 root.updateMatrixWorld(true)
 const sets=new Map(),mx=new T.Matrix4(),inv=root.matrixWorld.clone().invert(),nm=new T.Matrix3(),v=new V(),c=new C(),tint=new C()
 root.traverse(m=>{
  if(!m.isMesh||!m.visible||m.isInstancedMesh)return
  const geo=m.geometry,p=geo.attributes.position,a=m.material
  if(!p||Array.isArray(a))return
  if(!geo.attributes.normal)geo.computeVertexNormals()
  const lit=a.isMeshBasicMaterial||a.emissive?.r>.25
  const key=a.map||a.transparent?a:(lit?'lit':'base')
  if(!sets.has(key))sets.set(key,{lit,list:[],n:0,ni:0})
  const s=sets.get(key)
  s.list.push(m);s.n+=p.count;s.ni+=geo.index?.count||p.count
 })
 root.clear()
 for(const [key,set] of sets){
  const {n,ni,lit}=set,positions=new Float32Array(n*3),normals=new Float32Array(n*3),colors=new Float32Array(n*3),uv=new Float32Array(n*2),ind=new (n>=65535?Uint32Array:Uint16Array)(ni)
  let offset=0,j=0
  for(const m of set.list){
   const geo=m.geometry,attr=geo.attributes,pts=attr.position
   mx.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mx)
   for(let i=0;i<pts.count;i++){
    const k=offset+i
    v.fromBufferAttribute(pts,i).applyMatrix4(mx).toArray(positions,k*3)
    v.fromBufferAttribute(attr.normal,i).applyMatrix3(nm).normalize().toArray(normals,k*3)
    c.copy(m.material.color)
    if(attr.color)c.multiply(tint.fromBufferAttribute(attr.color,i))
    c.toArray(colors,k*3)
    if(attr.uv){uv[2*k]=attr.uv.getX(i);uv[2*k+1]=attr.uv.getY(i)}
   }
   for(let i=0;i<(geo.index?.count||pts.count);i++)ind[j++]=offset+(geo.index?geo.index.getX(i):i)
   offset+=pts.count
  }
  const geo=new T.BufferGeometry()
  for(const [id,buf,sz] of [['position',positions,3],['color',colors,3],['normal',normals,3],['uv',uv,2]])geo.setAttribute(id,new T.BufferAttribute(buf,sz))
  geo.setIndex(new T.BufferAttribute(ind,1))
  const opts={vertexColors:true,side:T.DoubleSide}
  const mat=typeof key==='object'?key.clone():lit?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts)
  if(typeof key==='object'){mat.vertexColors=true;mat.color.set(0xffffff);mat.side=T.DoubleSide}
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=!lit;mesh.castShadow=!lit&&!mat.transparent
  root.add(mesh)
 }
 return root
}
function paintLand(){
 const cv=document.createElement('canvas');cv.width=cv.height=2048
 const g=cv.getContext('2d');g.scale(25.6,25.6);g.translate(40,40)
 g.fillStyle='#77a442';g.fillRect(-40,-40,80,80)
 function dot(x,z,r,col){g.fillStyle=col;g.beginPath();g.arc(x,z,r,0,tau);g.fill()}
 function ring(r,color,w){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
 for(let i=0;i<5300;i++)dot(rand()*80-40,rand()*80-40,.12+rand()*2.7,pick(['#b7ba4844','#467d463d','#ffe66824','#2b723c47']))
 ring(16,'#b2a56a',3.8);ring(16,'#dbbf84',3.55)
 for(const {x,z} of sites){
  g.strokeStyle='#c0ab68';g.lineWidth=4.65;g.beginPath();g.moveTo(0,0);g.lineTo(x,z);g.stroke()
  g.strokeStyle='#e6c589';g.lineWidth=4.25;g.stroke()
  for(let i=0;i<125;i++){
   const t=rand()*.89,l=2.2+rand()*.5,dir=rand()>.5?1:-1
   dot(t*x+z/26*l*dir,t*z-x/26*l*dir,.025+rand()*.14,pick(['#a69851','#d3b974','#709337']))
  }
 }
 // Weathered stone plaza with a brass inlay and six compass points.
 dot(0,0,8.4,'#98845b')
 for(let i=0;i<12;i++){
  const r=.68*i,blocks=6*(i+1)
  for(let h=0;h<blocks;h++){
   const a=tau*(h+i*.5)/blocks
   g.beginPath();g.arc(0,0,r+.34,a,a+tau/blocks-.005);g.strokeStyle=pick(['#dcc599','#e2d1ac','#eed8ab','#d3b997','#ecd0a4']);g.lineWidth=.66;g.stroke()
  }
 }
 for(let r of [1.85,2.04,5.7,6,7.65,8.15]){
  ring(r,'#855b3d',.125);ring(r+.025,'#f5cf77',.054)
 }
 for(let i=0;i<72;i++){
  g.rotate(tau/72);g.fillStyle='#996739';g.fillRect(-.025,-7.55,.05,i%3?.23:.48)
  if(i%6)continue
  for(const s of [1,-1]){
   g.beginPath();g.moveTo(0,-1.6);g.lineTo(s*.66,-2.16);g.lineTo(0,i%12?-4:-5.65);g.closePath()
   g.fillStyle=s===1?'#95633c':'#ffc449';g.fill()
   g.strokeStyle='#9c7346';g.lineWidth=.045;g.stroke()
  }
 }
 for(let i=0;i<56000;i++){
  g.fillStyle=pick(['#fff2ac50','#63472535','#24442926','#ffffcc42'])
  g.fillRect(rand()*80-40,rand()*80-40,.024+rand()*.12,.025+rand()*.08)
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function terrain(){
 const positions=[],uv=[],inds=[],count=192,rows=45
 for(let i=0;i<=count;i++){
  const a=tau*i/count,x=sin(a),z=cos(a)
  for(let k=0;k<=rows;k++){
   const rad=k<=31?k:31+(coast(x,z)-31)*(k-31)/14
   positions.push(x*rad,height(x*rad,z*rad),z*rad);uv.push(.5+x*rad/80,.5-z*rad/80)
   if(k<rows&&i<count){const j=i*(rows+1)+k;inds.push(j,j+1,j+rows+1,j+1,j+rows+2,j+rows+1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(inds);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:paintLand(),side:T.DoubleSide}));mesh.receiveShadow=true
 return mesh
}
function pathDist(x,z){
 let d=abs(hypot(x,z)-16)+.38
 for(const {s,c} of sites.slice(0,3))d=min(d,abs(x*c+z*s))
 return d
}
function addTree(g,x,z,h,blossom,trees){
 const tree=group();g.add(tree);tree.position.set(x,height(x,z)-.13,z);tree.scale.setScalar(h)
 const bark=0x654026
 if(blossom){
  beam(tree,bark,[0,0,0],[.14,2.7,0],.24)
  const hue=pick([[0xec6779,0xf491a6,0xffbbbf],[0x417a3b,0x73a039,0x9abb45],[0xba5226,0xf2802f,0xffca51]])
  for(let i=0;i<8;i++){
   const a=i*tau/7,r=i===7?0:rand()+.92,xx=r*cos(a),zz=r*sin(a),y=i===7?4.75:rand()*1.3+2.55
   beam(tree,bark,[0,1.1,0],[xx,y,zz],.105)
   for(let j=0;j<4;j++){
    const col=hue[j===0?0:rand()>.69?2:1]
    rock(tree,col,xx+rand()-.5,y+rand()-.32,zz+rand()-.5,.94,.64,.94).rotation.y=rand()*5
   }
  }
 }else{
  tube(tree,bark,0,2.1,0,.155,4.2,.155)
  for(let i=0;i<5;i++){
   const leaves=obj(tree,new T.ConeGeometry(1.42-i*.21,2.6-i*.18,9),[0x115544,0x235f44,0x21694c,0x367944,0x52933c][i],0,2.05+i*.87,0)
   leaves.rotation.y=rand()*2;leaves.rotation.x=rand()*.09
  }
 }
 trees.push(batch(tree))
}
function addLamp(g,x,z){
 const teal=0x215353,brass=0xc48339
 tube(g,teal,x,1.24,z,.079,2.45,.079)
 for(const [y,r,h] of [[.15,.24,.29],[.4,.15,.2],[2.34,.23,.14],[2.92,.32,.07]])tube(g,brass,x,y,z,r,h,r)
 obj(g,new T.CylinderGeometry(.24,.15,.5,6),lamp,x,2.64,z)
 obj(g,new T.ConeGeometry(.34,.31,6),teal,x,3.08,z)
 ball(g,brass,x,3.28,z,.075)
 for(let i=0;i<4;i++)beam(g,teal,[x+.17*sin(i*1.57),2.38,z+.17*cos(i*1.57)],[x+.24*sin(i*1.57),2.9,z+.24*cos(i*1.57)],.018)
}
function sailboat(){
 const g=group()
 const mahogany=0x733524,gold=0xf7a849
 for(let i=0;i<5;i++)tube(g,i===3?gold:mahogany,0,i*.42,0,5+i*.39,.43,1.68+i*.22)
 for(let x of [-2.8,1.6]){
  tube(g,mahogany,x,6.8,0,.14,x<0?12:15,.14)
  for(let y of [5.8,9.1,12.1]){
   if(y>10&&x<0)continue
   cube(g,mahogany,x,y,0,4.7,.11,.11)
   const geo=new T.PlaneGeometry(4,2.8,6,8),pos=geo.attributes.position
   for(let j=0;j<pos.count;j++)pos.setZ(j,.8*cos(pos.getY(j)*PI/2.8)+.09*cos(5*pos.getX(j)))
   geo.computeVertexNormals()
   obj(g,geo,0xc42d31,x,y-1.45,0)
   beam(g,0xffcc83,[x-1.9,y,.1],[x+1.85,y,.1],.05)
  }
  beam(g,mahogany,[x,11,0],[x<0?-5.5:5.5,2,0],.035)
 }
 cube(g,0xfea648,2.9,13.8,0,2.6,.85,.06)
 return batch(g)
}
function dial(g){
 for(const [h,r,col] of [[.045,1.65,0x735439],[.13,1.55,0xd8ae76],[.21,1.34,0xf5d396],[.32,.97,0x9e6839],[.49,.81,0x275864],[.7,.89,0xefae46],[.79,.75,0x1c4d5b]]){
  obj(g,new T.CylinderGeometry(r,r,.16,36),col,0,h,0)
 }
 for(let i=0;i<6;i++)rock(g,0xe19a42,1.2*sin(i*tau/6),.4,1.2*cos(i*tau/6),.155)
 for(let i=0;i<3;i++)obj(g,new T.TorusGeometry(.72,.038,6,36),0xe19c3c,0,1.54,0).rotation.set(.4+i*.85,i*1.1,0)
 rock(g,lamp,0,1.54,0,.345)
}
export function island(lite){
 seed=129
 const root=group(),props=group(),garden=group(),obstacles=[],houses=[],floorMesh=terrain()
 root.add(floorMesh)
 dial(props)
 const stop=(x,z,r)=>obstacles.push({x,z,r})
 stop(0,0,1.67)
 const doorways=[],trees=[]
 for(const info of sites){
  const {s,c,key,x,z}=info
  const house=batch(building(T,key))
  house.rotation.y=-atan2(s,c);house.position.set(x,0,z)
  houses.push(house);root.add(house)
  for(const dx of [-1,1]){
   const X=s*10+c*dx*2.94,Z=-c*10+s*dx*2.94
   addLamp(props,X,Z);stop(X,Z,.32)
   const Lx=s*19.5+c*dx*2.95,Lz=-c*19.5+s*dx*2.95
   if(key!=='harbor'){addLamp(props,Lx,Lz);stop(Lx,Lz,.32)}
   for(let t=0;t<6;t++){
    const fx=s*(10+t*.8)+c*dx*3.1,fz=-c*(10+t*.8)+s*dx*3.1
    rock(garden,0x588539,fx,.18,fz,.6,.47,.6)
    for(let j=0;j<5;j++)rock(garden,pick([0xff805a,0xffb955,0xfdf2c4,0xf05877]),fx+rand()-.5,.49+rand()*.15,fz+rand()-.5,.13)
   }
  }
  doorways.push({...info})
 }
 for(let k=0;k<6;k++){
  const a=(k+.5)*PI/3
  for(let r of [12.4,20.7,25,29,32,34]){
   const b=a+(rand()-.5)*(r<21?.1:.23),x=r*sin(b),z=-r*cos(b)
   addTree(root,x,z,.74+rand()*.46,r===12.4||r===25||rand()<.2,trees);stop(x,z,.36)
  }
 }
 for(let j=0;j<70;j++){
  const a=rand()*tau,r=30+rand()*5,x=sin(a)*r,z=cos(a)*r
  if(pathDist(x,z)<6.4||r>coast(x,z)-1.1||obstacles.some(b=>hypot(b.x-x,b.z-z)<1.85))continue
  addTree(root,x,z,.7+rand()*.67,rand()<.29,trees);stop(x,z,.41)
 }
 for(let i=0;i<175;i++){
  const a=tau*i/175,s=sin(a),c=cos(a),r=coast(s,c)+.42
  rock(props,pick([0x7c7567,0x5d665e,0x776d63,0x877b6f,0x9e9585]),s*r,-3.8,c*r,1.8+rand(),max(1.2,height(r*s,r*c)+4.18+rand()*.47),2.25).rotation.y=a
 }
 const grass=new T.ConeGeometry(.043,.39,3)
 for(let i=0;i<(lite?820:2800);i++){
  const a=rand()*tau,r=8.7+rand()*25,x=r*sin(a),z=r*cos(a)
  if(pathDist(x,z)<2.35||r>coast(x,z)-1.4)continue
  const y=height(x,z)
  if(i%9===0){
   rock(garden,pick([0x456e31,0x2b6745,0x819d30]),x,y+.16,z,.39+rand()*.34,.46,.49)
   for(let k=0;k<4;k++)rock(garden,pick([0xffb148,0xffbfda,0xfffaf1,0xe65738]),x+rand()*.73-.34,y+.48+rand()*.13,z+rand()*.5-.28,.14,.14,.12)
  }else if(i%5===0)rock(garden,pick([0x958772,0xa29278,0x696d61]),x,y,z,rand()*.35+.16,.32,.45)
  else for(let n=0;n<3;n++)obj(garden,grass,pick([0x65912e,0x4e8d34,0xb2bf4d]),x+.12*n,y+.13,z).rotation.z=n*.36-.4
 }
 const ship=sailboat();ship.position.set(-36,-3,20);ship.rotation.y=-.38
 root.add(ship)
 root.add(batch(props),batch(garden))
 return {root,obstacles,trees,houses,doorways,floorMesh,ship}
}
export function room(key){
 const root=interior(T,key)
 root.children.forEach(child=>batch(child))
 return {root,stations:root.children.filter(c=>c.userData.station),obstacles:[{x:-6,z:-3.5,r:1.8},{x:0,z:-5,r:1.84},{x:6,z:-3.5,r:1.86}],walls:root.children.filter(c=>c.userData.wall)}
}
export function keeper(id){
 const g=group(),body=group(),mask=group(),parts=[]
 const [coat,hue]=[[0x359c9e,0x9cfff4],[0xb13c45,0xffc19d],[0x238858,0xcfff91],[0x4774a3,0x97f1ff],[0xdb702b,0xffdf99],[0x764788,0xffaaff],[0x8a4749,0xffd47b]][id]
 const gold=0xdb9340,metal=0x253039,light=0xffefc1,glow=new T.MeshBasicMaterial({color:hue})
 tube(body,gold,0,-.49,0,.15,.14,.15);tube(body,glow,0,-.58,0,.1,.04,.1)
 ball(body,coat,0,-.24,0,.35,.35,.32)
 ball(body,light,0,-.23,.14,.285,.26,.22)
 ball(body,gold,0,-.175,.35,.12,.12,.04)
 ball(body,glow,0,-.175,.382,.07,.07,.03)
 tube(body,gold,0,0,0,.39,.12,.39)
 ball(mask,light,0,.48,0,.56,.51,.51)
 ball(mask,gold,0,.475,.21,.549,.436,.41)
 ball(mask,metal,0,.475,.248,.534,.415,.406)
 const eyes=[]
 for(const d of [-1,1]){
  const e=ball(mask,glow,d*.195,.485,.619,.053,.095,.035);eyes.push(e)
  ball(mask,coat,d*.55,.45,-.015,.14,.226,.213)
  ball(mask,gold,d*.642,.45,-.015,.085,.152,.139)
  const a=group();a.position.set(d*.38,-.07,0)
  beam(a,gold,[0,0,0],[d*.16,-.28,0],.067)
  ball(a,light,d*.17,-.28,.02,.14,.201,.15)
  tube(a,coat,d*.17,-.38,.02,.137,.08,.137)
  body.add(a);parts.push(a)
 }
 for(let i=-4;i<=4;i++)ball(mask,glow,i*.021,.365+.0019*i*i,.636,.016)
 if(id%3===1){
  tube(mask,coat,0,.904,0,.59,.066,.59);tube(mask,coat,0,1.031,0,.38,.24,.38)
  tube(mask,gold,0,.994,0,.39,.07,.39)
 }else if(id%3===2){
  for(let i of [-1,1])obj(mask,new T.ConeGeometry(.19,.38,8),coat,i*.35,.966,-.02).rotation.z=-i*.39
 }else{
  beam(mask,gold,[0,.89,0],[0,1.16,0],.031)
  ball(mask,glow,0,1.2,0,.104)
  for(let d of [-1,1])rock(mask,gold,d*.53,.75,-.04,.12,.37,.1).rotation.z=-d*1.1
 }
 g.add(body,mask)
 g.traverse(o=>{if(o.isMesh)o.castShadow=false})
 return {root:g,update(t,talking,look){
  const y=.096*sin(2.09*t)
  body.position.y=y;mask.position.y=y+.014*sin(9*t)*talking;mask.rotation.z=.072*sin(t*1.27)+talking*.08
  mask.rotation.x=look?.22:.02
  parts.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.34+.27*sin(t*2.42)+(talking&&i?.94+.58*sin(7*t):0)))
  for(const e of eyes)e.scale.y=.095*(1-.94*max(0,cos(t*1.7))**90)
 }}
}
export function horizon(root,lite){
 const img=new T.TextureLoader().load('assets/fjord.webp')
 img.colorSpace=T.SRGBColorSpace;img.wrapS=T.MirroredRepeatWrapping;img.repeat.x=3
 const wall=obj(root,new T.CylinderGeometry(134,134,116,128,1,true),new T.MeshBasicMaterial({map:img,side:T.BackSide,fog:false}),0,32,0)
 const ocean=new T.PlaneGeometry(294,294,lite?30:110,lite?30:110);ocean.rotateX(-PI/2)
 const mat=new T.ShaderMaterial({uniforms:{time:{value:0},dark:{value:0}},vertexShader:`
   varying vec3 where;uniform float time;void main(){
    vec3 p=position; p.y+=.12*sin(p.x*1.4+time)+.15*cos(p.z*1.8+time*.97);
    where=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,fragmentShader:`
   uniform float dark,time;varying vec3 where;
   void main(){
    float d=length(where.xz);float shine=sin(where.z*4.5+sin(.67*where.x+time)*3.+time)*cos(where.x*3.2+sin(where.z*2.5-time));
    vec3 col=mix(vec3(.08,.67,.68),vec3(.06,.36,.56),smoothstep(34.,70.,d));
    col=mix(col,vec3(.67,.83,.89),smoothstep(58.,134.,d));
    col+=vec3(.68,.6,.53)*smoothstep(.87,.99,shine)*.86;
    gl_FragColor=vec4(col*mix(vec3(1.),vec3(.19,.31,.48),dark),1.);
   }`})
 obj(root,ocean,mat,0,-3.72,0)
 const veilGeom=new T.CylinderGeometry(126,126,53,138,26,true)
 const aurora=obj(root,veilGeom,new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:`
 varying vec2 v;void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
 varying vec2 v;uniform float t;void main(){
 float u=v.x*6.28318,h=.36+.15*sin(5.*u+t*.4)+.05*sin(17.*u-t*.36)+.02*cos(48.*u);
 float light=smoothstep(-.04,.015,v.y-h)*exp(-max(0.,v.y-h)*7.)*(.7+.28*sin(124.*u+t+v.y));
 gl_FragColor=vec4(mix(vec3(.22,.98,.75),vec3(.63,.35,.97),smoothstep(.01,.19,v.y-h)),.79*light);
 }`}),0,29,0)
 const pos=[]
 for(let n=0;n<840;n++){const a=rand()*tau;pos.push(111*cos(a),8+rand()*76,111*sin(a))}
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)),new T.PointsMaterial({size:.28,color:0xfcffff,fog:false}));root.add(stars)
 const pollen=[]
 for(let i=0;i<255;i++)pollen.push(rand()*54-27,.25+rand()*6,rand()*54-27)
 const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pollen,3)),new T.PointsMaterial({size:.047,opacity:.76,color:0xffdf8c,transparent:true,depthWrite:false}))
 root.add(sparks)
 return function(t,night,player){
   wall.position.x=player.x*.78;wall.position.z=player.z*.78
   aurora.position.x=stars.position.x=wall.position.x;aurora.position.z=stars.position.z=wall.position.z
   wall.material.color.setHex(night?0x425883:0xffffff)
   mat.uniforms.time.value=t;mat.uniforms.dark.value=+night;aurora.visible=stars.visible=night;aurora.material.uniforms.t.value=t
   sparks.rotation.y=t*.041;sparks.position.y=.57*sin(.96*t)
 }
}
