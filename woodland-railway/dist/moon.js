'use strict';

function makeMoonStation(K,root){
  const {group,material:m,plank,box,cyl,mesh,blob,batch,random}=K,T=THREE;
  const village=makeWinterVillage(K,root);
  const {fixed,surround,snow,white,oak,honey,bark,ink,gold,red,slate,warm,lit,soft,
    glow,star,lantern,chalet,groundSnow,observatory,tree:fir}=village;
  const tree=(x,z,s)=>fir(x,z,s,-0.49);
  const walnut=m('#793d28',true),chestnut=m('#9f5934',true),maple=m('#ffcf83',true);
  const rim=m('#472e29',true),brass=m('#f7ad44',true);
  // A little theatre backdrop, revealed as the final camera tilts up.
  const sky=mesh(root,new T.PlaneGeometry(82,37,1,32),new T.MeshBasicMaterial({vertexColors:true}),8,15,-27);
  const skyColors=[];
  for(let i=0;i<sky.geometry.attributes.position.count;i++){
    const y=sky.geometry.attributes.position.getY(i)+15;
    const color=new T.Color('#617cbf').lerp(new T.Color('#101739'),ease((y-0.9)/9.8));
    skyColors.push(color.r,color.g,color.b);
  }
  sky.geometry.setAttribute('color',new T.Float32BufferAttribute(skyColors,3));
  sky.receiveShadow=sky.castShadow=false;
  const night=group(root);
  blob(night,lit,3.56,8.33,-25.6,1.56,1.56,1.56,3);
  glow(root,3.56,8.33,-24.15,9.36,0.43,0xffedc1);
  for(let i=0;i<176;i++){
    const x=random()*42-9,y=random()*14+2,r=0.022+0.044*random();
    if(i%14===0)star(night,lit,r*2.88).position.set(x,y,-25.6);
    else blob(night,lit,x,y,-25.6,r,r,r);
  }
  batch(night);
  night.traverse(o=>o.castShadow=o.receiveShadow=false);
  for(let j=0;j<14;j++){
    const x=-11+3.43*j,h=3.1+random()*4.07,z=-22.5-random()*1.77;
    const base=4.8+random();
    cyl(surround,slate,x,h/2-0.69,z,0.148,base,h,7);
    cyl(surround,snow,x,h*0.825-0.67,z,0.096,base*0.418,h*0.42,7);
  }
  const board=makeMountainBoard(K,root,village,moonRail);
  const {size,centers,height}=moonRail;
  const bridgeZ=centers[12].z,rust=m('#a54a2c',true);
  // Continuous sloped beams and rails, clear of the lower north-south track.
  const span=1.5*size;
  const viaduct=group(root,0,0,bridgeZ);
  function beam(mat,z,y,depth,h){
    const path=new T.Shape();
    for(let i=0;i<=72;i++){
      const x=span*(i/36-1);
      path[i?'lineTo':'moveTo'](x,height(x)+y);
    }
    for(let i=72;i>=0;i--){
      const x=span*(i/36-1);
      path.lineTo(x,height(x)+y+h);
    }
    path.closePath();
    mesh(viaduct,K.extrude(path,depth,0.008),mat,0,0,z-depth/2);
  }
  beam(chestnut,0,-0.19,1.65,0.31);
  for(const side of [-1,1]){
    beam(rim,side*0.45,0.173,0.175,0.082);
    beam(walnut,side*0.87,-0.22,0.182,0.39);
    beam(red,side*0.92,0.656,0.155,0.125);
    beam(honey,side*0.92,0.785,0.166,0.059);
  }
  for(let j=-12;j<=12;j++){
    const x=j*0.49,y=height(x);
    box(viaduct,oak,x,y+0.145,0,0.202,0.082,1.56).rotation.z=Math.atan((height(x+0.05)-height(x-0.05))*10);
    if(j%3)continue;
    for(const sign of [-1,1]){
      box(viaduct,rust,x,y+0.33,sign*0.92,0.159,0.98,0.152);
      blob(viaduct,gold,x,y+0.87,sign*0.92,0.106,0.114,0.107,1);
    }
  }
  for(const side of [-1,1])for(const x of [-4.6,-3.08,-1.41,1.41,3.08,4.6]){
    const h=height(x);
    box(viaduct,walnut,x,(h-0.16)/2,side*0.701,0.314,h-0.09,0.39);
    box(viaduct,bark,x,0.084,side*0.701,0.493,0.224,0.528);
    box(viaduct,honey,x,h-0.29,side*0.701,0.428,0.162,0.448);
    if(Math.abs(x)<1.5){
      box(viaduct,brass,x,1.99,side*0.927,0.3,0.762,0.128);
      box(viaduct,warm,x,1.99,side*1.006,0.198,0.595,0.073);
      glow(root,x,2,bridgeZ+side*1.06,1.83,0.69);
    }
  }
  batch(viaduct);
  board.locked.push({i:12,rail:viaduct,x:0});
  // Matching moon and snowflake tokens are physical lenses on the gate.
  const colors=[0xffb52b,0x72edff];
  function lens(x,y,z,index,size){
    const color=colors[index],glass=new T.MeshStandardMaterial({color,emissive:color});
    const face=group(fixed,x,y,z);
    face.rotation.x=-0.76;face.scale.setScalar(size);
    for(const [mat,r,h] of [[rim,0.83,0],[brass,0.746,0.086],[slate,0.642,0.148]])
      cyl(face,mat,0,0,h,r,r,0.136,32).rotation.x=QUARTER;
    const icon=group(face,0,0,0.235);
    if(!index){
      const crescent=new T.Shape();
      crescent.moveTo(0.21,0.52);
      crescent.bezierCurveTo(-0.79,0.615,-0.71,-0.83,0.449,-0.309);
      crescent.bezierCurveTo(-0.19,-0.33,-0.245,0.316,0.21,0.52);
      mesh(icon,K.extrude(crescent,0.076,0.019),glass);
    }else{
      for(let i=0;i<6;i++){
        const stem=group(icon);stem.rotation.z=i*Math.PI/3;
        box(stem,glass,0,0.251,0,0.097,0.551,0.113);
        for(const s of [-1,1])box(stem,glass,s*0.069,0.35,0,0.063,0.188,0.091).rotation.z=-s*0.87;
      }
    }
    const a=group(root,x,y,z);
    const halo=glow(a,0,0.34*size,0.36*size,3.15*size,0,colors[index]);
    return {glass,halo,point:new T.Vector3(x,y+0.33*size,z+0.32*size)};
  }
  const stops=[[-5.08,-7.31],[9.46,6.21]].map(([x,z],i)=>{
    cyl(fixed,walnut,x,0.28,z,0.178,0.222,1.92,12);
    cyl(fixed,honey,x,0.26,z,0.25,0.25,0.144,16);
    const lamp=lens(x,1.24,z,i,1.26);
    cyl(fixed,bark,x,-0.517,z,0.361,0.396,0.282,16);
    return lamp;
  });
  const sockets=[-1,1].map((s,i)=>{
    const z=centers[9].z+s*1.52;
    box(fixed,walnut,11.8,0.249,z,0.396,2.01,0.444);
    box(fixed,honey,11.8,0.19,z,0.578,0.23,0.621);
    return lens(11.8,1.22,z,i,1.02);
  });
  const barrier=group(root,12.58,0.822,-3.93);
  box(fixed,walnut,12.58,0.12,-3.93,0.261,1.578,0.261);
  cyl(fixed,brass,12.58,0.822,-3.93,0.26,0.26,0.398,16).rotation.z=QUARTER;
  box(barrier,red,0,0,1.38,0.236,0.264,2.8);
  for(let j=0;j<4;j++)box(barrier,white,0,0,0.285+0.675*j,0.244,0.28,0.275);
  batch(barrier);
  const sparks=colors.map(color=>{
    const trail=group(root);
    const spark=group(trail);
    star(spark,new T.MeshBasicMaterial({color}),0.29).rotation.x=-0.88;
    glow(spark,0,0.1,0.14,1.9,0.94,color);
    const dots=Array.from({length:6},(_,j)=>glow(trail,0,0,0,1.27-j*0.12,0.85-j*0.082,color));
    return [spark,...dots];
  });

  // Station workshop behind the boards, with a real clock, chimney and lit eaves.
  const shed=group(fixed,-10.25,-0.54,-10.64);
  box(shed,oak,0,1.22,0,5.84,2.4,2.24);
  for(let i=0;i<8;i++)box(shed,chestnut,0,0.25+i*0.283,1.12,5.82,0.036,0.047);
  for(const s of [-1,1]){
    for(const x of [1.25,2.25]){
      box(shed,rim,s*x,1.25,1.133,0.91,1.42,0.139);
      for(const a of [-1,1])for(const b of [-1,1])box(shed,warm,s*x+a*0.18,1.29+b*0.271,1.225,0.308,0.481,0.096);
      box(shed,snow,s*x,0.625,1.28,0.91,0.099,0.181);
    }
    box(shed,slate,s*0.454,0.976,1.201,0.85,1.952,0.129);
    blob(shed,gold,s*0.139,0.91,1.323,0.079,0.074,0.079,1);
    box(shed,red,0,2.733,s*0.696,6.33,0.252,1.726).rotation.x=s*0.545;
    box(shed,snow,0,2.919,s*0.705,6.29,0.163,1.724).rotation.x=s*0.545;
    glow(root,-10.25+1.62*s,0.92,-9.25,2.72,0.47);
  }
  for(let i=0;i<19;i++){
    const x=(i-9)*0.317;
    blob(shed,snow,x,2.457,1.452,0.287,0.106+random()*0.095,0.206,1);
    blob(shed,i%2?warm:lit,x,2.088,1.458,0.063,0.087,0.063,1);
  }
  const clock=group(shed,0,2.632,1.37);clock.rotation.x=-0.37;
  for(const [mat,r,z] of [[walnut,0.79,0],[brass,0.703,0.074],[lit,0.606,0.148]])
    cyl(clock,mat,0,0,z,r,r,0.122,32).rotation.x=QUARTER;
  for(let i=0;i<12;i++)blob(clock,walnut,0.51*Math.cos(i*Math.PI/6),0.51*Math.sin(i*Math.PI/6),0.23,0.039,0.039,0.026);
  box(clock,ink,0,0.2,0.229,0.059,0.433,0.054);
  box(clock,ink,-0.141,0.05,0.237,0.329,0.07,0.055).rotation.z=-0.302;
  box(shed,rim,-1.86,3.36,-0.126,0.62,1.58,0.57);
  box(shed,snow,-1.86,4.168,-0.126,0.723,0.16,0.68);
  const smoke=Array.from({length:6},()=>blob(root,snow,0,0,0,0.25,0.25,0.25,1));
  for(const s of smoke)s.castShadow=false;
  for(let i=0;i<12;i++)tree(2.25+i*1.75,-19.58+random(),0.69+random()*0.5);
  const {hill,halo,beacon}=observatory(12.1,-15.25);
  hill.position.y=-0.66;halo.visible=false;beacon.emissiveIntensity=0;
  chalet(-17.4,1.32,1.05,red,-0.56);
  const carrot=group(fixed,-17.4,1.885,2.71);carrot.rotation.z=-0.65;
  cyl(carrot,m('#fd7620'),0,0,0,0.14,0.036,0.55,9);
  for(const s of [-1,1])blob(carrot,m('#80c041'),s*0.065,0.38,0,0.068,0.16,0.057,1).rotation.z=-s*0.48;
  for(let i=0;i<28;i++){
    const x=-21+i*1.54;
    if(x<6.5||x>16.5)tree(x,-12.54-random()*1.84,0.87+random()*0.64);
    else tree(x,-17.72-random()*1.61,0.69+random()*0.83);
    if(x>-6.01&&x<10.11)tree(x,-10.62+random(),0.72+random()*0.62);
    if(i%2===0)tree(x,14.74+random()*1.19,0.82+random()*0.81);
  }
  for(const [x,z,k] of [[-14.81,-9.34,1.43],[-12.26,-4.58,1.16],[-13.19,-0.35,1.42],
    [-15.56,9.48,1.04],[-13.83,10.39,0.87],[13.51,9.67,0.87],[17.96,7.84,1.27],[19.41,3.62,1.14],
    [13.56,-8.94,0.73],[18,-6.79,1.26],[19.06,0.88,1.19],[20.43,-1.12,1.18]])tree(x,z,k);
  // The wooded island separates the entrance from the foot of the bridge.
  blob(fixed,snow,-4.1,0,5.65,1.77,0.24,1.56,2);
  fir(-4.58,5.28,0.86,0.14);fir(-3.44,6.15,0.57,0.12);
  for(let i=0;i<56;i++){
    const x=-19+random()*38,z=i%2?-10.55-random()*1.74:13.06+random()*1.3;
    blob(surround,snow,x,-0.67,z,0.64+random()*1.44,0.33+random()*0.61,0.86+random()*0.7,1);
  }
  for(const [x,z] of [[-11.69,2.48],[11.14,3.69],[-6.41,-9.26],[1.03,-9.36],[8.97,-9.36],
    [-15.41,2.72],[-19.68,3.41],[14.03,-5.46],[18.99,-0.336]]){
    lantern(x,z);
    cyl(fixed,bark,x,-0.32,z,0.216,0.284,0.69,10);
    blob(fixed,snow,x,-0.601,z,0.44,0.184,0.415,1);
  }
  batch(fixed);batch(surround);
  groundSnow(-0.654,'#6675bb');
  const flakes=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(3*270),3);
  for(let i=0;i<coords.count;i++)coords.setXYZ(i,random()*36-18,random()*9,random()*29-17);
  flakes.setAttribute('position',coords);
  const snowfall=new T.Points(flakes,new T.PointsMaterial({map:soft,size:0.391,opacity:0.82,transparent:true,depthWrite:false}));
  snowfall.frustumCulled=false;
  root.add(snowfall);
  function weather(dt,time){
    smoke.forEach((s,i)=>{
      const u=(time*0.27+i/6)%1;
      s.scale.setScalar(0.53*Math.sin(Math.PI*u));
      s.position.set(-12.11+u*1.24,3.66+u*2.62,-10.766);
    });
    for(let i=0;i<coords.count;i++){
      const y=coords.getY(i)-dt*(0.48+(i%9)*0.071);
      coords.setY(i,y<-0.63?9:y);
    }
    snowfall.position.x=0.52*Math.sin(time*0.6);
    coords.needsUpdate=true;
  }
  return {...board,...makeMountainCrew(K,root,village),stops,sockets,barrier,sparks,weather};
}

function makeMountainBoard(K,root,village,layout){
  const {group,material:m,plank,box,cyl,mesh,blob,batch}=K,T=THREE;
  const {fixed,snow,oak,honey,bark,ink,warm,glow}=village;
  const walnut=m('#793d28',true),chestnut=m('#9f5934',true),rim=m('#472e29',true),brass=m('#f7ad44',true);
  const {size,centers,stock,segment,editable}=layout;
  const ice=m('#8499ce'),edge=m('#5e76ac'),birch=m('#ffc277',true);
  const silver=m('#cfdeee'),mapleRail=m('#ffe4ac',true);

  const deck=group(fixed);
  plank(deck,bark,0,-0.669,-0.5,20.92,0.34,16.76,0.72);
  plank(deck,oak,0,-0.345,-0.5,20.83,0.118,16.68,0.68);
  plank(deck,ice,0,-0.222,-0.5,20.65,0.147,16.55,0.59);
  for(const [i,{x,z}] of centers.entries()){
    if(!editable(i))continue;
    plank(deck,edge,x,-0.08,z,3.98,0.044,3.98,0.42);
    plank(deck,ice,x,-0.044,z,3.83,0.03,3.83,0.39);
    for(const sign of [-1,1])for(const dir of [-1,1])
      cyl(deck,snow,x+1.65*sign,-0.006,z+1.65*dir,0.059,0.062,0.026,8);
  }
  // A single template for each piece. The same centreline drives its wheels.
  function track(parent,bend,locked,length=size){
    const part=segment(7,bend?3:0,0);
    const span=bend?part.length:length;
    function route(u,lateral=0){
      if(!bend)return {x:u-span/2,z:lateral,angle:0};
      const p=part.point(u);
      return {x:p.x+Math.sin(p.angle)*lateral,z:p.z-centers[7].z+Math.cos(p.angle)*lateral,angle:p.angle};
    }
    const {ribbon}=makeTrackBuilder(K,TRACK,route);
    ribbon(parent,locked?chestnut:birch,0.031,span-0.031,-0.78,0.78,0,0.126);
    const n=Math.round(span/0.65);
    for(let j=0;j<n;j++){
      const u=span*(j+0.5)/n,p=route(u);
      box(parent,locked?walnut:oak,p.x,0.148,p.z,0.222,0.077,1.48).rotation.y=p.angle;
      if(locked&&(j===0||j===n-1||j%3===0))for(const side of [-1,1]){
        const at=route(u,side*0.625);
        cyl(parent,silver,at.x,0.212,at.z,0.091,0.088,0.061,10);
        box(parent,ink,at.x,0.247,at.z,0.118,0.013,0.028).rotation.y=p.angle+0.49;
      }
    }
    for(const dz of [-0.45,0.45])
      ribbon(parent,locked?rim:mapleRail,0.014,span-0.014,dz-0.085,dz+0.085,0.177,0.078);
  }
  const locked=[];
  for(const [key,type] of Object.entries(layout.fixed)){
    const i=Number(key),{x,z}=centers[i];
    if(i===11||i===13)continue;
    const rail=group(root,x,0,z);
    track(rail,type>1&&type!==6,true);
    rail.rotation.y=(type===6?1:type-2)*QUARTER;
    batch(rail);locked.push({i,rail,x});
  }
  if(layout===moonRail)for(const [x,z] of [[-18.25,centers[15].z],[18.25,centers[9].z]]){
    box(fixed,bark,x,-0.33,z,16,0.64,1.4);
    track(group(fixed,x,0,z),false,true,16);
  }
  // Separate pockets keep the inventory readable without numbers.
  const tray=group(root,0,0,10.04),spacing=2.34;
  plank(tray,bark,0,-0.63,0,22.08,0.61,3.66,0.66);
  plank(tray,honey,0,-0.027,0,22,0.169,3.59,0.62);
  for(const x of [-10.61,10.61])for(const z of [-1.17,1.17])
    cyl(tray,brass,x,0.157,z,0.092,0.102,0.055,10);
  const templates=[false,true].map(bend=>{
    const body=new T.Group();
    track(body,bend,false);batch(body);
    return body;
  });
  const turnout=layout.fork&&makeTurnout(K,track);
  if(turnout)templates.push(turnout.body);
  const pieces=stock.map((type,index)=>{
    const special=type===layout.fork;
    const x=(index-4)*spacing+(turnout?Math.sign(index-4)*0.39:index<6?-0.19:0.19);
    plank(tray,chestnut,x,0.15,0,special?2.94:2.215,0.035,2.98,0.32);
    plank(tray,walnut,x,0.184,0,special?2.79:2.07,0.023,2.82,0.27);
    const body=special?turnout.body:templates[+(type>=2)].clone();
    root.add(body);
    return {body,home:new T.Vector3(x,0.25,tray.position.z),type,index,cell:-1};
  });
  batch(tray);
  const preview=templates.map(t=>{
    const p=t.clone(),material=new T.MeshBasicMaterial({color:0xffdc72,opacity:0.59,transparent:true,depthWrite:false});
    p.traverse(o=>{if(o.isMesh){o.material=material;o.castShadow=false;}});
    root.add(p);p.visible=false;
    return p;
  });
  const marker=group(root);
  for(const s of [-1,1])for(const t of [-1,1]){
    box(marker,warm,s*1.56,0,t*1.81,0.59,0.067,0.093);
    box(marker,warm,s*1.81,0,t*1.56,0.093,0.067,0.59);
  }
  batch(marker);marker.visible=false;
  const joint=group(root);
  for(const side of [-1,1])blob(joint,warm,0,0.31,side*0.45,0.122,0.124,0.12,1);
  glow(joint,0,0.4,0,1.97,0.87);
  joint.visible=false;

  return {track,locked,tray,spacing,pieces,preview,marker,joint,turnout};
}

function makeMountainCrew(K,root,village){
  const {group,box}=K,{ink,star,warm,glow,gold,white,red}=village,T=THREE;
  const coupling=box(root,ink,0,0,0,0.14,0.12,1);
  const gift=group(root);
  star(gift,warm,0.322);
  glow(gift,0,0,0.17,1.94,0.8);
  const lamp=makeLantern(K,root,gold,ink);
  glow(lamp,0,0.43,0.247,1.84,0.76);
  const light=new T.PointLight(0xffc166,7,6,1.57);
  root.add(light);
  const {bird,wings}=makeMessenger(K,root,white,gold,ink);
  const {scarf}=makeRedScarf(K,root,red,white);
  const squirrel=makeSquirrel(K,root);
  return {coupling,gift,light,lamp,bird,wings,scarf,squirrel};
}
