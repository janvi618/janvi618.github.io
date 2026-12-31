/* Momo keeps the scarf selected in Quest. No network requests or idle frame loops. */
window.Companion = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const homeKey = 'janavi.momo.rest'
  const ink = '#342948'
  let state, den, dock, mascot, sprite, panel, game, restore, follow, notice
  let tucked=false, away=true, chasing=false, asleep=false, seen=false, locked=false
  let frame=0, sleepTimer, alertTimer, lastDraw=0, last=0, x=0, y=0, goalX=0, goalY=0
  const make = (tag,id,markup) => {
    const node=document.createElement(tag)
    node.id=id
    node.innerHTML=markup
    return node
  }
  const go = dest => {
    den.close()
    window.Journey.go(dest)
  }
  const ball = (ctx,x,y) => {
    const rows=['..XXX..','.XhhpX.','XhwwppX','XhpppdX','XpppddX','.XdddX.','..XXX..']
    const colors={X:ink,h:'#fff7ac',p:'#ff6686',w:'#fffbed',d:'#cb3965'}
    rows.forEach((row,j)=>[...row].forEach((c,i)=>{
      if(c!=='.'){ctx.fillStyle=colors[c];ctx.fillRect(x+i,y+j,1,1)}
    }))
  }
  function renderDog(canvas,ms,running,snooze=false,hasBall=false) {
    const ctx=canvas.getContext('2d')
    ctx.clearRect(0,0,47,36)
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
    const scarf=(typeof currentScarf!=='undefined'&&typeof SCARVES!=='undefined'&&SCARVES[currentScarf])||['#ff6236','#ffad41']
    if (snooze) {
      const fur='#fff9e9',grey='#c8bad2'
      rect(6,21,34,11,ink); rect(9,17,20,12,ink); rect(12,16,13,5,ink)
      rect(7,22,31,9,grey); rect(10,18,17,10,fur); rect(13,17,11,4,fur)
      rect(6,20,5,7,ink);rect(7,21,5,5,fur);rect(8,24,11,4,ink);rect(9,23,9,4,fur)
      rect(21,19,5,11,ink);rect(22,20,3,10,scarf[0]);rect(22,21,3,2,scarf[1])
      rect(25,16,4,8,ink);rect(26,17,2,7,'#fa96a3');rect(34,16,4,8,ink);rect(35,17,2,7,'#fa96a3')
      rect(25,21,13,9,fur);rect(28,25,3,1,ink);rect(34,25,3,1,ink);rect(38,27,3,3,ink)
      rect(28,30,8,1,fur);if(hasBall)ball(ctx,39,26)
    } else {
      pup(ctx,still.matches?0:ms/1000,running)
      if(hasBall)ball(ctx,38,running?14:15)
    }
  }
  // Freeze the sprite when idle, off the page or behind an open dialog.
  function paint(now) {
    frame=0
    if (!dock||dock.hidden||den.open||locked||document.hidden) return
    const dx=goalX-x,dy=goalY-y,dist=Math.hypot(dx,dy)
    const dt=Math.max(0,Math.min(.064,(now-last)/1000))
    last=now
    const stride=still.matches?dist:Math.min(dist,dt*Math.min(670,dist*4+45))
    const running=dist>1&&!still.matches
    if (dist>1) {x+=stride*dx/dist;y+=stride*dy/dist}
    else {x=goalX;y=goalY}
    sprite.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
    if(Math.abs(dx)>1.5)sprite.querySelector('canvas').style.transform=dx<0?'scaleX(-1)':''
    else if(!running&&!chasing)sprite.querySelector('canvas').style.transform=''
    if(now-lastDraw>80||asleep||still.matches){
      renderDog(sprite.querySelector('canvas'),now,running,asleep,!chasing)
      lastDraw=now
    }
    if(!still.matches&&(running||!asleep)) frame=requestAnimationFrame(paint)
  }
  function start() {
    if (!frame&&!dock.hidden&&!den.open&&!locked&&!document.hidden) {
      last=performance.now()
      frame=requestAnimationFrame(paint)
    }
  }
  function wake(){
    if (!dock||dock.hidden||den.open||locked||document.hidden) return
    if(asleep){asleep=false;dock.classList.remove('sleep');start()}
    clearTimeout(sleepTimer)
    sleepTimer=setTimeout(()=>{
      asleep=true;dock.classList.add('sleep');start()
    },12000)
  }
  function say(message,permanent=false) {
    clearTimeout(alertTimer)
    notice.hidden=false
    notice.textContent=message
    if(!permanent)alertTimer=setTimeout(()=>notice.hidden=true,3200)
  }
  // Keep text and controls readable across the full width of his walk.
  let avoidFrame=0
  function avoid(){
    avoidFrame=0
    if(dock.hidden||den.open||chasing){dock.classList.remove('mc-clear');return}
    const r=mascot.getBoundingClientRect()
    const covered=[r.left+5,r.left+r.width/2,r.right-5].some(x=>
      [r.top+3,r.top+r.height/2,r.bottom-3].some(y=>
        document.elementsFromPoint(x,y).some(el=>!dock.contains(el)&&el.closest('a,button,summary,input,select,textarea,[role=button],p,h2,h3,figcaption,.bio'))
      )
    )
    dock.classList.toggle('mc-clear',covered)
  }
  function requestAvoid(){if(!avoidFrame)avoidFrame=requestAnimationFrame(avoid)}
  function visibility() {
    if(!dock)return
    locked=!!document.querySelector('dialog[open]:not(#companion-den),#header.open')
    const out=tucked||locked||away||document.hidden
    if(locked&&den.open)den.close()
    if(out&&chasing)stop()
    if(dock.hidden!==out){
      dock.hidden=out
      if(!out) {
        x=y=goalX=goalY=0
        if(!seen&&state.returns>0)say('Welcome back! I found something.')
        seen=true
        wake()
      }
    }
    requestAvoid()
    if(out||den.open){cancelAnimationFrame(frame);frame=0;clearTimeout(sleepTimer)}
    else if(!asleep)start()
  }
  function position(){
    const hero=document.getElementById('home'),footer=document.getElementById('contact')
    const before=hero&&hero.getBoundingClientRect().bottom>innerHeight*.56
    const after=footer&&footer.getBoundingClientRect().top<innerHeight+22
    const next=!!(before||after)
    if(next!==away){away=next;visibility()}
    if(dock.hidden||den.open)return
    requestAvoid()
    if(!chasing&&!still.matches)goalX=Math.min(32,innerWidth*.028)*(1-Math.cos(scrollY*.012))*.5
    wake();start()
  }
  function chaseTo(clientX,clientY) {
    if(!chasing)return
    const area=dock.getBoundingClientRect()
    goalX=Math.max(0,Math.min(innerWidth-area.width-16,clientX-area.left-area.width/2))
    goalY=Math.max(74-area.top,Math.min(-58,clientY-area.top-area.height*.46))
    wake();start()
  }
  function stop() {
    chasing=false
    goalX=goalY=0
    dock.classList.remove('chasing')
    notice.hidden=true
    follow.hidden=true
    mascot.hidden=false
    requestAvoid()
    wake();start()
  }
  function chase() {
    den.close()
    chasing=true
    dock.classList.add('chasing')
    follow.hidden=false
    mascot.hidden=true
    follow.focus({preventScroll:true})
    say(matchMedia('(pointer:coarse)').matches?'Tap a spot for Momo':'Move your cursor or use the arrow keys')
    chaseTo(innerWidth*.24,innerHeight*.68)
  }
  function tuck(value) {
    tucked=value
    try{if(tucked)localStorage.setItem(homeKey,'1');else localStorage.removeItem(homeKey)}catch{}
    restore.hidden=!tucked
    visibility()
  }
  function suggestion(){
    const options=[
      ['scout','Investigate a rival bakery'],
      ['snatch','Design a bakery campaign'],
      ['sentinel','Respond to an early opening'],
      ['aroma','Find ten aromas in one cupcake'],
      ['evaluation','Question an AI judge'],
      ['monday','Discover the Monday test']
    ]
    const candidates=options.filter(([key])=>!state.stories?.includes(key))
    const pool=candidates.length?candidates:options
    return pool[((state.returns||0)+(state.trails||0)+(state.places?.length||0))%pool.length]
  }
  const closeButton='<button class="mc-close" aria-label="Close Momo’s menu" data-cmd="close"><svg viewBox="0 0 20 20" aria-hidden="true"><use href="#cross"/></svg></button>'
  function resting(){
    den.scrollTop=0
    game=null
    const [key,label]=suggestion()
    const hints=['A little to the left.','That’s the spot!','One more, please.','Best day ever.']
    panel.innerHTML=`<div class="mc-head"><span class="meta">Trail companion</span>${closeButton}</div>
      <div class="mc-title"><canvas width="47" height="36" aria-hidden="true"></canvas>
      <div><h2 id="mc-heading">Hey, Momo!</h2>
      <p role="status" class="mc-answer">${state.pins>=5?'Five pins! I earned the Aurora scarf.':state.trails===1?'One trail down. Ready for another?':state.trails>1?state.trails+' trails down. One more walk?':state.returns?'I saved you a spot.':'I brought my ball.'}</p></div></div>
      <div class="mc-controls">
        <button class="mc-fetch" data-cmd="fetch">Play fetch ${state.fetchBest?'· '+state.fetchBest+'/3':''}</button>
        <button data-cmd="pet">Pet Momo</button>
        <button data-cmd="follow">${matchMedia('(pointer:coarse)').matches?'Follow my taps':'Follow me'}</button>
      </div>
      <button class="mc-discovery" data-dest="${key}"><span class="meta">Momo dug this up</span><b>${label}</b></button>
      <div class="mc-links"><button data-dest="meet">Meet the real Momo</button><button data-cmd="rest">Hide Momo</button></div>`
    const face=panel.querySelector('canvas')
    renderDog(face,performance.now(),false,false,true)
    panel.querySelector('[data-cmd=pet]').onclick=()=>{
      window.Journey.record('pet')
      const response=panel.querySelector('.mc-answer')
      response.textContent=hints[((window.Journey.get().pets||1)-1)%hints.length]
      if(!still.matches&&face.animate)face.animate([{transform:'translateY(0)'},{transform:'translateY(-10px) rotate(-5deg)'},{transform:'translateY(0)'}],{duration:410, easing:'ease-out'})
    }
  }
  function open() {
    if(den.open||locked)return
    notice.hidden=true
    resting()
    den.showModal()
    visibility()
    panel.querySelector('[data-cmd=fetch]').focus({preventScroll:true})
  }
  // Fetch is an ice-slide puzzle with water as a hard stop. A breadth-first
  // search also finds a hint from the player's current position, including traps.
  const maps=[
    ['.....','.##..','#.#.#','....#','....#'],
    ['...#.','.#...','..#.#','..#..','.....'],
    ['.#...','.#...','#...#','#....','.....']
  ]
  const dirs={ArrowUp:-5,ArrowLeft:-1,ArrowDown:5,ArrowRight:1}
  const names={'-1':'left','1':'right','-5':'up','5':'down'}
  function slide(tiles,pos,delta){
    while(pos!==4&&tiles[pos+delta]==='.'&&(Math.abs(delta)===5||Math.floor(pos/5)===Math.floor((pos+delta)/5)))pos+=delta
    return pos
  }
  function solve(tiles,from){
    const queue=[[from,[]]],seen=new Set()
    while(queue.length){
      const [pos,path]=queue.shift()
      if(pos===4)return path
      if(seen.has(pos))continue
      seen.add(pos)
      for(const dir of Object.values(dirs))queue.push([slide(tiles,pos,dir),path.concat(dir)])
    }
    return null
  }
  function newLevel(index){
    den.scrollTop=0
    const map=maps[index].join('')
    const par=solve(map,20).length
    game={map,index,pos:20,path:[],won:false}
    panel.innerHTML=`<div class="mc-head"><span class="meta">Fetch · ${index+1} of 3</span>${closeButton}</div>
     <h2 id="mc-heading">Dry paws, please.</h2>
     <p>Get the ball! Momo runs until he reaches water or the edge. Aim for ${par} moves.</p>
     <div class="mc-play">
      <div class="mc-map"><canvas role="img" width="210" height="210" aria-label="Fetch puzzle"></canvas>
       <canvas width="47" height="36" aria-hidden="true"></canvas></div>
      <div class="mc-tools">
       <div class="mc-pad" role="group" aria-label="Run in a direction">
        ${Object.entries(dirs).map(([key,dir])=>`<button aria-label="Run ${names[dir]}" aria-keyshortcuts="${key}" data-dir="${dir}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" stroke="currentColor" stroke-width="3" fill="none"/></svg></button>`).join('')}
       </div>
       <div class="mc-steps"><button data-cmd="undo">Undo</button><button data-cmd="hint">Hint</button><button data-cmd="reset">Reset</button></div>
      </div>
     </div>
     <p class="mc-result" aria-live="polite" aria-atomic="true"></p>
     <div class="mc-foot"><button data-cmd="menu">Back to Momo</button><button class="mc-next" hidden></button></div>`
    const board=panel.querySelector('.mc-map')
    const ctx=board.firstElementChild.getContext('2d')
    const dot=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    const desc=[]
    for(let j=0;j<5;j++){
      let row=[]
      for(let i=0;i<5;i++){
        const n=j*5+i,x=i*42,y=j*42,wet=map[n]==='#'
        row.push(wet?'water':n===4?'ball':'grass')
        dot(x,y,42,42,(i+j)%2?'#9bd778':'#abdf7e')
        if(wet){
          dot(x,y,42,42,'#5c9667')
          dot(x+1,y+2,40,39,'#47719d')
          dot(x+2,y+4,38,36,'#4babce')
          dot(x+2,y+32,38,8,'#82dcea')
          dot(x+4,y+6,16,2,'#97eef9'); dot(x+22,y+24,12,2,'#c4f9ed')
          dot(x+8,y+20,6,2,'#7cdbe6')
          if(n%2){dot(x+9,y+28,10,5,'#448d77');dot(x+10,y+27,8,4,'#87c962')}
        }else{
          dot(x+2,y+3,6,2,'#c9ea91');dot(x+30,y+35,7,2,'#7eb46e')
          const u=x+5+n*13%29,v=y+9+n*17%20
          dot(u,v,2,4,'#69af69');dot(u+3,v-1,2,3,'#79b55b')
          if(n%3===1){dot(u-2,v-4,6,3,'#fff8d4');dot(u,v-5,2,5,'#ffc664')}
        }
        if(n===4){ctx.save();ctx.translate(x+7,y+7);ctx.scale(4,4);ball(ctx,0,0);ctx.restore()}
      }
      desc.push('Row '+(j+1)+', '+row.join(', '))
    }
    board.firstElementChild.setAttribute('aria-label',desc.join('. '))
    game.dog=board.lastElementChild
    renderDog(game.dog,0,false)
    game.result=panel.querySelector('.mc-result')
    let touch
    board.onpointerdown=e=>{touch=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId)}
    board.onpointercancel=()=>touch=null
    board.onpointerup=e=>{
      if(!touch)return
      const dx=e.clientX-touch[0],dy=e.clientY-touch[1]
      touch=null
      if(Math.max(Math.abs(dx),Math.abs(dy))>18)move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*5)
    }
    showMove('Use the controls, swipe or press the arrow keys.')
    panel.querySelector('[data-dir]').focus({preventScroll:true})
  }
  function showMove(line){
    const {dog,pos,path,result}=game
    dog.style.left=(pos%5*20)+'%'
    dog.style.top=(Math.floor(pos/5)*20+2.4)+'%'
    result.textContent=line+' · '+path.length+(path.length===1?' move':' moves')
    result.setAttribute('aria-label',result.textContent+'. Row '+(Math.floor(pos/5)+1)+', column '+(pos%5+1))
    panel.querySelector('[data-cmd=undo]').disabled=!path.length
  }
  function move(dir){
    if(!game||game.won)return
    const {pos,map,path,index,dog}=game
    const dest=slide(map,pos,dir)
    const wet=map[pos+dir]==='#'&&(Math.abs(dir)===5||Math.floor((pos+dir)/5)===Math.floor(pos/5))
    if(dest===pos){
      showMove(wet?'Wet paws? No thanks.':'End of the path. Try another way.')
      if(wet&&!still.matches&&dog.animate)dog.animate([{translate:'0 0'},{translate:'0 -12%'},{translate:'0 0'}],{duration:270})
      return
    }
    path.push(pos);game.pos=dest
    if(Math.abs(dir)===1)dog.style.transform=dir<0?'scaleX(-1)':''
    if(dest!==4){
      showMove(solve(map,dest)?'Momo ran '+names[dir]+'.':'Dead end! Try Undo.')
      return
    }
    game.won=true
    const ctx=panel.querySelector('.mc-map canvas').getContext('2d')
    ctx.fillStyle='#ffe290';ctx.fillRect(168,0,42,42)
    renderDog(dog,0,false,false,true)
    if((state.fetchBest||0)<index+1)window.Journey.record('fetch',index+1)
    showMove(index===2?'Three ponds, four dry paws!':'Got it! Every paw still dry.')
    const next=panel.querySelector('.mc-next')
    next.textContent=index===2?'See my report':'Next pond'
    next.dataset.cmd=index===2?'report':'next'
    next.hidden=false
    panel.querySelectorAll('.mc-pad button,.mc-steps button:not([data-cmd=reset])').forEach(n=>n.disabled=true)
    next.focus()
  }
  function action(e){
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.dir){move(Number(b.dataset.dir));return}
    if(b.dataset.dest){go(b.dataset.dest);return}
    switch (b.dataset.cmd) {
      case 'close':den.close();break
      case 'follow':chase();break
      case 'rest':den.close();tuck(true);break
      case 'fetch':if(!window.Village?.play('fetch'))newLevel(0);break
      case 'next':newLevel(game.index+1);break
      case 'hint':{
        const plan=solve(game.map,game.pos)
        showMove(plan?'Try going '+names[plan[0]]+'.':'No dry route from here. Undo or reset.')
        break
      }
      case 'undo':if(game.path.length){game.pos=game.path.pop();showMove('One step back.')}break
      case 'reset':newLevel(game.index);break
      case 'report':go('report');break
      case 'menu':resting();panel.querySelector('[data-cmd=fetch]').focus();break
    }
  }
  function mount() {
    if(dock)return
    state=window.Journey.get()
    dock=make('div','momo-sidekick',`<div class="mc-actor" aria-hidden="true"><canvas width="47" height="36"></canvas><span>z Z</span></div>
      <button class="mc-invite" aria-label="Momo brought a ball. Play fetch or meet Momo" aria-haspopup="dialog" aria-controls="companion-den"><span>Play with Momo</span></button>
      <button class="mc-stop" hidden>Stop following</button><span class="mc-tell" role="status" hidden></span>`)
    mascot=dock.querySelector('.mc-invite')
    sprite=dock.querySelector('.mc-actor')
    notice=dock.querySelector('.mc-tell')
    follow=dock.querySelector('.mc-stop')
    den=make('dialog','companion-den','<div class="mc-content"></div>')
    den.setAttribute('aria-labelledby','mc-heading')
    panel=den.firstElementChild
    restore=make('button','mc-restore','Show Momo')
    const credits=document.querySelector('.credits')||document.getElementById('contact')||document.body
    credits.append(restore)
    dock.hidden=true
    document.body.append(dock,den)
    mascot.onclick=open
    restore.onclick=()=>{tuck(false);open()}
    follow.onclick=()=>{stop();mascot.focus({preventScroll:true})}
    den.onclick=e=>{if(e.target===den)den.close();else action(e)}
    den.onclose=()=>{game=null;visibility();wake()}
    den.onkeydown=e=>{
      if(game&&dirs[e.key]){e.preventDefault();if(!e.repeat)move(dirs[e.key])}
    }
    try{tucked=localStorage.getItem(homeKey)==='1'}catch{}
    tuck(tucked)
    document.addEventListener('keydown',e=>{
      wake()
      if(!chasing)return
      if(e.key==='Escape'){stop();mascot.focus({preventScroll:true})}
      if(dirs[e.key]&&document.activeElement===follow){
        e.preventDefault()
        const rect=sprite.getBoundingClientRect()
        chaseTo(rect.left+rect.width/2+Math.sign(dirs[e.key]%5)*96,rect.top+rect.height/2+Math.trunc(dirs[e.key]/5)*96)
      }
    })
    document.addEventListener('pointerdown',e=>{wake();if(chasing&&!dock.contains(e.target))chaseTo(e.clientX,e.clientY)},{passive:true})
    document.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return
      wake()
      if(chasing)chaseTo(e.clientX,e.clientY)
    },{passive:true})
    document.addEventListener('visibilitychange',visibility)
    addEventListener('popstate',()=>{if(den.open)den.close()})
    const observer=new MutationObserver(visibility)
    for(const node of document.querySelectorAll('dialog,#header')) observer.observe(node,{attributes:true,attributeFilter:['open','class']})
    addEventListener('scroll',position,{passive:true})
    addEventListener('resize',()=>{if(chasing)stop();position()})
    still.addEventListener('change',()=>{if(chasing)stop();start()})
    new ResizeObserver(requestAvoid).observe(document.body)
    position()
  }
  return {mount,show(){if(dock){tuck(false);open()}},update(next){state=next||window.Journey.get();if(dock&&!asleep)start()}}
})()
