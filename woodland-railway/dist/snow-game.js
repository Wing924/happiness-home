'use strict';

function createSnowGame({kit,root,dusk,canvas,camera,ray,point,vehicles,fox,seat,positionTrain,setState,statusText}){
  const board=makeSnowScene(kit,root);
  const {pieces,slots,stops,tray,trayZ,spacing,joints,platformRails}=board;
  const pose=snowStory(board,camera,vehicles,fox,seat);
  const play=document.getElementById('depart'),rotate=document.getElementById('rotate');
  const V=THREE.Vector3;
  let phase,time,leg,clock,idle,companion,distance,action,selected,stop,duration,blocked;
  let helper,shake,hinted,dirty,fromTunnel;
  function change(name,text){
    phase=name;
    time=0;
    dirty=true;
    setState(name);
    if(text)statusText.textContent=text;
  }
  function aligned(piece){
    return piece.slot && (piece.turn-piece.slot.turn)%(piece.bend?4:2)===0;
  }
  function display(piece){
    if(piece.slot){
      const {x,z}=piece.slot.center;
      piece.body.position.set(x,aligned(piece)?0:0.54,z);
      piece.body.scale.setScalar(1);
    }else{
      piece.body.position.copy(piece.home);
      piece.body.scale.setScalar(0.89);
    }
    piece.body.rotation.y=piece.turn*QUARTER;
    piece.ghost.visible=false;
    dirty=true;
  }
  function update(){
    const gaps=slots.filter(s=>s.leg===leg && (!s.piece||!aligned(s.piece)||s.piece===action?.piece));
    blocked=gaps[0];
    for(const joint of joints)joint.visible=false;
    if(phase==='snowBuild')for(const slot of gaps)for(const joint of slot.joints)joint.visible=true;
    canvas.dataset.leg=String(leg+1);
    canvas.dataset.connected=String(!blocked);
    canvas.dataset.placed=String(pieces.filter(aligned).length);
    dirty=true;
  }
  function clearEmphasis(){
    if(helper){display(helper.slot.piece);helper=null;}
    if(shake){shake.rail.position.x=shake.x;shake=null;}
    delete canvas.dataset.helper;
    idle=0;
  }
  function reset(friend=companion,byTrain=false){
    companion=friend;
    fromTunnel=byTrain;
    if(companion)canvas.dataset.companion='squirrel';
    else delete canvas.dataset.companion;
    clearEmphasis();
    action=selected=null;
    clock=leg=0;
    hinted=false;
    distance=stops[0];
    for(const slot of slots)slot.piece=null;
    for(const piece of pieces){
      piece.slot=null;piece.turn=piece.initial;
      display(piece);
    }
    play.hidden=rotate.hidden=true;
    if(byTrain)change('snowArrival','小火车从山洞驶出，红屋顶就在眼前。');
    else footprints();
    update();
  }
  function footprints(){
    distance=stops[0];
    change('footprints','小狐狸回到空屋前，在雪地里发现了妈妈的脚印。轻点可跳过。');
  }
  function ready(stage){
    leg=stage;
    distance=stops[leg];
    idle=0;
    selected=null;
    change('snowBuild',['沿脚印前往瞭望站。','穿过雪松林，去湖对岸。','接妈妈回家。'][leg]);
    update();
  }
  function finish(){
    change('snowWon','小狐狸和妈妈一起回家了！');
  }
  function departAtDusk(){
    change('yardDusk','越过雪松林，看看山那边的兔子一家。');
  }
  function skip(){
    if(phase==='yardDusk'){location.hash='yard';return true;}
    if(phase==='snowArrival')footprints();
    else if(phase==='footprints')ready(0);
    else if(phase==='lookout')ready(1);
    else if(phase==='reunion')ready(2);
    else if(phase==='homecoming')finish();
    else return false;
    return true;
  }

  function closest(piece,p){
    let best=null,dist=1.4;
    for(const slot of slots){
      if(slot.bend!==piece.bend||slot.piece&&slot.piece!==piece)continue;
      const d=separation(slot.center,p);
      if(d<dist){best=slot;dist=d;}
    }
    return best;
  }
  function place(piece,slot,rotating=false){
    if(piece.slot)piece.slot.piece=null;
    piece.slot=slot;
    if(slot)slot.piece=piece;
    selected=slot&&!aligned(piece)?piece:null;
    display(piece);
    update();
    if(slot&&aligned(piece))soundtrack.effect(blocked?'place':'ready');
    else soundtrack.effect(rotating?'rotate':'drop');
  }
  function turn(piece){
    piece.turn=(piece.turn+3)%4;
    place(piece,piece.slot,true);
    if(!piece.slot)selected=piece;
  }
  function pick(p){
    return pieces.find(a=>ray.intersectObject(a.body,true).length) ||
      pieces.find(a=>a.slot?separation(a.slot.center,p)<1.1:
        p.z>trayZ-1.83 && Math.abs(a.home.x-p.x)<spacing/2);
  }
  function down(e){
    if(!root.visible||phase!=='snowBuild'||action||e.button!==0)return;
    const p=point(e);if(!p)return;
    unlockAudio();
    clearEmphasis();
    const piece=pick(p);
    const onTrain=vehicles.some(v=>ray.intersectObject(v.body,true).length);
    const support=platformRails.find(a=>ray.intersectObject(a.rail,true).length);
    if(!piece&&!onTrain&&!support){
      if(selected){
        const slot=closest(selected,p);
        if(slot)place(selected,slot);
      }
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    action={id:e.pointerId,x:e.clientX,y:e.clientY,piece,onTrain,support,
      grab:piece?.body.position.clone().sub(p)};
  }
  function rattle(rail){
    shake={...rail,age:0};
    soundtrack.effect('fixed');
  }
  function move(e){
    if(!action||action.id!==e.pointerId)return;
    if(!action.dragging){
      if(Math.hypot(e.clientX-action.x,e.clientY-action.y)<8)return;
      action.dragging=true;
      if(action.piece)soundtrack.effect(action.piece.slot?'remove':'lift');
      selected=null;
      if(!action.piece){
        const rail=action.support||platformRails.reduce((a,b)=>
          separation(a.center,seat)<separation(b.center,seat)?a:b);
        rattle(rail);
      }
      update();
    }
    const {piece,grab}=action;
    if(!piece)return;
    const p=point(e);if(!p)return;
    const x=clamp(p.x+grab.x,-10,10),z=clamp(p.z+grab.z,-10,7.8);
    piece.body.position.set(x,1.02,z);
    piece.body.scale.setScalar(1);
    action.tray=p.z>4.44&&Math.abs(p.x)<6.82;
    action.slot=action.tray?null:closest(piece,{x,z})||closest(piece,p);
    piece.ghost.visible=!!action.slot;
    if(action.slot){
      piece.ghost.rotation.y=piece.turn*QUARTER;
      piece.ghost.position.set(action.slot.center.x,0.025,action.slot.center.z);
    }
    dirty=true;
  }
  function up(e){
    if(!action||action.id!==e.pointerId)return;
    move(e);
    const {piece,slot,tray,dragging,onTrain,support}=action;
    action=null;
    idle=0;
    if(!piece){
      if(!dragging&&onTrain)beginTrip();
      else if(!dragging&&support)rattle(support);
    }else if(!dragging)turn(piece);
    else place(piece,tray?null:slot||piece.slot);
  }
  function cancel(e){
    if(e&&action?.id!==e.pointerId)return;
    clearEmphasis();
    if(!action)return;
    if(action.piece)display(action.piece);
    action=null;
    update();
  }
  function beginTrip(){
    if(!root.visible||phase!=='snowBuild'||action)return;
    unlockAudio();
    clearEmphasis();
    selected=null;
    stop=blocked?blocked.start-1.23:stops[leg+1];
    duration=Math.max(0.88,(stop-stops[leg])/3.13);
    change('snowRide','小火车出发了。');
    update();
  }
  function advance(){
    if(phase==='yardDusk'){
      dusk(0.22*ease(time/1.68));
      if(time>=1.7)location.hash='yard';
    }else if(phase==='snowArrival'&&time>=2.54)footprints();
    else if(phase==='footprints'&&time>=7.01)ready(0);
    else if(phase==='lookout'&&time>=11.18)ready(1);
    else if(phase==='reunion'&&time>=6.52)ready(2);
    else if(phase==='homecoming'&&time>=8.24)finish();
    else if(phase==='snowWon'&&time>=LEVEL_PAUSE)departAtDusk();
    else if(phase==='snowRide'){
      const u=ease(time/duration);
      distance=THREE.MathUtils.lerp(stops[leg],stop,u);
      if(u<1)return;
      if(blocked){
        change('snowPause','前面没有接通，退回车站。');
      }else{
        change(['lookout','reunion','homecoming'][leg],
          ['猫头鹰认出了妈妈。白鸟把合照送给正在雪地里寻找小狐狸的妈妈。','找到妈妈了！','回家啦，妈妈给小狐狸围上红围巾。'][leg]);
      }
    }else if(phase==='snowPause'&&time>0.81)change('snowBack');
    else if(phase==='snowBack'){
      const u=ease(time/Math.min(duration,2.71));
      distance=THREE.MathUtils.lerp(stop,stops[leg],u);
      if(u===1)ready(leg);
    }
  }
  function pin(element,p){
    p.project(camera);
    element.style.left=50*(p.x+1)+'%';
    element.style.top=50*(1-p.y)+'%';
  }
  function tick(dt){
    time+=dt;clock+=dt;
    advance();
    const building=phase==='snowBuild',interactive=building&&!action;
    if(interactive)idle+=dt;
    for(const joint of joints){
      if(joint.visible)joint.scale.setScalar(1.13+0.17*Math.sin(clock*3.6));
    }
    if(shake){
      shake.age+=dt;
      shake.rail.position.x=shake.x+0.095*Math.sin(43*shake.age)*(1-clamp(shake.age/0.48));
      if(shake.age>=0.48)shake=null;
    }
    if(interactive&&leg===1&&!hinted&&idle>=12){
      const old=slots.find(s=>s.leg===0&&s.bend&&s.piece);
      const spent=pieces.every(p=>!p.bend||p.slot);
      if(old&&spent&&slots.some(s=>s.leg===1&&s.bend&&!s.piece)){
        helper={slot:old,age:0};
        hinted=true;
        canvas.dataset.helper=companion?'squirrel':'bird';
        soundtrack.effect('helper');
      }
    }
    if(helper){
      helper.age+=dt;
      if(helper.age>4.93)clearEmphasis();
    }
    board.mill.rotation.z=0.77-clock*0.44;
    board.portal.visible=phase==='snowArrival';
    if(board.portal.visible){
      const left=1-clamp(time/2.51);
      positionTrain(-8.35*left*left,d=>({x:6.88,z:-3.7-d,angle:QUARTER}),0);
    }else positionTrain(distance,board.sample,stops[0]);
    pose(phase,time,leg,clock,companion,helper,fromTunnel);
    board.snowfall(dt,clock);
    const hideTray=phase==='lookout'&&time>0.64&&time<10.68;
    tray.visible=phase!=='yardDusk'&&!hideTray&&!board.portal.visible&&phase!=='footprints'&&phase!=='homecoming'&&phase!=='snowWon';
    for(const p of pieces)p.body.visible=tray.visible||!!p.slot;
    play.hidden=!interactive;
    if(interactive){
      const p=vehicles[0].body.position.clone();
      p.x+=[-1.71,-1.71,0.15][leg];
      p.z+=[0.34,1.45,1.23][leg];
      pin(play,p);
    }
    rotate.hidden=!interactive||!selected?.slot;
    if(!rotate.hidden){
      const p=selected.body.position.clone();p.y+=1.58;
      rotate.style.transform='translate(-50%,-50%)';
      pin(rotate,p);
    }
    const refresh=dirty||!building||!!helper||!!shake||Math.floor(clock*8)!==Math.floor((clock-dt)*8);
    dirty=false;
    return refresh;
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  play.addEventListener('click',beginTrip);
  rotate.addEventListener('click',()=>{
    if(root.visible&&phase==='snowBuild'&&selected&&!action){
      clearEmphasis();turn(selected);
    }
  });
  return {reset,beginTrip,cancel,skip,tick,departAtDusk};
}
