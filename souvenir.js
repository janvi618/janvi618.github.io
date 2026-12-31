/* A collectible from this visit. Everything on the card comes from local choices. */
window.Souvenir=(()=>{
 'use strict'
 const ink='#2b1a3c',ivory='#fff9ea',honey='#ffcc63'
 const roles=[
   ['builder','#d75f37','#ffcf62','#ffd992'],
   ['trail','#187863','#6bf5c2','#97e2c5'],
   ['skeptic','#6954b1','#dba7ff','#dcbeff'],
   ['collector','#c63565','#fbbbd5','#f5c3e0'],
   ['teammate','#b93345','#ffb88f','#ffb698'],
   ['experimenter','#177994','#6df4ff','#9fe3f0'],
   ['guest','#725594','#fdcc73','#ebc7f3']
 ]
 const sceneDefaults={
   world:['Sky Islands','world'],village:['Janavi’s village','harbor'],aurora:['Northern lights','starlit'],'mexico-city':['Mexico City','mexico-city'],patagonia:['Patagonia','pat'],
   scotland:['Scotland','scotland'],minneapolis:['Minneapolis','minneapolis'],bengaluru:['Bengaluru','bengaluru']
 }
 const renders=new WeakMap()
 const shots=new Map()
 async function photo(place){
   const source=(place!=='world'&&document.getElementById(place)?.querySelector('img')?.src) || 'assets/'+sceneDefaults[place][1]+'.webp'
   if(!shots.has(source)){
     const pic=new Image()
     pic.src=source
     shots.set(source,pic.decode().then(()=>pic).catch(error=>{shots.delete(source);throw error}))
   }
   return shots.get(source)
 }
 function box(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function star(ctx,x,y,size,color){
   box(ctx,color,x-size/2,y-size*3,size,size*7)
   box(ctx,color,x-size*2.5,y-size/2,size*5,size)
   box(ctx,color,x-size*1.5,y-size*1.5,size*3,size*3)
 }
 function sprite(ctx,x,y,grid,palette){
   for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
     const color=palette[grid[j][i]]
     if(color)box(ctx,color,x+i,y+j,1,1)
   }
 }
 // A pocket-sized visitor robot. Its tag, accessories and expression record a role.
 function traveler(ctx,[role,cloth,lens]){
   const palette={k:ink,w:'#fffce4',b:'#b99890',d:'#131328',g:'#abbae6',c:cloth,l:lens,y:honey,h:'#ff736c',a:'#58e8e1'}
   const draw=(x,y,grid)=>sprite(ctx,x,y,grid,palette)
   draw(0,3,[
    '...........kkk...........',
    '..........kyyyk..........',
    '...........kkk...........',
    '............k............',
    '........kkkkkkkkk........',
    '......kkwwwwwwwwwkk......',
    '.....kwwwwwwwwwwwwwk.....',
    '....kwwwwwwwwwwwwwwwk....',
    '....kwwwwkkkkkkkkkkwk....',
    '..kkbwwkkddddddddddkk....',
    '.kcckbwkddddddddddddk....',
    '.klckbwkddlldddddlldk....',
    '.klckbwkddlldddddlldk....',
    '.kcckbwkddlldddddlldk....',
    '..kkbbwkddddddddddddk....',
    '....kbbwkkddddddddkkyk...',
    '.....kbbbbkkkkkkkkbwk....',
    '......kkbbbbbbbbbkkk.....',
    '....kkcckkkkkkkkcck......',
    '...kllcckcccccccllk......',
    '...kckkkkllllllllkk......',
    '..kcck..kwwwwwwwkk.......',
    '.kcck.kkkwwwwwwwwkk......',
    '.kkk.kwwkwwwwyywwkwk.....',
    '.....kwbkwwwwyywwkbk.....',
    '.....kbbkbwwwwwwbkbk.....',
    '......kkkbbbbbbbbkk......',
    '........kkkkkkkkk........',
    '........kwk...kwk........',
    '.......kcck...kcck.......',
    '.......kkkk...kkkk.......'
   ])
   if(role==='builder')draw(2,4,['.......kkkkkk.......','.....kkcyyyyykk.....','...kkcyycyyyyyckk...','..kcyyyycyyyyyyyck..','..kcyyyycyyyyyyyck..','..kcyyyycyyyyyyyck..','.kkkkkkkkkkkkkkkkkk.','kcyyyyyyyyyyyyyyyyyk','.kkkkkkkkkkkkkkkkkk.'])
   if(role==='trail')draw(3,1,['.........kkk........','........klylk.......','......kkkkkkkk......','.....kcccccccck.....','....kcccccccccck....','...kcccccccccccck...','...kcccccccccccck...','..kkllllllllllllkk..','kkcccccccccccccccckk','kllllllllllllllllllk','.kkkkkkkkkkkkkkkkkk.'])
   if(role==='skeptic')draw(6,11,['..kkkkkk..kkkkkk.','.kaaaaakkkaaaaak.','kakkkkkaakaakkka.','kaadddladdadddla.','kaldldladdadldla.','.allddladdadldla.','..aaaaaddddaaaa..'])
   if(role==='collector')draw(8,22,['k.......k','kk.....kk','.kk...kk.','..kkkkk..','..kyyyk..','..kywyk..','..kyyyk..','...kkk...'])
   if(role==='teammate')draw(4,2,['.k.............k.','.kk...........kk.','.kwk.........kwk.','.khwk.......kwhk.','kwhhwkkkkkkkwhhwk','kwwwwwwwwwwwwwwwk'])
   if(role==='experimenter')draw(17,18,['.....aaaa...','......ak....','......ak....','....kkaakk..','.....kwwk...','.....kwwk...','....kwaawk..','...kaaaaaak.','..kaaawaawak','..kaaaaaaaak','...kkkkkkkk.'])
   if(role==='guest')star(ctx,25,8,1,honey)
 }
 function type(ctx,style,color,s,x,y,width,align='left'){
   ctx.font=style;ctx.fillStyle=color;ctx.textAlign=align
   ctx.fillText(s,x,y,width)
 }
 function wrap(ctx,text,width){
   const words=text.trim().split(/\s+/),out=[]
   let row=''
   for(const word of words){
     const added=row?row+' '+word:word
     if(row&&ctx.measureText(added).width>width){out.push(row);row=word}
     else row=added
   }
   if(row)out.push(row)
   return out
 }
 function medallion(ctx,x,y,scale,draw){
   ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
   const disk=(r,c)=>{
     ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()
   }
   disk(84,ivory);disk(78,ink);disk(73,ivory)
   draw(disk)
   ctx.restore()
 }
 function stamp(ctx,p){
   ctx.save()
   ctx.translate(727,764);ctx.rotate(.049);ctx.scale(.8,.8)
   box(ctx,'#5c1d320e',-104,-130,216,288)
   box(ctx,'#5c1d3211',-103,-134,213,285)
   box(ctx,ink,-104,-140,208,282)
   box(ctx,'#fffdf5',-101,-137,202,276)
   for(let i=-5;i<=5;i++){
     for(const y of [-140,142]){
       box(ctx,ivory,i*18-4,y-5,8,10)
       box(ctx,ink,i*18-4,y+(y<0?5:-6),8,1.5)
     }
   }
   const art=document.createElement('canvas')
   window.Studio.paint(art,p)
   ctx.drawImage(art,-90,-125,180,225)
   type(ctx,'bold 20px DM, sans-serif',ink,p.name,-1,126,180,'center')
   ctx.restore()
 }
 function compose(canvas,picture,state,title,place,lines){
   canvas.width=1800;canvas.height=2200
   const c=canvas.getContext('2d')
   c.scale(2,2)
   const role=title.startsWith('The AI ')?roles[2]:roles.find(([key])=>title.toLowerCase().includes(key))||roles[6]
   const [,dye,,tint]=role
   const landscape=sceneDefaults[place][0]
   const serif='Fraunces,Georgia,serif',sans='DM,Arial,sans-serif',mono='Mono,monospace'
   const label=(font,color,s,x,y,width,align='left')=>type(c,font,color,s,x,y,width,align)
   const rect=(color,x,y,w,h)=>box(c,color,x,y,w,h)
   // Alternating airmail marks around a warm paper stock.
   rect(ink,0,0,900,1100)
   rect(ivory,5,5,890,1090)
   for(let i=0;i<22;i++){
     const color=i%2?'#5473af':'#d8504d'
     for(let j=0;j<9;j++){
       if(i<18){
         rect(color,15+i*48+j,9+j,30,1)
         rect(color,15+i*48+j,1082+j,30,1)
       }
       rect(color,9+j,29+i*48+j,1,30)
       rect(color,882+j,29+i*48+j,1,30)
     }
   }
   rect(ink,32,32,836,459)
   const w=picture.naturalWidth,h=picture.naturalHeight,r=Math.max(830/w,453/h)
   c.save();c.beginPath();c.rect(35,35,830,453);c.clip()
   c.drawImage(picture,450-r*w/2,261.5-r*h/2,w*r,h*r)
   c.restore()
   // The town tag is legible over bright and dark skies.
   const face='bold 23px '+sans
   c.font=face
   const wide=Math.min(300,c.measureText(landscape).width+69)
   rect(ink,58,59,wide,48)
   rect(ivory,58,55,wide,48)
   star(c,81,79,4,dye)
   label(face,ink,landscape,102,87,wide-50)
   const count=n=>Array.isArray(n)?n.length:Math.max(0,Number(n)||0)
   const mark=(n,unit)=>count(n)+' '+unit+(count(n)===1?'':'s')
   const hasProduct=!!(state.product?.name&&window.Studio)
   const medal=(x,isPup)=>medallion(c,x,476,1,disk=>{
     disk(70,tint)
     star(c,isPup?-42:46,-28,3,ivory)
     star(c,isPup?24:-45,-40,2,ivory)
     if(isPup){
       c.save();c.translate(80,-66);c.scale(-3.7,3.7)
       pup(c,0)
       c.restore()
     }else{
       c.save();c.translate(-42,-61);c.scale(3.4,3.4)
       traveler(c,role);c.restore()
     }
   })
   medal(143,false);medal(757,true)
   label('24px '+mono,ink,'C U R I O S I T Y   R E P O R T',450,542,388,'center')
   label('italic 78px '+serif,ink,title,450,632,758,'center')
   rect(ink+'40',69,662,762,2)
   if(hasProduct){
     c.save();c.translate(4,29);stamp(c,state.product);c.restore()
   }
   let fontSize=30,rows
   const room=hasProduct?501:719
   do{
     c.font=fontSize+'px '+sans
     rows=lines.map(line=>wrap(c,line,room))
     if(rows.flat().length*fontSize*1.23+Math.max(rows.length-1,0)*13<224)break
     fontSize--
   }while(fontSize>19)
   const lineHeight=Math.min(fontSize*1.23,198/Math.max(1,rows.flat().length))
   const blockH=rows.flat().length*lineHeight+Math.max(rows.length-1,0)*13
   let baseline=791-blockH/2+fontSize*.94
   for(const words of rows){
     star(c,78,baseline-fontSize*.32,3.6,dye)
     for(const row of words){
       label(fontSize+'px '+sans,ink,row,104,baseline,room)
       baseline+=lineHeight
     }
     baseline+=13
   }
   if(!rows.length){
     label('italic 32px '+serif,ink,'Thanks for exploring with me.',73,803,room)
   }
   rect(ink+'40',69,925,762,2)
   const stats=[]
   for(const [value,unit] of [[state.seals,'seal'],[state.pages,'page'],[state.labs,'experiment'],[state.places,'place'],[state.museum,'object'],[state.trails,'trail'],[state.pins,'pin'],[state.pets,'pat']]){
     if(count(value))stats.push(mark(value,unit))
   }
   const footer=stats.length?stats.slice(0,4).join('  ·  '):'Greetings from '+landscape
   label('24px '+mono,ink,footer,450,972,746,'center')
   rect(ink,32,997,836,70)
   const signature='The curious world of Janavi'
   label('italic 35px '+serif,ivory,signature,450,1044,674,'center')
   star(c,84,1032,5,honey);star(c,816,1032,5,honey)
   return canvas
 }
 async function paint(canvas,state={},options={}){
   const run={}
   renders.set(canvas,run)
   const {title='The curious guest',lines=[]}=options
   const place=Object.hasOwn(sceneDefaults,options.place)?options.place:'world'
   const [picture]=await Promise.all([
     photo(place),
     document.fonts?Promise.allSettled(['italic 35px Fraunces','24px Mono','30px DM','700 23px DM'].map(f=>document.fonts.load(f))):null
   ])
   if(renders.get(canvas)!==run)return canvas
   return compose(canvas,picture,state,title,place,lines.filter(Boolean).slice(0,3))
 }
 return {paint}
})()
