'use strict';

function createValleyGame({kit,root:level,canvas,camera,ray,point,vehicles,fox,seat,positionTrain,setState,statusText,goToSnow}) {
  const root=kit.group(level);
  const board=makeValley(kit,root);
  const {pieces,points,slots,markers,squirrel,stock,cargo,sockets,deck,bridgeX,bank}=board;
  const V=THREE.Vector3;
  const play=document.getElementById('depart');
  const guide=document.getElementById('guide');
  const start=-1.3, car=vehicles[1].body;
  const bridge=new V(bridgeX,0.9,bank-0.86);
  const dots=Array.from({length:7},()=>kit.blob(root,new THREE.MeshBasicMaterial({color:0xfff59d}),0,0,0,0.092,0.092,0.092,1));
  const items=['wood','gear'];
  const held=new Set();
  const reminder=makeBridgeHint(kit,root,stock);
  let needed=[],reminderLength,reminded;
  let phase,t,idle,action,chosen,path,distance,stop,duration,companion,taught,dirty,clock;
  let travelFrom,lastLever,lessonTime;
  function change(name,description){
    phase=name;
    t=0;
    dirty=true;
    setState(name);
    if(description)statusText.textContent=description;
  }
  function display(piece){
    if(piece.slot)piece.body.position.set(piece.slot.x,0,piece.slot.z);
    else piece.body.position.copy(piece.home);
    piece.body.scale.setScalar(piece.slot?1:0.88);
    piece.body.rotation.y=piece.turn*QUARTER;
    piece.ghost.visible=false;
    dirty=true;
  }
  function update(){
    path=board.route();
    canvas.dataset.placed=String(slots.filter(s=>s.piece).length);
    canvas.dataset.connected=String(path.complete);
    canvas.dataset.destination=path.dest;
    canvas.dataset.cargo=Array.from(held).join(',');
    for(const mark of markers)mark.visible=false;
    for(const slot of slots)if(!slot.piece||slot.piece===action?.piece)
      for(const mark of slot.markers)mark.visible=true;
    dirty=true;
  }
  function reset(withSquirrel=companion){
    held.clear();
    reminded=false;
    reminder.clear();
    clock=idle=0;
    companion=withSquirrel;
    squirrel.visible=companion;
    if(companion)canvas.dataset.companion='squirrel';
    else delete canvas.dataset.companion;
    action=chosen=null;
    taught=false;
    lessonTime=0;
    distance=start;
    for(const slot of slots)slot.piece=null;
    for(const p of pieces){
      p.turn=p.initial;
      p.slot=null;
      display(p);
    }
    for(const junction of points){
      junction.dir=1;
      junction.move(1);
    }
    update();
    for(const mark of markers)mark.visible=false;
    play.hidden=true;
    guide.setAttribute('hidden','');
    change('valleyIntro','火车来到了风车谷。修桥需要木板和齿轮。轻点可跳过。');
  }
  function ready(){
    idle=0;
    distance=start;
    change('dispatch','轻点红色手柄变道，轻点木轨旋转，拖动拼轨。点火车出发。');
    update();
  }
  let ascent;
  function leave(){
    if(!root.visible)ascent.show(false);
    root.visible=true;
  }
  function followBird(){
    cancel();
    reminder.clear();
    board.lamp.emissive.setScalar(0.35);
    deck.visible=true;
    deck.rotation.x=0;
    board.approach.visible=false;
    guide.setAttribute('hidden','');
    for(const marker of markers)marker.visible=false;
    for(const dot of dots)dot.visible=false;
    for(const type of items){
      sockets[type].visible=false;
      cargo[type].visible=false;
    }
    play.hidden=true;
    change('followBird','白鸟叼着红围巾飞向雪山。轻点跳过登山。');
  }
  function depart(){
    const u=ease((t-0.28)/1.72);
    const sample=d=>({x:bridgeX,z:bank-7.16-d,angle:QUARTER});
    positionTrain(3.12*u,sample,0);
    board.arrival(2.75+LEVEL_PAUSE+t,clock);
    board.sails.rotation.z=0.78-clock*0.41;
    const {bird,wings}=board;
    bird.position.add(new V(-2.28*u,1.86*u+1.12*Math.sin(u*Math.PI),-5.01*u));
    bird.rotation.y=0.26-1.39*ease(t/0.66);
    wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(1.23+(Math.sin(t*17)-1.23)*ease(t/0.37)));
    fox.position.copy(seat);
    if(companion)fox.position.add(new V(-0.22,0,0.33));
    fox.rotation.set(0,-0.74+2.53*ease(t/1.12),0);
    fox.pose({bow:0.43*ease(t/0.71),reach:0.41+0.45*Math.sin(t*7),wag:0.44*Math.sin(t*6)});
    squirrel.position.copy(seat).add(new V(0.24,0.1,-0.42));
    squirrel.rotation.y=-1.94+3.2*u;
    squirrel.pose(0.24+0.53*Math.sin(t*8));
    storyFocus(camera,new V(6.4,1+1.38*u,-9.58-5.12*u),1.68-0.08*u);
  }
  function skip(){
    if(phase==='followBird'||phase==='climb'){
      goToSnow(false);
      return true;
    }
    if(phase==='shortage'){
      back();
      return true;
    }
    if(phase!=='valleyIntro')return false;
    ready();
    return true;
  }
  function target(piece,p){
    return slots.find(s=>(!s.piece||s.piece===piece) && s.type===piece.type &&
      (s.type==='line'?piece.turn%2===0:piece.turn===s.turn) && separation(s,p)<1.23);
  }
  function place(piece,slot){
    if(piece.slot)piece.slot.piece=null;
    piece.slot=slot||null;
    if(slot)slot.piece=piece;
    chosen=null;
    display(piece);
    update();
    soundtrack.effect(slot?(path.complete?'ready':'place'):'drop');
  }
  function leverAt(e){
    const rect=canvas.getBoundingClientRect();
    function near(pos){
      pos.project(camera);
      return Math.hypot(rect.left+(1+pos.x)*rect.width/2-e.clientX,
        rect.top+(1-pos.y)*rect.height/2-e.clientY)<Math.max(25,rect.width*0.028);
    }
    return points.find(j=>ray.intersectObject(j.lever,true).length ||
      near(j.knob.getWorldPosition(new V())) || near(j.lever.position.clone().setY(0.42)));
  }
  function down(e){
    if(!level.visible||phase!=='dispatch'||action||e.button!==0)return;
    const p=point(e);
    if(!p)return;
    unlockAudio();
    idle=0;
    const junction=leverAt(e);
    if(junction){
      taught=true;
      lastLever=junction;
      chosen=null;
      junction.dir*=-1;
      soundtrack.effect('lever');
      update();
      return;
    }
    if(vehicles.some(v=>ray.intersectObject(v.body,true).length)){
      beginTrip();
      return;
    }
    const piece=pieces.find(a=>ray.intersectObject(a.body,true).length) ||
      pieces.find(a=>a.slot?separation(a.slot,p)<0.94:
        p.z>4.93 && Math.abs(a.home.x-p.x)<VALLEY.spacing/2);
    if(!piece){
      if(chosen){
        const slot=target(chosen,p);
        if(slot)place(chosen,slot);
      }
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    action={id:e.pointerId,piece,x:e.clientX,y:e.clientY,grab:piece.body.position.clone().sub(p)};
  }
  function move(e){
    if(!action||action.id!==e.pointerId)return;
    const p=point(e);
    if(!p)return;
    const {piece,grab}=action;
    if(!action.dragging){
      if(Math.hypot(e.clientX-action.x,e.clientY-action.y)<8)return;
      action.dragging=true;
      soundtrack.effect(action.piece.slot?'remove':'lift');
      chosen=null;
      update();
    }
    const x=clamp(p.x+grab.x,-11,11),z=clamp(p.z+grab.z,-10,7.8);
    piece.body.position.set(x,0.89,z);
    piece.body.scale.setScalar(1);
    action.tray=p.z>4.92;
    action.slot=action.tray?null:target(piece,{x,z})||target(piece,p);
    piece.ghost.visible=!!action.slot;
    if(action.slot){
      piece.ghost.position.set(action.slot.x,0.022,action.slot.z);
      piece.ghost.rotation.y=piece.turn*QUARTER;
    }
    dirty=true;
  }
  function up(e){
    if(!action||action.id!==e.pointerId)return;
    move(e);
    const {piece,dragging,slot,tray}=action;
    action=null;
    idle=0;
    if(dragging){
      place(piece,tray?null:slot||piece.slot);
    }else{
      piece.turn=(piece.turn+3)%4;
      place(piece,null);
      chosen=piece;
      soundtrack.effect('rotate');
    }
  }
  function cancel(e){
    if(!action||(e&&action.id!==e.pointerId))return;
    display(action.piece);
    action=null;
    update();
  }
  function beginTrip(){
    if(!level.visible||phase!=='dispatch'||action)return;
    unlockAudio();
    chosen=null;
    for(const j of points)j.move(j.dir);
    update();
    for(const mark of markers)mark.visible=false;
    travelFrom=start;
    stop=path.length-1.24;
    duration=Math.max(1.26,(stop-start)/3.17);
    change('outbound','火车出发了。');
  }
  function back(){
    reminder.clear();
    duration=phase==='shortage'?2.06:Math.max(1.06,(stop-start)/4.25);
    change('reverse','火车倒回道岔前。');
  }
  function arrive(){
    if(!path.complete){
      change('missing','这段铁路还没有接通。');
    }else if(path.dest==='bridge'){
      needed=items.filter(type=>!held.has(type));
      if(!needed.length){
        change('repair','木板和齿轮都到了，开始修桥！');
      }else{
        reminderLength=reminded?3:5.25;
        reminded=true;
        const names=needed.map(type=>type==='wood'?'木板':'齿轮').join('和');
        change('shortage','还需要'+names+'。轻点可跳过提示。');
        soundtrack.effect('helper');
      }
    }else if(held.has(path.dest)){
      change('repeat','这件材料已经装上车了。');
    }else{
      change('loading',path.dest==='wood'?'河狸把木板装上了车。':'从风车工坊装上齿轮。');
    }
  }
  function travel(){
    if(phase==='valleyIntro'){
      distance=start-2.75*(1-ease(t/1.83));
      if(t>=7.6)ready();
    }else if(phase==='outbound'||phase==='reverse'||phase==='overBridge'){
      const u=ease(t/duration);
      distance=phase==='reverse'?THREE.MathUtils.lerp(stop,start,u):THREE.MathUtils.lerp(travelFrom,stop,u);
      if(u<1)return;
      if(phase==='outbound')arrive();
      else if(phase==='reverse')ready();
      else if(t>=duration+LEVEL_PAUSE)followBird();
    }else if(phase==='loading'&&t>2.35){
      held.add(path.dest);
      canvas.dataset.cargo=Array.from(held).join(',');
      back();
    }else if((phase==='missing'||phase==='repeat')&&t>0.91)back();
    else if(phase==='shortage'&&t>=reminderLength)back();
    else if(phase==='repair'&&t>4.25){
      reminder.clear();
      travelFrom=stop;
      stop=path.length+7.16;
      duration=3.76;
      change('overBridge','桥修好了！');
    }
  }

  function frameStory(){
    const intro=phase==='valleyIntro', repair=phase==='repair';
    const built=phase==='overBridge';
    const collecting=phase==='loading', missing=phase==='shortage';
    const wave=Math.sin(clock*6);
    board.approach.visible=intro;
    board.tray.visible=!intro;
    for(const piece of pieces)piece.body.visible=!intro;
    board.sails.rotation.z=0.78-clock*0.41;
    board.arm.rotation.z=-0.46+wave*0.72;
    board.beaver.rotation.y=-0.38;
    board.beaver.position.y=0.055*Math.max(0,wave);
    board.lamp.emissive.setScalar(built?0.35:0);
    board.arrival(built?t-1.01:-1,clock);
    deck.visible=built||(repair&&t>1.28);
    deck.rotation.x=repair?1.23*(1-ease((t-1.32)/1.95)):0;
    const facing=car.rotation.y;
    const onCar=(x,y,z)=>new V(x,y,z).applyQuaternion(car.quaternion).add(seat);
    const seated=companion?onCar(-0.33,0,-0.22):seat;
    fox.position.copy(seated);
    fox.rotation.y=built?-0.74:-1.39+0.42*Math.cos(facing);
    fox.rotation.z=0;
    fox.pose({reach:built||collecting?0.48+0.7*wave:-1.2,
      bow:missing?-0.21:0,wag:built?0.6*wave:0,droop:missing?0.7:0});
    squirrel.position.copy(onCar(0.42,0.1,0.24));
    squirrel.rotation.y=-1.94;
    squirrel.pose(missing||built?0.57+0.5*wave:-0.44,0,0,0.16*wave);

    for(const type of items){
      const wood=type==='wood', item=cargo[type], from=stock[type], socket=sockets[type];
      const loading=collecting&&path.dest===type;
      const pick=loading?ease((t-0.43)/1.31):1;
      from.visible=!held.has(type)&&(!loading||pick===0);
      socket.visible=!built && (!repair||t<0.84) && (held.size===2||!held.has(type));
      socket.scale.setScalar((wood?0.98:0.92)*(1+0.08*wave));
      item.visible=(held.has(type)||loading&&pick>0)&&(!built||!wood);
      if(!item.visible)continue;
      const destination=wood?onCar(0,-0.02,-0.62):onCar(-0.1,0.32,0.64);
      item.position.lerpVectors(from.position,destination,pick);
      item.position.y+=1.25*Math.sin(pick*Math.PI);
      const carryScale=wood?0.82:0.68;
      item.scale.setScalar(THREE.MathUtils.lerp(from.scale.x,carryScale,pick));
      item.rotation.set(0,wood?facing*pick:0,0);
      if(repair||built){
        const u=built?1:ease((t-(wood?0.33:0.56))/1.14);
        item.position.lerp(socket.position,u);
        item.position.y+=1.3*Math.sin(u*Math.PI);
        if(wood){
          item.rotation.y=facing*(1-u);
          item.scale.setScalar(carryScale*(1-ease((t-1.23)/0.34)));
        }else{
          item.scale.setScalar(carryScale+0.32*u);
          item.rotation.z=repair?-QUARTER*ease((t-1.32)/1.95):-QUARTER;
        }
      }
    }
    if(intro){
      const focus=new V(0.8,1.2,2.9).lerp(bridge,ease((t-0.52)/1.41));
      focus.lerp(new V(-3.35,1.36,-5.7),ease((t-3.47)/1.61));
      storyFocus(camera,focus,1+1.04*ease(t/0.64)*(1-ease((t-5.95)/1.54)));
    }else if(collecting){
      storyFocus(camera,stock[path.dest].position,1+1.36*ease(t/0.46)*(1-ease((t-1.77)/0.57)));
    }else if(missing){
      showShortage(t*5.25/reminderLength);
    }else if(repair){
      storyFocus(camera,bridge,1+0.99*ease(t/0.6)*(1-ease((t-3.42)/0.72)));
      reminder.show(camera,fox,needed,t);
      fox.pose({reach:0.26,wag:0.83*Math.sin(11*t),bow:0.18});
    }else if(phase==='overBridge'){
      storyFocus(camera,new V(6.4,1,-9.58),1+0.68*ease((t-1.87)/1.83));
    }else storyFocus(camera);
  }
  // Use the same sequence for repeat visits, compressed to three seconds.
  function showShortage(age){
    const focus=bridge.clone().add(new V(-1.18,0,1.86));
    storyFocus(camera,focus,1+ease(age/0.6)*(1-ease((age-2.44)/0.76)));
    const lean=Math.sin(Math.PI*clamp(age/1.61));
    const slot=clamp((age-3.15)/2.1)*needed.length;
    const index=Math.min(needed.length-1,Math.floor(slot));
    const type=needed[index];
    const progress=slot-index;
    const aim=key=>{
      const p=stock[key].position;
      return Math.atan2(seat.z-p.z,p.x-seat.x)-Math.PI*2;
    };
    const angle=THREE.MathUtils.lerp(aim(needed[0]),aim(type),ease(progress*4));
    const turn=ease((age-2.63)/0.68)*(1-ease((age-4.93)/0.32));
    fox.position.x+=(companion?0.04:0.19)*lean;
    fox.position.z+=0.12*lean;
    fox.rotation.z=-0.19*lean;
    fox.rotation.y=THREE.MathUtils.lerp(-1.29+0.88*lean,angle,turn);
    fox.pose({tilt:0.39*lean,bow:-0.19*lean+0.15*turn,
      droop:0.56*(1-turn),reach:-1.05+turn,wag:turn*0.34*Math.sin(8*age)});
    if(companion){
      const stand=ease((age-2.21)/0.58)*(1-ease((age-4.88)/0.37));
      squirrel.position.y+=0.18*stand;
      squirrel.rotation.y=THREE.MathUtils.lerp(-1.94,angle,stand);
      squirrel.pose(-0.42+stand*(1.07+0.51*Math.sin(age*11)),0,0.1*stand,0.15*Math.sin(age*7));
    }
    reminder.show(camera,fox,needed,age);
    reminder.glow(type,progress);
  }

  function pin(element,position){
    const p=position.clone().project(camera);
    element.style.left=50*(p.x+1)+'%';
    element.style.top=50*(1-p.y)+'%';
  }
  function hints(dt){
    const interactive=phase==='dispatch'&&!action;
    play.hidden=!interactive;
    if(interactive)pin(play,new V(3.64,0.74,3.66));
    const teach=interactive&&!taught&&lessonTime<4.1;
    if(interactive)lessonTime+=dt;
    if(teach){
      const pos=points[0].knob.getWorldPosition(new V());
      pos.y+=0.3+0.22*Math.cos(5*idle);
      pin(guide,pos);
      guide.removeAttribute('hidden');
      guide.style.transform='translate(-25%,-21%) scale('+(0.9+0.1*Math.cos(5*idle))+')';
      guide.querySelector('.pulse').style.opacity='0.8';
    }else guide.setAttribute('hidden','');
    // Only illuminate the movable section, never a solution through the gaps.
    dots.forEach((dot,i)=>{
      dot.visible=interactive && idle<2.25 && taught;
      if(dot.visible){
        const p=lastLever.sample(lastLever.length*((idle*0.97+1-i*0.094)%1));
        dot.position.set(p.x,0.32,p.z);
      }
    });
    if(interactive && idle>12){
      const next=items.find(type=>!held.has(type));
      const focus=next?stock[next]:sockets.gear;
      const show=Math.max(0,Math.sin((idle-12)*3.25));
      fox.pose({reach:0.4+show,wag:show*0.62});
      fox.rotation.y=focus.position.x<seat.x?-2.62:-0.41;
      if(companion)squirrel.pose(0.15+show);
      if(next)focus.scale.setScalar((next==='gear'?1.07:1)+0.13*show);
    }else{
      stock.wood.scale.setScalar(1);
      stock.gear.scale.setScalar(1.07);
    }
  }
  function tick(dt){
    t+=dt;
    idle+=dt;
    clock+=dt;
    if(phase==='followBird'&&t>=2.13){
      ascent??=makeAscent(kit,level.parent,vehicles,fox,seat,positionTrain,board);
      root.visible=false;
      ascent.show(true);
      change('climb','小火车跟着白鸟爬上雪山，钻进隧道。轻点跳过。');
    }
    if(phase==='climb'){
      ascent.ride(Math.min(t,6.42),camera.aspect,companion);
      if(t>=6.42)goToSnow(true);
      return true;
    }
    travel();
    if(phase==='followBird'){
      depart();
      return true;
    }
    for(const junction of points){
      if(junction.slide!==junction.dir)junction.move(junction.slide+clamp(junction.dir-junction.slide,-dt*6,dt*6));
    }
    positionTrain(distance,path.sample,start);
    frameStory();
    hints(dt);
    const refresh=dirty || phase!=='dispatch' || idle<0.55 || Math.floor(clock*12)!==Math.floor((clock-dt)*12);
    dirty=false;
    return refresh;
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('pointercancel',cancel);
  play.addEventListener('click',beginTrip);
  return {reset,beginTrip,skip,cancel,tick,followBird,leave,view:()=>root.visible?camera:ascent.view};
}
