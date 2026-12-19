'use strict';

// One piece travels from the depot to the carriage and then to the toy railway.
function makePassCargo(K,root,station,summit,world,vehicles){
  const {group,material:m,box,cyl,blob,plank,batch}=K,T=THREE,V=T.Vector3;
  const {circle}=world;
  const oak=m('#ca8050',true),maple=m('#ffd18b',true),bark=m('#613a34',true);
  const red=m('#e33421',true),gold=m('#ffc24c',true),ink=m('#313043'),green=m('#157b6b',true);
  const light=new T.MeshBasicMaterial({color:0xffed8b});
  const R=2.19,angle=Math.PI/8,arc=R*angle;
  const local=(s,z)=>({x:(R+z)*Math.sin(s/R),z:(R+z)*Math.cos(s/R)-R,angle:s/R});
  function segment(parent){
    const {ribbon}=makeTrackBuilder(K,TRACK,local);
    ribbon(parent,oak,-arc+0.04,arc-0.04,-0.41,0.41,0,0.16);
    for(const z of [-0.22,0.22])ribbon(parent,maple,-arc+0.015,arc-0.015,z-0.064,z+0.064,0.156,0.067);
    batch(parent);
  }
  const piece=group(root),wood=group(piece),wrap=group(piece);
  segment(wood);
  box(wrap,red,0,0.137,0,0.212,0.255,0.875);
  summit.bow(wrap,0,0.453,0.13,1.08);
  batch(wrap);
  const source=new V(-4.47,0.892,-4.71),target=new V(passRail.park-passRail.engineGap,1.131,passRail.loop);
  const rig=group(station),base=group(rig);
  // Cantilever and travelling pulley run parallel to the two stops.
  const yaw=Math.atan2(source.z-target.z,target.x-source.x);
  const rail=group(base,source.x,0,source.z);rail.rotation.y=yaw;
  const span=Math.hypot(target.x-source.x,target.z-source.z);
  plank(rail,bark,-1.61,-0.18,0,1.18,0.39,1.12);
  box(rail,oak,-1.61,2.14,0,0.394,4.17,0.42);
  box(rail,m('#ecac55',true),-0.83,3.21,0,0.242,2.22,0.24).rotation.z=-0.79;
  box(rail,bark,span/2-0.74,4.14,0,span+2.54,0.33,0.429);
  box(rail,gold,span/2-0.65,4.16,0.226,span+2.29,0.096,0.046);
  box(rail,red,span+0.417,4.17,0,0.196,0.44,0.52);
  for(const x of [-1.64,0,span])cyl(rail,ink,x,4.15,0.239,0.109,0.109,0.055,12).rotation.x=QUARTER;
  plank(base,green,source.x,-0.16,source.z,2.36,0.81,1.38,0.18);
  plank(base,oak,source.x,0.647,source.z,2.43,0.197,1.46,0.13);
  for(const x of [-0.87,0.87])box(base,gold,source.x+x,0.32,source.z+0.705,0.13,0.79,0.078);
  const knob=new V(-6.28,2.54,-4.27),pull=1.4;
  box(base,bark,knob.x,2.86,knob.z,0.42,3.21,0.278);
  box(base,gold,knob.x,1.85,knob.z+0.16,0.12,1.68,0.07);
  box(base,bark,knob.x,3.26,-4.93,0.32,0.33,1.57);
  batch(base);
  const handle=group(rig);
  cyl(handle,gold,0,0,0,0.196,0.196,0.82).rotation.x=QUARTER;
  blob(handle,red,0,0,0.524,0.413,0.413,0.413,3);
  blob(handle,light,-0.119,0.223,0.831,0.072,0.066,0.046,1);
  const pulley=group(rig),claw=group(rig);
  box(pulley,green,0,0,0,0.56,0.688,0.664);
  cyl(pulley,gold,0,0,0.33,0.261,0.261,0.114,18).rotation.x=QUARTER;
  cyl(pulley,bark,0,0,0.415,0.081,0.081,0.071).rotation.x=QUARTER;
  const cord=cyl(rig,ink,0,0,0,0.036,0.036,1,9);
  cyl(claw,gold,0,0.644,0,0.145,0.18,0.202);
  const fingers=[-1,1].map(k=>{
    const hook=group(claw,k*0.079,0.589,0);
    box(hook,gold,k*0.29,-0.09,0,0.723,0.092,0.122).rotation.z=-k*0.35;
    box(hook,gold,k*0.604,-0.344,0,0.092,0.346,0.125);
    box(hook,bark,k*0.552,-0.472,0,0.118,0.144,0.164);
    return hook;
  });
  const glow=world.glow;
  const shine=glow(station,source.x,1.19,source.z+0.27,3.12,0);
  const bed=glow(station,target.x,target.y,target.z+0.12,2.63,0);
  const rest=1.88,high=2.62;
  function crane(u,y,closed,lever){
    handle.position.copy(knob);handle.position.y-=pull*lever;
    pulley.position.lerpVectors(source,target,u);pulley.position.y=4.128;
    claw.position.copy(pulley.position);claw.position.y=y;
    cord.position.copy(pulley.position);cord.scale.y=4.12-y-0.67;
    cord.position.y=4.12-cord.scale.y/2;
    fingers.forEach((h,i)=>h.rotation.z=(i?1:-1)*(1-closed)*0.61);
  }
  function place(p,rotation=0,bow=1){
    piece.visible=true;piece.position.copy(p);piece.rotation.set(0,rotation,0);
    wrap.visible=bow>0.001;wrap.scale.setScalar(Math.max(0.001,bow));
  }
  function wagon(){
    const body=vehicles[1].body;
    place(body.position.clone().add(new V(0,target.y-0.54,0)),body.rotation.y);
  }
  function reset(loaded,time){
    bed.material.opacity=0;shine.material.opacity=loaded?0:0.4+0.24*Math.sin(time*4);
    crane(0,rest,0,0);
    if(loaded)wagon();else place(source);
  }

  // The final eighth and the seventh (fitted by the rabbits) use the
  // same radius, rail gauge and join offsets as the rest of the circle.
  const center=circle.position.clone().add(new V(passRail.plaza.x,0,passRail.plaza.z));
  const hint=group(circle,R*Math.sin(angle),0.012,R*Math.cos(angle));
  const gap=center.clone().add(hint.position);gap.y=0;
  const loose=center.clone().add(new V(-3.32,0,1.71));
  segment(hint);hint.rotation.y=angle;
  const amber=new T.MeshBasicMaterial({color:0xffdd72,transparent:true,depthWrite:false});
  hint.traverse(o=>{if(o.isMesh){o.material=amber;o.castShadow=false;}});
  const wrong=group(circle);
  plank(wrong,oak,0,0,0,2.28,0.16,0.82,0.075);
  for(const z of [-0.22,0.22])box(wrong,maple,0,0.192,z,2.28,0.074,0.122);
  const seventh=group(circle);
  segment(seventh);seventh.rotation.y=-angle;
  const toy=group(circle),cars=makeRollingStock(K,toy);
  toy.scale.setScalar(0.489);
  function spin(distance){
    const r=R/toy.scale.x;
    for(const car of cars){
      const middle=(distance+car.offset)/r;
      for(let i=0;i<2;i++){
        const a=middle+(i?1:-1)*car.half/r;
        car.axles[i].position.set(r*Math.sin(a),0.748,r*Math.cos(a));
        car.axles[i].rotation.set(0,a,-distance/0.285,'YXZ');
      }
      car.body.position.lerpVectors(car.axles[0].position,car.axles[1].position,0.5);
      car.body.rotation.y=middle;
    }
  }
  const {mum,children,baubles,switchBox,handle:gate}=summit.village;
  function family(on){
    switchBox.visible=gate.visible=!on;
    for(const b of baubles)b.visible=!on;
    if(!on){
      mum.position.set(3.99,0,1.16);mum.rotation.y=0;
      mum.head.rotation.y=0;
    }
  }
  function square(age,time,show,complete){
    family(true);
    const push=show?step(age,1.03,1.28):1;
    const tryFit=show?step(age,2.37,1.04)-step(age,3.84,0.84):0;
    seventh.position.set(-R*Math.sin(angle)-0.72*(1-push),0.6*(1-push),R*Math.cos(angle)+0.92*(1-push));
    wrong.visible=show;
    wrong.position.set(0.93-0.09*tryFit,0.52-0.23*tryFit,3.21-1.17*tryFit);
    wrong.rotation.y=angle+0.14*Math.sin(time*13)*tryFit;
    mum.position.set(show?2.49-0.14*tryFit:3.32,0,show?9.02-0.29*tryFit:5.93);
    mum.rotation.y=show?-1.34-0.59*tryFit:-1.27;
    mum.pose(complete?1.24:0.13,0.09*Math.sin(time*4),1.16);
    mum.head.rotation.y=show?0.58*Math.sin(time*11)*step(age,3.34,0.44):0;
    children.forEach((kid,i)=>{
      const help=show&&!i?1-push:0;
      kid.position.set(i?2.6:-2.26-0.4*help,complete?0.33*Math.abs(Math.sin(time*5+i)):0,show?(i?5.18:8.54+0.43*help):4.43);
      kid.rotation.y=i?-0.89:show?1.74:0.86;
      kid.pose(complete?1.21:0.13,0.08*Math.sin(time*4),0.96);
    });
    hint.visible=!complete&&(!show||age>2.02);
    amber.opacity=0.34+0.19*Math.sin(time*6);
    spin(complete?-4.55+4.21*(age-Math.min(age,0.72)/2): -4.55);
  }
  function step(t,a,b){return ease((t-a)/b);}
  return {handle,knob,pull,source,target,high,rest,claw,pulley,bed,shine,crane,place,piece,wagon,reset,loose,gap,hint,family,square};
}

// The controls use projected positions, so camera zoom and tablet aspect
// ratio do not change the required finger travel or the hit areas.
function createCargoActions({cargo,view,canvas,fox,crew,change,phase,done}){
  const {source,target,knob,pull,high,rest,bed,gap,loose,place,crane}=cargo;
  const V=THREE.Vector3,guide=document.getElementById('guide');
  const upper=source.clone();upper.y=high;
  const end=target.clone();end.y=high;
  const red=knob.clone();red.z+=0.52;
  const low=red.clone();low.y-=pull;
  let grab=null,selected=false,wait=0,drop=0,slide=0,offset=0;
  const moving=new V();
  const step=(t,a,len)=>ease((t-a)/len);
  const local=name=>['passDock','passHook','passGrab','passSlide','passStow'].includes(name);
  const plaza=name=>['passFinal','passFit','passSnap','passWon'].includes(name);
  function screen(p){
    const v=p.clone().project(view),b=canvas.getBoundingClientRect();
    return {x:b.left+b.width*(1+v.x)/2,y:b.top+b.height*(1-v.y)/2};
  }
  function dismiss(){
    wait=0;guide.setAttribute('hidden','');
    delete canvas.dataset.helper;
  }
  function cancel(e){
    if(!grab||e&&grab.id!==e.pointerId)return;
    const id=grab.id;
    grab=null;selected=false;slide=drop=0;dismiss();
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  }
  function reset(){
    cancel();dismiss();selected=false;slide=drop=offset=0;
    cargo.piece.visible=false;cargo.family(false);
  }
  function act(to){
    selected=false;dismiss();
    if(to==='passGrab'){
      offset=drop;change(to,'吊钩抓住弯轨了。');soundtrack.effect('lever');
    }else if(to==='passStow'){
      offset=slide;change(to,'把弯轨放进车厢。');soundtrack.effect('lift');
    }else{
      if(grab)moving.copy(gap);else moving.copy(loose);
      change('passSnap','最后一块木轨接上了！');soundtrack.effect('ready');
    }
  }
  function down(e){
    const mode=phase();
    if(grab||e.button!==0||!['passHook','passSlide','passFit'].includes(mode))return;
    const x=e.clientX,y=e.clientY;
    const near=(p,r=0.091)=>{
      const q=screen(p);
      return Math.hypot(q.x-x,q.y-y)<Math.max(36,canvas.clientHeight*r);
    };
    unlockAudio();dismiss();
    if(mode==='passHook'){
      if(!(near(red,0.125)||near(source,0.117)||near(cargo.claw.position)))return;
    }else if(mode==='passSlide'){
      if(near(target,0.148)){act('passStow');return;}
      if(!(near(upper,0.15)||near(cargo.pulley.position,0.12)||near(red)))return;
    }else{
      if(selected&&near(gap,0.145)){act('passSnap');return;}
      if(!near(loose,0.148))return;
      moving.copy(loose);
    }
    grab={id:e.pointerId,x,y,moved:false};
    canvas.setPointerCapture(e.pointerId);
    soundtrack.effect('lift');
  }
  function move(e){
    if(!grab||e.pointerId!==grab.id)return;
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
    if(!grab.moved&&Math.hypot(dx,dy)<6)return;
    grab.moved=true;
    if(phase()==='passHook')drop=clamp(dy/(screen(low).y-screen(red).y));
    if(phase()==='passSlide')slide=clamp(dx/(screen(end).x-screen(upper).x));
    if(phase()==='passFit'){
      const b=canvas.getBoundingClientRect();
      const p=new V(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height,0).unproject(view);
      const ray=p.sub(view.position);
      moving.copy(view.position).addScaledVector(ray,-view.position.y/ray.y);
    }
  }
  function up(e){
    if(!grab||e.pointerId!==grab.id)return;
    move(e);
    const tap=!grab.moved;
    if(phase()==='passHook'){
      if(tap||drop>0.47)act('passGrab');else drop=0;
    }else if(phase()==='passSlide'){
      if(slide>0.64)act('passStow');else {selected=true;slide=0;}
    }else if(!tap&&moving.distanceTo(gap)<1.21)act('passSnap');
    else selected=tap;
    grab=null;
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  function teach(dt,from,to,kind){
    if(grab)return;
    wait+=dt;
    const t=(wait-2.3)%5.1;
    if(t<0||t>2.24){guide.setAttribute('hidden','');delete canvas.dataset.helper;return;}
    canvas.dataset.helper=kind;
    const p=from.clone().lerp(to,step(t,0.39,1.49)).project(view);
    guide.removeAttribute('hidden');
    guide.style.left=(50+p.x*50)+'%';guide.style.top=(50-p.y*50)+'%';
    guide.style.transform='translate(-25%,-21%)';
    guide.querySelector('.pulse').style.opacity=String(1-step(t,1.63,0.57));
  }
  function load(dt,t,clock){
    const mode=phase(),dock=mode==='passDock',picking=mode==='passGrab',stow=mode==='passStow';
    let height=rest,x=0,closed=0,pullDown=0;
    if(dock){
      drop=slide=0;
      if(t>=1.64){dismiss();change('passHook','下拉红手柄，吊起弯轨。');}
    }else if(mode==='passHook'){
      teach(dt,red,low,'lower');
      pullDown=drop;height=rest+(source.y-rest)*drop;
      cargo.shine.material.opacity=0.53+0.34*Math.sin(clock*5);
    }else if(picking){
      const lift=step(t,0.62,0.98),down=offset+(1-offset)*step(t,0,0.34);
      closed=step(t,0.28,0.34);
      height=rest+(source.y-rest)*down+(high-source.y)*lift;
      pullDown=down*(1-lift);
      if(t>=1.68){dismiss();change('passSlide','把吊起的弯轨移到空车厢。');}
    }else if(mode==='passSlide'){
      teach(dt,upper,target,'moveCargo');
      x=slide;height=high;closed=1;
    }else{
      x=(offset+(1-offset)*step(t,0,0.48))*(1-step(t,1.98,0.92));
      height=high-(high-target.y)*step(t,0.51,0.68)+(high-target.y)*step(t,1.51,0.51)
        -(high-rest)*step(t,2.86,0.4);
      closed=1-step(t,1.19,0.32);
    }
    crane(x,height,closed,pullDown);
    const part=source.clone().lerp(target,x);
    if(picking)part.y=source.y+(high-source.y)*step(t,0.62,0.98);
    if(mode==='passSlide'||stow)part.y=height;
    if(stow&&t>=1.19)cargo.wagon();else place(part);
    if(picking||mode==='passSlide'||stow)cargo.shine.material.opacity=0;
    bed.material.opacity=mode==='passSlide'?0.74+0.25*Math.sin(clock*6):0;
    const exit=dock?step(t,0.45,0.81):1,back=stow?step(t,2.14,0.81):0;
    const platform=new V(-0.76,0.334,-4.61);
    fox.position.lerp(platform,exit);fox.position.y+=Math.sin(Math.PI*exit)*1.15;
    fox.position.lerp(new V(0.57,2.22,passRail.loop+0.18),back);
    fox.position.y+=Math.sin(Math.PI*back)*1.06;
    fox.rotation.y=(-0.76-1.77*exit)*(1-back)-0.15*Math.sin(clock*2);
    const shift=stow?step(t,1.62,0.63):0;
    crew.squirrel.position.x-=0.31*shift;
    crew.squirrel.position.z-=0.2*shift;
    crew.squirrel.scale.setScalar(0.61-0.09*shift);
    crew.scarf.position.copy(fox.position);crew.scarf.position.y+=0.534;
    crew.scarf.quaternion.copy(fox.quaternion);
    if(stow&&t>=3.46)done();
    return stow?1-step(t,2.45,0.98):1;
  }
  function finish(dt,t){
    const mode=phase();
    if(mode==='passFinal'){
      cargo.wagon();
      const move=step(t,0.87,1.46);
      const p=cargo.piece.position.clone().lerp(loose,move);
      p.y+=1.84*Math.sin(Math.PI*move);
      p.x-=0.46*Math.sin(Math.PI*move);
      place(p,0,1-step(t,1.84,0.49));
      if(t>=2.8){dismiss();change('passFit','把弯轨拼到圆圈的缺口。');}
    }else if(mode==='passFit'){
      teach(dt,loose,gap,'finishCircle');
      const p=grab?.moved?moving:loose;
      const close=p.distanceTo(gap)<1.21;
      const from=close?gap:p;
      place(new V(from.x,grab||selected?0.34:0,from.z),close?Math.PI/8:0,0);
    }else if(mode==='passSnap'){
      const u=step(t,0,0.46),p=moving.clone().lerp(gap,u);
      p.y+=0.36*Math.sin(Math.PI*u);
      place(p,(moving.equals(loose)?u:1)*Math.PI/8,0);
      if(t>0.58)change('passWon','圆形铁路接通了，小火车开动了！');
    }else place(gap,Math.PI/8,0);
  }
  return {reset,cancel,local,plaza,load,finish};
}
