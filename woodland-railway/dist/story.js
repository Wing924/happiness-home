'use strict';

// Crop the same perspective for close-ups. Always restore the full board for input.
function storyFocus(camera, point, zoom=1) {
  if (camera.view?.enabled) camera.clearViewOffset();
  if (zoom<=1) return;
  const p=point.clone().project(camera);
  const pad=(1-1/zoom)/2;
  const pan=pad+0.47*ease((zoom-1)/1.3)/zoom;
  camera.setViewOffset(camera.aspect,1,camera.aspect*(pad+pan*p.x),pad-pan*p.y,camera.aspect/zoom,1/zoom);
}

function autumnLeaves(K,root,count) {
  const colours=['#e96a29','#f5b630','#b83e24','#dfa32d'];
  const leaves=Array.from({length:count},(_,i)=>{
    const leaf=K.group(root);
    K.blob(leaf,K.material(colours[i%4]),0,0,0,0.18,0.03,0.095,1);
    K.box(leaf,K.material('#935129'),0.13,0,0,0.21,0.024,0.022);
    return leaf;
  });
  return t=>leaves.forEach((leaf,i)=>{
    const u=clamp((t-i%7*0.17)/3.25);
    const x=10-u*(11+(i*7)%9);
    const z=-3.1+(i*3.39)%8.5;
    leaf.visible=u>0 && u<1;
    leaf.position.set(x,0.15+(1-u)*3.1+0.43*Math.sin(u*9+i),z+0.85*Math.sin(i+6*u));
    leaf.rotation.set(u*11+i,u*9,i+u*7);
    leaf.scale.setScalar(Math.min(1,8*(1-u)));
  });
}

// A shallow miniature of home, mounted in a cream wooden picture frame.
function makeFamilyCard(K,parent) {
  const {group,material:m,box,blob,cyl,plank}=K;
  const card=group(parent);
  const cream=m('#fff2cc'), red=m('#c93927',true), honey=m('#efa852',true);
  const sky=new THREE.MeshBasicMaterial({color:0x9ed9e5});
  function panel(mat,x,y,z,w,h,d,r) {
    const p=plank(card,mat,x,y,z,w,d,h,r);
    p.rotation.x=Math.PI/2;
    return p;
  }
  panel(m('#aa6440'),0,-0.04,-0.17,5.36,3.99,0.10,0.19);
  panel(cream,0,0,-0.06,5.36,3.99,0.10,0.19);
  panel(sky,0,0.14,0.05,4.98,3.34,0.05,0.1);
  blob(card,m('#ffce46'),-1.83,1.16,0.16,0.4,0.4,0.08,2);
  for(const x of [-0.8,-0.48,-0.15]) blob(card,cream,x,1.25,0.17,0.34,x===-0.48?0.26:0.16,0.09,1);
  panel(m('#83b368'),0,-0.9,0.16,4.98,1.27,0.04,0.08);
  for(const x of [-2.06,-1.6,0.15,2.08]) {
    const h=0.77+0.24*Math.cos(6*x);
    box(card,m('#885430'),x,-0.27,0.26,0.12,0.72,0.09);
    for(let j=0;j<2;j++)cyl(card,m(j?'#4a9766':'#286f57'),x,-0.08+j*0.38,0.29,0.01,0.4-j*0.08,h,8);
  }
  const cabin=group(card,1.12,-0.69,0.46);
  box(cabin,honey,0,0.66,0,1.56,1.32,0.34);
  box(cabin,m('#b76c44'),0.47,1.72,0,0.23,0.80,0.23);
  for(const side of [-1,1]) {
    box(cabin,red,side*0.46,1.46,0.08,1.33,0.2,0.64).rotation.z=-side*0.69;
    box(cabin,cream,0.41*side,1.34,0.05,1.14,0.07,0.58).rotation.z=-side*0.69;
  }
  box(cabin,honey,0,1.2,0,0.87,0.87,0.32).rotation.z=0.785;
  box(cabin,m('#20665a'),-0.29,0.42,0.19,0.48,0.83,0.08);
  blob(cabin,cream,-0.15,0.40,0.24,0.044,0.044,0.035,1);
  box(cabin,cream,0.38,0.61,0.2,0.5,0.54,0.04);
  for(const x of [0.28,0.48])for(const y of [0.5,0.72])box(cabin,m('#ffa62d'),x,y,0.25,0.15,0.17,0.04);
  for(const [x,s,angle] of [[-1.13,1.49,-1.22],[-0.09,0.89,-1.96]]) {
    const friend=makeFox(K,card);
    friend.position.set(x,-1.18,0.85);
    friend.scale.setScalar(s);
    friend.rotation.y=angle;
    friend.pose({bow:0.08,reach:-0.8});
    if(s>1) cyl(friend,m('#d63b34'),0,0.656,0,0.298,0.31,0.13,20);
    blob(card,m('#66974d'),x,-1.19,0.42,s*0.52,0.12,0.05,1);
  }
  for(const x of [-2.15,-1.87,0.8,1.47,1.99]){
    const y=-1.14+0.19*Math.sin(7*x);
    for(let j=0;j<5;j++)blob(card,cream,x+0.085*Math.sin(j*1.257),y+0.085*Math.cos(j*1.257),0.47,0.065,0.065,0.04,1);
    blob(card,honey,x,y,0.52,0.058,0.058,0.035,1);
  }
  const heart=group(card,0,-1.75,0.12);
  for(const side of [-1,1])blob(heart,red,side*0.066,0,0,0.098,0.163,0.065,2).rotation.z=-side*0.72;
  K.batch(card);
  card.traverse(obj=>{obj.castShadow=obj.receiveShadow=false;});
  card.visible=false;
  return card;
}

function familyPicture(K,camera) {
  const card=makeFamilyCard(K,camera);
  return (time,from)=>{
    card.visible=time>=0;
    if (!card.visible) return;
    const amount=ease(time/0.72)*(1-ease((time-3.15)/0.6));
    const height=6/ camera.projectionMatrix.elements[5];
    const start=from.clone().project(camera);
    card.position.set(start.x*height*camera.aspect*(1-amount),start.y*height*(1-amount),-6);
    card.scale.setScalar(height*Math.min(0.245,0.29*camera.aspect)*(0.03+0.97*amount));
    card.rotation.z=0.05+0.48*(1-amount);
  };
}

function pondStory(K,root,camera,table,fox) {
  const leaves=autumnLeaves(K,root,18);
  const picture=familyPicture(K,camera);
  const behindTree=new THREE.Vector3(7.19,0,-2.55);
  const level=new THREE.Vector3(4.55,1.1,-1.15);
  return (state,t)=>{
    const intro=state==='wind';
    leaves(intro?t:0);
    picture(state==='photo'?t:-1,fox.position.clone().add(new THREE.Vector3(-0.17,0.66,0)));
    storyFocus(camera,level,intro?1+1.42*ease((t-1.35)/1.55)*(1-ease((t-4.45)/1.9)):1);
    if (intro) {
      const blown=ease((t-0.72)/1.51);
      table.curve.position.copy(table.trayOffset).multiplyScalar(blown);
      table.curve.position.y+=1.24*Math.sin(blown*Math.PI);
      table.curve.rotation.y=-0.19*Math.sin(blown*Math.PI);
      const walk=ease((t-1.64)/1.6);
      fox.position.lerpVectors(behindTree,table.platform,walk);
      fox.position.y+=0.15*Math.abs(Math.sin(walk*4*Math.PI));
      const down=ease((t-3.86)/0.58)*(1-ease((t-5.55)/0.38));
      const happy=ease((t-5.5)/0.5);
      fox.pose({look:0.73*Math.sin((t-2.84)*4)*ease((t-2.8)/0.3)*(1-ease((t-4.05)/0.38)),
        droop:down,bow:-0.48*down+0.28*happy,wag:happy*0.78*Math.sin(t*12)});
      fox.position.y+=0.29*Math.sin(Math.PI*clamp((t-5.78)/0.65));
    } else {
      table.curve.rotation.y=0;
      fox.pose(state==='photo'?{look:-0.42,bow:0.22,reach:0.27}:{});
    }
  };
}

function makeSquirrel(K,parent) {
  const {group,material:m,blob,batch}=K;
  const squirrel=group(parent), body=group(squirrel);
  const brown=m('#954727',true), rust=m('#bb622d',true), cream=m('#ffe1a6'), black=m('#382522');
  const tail=group(squirrel,-0.23,0.21,0);
  blob(tail,brown,-0.27,0.41,0,0.26,0.49,0.21,2).rotation.z=0.44;
  blob(tail,rust,-0.39,0.85,0,0.37,0.39,0.30,2);
  blob(tail,cream,-0.27,0.92,0.06,0.24,0.29,0.24,1);
  blob(tail,rust,-0.25,0.85,0.075,0.21,0.23,0.24,1);
  blob(body,brown,0,0.43,0,0.32,0.43,0.31,2);
  blob(body,cream,0.19,0.45,0,0.185,0.32,0.23,1);
  const head=group(squirrel,0.12,0.89,0);
  blob(head,rust,0,0,0,0.39,0.37,0.37,2);
  for(const side of [-1,1]) {
    blob(body,brown,0.12,0.08,0.17*side,0.2,0.11,0.11,1);
    blob(head,brown,-0.09,0.29,0.22*side,0.135,0.2,0.12,1);
    blob(head,cream,-0.025,0.31,0.223*side,0.09,0.125,0.084,1);
    blob(head,cream,0.21,-0.1,0.14*side,0.21,0.16,0.18,1);
    blob(head,black,0.265,0.07,0.233*side,0.077,0.097,0.063,1);
    blob(head,cream,0.316,0.112,0.263*side,0.024,0.025,0.02,1);
  }
  blob(head,black,0.423,-0.016,0,0.067,0.06,0.072,1);
  const arm=group(squirrel,0.1,0.54,-0.25);
  blob(arm,brown,0.2,0,0,0.255,0.105,0.103,1);
  blob(body,brown,0.235,0.51,0.241,0.19,0.098,0.089,1);
  batch(body);batch(head);batch(tail);
  squirrel.pose=(reach=-0.68,look=0,bow=0,swish=0)=>{
    arm.rotation.z=reach;
    head.rotation.set(0,look,bow);
    tail.rotation.z=swish;
  };
  return squirrel;
}

function forestStory(K,root,camera,fox,acorn,seat,car) {
  const squirrel=makeSquirrel(K,root);
  const leaves=autumnLeaves(K,root,12);
  const V=THREE.Vector3;
  const home=acorn.position.clone();
  const waiting=new V(4.77,0,-2.26), branch=new V(5.06,1.02,-3.32);
  const edge=home.clone().add(new V(-0.37,-0.29,0.97));
  K.cyl(root,K.material('#794224',true),5.48,0.88,-3.42,0.09,0.14,1.2,10).rotation.z=1.26;
  const cone=K.group(root);
  for(let row=0;row<4;row++) {
    for(let i=0;i<6;i++) {
      const a=(i+row/2)*Math.PI/3;
      const radius=[0.08,0.125,0.10,0.048][row];
      const scale=K.blob(cone,K.material(i%2?'#9c4d22':'#bb6a32'),radius*Math.cos(a),row*0.104,radius*Math.sin(a),0.093,0.137,0.092,1);
      scale.rotation.z=-0.36*Math.cos(a);
    }
  }
  K.blob(cone,K.material('#71af4a'),0.1,0.39,0,0.16,0.057,0.08,1).rotation.z=0.4;
  K.batch(cone);
  const hop=t=>Math.sin(Math.PI*t);
  const getSeat=(x,z=0)=>new V(x,0,z).applyQuaternion(car.quaternion).add(seat);

  function intro(t) {
    const carry=ease(t/1.35), roll=ease((t-1.25)/2.2);
    const run=ease((t-1.74)/1.77), turn=ease((t-3.65)/0.51);
    squirrel.position.set(5.27-carry*0.85,0.098*Math.abs(Math.sin(carry*9.42)),0.26-carry*0.41);
    squirrel.position.lerp(waiting,run);
    squirrel.position.y+=0.22*Math.abs(Math.sin(run*3*Math.PI));
    squirrel.rotation.y=-2.98-0.88*run+1.02*turn;
    const reach=hop(clamp((t-3.32)/1.25));
    squirrel.pose(0.07+reach*0.52-0.47*turn,0.54*turn,-0.26*reach,0.18*Math.sin(t*6));
    // Roll around the shell centre, keeping the cap above the grass.
    const origin=new V(5.27-carry*0.85,0.14+0.098*Math.abs(Math.sin(carry*9.42)),0.27-carry*0.41);
    acorn.position.copy(origin).add(new V(-0.68,0,0)).lerp(home,roll);
    const pivot=new V(0,0.52,0);
    acorn.position.add(pivot.clone().applyEuler(acorn.rotation));
    acorn.rotation.z=-0.28+roll*2*Math.PI;
    acorn.rotation.x=-hop(roll)*0.57;
    acorn.position.sub(pivot.applyEuler(acorn.rotation));
    acorn.position.y+=0.16*Math.abs(Math.sin(roll*3*Math.PI));
    const focus=new V(4.1-1.1*roll,0.8,-0.31-2.4*roll);
    storyFocus(camera,focus,1+1.31*ease(t/0.85)*(1-ease((t-4.15)/1.6)));
    fox.pose({bow:0.14*turn,look:0.53*turn});
  }

  function gift(t) {
    const reach=ease((t-0.41)/0.82), jump=ease((t-1.45)/1.34);
    const give=ease((t-3.2)/1.08), settle=ease((t-4.62)/0.73);
    fox.position.lerp(getSeat(-0.35),jump);
    fox.rotation.y=-1.03+0.43*jump-0.09*settle;
    fox.rotation.z=-0.39*hop(reach);
    fox.pose({bow:-0.36*hop(reach),wag:0.52*Math.sin(9*t),reach:-0.72+0.94*reach-1.35*settle});
    squirrel.position.lerp(getSeat(0.43),jump);
    squirrel.position.y+=1.59*hop(jump)+0.12*jump*(1-settle);
    squirrel.position.z+=0.96*hop(jump);
    squirrel.scale.setScalar(1.06-0.32*jump);
    squirrel.rotation.y=-2.73+0.42*jump;
    squirrel.pose(0.16-0.85*settle,0,0.2*hop(jump),0.22*Math.sin(7*t));
    const hand=fox.position.clone().add(new V(0.01+0.28*jump,0.40,0.46));
    acorn.position.copy(edge).lerp(hand,reach);
    acorn.position.y+=0.24*hop(reach);
    const take=ease((t-2.52)/0.54);
    acorn.position.lerp(squirrel.position.clone().add(new V(-0.16,0.3,0.27)),take);
    acorn.scale.setScalar((1-0.49*reach)*(1-take));
    acorn.visible=take<1;
    cone.visible=t>2.97 && settle<1;
    cone.position.copy(squirrel.position).add(new V(-0.21,0.34,0.49)).lerp(hand,give);
    cone.position.y+=0.077*hop(give);
    cone.scale.setScalar(0.85*ease((t-2.97)/0.27)*(1-settle));
    storyFocus(camera,new V(2.25-1.12*jump,1.1,-3.11),1+2.06*ease(t/0.83)*(1-settle));
  }

  function farewell(t) {
    const jump=ease(t/0.9);
    squirrel.position.lerp(branch,jump);
    squirrel.position.y+=0.77*hop(jump);
    squirrel.rotation.y=-2.72-0.88*jump;
    squirrel.pose(0.67+0.77*Math.sin(10*t),0.51,0,0.16*Math.sin(7*t));
    fox.rotation.y=-0.58;
    fox.pose({reach:0.64+0.74*Math.sin(10*t),wag:0.53*Math.sin(8*t)});
    storyFocus(camera,new V(4.15,1.19,-4.8),1+1.3*ease(t/0.69)*(1-ease((t-2.19)/0.72)));
  }

  return (phase,t,bonus,progress)=>{
    const riding=phase==='onward'||phase==='won';
    const opening=phase==='acorn';
    const meeting=phase==='gift'||phase==='farewell';
    if (!opening && !meeting) storyFocus(camera);
    leaves(opening?t:0);
    cone.visible=false;
    squirrel.position.copy(waiting);
    squirrel.rotation.y=-2.84;
    squirrel.scale.setScalar(1.06);
    squirrel.pose(-0.28,0.48);
    fox.pose();
    if(phase!=='won') {
      acorn.visible=!riding||!bonus;
      acorn.position.copy(home);
      acorn.rotation.set(0,0,-0.28);
      acorn.scale.setScalar(1);
    }
    if(phase==='tunnel') {
      intro(0);
      const pan=ease((t-0.22)/2.34);
      const focus=new V(-5.58+1.6*pan,1.05,4.65-2.87*pan);
      storyFocus(camera,focus,1+0.98*(1-ease((t-1.47)/1.36)));
    } else if(opening) intro(t);
    else if(phase==='crossing' && bonus) acorn.position.lerp(edge,ease(progress*3));
    else if(phase==='gift') gift(t);
    else if(phase==='farewell') farewell(t);
    else if(riding && bonus) {
      fox.position.copy(getSeat(-0.35,-0.23*progress));
      squirrel.position.copy(getSeat(0.43,0.25*progress));
      squirrel.position.y+=0.08*progress;
      squirrel.scale.setScalar(0.74+0.07*progress);
      squirrel.rotation.y=-2.31+0.53*progress;
      fox.rotation.y=-0.69-0.61*progress;
    } else if(riding) {
      squirrel.position.copy(branch);
      squirrel.rotation.y=-3.6;
      squirrel.pose(0.75,0.51);
    }
  };
}
