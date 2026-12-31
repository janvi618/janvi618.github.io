/* A tiny, deterministic prototype studio. No visitor input leaves the browser. */
window.Studio=(()=>{
 'use strict'
 const menus=[
   ['When will people eat it?','On the go','Slow Sunday','School rush'],
   ['Pick a texture','Flakes','Clusters','Puffs'],
   ['Choose the flavor','Berry','Honey','Cocoa'],
   ['Give it a twist','Color shift','Two textures','No extras']
 ]
 const briefs=[
   'Make a one-handed breakfast that travels well and stays neat without milk.',
   'Give someone with a newspaper and a big bowl a reason to linger over breakfast.',
   'Get breakfast on the table fast and give a child a reason to ask for it again.'
 ]
 const states=[
   {body:'#ef4866', shade:'#af275e', shadow:'#702453', sky:'#f9b6be',light:'#ffd8b4', accent:'#ffd263', bowl:'#29788a',edge:'#74ebe1'},
   {body:'#ffad31', shade:'#dc5f29', shadow:'#8b352b', sky:'#a4e4d4',light:'#fef3bc', accent:'#ffe56d', bowl:'#39346c',edge:'#a6b5ff'},
   {body:'#4f4795', shade:'#383277', shadow:'#27204a', sky:'#e0b0f2',light:'#fce1c1', accent:'#ffbd6f', bowl:'#db4660',edge:'#ff9f8c'}
 ]
 const names=[['Berry','Honey','Cocoa'],['Skies','Comets','Clouds']]
 const defaultPicks=[1,2,0,0]
 function readChoices(data){
   return defaultPicks.map((d,i)=>[0,1,2].includes(data?.choices?.[i])?data.choices[i]:d)
 }
 function concept(choices,decision=''){
   const [o,t,f,x]=choices
   const [occasion,texture,flavor,twist]=menus.map((m,i)=>m[choices[i]+1])
   const name=names[0][f]+' '+names[1][t]
   const shopper=[
     x===0?[false,'I eat this dry on the bus. Why pay for a trick that only works in milk?']:
     t===0?[false,'I’ll spend my commute brushing flakes off my jacket.']:[true,'I can grab a handful and put the bag away before my stop.'],
     x===0?[true,'I’d wait to see the milk turn '+['pink','gold','chocolate brown'][f]+'.']:
     x===1?[true,'I like a second crunch hiding in the bowl.']:[false,'I already have a box like that. What would make me switch?'],
     x===0?[true,'My kid would pour the milk just to watch it change.']:
     x===1?[false,'We’ll be late if someone picks out all the crunchy pieces.']:[true,'A familiar flavor in a single bowl. That works on a school morning.']
   ][o]
   const bench=x===0?
     [false,['How fast does the berry coating dissolve? It has to tint the milk before the first bite.','Would the honey glaze release enough color before the cereal softens?','Can the cocoa disperse evenly before it settles at the bottom of the bowl?'][f]]:
     x===1?[false,'The two pieces may separate in transit. Will the first and last bowls have the same mix?']:
     o===0&&t===0?[false,'Thin flakes can fracture in a bag. We need to count the crumbs after a commute.']:
     o===1&&t===2?[false,'The airy centers may fill with milk before someone finishes reading.']:
     [true,'One shape and one coating give us a simple first trial. I’d compare the '+flavor.toLowerCase()+' sample with an uncoated batch.']
   const check=[
     [t!==0 && x!==0,x===0?'The milk effect can’t work dry. It misses a stated requirement.':t===0?'Thin pieces work against the one-handed brief.':'The format is easy to grip and the idea works without milk.'],
     [x!==2||t===1,x!==2?'The changing experience gives a reason to slow down.':t===1?'Dense clusters are a candidate for a longer breakfast.':'There’s no clear reason to linger in the description.'],
     [x!==2,x===2?'Quick to pour, but I can’t find a repeat hook in the description.':'One pour, with a distinctive detail a child could ask for again.']
   ][o]
   const test=[
     x===0?'Give commuters two dry samples with and without the special coating. Would they pay more for either?':'Send a portion on a bus ride. Count the crumbs left in the bag and ask how easy it was to eat.',
     x===0?'Time the color change and compare the first and last spoonful. Does the surprise last long enough?':'Serve two bowls ten minutes apart. Ask which one people would choose to finish and why.',
     x===1?'Watch a family serve two bowls. Does anyone spend time sorting the pieces?':'Offer the same breakfast again on Friday. Does anyone ask for it without a reminder?'
   ][o]
   return {name,brief:briefs[o],occasion,texture,flavor,twist,choices:[...choices],decision,test,
     reviews:[['Shopper',...shopper],['Food scientist',...bench],['AI brief check',...check]]}
 }
 const designs=[[1,2,0,0],[0,1,1,1],[2,0,2,2]].map(c=>concept(c))
 // A hand-lettered 5 × 7 alphabet for the name on each cereal carton.
 const alphabet={
   A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
   D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],
   I:[31,4,4,4,4,4,31],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
   M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
   R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
   U:[17,17,17,17,17,17,14],Y:[17,17,10,4,4,4,4]
 }
 function paint(canvas,product){
   const [o,t,f,x]=readChoices(product)
   const ctx=canvas.getContext('2d')
   if(!ctx)return
   canvas.width=800;canvas.height=1000
   ctx.scale(5,5)
   const {body,shade,shadow,sky,light,accent,bowl,edge}=states[f]
   const ink='#291836',ivory='#fff7dd',gold='#ffcf53'
   const box=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}
   function disk(c,a,b,r,h=r){
     for(let j=-h;j<=h;j++){
       const d=Math.round(r*Math.sqrt(1-(j/h)**2))
       box(c,a-d,b+j,d*2+1,1)
     }
   }
   function print(c,str,a,b,size,max,bold=false){
     ctx.fillStyle=c;ctx.font=(bold?'700 ':'')+size+'px '+(bold?'DM,Arial':'Mono,monospace')
     ctx.textAlign='center';ctx.fillText(str,a,b,max)
   }
   function sprite(a,b,rows,palette,zoom=1){
     rows.forEach((s,j)=>{for(let i=0;i<s.length;i++){
       if(palette[s[i]])box(palette[s[i]],a+i*zoom,b+j*zoom,zoom,zoom)
     }})
   }
   function glint(a,b,c=ivory){
     box(c,a,b-3,1,7);box(c,a-2,b,5,1);box(c,a-1,b-1,3,3)
   }
   function letters(str,base,sz,clr){
     const w=(str.length*6-1)*sz
     for(const [dx,dy,stroke,color] of [[1,2,1.7,shadow],[0,0,1.3,ink],[0,0,0,clr]]){
       Array.from(str.toUpperCase()).forEach((ch,i)=>{
         const cx=76-w/2+i*6*sz+dx
         const cy=base+Math.abs(i-(str.length-1)/2)*1.05+dy
         alphabet[ch].forEach((mask,j)=>{
           for(let k=0;k<5;k++)if(mask&(16>>k))box(color,cx+sz*k-stroke,cy+j*sz-stroke,sz+2*stroke+.08,sz+2*stroke+.08)
         })
       })
     }
   }
   // Window light and chequered tablecloth.
   const g=ctx.createLinearGradient(0,0,0,154);g.addColorStop(0,sky);g.addColorStop(1,light)
   box(g,0,0,160,200)
   disk('#fff9d870',79,87,72)
   for(let j=0;j<9;j++)box('#ffffff24',13-j*2,12+j*2,18+j*2,2)
   for(let j=0;j<10;j++)box('#ffffff1d',100+j*2,95+j*2,60,2)
   for(const [a,b] of [[15,73],[142,16],[146,128],[29,16],[11,138],[134,57]])glint(a,b)
   box(light,0,149,160,51)
   for(let i=0;i<8;i++)box(body+'32',i*22,149,11,51)
   for(let i=0;i<4;i++)box(body+'32',0,149+i*14,160,7)
   box(ink+'25',0,149,160,1)
   disk(ink+'22',86,174,60,10);disk(ink+'33',81,173,49,7)
   // Three-quarter pack with scored folds and a narrow illustrative side panel.
   for(let i=0;i<13;i++){
     box(ink,29+i,31-Math.round(i*.56),97,149)
     box(shadow,30+i,32-Math.round(i*.56),94,146)
     box(accent,30+i,32-Math.round(i*.56),94,6)
   }
   for(let i=0;i<12;i++){
     const y=32-Math.round(i*.56)
     box(i>9?shadow:shade,124+i,y,1,145)
     box(shadow,124+i,y+5,1,3)
     for(let j=0;j<5;j++)box(shadow,124+i,y+9+j*4,1,2)
     box(ink,124+i,y+110,1,18)
     if([1,2,4,7,9].includes(i))box(ivory,124+i,y+112,1,14)
   }
   box(ink,29,31,96,149);box(body,31,33,92,145)
   box(shade,31,152,92,26);box(accent,31,33,92,2)
   box('#ffffff40',31,35,2,143);box(shadow+'77',121,35,2,143)
   for(let j=0;j<6;j++)for(let i=0;i<9;i++)box(shadow+'44',35+10*i+(j%2)*4,42+j*14,1,1)
   print(f===2?ivory:ink,['POCKET PACK','SUNDAY CLUB','BEFORE SCHOOL'][o],77,43,5.4,71,true)
   letters(names[0][f],47,2.49,ivory)
   letters(names[1][t],69,2.08,accent)
   // Sunrise, hills and the white husky on the carton.
   disk(shadow,77,121,34);disk(accent,77,120,33);disk('#ffe99a',77,120,28)
   for(let j=0;j<6;j++)box('#fff2bf',48+j,114+j*4,58-j*2,1)
   for(const [a,b] of [[38,107],[116,95],[37,88],[109,43],[40,44],[104,113],[118,148]])glint(a,b)
   sprite(53,93,[
    '...kk..............kk...',
    '...kwk............kwk...',
    '...kwwk..........kwwk...',
    '...kwpwk........kwpwk...',
    '...kwppwkkkkkkkkwppwk...',
    '...kwpwwwwwwwwwwwwpwk...',
    '...kwwwwwwwwwwwwwwwwk...',
    '..kwwwwwwwwwwwwwwwwwwk..',
    '..kwwwwkkwwwwwwkkwwwwk..',
    '.kwwwwwkkwwwwwwkkwwwwwk.',
    '.kwwppwwwwkkkkwwwwppwwk.',
    '.kwwppwwwwwkkwwwwwppwwk.',
    '..kswwwwwkwkkwkwwwwwsk..',
    '...kswwwwwkkkkwwwwwsk...',
    '....kssswwkppkwwsssk....',
    '....krrrrrskksrrrrrk....',
    '...kswssrrrgggrrsswsk...',
    '..kswwwwwrrgggrwwwwwsk..',
    '..kwwwwwwwrrrrwwwwwwwk..'
   ],{k:ink,w:ivory,p:'#f3918a',s:'#ebcaaf',r:bowl,g:gold},2)
   for(let j=0;j<5;j++){
     const a=37+j*6,b=143+j*4
     box(ink,a,b,80-j*12,5);box(bowl,a+2,b,76-j*12,4);box(edge,a+4,b,6,3)
   }
   disk(ink,77,140,40,9);disk(ivory,77,140,38,7)
   const palettes=[['#832e37','#f4aa34','#ffed95'],['#803f1f','#f39827','#ffea8e'],['#4f2532','#9e5431','#ee9b64']]
   function piece(a,b,index){
     const form=x===1&&index%3===0?(t+1)%3:t
     const [rim,fill,shine]=palettes[f]
     if(form===0)sprite(a-4,b-2,['..kkkkk..','.khhfffk.','kffffffk.','.kfffkk..','..kkk....'],{k:rim,h:shine,f:fill})
     else if(form===1)sprite(a-4,b-3,['...kk...','.kkhhkk.','kffkffkk','khffkhfk','.kffffk.','.kkffkk.','...kk...'],{k:rim,h:shine,f:fill})
     else{disk(rim,a,b,3);disk(fill,a,b-1,2);box(shine,a-1,b-2,2,1)}
   }
   for(let j=0;j<3;j++)for(let i=0;i<8;i++)piece(48+i*8+(j%2)*3,135+j*4+(i%2),i+j)
   ;[[49,121],[110,119],[42,129],[105,99],[12,153],[23,172],[136,184],[145,172]].forEach(([a,b],i)=>piece(a,b,i))
   if(x===0)for(const [a,b] of [[44,138],[78,144],[105,134]])box(body,a,b,5,2)
   print(ivory,menus[1][t+1].toUpperCase(),77,155,5,45,true)
   box(ink,33,164,88,12);print(ivory,['COLOR CHANGING MILK','DOUBLE CRUNCH','SIMPLY CLASSIC'][x],77,172,5,80)
   return canvas
 }
 function postcard(product,picture){
   const card=document.createElement('canvas')
   card.width=1200;card.height=1500
   const ctx=card.getContext('2d')
   ctx.fillStyle='#fff7e5';ctx.fillRect(0,0,1200,1500)
   ctx.fillStyle='#291836';ctx.textAlign='center';ctx.font='29px Mono,monospace'
   ctx.fillText('JANAVI   /   THE INVENTION STUDIO',600,68)
   const {name,flavor,texture,twist,occasion,decision,test}=product
   ctx.drawImage(picture,0,0,800,1000,300,103,600,750)
   ctx.font='88px Fraunces,Georgia,serif'
   ctx.fillText(name,600,966,1080)
   ctx.font='700 38px DM,sans-serif'
   ctx.fillText([occasion,flavor+' '+texture.toLowerCase(),twist].join('   ·   '),600,1036,1090)
   ctx.fillStyle='#291836';ctx.fillRect(85,1100,1030,2)
   ctx.font='700 39px DM,sans-serif';ctx.fillText('My call  /  '+decision,600,1180)
   ctx.font='36px DM,sans-serif'
   let line='',y=1260
   for(const word of test.split(' ')){
     const next=line?line+' '+word:word
     if(ctx.measureText(next).width>990){ctx.fillText(line,600,y);line=word;y+=48}
     else line=next
   }
   ctx.fillText(line,600,y)
   ctx.font='25px Mono,monospace';ctx.fillStyle='#5a4458'
   ctx.fillText('A concept to test  ·  The curious world of Janavi',600,1444,1050)
   return card.toDataURL('image/png')
 }
 function mount(root){
   const restored=window.Journey.get().product
   const monday=window.Journey.get().call
   const prompts=['You picked speed on Monday. Which part of this review would take the longest to verify?','On Monday you asked for sources. Which opinion here most needs a real shopper behind it?','You cared about repeat use on Monday. What would make someone reach for this box twice?']
   let choices=readChoices(restored)
   let decision=['Prototype','Revise'].includes(restored?.decision)?restored.decision:''
   let page=decision?'saved':'design'
   root.innerHTML=`<div class="invent">
    <figure class="inv-paper">
     <canvas width="800" height="1000" role="img"></canvas>
     <figcaption aria-live="polite" aria-atomic="true"><b class="inv-name"></b><span class="inv-formula"></span></figcaption>
    </figure>
    <div class="inv-controls"></div></div>`
   const scope=root.querySelector('.invent')
   const $=q=>scope.querySelector(q)
   const art=$('canvas'),controls=$('.inv-controls')
   function update(){
     const p=concept(choices,decision)
     art.setAttribute('aria-label',p.name+' cereal carton with a drawing of Momo, the white husky.')
     paint(art,p)
     $('.inv-name').textContent=p.name
     $('.inv-formula').textContent=p.flavor+' '+p.texture.toLowerCase()+' · '+p.twist
     const brief=$('.inv-brief')
     if(brief)brief.textContent=p.brief
     if(art.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{transform:'translateY(3px) scale(.99)'},{transform:'translateY(0)'}],{duration:210})
   }
   const action=(key,text,variant='')=>`<button type="button" data-inv="${key}" class="inv-action ${variant}">${text}</button>`
   const title=t=>`<h2 id="story-title" tabindex="-1">${t}</h2>`
   const options=(m,i)=>`<fieldset><legend>${m[0]}</legend>
     <div class="inv-options">${m.slice(1).map((label,n)=>`<button aria-pressed="${n===choices[i]}" data-group="${i}" data-choice="${n}" type="button">${i===2?`<i style="--flavor:${states[n].body}"></i>`:''}${label}</button>`).join('')}</div>
    </fieldset>`
   function render(focus=true){
     const p=concept(choices,decision)
     scope.dataset.page=page
     const yes=p.reviews.filter(r=>r[1]).length
     if(page==='design'){
       controls.innerHTML=title('Invent a <em>breakfast.</em>')+`
        <p>I start with a moment in someone’s day. Design a cereal for it, then see how a panel would judge it.</p>
        ${options(menus[0],0)}
        <p class="inv-brief" aria-live="polite"></p>
        ${menus.slice(1).map((m,i)=>options(m,i+1)).join('')}
        <div class="inv-actions">${action('review','Test my idea','inv-main')}${action('mix','Surprise me','inv-plain')}</div>`
     }else if(page==='review'){
       controls.innerHTML=title('Would you <em>build it?</em>')+`
        ${monday?`<p><b>${prompts[monday.final]}</b></p>`:''}
        <p>These are simulated reviews. The AI check uses preset rules to score the brief below.</p>
        <p class="inv-brief"></p>
        <div class="inv-panel">${p.reviews.map(([role,ok,why])=>`<div><h3>${role} <small class="${ok?'inv-yes':''}">${ok?'Try it':'Rethink'}</small></h3><p>${why}</p></div>`).join('')}</div>
        <p class="inv-call">${yes===0?'All three see a risk. Is the idea still worth a trial?':yes===3?'All three are open to a trial. What’s your call?':'The panel is split. Which risk matters most?'}</p>
        <div class="inv-actions">${action('Prototype','Prototype it','inv-main')}${action('Revise','Revise first')}${action('back','Edit','inv-plain')}</div>`
     }else{
       const go=decision==='Prototype'
       controls.innerHTML=title(go?'Build one <em>batch.</em>':'Back to the <em>brief.</em>')+`
        <p>You chose to ${go?'prototype':'revise'} <strong>${p.name}</strong> for ${['a commute','a slow Sunday','the school rush'][choices[0]]}.</p>
        <div class="inv-result">
          <h3>${go?'Your first field test':'Before the next version'}</h3>
          <p>${p.test}</p>
        </div>
        <p>${go?'Can a model learn when you’d back an idea? Train it with a few of your own decisions.':'Teach a model which ideas you’d send back, or change the recipe and ask the panel again.'}</p>
        <div class="inv-actions">${action('critic','Teach the AI','inv-main')}${action('back',go?'Remix':'Revise recipe')}</div>
        <div class="inv-actions inv-foot">
          <a class="inv-plain inv-action" download="${p.name.replace(' ','-')}-concept.png">Save concept PNG</a>
          ${action('bowl','Try the bowl test','inv-plain')}${action('report','My report','inv-plain')}
        </div>`
     }
     update()
     if(page==='saved'){
       const link=$('a[download]')
       link.href=postcard(p,art)
       document.fonts?.ready.then(()=>{if(link.isConnected)link.href=postcard(p,art)})
     }
     if(focus){
       root.scrollTop=0
       $('#story-title').focus({preventScroll:true})
     }
   }
   function applyChoices(){
     controls.querySelectorAll('button[data-group]').forEach(node=>node.setAttribute('aria-pressed',String(+node.dataset.choice===choices[+node.dataset.group])))
     update()
   }
   scope.onclick=e=>{
     const button=e.target.closest('button')
     if(!button)return
     if(button.dataset.group!==undefined){
       choices[+button.dataset.group]=+button.dataset.choice
       applyChoices()
       return
     }
     const key=button.dataset.inv
     switch(key){
       case 'mix':
        choices=choices.map(i=>(i+1+Math.floor(Math.random()*2))%3)
        applyChoices();return
       case 'review':page='review';break
       case 'back':page='design';break
       case 'Prototype':
       case 'Revise':{
         decision=key
         // Save only the brief and choices. The critiques are reproducible.
         const {reviews,...saved}=concept(choices,decision)
         window.Journey.record('product',saved)
         page='saved';break
       }
       case 'report':
       case 'critic':
       case 'bowl':window.Journey.go(key);return
       default:return
     }
     render()
   }
   render(false)
   if(document.fonts)Promise.allSettled([document.fonts.load('700 16px DM'),document.fonts.load('14px Mono')]).then(()=>{
     if(scope.isConnected)paint(art,concept(choices))
   })
 }
 return {mount,paint,designs,concept,postcard}
})()
