/* Original trail sprites. Coordinates are in the game's integer pixel grid. */
const {drawLeafPile,drawCactus,drawPinata,drawNessie}=(()=>{
 const ink='#38203f',cream='#fff7cb'
 const autumn={k:ink,r:'#f8442b',o:'#ff8725',g:'#ffc42f',w:'#fff88e',b:'#a92b30',d:'#6a243c'}
 const pile=[
  '.................kk...kk..............',
  '..........kk....kgok.krok.............',
  '.......kkkook..kgwggkrookk..kk........',
  '.......kwggookkggggokorrorkkook.......',
  '....kkk.kggrrokggoodbborbdkgwwkkk.....',
  '....kwgkkogrrboboodbogggokgggogok.....',
  '..k.kgggrkoroobkkbkgwwwgkgoookok.kk...',
  '.kgkkogrrbboookwokwwgggobobbkgookrok..',
  '.kggordokkdogkgookggggoobkkgrorobrok..',
  'kogrbdkgwggogkkrokogobdkggokrrbbdokkk.',
  'krrbkroggggobbrrbookbdkggoobdbrkggorok',
  '.kkddbbroobddkkbdbdddbrobbddbbdobrrbk.',
  '...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...'
 ]
 const chevron=['...kkk...','..kwwwk..','.kwgggwk.','kwggkggwk','kgkk.kkgk','.k.....k.']
 function drawLeafPile(x,y){
  x=Math.round(x);y=Math.round(y)
  dotpic(x-19,y-13,pile,autumn)
  const rise=reduce?0:Math.round(1.5*Math.sin(4.4*now))
  dotpic(x-4,y-20+rise,chevron,autumn)
  dotpic(x-4,y-25+rise,chevron,autumn)
 }

 const desert={k:ink,m:'#0d675b',d:'#204452',g:'#269763',l:'#87d747',y:'#dcf561',w:cream,r:'#d22155',p:'#ff4982',a:'#ffa3a4'}
 const pear=[
  '.........k.k..........',
  '........kpkpk.........',
  '.......kpaypak........',
  '.......krppprk........',
  '........krrrk..k.k....',
  '.......kwyllgkkpkpk...',
  '......kylglggkparpak..',
  '......klggwgmkkrrrk...',
  '.....kwgwgggmkkyllgk..',
  '......klggggmklgwggmk.',
  '..kkkkkggwgmkkgggggwk.',
  '.kylggkkggmmkglgggmk..',
  'klwgggmkdmmkglgwgmmk..',
  'klggwgmkklggkkgmmdk...',
  'kwlgggmkylgggkkddk....',
  '.klggmklggwggmkk......',
  '.kkwggklgwgggmmk......',
  '..kgmmkwggggwgmk......',
  '...kkdklggwgggmk......',
  '....kkklgggggmmk......',
  '......kwgwggwmmk......',
  '.......kggggmmk.......',
  '.......kmmmmmdk.......',
  '.......kkkkkkkk.......'
 ]
 function drawCactus(x,y){
  dotpic(Math.round(x)-11,Math.round(y)-24,pear,desert)
 }
 const fiesta={k:ink,a:'#fff48f',y:'#ffce29',o:'#ff792a',r:'#ff346b',p:'#ff80bd',m:'#ab2264',b:'#5f2fb2',v:'#a155ff',c:'#2de9d5',t:'#0097ae',w:'#ffffed'}
 const cones=[
  '..............kkk..............',
  '..............kyk..............',
  '.............kayak............',
  '.............kyyok.............',
  '.............krrmk.............',
  '..kk........kppprmk........kk..',
  '..kckkk.....krrrmmk.....kkkpk..',
  '...kcctkk..kccaacttk..kkrrrrk..',
  '...kwccctkkktccctttkkkrrrppk...',
  '....kctvaaktkktttkktyyorrrk....',
  '.....ktvvyooyyyyyyoooyormk.....',
  '......kbbooorrrrroooobbmk......',
  '.......kkkrrrrrrrrrrkkk........',
  '......kkkkrrrrrrrrrrkkkk.......',
  '...kkkpppprrrrrrrrrroooykkk....',
  '.kkppprrmrrrrrrrrrrrroyyaaykk..',
  'krrrmmcbrrrrrrrrrrrrrrctoyyyyk.',
  'kmmrttcbbrrrrrrrrrrrbvtccoooyyk',
  '.kkkkktbbrrrrrrrrrrrbvtttkkkkk.',
  '......kkkrrrrrrrrrrrkkk........',
  '........kvooorrrroootck........',
  '........kvvbayyyocccctk........',
  '.......kaayvbkkkcttyyaak.......',
  '.......kyyoobk.kkcoooyyk.......',
  '.......koocck...kcppprk.......',
  '......kwccctk.....krrrppk......',
  '......kccttk.......kmrrrk......',
  '......kctkk.........kkrrk......',
  '.....kctk.............krmk.....',
  '.....ktk...............kmk.....',
  '......k.................k......'
 ]
 const fringe=[
  '.....kkkkk.....',
  '...kkwayyykk...',
  '..kwaayyyyook..',
  '.kawwyyoyyoook.',
  '.kppopppopprrk.',
  'kprrpprrrprrrmk',
  'krrmmrrmrrmrrmk',
  'kwacwccawcwcctk',
  'kccctcccctccttk',
  'kctttctttctttbk',
  '.kppvpvpvppvbk.',
  '.kvvvvbvvvbbbk.',
  '..kbyayayyobk..',
  '...kkoyookk....',
  '.....kkkkk.....'
 ]
 const tails=[[-12,-8,'o'],[12,-8,'c'],[-14,3,'c'],[14,3,'r'],[-9,15,'r'],[9,15,'y']]
 function drawPinata(x,y){
  x=Math.round(x);y=Math.round(y)
  const clock=reduce?0:now
  for(const [dx,dy,key] of tails){
   const px=x+dx,py=y+dy-1
   for(let i=0;i<4;i++){
    const sway=Math.round((i*.55)*Math.sin(clock*5+dx+i*.55))
    rect(px+sway-1,py+i*2,3,3,ink)
    rect(px+sway,py+i*2,1,2,fiesta[key])
   }
  }
  dotpic(x-15,y-14,cones,fiesta)
  dotpic(x-7,y-7,fringe,fiesta)
  for(const n of [-1,1]){
   const radius=reduce?1:Math.round(2*Math.sin(clock*5+n*1.5))
   if(radius<1)continue
   const px=x+n*10,py=y-13
   rect(px-radius,py,radius*2+1,1,'#fff8b3')
   rect(px,py-radius,1,radius*2+1,'#fff8b3')
   rect(px,py,1,1,'#ffffff')
  }
 }
 const kelp={k:ink,d:'#243755',s:'#166071',t:'#008c91',g:'#17c0ae',l:'#68e8c0',w:'#d6ffdb',c:cream,y:'#ffc463',o:'#ea8661',p:'#ff858d',r:'#dd4e72'}
 const head=[
  '......kk...kk.............',
  '......kck.kck.............',
  '......kykkkyk.............',
  '..kk..kgllggkkk...........',
  '..klkkgwllgggggkk.........',
  '...klgllgggggggggk........',
  '...kkgtgggggggggggkkk.....',
  '..kyktgggggggggggggggkk...',
  '...kktgggggggggggggkgglk..',
  '...ktggggggggggggggggggk..',
  '..kktgggpppggggggggggggk..',
  '..kyktgggpgggggkggggggk...',
  '...kktggggggggggkkkkkk....',
  '...ktgggggggcccccccck.....',
  '..kktggggggcyyyyyykk......',
  '..kyktggggcykkkkkk........'
 ]
 const tail=[
  'kk..........kk........',
  'klkk.......klk........',
  '.kglkk...kkggk........',
  '.ktgggkkkgggtk........',
  '..ktggggggttk.........',
  '...kstggggtk..........',
  '....kstgggtk..........',
  '.....kstgggk..kk..kk..',
  '......kstgggkkylkkykkk',
  '.......kstgggggggggggg',
  '........kssttttttttttt',
  '.........kksssssssssss',
  '...........kkkkkkkkkkk'
 ]
 function drawNessie(x,y,w){
  x=Math.round(x);y=Math.round(y);w=Math.round(w)
  const clock=reduce?0:now
  const headX=x+w-14, headY=y-33+Math.round(Math.sin(clock*3.5))
  const beat=Math.round(1.3*Math.sin(clock*4))
  dotpic(x-15,y-5+beat,tail,kelp)
  // A long, flat turquoise back with glints along the safe edge.
  rect(x,y,w,12,ink);rect(x+5,y+12,w-9,3,ink);rect(x+12,y+15,w-24,2,ink)
  rect(x+1,y+1,w-2,9,kelp.g);rect(x+1,y+1,w-2,2,kelp.l)
  rect(x+1,y+9,w-2,2,kelp.s);rect(x+5,y+11,w-9,2,kelp.t)
  rect(x+8,y+12,w-15,2,kelp.y);rect(x+12,y+14,w-24,2,kelp.o)
  for(let i=0;i<w-12;i+=9){
   const dx=x+i+2
   rect(dx,y+1,5,1,kelp.w)
   rect(dx,y+4,5,1,kelp.l);rect(dx+1,y+5,3,1,kelp.l)
   rect(dx+4,y+7,4,2,kelp.t);rect(dx+5,y+9,2,1,kelp.t)
  }
  // Neck, cream belly bands and little golden spines.
  for(let j=0;j<4;j++){
   const px=headX+3-j,py=headY+15+j*5
   rect(px-2,py+1,5,4,ink);rect(px-1,py+2,3,2,kelp.y)
   rect(px,py,10+j,6,ink)
   rect(px+1,py,8+j,6,kelp.t);rect(px+3,py,4+j,6,kelp.g)
   rect(px+7+j,py,2,6,kelp.c);rect(px+7+j,py+4,2,1,kelp.y)
  }
  dotpic(headX,headY,head,kelp)
  const ex=headX+11,ey=headY+7
  if(!reduce&&(clock+1)%3.6<.18)rect(ex,ey+2,3,1,ink)
  else{rect(ex,ey,3,4,ink);rect(ex+1,ey,1,1,'#ffffff')}
  // Two flippers paddle with the small vertical movement of the tail.
  for(const off of [10,w-30]){
   const fx=x+off
   rect(fx,y+8,10,3,ink)
   for(let i=0;i<4;i++){
    const dx=fx-i+Math.round(beat*i*.5)
    rect(dx,y+10+i*2,10-i,3,ink)
    rect(dx+1,y+9+i*2,8-i,3,i<2?kelp.t:kelp.s)
    rect(dx+1,y+9+i*2,1,2,kelp.l)
   }
  }
  for(let j=0;j<5;j++){
   const a=(clock*.52+j*.37)%1
   const bx=(j%2?x+w+4:x-8)+Math.round(Math.sin(a*6+j)*2),by=y+21-Math.round(a*23)
   if(a<.12||a>.9){rect(bx,by,1,1,kelp.w);continue}
   rect(bx-1,by,3,1,kelp.w);rect(bx-2,by+1,1,2,kelp.w)
   rect(bx+2,by+1,1,2,kelp.l);rect(bx-1,by+3,3,1,kelp.l)
  }
 }
 return {drawLeafPile,drawCactus,drawPinata,drawNessie}
})()

/* Each sky has a different wind. World-space distances keep the distant
   silhouettes nearly still while nearby petals and leaves slide past. */
const trailSky=(()=>{
 const {sin,cos,PI,round}=Math
 const mod=(n,d)=>(n%d+d)%d
 const air=['#ff8438','#c736ba','#5171db','#02bce6','#5347ce']
 const light=['#ffd252','#ffd2ef','#ffaf77','#ffd469','#91edf3']
 const leaf=['#ef592d','#ff9420','#f3b130','#cb2650']
 const hotAir=[
  '...kkkkkk...','..kyyoorrk..','.kyywrorrbk.','kyywrrorrbbk',
  'kyyyrrorrbbk','kyyyrrorrbbk','kyyorrorrbbk','.kyorrorrbk.',
  '.kyoorrorbk.','..koorrbbk..','...korrbk...','....kkkk....',
  '....k..k....','....yyyy....','....kkkk....'
 ]
 const balloons=[
  {k:'#502352',y:'#ffee64',o:'#ff9b32',r:'#ff4956',b:'#b52879',w:'#ffffd9'},
  {k:'#4d285e',y:'#94ffd6',o:'#18e2c9',r:'#159ac3',b:'#9552bf',w:'#fdffdf'}
 ]
 function balloon(x,y,i){
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(i?1:1.5,i?1:1.5)
  dotpic(0,0,hotAir,balloons[i]);ctx.restore()
 }
 function wings(x,y,a,wide,gull){
  const shade=gull?'#fffbe3':'#3d2559'
  const edge=gull?'#5c6394':'#291d46'
  const mid=round(1.5*sin(a)),span=wide?5:3
  rect(x-2,y,5,2,shade);rect(x+2,y-1,2,1,edge)
  for(let n=1;n<=span;n++){
   const dy=round(n/span*(mid-2)+(n/span)**3*2)
   const color=n===span?edge:shade
   rect(x+n*2,y+dy,3,2,color);rect(x-n*2-2,y+dy,3,2,color)
  }
 }
 function aurora(time,frost,h){
  ctx.save()
  ctx.globalAlpha=frost
  rect(0,0,W,h,'#31399638')
  for(let n=0;n<2;n++){
   const aura=ctx.createLinearGradient(0,0,0,h*.48)
   aura.addColorStop(0,'#72faff00');aura.addColorStop(.65,n?'#84ffc845':'#ff95ea49')
   aura.addColorStop(1,'#7bffff00')
   for(let x=0;x<W;x+=3){
    const y=h*(.17+.076*n+.06*sin(x*.022+time*.5)+.035*cos(x*.061-time*.72+n))
    rect(x,0,3,round(y),aura)
    rect(x,y,3,2,n?'#d1ffd846':'#fee6ff42')
   }
  }
  ctx.restore()
 }
 function leaves(time,h){
  for(let i=0;i<17;i++){
   const phase=i+time*(1.45+rand(i+11))
   const y=mod(rand(31+i)*h+time*(10+rand(i)*9),h)
   const x=mod(rand(i+24)*W-camera*.29-time*9+sin(phase)*10,W+14)-7
   const side=sin(phase)>0?1:-1
   const tone=leaf[i%4]
   rect(x,y,2,2,tone)
   if(Math.abs(cos(phase))>.35){
    rect(x-1,y+side,4,1,tone);rect(x+2,y+side*2,1,1,'#ffdc7c')
   }
  }
 }
 function blossoms(time,h){
  for(let i=0;i<15;i++){
   const phase=time*2+i
   const x=mod(rand(i+20)*W-time*12-camera*.21+sin(phase)*6,W+10)-5
   const y=mod(rand(31+i)*h+time*(16+rand(i)*16),h)
   rect(x,y,Math.abs(sin(phase))>.45?3:1,2,i%2?'#ff82c9':'#df76ef')
   rect(x+1,y-1,1,1,'#fff0de')
  }
  for(let i=0;i<49;i++){
   const x=mod(rand(8+i)*W-camera*.07-time*49,W)
   const y=mod(rand(i)*h+time*(139+rand(i)*117),h)
   rect(x,y,1,3,'#faffff9e');rect(x-1,y+3,1,3,'#ddedff83')
  }
 }
 function haze(time,h){
  // Narrow banks of mist bend around the hills.
  for(let n=0;n<3;n++){
   const dx=mod(time*(7+n*2)+n*W*.46-camera*.14,W+125)-95
   const altitude=h*(.52+n*.1)
   for(let j=0;j<20;j++){
    const rise=round(sin(j*PI/20)*(5+sin(j*.8+time*1.1)*2))
    rect(dx+j*5,altitude-rise,5,rise+1,'#e4f9ff38')
   }
  }
 }
 return function(course,menu){
  if(mode==='ridge')return
  const h=menu?H*.8:ground
  const time=reduce?0:now, frost=menu?0:trip.frost
  const tint=ctx.createLinearGradient(0,0,0,h)
  tint.addColorStop(0,air[course]+'30');tint.addColorStop(.46,air[course]+'00')
  tint.addColorStop(1,light[course]+'25')
  rect(0,0,W,h,tint)
  const sunX=W*(.73+.022*cos(time*.19)),sunY=h*(.35+.02*sin(time*.33))
  const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,W*.37)
  glow.addColorStop(0,light[course]+'5c');glow.addColorStop(1,light[course]+'00')
  ctx.save();ctx.globalCompositeOperation='screen';rect(0,0,W,H,glow);ctx.restore()
  if(frost>0)aurora(time,frost,h)
  if(reduce)return
  if(course===0&&frost<1){
   ctx.save();ctx.globalAlpha=1-frost;leaves(time,h);ctx.restore()
  }
  if(course===1)blossoms(time,h)
  if(course===2||course===4){
   const gull=course===4
   if(gull)haze(time,h)
   const x=mod(.27*W+time*(gull?18:13)-camera*.044,W+117)-34
   for(let i=0;i<3;i++){
    const phase=time*.89+i*.83
    const y=h*(.29+.039*i+.044*sin(phase))+.02*h*sin(x*.014)
    const beat=gull?time*5+i:phase+.45*sin(phase*3)
    wings(x-i*25,y,beat,!gull&&i===0,gull)
   }
  }
  if(course===3){
   for(let i=0;i<2;i++){
    const x=mod(W*(.79-i*.47)-camera*.058-time*(i?4:7),W+28)-22
    const y=h*(.18+.09*i)+6*sin(time*.68+i*3)+3*sin(time*.17)
    balloon(x,y,i)
   }
  }
 }
})()

// The river and its highlights move at different speeds as the camera pans.
function trailWater(course){
 const loch=course===4
 const colors=[
  ['#f99356','#984c88','#ffd585'],['#c683df','#475b9e','#ffe4e2'],
  ['#5ad4f7','#4650ae','#dffeff'],['#fd9881','#a13b88','#ffe5a4'],
  ['#56e0d8','#3356a5','#caffef']
 ][course]
 const top=ground+(loch?6:18),depth=H-top,time=reduce?0:now
 const grad=ctx.createLinearGradient(0,top,0,H)
 grad.addColorStop(0,colors[0]);grad.addColorStop(.75,colors[1])
 rect(0,top,W,depth,grad)
 for(let x=0;x<W;x+=4){
  const y=top+Math.sin((x+camera*.15)*.12+time*2.4)
  rect(x,y,4,2,colors[2])
 }
 const beam=W*(.73+.022*Math.cos(time*.19))
 for(let i=0;i<W*.24;i++){
  const d=rand(i+142),y=top+2+Math.round(d*depth)
  const x=((rand(i+51)*W+time*(4+d*12)-camera*(.12+d*.3))%W+W)%W
  const lit=Math.abs(x-beam)<8+43*d
  const length=2+Math.round((1+Math.sin(time*2.8+i))*4+d*6)
  rect(x,y,length,1,lit?colors[2]:i%2?colors[1]+'99':colors[2]+'8c')
 }
}
