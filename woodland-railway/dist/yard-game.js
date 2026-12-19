'use strict';

function createYardGame({kit,root,canvas,camera,ray,point,vehicles,fox,positionTrain,setState,statusText,sun,dusk}){
  const world=makeYardScene(kit,root);
  const {gates,depot,cell,line,center,initial,bounds,clear,hint}=yardPuzzle;
  const {kids,mum,squirrel,bird,wings,lamp,scarf,gift,beacon,halo,markers,signal,keyLight}=world;
  const undo=document.getElementById('undo'),restart=document.getElementById('restart');
  const depart=document.getElementById('depart'),guide=document.getElementById('guide');
  const V=THREE.Vector3,focus=new V();
  const stageCamera=camera.clone();
  stageCamera.clearViewOffset();
  const slide=(t,at,d)=>ease((t-at)/d);
  const trainOffset=0.94;
  const entryX=-9.22;
  const platform=kids.map((_,j)=>new V(entryX+(j?0.572:-0.572),0.285,0.71));
  const ride=x=>positionTrain(x,d=>({x:d,z:line,angle:0}),0);
  const story=createYardStory({K:kit,root,world,fox,camera:stageCamera,viewAt,ride,place,dusk,platform});
  const history=[];
  let stage,board,cars,state,phase,t,clock,quiet,drag,shake,tip,settling;
  let companion,engineX,exitFrom,dirty,stalled;
  const active=()=>phase==='gateMove'||phase==='yardMove';
  const commandable=()=>root.visible&&active()&&!settling;
  const engineAt=p=>center(board,0,p).x+trainOffset;
  function change(name,text){
    phase=name;t=0;
    setState(name);
    statusText.textContent=text;
    dirty=true;
    buttons();
  }
  function buttons(){
    undo.hidden=restart.hidden=!active();
    undo.disabled=history.length===0;
    depart.hidden=!active()||!!drag||!!settling||!clear(board,state);
    canvas.dataset.yard=state.join('');
    canvas.dataset.connected=String(clear(board,state));
    canvas.dataset.moves=String(history.length);
  }
  function place(i,value,which=stage){
    if(i===0){engineX=engineAt(value);return;}
    const {x,z}=center(which?depot:gates,i,value);
    const {body,wheels}=world.cars[which][i];
    body.position.set(x,0,z);
    for(const wheel of wheels)wheel.rotation.z=-value*cell/0.278;
    dirty=true;
  }
  function forgetTip(){
    quiet=0;tip=null;
    guide.setAttribute('hidden','');
    guide.style.removeProperty('opacity');
    delete canvas.dataset.helper;
    for(const marker of markers)marker.visible=false;
    if(shake?.i>0)cars[shake.i].body.rotation.z=0;
    if(shake?.i===0)vehicles[0].body.rotation.z=0;
    shake=null;
  }
  function setup(which){
    stage=which;board=stage?depot:gates;cars=world.cars[stage];
    state=initial(board);
    state.forEach((p,i)=>place(i,p));
    history.length=0;
    stalled=0;
    settling=drag=null;
    forgetTip();
  }
  function reset(friend=companion,replayPuzzle=false){
    companion=friend;
    if(friend)canvas.dataset.companion='squirrel';
    clock=0;
    setup(1);setup(0);
    if(replayPuzzle)startPuzzle();
    else change('yardIntro','兔子一家在家门口堆雪人。篮子空了，两只小兔出发去农场收胡萝卜。轻点可跳过。');
  }
  function startPuzzle(){
    if(!stage){
      dusk(1);
      initial(depot).forEach((p,i)=>{if(i)place(i,p,1);});
      place(1,state[1]);
      place(2,state[2]);
    }
    engineX=engineAt(0);
    forgetTip();
    change(stage?'yardMove':'gateMove',stage?'移开货车，把小兔子送到妈妈身边。':'跟着松鼠，顺着车轮的方向推开货车。');
  }
  function beginTrip(){
    if(!commandable()||drag)return;
    if(!clear(board,state)){
      bump(bounds(board,state,0).after);
      return;
    }
    forgetTip();
    exitFrom=engineX;
    if(stage===0){
      setup(1);
      change('yardBoard','车站到了，两只小兔子上车。');
    }else change('yardExit','道路通了！小兔子回家了。');
  }
  function won(){
    change('yardWon','兔妈妈送来一盏星星灯。远处天文台的星星怎么熄灭了？');
  }
  function skip(){
    if(phase==='yardIntro'||phase==='yardBoard')startPuzzle();
    else if(phase==='yardExit')won();
    else if(phase==='moonLeave')location.hash='moon';
    else return false;
    return true;
  }
  function cancel(e){
    if(!drag||e&&e.pointerId!==undefined&&e.pointerId!==drag.pointer)return;
    const {i,pointer}=drag;
    drag=null;
    place(i,state[i]);
    if(canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
    forgetTip();
    buttons();
  }
  function leave(){
    cancel();forgetTip();
    undo.hidden=restart.hidden=depart.hidden=true;
    fox.scale.setScalar(1);
  }
  function bump(i){
    if(i<0||shake)return;
    shake={i,age:0};dirty=true;
    soundtrack.effect('fixed');
  }
  function move(i,from,to){
    state[i]=to;
    settling={i,from,to,age:0,length:0.09+Math.min(0.25,Math.abs(to-from)*0.104)};
    buttons();
  }
  undo.addEventListener('click',()=>{
    if(!commandable()||drag||!history.length)return;
    forgetTip();
    const {i,from}=history.pop();
    move(i,state[i],from);
    soundtrack.effect('remove');
  });
  restart.addEventListener('click',()=>{
    if(!root.visible||!active())return;
    cancel();setup(stage);startPuzzle();
    soundtrack.effect('lever');
  });
  function pick(p){
    const targets=cars.slice(1).map(car=>car.body);
    targets.push(...vehicles.map(v=>v.body));
    const hit=ray.intersectObjects(targets,true)[0];
    if(hit){
      let node=hit.object;
      while(node&&!targets.includes(node))node=node.parent;
      return Math.max(0,cars.findIndex(car=>car?.body===node));
    }
    for(let i=0;i<state.length;i++){
      const {x,z}=center(board,i,state[i]);
      const {horizontal,length}=board.cars[i];
      if(Math.abs(p.x-x)<cell*(horizontal?length:1)/2&&Math.abs(p.z-z)<cell*(horizontal?1:length)/2)return i;
    }
    return -1;
  }
  function showRange(i,min,max){
    const car=board.cars[i];
    for(let n=min;n<=max;n++){
      if(n===state[i])continue;
      const s=Math.sign(n-state[i]),marker=markers[n];
      const {x,z}=center(board,i,n+s*(car.length-1)/2);
      marker.position.set(x,0.297,z);
      marker.rotation.y=(car.horizontal?QUARTER:0)+(s<0?Math.PI:0);
      marker.visible=true;
    }
  }
  function down(e){
    if(!commandable()||drag||e.button!==0)return;
    const p=point(e,stageCamera);
    if(!p)return;
    const i=pick(p);
    if(i<0)return;
    forgetTip();
    const range=bounds(board,state,i);
    const axis=board.cars[i].horizontal?'x':'z';
    drag={i,axis,pointer:e.pointerId,start:p[axis],value:state[i],range,slid:false};
    canvas.setPointerCapture(e.pointerId);
    showRange(i,range.min,range.max);
    buttons();soundtrack.effect('lift');
  }
  function updateDrag(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const p=point(e,stageCamera);
    if(!p)return;
    const {i,range,axis,start}=drag;
    const value=state[i]+(p[axis]-start)/cell;
    if(Math.abs(value-state[i])>0.105)drag.slid=true;
    if(value<range.min-0.13)bump(range.before);
    if(value>range.max+0.13)bump(range.after);
    if(Math.round(drag.value)!==Math.round(clamp(value,range.min,range.max)))soundtrack.effect('roll');
    drag.value=clamp(value,range.min,range.max);
    place(i,drag.value);
  }
  function up(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    updateDrag(e);
    const {i,value,slid,range}=drag;
    const from=state[i],to=Math.round(value);
    drag=null;
    for(const marker of markers)marker.visible=false;
    if(i===0&&!slid){buttons();beginTrip();return;}
    if(from!==to){
      stalled=0;
      history.push({i,from});
      move(i,value,to);
      soundtrack.effect(clear(board,state)?'ready':'place');
      if(i===0&&to===board.size-2){settling.depart=true;}
    }else{
      if(!slid&&range.min===range.max)bump(range.after>=0?range.after:range.before);
      move(i,value,from);
    }
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',updateDrag);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  depart.addEventListener('click',beginTrip);
  function pin(element,x,y,z){
    const p=new V(x,y,z).project(stageCamera);
    element.style.left=50*(1+p.x)+'%';
    element.style.top=50*(1-p.y)+'%';
  }
  function puzzle(dt){
    if(shake){
      const i=shake.i;
      shake.age+=dt;
      const body=i>0?cars[i].body:vehicles[0].body;
      body.rotation.z=shake.age>=0.38?0:0.051*Math.sin(38*shake.age);
      if(shake.age>=0.38)shake=null;
      dirty=true;
    }
    if(settling){
      const a=settling;
      a.age+=dt;
      const u=ease(a.age/a.length);
      place(a.i,a.from+(a.to-a.from)*u);
      if(u===1){
        settling=null;buttons();
        if(a.depart)beginTrip();
      }
    }
    if(!active()||drag||settling)return;
    quiet+=dt;stalled+=dt;
    if(!depart.hidden){
      pin(depart,engineX+1.98,0.65,line);
      return;
    }
    if(!tip&&(quiet>(stage?16:1.5)||stalled>38)){
      const next=hint(board,state);
      if(!next)return;
      tip={...next,age:0};
      canvas.dataset.helper=board.cars[tip.i].cargo;
      soundtrack.effect('helper');
      stalled=0;
    }
    if(tip){
      const {i,to}=tip;
      tip.age+=dt;
      const u=(tip.age%2.44)/2.44;
      const {x,z}=center(board,i,state[i]+(to-state[i])*slide(u,0.21,0.56));
      pin(guide,x,1.13,z);
      guide.removeAttribute('hidden');
      guide.style.transform='translate(-25%,-21%) scale('+(1-0.13*Math.sin(u*Math.PI))+')';
      guide.style.opacity=String(slide(u,0,0.16)*(1-slide(u,0.78,0.19)));
      if(tip.age>(stage?4.88:7.32))forgetTip();
    }
  }
  function jump(actor,from,to,u,height){
    actor.position.lerpVectors(from,to,u);
    actor.position.y+=height*Math.sin(u*Math.PI);
  }
  function viewAt(x,y,z,half){
    focus.set(x,y,z);
    const aspect=camera.aspect;
    stageCamera.aspect=aspect;
    stageCamera.position.set(x,y+27,z+17.5);
    stageCamera.lookAt(focus);
    stageCamera.fov=THREE.MathUtils.radToDeg(2*Math.atan(half*Math.max(1,1.32/aspect)/Math.hypot(27,17.5)));
    stageCamera.updateProjectionMatrix();
    stageCamera.updateMatrixWorld();
    sun.position.set(x-8,16,z+9);
    sun.target.position.set(x,0,z);
  }
  function animate(){
    if(phase==='yardIntro'){
      story.intro(t,companion);
      return;
    }
    const leaving=phase==='moonLeave';
    const done=phase==='yardWon'||leaving;
    const boarding=phase==='yardBoard',out=phase==='yardExit'||done;
    const elapsed=done?18.6:out?t:0;
    const end=elapsed-clamp(elapsed-4.2,0,5);
    const wave=Math.sin(clock*7.2);
    const meeting=slide(end,2.74,1.19);
    const up=slide(end,7.38,2.39),back=slide(end,11.22,2.36);
    const mainView=7.78;
    if(boarding){
      const pan=slide(t,0.1,2.37),pull=slide(t,3.63,2.31);
      viewAt(gates.x+(entryX-gates.x)*pan-entryX*pull,0.51+0.39*(pan-pull),
        -0.22+0.28*pan-0.06*pull,5.24-2.08*pan+pull*(mainView-3.16));
      engineX=exitFrom+(-8.19-exitFrom)*slide(t,0.12,2.48)+(engineAt(0)+8.19)*pull;
    }else if(out){
      const run=slide(end,0.04,2.61);
      engineX=exitFrom+(9.16-exitFrom)*run+(leaving?7.77*slide(t,1.261,2.48):0);
      viewAt(8.51*run-1.81*(up-back),0.51+0.48*run+3.16*(up-back),0.08*run-15.37*(up-back),
        mainView+(3.13-mainView)*run+2.11*up-0.41*back);
    }else if(stage)viewAt(0,0.51,0,mainView);
    else viewAt(gates.x,0.51,-0.22,5.24);

    ride(engineX);
    const wagonX=engineX-2.2;
    lamp.position.set(engineX+1.294,0.72,line);
    lamp.scale.setScalar(0.67);
    keyLight.position.set(engineX+1.83,1.83,line+0.54);
    keyLight.intensity=7.8+0.51*wave;
    const roof=new V(engineX-0.68,2.14,line);
    const perch=new V(wagonX,0.759,line);
    const climb=stage?boarding?slide(t,1.47,0.81):1:0;
    jump(fox,perch,roof,climb,0.85);
    fox.scale.setScalar(0.74);
    fox.rotation.set(0,-0.76-0.65*meeting,0);
    fox.pose({reach:-1.02+0.72*meeting+0.42*wave*meeting,wag:0.22*wave,tailTurn:0.74});
    fox.paw.rotation.y=-1.15;
    scarf.position.copy(fox.position);scarf.position.y+=0.72*fox.scale.x;
    scarf.rotation.y=fox.rotation.y;scarf.scale.copy(fox.scale);

    for(let j=0;j<2;j++){
      const kid=kids[j],sign=j?1:-1;
      const seat=new V(wagonX+sign*0.368,0.824,line);
      const home=new V(8.67+sign*0.731,0.285,0.933);
      const aboard=stage?(boarding?slide(t,2.36+j*0.33,0.84):1):0;
      const arrive=slide(end,2.72+j*0.34,0.92);
      if(out)jump(kid,seat,home,arrive,0.96);
      else jump(kid,platform[j],seat,aboard,0.93);
      kid.position.y+=arrive*0.12*Math.max(0,sign*wave);
      kid.rotation.y=0.32+0.28*aboard-arrive*(0.6+sign*0.86);
      kid.pose(aboard>0&&arrive===0?-1.12:0.24+0.58*wave,0.11*Math.sin(clock*5+j*2));
    }
    mum.position.set(8.78,0.285,0.44);
    mum.rotation.y=-0.87+0.78*meeting;
    mum.pose(0.34+0.59*wave*(1-meeting)-0.59*meeting,0.12*wave);
    gift.visible=false;
    gift.rotation.set(-0.47,0,0.087*wave);
    story.play({boarding,stage,t,end:elapsed,wagonX,clock});
    if(leaving){
      const board=slide(t,0.04,1.22);
      jump(fox,fox.position.clone(),perch,board,1.89);
      fox.rotation.y+=1.18*board;
      scarf.position.copy(fox.position);scarf.position.y+=0.72*fox.scale.x;
      scarf.rotation.y=fox.rotation.y;
      for(const kid of kids)kid.pose(0.51+0.47*wave,0.14*wave);
      mum.pose(0.45+0.39*wave,0.07*wave);
    }
    const dark=slide(end,10.57,0.28),flicker=slide(end,9.47,0.46)*(1-dark);
    beacon.emissiveIntensity=(1-dark)*(2.26+1.97*flicker*Math.sin(end*17));
    halo.material.opacity=beacon.emissiveIntensity*0.36;
    // The messenger follows the rescue and takes off towards the observatory.
    const flight=slide(end,7.08,2.64);
    if(out){
      jump(bird,new V(11.81,0.081,0.723),new V(4.41,3.48,-14.24),flight,2.71);
      bird.rotation.y=0.89+1.79*flight;
    }else{
      bird.position.set(11.81,0.081,0.723);
      bird.rotation.y=0.87;
    }
    const flying=flight>0&&flight<1;
    wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(flying?Math.sin(clock*18):1.22));

    const help=tip?slide(tip.age,0,0.95)*(1-slide(tip.age,stage?3.79:6.17,0.94)):0;
    const wait=stage?new V(-8.42,0.283,0.56):new V(-13.38,0.06,1.18);
    if(tip){
      const {x,z}=center(board,tip.i,state[tip.i]);
      const top={apple:1.55,logs:1.81,coal:1.53,gift:2.02,milk:1.78,hay:1.54,carrot:1.48};
      jump(squirrel,wait,new V(x,top[board.cars[tip.i].cargo],z),help,2.46);
    }else squirrel.position.copy(wait);
    squirrel.rotation.y=(stage?-2.37:-2.96)+1.18*help;
    squirrel.pose(-0.51+help*0.92,0,0.12*wave,0.15*wave);
    if(boarding){
      // Wait at the near end, then cross the platform behind the departing train.
      const approach=slide(t,0.12,1.75),cross=slide(t,3.63,1.54);
      squirrel.position.lerpVectors(new V(-13.38,0.06,1.18),new V(-10.69,0.285,0.69),approach);
      squirrel.position.z-=0.49*Math.sin(Math.PI*approach);
      squirrel.position.lerp(wait,cross);
      squirrel.position.y+=0.42*Math.abs(Math.sin(3*Math.PI*(approach+cross)));
      squirrel.rotation.y=-0.31-2.06*cross;
    }
    squirrel.visible=!out||end<1.21;
    if(leaving&&companion){
      squirrel.visible=true;
      jump(squirrel,new V(4.2,0.26,-2.06),roof,slide(t,0.41,1.42),1.38);
      squirrel.rotation.y=-0.68;
      squirrel.scale.setScalar(0.67);
    }else squirrel.scale.setScalar(0.77);
    signal.visible=stage&&!out;
    signal.position.x=6.65+0.074*wave;
  }
  function tick(dt){
    t+=dt;clock+=dt;
    if(phase==='yardIntro'&&t>33.29||phase==='yardBoard'&&t>6.01)startPuzzle();
    if(phase==='yardExit'&&t>18.6)won();
    if(phase==='yardWon'&&t>=LEVEL_PAUSE)change('moonLeave','小狐狸带着星星灯，向天文台出发。');
    if(phase==='moonLeave'&&t>=3.72)location.hash='moon';
    animate();
    if(active())puzzle(dt);
    const wind=phase==='yardIntro'?0.15+1.48*slide(t,12.69,0.81)*(1-slide(t,22.62,6.1)):phase==='yardWon'?0:0.18;
    world.weather(dt,clock,focus,wind);
    const refresh=dirty||!active()||!!drag||!!tip||Math.floor(clock*10)!==Math.floor((clock-dt)*10);
    dirty=false;
    return refresh;
  }
  return {reset,beginTrip,cancel,leave,skip,tick,view:stageCamera};
}
