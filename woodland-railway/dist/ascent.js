'use strict';

// Landmarks shared by the two boards and the mountainside.
function makeWindmill(K,parent,x,y,z,size=1){
  const {group,material:m,cyl,box,blob,batch}=K;
  const milk=m('#fff0c9',true),red=m('#c8432f',true),roof=m('#e35a32',true);
  const brown=m('#845131',true),teal=m('#317066',true),gold=m('#ffc235',true),oak=m('#bc7439',true);
  const base=group(parent,x,y,z);
  base.scale.setScalar(size);
  const tower=group(base);
  cyl(tower,milk,0,1.82,0,0.91,1.42,3.64,16);
  cyl(tower,red,0,3.6,0,1.25,1.25,0.18,16);
  cyl(tower,roof,0,4.23,0,0.1,1.34,1.16,16);
  blob(tower,gold,0,4.91,0,0.19,0.21,0.19,1);
  cyl(tower,oak,0,0.21,0,1.46,1.49,0.4,16);
  box(tower,teal,0,0.75,1.41,0.8,1.48,0.24);
  cyl(tower,brown,0,3.09,1.02,0.18,0.18,1.25,16).rotation.x=QUARTER;
  const sails=group(base,0,3.09,1.69);
  for(let i=0;i<4;i++){
    const blade=group(sails);
    blade.rotation.z=i*QUARTER;
    box(blade,brown,0,1.27,0,0.105,2.54,0.126);
    for(let j=0;j<6;j++)box(blade,milk,0.27,0.86+j*0.29,0,0.49,0.26,0.09);
    box(blade,red,0.27,2.49,0,0.53,0.13,0.11);
  }
  cyl(sails,red,0,0,0.09,0.33,0.33,0.23,18).rotation.x=QUARTER;
  blob(sails,gold,0,0,0.24,0.17,0.17,0.14,2);
  batch(tower);batch(sails);
  return sails;
}

function mountain(K,parent,x,y,z,r,h,color){
  const {group,material:m,cyl,blob}=K;
  const g=group(parent,x,y,z);
  g.scale.set(r,h,r);
  g.rotation.y=x*0.61;
  const snow=m('#f0f8ff');
  cyl(g,m(color),0,0.5,0,0.065,1,1,8);
  cyl(g,snow,0,0.845,0,0.045,0.437,0.39,8);
  for(let i=0;i<8;i+=2){
    const a=i*Math.PI/4;
    const ridge=group(g);
    ridge.rotation.y=a;
    blob(ridge,snow,0,0.66,0.384,0.12,0.094,0.057,1).rotation.x=-0.73;
  }
}

// Keep the rails, bogies and passengers in the same tilted coordinate system.
function makeAscent(K,scene,vehicles,fox,seat,positionTrain,board){
  const {group,material:m,box,cyl,blob,batch,random}=K;
  const {bird,wings,squirrel}=board;
  const V=THREE.Vector3;
  const view=new THREE.PerspectiveCamera(34,1,0.2,96);
  const root=group(scene),slope=group(root),fixed=group(slope);
  root.visible=false;
  slope.rotation.z=0.183;
  const snow=m('#edf6ff'),pine=m('#296c60',true),fir=m('#215453',true);
  const wood=m('#965833',true),grass=m('#9aba62'),rock=m('#6e8279');
  const sky=box(root,new THREE.MeshBasicMaterial({color:'#a7d9ef'}),0,2,-36,160,90,1);
  sky.castShadow=false;
  const plain=group(root);
  box(plain,grass,0,-5.51,-9,100,2,50);
  for(let i=0;i<11;i++){
    const x=-39+7.7*i;
    mountain(K,plain,x,-5,-24+random()*6,7+random()*4,6.38+random()*2.58,i%2?'#819fae':'#699297');
    blob(plain,m('#74a36b'),x,-5.1,-13,8,3+random()*2,6,1);
  }
  for(let i=0;i<5;i++){
    const x=-22+i*10,y=3.05+random()*1.5;
    for(let j=-1;j<=1;j++)blob(plain,snow,x+j*1.22,y,-16,1.49,1.06-0.42*Math.abs(j),1.21,1);
  }
  const mill=makeWindmill(K,root,-5.4,-3.74,-8.65,0.93);
  blob(plain,m('#aec06a'),-5.4,-4.8,-8.65,5.32,1.27,4.6,2);
  for(let i=0;i<31;i++){
    const x=random()*31-18;
    if(Math.abs(x+5.4)<2.17)continue;
    const y=0.86+random()*1.68;
    cyl(plain,i%3?pine:m('#cc752d'),x,-4.5+y/2,-6-random()*6,0.03,0.85,y,9);
  }
  batch(plain);
  // One ribbon describes the winding ledge, both rails and the axle tangents.
  function sample(x,lateral=0){
    const u=clamp(x,-9,9)*Math.PI/9;
    const angle=Math.atan(1.54*Math.PI/9*Math.sin(u));
    return {x:x+lateral*Math.sin(angle),z:1.54*Math.cos(u)+lateral*Math.cos(angle),angle};
  }
  const track=makeTrackBuilder(K,TRACK,sample);
  track.ribbon(fixed,rock,-21,21,-2.31,2.38,-13,12.72);
  track.ribbon(fixed,grass,-21,0,-2.35,2.41,-0.31,0.29);
  track.ribbon(fixed,snow,0,21,-2.35,2.41,-0.31,0.29);
  track.segment(fixed,-21,18);
  for(let i=0;i<32;i++){
    const p=sample(-6+random()*7,random()*4.2-2.1);
    blob(fixed,snow,p.x,-0.032,p.z,0.52+random()*0.68,0.068,0.39+random()*0.51,1);
  }
  for(let i=0;i<17;i++){
    const x=-16+i*1.46;
    if(x>-13&&x<-4)continue;
    const p=sample(x,-2.94);
    const g=group(fixed,p.x,-0.08,p.z);
    g.rotation.z=-slope.rotation.z;
    g.scale.setScalar(0.78+random()*0.69);
    blob(g,x<0?grass:snow,0,-1.01,0,1.92,1.36,1.76,1);
    cyl(g,wood,0,0.69,0,0.15,0.19,1.42,9);
    for(let j=0;j<3;j++){
      const r=1.11-j*0.19,y=1.45+j*0.65;
      cyl(g,i%3?pine:fir,0,y,0,0.04,r,1.54,9);
      if(x>-3) cyl(g,snow,0,y+0.29,0,0.04,r*0.86,1.27,9);
    }
  }
  for(let i=0;i<26;i++){
    const p=sample(-17+i*1.06,1.95+random()*0.25);
    blob(fixed,rock,p.x,-0.62,p.z,0.81,0.79,0.68,1);
    if(p.x>-2)blob(fixed,snow,p.x,0.025,p.z,0.73,0.29,0.62,1);
    else if(i%2===0)for(let j=0;j<3;j++)
      blob(fixed,m('#edb444'),p.x+j*0.23,0.17,p.z-0.16,0.136,0.2+random()*0.24,0.13,1);
  }
  const pass=group(fixed,9,0,-1.54);
  pass.rotation.y=-QUARTER;
  makeTunnel(K,pass,0,0,-8,true);
  box(pass,rock,0,-4.1,-4,6.7,8,8);
  for(const x of [-2.9,2.84]){
    blob(pass,rock,x,0.32,-3,1.46,2.3,3.2,1);
    blob(pass,snow,x,2.18,-3,1.18,0.71,3.04,1);
  }
  batch(fixed);
  const flakes=new THREE.BufferGeometry();
  const points=[];
  for(let i=0;i<520;i++)points.push(random()*23-11,random()*14-2,random()*12-6);
  flakes.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const fall=new THREE.Points(flakes,new THREE.PointsMaterial({size:0.069,color:0xffffff,transparent:true,depthWrite:false}));
  slope.add(fall);
  const steam=Array.from({length:6},()=>blob(slope,snow,0,0,0,1,1,1,1));
  const train=vehicles.flatMap(v=>[v.body,...v.axles]).concat(fox);
  const home=bird.parent;
  function show(active){
    root.visible=active;
    (active?slope:scene).add(...train);
    (active?slope:home).add(bird,squirrel);
    if(!active)fox.rotation.set(0,0,0);
  }
  function ride(t,aspect,friend){
    const x=-11+3.76*t;
    const cold=ease((x+3)/5);
    const shiver=cold*(1-ease((x-5)/2));
    const tremble=shiver*Math.sin(32*t);
    const tunnel=ease((x-4)/7);
    const close=cold*(1-tunnel);
    positionTrain(x,sample,-11);
    mill.rotation.z=0.79-0.56*t;
    const car=vehicles[1].body;
    fox.position.copy(seat);
    if(friend)fox.position.add(new V(0.31,0,0.04).applyQuaternion(car.quaternion));
    fox.position.x+=0.041*tremble;
    fox.rotation.set(0,-0.86+0.23*Math.cos(t*3),0.055*tremble);
    fox.pose({reach:0.79*shiver-0.49,bow:0.28-0.61*shiver,tilt:0.13*tremble,
      droop:shiver*0.81,wag:0.21*Math.sin(t*7),hug:shiver});
    squirrel.visible=friend;
    squirrel.position.set(-0.44,0.09,0).applyQuaternion(car.quaternion).add(seat);
    squirrel.rotation.y=-1.11;
    squirrel.pose(-0.51,0,-0.25*shiver,0.24*Math.cos(7*t));
    const ahead=sample(x+1.97-1.95*close);
    bird.visible=true;
    bird.position.set(ahead.x,3.03+0.21*Math.sin(t*4.2)-1.56*ease((x-4.5)/3.54),ahead.z-0.43);
    bird.rotation.y=Math.PI+ahead.angle;
    wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*Math.sin(t*17));
    fall.position.set(x,0.48-t*0.97,0);
    fall.material.opacity=cold;
    steam.forEach((p,i)=>{
      const u=(t*0.91+i/steam.length)%1;
      const q=sample(x+0.67-3.1*u);
      p.position.set(q.x,2.22+1.38*u,q.z);
      p.scale.setScalar((0.075+0.23*u)*Math.sin(u*Math.PI));
    });
    const aim=new V(Math.min(x-0.65-0.66*close,8.2),1.86+0.42*(1-cold),sample(x).z);
    aim.applyQuaternion(slope.quaternion);
    view.position.copy(aim).add(new V(-1.65-6.82*tunnel,3.69-1.96*close-0.64*tunnel,14.05-5.06*close-7.14*tunnel));
    view.aspect=aspect;
    view.fov=2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,1.25/aspect))*180/Math.PI;
    view.lookAt(aim);
    view.updateProjectionMatrix();
    view.updateMatrixWorld();
  }
  return {view,show,ride};
}
