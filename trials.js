/* Five field challenges. All progress and focus stay inside the current scene. */
window.Trials=(()=>{
 'use strict'
 const svg=(body,box='0 0 460 130')=>`<svg viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const gradient=(a,b)=>`<defs><linearGradient id="tr-sky" x2="0%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="460" height="160" fill="url(#tr-sky)"/>`
 const stars=seq(55,i=>`<circle fill="#ffefb2" cx="${(i*213.1)%460}" cy="${(i*i*2.91)%100}" r="${i%4===1?1:.5}" opacity=".75"/>`)
 function mount(container,index,onWin){
  const root=document.createElement('div')
  root.className='tr-game'
  container.replaceChildren(root)
  let dead=false,won=false,reset,queue=[]
  const find=q=>root.querySelector(q)
  const clear=()=>{queue.forEach(clearTimeout);queue=[]}
  const later=(f,t)=>queue.push(setTimeout(()=>{if(!dead&&root.isConnected)f()},t))
  const msg=(line,warn=false)=>{find('.tr-msg').textContent=line;find('.tr-msg').classList.toggle('tr-warn',warn)}
  function layout(text,body,hint){
   root.innerHTML=`<p class="tr-lead">${text}</p>${body}<div class="tr-foot"><div class="tr-msg" role="status" aria-live="polite"></div>
   <button type="button" data-tr="reset">Reset</button><button type="button" data-tr="hint" aria-expanded="false">Hint</button></div>
   <div class="tr-hint" hidden>${hint}</div>`
  }
  const win=line=>{
   if(dead||won)return
   won=true;clear()
   root.classList.add('tr-won')
   find('.tr-hint').hidden=true
   root.querySelectorAll('button,input').forEach(el=>el.disabled=true)
   msg('✓ '+line)
   // Award the page before the success animation, even if the player leaves early.
   const showReward=onWin()
   if(showReward)later(showReward,1050)
  }
  let act
  root.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn||won||dead||btn.disabled)return
   if(btn.dataset.tr==='reset'){clear();reset();return}
   if(btn.dataset.tr==='hint'){
    const hint=find('.tr-hint')
    hint.hidden=!hint.hidden
    btn.setAttribute('aria-expanded',String(!hint.hidden))
    return
   }
   act(btn)
  }
  if(index===0){
   const controls=['Frequency','Phase']
   layout('Tune the park radio. Match the solid gold wave to the dotted blue broadcast.',
    `<div class="tr-osc">${svg(gradient('#123940','#081b23')+
     seq(24,i=>`<path d="M${i*20} 0v130 M0 ${i*20+5}h460" stroke="#a7fdf7" opacity=".08"/>`)+
     '<path d="M0 65h460" stroke="#7daaaa" opacity=".5"/><path id="tr-wave" stroke="#ffcf76" stroke-width="3" fill="none"/><path id="tr-reference" stroke="#69e8fa" stroke-width="3" stroke-dasharray="4 4" fill="none"/>')}
     <span>RX · Mississippi</span></div>
     ${controls.map((label,i)=>`<label class="tr-tune">${label}<input type="range" min="${i?0:2}" max="${i?7:9}" step="1"><output></output></label>`).join('')}`,
     'Start with frequency. Count five peaks, then slide phase until the waves overlap. The dial settings are 5 Hz and 135°.')
   const inputs=[...root.querySelectorAll('input')]
   const wave=(hz,p)=>'M'+seq(231,i=>`${i*2},${(65-44*Math.sin(Math.PI*(i*hz/115+p/4))).toFixed(2)} `)
   find('#tr-reference').setAttribute('d',wave(5,3))
   const draw=()=>{
    const [hz,phase]=inputs.map((el,i)=>{
     const n=+el.value
     el.nextElementSibling.textContent=i?n*45+'°':n+' Hz'
     el.setAttribute('aria-valuetext',i?n*45+' degrees':n+' hertz')
     return n
    })
    find('#tr-wave').setAttribute('d',wave(hz,phase))
    if(hz===5&&phase===3)win('Signal locked. The radio crackles to life.')
    else msg(hz===5?'Frequency locked. Now align the peaks.':hz<5?'Too few cycles. Increase the frequency.':'Too many cycles. Lower the frequency.')
   }
   root.oninput=draw;act=()=>{}
   reset=()=>{inputs[0].value=3;inputs[1].value=6;draw()}
  }else if(index===1){
   const pattern=[1,3,0,2,1,0]
   const runes=['✧','☽','○','◇']
   const tower=(x,h,w)=>`<g transform="translate(${x} ${h})"><path d="M0 0L${w/2} -29L${w} 0V93H0Z" fill="#152336"/><path d="M0 0H${w}v100H0Z" fill="#243044"/><path d="M${w*.72} 0H${w}v100h-${w*.28}" fill="#172436"/><path d="M${w/2} -26v-16l13 4-13 4" stroke="#e2bb76" fill="#e59673"/>${seq(4,i=>`<rect x="${5+i%2*w*.45}" y="${6+Math.floor(i/2)*14}" width="3" height="6" fill="#ffbd6d" opacity="${.45+i*.14}"/>`)}</g>`
   layout('Watch six windows flash in order. Repeat the pattern on the towers. Replay it whenever you like.',
    `<div class="tr-castle">${svg(gradient('#192d55','#ec9e95')+stars+'<circle cx="341" cy="34" r="19" fill="#fbe8b2"/><path d="M0 95L62 51L124 77L177 20L240 53L266 38L343 86L400 45L460 81V145H0Z" fill="#594f78"/><path d="M0 124L74 61L131 114L212 87L261 58L321 100L436 67L460 84V145H0Z" fill="#313556"/><path d="M62 88H397V152H62Z" fill="#1e293d"/>'+seq(14,i=>`<path d="M${62+24*i} 88v-7h11v7" fill="#1e293d"/>`)+tower(192,56,38)+tower(227,46,30)+tower(130,76,35)+tower(286,78,32)+tower(36,62,28)+tower(386,64,30),'0 0 460 146')}
     <div class="tr-windows">${runes.map((r,i)=>`<button data-note="${i}" aria-label="Window ${i+1}"><span aria-hidden="true">${r}</span>${i+1}</button>`).join('')}</div>
     </div><div class="tr-memory" aria-hidden="true"></div>
     <button class="tr-primary" data-play>Watch the lights</button>`,
     'Read the windows from left to right as 1, 2, 3, 4. The recorded pattern is 2, 4, 1, 3, 2, 1. You can enter it straight away.')
   const windows=[...root.querySelectorAll('[data-note]')]
   let prefix=[],showing
   const light=n=>windows.forEach((w,i)=>w.classList.toggle('tr-lit',n===i))
   const dots=()=>{find('.tr-memory').innerHTML=seq(pattern.length,i=>`<span>${i<prefix.length?prefix[i]+1:'·'}</span>`)}
   reset=()=>{showing=false;light(-1);prefix=[];dots();msg('Ready to play. The hint includes a transcript.');find('[data-play]').disabled=false}
   act=b=>{
    if(showing)return
    if(b.hasAttribute('data-play')){
     clear();reset();showing=true;b.disabled=true
     b.textContent='Replay the lights'
     pattern.forEach((n,i)=>{
      later(()=>{light(n);msg('Watch · '+(i+1)+' of 6 · Window '+(n+1))},i*830+120)
      later(()=>light(-1),i*830+700)
     })
     later(()=>{showing=false;b.disabled=false;msg('Your turn. Repeat all six.');windows[0].focus({preventScroll:true})},pattern.length*830+30)
    }else{
     clear();const n=+b.dataset.note
     light(n);later(()=>light(-1),320)
     if(n!==pattern[prefix.length]){msg('The echo broke. Try step '+(prefix.length+1)+' again.',true);return}
     prefix.push(n);dots()
     if(prefix.length===pattern.length)win('All six lights answer across the loch.')
     else msg(prefix.length+' of 6 · Keep going.')
    }
   }
  }else if(index===2){
   const fruit=[
    ['Guava',12,100,'<path fill="#b5cf69" d="M20 10C4 12 0 36 16 39S36 12 20 10"/><path fill="#f69a83" d="M20 13C8 16 5 36 17 36S32 15 20 13"/><ellipse cx="18" cy="26" rx="5" ry="7" fill="#ffe4a2"/>'],
    ['Avocado',18,400,'<path fill="#71924a" d="M20 3C10 3 14 10 7 20S7 39 20 39S38 27 32 19S29 3 20 3"/><path fill="#dbe983" d="M20 6C14 6 18 11 10 22S14 36 20 36S34 33 29 21S26 6 20 6"/><circle cx="20" cy="26" r="8" fill="#a36138"/><circle cx="17" cy="23" r="3" fill="#e9904d"/>'],
    ['Chiles',22,200,'<path fill="#e65335" d="M31 7Q39 35 3 38Q19 30 18 17Q15 4 31 7"/><path fill="#80aa55" d="M33 13L26 10L23 15L22 10L16 14L18 7L25 6L28 0L32 2L28 7Z"/><path fill="#ffa471" d="M22 14L24 15L23 23L18 28Z"/>'],
    ['Papaya',15,500,'<path fill="#93b65a" d="M30 2Q15 0 5 23C-1 47 37 46 37 19Q37 4 30 2"/><ellipse cx="21" cy="21" rx="11" ry="18" fill="#ff9e3c" transform="rotate(29 21 21)"/><ellipse cx="21" cy="21" rx="5" ry="11" fill="#5d3925" transform="rotate(29 21 21)"/>']
   ]
   layout('Fill the basket with exactly 5 items for 79 pesos. It can carry at most 1,300 grams.',
    `<div class="tr-cart"><output></output><output></output><output></output></div>${fruit.map(([name,c,w,art],i)=>`<div class="tr-stock">${svg(art,'0 0 40 42')}<div>${name}<small>${c} pesos · ${w} g</small></div>${[-1,1].map((d,j)=>`${j?'<output>0</output>':''}<button aria-label="${j?'Add':'Remove'} ${name}" data-item="${i}" data-delta="${d}">${j?'+':'−'}</button>`).join('')}</div>`).join('')}`,
     'Start with one of each. Compare the cost of those four to your budget. What can fill the last spot?')
   let cart=[]
   function draw(){
    const total=[0,1,2].map(col=>cart.reduce((v,q,i)=>v+q*(col?fruit[i][col]:1),0))
    const [n,c,w]=total
    root.querySelectorAll('.tr-cart output').forEach((o,i)=>{
     o.textContent=total[i]+[' / 5',' pesos',' g'][i]
     o.className=total[i]>[5,79,1300][i]?'tr-warn':''
    })
    root.querySelectorAll('.tr-stock').forEach((r,i)=>{
     r.querySelector('output').textContent=cart[i]
     r.querySelector('[data-delta="-1"]').disabled=!cart[i]
     r.querySelector('[data-delta="1"]').disabled=n===5
    })
    if(n===5&&c===79&&w<=1300)win('Packed to the gram. The basket is ready.')
    else if(w>1300)msg((w-1300)+' g too heavy. Swap a heavy item.',true)
    else if(c>79)msg((c-79)+' pesos over budget.',true)
    else if(n===5)msg('Basket full with '+(79-c)+' pesos left. Swap an item.',true)
    else msg((5-n)+' spaces left · '+(79-c)+' pesos to spend.')
   }
   act=b=>{cart[+b.dataset.item]+=+b.dataset.delta;draw()}
   reset=()=>{cart=[0,0,0,0];draw()}

  }else if(index===3){
   // Cardinal directions use four bits in clockwise order.
   const turn=n=>((n<<1)&15)|(n>>3)
   const icons=['north','east','south','west']
   const shape=[12,6,12,5,5,5,3,9,3],rotation=[3,2,3,1,3,1,2,1,1]
   let pieces=[]
   layout('Rotate the channels to carry water through all nine tiles from the upper left inlet to the lower right flower.',
    `<div class="tr-garden">
    ${svg('<path fill="#68d7ed" d="M16 1Q14 7 6 17A12 12 0 1 0 26 17Q18 7 16 1"/><path stroke="#c6fafd" stroke-width="3" stroke-linecap="round" fill="none" d="M9 20Q6 25 12 29"/>','0 0 32 40')}
    <div class="tr-pipes">${seq(9,i=>`<button data-cell="${i}"></button>`)}</div>
    ${svg(seq(6,i=>`<ellipse fill="#f599a9" rx="5" ry="10" cx="20" cy="11" transform="rotate(${60*i} 20 20)"/>`)+'<circle fill="#ffe089" cx="20" cy="20" r="6"/>','0 0 40 40')}
    </div>`,
    'Water the left column downward first. Cross to the middle at the bottom. Climb the center, cross at the top, then descend the right side.')
   const pipes=[...root.querySelectorAll('[data-cell]')]
   function connect(){
    const wet=new Set()
    if(pieces[0]&8)wet.add(0)
    for(const i of wet){
     const row=Math.floor(i/3),col=i%3
     ;[row>0?i-3:-1,col<2?i+1:-1,row<2?i+3:-1,col>0?i-1:-1].forEach((next,d)=>{
      if(next>=0&&(pieces[i]&(1<<d))&&(pieces[next]&(1<<((d+2)%4))))wet.add(next)
     })
    }
    pipes.forEach((btn,i)=>{
     const n=pieces[i],names=icons.filter((_,j)=>n&(1<<j))
     const connectors=seq(4,j=>n&(1<<j)?['M30 30V0','M30 30H60','M30 30V60','M30 30H0'][j]:'')
     btn.classList.toggle('tr-water',wet.has(i))
     btn.setAttribute('aria-label',`Row ${Math.floor(i/3)+1}, column ${i%3+1}, ${names.join(' and ')}, ${wet.has(i)?'wet':'dry'}. Rotate clockwise`)
     btn.innerHTML=svg(`<g fill="#9bb890" opacity=".45"><path d="M8 17Q0 16 3 3Q14 7 8 17M9 17Q7 10 18 9Q16 17 9 17"/><circle cx="51" cy="49" r="3"/><circle cx="46" cy="53" r="1.5"/></g><g stroke-linecap="round"><path d="${connectors}" stroke="#071c20" stroke-width="20"/><path d="${connectors}" stroke="currentColor" stroke-width="13"/></g><path class="tr-water-line" d="${connectors}" stroke="#eeffff" stroke-width="3" fill="none"/><circle fill="currentColor" cx="30" cy="30" r="8"/><circle fill="#f1ffff" opacity=".32" cx="28" cy="28" r="3"/>`,'0 0 60 60')
    })
    if(wet.size===9&&(pieces[8]&2))win('The last flower drinks. The garden blooms.')
    else msg(wet.size+' of 9 watered. '+(!wet.size?'Face the first pipe west.':wet.size===9?'Turn the outlet east.':'Follow the blue channel.'))
   }
   act=b=>{const i=+b.dataset.cell;pieces[i]=turn(pieces[i]);connect()}
   reset=()=>{pieces=shape.map((n,i)=>{for(let k=0;k<rotation[i];k++)n=turn(n);return n});connect()}
  }else{
   const routes=[[['Lake',3,1],['Scree',1,3]],[['Grove',2,1],['Gully',1,4]],[['Pass',2,1],['Ridge',1,3]]]
   const coords=[18,160,300,442]
   const trail=(i,j)=>`M${coords[i]} 69 Q${coords[i]+68} ${j?139:-10} ${coords[i+1]} 69`
   let choices=[]
   layout('Leave at 7 am. Pick a path for each leg to reach camp by noon before the storm, using at most 5 energy.',
    `<div class="tr-mountain">${svg(gradient('#245167','#ebbd9c')+stars+
    '<circle cx="352" cy="34" r="25" fill="#fce6ab"/><path fill="#64768b" d="M0 68L38 47L76 75L135 22L177 64L197 43L234 4L255 52L275 34L310 77L355 59L371 72L404 36L460 75V130H0Z"/><path d="M90 62L135 22L154 41L133 33L126 45L122 41ZM196 45L234 4L252 44L229 24L224 35L220 27ZM372 71L404 36L420 48L402 44L396 52L392 49Z" fill="#e2e8f2"/><path fill="#19343e" opacity=".8" d="M0 55L70 95L185 53L269 85L372 71L460 91V131H0Z"/>'+
    seq(3,i=>seq(2,j=>`<path d="${trail(i,j)}" fill="none" stroke="#0a1d2d" stroke-width="6" opacity=".5"/><path class="tr-path" d="${trail(i,j)}"/><text fill="#fff6dd" x="${coords[i]+69}" y="${j?101:47}" font-family="DM,sans-serif" font-weight="bold" text-anchor="middle" style="paint-order:stroke;stroke:#203542;stroke-width:3">${routes[i][j][0]}</text>`))+
    seq(4,i=>`<circle cx="${coords[i]}" cy="69" r="12" fill="#162635" stroke="#f5d293" stroke-width="1.5"/><text fill="white" x="${coords[i]}" y="74" text-anchor="middle" font-family="DM,sans-serif" font-size="14">${i===3?'⚑':i+1}</text>`))}</div>
    <div class="tr-land">${seq(2,j=>seq(3,i=>{const [name,h,c]=routes[i][j];return `<button data-leg="${i}" data-way="${j}" aria-label="Leg ${i+1}, ${name}, ${h} ${h===1?'hour':'hours'}, ${c} energy">${name}<small>${h}h · ${c} ⚡</small></button>`}))}</div>
    <div class="tr-cart"><output></output><output></output></div>`,
    'Each column is one leg. Choose the lower route on the first leg to save two hours. Take the least tiring path the rest of the way.')
   const paths=[...root.querySelectorAll('.tr-path')]
   function show(){
    let time=7,cost=0
    choices.forEach((j,i)=>{
     if(j!==null){time+=routes[i][j][1];cost+=routes[i][j][2]}
    })
    root.querySelectorAll('[data-leg]').forEach(btn=>{
     const i=+btn.dataset.leg,j=+btn.dataset.way,on=choices[i]===j
     btn.setAttribute('aria-pressed',String(on))
     paths[i*2+j].classList.toggle('tr-chosen',on)
    })
    const [clock,energy]=root.querySelectorAll('output')
    clock.textContent=`${time>12?time-12:time} ${time<12?'am':'pm'}${time===12?' · Noon':''}`
    energy.textContent=cost+' / 5 energy'
    clock.classList.toggle('tr-warn',time>12)
    energy.classList.toggle('tr-warn',cost>5)
    if(choices.includes(null))msg('Choose one path per column. ⚡ = energy.')
    else if(time>12)msg('Too late by '+(time-12)+'h. Find a shortcut.',true)
    else if(cost>5)msg('Too steep. Save '+(cost-5)+' energy.',true)
    else win('Camp reached as the first snow falls.')
   }
   act=b=>{choices[+b.dataset.leg]=+b.dataset.way;show()}
   reset=()=>{choices=[null,null,null];show()}
  }
  reset()
  return ()=>{dead=true;clear();root.onclick=null;root.oninput=null;root.remove()}
 }
 return {mount}
})()
