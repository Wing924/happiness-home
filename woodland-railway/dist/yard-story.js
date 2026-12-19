'use strict';

// The same basket travels with the children, on the train and back to the table.
function makeRabbitStory(K,root){
  const {group,material:m,plank,box,blob,cyl,mesh,batch}=K;
  const T=THREE,oak=m('#c17a40',true),wicker=m('#f4b453',true),brown=m('#723a24',true);
  const snow=m('#fcfcff'),cream=m('#fff0ce'),pink=m('#dd5283'),red=m('#d7342e',true);
  const green=m('#219377',true),ink=m('#342938'),orange=m('#ff7617'),leaf=m('#76bd32');
  const dark=m('#24634b'),ice=m('#c7e7ff');
  function carrot(parent,x,y,z,size){
    const p=group(parent,x,y,z);
    cyl(p,orange,0,0,0,0.139,0.024,0.553,11);
    blob(p,orange,0,0.266,0,0.137,0.067,0.137,1);
    for(const s of [-1,0,1])blob(p,s===0?dark:leaf,s*0.081,0.399,0,0.057,0.17,0.065,1).rotation.z=-s*0.58;
    p.scale.setScalar(size);
    return p;
  }
  const farm=group(root),props=group(root);
  // Carrot crests identify the family home, the garden and the little green railcar.
  for(const [x,y,z] of [[9.96,2.53,-2.81],[-10.09,2.15,-2.97]]){
    cyl(farm,cream,x,y,z,0.51,0.51,0.074,24).rotation.x=QUARTER;
    carrot(farm,x,y-0.07,z+0.097,1.09).rotation.z=-0.68;
  }
  const patch=group(farm,-9.84,0,2.87);
  plank(patch,oak,0,0.032,0,2.99,0.238,1.59,0.19);
  plank(patch,brown,0,0.278,0,2.73,0.054,1.38,0.17);
  for(const s of [-1,1]){
    blob(patch,snow,1.47*s,0.35,0,0.11,0.087,0.73,1);
    blob(patch,snow,0,0.35,s*0.78,1.36,0.07,0.11,1);
  }
  // One carrot per bowl, plus the one the bird carries to the fox.
  const bowls=[green,red,pink,ice];
  const roots=bowls.map((_,i)=>carrot(root,-10.92+i*0.54,0.236,2.56,1));
  const message=carrot(root,-8.76,0.236,2.56,1);
  for(let i=0;i<4;i++)carrot(farm,-10.87+i*0.69,0.211,3.17,0.94);
  for(const c of [...roots,message])batch(c);
  const man=group(farm,10.7,0,2.49);
  blob(man,snow,0,0.51,0,0.629,0.614,0.591,2);
  for(const s of [-1,1])cyl(man,brown,s*0.657,0.8,0,0.036,0.054,0.619,7).rotation.z=-s*0.98;
  for(let j=0;j<2;j++)blob(man,ink,0,0.495+j*0.234,0.567,0.056,0.056,0.054,1);
  const ball=group(root);
  blob(ball,snow,0,0,0,0.47,0.454,0.463,2);
  for(const s of [-1,1])blob(ball,ink,s*0.177,0.083,0.427,0.049,0.064,0.052,1);
  cyl(ball,orange,0,-0.028,0.586,0.019,0.095,0.33,10).rotation.x=QUARTER;
  cyl(ball,red,0,-0.349,0,0.44,0.462,0.14,16);
  cyl(ball,green,0,0.394,0,0.321,0.383,0.103,14);
  blob(ball,green,0,0.436,0,0.296,0.216,0.307,2);
  blob(ball,cream,0,0.682,0,0.101,0.09,0.1,1);
  batch(ball);batch(farm);

  const basket=group(root),weave=group(basket);
  cyl(weave,brown,0,0.082,0,0.354,0.352,0.085,18);
  for(let j=0;j<4;j++){
    const hoop=mesh(weave,new T.TorusGeometry(0.343+j*0.027,0.048,6,24),j%2?wicker:oak,0,0.101+j*0.082,0);
    hoop.rotation.x=QUARTER;
  }
  mesh(weave,new T.TorusGeometry(0.435,0.037,7,24,Math.PI),brown,0,0.341,0);
  for(let j=0;j<12;j++)box(weave,wicker,0.38*Math.sin(j*Math.PI/6),0.219,0.38*Math.cos(j*Math.PI/6),0.04,0.26,0.039);
  batch(weave);

  const shuttle=group(root),body=group(shuttle),wheels=[];
  plank(body,green,0,0.581,0,3.34,0.181,1.18,0.148);
  for(const s of [-1,1]){
    box(body,green,0.31,0.913,s*0.534,2.55,0.31,0.102);
    box(body,wicker,0.31,1.079,s*0.534,2.612,0.079,0.11);
    const axle=group(shuttle,s*1.11,0.51,0);
    for(const side of [-1,1]){
      cyl(axle,ink,0,0,side*0.472,0.259,0.259,0.148,16).rotation.x=QUARTER;
      cyl(axle,wicker,0,0,side*0.574,0.132,0.132,0.062,12).rotation.x=QUARTER;
      box(axle,red,0.069,0,side*0.61,0.104,0.061,0.032);
    }
    batch(axle);wheels.push(axle);
  }
  box(body,green,1.566,0.91,0,0.137,0.35,1.06);
  cyl(body,green,-1.287,1.056,0,0.364,0.364,0.831,20).rotation.z=QUARTER;
  cyl(body,wicker,-1.69,1.056,0,0.342,0.342,0.125,18).rotation.z=QUARTER;
  cyl(body,ink,-1.331,1.474,0,0.125,0.094,0.451,14);
  cyl(body,red,-1.331,1.712,0,0.169,0.162,0.094,14);
  carrot(body,-1.22,1.044,0.373,0.725).rotation.z=-0.87;
  batch(body);

  const cabin=group(props);
  makeCabin(K,cabin,cabin,-28.06,-4.34).windows.emissiveIntensity=1.63;
  plank(cabin,brown,-28.65,0.01,0.853,4.37,0.19,1.76);
  for(let j=0;j<10;j++)plank(cabin,j%2?wicker:oak,-30.54+j*0.42,0.199,0.853,0.362,0.072,1.69,0.052);
  batch(cabin);
  const mother=makeFox(K,props,false);
  mother.scale.setScalar(1.17);makeBlueHat(K,mother);
  const waitingLamp=makeLantern(K,root,wicker,ink);

  // Camera-facing wooden thought medallion. Only one idea appears at a time.
  const bubble=group(root);
  for(const [color,r,z] of [[0xe8a43c,1.036,-0.1],[0xfffae9,0.971,0]])
    cyl(bubble,new T.MeshBasicMaterial({color}),0,0,z,r,r,0.098,44).rotation.x=QUARTER;
  const dots=[0.08,0.12,0.162].map(r=>blob(bubble,cream,0,0,0,r,r,r,1));
  const icons={food:group(bubble),stranded:group(bubble),memory:group(bubble)};
  carrot(icons.food,-0.079,-0.119,0.22,1.92).rotation.z=-0.68;
  const stuck=icons.stranded;
  for(const [x,fur,knit,size] of [[-0.66,snow,green,0.39],[-0.275,m('#ffce91'),red,0.39],[0.578,snow,pink,0.633]]){
    const r=makeYardRabbit(K,stuck,fur,knit,size);
    r.position.set(x,-0.388,0.214);r.pose(-0.93);
  }
  box(stuck,brown,0,-0.42,0.213,1.66,0.104,0.28);
  box(stuck,red,0.116,-0.014,0.226,0.197,0.664,0.186);
  for(const y of [-0.197,0.004,0.217])box(stuck,cream,0.116,y,0.34,0.221,0.064,0.062).rotation.z=0.299;
  const lost=makeFox(K,icons.memory);
  lost.rotation.y=-1.21;lost.position.set(-0.07,-0.704,0.45);lost.pose({droop:0.92,bow:-0.17});
  const smallLamp=makeLantern(K,icons.memory,wicker,ink);
  smallLamp.scale.setScalar(0.67);smallLamp.position.set(0.479,-0.57,0.222);
  lost.children.filter(p=>!p.visible).forEach(p=>p.removeFromParent());
  for(const icon of Object.values(icons))batch(icon);
  bubble.traverse(o=>{o.castShadow=o.receiveShadow=false;});
  function thought(camera,actor,idea,dx,dy,amount){
    if(amount<=0)return;
    bubble.visible=true;
    bubble.quaternion.copy(camera.quaternion);
    bubble.position.set(dx,dy,2.46).applyQuaternion(camera.quaternion).add(actor.position);
    bubble.scale.setScalar(amount);
    for(const key in icons)icons[key].visible=key===idea;
    dots.forEach((dot,i)=>{
      const factor=0.77-i*0.132;
      dot.position.set(-dx*factor,-(dy-0.86)*factor,0.077);
    });
  }
  const table=group(root),meal=group(table);
  for(const s of [-1,1])box(meal,brown,s*0.92,0.209,0,0.19,0.439,0.793);
  plank(meal,oak,0,0.405,0,2.98,0.148,0.99,0.13);
  const steam=[],soups=[];
  bowls.forEach((color,i)=>{
    const x=(i-1.5)*0.693;
    cyl(meal,color,x,0.703,0,0.276,0.179,0.242,18);
    cyl(meal,cream,x,0.813,0,0.285,0.285,0.063,18);
    const soup=group(table,x,0.851,0);
    cyl(soup,orange,0,0,0,0.242,0.242,0.019,18);
    for(const s of [-1,1])blob(soup,leaf,s*0.067,0.02,s*0.043,0.074,0.029,0.035,1);
    batch(soup);soups.push(soup);
    steam.push(blob(table,snow,x,1,0,0.074,0.127,0.068,1));
  });
  batch(meal);table.position.set(8.562,0,2.214);
  return {props,mother,ball,roots,basket,message,waitingLamp,shuttle,wheels,bubble,thought,table,soups,steam};
}

function createYardStory({K,root,world,fox,camera,viewAt,ride,place,dusk,platform}){
  const {kids,mum,bird,wings,squirrel,lamp,scarf,signal,gift,keyLight}=world;
  const {props,mother,ball,roots,basket,message,waitingLamp,shuttle,wheels,bubble,thought,table,soups,steam}=makeRabbitStory(K,root);
  const V=THREE.Vector3,line=yardPuzzle.line;
  const step=(t,a,d)=>ease((t-a)/d);
  const home=new V(8.79,0.285,0.44);
  const snowman=new V(10.7,1.318,2.49),porch=new V(-28.92,0.292,0.851);
  const parcel=new V(-9.19,0.291,1.296);
  function arc(actor,a,b,u,h){
    actor.position.lerpVectors(a,b,u);
    actor.position.y+=Math.sin(u*Math.PI)*h;
  }
  const harvest=[...roots,message];
  const soil=harvest.map(c=>c.position.clone());
  function fill(carrots,amount){
    basket.updateMatrixWorld(true);
    carrots.forEach((carrot,j)=>{
      const u=step(amount,j,1);
      const side=j<2?-1:1,front=j===1||j===2;
      const slot=carrot===message?new V(0,0.687,0):new V(side*0.151,front?0.422:0.546,front?0.17:-0.17);
      arc(carrot,soil[j],slot.applyMatrix4(basket.matrixWorld),u,0.92);
      carrot.scale.setScalar(1+(basket.scale.x*0.89-1)*u);
      carrot.rotation.z=carrot===message?0:-side*(front?0.16:0.43)*u;
    });
  }
  function flap(moving,time){
    wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(moving?Math.sin(time*18):1.22));
  }
  function follow(p,q,u,halfStart,halfEnd,pull=0){
    const v=p.clone().lerp(q,u);
    viewAt(v.x,v.y,v.z,halfStart+(halfEnd-halfStart)*u+pull*Math.sin(Math.PI*u));
  }
  // A clear road for the outward journey. Roll the wagons into the puzzle
  // in reverse solution order, so the whole chain obeys the same rail limits.
  const open=[0,4,3,4,1,1,0,3];
  const gusts=[[7,1],[2,0],[4,4],[3,2],[6,4],[2,3],[5,2],[3,4],[1,3]];
  function storm(t){
    const shifted=open.slice();
    gusts.forEach(([i,to],j)=>{
      shifted[i]+=(to-shifted[i])*step(t,13.04+0.27*j,0.27);
    });
    shifted.forEach((p,i)=>{if(i)place(i,p,1);});
    place(1,2*(1-step(t,21.53,0.65)),0);
    place(2,2*step(t,22.18,0.65),0);
  }
  const farmView=new V(-9.63,0.634,1.58),carView=new V(-9.26,0.71,-0.46);
  const doorView=new V(8.89,0.94,0.34),routeView=new V(-0.51,0.61,0.08);
  const lodgeView=new V(-28.8,1.31,0.25);
  function intro(t,friend){
    const at=(a,d)=>step(t,a,d),wave=Math.sin(t*7.2);
    for(const c of harvest)c.visible=true;
    basket.visible=true;
    const lift=at(0.46,1.25),ask=at(2.19,0.41)*(1-at(4.09,0.31));
    const load=at(4.97,0.86),train=at(5.97,3.02),off=at(9.23,0.74);
    const driveX=8.77-18.15*train-16*at(10,3.15);
    const shuttleSeat=new V(driveX+1.163,0.804,line);
    const gather=at(12.08,0.61),lookHome=gather*(1-at(18.36,0.94));
    const handover=at(19.37,0.82),away=at(20.58,3.26),drop=at(23.98,0.53);
    const airborne=new V(-30.18,0.56,1.048);
    const leave=at(27.54,1.67),board=at(28.03,1.19),go=at(29.19,2.65);
    const engine=-27.55+8.39*go;
    const gateView=new V(yardPuzzle.gates.x,0.51,-0.22);
    props.visible=true;signal.visible=gift.visible=table.visible=false;
    dusk(0.22+0.78*at(10.8,4.25));
    // The whole route is visible as the railcar crosses the freight shed.
    const snowView=new V(9.43,0.93,1.41);
    if(t<1.61)follow(new V(9.8,1.56,-3.18),snowView,at(0,0.82),4.15,3.61);
    else if(t<2.42)follow(snowView,doorView,at(1.61,0.81),3.61,2.69);
    else if(t<5.97)follow(doorView,new V(8.77,0.71,-0.46),at(4.57,1.4),2.69,3.27);
    else if(t<9)follow(new V(8.77,0.71,-0.46),carView,train,3.27,3.27,5.78);
    else if(t<11.77)follow(carView,farmView,at(9,0.98),3.27,2.63);
    // Hold both platforms in frame while only the freight cars move.
    else if(t<15.68)follow(farmView,routeView,at(11.77,1.25),2.63,8.71);
    else if(t<17.47)follow(routeView,doorView,at(15.68,1.33),8.71,2.63);
    else if(t<20.58)follow(doorView,new V(-8.79,0.78,0.72),at(17.98,1.4),2.63,2.53,5.96);
    else if(t<23.84)follow(new V(-8.79,0.78,0.72),lodgeView,away,2.53,3.49,2.32);
    else if(t<29.19)follow(lodgeView,new V(-28.8,1.55,-0.27),at(24.28,0.58),3.49,3.26);
    else follow(new V(-28.8,1.55,-0.27),gateView,go,3.26,5.24,0.89);

    storm(t);
    shuttle.visible=t<12.31;
    shuttle.position.set(driveX,0,line);
    wheels.forEach(w=>w.rotation.z=-driveX/0.259);
    arc(ball,new V(9.877,0.461,2.18),snowman,lift,0.83);
    ball.rotation.y=-0.45;
    ball.rotation.x=2.16*(1-lift);
    const search=at(16.43,0.62)*(1-at(18.96,0.62));
    waitingLamp.visible=search>0;
    waitingLamp.scale.setScalar(search);
    waitingLamp.position.set(8.019,0.58+0.096*wave,0.735);
    mum.position.copy(home);
    mum.rotation.y=-0.87*at(4.66,1.18);
    mum.pose(-0.81+at(3.47,0.82)*(1.27+0.47*wave),0.16*wave);
    bubble.visible=false;
    thought(camera,mum,'food',-1.77,1.46,ask*0.791);
    for(let j=0;j<2;j++){
      const kid=kids[j],sign=j?1:-1;
      const stand=new V(home.x+sign*0.923,0.285,1.081);
      const seat=new V(driveX-0.441+0.824*j,0.791,line);
      const field=new V(-10.16+1.81*j,0.285,1.02);
      const boarding=at(4.7+j*0.269,0.85);
      const landing=at(8.86+j*0.27,0.824);
      if(j&&t<2.28)arc(kid,new V(9.267,0.044,2.242),stand,at(1.38,0.9),0.34);
      else if(t<8.86)arc(kid,stand,seat,boarding,0.95);
      else arc(kid,seat,field,landing,0.97);
      const pulling=at(9.78,0.51)*(1-at(11.78,0.51));
      if(gather)arc(kid,field,platform[j],gather,0.135);
      kid.position.y+=0.226*Math.abs(wave)*(pulling+at(3.62,0.42)*(1-at(4.24,0.45)));
      kid.rotation.y=-sign*0.59+0.63*sign*boarding-0.5*sign*pulling+(j?1.98*(1-at(1.22,0.9)):0);
      kid.rotation.y+=1.16*lookHome+0.32*gather;
      const cheer=at(3.53,0.4)*(1-at(4.51,0.36));
      const building=j?1-at(0.84,0.66):0;
      const waveToBird=gather-lookHome;
      kid.pose(-0.79+0.93*cheer+0.61*wave*(1-boarding+pulling)+building+waveToBird*(0.99+0.5*wave),
        0.086*wave+sign*0.16*lookHome,0.93*lookHome+0.9*pulling+building);
    }
    const raised=at(3.35,0.87);
    basket.scale.setScalar(1.18-0.44*load+0.25*off);
    basket.position.set(8.77,0.306+0.48*raised,1.399);
    if(t>=4.97)arc(basket,new V(8.77,0.786,1.399),shuttleSeat,load,0.98);
    if(t>=9)arc(basket,shuttleSeat,parcel,off,1.34);
    basket.rotation.x=0.38*ask;
    fill(harvest,(t-9.78)/0.47);

    const pickup=new V(-8.033,0.298,0.897);
    bird.visible=t>=17.51;
    arc(bird,new V(-5.52,3.11,0.937),pickup,at(17.51,1.88),1.27);
    if(away)arc(bird,pickup,airborne,away,3.46);
    if(leave)arc(bird,airborne,new V(-16.97,2.71,-3.31),leave,2.47);
    bird.rotation.y=0.37+2.43*at(23.21,0.61);
    flap(t<19.39||away>0,t);
    const beak=new V(-0.61,0.517,0).applyQuaternion(bird.quaternion).add(bird.position);
    if(handover)arc(message,message.position.clone(),beak,handover,0.343);
    if(drop)arc(message,beak,new V(-29.68,0.441,1.12),drop,0.083);
    message.rotation.z=0.57*handover+1.01*drop;
    message.position.y-=0.16*handover*(1-drop);

    ride(engine);
    const redTrain=new V(engine-2.2,0.784,line);
    arc(fox,porch,redTrain,board,1.32);
    fox.scale.setScalar(1-board*0.26);
    const remember=at(25.93,0.26)*(1-at(26.99,0.26));
    const point=at(27.14,0.32)*(1-at(27.84,0.37));
    fox.rotation.set(0,-2.34+1.76*at(26.83,0.47)-0.18*board,0);
    fox.pose({bow:-0.29*remember,reach:-0.94+1.48*remember+1.14*point,tailTurn:0.55,wag:wave*0.14});
    fox.paw.rotation.y=-1.11+1.13*remember;
    scarf.position.copy(fox.position);scarf.position.y+=0.72*fox.scale.x;
    scarf.rotation.y=fox.rotation.y;scarf.scale.copy(fox.scale);
    mother.position.set(-27.58,0.292,0.824);
    mother.rotation.y=-2.1;
    mother.pose({reach:-0.913+0.91*point+0.71*board+0.395*wave*board,bow:-0.26*Math.sin(Math.PI*point),tailTurn:-1.4});
    const request=at(24.14,0.33)*(1-at(25.69,0.26));
    thought(camera,bird,'stranded',1.218,2.43,request*1.18);
    thought(camera,fox,'memory',-1.42,2.39,remember*0.97);
    const pass=at(27.43,1.05);
    arc(lamp,new V(-28.093,0.858,1.33),new V(engine+1.294,0.72,line),pass,1.15);
    lamp.scale.setScalar(0.85-0.18*pass);
    keyLight.position.copy(lamp.position);keyLight.position.y+=0.71;
    keyLight.intensity=t<23?0:6.9;
    squirrel.visible=friend||t>=25;
    const roof=new V(engine-0.68,2.14,line);
    const helperAt=new V(-13.38,0.06,1.18);
    if(friend)squirrel.position.copy(roof);
    else squirrel.position.copy(helperAt);
    if(friend&&t>30.11)arc(squirrel,roof,helperAt,at(30.11,1.83),2.19);
    squirrel.rotation.y=-2.56;
    squirrel.pose(-0.461,0,0.015,0.17*wave);
    const demo=at(32.03,0.53)*(1-at(32.71,0.49));
    if(t>=32){
      place(2,2-demo*0.45,0);
      squirrel.position.x-=0.94*demo;
      squirrel.rotation.y=-2.96;
      squirrel.position.y+=0.144*demo;
    }
  }
  function play({boarding,stage,t,end,wagonX,clock}){
    props.visible=shuttle.visible=bubble.visible=message.visible=waitingLamp.visible=false;
    bird.visible=true;
    ball.position.copy(snowman);ball.rotation.set(0,-0.45,0);
    for(const kid of kids)kid.rotation.z=0;
    const aboard=stage?(boarding?step(t,2.57,0.99):1):0;
    const unload=step(end,3.93,1.06),serve=step(end,5.31,1.13);
    const carry=new V(wagonX,0.851,line+0.758);
    basket.scale.setScalar(1-0.388*aboard+0.419*unload);
    basket.rotation.x=0;
    arc(basket,parcel,carry,aboard,1.47);
    if(end>0)arc(basket,carry,new V(8.718,0.618,1.241),unload,1.31);
    basket.visible=serve<1;
    const pourAt=i=>step(end,7.53+i*0.18,0.39);
    if(pourAt(roots.length-1)<1)fill(roots,roots.length);
    basket.scale.multiplyScalar((1-serve)**2);
    table.visible=serve>0;
    table.scale.setScalar(serve);
    steam.forEach((p,i)=>{
      // Line up the four carrots before dropping them into their matching bowls.
      const c=roots[i],soup=soups[i],pour=pourAt(i);
      c.visible=pour<1;
      if(serve>0&&c.visible){
        const target=table.position.clone().add(soup.position);
        target.y+=0.39*(1-pour);
        arc(c,c.position.clone(),target,serve,0.12);
        c.position.z+=0.42*Math.sin(Math.PI*serve);
        c.rotation.z*=1-serve;
        c.scale.multiplyScalar(1-pour);
      }
      soup.scale.setScalar(pour);
      const u=(clock*0.91+i*0.22)%1;
      p.position.y=0.901+u*0.51;
      p.position.x=soup.position.x+0.089*Math.sin(u*5);
      p.scale.set(0.074,0.127,0.068).multiplyScalar(pour*Math.sin(Math.PI*u));
      p.castShadow=false;
    });
    if(end<=0)return;
    const seat=step(end,5.44,1.23),present=step(end,9.98,1.31);
    // The children snuggle up, then make room for the four bowls.
    const hug=step(end,3.86,0.63)*(1-step(end,5.19,0.61));
    for(const [j,kid] of kids.entries()){
      const s=j?1:-1;
      kid.position.x-=s*0.123*hug;
      kid.position.lerp(new V(7.657+j*0.684,0.283,1.459),seat);
      kid.rotation.y*=1-seat;
      kid.pose(-0.57+0.31*Math.sin(clock*5),0.163*Math.sin(clock*4));
    }
    mum.position.lerp(new V(9.151,0.284,1.043),seat);
    mum.pose(-0.43+0.44*hug+0.33*Math.cos(clock*5),0.084*Math.sin(clock*4));
    if(seat>0){
      arc(fox,fox.position.clone(),new V(10.055,0.281,1.187),seat,0.69);
      fox.rotation.y-=0.564*seat;
      fox.pose({reach:-0.963,bow:-0.123+0.153*Math.sin(clock*4),tailTurn:-0.765});
      fox.paw.rotation.y=-1.136;
      scarf.position.copy(fox.position);scarf.position.y+=0.72*fox.scale.x;
      scarf.rotation.y=fox.rotation.y;
    }
    if(end>9.23){
      gift.visible=true;
      gift.scale.setScalar(step(end,9.23,0.51));
      arc(gift,new V(9.64,1.379,1.615),new V(wagonX-0.687,1.18,line+0.581),present,1.87);
    }
  }
  return {intro,play};
}
