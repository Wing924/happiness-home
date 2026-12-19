'use strict';

const canvas = document.getElementById('scene');
const soundButton = document.getElementById('sound');
const replay = document.getElementById('again');
const statusText = document.getElementById('status');
const clamp = (v, min=0, max=1) => Math.max(min, Math.min(max,v));
const ease = t => { const x=clamp(t);return x*x*(3-2*x); };
// Use each scene's animation clock so the pause stops when the tab is hidden.
const LEVEL_PAUSE = 1.5;
const soundtrack=createRailwayAudio(canvas,soundButton,document.getElementById('mixer'));
const unlockAudio=soundtrack.unlock;

function play() {
  const T=THREE, scene=new T.Scene();
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setClearColor(0xb4c8ab);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  // Keep the straight track horizontal while the tray sides converge into the scene.
  const camera = new T.PerspectiveCamera(26, 1, 0.5, 110);
  let focusDistance;
  const sky=new T.HemisphereLight(0xeef7ff,0xc1bba9,1.55);
  scene.add(sky);
  const sun=new T.DirectionalLight(0xffedd3,2.32);
  sun.position.set(-9,16,10);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:0.5,far:48});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=0.019;sun.shadow.bias=-0.00018;
  scene.add(sun, sun.target);
  const kit=makeToyKit();
  const pond = kit.group(scene);
  const woods = kit.group(scene);
  const table=makeTable(kit,pond), vehicles=makeRollingStock(kit,scene);
  const previousLevel=document.getElementById('level');
  const nextLevel=document.getElementById('next');
  const levels=[
    {id:'pond',name:'遇见小狐狸'},
    {id:'forest',name:'森林里的秘密'},
    {id:'valley',name:'风车谷大工程'},
    {id:'snow',name:'雪松岭的足迹'},
    {id:'yard',name:'雪夜货运站'},
    {id:'moon',name:'月光铁路'},
    {id:'star',name:'星光折返站'},
    {id:'pass',name:'圣诞夜的会车站'},
    {id:'finale',name:'最后一份圣诞礼物'}
  ];
  function setDestination(button,level,direction){
    button.hidden=!level;
    if(!level){
      delete button.dataset.target;
      button.querySelector('use').removeAttribute('href');
      button.setAttribute('aria-label',direction);
      return;
    }
    button.dataset.target=level.id;
    button.querySelector('use').setAttribute('href','#stop-'+level.id);
    button.setAttribute('aria-label',direction+'，'+level.name);
  }
  const originalLabel = canvas.getAttribute('aria-label');
  const valleyRoot=kit.group(scene);
  const snowRoot=kit.group(scene);
  const yardRoot=kit.group(scene);
  const moonRoot=kit.group(scene),starRoot=kit.group(scene),passRoot=kit.group(scene);
  const finaleRoot=kit.group(scene);
  finaleRoot.visible=false;
  let finale;
  const summitStage=kit.group(starRoot);
  let forest,valley,snow,yard,moon,star,summit,pass;
  function dusk(u){
    sky.color.set(0xeef7ff).lerp(new T.Color(0xa2adff),u);
    sky.groundColor.set(0xc1bba9).lerp(new T.Color(0x766194),u);
    sky.intensity=1.55-0.26*u;
    sun.color.set(0xffedd3).lerp(new T.Color(0xb2cbff),u);
    sun.intensity=2.32-0.86*u;
  }
  let hasFriend=false;
  try { hasFriend=sessionStorage.getItem('rail-friend')==='squirrel'; } catch { /* Private browsing can disable storage. */ }
  const fox=makeFox(kit,scene);
  scene.add(camera);
  const tellPond=pondStory(kit,pond,camera,table,fox);
  const slot=new T.Vector3(), drop=new T.Vector3(table.center.x,0,table.center.z);
  const ground=new T.Plane(new T.Vector3(0,1,0),0);
  const ray=new T.Raycaster();
  const cursor=new T.Vector2();
  const startPosition=new T.Vector3(), endPosition=new T.Vector3(), grab=new T.Vector3();
  const seat=new T.Vector3(), hint=kit.group(pond);
  const hintMat=kit.material('#fff1ad');
  for(let i=0;i<5;i++){
    const dot=kit.blob(hint,hintMat,0,0,0,0.105,0.105,0.105,1);
    dot.castShadow=false;
  }
  const START=-5.0, STATION=ARC_LENGTH+0.88, END=ARC_LENGTH+table.tunnelDepth-1.5;
  let state='',time=0,idle=0,previous=0,frame=0,pointer=null,moved=false,loss=false;
  const down=new T.Vector2();
  function setState(name) {
    state=name;time=0;canvas.dataset.phase=name;
    soundtrack.setPhase(name);
    if(name==='yardDusk'||name==='followBird'||name==='moonLeave')nextLevel.hidden=previousLevel.hidden=true;
    if(name==='won' && woods.visible){
      hasFriend=canvas.dataset.companion==='squirrel';
      try { sessionStorage.setItem('rail-friend',hasFriend?'squirrel':''); } catch {}
    }
    if(name==='locked') {
      statusText.textContent='接好了，火车出发。';soundtrack.effect('ready');
    } else if(name==='boarding') {
      statusText.textContent='小狐狸正在上车。';
    } else if(name==='photo') {
      statusText.textContent='小狐狸拿出照片，妈妈在红屋顶的小木屋等它回家。';
    } else if(name==='done') {
      statusText.textContent='小狐狸坐上火车进山了。下一站是森林。';
    }
  }
  function reset(){
    table.curve.position.copy(table.trayOffset);pointer=null;idle=0;
    setState('wind');
    statusText.textContent='风吹散了铁路，小狐狸在池塘边等车。轻点可跳过。';
  }
  function ready(){
    table.curve.position.copy(table.trayOffset);
    idle=0;
    setState('ready');statusText.textContent='请把托盘里的弯轨放进铁路缺口。';
  }
  function animateTo(name,to) {
    startPosition.copy(table.curve.position);endPosition.copy(to);setState(name);
  }
  function resize(){
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w || !h)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(w,h,false);
    camera.aspect = w / h;
    const halfHeight = (snowRoot.visible||valleyRoot.visible) ? Math.max(8.35,11.2/camera.aspect) : woods.visible ? Math.max(6.85, 9.38 / camera.aspect) : Math.max(5.45, 7.85 / camera.aspect);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(halfHeight / focusDistance));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function point(e,view=camera) {
    const r=canvas.getBoundingClientRect();
    cursor.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(cursor,view);
    return ray.ray.intersectPlane(ground,new T.Vector3());
  }
  function hitsPiece(p) {
    if(ray.intersectObject(table.curve,true).length) return true;
    const x=p.x-table.curve.position.x-TRACK.start, z=p.z-table.curve.position.z-TRACK.z;
    return x>=-0.82 && x<=TRACK.radius+0.88 && z>=-TRACK.radius-0.84 && z<=0.90;
  }
  function hitsGap(p) {
    return Math.hypot(p.x-drop.x,p.z-drop.z)<2.1 ||
      (p.x>=TRACK.start-0.6 && p.x<=TRACK.start+TRACK.radius+0.65 && p.z>TRACK.z-TRACK.radius-0.55 && p.z<TRACK.z+0.6);
  }
  function near() { const p=table.curve.position;return Math.hypot(p.x,p.z)<1.38; }
  function skipScene(){
    if(finaleRoot.visible)return finale.skip();
    if(passRoot.visible)return pass.skip();
    if(starRoot.visible)return star.skip();
    if(moonRoot.visible)return moon.skip();
    if(yardRoot.visible)return yard.skip();
    if(snowRoot.visible)return snow.skip();
    if(valleyRoot.visible)return valley.skip();
    if(woods.visible)return forest.skip();
    if(state==='wind')ready();
    else if(state==='photo'||state==='boarding')setState('depart');
    else return false;
    return true;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(soundtrack.wake())return;
    if(skipScene())e.stopImmediatePropagation();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null || !['ready','selected'].includes(state) || e.button!==0)return;
    const p=point(e);if(!p)return;
    unlockAudio();
    if(state==='selected' && hitsGap(p)){animateTo('locked',slot);return;}
    if(!hitsPiece(p))return;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);down.set(e.clientX,e.clientY);moved=false;
    soundtrack.effect('lift');
    grab.copy(table.curve.position).sub(p);setState('drag');table.curve.position.y=0.92;
  });
  function drag(e) {
    const p=point(e);if(!p)return;
    if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)moved=true;
    if(!moved)return;
    table.curve.position.set(clamp(p.x+grab.x,-10,6),0.92,clamp(p.z+grab.z,-5,7));
  }
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer)drag(e);});
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer)return;
    drag(e);pointer=null;unlockAudio();
    if(!moved)setState('selected');
    else if(near())animateTo('locked',slot);
    else animateTo('return',table.trayOffset);
  });
  function cancel(){if(pointer!==null){pointer=null;animateTo('return',table.trayOffset);}}
  for(const type of ['lostpointercapture','pointercancel']) canvas.addEventListener(type,e=>{if(e.pointerId===pointer)cancel();});
  canvas.addEventListener('keydown',e=>{
    if(![' ','Enter'].includes(e.key) || e.repeat)return;
    e.preventDefault();
    if(soundtrack.wake()||skipScene())return;
    if(finaleRoot.visible){finale.beginTrip();return;}
    if(passRoot.visible){pass.beginTrip();return;}
    if(starRoot.visible){star.beginTrip();return;}
    if(moonRoot.visible){moon.beginTrip();return;}
    if(yardRoot.visible){yard.beginTrip();return;}
    if(snowRoot.visible){snow.beginTrip();return;}
    if(valleyRoot.visible){valley.beginTrip();return;}
    if(woods.visible) {forest.beginTrip();return;}
    if(state==='selected')animateTo('locked',slot);
    else if(state==='ready')setState('selected');
  });
  replay.addEventListener('click',()=>{
    unlockAudio();
    if(finaleRoot.visible)finale.reset(true);
    else if(passRoot.visible)pass.reset(hasFriend,true);
    canvas.focus({preventScroll:true});
    requestFrame();
  });

  function positionTrain(distance, sample=route, origin=START){
    soundtrack.travel(distance);
    for(const v of vehicles){
      const middle=distance+v.offset, back=sample(middle-v.half), front=sample(middle+v.half);
      const height=TRACK.railY+0.285;
      v.body.position.set((front.x+back.x)/2,height,(front.z+back.z)/2);
      v.body.rotation.y=Math.atan2(back.z-front.z,front.x-back.x);
      // Separate axles follow the rail tangent at their own contact points.
      for(const [index,p] of [back,front].entries()){
        const axle=v.axles[index];axle.position.set(p.x,height,p.z);
        axle.rotation.order='YXZ';axle.rotation.y=p.angle;axle.rotation.z=-(distance-origin)/0.285;
      }
    }
    const car=vehicles[1].body;
    seat.set(0,0.30,0).applyAxisAngle(new T.Vector3(0,1,0),car.rotation.y).add(car.position);
  }
  function pose() {
    let distance=START;
    if(state==='wind')distance=START-5.5*(1-ease((time-4.55)/2.6));
    if(state==='drive')distance=T.MathUtils.lerp(START,STATION,ease(time/4.9));
    if(state==='boarding'||state==='photo')distance=STATION;
    if(state==='depart')distance=T.MathUtils.lerp(STATION,END,ease(time/2.9));
    if(state==='done')distance=END;
    positionTrain(distance);
    const jump=state==='boarding'?ease((time-0.28)/0.96):['photo','depart','done'].includes(state)?1:0;
    fox.position.copy(table.platform).lerp(seat,jump);fox.position.y+=Math.sin(Math.PI*jump)*1.12;
    fox.rotation.y=-2.4+1.85*jump;
    fox.rotation.z=jump>0&&jump<1?0.13*Math.sin(jump*Math.PI*2):0;
    tellPond(state,time);
    const active=['ready','selected','drag','return','locked'].includes(state);
    table.dots.visible=active;
    hint.visible=(state==='ready' && idle>4.7 && idle%7>3.0) || state==='selected';
    if(hint.visible)hint.children.forEach((dot,i)=>{
      const u=(idle*0.60-i*0.12+10)%1;
      dot.position.copy(drop).addScaledVector(table.trayOffset,1-u);
      dot.position.y=0.43+0.34*Math.sin(u*Math.PI);
      dot.scale.setScalar(0.105*Math.sin(Math.PI*u));
    });
    if(state==='ready')table.curve.position.y=table.trayOffset.y+(idle>4?0.22*Math.max(0,Math.sin(idle*2.35))**3:0);
    if(state==='selected')table.curve.position.y=0.65+0.10*Math.sin(idle*3);
    if(state==='return'||state==='locked'){
      const t=ease(time/(state==='return'?0.32:0.35));
      table.curve.position.lerpVectors(startPosition,endPosition,t);
      table.curve.position.y += 0.42 * Math.sin(Math.PI * t);
    }
  }
  const previousCurve=new T.Vector3(Infinity,0,0);
  let previousState='';
  let arriving=false;
  function goToSnow(byTrain){
    arriving=byTrain;
    location.hash='snow';
  }
  function enterLevel() {
    valley?.leave();
    if(yardRoot.visible)yard?.leave();
    if(moonRoot.visible)moon?.leave();
    if(starRoot.visible)star?.leave();
    if(passRoot.visible)pass?.leave();
    if(finaleRoot.visible){
      finale.leave();fox.visible=true;
      for(const car of vehicles)for(const o of [car.body,...car.axles])o.visible=true;
    }
    const ninth=finaleRoot.visible=location.hash==='#finale';
    const index=Math.max(0,levels.findIndex(level=>level.id===location.hash.slice(1)));
    const {id,name}=levels[index];
    setDestination(previousLevel,levels[index-1],'上一关');
    setDestination(nextLevel,levels[index+1],'下一关');
    const eighth=id==='pass';
    passRoot.visible=eighth;
    const seventh=id==='star';
    starRoot.visible=seventh;
    const sixth=id==='moon';
    moonRoot.visible=sixth;
    document.getElementById('restart').setAttribute('aria-label',sixth||seventh||eighth||ninth?'重置木轨':'重新摆放货车');
    const fifth=id==='yard';
    yardRoot.visible=fifth;
    sun.position.set(-9,16,10);sun.target.position.set(0,0,0);
    dusk(ninth?0.56:eighth?0.67:seventh?0.79:sixth?0.93:fifth?1:0);
    const second=id==='forest', third=id==='valley', fourth=id==='snow';
    cancel();
    forest?.cancel();valley?.cancel();snow?.cancel();
    tellPond('',0);
    for(const key of ['acorn','companion','destination','cargo','connected','placed','lesson','leg','helper','moves','yard','lights','signals','waiting'])delete canvas.dataset[key];
    valleyRoot.visible=third;
    snowRoot.visible=fourth;
    pond.visible=id==='pond';
    replay.hidden=true;
    document.getElementById('rotate').hidden=true;
    document.getElementById('guide').setAttribute('hidden','');
    woods.visible = second;
    pointer = null;
    previous = 0;
    previousState = '';
    renderer.shadowMap.needsUpdate = true;
    const target = (third||fourth) ? new T.Vector3(0,0.4,-1.22) : second ? new T.Vector3(-0.28,0.32,-0.68) : new T.Vector3(-0.48,0.4,0.4);
    camera.position.copy(target).add((third||fourth) ? new T.Vector3(0,21,24) : second ? new T.Vector3(0,17,22) : new T.Vector3(0,12.5,21.5));
    camera.lookAt(target);
    focusDistance = camera.position.distanceTo(target);
    canvas.dataset.level=id;
    document.title = '小小火车 · 送狐狸回家 · ' + name;
    canvas.parentElement.setAttribute('aria-label',name);
    if(seventh||eighth){
      if(!summit)summit=makeSummit(kit,summitStage);
      (eighth?passRoot:starRoot).add(summitStage);
      summitStage.visible=true;
    }
    if(ninth){
      fox.visible=false;
      for(const car of vehicles)for(const o of [car.body,...car.axles])o.visible=false;
      if(!finale)finale=createFinale({kit,root:finaleRoot,canvas,camera,point,setState,statusText});
      canvas.setAttribute('aria-label','把木轨铺进雪地，轻点旋转。让火车经过两座铃门，绕回原地。');
      finale.reset();
    }else if(eighth){
      if(!pass)pass=createPassingGame({kit,root:passRoot,summit,summitStage,canvas,camera,ray,point,vehicles,fox,setState,statusText,sun});
      canvas.setAttribute('aria-label','移动木轨，拨动红手柄，分别点两列火车，让它们交会通过。');
      pass.reset(hasFriend);
    }else if(seventh){
      if(!star)star=createMountainGame({summit,kit,root:starRoot,canvas,camera,ray,point,vehicles,fox,positionTrain,setState,replay,statusText,sun});
      canvas.setAttribute('aria-label','连接木轨和道岔，倒车把星星灯送到天文台。');
      star.reset(hasFriend);
    }else if(sixth){
      if(!moon)moon=createMountainGame({kit,root:moonRoot,canvas,camera,ray,point,vehicles,fox,positionTrain,setState,replay,statusText,sun});
      canvas.setAttribute('aria-label','铺好木轨，让火车一次点亮月牙灯和雪花灯，驶过山门。');
      moon.reset(hasFriend);
    }else if(fifth){
      if(!yard)yard=createYardGame({kit,root:yardRoot,canvas,camera,ray,point,vehicles,fox,positionTrain,setState,statusText,sun,dusk});
      canvas.setAttribute('aria-label','沿轨道拖动货车，给小兔子的火车让路。');
      yard.reset(hasFriend);
    }else if(fourth){
      if(!snow)snow=createSnowGame({
        kit,root:snowRoot,dusk,canvas,camera,ray,point,vehicles,fox,seat,positionTrain,setState,statusText
      });
      canvas.setAttribute('aria-label','沿脚印接好环湖铁路，轻点旋转，拖动木轨，点火车出发。');
      snow.reset(hasFriend,arriving);
      arriving=false;
    }else if(third){
      if(!valley)valley=createValleyGame({
        goToSnow,kit,root:valleyRoot,canvas,camera,ray,point,vehicles,fox,seat,positionTrain,setState,statusText
      });
      canvas.setAttribute('aria-label','拨动两个红色道岔，收集木板和齿轮，修桥回家。');
      valley.reset(hasFriend);
    }else if (second) {
      if (!forest) forest = createForestGame({
        kit, root:woods, canvas, camera, ray, point, vehicles, fox, seat, positionTrain, setState, statusText
      });
      canvas.setAttribute('aria-label','轻点木轨旋转，拖动铺轨，点火车试车');
      forest.reset();
    } else {
      document.getElementById('depart').hidden = true;
      document.getElementById('rotate').hidden = true;
      document.getElementById('guide').setAttribute('hidden','');
      delete canvas.dataset.lesson;
      canvas.setAttribute('aria-label',originalLabel);
      reset();
    }
    resize();
    requestFrame();
  }
  previousLevel.addEventListener('click',()=>{
    if(previousLevel.hidden)return;
    unlockAudio();
    location.hash=previousLevel.dataset.target;
  });
  nextLevel.addEventListener('click',()=>{
    if(nextLevel.hidden)return;
    unlockAudio();
    if(valleyRoot.visible)valley.followBird();
    else if(snowRoot.visible&&state==='snowWon')snow.departAtDusk();
    else location.hash=nextLevel.dataset.target;
  });
  window.addEventListener('hashchange',enterLevel);

  function tick(now){
    frame=0;
    // Render the opening pose once while the browser waits for a tap.
    if(soundtrack.waiting&&previous){previous=now;requestFrame();return;}
    const dt=previous?Math.min(0.35,(now-previous)/1000):0;previous=now;
    soundtrack.tick(dt);
    if(finaleRoot.visible||passRoot.visible||starRoot.visible||moonRoot.visible||yardRoot.visible){
      const level=finaleRoot.visible?finale:passRoot.visible?pass:starRoot.visible?star:moonRoot.visible?moon:yard;
      if(level.tick(dt))renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,level.view);
      requestFrame();
      return;
    }
    if (woods.visible||valleyRoot.visible||snowRoot.visible) {
      if ((snowRoot.visible?snow:woods.visible?forest:valley).tick(dt)) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene,valleyRoot.visible?valley.view():camera);
      requestFrame();
      return;
    }
    time+=dt;idle+=dt;
    if(state==='wind' && time>=7.55)ready();
    else if(state==='return' && time>=0.33){table.curve.position.copy(table.trayOffset);setState('ready');idle=0;}
    else if(state==='locked' && time>=0.62){table.curve.position.copy(slot);setState('drive');}
    else if(state==='drive' && time>=4.9)setState('boarding');
    else if(state==='boarding' && time>=1.45)setState('photo');
    else if(state==='photo' && time>=3.76)setState('depart');
    else if(state==='depart' && time>=2.9)setState('done');
    pose();
    if(previousState!==state || !previousCurve.equals(table.curve.position) || ['wind','drive','boarding','photo','depart'].includes(state)) {
      renderer.shadowMap.needsUpdate=true;
      previousCurve.copy(table.curve.position);previousState=state;
    }
    renderer.render(scene,camera);
    if(state==='done' && time>=LEVEL_PAUSE) location.hash='forest';
    else requestFrame();
  }
  function requestFrame(){if(!frame && !document.hidden && !loss)frame=requestAnimationFrame(tick);}
  new ResizeObserver(()=>{resize();previous=0;requestFrame();}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancel();forest?.cancel();valley?.cancel();snow?.cancel();yard?.cancel();moon?.cancel();star?.cancel();pass?.cancel();finale?.cancel();cancelAnimationFrame(frame);frame=0;previous=0;}else requestFrame();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();loss=true;cancelAnimationFrame(frame);frame=0;previous=0;cancel();forest?.cancel();valley?.cancel();snow?.cancel();yard?.cancel();moon?.cancel();star?.cancel();pass?.cancel();finale?.cancel();});
  canvas.addEventListener('webglcontextrestored',()=>{loss=false;previousState='';renderer.shadowMap.needsUpdate=true;resize();requestFrame();});
  enterLevel();
  soundtrack.restore();
}
try { play(); } catch(error) {
  console.error(error);
  document.querySelector('#unavailable').hidden=false;
  soundButton.hidden=true;canvas.hidden=true;
  document.querySelector('#retry').addEventListener('click',()=>location.reload());
}
