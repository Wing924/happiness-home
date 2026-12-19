'use strict';

function createFinale({kit:K,root,canvas,camera,point,setState,statusText}){
  const R=finaleRail,V=THREE.Vector3,view=camera.clone(),world=makeFinaleWorld(K,root);
  const {plaza,garden,tray,gift,small,bells,miniature,model,v}=world;
  const express=makeChristmasExpress(K,root,v),items=K.group(root);
  view.clearViewOffset();
  view.far=Math.max(128,view.far);
  const el=id=>document.getElementById(id),hand=el('guide'),frame=el('souvenir');
  const controls=['undo','restart','finalGo','chest','palette','engine','again','revisit'].map(el);
  const [undo,restart,go,chest,palette,engine,again,revisit]=controls;
  const tools=[['line','bend','cross','station','leftBranch','branch','tunnel'],['tree','mill','house','fox','rabbit','squirrel','beaver']];
  const stationSlot=tools[0].indexOf('station');
  // Old creations can still contain bridges even though the tray now has two straights.
  const kinds=new Set([...tools.flat(),'fork','leftFork','bridge']);
  const storeKey='rail-toybox-1',history=[],times=[Infinity,Infinity];
  let unlocked=false,free=false,grid=[],puzzle=[],box=Array(54).fill(null),page=0,royal=true;
  try{
    const saved=JSON.parse(localStorage.getItem(storeKey));
    if(Array.isArray(saved?.tiles)&&saved.tiles.length===54&&saved.tiles.every(o=>!o||kinds.has(o.kind)&&Number.isInteger(o.rot)&&o.rot>=0&&o.rot<4)){
      unlocked=true;box=saved.tiles;royal=saved.royal!==false;
      const first=box.findIndex(o=>o?.kind==='station');
      box.forEach((o,i)=>{if(o?.kind==='station'&&i!==first)box[i]=null;});
    }
  }catch{}
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify({tiles:box,royal}));}catch{}
  }
  let phase,t,clock=0,idle=0,d,path,selected,drag,shown=false,demo=-1,wasWon=false;
  let tiles=[],shelf=[],gap=-1,swing=null,leverHint=null;
  const overview=[0,0,-0.36,10.24,1.065],workshop=[0,0,0.68,10.12,1.19];
  const close=[1.32,1.49,-5.84,3.68,0.47],family=[0,1,7.2,2.06,0.29];
  const portrait=[0,1.76,1.04,8.51,0.337],station=[-6,0.87,3.3,3.77,0.54];
  const step=(a,b)=>ease((t-a)/b),build=()=>phase==='finalBuild'||phase==='boxBuild';
  const center=i=>free?R.center(i,9,6):R.center(i);
  const glow=v.glow(root,0,0,0,3,0.75),preview=K.group(root);
  const hint=model('cross'),cart=K.group(preview);
  preview.add(hint);
  K.plank(cart,v.red,0,0.18,0,0.73,0.32,0.5);
  for(const s of [-1,1])for(const j of [-1,1])K.cyl(cart,v.ink,s*0.22,0.129,j*0.24,0.14,0.14,0.09).rotation.x=QUARTER;
  function focus([x,y,z,size,angle],progress=0){
    const radius=42-22*(phase==='finalWon'?1:phase==='finalPhoto'?step(4.35,2.51):0);
    view.aspect=camera.aspect;
    const stationView=phase==='finalWhistle'?step(0,1.61):phase==='finalParade'?1-step(0,2.86)+ease((progress-0.90)/0.086):phase==='finalPhoto'?1-step(0,1.25):0;
    const yaw=stationView*0.84;
    view.position.set(x+radius*Math.cos(angle)*Math.sin(yaw),y+radius*Math.sin(angle),z+radius*Math.cos(angle)*Math.cos(yaw));
    view.lookAt(x,y,z);
    view.fov=THREE.MathUtils.radToDeg(2*Math.atan(size*Math.max(1,1.333/view.aspect)/radius));
    view.updateProjectionMatrix();view.updateMatrixWorld();
    if(!free&&!go.hidden){
      // Keep the brake at the departure point. The whistle follows the close-up.
      const [x,y]=project(-8,0,phase==='finalWhistle'?5.43:1.66);
      go.style.left=x+'px';go.style.top=y+'px';
    }
  }
  const blend=(a,b,u)=>a.map((q,i)=>q+(b[i]-q)*u);
  function project(x,y,z){
    const p=new V(x,y,z).project(view);
    return [(1+p.x)*canvas.clientWidth/2,(1-p.y)*canvas.clientHeight/2];
  }
  function ui(){
    controls.forEach(o=>o.hidden=true);
    frame.hidden=phase!=='finalWon'&&!(phase==='finalPhoto'&&t>=6.9);
    if(build()){
      undo.hidden=restart.hidden=go.hidden=false;undo.disabled=!history.length;
      if(free)palette.hidden=engine.hidden=false;
      if(unlocked)chest.hidden=false;
    }
    if(phase==='finalWhistle'||phase==='boxRun'||phase==='boxStopped'||phase==='finalRun')go.hidden=false;
    if(phase==='finalWon')again.hidden=chest.hidden=revisit.hidden=false;
    go.classList.toggle('atStation',!free);
    if(free)go.style.left=go.style.top='';
    const stop=phase==='boxRun'||phase==='boxStopped'||phase==='finalRun';
    go.querySelector('use').setAttribute('href',stop?'#brake':phase==='finalWhistle'?'#horn':'#roll');
    go.setAttribute('aria-label',stop?(free?'停车并回到车站':'停车'):phase==='finalWhistle'?'鸣笛巡游':'试车');
    engine.style.color=royal?'#ffcc56':'#ff7161';
    chest.querySelector('use').setAttribute('href',free?'#stop-finale':'#toybox');
    chest.setAttribute('aria-label',free?'回到圣诞广场':'打开玩具箱');
    palette.querySelector('use').setAttribute('href',page?'#railTool':'#stop-forest');
    canvas.dataset.placed=grid.filter(Boolean).length;
    canvas.dataset.lights=times.filter(Number.isFinite).length;
  }
  function change(next,message){
    phase=next;t=idle=0;selected=null;drag=null;demo=-1;
    hand.setAttribute('hidden','');setState(phase);statusText.textContent=message||'';ui();
  }
  function refresh(){
    items.clear();swing=null;leverHint=null;
    if(free){
      box=grid;save();path=R.fromStation(grid);d=path?.start??0;
    }else {path=R.trace(grid);d=R.start;}
    world.stationSlot.visible=free&&page===0&&!!path;
    const list=free?tools[page]:R.stock;
    shelf=list.map((kind,id)=>{
      if(free?kind==='station'&&path:grid.some(o=>o?.id===id))return null;
      const obj=model(kind);items.add(obj);
      obj.position.set((id-3)*2.57,0.47,tray.position.z);
      obj.scale.setScalar(free&&kind!=='station'&&!R.turnout(kind)?0.73:0.89);
      const rot=free?(kind==='station'?1:0):[1,0,3,0,1,2,0][id];obj.rotation.y=-rot*QUARTER;
      return {obj,tile:{kind,id,rot},index:-1-id};
    });
    tiles=grid.map((tile,index)=>{
      if(!tile)return null;
      const [x,z]=center(index),obj=model(tile.kind);items.add(obj);
      obj.position.set(x,R.pairs(tile).length?0:0.046,z);obj.rotation.y=-tile.rot*QUARTER;
      // On a westbound platform the cab roof would hide the arrow and lamp.
      if(tile.kind==='station'&&tile.rot===3)obj.scale.x=-1;
      const arm=R.turnout(tile.kind)?obj.getObjectByName('switchHandle'):null;
      return {obj,tile,index,arm};
    });
    selected=null;ui();
  }
  function edit(){
    times.fill(Infinity);
    change(free?'boxBuild':'finalBuild',free?'放下红色车站，点车头或站台转向，点绿色播放键发车。':'铺好铁路，经过两座铃门再回家。');
    refresh();focus(free?workshop:overview);
  }
  function reset(skipIntro=false){
    free=false;wasWon=false;gap=-1;grid=Array(9).fill(null);history.length=0;
    tray.position.z=7.82;edit();
    if(!skipIntro)change('finalIntro','小狐狸发现树下还有一份礼物。');
  }
  function skip(){
    if(!['finalIntro','finalMiss','finalReturn'].includes(phase))return false;
    edit();return true;
  }
  function cancel(){
    if(drag){drag=null;refresh();}
  }
  function leave(){
    cancel();controls.forEach(o=>o.hidden=true);frame.hidden=true;hand.setAttribute('hidden','');
    delete canvas.dataset.placed;delete canvas.dataset.lights;
  }
  function remember(){
    history.push(grid.slice());if(history.length>80)history.shift();gap=-1;
  }
  function trial(){
    if(free&&!path){soundtrack.effect('fixed');page=0;refresh();idle=6;statusText.textContent='先放下红色车站。';return;}
    if(!free)times.fill(Infinity);
    gap=-1;
    change(free?'boxRun':'finalRun','火车出发。');soundtrack.effect('highHorn');
  }
  function beginTrip(){
    if(!root.visible)return;
    if(build()){cancel();trial();}
    else if(phase==='finalRun'||phase==='boxRun'||phase==='boxStopped')edit();
    else if(phase==='finalGift'){change('finalOpen','金色列车来接大家啦！');soundtrack.effect('moonLight');}
    else if(phase==='finalWhistle'){
      d=R.start;times.fill(Infinity);world.lightPath(path);change('finalParade','圣诞巡游开始。');soundtrack.effect('highHorn');
    }
  }
  function on(button,fn){
    button.addEventListener('click',()=>{if(root.visible&&!button.hidden){cancel();fn();}});
  }
  on(undo,()=>{if(history.length){grid=history.pop();gap=-1;refresh();soundtrack.effect('remove');}});
  on(restart,()=>{remember();grid=Array(grid.length).fill(null);refresh();soundtrack.effect('remove');});
  on(go,beginTrip);
  on(engine,()=>{royal=!royal;refresh();soundtrack.effect(royal?'lowHorn':'highHorn');});
  on(palette,()=>{page=1-page;refresh();soundtrack.effect('rotate');});
  on(revisit,()=>{d=R.start;change('finalWhistle');});
  on(chest,()=>{
    history.length=0;gap=-1;
    if(!free){wasWon=phase==='finalWon';puzzle=grid;free=true;grid=box;page=0;tray.position.z=8.61;edit();}
    else{
      free=false;grid=puzzle;tray.position.z=7.82;edit();
      if(wasWon){world.lightPath(path);change('finalWon');}
    }
    soundtrack.effect('ready');
  });
  function hit(e){
    const p=point(e,view);if(!p)return {cell:-1};
    const w=free?9:3,h=free?6:3;
    const x=Math.floor(p.x/R.size+w/2),z=Math.floor(p.z/R.size+h/2);
    const cell=x>=0&&z>=0&&x<w&&z<h?z*w+x:-1;
    const rack=Math.abs(p.z-tray.position.z)<1.41;
    return {p,cell,rack,item:rack?shelf[Math.round(p.x/2.57)+3]:tiles[cell]};
  }
  // Test the platform and engine at their own height, including the row at
  // the back of the board where a ground-only hit can pick the next tile.
  function parkedHit(p){
    const item=tiles[path.station],pos=item.obj.position;
    function local(y){
      const q=p.clone().lerp(view.position,y/view.position.y);
      return q.sub(pos).applyAxisAngle(new V(0,1,0),item.tile.rot*QUARTER);
    }
    const pad=local(0.93),train=local(1.1);
    const side=pad.x*item.obj.scale.x;
    if(side>0.50&&side<1.18&&Math.abs(pad.z)<1.14)return item;
    if(Math.abs(train.x)<0.56&&Math.abs(train.z)<1.09)return item;
    return null;
  }
  function knobPosition(arm){
    return arm.localToWorld(new V(0,0.6,0)).toArray();
  }
  function handleAt(e){
    // Use the projected red knob and its brass slot rather than the ground
    // beneath them, so a small finger can also reach a tilted handle.
    let best=null,distance=Math.min(26,Math.max(16,canvas.clientHeight*0.026));
    for(const item of tiles){
      if(!item?.arm)continue;
      for(const p of [knobPosition(item.arm),item.arm.getWorldPosition(new V()).toArray()]){
        const [x,y]=project(...p),r=Math.hypot(x-e.clientX,y-e.clientY);
        if(r<distance){best=item;distance=r;}
      }
    }
    return best;
  }
  function down(e){
    if(!root.visible||drag||e.button!==0||soundtrack.waiting||!e.isPrimary)return;
    idle=0;
    if(phase==='finalGift'||phase==='finalWhistle'){
      const [x,y]=phase==='finalGift'?project(1.32,1.72,-6):project(-8,1,3.95);
      if(Math.hypot(e.clientX-x,e.clientY-y)<canvas.clientHeight*0.31)beginTrip();
      return;
    }
    if(phase==='boxStopped')edit();
    if(!build())return;
    const hitPoint=hit(e),{p,cell}=hitPoint;
    if(!p)return;
    const parked=free&&path&&!hitPoint.rack?parkedHit(p):null;
    const handle=free&&!hitPoint.rack?handleAt(e):null;
    const item=handle||parked||hitPoint.item;
    if(!free&&Math.hypot(p.x+8,p.z-3.7)<1.68){beginTrip();return;}
    if(!item){
      if(selected&&cell>=0)place(selected,cell);
      else {selected=null;if(cell<0)soundtrack.effect('fixed');}
      return;
    }
    if(!shown&&!free&&item.tile.kind==='cross'){demo=0;shown=true;}
    drag={item,toggle:!!handle,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);soundtrack.effect('lift');
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {p}=hit(e);if(!p)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;
    if(drag.moved){
      const o=drag.item.obj;o.position.set(p.x,0.66,p.z);if(drag.item.index<0)o.scale.setScalar(1);
    }
  }
  function place(item,cell){
    remember();
    if(item.index>=0)grid[item.index]=grid[cell];
    grid[cell]={...item.tile};
    refresh();
    if(tiles[cell].arm)leverHint=tiles[cell].arm;
    soundtrack.effect(!free&&path.win?'ready':'place');
  }
  function up(e){
    if(!drag||drag.id!==e.pointerId)return;
    move(e);
    const {item,moved,toggle}=drag,{cell,rack}=hit(e);drag=null;
    if(moved){
      if(cell>=0&&cell!==item.index)place(item,cell);
      else{
        if(rack&&item.index>=0){remember();grid[item.index]=null;soundtrack.effect('remove');}
        refresh();
      }
    }else if(item.index<0){
      selected=selected===item?null:item;
    }else{
      remember();
      const {kind,rot}=item.tile;
      if(toggle){
        const from=item.arm.rotation.x;
        grid[item.index]={...item.tile,kind:R.turnout(kind).toggle};
        refresh();
        const arm=tiles[item.index].arm;
        swing={arm,from,to:arm.rotation.x,start:clock};
        arm.rotation.x=from;
        soundtrack.effect('lever');
      }else{
        grid[item.index]={...item.tile,rot:(rot+1)%4};
        refresh();soundtrack.effect('rotate');
      }
    }
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===drag?.id)cancel();});

  function prompt(){
    const missing=phase==='finalMiss'&&path.loop;
    let target=null,hintGo=false;
    glow.visible=false;
    if(phase==='finalGift')target=[1.32,2.6,-6];
    if(phase==='finalWhistle')target=[-8.63,1.74,3.95];
    if(build()&&!drag){
      if(selected){
        const p=selected.obj.position;
        glow.position.set(p.x,0.9,p.z);glow.visible=true;
      }else if(gap>=0){
        const [x,z]=center(gap);glow.position.set(x,0.83,z);glow.visible=true;
        if(idle>3&&tiles[gap])target=[x,0.42,z];
      }else if(leverHint&&idle>2.1&&idle<4.1){
        target=knobPosition(leverHint);
      }else if(idle>5){
        if(free&&path){
          if(idle<7.8){
            if(path.steps.length>1)hintGo=true;
            else target=tiles[path.station].obj.localToWorld(new V(0.85,0.91,-0.23)).toArray();
          }
        }else if(path?.win)target=[-8,1.2,3.95];
        else if(!free&&grid.filter(Boolean).length===7)target=[-8,1.2,3.95];
        else{
          const rail=free?(page===0?shelf[stationSlot]:null):shelf[3]||shelf.find(Boolean);
          if(rail)target=rail.obj.position.toArray();
        }
      }
    }
    if(phase==='boxStopped'){
      const p=path.at(path.length);glow.position.set(p.x,0.46,p.z);glow.visible=true;
    }
    if(phase==='finalMiss'){
      const p=path.at(path.length);
      glow.position.set(missing?8:p.x,missing?3.3:0.55,missing?-4.25:p.z);glow.visible=true;
    }
    glow.material.opacity=0.65+0.26*Math.sin(clock*7);
    hand.toggleAttribute('hidden',!target&&!hintGo);
    if(target||hintGo){
      const [x,y]=hintGo?[go.offsetLeft+go.offsetWidth*0.32,go.offsetTop+go.offsetHeight*0.76]:project(...target);
      hand.style.left=x+'px';hand.style.top=y+'px';
      hand.style.transform='translate(-25%,'+(-21+7*Math.sin(clock*5))+'%)'+(hintGo?' scaleX(-1)':'');
    }
    preview.visible=demo>=0;
    if(demo>=0){
      const u=demo%1.23/1.23,z=demo>1.23;
      preview.position.set(-2.07,0.68,4.94);
      cart.position.set(z?0:u*2-1,0.26,z?1-u*2:0);cart.rotation.y=z?QUARTER:0;
      if(demo>=2.46)demo=-1;
    }
  }
  function drive(dt){
    if(phase==='boxRun'){
      const end=path.loop?Infinity:path.length-1.02;
      d=Math.min(end,d+dt*3.25);soundtrack.travel(d);
      if(d>=end){
        change('boxStopped','前方断轨，小火车沿原路回站。');soundtrack.effect('fixed');
      }
      return;
    }
    const parade=phase==='finalParade';
    const end=path.loop?path.length+R.start:path.length-0.82;
    const before=d;
    d=Math.min(end,d+dt*(parade?3.03:5.32)*Math.min(1,0.26+0.71*t,0.33+0.5*(end-d)));
    soundtrack.travel(d);
    [R.red,path.bell].forEach((s,j)=>{
      if(s!==null&&before<s&&d>=s){
        times[j]=clock;ui();soundtrack.effect(j?'goldBell':'redBell');
      }
    });
    if(d<end)return;
    if(parade)change('finalPhoto','小狐狸和妈妈拍下全家福。');
    else if(path.win)change('finalGift','两只铃都亮了，打开礼物吧！');
    else{
      gap=path.loop?-1:path.gap;
      change('finalMiss',path.loop?'还有一只铃没响。':'前面没有接好。');soundtrack.effect('fixed');
    }
  }
  function tick(dt){
    clock+=dt;t+=dt;idle+=dt;if(demo>=0)demo+=dt;
    if(swing){
      const u=ease((clock-swing.start)/0.24);
      swing.arm.rotation.x=swing.from+(swing.to-swing.from)*u;
      if(u===1)swing=null;
    }
    if(phase==='boxStopped'&&t>=0.65){
      const distance=path.length-1.02-path.start;
      const duration=clamp(distance/8,0.22,2.8);
      d=path.start+distance*(1-ease((t-0.65)/duration));
      soundtrack.travel(d);
      if(t>=0.65+duration)edit();
    }
    if(phase==='finalIntro'&&t>=11.6)edit();
    if(phase==='finalMiss'&&t>=2.25){
      if(path.loop)edit();
      else change('finalReturn','小火车沿原路退回。');
    }
    if(phase==='finalReturn'){
      d=Math.max(R.start,d-dt*12.4);soundtrack.travel(d);
      if(d<=R.start)edit();
    }
    if(phase==='finalOpen'&&t>=6.5)change('finalWhistle','轻点金色火车鸣笛。');
    if(phase==='finalPhoto'&&t>=8.4){unlocked=true;save();change('finalWon','大家到家了，玩具箱已打开。');}
    if(['finalRun','finalParade','boxRun'].includes(phase))drive(dt);
    const intro=phase==='finalIntro',open=phase==='finalOpen',parade=phase==='finalParade';
    const photo=phase==='finalPhoto',won=phase==='finalWon',ready=phase==='finalWhistle';
    const missing=phase==='finalMiss'&&path.loop;
    const golden=free?royal:open||ready||parade||photo||won;
    const progress=parade?clamp((d-R.start)/path.length):photo||won?1:0;
    plaza.visible=!free;garden.visible=free;
    tray.visible=build()||phase==='finalRun'||phase==='finalMiss'||phase==='finalReturn'||phase==='boxRun'||phase==='boxStopped'||intro&&t>7.06;
    shelf.forEach((item,i)=>{
      if(!item)return;
      item.obj.visible=tray.visible;
      if(intro){
        const u=step(7.06+i*0.23,1.64);
        item.obj.position.set(4.82*(1-u)+(i-3)*2.57*u,0.47+1.15*(1-u)+4.1*Math.sin(Math.PI*u),-6.34*(1-u)+tray.position.z*u);
        item.obj.scale.setScalar(0.89*u);
      }
    });
    const oldLoop=intro&&t<4.12;
    world.circle.visible=oldLoop;
    world.tracks.visible=world.board.visible=!oldLoop;
    const rise=intro?step(5.26,1.31):1;
    small.lid.position.y=1.91+rise*2.6;small.lid.rotation.z=-rise*0.79;
    small.body.visible=intro&&t<7.72;
    small.body.scale.setScalar(0.57*(intro?1-step(6.88,0.8):1));
    miniature.scale.setScalar(intro?step(6.28,2):1);
    bells.forEach(({arch},j)=>{
      const u=intro?step(5.57+j*1.43,1.72):1;
      arch.position.x=(j?8:-7)*u+(1-u)*(j?4.82:-6.72);
      arch.position.z=(j?-4.25:-5.35)*u+(1-u)*(j?-6.34:-2.88);
      arch.position.y=Math.sin(u*Math.PI)*2.4;arch.scale.setScalar(u);
    });
    gift.body.visible=!golden||open&&t<2.22;
    gift.body.scale.setScalar(open?1-step(1.31,0.89):1);
    const lift=open?step(0,0.84):0,slide=open?step(0.21,0.95):0;
    const shake=intro?Math.sin(t*16)*0.093*step(3.62,0.23)*(1-step(4.9,0.4)):0;
    gift.lid.position.set(3.56*slide,1.91+shake+lift*2.85,0);
    gift.lid.rotation.z=-slide*0.87;
    gift.lid.scale.setScalar(open?1-step(0.79,0.50):1);
    gift.bow.rotation.y=phase==='finalGift'?0.36*Math.sin(t*5):0;
    let pose=free?workshop:overview;
    if(intro)pose=blend(blend([-8,0.39,0.84,4.62,1.13],close,step(1.66,2.28)),overview,step(5.09,3.95));
    if(phase==='finalGift')pose=blend(overview,close,step(0,1.5));
    if(open)pose=blend(close,overview,step(0.23,2.54));
    if(ready)pose=blend(overview,station,step(0,1.61));
    if(parade){
      const p=path.sample(d-2.35);
      const near=[p.x,1.07,p.z,3.67,0.42];
      pose=blend(blend(station,overview,step(0,2.86)),near,ease((p.z-2.2)/2.2)*ease((p.x-0.26)/2.3)*ease((11.5-p.x)/3));
      pose=blend(pose,station,ease((progress-0.90)/0.086));
    }
    if(photo){
      pose=blend(blend(station,family,step(0.15,1.62)),portrait,step(4.35,2.51));
      if(t>=6.9)frame.hidden=false;
    }
    if(won)pose=portrait;
    focus(pose,progress);
    express.draw({path:path||R.trace([]),d,phase,t,clock,free,golden,progress,missing,demo});
    if(oldLoop){
      const a=-3.08*(1-step(0,2.42));
      express.ordinary.position.set(-8-3*Math.sin(a),0.271,0.95+3*Math.cos(a));
      express.ordinary.rotation.y=Math.PI-a;
    }
    if(free&&!path)express.ordinary.visible=express.cars[0].visible=false;
    if(free&&path&&drag?.moved&&drag.item.index===path.station){
      const loco=royal?express.cars[0]:express.ordinary;
      loco.position.copy(drag.item.obj.position);loco.position.y+=0.271;
    }
    world.animate(view,dt,clock,times,progress,missing,free);
    prompt();
    return !build()||!!drag||!!swing||demo>=0||Math.floor(clock*10)!==Math.floor((clock-dt)*10);
  }
  return {view,reset,skip,beginTrip,cancel,leave,tick};
}
