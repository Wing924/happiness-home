'use strict';

function createPassingGame({kit,root,summit,summitStage,canvas,camera,ray,point,vehicles,fox,setState,statusText,sun}){
  const V=THREE.Vector3,view=camera.clone(),station=kit.group(root);
  view.clearViewOffset();
  const world=makePassingStation(kit,station,summit);
  const {freight,crew,levers,pieces,ghost,sockets,tray,rods,headlights,cottages,circle}=world;
  const {slots,line,loop,start,park,plaza}=passRail;
  const {village}=summit;
  const step=(t,at,duration)=>ease((t-at)/duration);
  const overview=[2.91,0.51,-1.74,15.36,0.859];
  const button=id=>document.getElementById(id);
  const journey=button('journey');
  const mask=button('scope'),undo=button('undo'),restart=button('restart'),again=button('again');
  const go=[button('localGo'),button('freightGo')],history=[];
  let state,phase,trip,t,clock,quiet,selected,drag,friend,notice;
  const active=()=>root.visible&&phase==='passPlay';
  const cargo=makePassCargo(kit,root,station,summit,world,vehicles);
  const actions=createCargoActions({cargo,view,canvas,fox,crew,change,phase:()=>root.visible?phase:'',done(){
    remember();state.stage=1;ready();soundtrack.effect('ready');
  }});
  function focus(x,y,z,size,angle){
    view.aspect=camera.aspect;
    const radius=36+Math.max(0,size-7)*2.75;
    view.position.set(x,y+radius*Math.sin(angle),z+radius*Math.cos(angle));
    view.lookAt(x,y,z);
    view.fov=THREE.MathUtils.radToDeg(2*Math.atan(size*Math.max(1,1.33/view.aspect)/radius));
    view.updateProjectionMatrix();view.updateMatrixWorld();
    sun.position.set(x-7,16,z+7);sun.target.position.set(x,0,z);
  }
  function blend(a,b,u){focus(...a.map((v,i)=>v+(b[i]-v)*u));}
  function pin(el,x,z,y=0.25){
    const p=new V(x,y,z).project(view);
    el.style.left=(50+50*p.x)+'%';el.style.top=(50-50*p.y)+'%';
  }
  function ui(){
    const play=active();
    undo.hidden=restart.hidden=!play;
    undo.disabled=!history.length;
    again.hidden=true;
    go[0].hidden=!play||!!drag;
    go[1].hidden=go[0].hidden||state.stage===2;
    canvas.dataset.placed=state.tiles.filter(i=>i>=0).length;
    canvas.dataset.signals=state.levers.map(Number).join('');
    canvas.dataset.waiting=['both','parked','clear'][state.stage];
    canvas.dataset.moves=history.length;
    canvas.dataset.cargo=phase==='passWon'?'fitted':phase==='passFit'||phase==='passSnap'?'loose':state.stage?'aboard':'depot';
    go[0].setAttribute('aria-label',state.stage?'小狐狸向右去圣诞树广场':'小狐狸去钟楼装弯轨');
    for(const el of [go[0],journey.children[0]]){
      el.querySelector('use').setAttribute('href',state.stage?'#firMark':'#curveMark');
    }
  }
  function change(name,text){
    phase=name;t=quiet=0;notice=null;selected=null;
    ghost.visible=false;delete canvas.dataset.helper;
    journey.hidden=true;
    statusText.textContent=text;setState(name);ui();
  }
  function ready(){
    mask.hidden=true;
    change('passPlay',['小狐狸去钟楼装弯轨，礼物列车要去左边的木屋。','弯轨装好啦，先让礼物列车通过。','把弯轨送到右边的圣诞树广场。'][state.stage]);
  }
  // The telescope and the board show the same tree, family and toy loop.
  function mountPlaza(atStation){
    const parent=atStation?station:village.root;
    if(village.plaza.parent!==parent){
      parent.add(village.plaza);
      village.plaza.position.set(atStation?plaza.x:0,0,atStation?plaza.z:0);
    }
  }
  function reset(companion,skipIntro=false){
    cancel();actions.reset();mountPlaza(false);circle.visible=false;friend=companion;clock=0;history.length=0;state=passRail.initial();trip=null;
    if(friend)canvas.dataset.companion='squirrel';
    for(const l of levers)l.value=0;
    summit.tray.visible=summit.gift.visible=summit.joint.visible=summit.marker.visible=false;
    summit.pieces.forEach(p=>p.body.visible=false);
    summit.ridge.visible=true;summit.illuminate(1);summit.hoist(2.28,0,1);
    summit.scope.rotation.z=-0.57;summit.light.intensity=0;
    summit.freight.position.set(-5.1,0,-9.83);
    if(skipIntro)ready();
    else change('passIntro','山下在等小狐狸，另一列车要去送礼物。');
  }
  function leave(){
    cancel();actions.reset();mountPlaza(false);delete canvas.dataset.cargo;journey.hidden=mask.hidden=true;circle.visible=world.balcony.visible=false;
    summit.tray.visible=summit.gift.visible=true;
    summit.pieces.forEach(p=>p.body.visible=true);
    summit.village.root.visible=false;
    undo.hidden=restart.hidden=again.hidden=go[0].hidden=go[1].hidden=true;
    fox.scale.setScalar(1);fox.rotation.set(0,0,0);
    for(const v of vehicles)v.body.rotation.set(0,0,0,'XYZ');
  }
  function skip(){
    if(phase==='passIntro'){cargo.family(false);circle.visible=false;ready();}
    else if(['passBlock','passBack','passDelivery'].includes(phase))ready();
    else if(phase==='passFinal')change('passFit','把弯轨拼到圆圈的缺口。');
    else return false;
    return true;
  }
  function remember(){
    history.push({stage:state.stage,levers:state.levers.slice(),tiles:state.tiles.slice()});
  }
  function beginTrip(long=state.stage===1){
    if(!active()||drag||long&&state.stage===2)return;
    unlockAudio();trip=passRail.route(state,long);
    change('passRide',long?'礼物列车出发了。':'小狐狸出发了。');
    soundtrack.effect(long?'lowHorn':'highHorn');
  }
  function place(index,dest){
    selected=null;
    if(state.tiles[index]===dest||dest>=0&&state.tiles.includes(dest))return;
    remember();state.tiles[index]=dest;ui();
    soundtrack.effect(dest<0?'remove':'place');
  }
  function cancel(e){
    actions.cancel(e);
    if(!drag||e&&e.pointerId!==drag.id)return;
    const {id}=drag;drag=null;selected=null;ghost.visible=false;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    ui();
  }
  function slotAt(p){
    return slots.findIndex(s=>Math.abs(p.x-s.x)<1.52&&Math.abs(p.z-s.z)<1.27);
  }
  function down(e){
    if(!active()||drag||e.button!==0)return;
    unlockAudio();quiet=0;delete canvas.dataset.helper;
    const p=point(e,view);if(!p)return;
    const slot=slotAt(p),atTray=Math.abs(p.z-tray.position.z)<1.78&&Math.abs(p.x)<4.39;
    const index=pieces.findIndex(({body,home},j)=>ray.intersectObject(body,true).length||
      (state.tiles[j]>=0?slot===state.tiles[j]:atTray&&Math.abs(p.x-home.x)<1.82));
    if(index>=0){
      drag={index,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
      canvas.setPointerCapture(e.pointerId);ui();return;
    }
    if(selected!=null&&(slot>=0||atTray)){place(selected,atTray?-1:slot);return;}
    selected=null;
    const lever=levers.findIndex(l=>ray.intersectObject(l.lever,true).length||
      Math.abs(p.x-l.x)<1.31&&Math.abs(p.z-l.z+0.4)<1.55);
    if(lever>=0){
      remember();state.levers[lever]=!state.levers[lever];
      soundtrack.effect('lever');ui();return;
    }
    for(const [j,cars] of [vehicles,freight].entries()){
      if(j&&state.stage===2)continue;
      if(cars.some(v=>ray.intersectObject(v.body,true).length||
        Math.hypot(p.x-v.body.position.x,p.z-v.body.position.z)<1.31)){beginTrip(!!j);return;}
    }
    if(slot<0&&Math.min(Math.abs(p.z-loop),Math.abs(p.z-line))<0.94) soundtrack.effect('fixed');
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    const p=point(e,view);if(!p)return;
    if(!drag.moved)soundtrack.effect('lift');
    drag.moved=true;selected=null;
    const slot=slotAt(p);
    drag.slot=state.tiles.includes(slot)?-1:slot;
    drag.tray=p.z>5.07;
    ghost.visible=drag.slot>=0;
    const to=slots[drag.slot]||p;
    ghost.position.set(to.x,0.089,to.z);
    const body=pieces[drag.index].body;
    body.position.set(to.x,0.92,to.z);body.scale.setScalar(1);
  }
  function up(e){
    if(!drag||drag.id!==e.pointerId)return;
    move(e);
    const {index,moved,slot,tray}=drag;drag=null;ghost.visible=false;
    if(!moved){selected=selected===index?null:index;soundtrack.effect('lift');}
    else if(slot>=0||tray)place(index,tray?-1:slot);
    ui();
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  go.forEach((el,j)=>el.addEventListener('click',()=>beginTrip(!!j)));
  undo.addEventListener('click',()=>{
    if(!active()||!history.length)return;
    cancel();state=history.pop();selected=null;quiet=0;delete canvas.dataset.helper;ui();soundtrack.effect('remove');
  });
  restart.addEventListener('click',()=>{if(active()){reset(friend,true);soundtrack.effect('remove');}});
  function layout(dt){
    pieces.forEach(({body,home},j)=>{
      if(drag?.index===j&&drag.moved)return;
      const slot=slots[state.tiles[j]];
      body.scale.setScalar(slot?1:1.27);
      if(slot)body.position.set(slot.x,0.015,slot.z);
      else body.position.copy(home);
      if(selected===j)body.position.y+=0.51+0.08*Math.sin(clock*5);
    });
    sockets.forEach((a,i)=>{
      const lit=(selected!=null||drag)&&!state.tiles.includes(i)||notice==='gap'&&trip.slot===i;
      a.material.opacity=lit?0.62+0.32*Math.sin(clock*7):0;
    });
    levers.forEach((l,i)=>{
      const target=Number(state.levers[i]);
      l.value+=clamp(target-l.value,-dt*2.12,dt*2.12);
      const stuck=(notice==='switch'&&i===trip.slot)||(notice==='long'&&i===1);
      l.set(ease(l.value),stuck?Math.sin(t*29)*0.238:0);
    });
  }
  function mount(o,parent,x,y,z=0){
    o.position.set(x,y,z).applyQuaternion(parent.quaternion).add(parent.position);
    o.quaternion.copy(parent.quaternion);
  }
  function rolling(cars,d,sample){
    let prev;
    for(let j=0;j<cars.length;j++){
      const {body,half,axles}=cars[j],rear=j===1?0.96:0.64;
      const car=j?passRail.follow(sample,prev,half,j===1?passRail.engineGap:cars[j-1].offset-cars[j].offset,rear)
        :passRail.chassis(sample,d,half);
      body.position.set(car.x,0.54,car.z);
      body.rotation.set(0,car.angle,0);
      for(const [i,p] of [car.back,car.front].entries()){
        axles[i].position.set(p.x,0.54,p.z);
        axles[i].rotation.set(0,p.angle,-car.d/0.285,'YXZ');
      }
      if(prev){
        const rod=rods[cars===vehicles?0:j];
        const a=passRail.hitch(prev,-rear),b=passRail.hitch(car,0.63);
        rod.position.set((a.x+b.x)/2,0.574,(a.z+b.z)/2);
        rod.scale.z=Math.hypot(a.x-b.x,a.z-b.z);rod.lookAt(a.x,0.574,a.z);
      }
      prev=car;
    }
  }
  function adventurers(team,roof=0,wave=0){
    const {scarf,squirrel,lamp}=team;
    const [loco,wagon]=vehicles;
    mount(fox,wagon.body,0,0.285);
    const spot=new V(-0.34,1.68,0.18).applyQuaternion(loco.body.quaternion).add(loco.body.position);
    fox.position.lerp(spot,roof);fox.position.y+=Math.sin(roof*Math.PI)*1.24;
    fox.rotateY(-0.76*(1-roof)-0.15*Math.sin(clock*2));
    fox.scale.setScalar(0.74);
    fox.pose({reach:-1.01+wave*(1.62+0.29*Math.sin(clock*12)),wag:0.19*Math.sin(clock*7),tailTurn:0.56});
    scarf.position.copy(fox.position);scarf.position.y+=0.534;scarf.scale.copy(fox.scale);scarf.quaternion.copy(fox.quaternion);
    mount(squirrel,loco.body,-0.68-0.31*roof,1.68,-0.2*roof);
    squirrel.visible=friend;squirrel.scale.setScalar(0.61-0.09*roof);squirrel.rotateY(-0.68);
    squirrel.pose(-0.42,0,0.07*Math.sin(clock*4),0.15*Math.sin(clock*7));
    mount(lamp,loco.body,1.255,0.208);lamp.scale.setScalar(0.61);
  }
  function trains(shortD,shortTop,longD,longTop,wave=0){
    rolling(vehicles,shortD,s=>passRail.point(s,shortTop,false));
    adventurers(crew,state.stage?1:0,wave);
    const show=state.stage<2||phase==='passDelivery';
    for(const v of freight){
      v.body.visible=show;
      for(const axle of v.axles)axle.visible=show;
    }
    rods.forEach((r,i)=>r.visible=!i||show);
    if(show)rolling(freight,longD,s=>passRail.point(s,longTop,true));
    headlights[1].visible=show;
    for(const [i,a] of headlights.entries()){
      mount(a,(i?freight:vehicles)[0].body,1.215,0.71,0.18);
      a.material.opacity=notice==='meet'||phase==='passIntro'?0.85+0.78*Math.sin(clock*9+i*Math.PI):0.41;
    }
    crew.light.position.copy(crew.lamp.position);crew.light.intensity=2.78;
  }
  const perch=new V(2.36,1.81,loop-1.21);
  function helper(){
    const {bird,wings,squirrel}=crew;
    const time=(quiet-14)%23;
    const spare=state.tiles.find(i=>state.stage===1?i<2:i>=2);
    const reuse=state.stage>0&&spare!=null&&!state.tiles.includes(-1)&&
      (state.stage!==2||!state.tiles.includes(1));
    const target=reuse?new V(slots[spare].x,0.31,slots[spare].z):new V(0,0.31,loop);
    const reveal=phase==='passIntro'&&t>=14.02&&t<19.6;
    const visit=active()&&time>=0&&time<5.36&&(reuse||!state.stage);
    const hop=visit?step(time,0,1.41)-step(time,3.74,1.62):0;
    const arc=Math.sin(hop*Math.PI);
    bird.position.copy(perch);
    bird.rotation.set(0,2.39,0);
    if(reveal){
      const fly=step(t,14.02,2.14)-step(t,17.92,1.68);
      bird.position.lerp(new V(-3.32,1.18,-4.32),fly);
      bird.position.z+=1.98*Math.sin(fly*Math.PI);
      bird.position.y+=2.22*Math.sin(fly*Math.PI);
      bird.rotation.y=2.39-fly*2.18;
      bird.rotation.z=fly*(0.19+0.14*Math.sin(clock*8));
      wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*Math.sin(clock*19));
      return;
    }
    if(visit){
      canvas.dataset.helper=reuse?'reuse':'platform';
      if(reuse||!friend){
        bird.position.lerp(target,hop);bird.position.y+=arc*2.84;
        bird.rotation.z=hop*0.24*Math.sin(clock*11);
      }else{
        target.x=-1.45+2.89*step(time,1.41,2.28);
        squirrel.position.lerp(target,hop);
        squirrel.position.y+=arc*2.84+hop*0.166*Math.abs(Math.sin(clock*7));
        squirrel.rotation.y=-0.36;
      }
    }else delete canvas.dataset.helper;
    wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(arc>0.01&&(reuse||!friend)?Math.sin(clock*19):1.22));
  }
  function scenery(age){
    village.update(7,true,clock);
    village.mother.pose({look:0.22,bow:0.09,reach:0.87+0.41*Math.sin(clock*6),wag:0.19*Math.sin(clock*4)});
    cargo.square(t,clock,false,phase==='passWon');
    cottages.forEach(({lamp,garland},i)=>{
      const {cargo,door}=world.parcels[i],wagon=freight[i+1].body;
      const u=step(age,i*0.55,0.91);
      mount(cargo,wagon,0,i?0.306:0.284);
      cargo.position.lerp(door,u);
      cargo.position.y+=2.24*Math.sin(u*Math.PI);
      cargo.scale.setScalar(1-0.18*u);
      garland.visible=u>0.87;
      lamp.material.opacity=step(u,0.82,0.18);
    });
  }
  // Pair the symbol on each train's button with its landmark. A high
  // flight across the scene shows where to go without tracing a solution.
  function goals(){
    const intro=phase==='passIntro',idle=active()&&!drag&&selected==null;
    const age=intro?t-21.93:quiet%26-6.8;
    const long=age>=2.68;
    if(!(intro||idle)||age<0||age>=5.36||long&&state.stage===2){
      journey.hidden=true;return;
    }
    const a=age%2.68,u=step(a,0.48,1.52);
    const from=(long?freight:vehicles)[0].body.position;
    const end=long?[-12.32,3.16,-6.67]:state.stage?[plaza.x,6.63,plaza.z]:[-4.47,1.86,-4.71];
    const scale=step(a,0,0.25)*(1-step(a,2.31,0.37));
    journey.hidden=false;
    journey.children[0].style.display=long?'none':'block';
    journey.children[1].style.display=long?'block':'none';
    pin(journey,from.x+(end[0]-from.x)*u,from.z+(end[2]-from.z)*u,
      3.39+(end[1]-3.39)*u+Math.sin(u*Math.PI)*4.58);
    journey.style.transform='translate(-50%,-50%) scale('+scale+')';
  }
  function play(dt){
    if(!drag)quiet+=dt;
    focus(...overview);
    const parked=state.stage>0;
    trains(parked?park:start(false),parked,start(false),false);
    pin(go[0],parked?0.64:start(false)-0.53,parked?loop+1.98:line+2.91);
    pin(go[1],-start(false)+0.53,line+2.91);
  }
  function intro(age){
    // Hold the telescope view while the rabbits try the last piece.
    const t=age<6.58?age:Math.max(6.58,age-3.1);
    if(t<10.8){
      const watching=age>=3.36&&age<9.68;
      if(circle.visible&&!watching)cargo.family(false);
      circle.visible=watching;
      mask.hidden=!watching;
      village.root.visible=watching;
      const d=-7.46+2.55*step(t,9.11,1.95);
      rolling(vehicles,d,s=>({x:s,z:starRail.centers[0].z,angle:0}));
      adventurers(summit,1-step(t,6.78,1.38),step(t,6.59,0.58)*(1-step(t,7.11,0.66)));
      summit.bird.position.copy(summit.perch);
      summit.bird.rotation.y=2.76;
      summit.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*1.22);
      summit.freight.position.x=-5.1-3.22*step(t,9.41,2.2);
      const wide=[-9.58,1.92,-7.13,6.06,0.41];
      const scope=[-11.13,3.69,-7.11,2.67,0.283];
      if(!watching){
        const jump=step(t,0.72,1.52)-step(t,6.58,1.38);
        fox.position.lerp(new V(-10.59,3.398,-7.03),jump);fox.position.y+=Math.sin(jump*Math.PI)*1.7;
        fox.rotation.y=fox.rotation.y*(1-jump)+jump*3.08;
        summit.scarf.position.copy(fox.position);summit.scarf.position.y+=0.534;summit.scarf.quaternion.copy(fox.quaternion);
      }
      if(t<3.36){
        blend(wide,scope,step(t,0.48,2.19));
      }else if(watching){
        village.update(7,true,clock);
        village.mother.pose({look:-0.61,bow:0.29,reach:0.97+0.33*Math.sin(clock*10),wag:0.17*Math.sin(clock*5)});
        cargo.square(age-3.36,clock,true,false);
        blend([64,1.64,3.4,7.1,0.69],[64.28,0.41,7.07,4.31,1.01],step(age,3.67,1.38));
      }else{
        if(t<8.18)blend(scope,wide,step(t,6.58,1.6));
        else blend(wide,[-4.36,1.42,-8.62,4.22,0.676],step(t,8.18,1.46));
      }
    }else{
      mask.hidden=true;
      const u=step(t,13.16,4.45);
      trains(start(false)-9.25*(1-u),false,start(false)-9.25*(1-u),false);
      const houses=[-12.49,0.86,-6.63,3.68,0.4];
      const parcel=[-4.55,1.39,-4.73,2.6,0.68];
      if(t<14.85)blend(houses,parcel,step(t,12.05,1.31));
      else blend(parcel,overview,step(t,14.85,3.88));
      if(t>=24.23)ready();
    }
  }
  const platform=[-2.25,1.41,-3.79,4.27,0.64];
  const unload=[-13.11,0.92,-2.38,5.66,0.724];
  // Short acceleration and braking ramps with constant cruising speed.
  function coast(u){
    const a=0.18;
    if(u<a)return u*u/(2*a*(1-a));
    if(u>1-a)return 1-(1-u)*(1-u)/(2*a*(1-a));
    return (u-a/2)/(1-a);
  }
  const arrival=[plaza.x-0.52,1.67,plaza.z+5.24,8.14,0.896];
  const puzzle=[plaza.x-0.65,0.29,plaza.z+6.82,4.56,1.19];
  function travel(){
    const {from,to,result,upper,freight:long}=trip;
    const length=to-from,back=phase==='passBack',blocked=phase==='passBlock';
    const passing=result==='pass',leaving=passing||result==='home';
    const duration=0.58+length/(leaving?6.39:4.82);
    const encounter=passing?(1.26-from)*duration/length:0;
    const pause=passing?1.71:0;
    const run=t-clamp(t-encounter,0,pause);
    const u=back?1-step(t,0,0.66+length/9.24):blocked?1:clamp(run/duration);
    let d=from+length*coast(u);
    if(passing){
      d=run<=encounter?from+(1.26-from)*coast(run/encounter)
        :1.26+(to-1.26)*coast(clamp((run-encounter)/(duration-encounter)));
    }
    const wave=passing?step(t,encounter-0.41,0.49)*(1-step(t,encounter+1.39,0.57)):0;
    trains(long?(state.stage?park:start(false)):d,long?!!state.stage:upper,long?d:start(false),long&&upper,wave);
    soundtrack.travel(d);
    const p=passRail.point(d,upper,long);
    let close=[p.x*0.83,0.75,p.z,6.87,0.657];
    if(passing&&d>-6.8&&d<10.7){
      const a=step(d,-6.8,5.71)*(1-step(d,4.15,6.55));
      const side=[1.91,0.98,-0.8,5.47,0.57];
      close=close.map((v,i)=>v+(side[i]-v)*a);
    }
    const zoom=step(u,0,0.39);
    if(passing&&d>9.01){
      const a=step(d,9.01,passRail.delivery-9.01);
      close=close.map((v,i)=>v+(unload[i]-v)*a);
    }
    let end=close;
    if(blocked||back){
      const progress=blocked?step(t,0,1.02):1;
      const target=result==='long'?[6.52,0.7,-0.15,5.97,0.893]:
        result==='switch'?[levers[trip.slot].x,0.81,1.13,5.87,0.87]:
        result==='gap'?[slots[trip.slot].x,0.32,slots[trip.slot].z,4.84,0.856]:
        [p.x,0.67,p.z,4.92,0.548];
      const a=progress*(back?1-step(t,0,0.67):1);
      end=close.map((v,i)=>v+(target[i]-v)*a);
    }
    if(result==='park'){
      const a=step(u,0.68,0.32);
      end=end.map((v,i)=>v+(platform[i]-v)*a);
    }
    // Keep the tree in frame from departure through the last bend.
    if(result==='home')blend(overview,arrival,step(p.x,park,plaza.x-park));
    else blend(overview,end,zoom);
    if(back){
      if(u<=0)ready();
    }else if(blocked){
      if(t>(result==='long'?3.58:2.27))change('passBack','火车退回原位。');
    }else if(u>=1){
      if(passing){
        remember();state.stage=2;change('passDelivery','礼物送到木屋啦！');
      }else if(result==='park'){
        change('passDock','小狐狸跳到站台上，准备装货。');soundtrack.effect('ready');
      }else if(result==='home')change('passFinal','小狐狸回到圣诞广场。');
      else{
        change('passBlock',({gap:'缺一块木轨。',long:'最后一节车厢还压在道岔上。',meet:'两辆车都需要前面的铁路。',switch:'看看红手柄的方向。'})[result]);
        notice=result;
        soundtrack.effect(result==='meet'?'lowHorn':'fixed');
      }
    }
  }
  function delivery(){
    const d=passRail.delivery+15.88*step(t,2.49,2.79);
    trains(park,true,d,false);
    soundtrack.travel(d);
    blend(unload,overview,step(t,3.02,2.44));
    if(t>=5.52)ready();
  }
  function finale(dt){
    // Keep the train on the very last sample of the approach while unloading.
    trains(trip.to,trip.upper,start(false),false,phase==='passFinal'?step(t,0.06,0.64):1);
    if(phase==='passWon')blend(puzzle,arrival,step(t,0.39,2.33));
    else if(phase==='passFinal')blend(arrival,puzzle,step(t,0.78,1.92));
    else focus(...puzzle);
    actions.finish(dt,t);
    if(phase==='passWon'&&t>=2.72+LEVEL_PAUSE)location.hash='finale';
  }
  function tick(dt){
    t+=dt;clock+=dt;
    const opening=phase==='passIntro'&&t<13.9;
    const loading=actions.local(phase),atPlaza=actions.plaza(phase);
    world.balcony.visible=opening;
    summitStage.visible=opening;
    station.visible=!summitStage.visible;
    tray.visible=!atPlaza&&(phase!=='passIntro'||t>18.78);
    if(station.visible){
      mountPlaza(true);circle.visible=true;
      layout(dt);
    }
    if(phase==='passIntro')intro(t);
    else if(phase==='passDelivery')delivery();
    else if(atPlaza)finale(dt);
    else if(loading){
      trains(park,true,start(false),false);
      cargo.reset(false,clock);
      const u=actions.load(dt,t,clock);
      blend(overview,platform,u);
    }else if(active())play(dt);
    else travel();
    if(station.visible){
      scenery(phase==='passDelivery'?t-0.18:state.stage===2?4:-1);
      goals();
      if(!loading&&!atPlaza){helper();cargo.reset(state.stage>0,clock);}
      world.weather(dt,clock);world.sky(view,clock);
    }else {journey.hidden=true;summit.sky(view,clock);}
    return !active()||!!drag||t<0.53||Math.floor(clock*12)!==Math.floor((clock-dt)*12);
  }
  return {view,reset,beginTrip,cancel,skip,leave,tick};
}
