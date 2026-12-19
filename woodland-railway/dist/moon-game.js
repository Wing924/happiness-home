'use strict';

function createMountainGame({summit=null,kit,root,canvas,camera,ray,point,vehicles,fox,positionTrain,setState,replay,statusText,sun}){
  const world=summit||makeMoonStation(kit,root);
  const {coupling,pieces,tray,spacing,locked,marker,preview,joint,stops,sockets,barrier,sparks,weather,gift,light,lamp,bird,wings,scarf,squirrel}=world;
  const layoutRules=summit?starRail:moonRail;
  const {centers,stock,board,at,spin,fit,editable,trace}=layoutRules;
  const depart=document.getElementById('depart'),guide=document.getElementById('guide');
  const undo=document.getElementById('undo'),restart=document.getElementById('restart');
  const V=THREE.Vector3,view=camera.clone(),history=[];
  view.clearViewOffset();
  const start=-1.68;
  let phase,t,clock,friend,drag,selected,quiet,shake,tiles,trip,distance,lights,trigger,stop,flash;
  const step=(time,begin,len)=>ease((time-begin)/len);
  const active=()=>root.visible&&phase===(summit?'starPlay':'moonPlay');
  const boardView=summit?[-0.96,0.3,0.45,12.52,-0.179]:[-0.87,0.36,0.47,12.45,-0.283];
  function focus(x,y,z,size,tilt=0){
    const aspect=view.aspect=camera.aspect;
    const angle=Math.atan2(27,20.2)-tilt*0.699;
    const radius=33.72+Math.max(0,size-8)*3;
    view.position.set(x,y+radius*Math.sin(angle),z+radius*Math.cos(angle));
    view.lookAt(x,y,z);
    view.fov=THREE.MathUtils.radToDeg(2*Math.atan(size*Math.max(1,1.33/aspect)/radius));
    view.updateProjectionMatrix();
    view.updateMatrixWorld();
    sun.position.set(x-7,16,z+7);
    sun.target.position.set(x,0,z);
  }
  function blend(a,b,u){
    focus(...a.map((v,i)=>v+(b[i]-v)*u));
  }
  function pin(el,p){
    p.project(view);
    el.style.left=(50+50*p.x)+'%';
    el.style.top=(50-50*p.y)+'%';
  }
  function dismiss(){
    quiet=0;
    guide.setAttribute('hidden','');
    marker.visible=false;
    for(const p of preview)p.visible=false;
    if(shake)shake.rail.position.x=shake.x;
    shake=null;
    delete canvas.dataset.helper;
  }
  function ui(){
    undo.hidden=restart.hidden=!active();
    undo.disabled=!history.length;
    replay.hidden=true;
    depart.hidden=!active()||!!drag;
    canvas.dataset.connected=String(trip.gate);
    canvas.dataset.placed=pieces.filter(p=>p.cell>=0).length;
    if(!summit)canvas.dataset.lights=lights;
    canvas.dataset.moves=history.length;
  }
  function change(name,text){
    phase=name;t=0;dismiss();setState(name);
    statusText.textContent=text;
    ui();
  }
  function pose(body,type,x,y,z,scale=1){
    body.position.set(x,y,z);
    body.scale.setScalar(scale);
    body.rotation.y=type===7?0:(type>=2?type-2:type)*QUARTER;
  }
  function display(p){
    if(p.cell>=0){
      const {x,z}=centers[p.cell];
      pose(p.body,p.type,x,0,z);
    }else{
      const {x,y,z}=p.home;
      if(p.type===7){pose(p.body,p.type,x,y,z,0.61);return;}
      const bend=p.type>=2,k=bend?0.657:p.type===1?0.6:0.47;
      const shift=bend?0.418:0,a=(p.type-2)*QUARTER;
      pose(p.body,p.type,x-shift*(Math.cos(a)-Math.sin(a)),y,z+shift*(Math.cos(a)+Math.sin(a)),k);
    }
  }
  function layout(){
    tiles=board();
    for(const p of pieces){
      if(p.cell>=0)tiles[p.cell]=p.type;
      display(p);
    }
    trip=trace(tiles);
    const end=trip.sample(trip.length);
    joint.position.set(end.x,end.y,end.z);joint.rotation.y=end.angle;
    ui();
  }
  function ready(){
    lights=trigger=0;distance=start;selected=null;
    if(summit){chapter.reset();change('starPlay','把道岔放进铜环，借助弹簧车挡，让星星灯先到吊爪下面。');return;}
    change('moonPlay','拖动木轨铺路，轻点旋转。让火车一次经过月牙站和雪花站，再驶向山门。');
  }
  function reset(companion,skipIntro=false){
    cancel();dismiss();
    friend=companion;
    if(friend)canvas.dataset.companion='squirrel';
    history.length=0;
    clock=lights=trigger=0;distance=start;
    selected=null;flash=0;
    for(const p of pieces){p.type=stock[p.index];p.cell=-1;}
    layout();
    if(skipIntro)ready();
    else if(summit){chapter.reset();change('starIntro','山顶的星星还没有亮。白鸟请小狐狸看看山下。轻点跳过。');}
    else change('moonIntro','白鸟飞过山门，去找月牙灯和雪花灯。轻点跳过。');
  }
  function leave(){
    cancel();dismiss();
    if(summit)chapter.reset();
    undo.hidden=restart.hidden=depart.hidden=replay.hidden=true;
    fox.scale.setScalar(1);fox.rotation.set(0,0,0);
    for(const v of vehicles)v.body.rotation.set(0,0,0,'XYZ');
  }
  function won(){
    change('moonWon','两盏灯都亮了！火车到了山脚，星星灯还要送到山顶。');
  }
  function skip(){
    if(summit)return chapter.skip(phase);
    if(phase==='moonIntro'||phase==='moonBack'||phase==='moonBlocked')ready();
    else if(phase==='moonExit')won();
    else return false;
    return true;
  }
  function beginTrip(){
    if(!active()||drag)return;
    selected=null;
    if(summit){chapter.depart(trip);return;}
    stop=trip.length+(trip.gate?0.18:-1.38);
    change('moonRide','小火车出发了。');
  }
  function commit(piece,cell,type){
    selected=null;dismiss();
    if(piece.cell===cell&&piece.type===type){display(piece);return;}
    history.push({piece,cell:piece.cell,type:piece.type});
    const spinOnly=cell===piece.cell;
    piece.cell=cell;piece.type=type;
    layout();
    soundtrack.effect(spinOnly?'rotate':cell<0?'remove':trip.gate?'ready':'place');
  }
  function target(piece,i){
    if(!editable(i)||summit&&!starRail.accepts(i,piece.type)||tiles[i]>=0&&i!==piece.cell)return null;
    if(i===piece.cell)return {cell:i,type:piece.type};
    const rest=tiles.slice();
    if(piece.cell>=0)rest[piece.cell]=-1;
    return {cell:i,type:fit(rest,i,piece.type)};
  }
  function mark(i){
    const {x,z}=centers[i];
    marker.position.set(x,0.1,z);marker.visible=true;
  }
  function down(e){
    if(!active()||drag||e.button!==0)return;
    const p=point(e,view);if(!p)return;
    unlockAudio();dismiss();
    const i=at(p.x,p.z);
    const piece=pieces.find(a=>a.cell>=0?a.cell===i:
      Math.abs(p.z-tray.position.z)<1.84&&Math.abs(p.x-a.home.x)<spacing/2);
    if(!piece){
      if(vehicles.some(v=>ray.intersectObject(v.body,true).length)){beginTrip();return;}
      const hit=locked.find(k=>ray.intersectObject(k.rail,true).length)||locked.find(k=>k.i===i);
      if(hit){shake={...hit,age:0};soundtrack.effect('fixed');return;}
      const to=selected&&target(selected,i);
      if(to)commit(selected,i,to.type);
      else selected=null;
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drag={piece,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    ui();
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    const p=point(e,view);if(!p)return;
    if(!drag.moved)soundtrack.effect('lift');
    drag.moved=true;selected=null;dismiss();
    const a=drag.piece,to=drag.to=target(a,at(p.x,p.z));
    drag.back=p.z>8.01;
    if(to){
      const c=centers[to.cell],ghost=preview[to.type===7?2:+(to.type>=2)];
      mark(to.cell);ghost.visible=true;
      pose(ghost,to.type,c.x,0.034,c.z);
      pose(a.body,to.type,c.x,0.74,c.z);
    }else{
      pose(a.body,a.type,p.x,!summit&&Math.abs(p.z-centers[12].z)<2.99&&Math.abs(p.x)<7.4?5.1:1,p.z,0.84);
    }
  }
  function up(e){
    if(!drag||drag.id!==e.pointerId)return;
    move(e);
    const {piece,moved,to,back}=drag;
    drag=null;dismiss();ui();
    if(moved){
      if(to)commit(piece,to.cell,to.type);
      else if(back)commit(piece,-1,piece.type);
      else display(piece);
    }else if(piece.type===7){
      if(piece.cell<0)selected=piece;
      else chapter.showSwitch();
      soundtrack.effect('lever');
    }else if(piece.cell>=0||selected===piece){
      commit(piece,piece.cell,spin(piece.type));
      if(piece.cell<0)selected=piece;
    }else{
      selected=piece;soundtrack.effect('lift');
    }
  }
  function cancel(e){
    if(!drag||e&&drag.id!==e.pointerId)return;
    const {piece,id}=drag;drag=null;
    display(piece);dismiss();ui();
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  undo.addEventListener('click',()=>{
    if(!active()||!history.length)return;
    cancel();dismiss();selected=null;
    const {piece,type,cell}=history.pop();
    piece.type=type;piece.cell=cell;
    layout();soundtrack.effect('remove');
  });
  restart.addEventListener('click',()=>{
    if(active()){reset(friend,true);soundtrack.effect('remove');}
  });
  depart.addEventListener('click',beginTrip);

  function train(d,sample=trip.sample){
    const [loco,wagon]=vehicles;
    // Allow the drawbar to extend through tight curves and concave changes
    // of grade, where the inside corners of the two cars would otherwise meet.
    const pitch=s=>Math.asin(clamp((sample(s+0.65).y-sample(s-0.65).y)/1.3,-1,1));
    const bend=sample(d).angle-sample(d+wagon.offset).angle;
    const climb=pitch(d)-pitch(d+wagon.offset-0.26);
    const slack=0.62*step(Math.abs(Math.sin(bend/2)),0,0.54)+1.08*step(climb,0,0.85);
    positionTrain(d,s=>sample(s<d-1?s-slack:s),0);
    function lift(s,p){
      if(!p.y)return 0;
      const sin=(sample(s+0.04).y-sample(s-0.04).y)/0.08;
      return p.y+0.285*(1/Math.sqrt(1-sin*sin)-1);
    }
    for(const v of vehicles){
      const m=d+v.offset-(v===wagon?slack:0);
      const a=sample(m-v.half),b=sample(m+v.half);
      const ay=lift(m-v.half,a),by=lift(m+v.half,b);
      v.axles[0].position.y+=ay;v.axles[1].position.y+=by;
      v.body.position.y+=(ay+by)/2;
      v.body.rotation.order='YXZ';
      v.body.rotation.z=Math.atan2(by-ay,Math.hypot(b.x-a.x,b.z-a.z));
    }
    for(const axle of wagon.axles)axle.rotation.z+=slack/0.285;
    const front=new V(-1.03,0.09,0).applyQuaternion(loco.body.quaternion).add(loco.body.position);
    const rear=new V(0.64,0.09,0).applyQuaternion(wagon.body.quaternion).add(wagon.body.position);
    coupling.position.lerpVectors(front,rear,0.5);
    coupling.scale.z=front.distanceTo(rear);
    coupling.lookAt(front);
    function mount(o,v,x,y,z=0){
      o.position.set(x,y,z).applyQuaternion(v.body.quaternion).add(v.body.position);
      o.quaternion.copy(v.body.quaternion);
    }
    mount(fox,wagon,0,0.285);
    fox.rotateY(-0.88-0.17*Math.sin(clock*2));
    fox.scale.setScalar(0.74);
    fox.pose({reach:-1.01,wag:0.17*Math.sin(clock*7),tailTurn:0.56});
    fox.paw.rotation.y=-1.15;
    mount(scarf,wagon,0,0.819);
    scarf.quaternion.copy(fox.quaternion);scarf.scale.copy(fox.scale);
    mount(squirrel,loco,-0.68,1.68);
    squirrel.visible=friend;
    squirrel.scale.setScalar(0.61);
    squirrel.rotateY(-0.68);
    squirrel.pose(-0.42,0,0.07*Math.sin(clock*4),0.15*Math.sin(clock*7));
    mount(gift,wagon,-0.52,0.682,0.564);
    gift.rotation.set(-0.64,0,0.067*Math.sin(clock*5));
    mount(lamp,loco,1.255,0.208);
    lamp.scale.setScalar(0.61);
    light.position.copy(gift.position);light.position.y+=1.39;
    light.intensity=7+0.73*Math.sin(clock*4);
  }
  const peak=new V(9.81,2.74,-14.24),gate=new V(11.8,2.34,-4.07);
  const roof=new V(-9.03,2.87,-10.64);
  const perches=stops?.map(s=>s.point.clone().add(new V(0,0.8,-0.38)));
  function fly(from,to,u,h){
    bird.position.lerpVectors(from,to,u);
    bird.position.y+=Math.sin(u*Math.PI)*h;
    bird.rotation.y=from===to?-0.72:Math.atan2(to.z-from.z,from.x-to.x);
    wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(u>0&&u<1?Math.sin(clock*18):1.22));
  }
  function intro(){
    const roll=step(t,0,2.93),pan=step(t,2.1,2.22),down=step(t,4.61,1.72);
    const z=centers[15].z,d=start-6.08*(1-roll);
    train(d);
    const summit=[10.13,3.7,-14.58,6.66,0.865],close=[11.8,0.97,centers[9].z,4.07,0.16];
    if(t<6.33){
      fly(peak,gate,down,2.41);
      if(t<4.61){
        const a=[d-11.25,1,z,4.28,0.18];
        blend(a,summit.map((v,i)=>i===3?v+8.72*Math.sin(Math.PI*pan):v),pan);
      }else blend(summit,close,down);
    }else{
      const first=step(t,6.41,1.36),second=step(t,8.29,1.93),land=step(t,10.61,1.41);
      if(t<8.29)fly(gate,perches[1],first,1.98);
      else if(t<10.61)fly(perches[1],perches[0],second,4.91);
      else fly(perches[0],roof,land,2.13);
      const reveal=step(t,6.34,2.16);
      blend(close,boardView,reveal);
    }
  }
  function exit(){
    const age=phase==='moonWon'?9:t;
    const go=step(age,0,3.25),look=step(age,3.26,2.76);
    train(stop+6.23*go);
    const high=new V(13.37,3.19,-8.17);
    if(age<3.71)fly(roof,high,step(age,0,3.71),4.21);
    else fly(high,peak,step(age,3.71,2.44),2.5);
    const mid=[15.13,1.12,centers[9].z,4.46,0.26];
    if(age<3.26)blend(rideView(),mid,go);
    else blend(mid,[12.69,2.85,-9.29,7.92,1],look);
  }
  function lightSignals(){
    const onTour=phase==='moonIntro';
    const seek=phase==='moonBlocked'&&trip.gate;
    const open=lights===3;
    barrier.rotation.x=open?-1.51*step(clock-flash,0.84,0.69):0;
    for(let i=0;i<2;i++){
      const lit=!!(lights&(1<<i));
      const age=clock-flash,arriving=lit&&trip.events[trigger-1]?.index===i;
      const beam=lit?(arriving?step(age,0,0.24):1):0;
      const socket=lit?(arriving?step(age,0.68,0.27):1):0;
      const pulse=(Math.sin(clock*5.35)+1)*0.5;
      const tour=onTour&&t>5.2&&t<11.6&&(t<6.8||(i===1?t<9.19:t>=9.19));
      const missing=seek&&!lit;
      const hint=!lit&&(missing||tour)?0.25+0.7*pulse:0;
      stops[i].glass.emissiveIntensity=0.19+1.73*beam+0.1*pulse+hint;
      sockets[i].glass.emissiveIntensity=0.19+1.73*socket+0.1*pulse+hint;
      stops[i].halo.material.opacity=beam*0.92+hint;
      sockets[i].halo.material.opacity=socket*0.82+hint;
      // Send light to the gate on arrival, or back to a missed station.
      const travel=missing?(t-0.6-i*0.42)/1.27:arriving?(age-0.07)/0.76:-1;
      sparks[i].forEach((part,j)=>{
        const time=travel-j*0.043;
        part.visible=time>0&&time<1;
        if(!part.visible)return;
        const u=ease(missing?1-time:time);
        part.position.lerpVectors(stops[i].point,sockets[i].point,u);
        part.position.y+=2.28*Math.sin(Math.PI*u);
      });
    }
  }
  function rideView(){
    const p=trip.sample(distance);
    const near=Math.max(0,1-Math.hypot(p.x,p.z-centers[12].z)/7);
    const north=step(-p.z,1.6,4.2);
    return [p.x*0.48-0.43+1.48*north,p.y*0.43+0.66,p.z*0.54,9.77-1.86*near+0.96*north,0.05+near*0.35];
  }
  function ride(dt){
    if(phase==='moonRide'){
      const next=trip.events[trigger];
      const speed=4.76*(trigger?0.45+0.55*step(clock-flash,0.65,0.61):1);
      distance=Math.min(stop,distance+speed*dt);
      if(next&&distance>=next.distance){
        trigger++;lights|=1<<next.index;flash=clock;
        soundtrack.effect('moonLight');ui();
      }
      if(distance>=stop){
        if(trip.win)change('moonExit','山门开了！火车向天文台出发。');
        else{
          change('moonBlocked',trip.gate?'还有灯没有点亮。':'前面的木轨还没有接通。');
          soundtrack.effect('fixed');
        }
      }
    }else if(phase==='moonBlocked'){
      if(t>(trip.gate?2.88:1.35))change('moonBack','小火车退回起点。');
    }else if(phase==='moonBack'){
      distance=stop+(start-stop)*step(t,0,0.85+(stop-start)/10.5);
      if(distance<=start+0.001)ready();
    }
    train(distance);
    fly(roof,roof,0,0);
    const zoom=step(distance,start,6);
    const back=phase==='moonBack'?0:phase==='moonBlocked'?1-step(t,0,0.87):1;
    blend(boardView,rideView(),zoom*back);
  }
  const chapter=summit?createStarStory({world,canvas,fox,vehicles,focus,blend,boardView,train,fly,change,ready,mark}):null;
  function play(dt){
    focus(...boardView);
    fly(roof,roof,0,0);
    train(start);
    pin(depart,new V(-12.72,0.48,7.96));
    if(shake){
      shake.age+=dt;
      shake.rail.position.x=shake.x+0.118*Math.sin(shake.age*33)*(1-step(shake.age,0,0.42));
      if(shake.age>=0.42)shake=null;
    }
    for(const p of pieces){
      if(p.cell<0&&p!==drag?.piece)p.body.position.y=p.home.y+(selected===p?0.44+0.08*Math.sin(clock*5):0);
    }
    if(summit){
      if(!drag)quiet+=dt;
      chapter.play(dt,clock,quiet,selected,drag,tiles,trip);
      return;
    }
    if(drag)return;
    quiet+=dt;
    if(!history.length&&quiet>6&&!selected){
      const u=(quiet-6)%3.16;
      const from=pieces[0].home,to=centers[10];
      const hand=from.clone().lerp(new V(to.x,0.19,to.z),step(u,0.37,1.31));
      pin(guide,hand);
      guide.removeAttribute('hidden');
      guide.style.transform='translate(-25%,-21%)';
      guide.querySelector('.pulse').style.opacity=String(1-step(u,1.64,0.52));
      canvas.dataset.helper='drag';
      if(u>2.07)dismiss();
    }else if(quiet>24){
      // Show the two levels of the crossing, never the solution.
      const u=quiet-24,z=centers[12].z;
      const west=new V(-5.8,1.3,z),east=new V(5.8,1.3,z);
      const south=new V(0,0.67,z+2.48),north=new V(0,0.67,z-2.48);
      if(u<1.48)fly(roof,west,step(u,0,1.48),2.72);
      else if(u<4.62)fly(west,east,step(u,1.48,3.14),4.21);
      else if(u<5.95)fly(east,south,step(u,4.62,1.33),2.5);
      else if(u<7.77)fly(south,north,step(u,5.95,1.82),0.42);
      else fly(north,roof,step(u,7.77,1.72),2.24);
      canvas.dataset.helper='bridge';
      if(quiet>=9.49+24)dismiss();
    }
  }
  function tick(dt){
    t+=dt;clock+=dt;
    if(summit){
      if(phase==='starWon'&&t>=LEVEL_PAUSE)location.hash='pass';
      if(active())play(dt);
      else chapter.tick(dt,phase,t,clock,trip);
      world.sky(view,clock);
      return !active()||!!drag||!!shake||t<0.48||Math.floor(clock*10)!==Math.floor((clock-dt)*10);
    }
    if(phase==='moonWon'&&t>=LEVEL_PAUSE)location.hash='star';
    if(phase==='moonIntro'&&t>=12.06)ready();
    if(phase==='moonExit'&&t>=7.18)won();
    tray.visible=phase!=='moonExit'&&phase!=='moonWon';
    if(phase==='moonIntro')intro();
    else if(phase==='moonExit'||phase==='moonWon')exit();
    else if(active())play(dt);
    else ride(dt);
    const blocked=phase==='moonBlocked'&&!trip.gate;
    if(blocked&&editable(trip.gap))mark(trip.gap);
    joint.visible=!trip.gate&&(active()||blocked);
    joint.scale.setScalar(1+0.18*Math.sin(clock*6));
    lightSignals();weather(dt,clock);
    return !active()||!!drag||!!shake||t<0.48||Math.floor(clock*9)!==Math.floor((clock-dt)*9);
  }
  return {view,reset,skip,cancel,leave,beginTrip,tick};
}
