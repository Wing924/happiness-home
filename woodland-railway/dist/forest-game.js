'use strict';

function createForestGame({kit, root, canvas, camera, ray, point, vehicles, fox, seat, positionTrain, setState, statusText}) {
  const board = makeForest(kit,root);
  const {pieces, grid, markers, acorn} = board;
  const acornHome = acorn.position.clone();
  const tellStory=forestStory(kit,root,camera,fox,acorn,seat,vehicles[1].body);
  const start = -2.03;
  const playButton = document.getElementById('depart');
  const rotateCue = document.getElementById('rotate');
  const guide=document.getElementById('guide');
  const pulse=guide.querySelector('.pulse');
  const first=pieces[0];
  const lessonSlot=snapPlacement(board,{...first,turn:0},board.entrance);
  const landing=new THREE.Vector3(lessonSlot.x,0.04,lessonSlot.z);
  let lesson, spinFrom, spinTime=0;
  const ghostMaterial = new THREE.MeshBasicMaterial({
    color: 0xffef9b, transparent:true, opacity:0.45, depthWrite:false
  });
  for (const piece of pieces) {
    piece.ghost = piece.body.clone();
    piece.ghost.traverse(obj => {
      if (!obj.isMesh) return;
      obj.material = ghostMaterial;
      obj.castShadow = false;
    });
    piece.ghost.visible=false;
    root.add(piece.ghost);
  }
  let action, selected, travelTime, stop, phase, elapsed, distance, bonus, meeting, progress;
  let idle = 0;
  let dirty = true;
  let path;

  function change(name) {
    phase = name;
    elapsed = 0;
    dirty = true;
    setState(name);
  }

  function showPiece(piece) {
    if (piece.placement) {
      piece.body.position.set(piece.placement.x,0,piece.placement.z);
      piece.body.scale.setScalar(1);
    } else {
      piece.body.position.copy(piece.home);
      piece.body.scale.setScalar(0.90);
    }
    piece.body.rotation.y = piece.turn * QUARTER;
    piece.ghost.visible = false;
    dirty = true;
  }

  function updateEnds() {
    const ends = lesson ? [board.entrance] : openEnds(board,action?.piece);
    markers.forEach((marker,index) => {
      const p = ends[index];
      marker.visible = Boolean(p);
      if (p) marker.position.set(p.x,0,p.z);
    });
    path = traceForest(board);
    canvas.dataset.connected = String(path.complete);
    canvas.dataset.placed = String(pieces.filter(p => p.placement).length);
    dirty = true;
  }

  function reset() {
    action = selected = null;
    lesson='tap';
    guide.setAttribute('hidden','');
    delete canvas.dataset.lesson;
    distance = start;
    bonus = false;
    progress = 0;
    delete canvas.dataset.companion;
    delete canvas.dataset.acorn;
    acorn.visible = true;
    acorn.position.copy(acornHome);
    acorn.scale.setScalar(1);
    grid.visible = false;
    idle = 0;
    for (const piece of pieces) {
      piece.body.visible=false;
      piece.turn = piece.initialTurn;
      piece.placement = null;
      showPiece(piece);
    }
    change('tunnel');
    updateEnds();
    markers.forEach(marker=>{marker.visible=false;});
    playButton.hidden=rotateCue.hidden=true;
    statusText.textContent='小火车从山洞驶进森林。轻点可跳过。';
  }

  function startBuilding(){
    distance=start;
    first.body.visible=true;
    canvas.dataset.lesson=lesson;
    idle=0;
    change('build');
    updateEnds();
    statusText.textContent = '跟着小手，轻点托盘里的弯轨，让它转个方向。';
  }

  function beginTrip() {
    if (!root.visible || phase !== 'build' || action) return;
    if(lesson){
      if(lesson==='tap') teachTap();
      else place(first,lessonSlot);
      return;
    }
    unlockAudio();
    selected = null;
    stop = path.complete ? path.length + 4.1 : path.length - 1.23;
    // Both solutions end in a bend or a straight. Only the bend starts at the acorn.
    const lastBend = path.length - QUARTER*FOREST.radius;
    bonus = path.complete && separation(path.sample(lastBend),acornHome)<0.5;
    meeting = bonus ? lastBend-0.39-vehicles[1].offset : stop-0.94;
    travelTime = Math.max(1.1, ((path.complete?meeting:stop)-start)/2.35);
    markers.forEach(marker => {marker.visible=false;});
    change(path.complete ? 'crossing' : 'trial');
  }

  function pick(p) {
    const available=pieces.filter(piece=>piece.body.visible);
    const candidates = available.filter(piece => ray.intersectObject(piece.body,true).length);
    if (candidates.length) return candidates[0];
    // The spaces between the rails and the rest of a tray compartment are touchable.
    if (p.z >= 2.93 && p.z <= 6.85) {
      return available.find(piece => !piece.placement && Math.abs(p.x-piece.home.x)<1.18);
    }
    return available.find(piece => piece.placement && separation(p,piece.placement)<0.96);
  }

  function teachTap() {
    if (!root.visible || phase!=='build' || action || lesson!=='tap') return;
    unlockAudio();
    spinFrom=first.body.rotation.y;
    spinTime=0;
    first.turn=0;
    lesson='drag';
    canvas.dataset.lesson=lesson;
    selected=first;
    idle=0;
    rotateCue.hidden=true;
    guide.setAttribute('hidden','');
    soundtrack.effect('rotate');
    statusText.textContent='转好了！把弯轨拖到发光的缺口，也可以直接点缺口。';
  }

  function targetFor(piece,p) {
    if (!lesson) return snapPlacement(board,piece,p);
    if (lesson==='drag' && (separation(p,landing)<1.56 || separation(p,board.entrance)<0.95)) return lessonSlot;
    return null;
  }

  function place(piece, position) {
    if (lesson && position) {
      lesson=null;
      delete canvas.dataset.lesson;
      for (const item of pieces) item.body.visible=true;
      statusText.textContent='接好了！接着铺到红桥，轻点木轨可以旋转。';
    }
    piece.placement = position;
    showPiece(piece);
    selected = lesson==='drag'?first:null;
    updateEnds();
    soundtrack.effect(position?(path.complete?'ready':'place'):'drop');
    if (path.complete) statusText.textContent = '轨道接通了，点火车出发。';
  }

  function down(event) {
    if (!root.visible || phase !== 'build' || action || event.button !== 0) return;
    const p = point(event);
    if (!p) return;
    unlockAudio();
    idle = 0;
    if (!lesson && (vehicles.some(vehicle => ray.intersectObject(vehicle.body,true).length) ||
        (p.x < board.entrance.x - 1.4 && Math.abs(p.z-board.entrance.z)<0.95))) {
      beginTrip();
      return;
    }
    const piece = pick(p);
    if (!piece) {
      if (selected) {
        const target = targetFor(selected,p);
        if (target) place(selected,target);
      }
      return;
    }
    if (lesson) {
      spinTime=1;
      first.ghost.visible=false;
      if (lesson==='drag') showPiece(first);
    }
    canvas.setPointerCapture(event.pointerId);
    action = {id:event.pointerId, piece, x:event.clientX, y:event.clientY,
      grab:piece.body.position.clone().sub(p), dragging:false};
  }

  function move(event) {
    if (!action || event.pointerId !== action.id) return;
    const p = point(event);
    if (!p) return;
    if (!action.dragging) {
      if (Math.hypot(event.clientX-action.x,event.clientY-action.y)<(lesson?13:6)) return;
      if (lesson==='tap') { action.swiped=true; return; }
      action.dragging = true;
      soundtrack.effect(action.piece.placement?'remove':'lift');
      selected = null;
      grid.visible = !lesson;
      change('placing');
      updateEnds();
    }
    const {piece,grab} = action;
    const x = clamp(p.x+grab.x,-7,7);
    const z = clamp(p.z+grab.z,-6.2,6.7);
    piece.body.position.set(x,0.91,z);
    piece.body.scale.setScalar(1);
    action.target = p.z < 3.0 ? targetFor(piece,{x,z}) : null;
    if (!action.target && p.z < 3.0) action.target = targetFor(piece,p);
    piece.ghost.visible = Boolean(action.target);
    if (action.target) {
      piece.ghost.position.set(action.target.x,0.035,action.target.z);
      piece.ghost.rotation.y = piece.body.rotation.y;
    }
    action.toTray = p.z >= 3.0;
    dirty = true;
  }

  function up(event) {
    if (!action || event.pointerId !== action.id) return;
    move(event);
    const {piece, dragging, target, toTray, swiped} = action;
    action = null;
    idle = 0;
    grid.visible = false;
    change('build');
    if (lesson && !dragging) {
      if (!swiped) teachTap();
      return;
    }
    if (dragging) {
      place(piece, toTray ? null : target || piece.placement);
      if (!target && !toTray) selected = piece;
    } else {
      piece.turn = (piece.turn+3)%4;
      if (piece.placement) {
        piece.placement = snapPlacement(board,piece,piece.placement);
      }
      showPiece(piece);
      selected = piece;
      updateEnds();
      soundtrack.effect(path.complete?'ready':'rotate');
    }
  }

  function cancel(event) {
    if (!action || (event && event.pointerId !== action.id)) return;
    showPiece(action.piece);
    if(lesson==='drag')selected=first;
    action = null;
    grid.visible = false;
    change('build');
    updateEnds();
  }

  function pinToScene(element, position, height) {
    const screen = position.clone();
    screen.y += height;
    screen.project(camera);
    element.style.left = (screen.x + 1) * 50 + '%';
    element.style.top = (1 - screen.y) * 50 + '%';
  }

  function leaveForestStop(){
    if (bonus) {
      canvas.dataset.acorn='true';
      canvas.dataset.companion='squirrel';
    }
    travelTime = Math.max(1.25,(stop-meeting)/1.83);
    progress=0;
    change('onward');
  }

  function skip(){
    if (phase==='tunnel'||phase==='acorn') startBuilding();
    else if (phase==='gift'||phase==='farewell') leaveForestStop();
    else return false;
    return true;
  }

  function updateTrip() {
    if (phase==='tunnel') {
      const t=clamp(elapsed/2.86);
      distance=THREE.MathUtils.lerp(board.approach.from,start,t*(1+t-t*t));
      if(t===1){
        change('acorn');
        statusText.textContent='松鼠的金橡果滚到巨石后面了。轻点可跳过。';
      }
    } else if (phase==='acorn') {
      if (elapsed>=6.12) startBuilding();
    } else if (phase==='crossing' || phase==='trial') {
      progress=ease(elapsed/travelTime);
      distance=THREE.MathUtils.lerp(start,path.complete?meeting:stop,progress);
      if(progress<1) return;
      if(path.complete) {
        change(bonus?'gift':'farewell');
        statusText.textContent=bonus?'小狐狸捡起橡果，松鼠跳上车，送给它一颗松果。':'小狐狸和树上的松鼠挥手告别。';
      } else {
        change('pause');
      }
    } else if (phase==='gift'||phase==='farewell') {
      if(elapsed>=(bonus?5.39:2.93)) leaveForestStop();
    } else if (phase==='onward') {
      progress=ease(elapsed/travelTime);
      distance=THREE.MathUtils.lerp(meeting,stop,progress);
      if(progress<1) return;
      change('won');
      if (bonus) {
        acorn.position.copy(pieces[0].home);
        acorn.position.y+=0.10;
        acorn.scale.setScalar(1.35);
        acorn.visible=true;
      }
      statusText.textContent=bonus?'松鼠和小狐狸一起过桥了！':'火车过桥了！';
    } else if (phase==='won' && elapsed>=LEVEL_PAUSE) {
      location.hash='valley';
    } else if (phase==='pause' && elapsed>0.74) {
      change('backing');
    } else if (phase==='backing') {
      const t = ease(elapsed/Math.min(2.9,travelTime));
      distance = THREE.MathUtils.lerp(stop,start,t);
      if (t===1) {
        change('build');
        updateEnds();
        statusText.textContent = '火车退回来了。可以继续调整轨道。';
      }
    }
  }

  // The demonstration changes the display angle only. The child commits the turn.
  function guideLesson(dt) {
    const active=phase==='build' && !!lesson && !action;
    rotateCue.hidden=!(active && lesson==='tap');
    if(!active){
      guide.setAttribute('hidden','');
      return;
    }
    const finger=first.home.clone();
    let scale=1, ring=0;
    if(lesson==='tap'){
      const t=idle%3.15;
      const press=ease((t-0.28)/0.29)*(1-ease((t-0.66)/0.23));
      const demo=ease((t-0.56)/0.67)*(1-ease((t-1.82)/0.56));
      first.body.rotation.y=QUARTER*(1-demo);
      first.body.position.y=first.home.y+0.22*demo;
      finger.y+=0.46+0.4*(1-press);
      finger.x+=0.25;
      scale=1-0.17*press;
      ring=clamp((t-0.52)/0.59);
      pinToScene(rotateCue,first.home,1.98);
      rotateCue.style.transform='translate(-50%,-50%) rotate('+demo*90+'deg)';
    } else {
      spinTime+=dt;
      const spin=ease(spinTime/0.36);
      first.body.rotation.y=spinFrom*(1-spin);
      first.body.position.y=first.home.y+0.21*Math.sin(spin*Math.PI);
      first.ghost.visible=true;
      first.ghost.position.copy(landing);
      first.ghost.rotation.y=0;
      const t=idle%2.85;
      const u=ease((t-0.54)/1.35);
      finger.lerp(landing,u);
      finger.y+=0.46+0.34*Math.sin(u*Math.PI);
      scale=0.87+0.13*ease((t-1.93)/0.27);
      ring=clamp((t-1.91)/0.55);
      if(t<0.37 || t>2.50) {
        guide.setAttribute('hidden','');
        return;
      }
    }
    pinToScene(guide,finger,0);
    guide.removeAttribute('hidden');
    guide.style.transform='translate(-25%,-21%) scale('+scale+')';
    pulse.style.transform='scale('+(0.6+1.04*ring)+')';
    pulse.style.opacity=String(4*ring*(1-ring));
  }

  function tick(dt) {
    elapsed += dt;
    idle += dt;
    updateTrip();
    positionTrain(distance,path.sample,start);
    fox.position.copy(seat);
    const lookBack = path.complete ? ease((distance-path.length)/3) : 0;
    fox.rotation.y = -0.63 + vehicles[1].body.rotation.y * (1-lookBack);
    fox.rotation.z = 0;
    tellStory(phase,elapsed,bonus,progress);
    playButton.hidden = !!lesson || phase!=='build' || (!path.complete && (path.length===0 || idle<2));
    if (!playButton.hidden) pinToScene(playButton,vehicles[0].body.position,2.34);
    guideLesson(dt);
    const refresh = dirty || !!lesson || !['build','won'].includes(phase);
    dirty = false;
    return refresh;
  }

  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  rotateCue.addEventListener('click',teachTap);
  playButton.addEventListener('click',beginTrip);
  return {reset, tick, cancel, beginTrip, skip};
}
