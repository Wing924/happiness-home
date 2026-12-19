'use strict';

function makeSnowScene(K,root){
  const {group,material:m,plank,blob,cyl,box,mesh,extrude,batch,random}=K;
  const fixed=group(root);
  const rails=makeSnowTrack(K,root);
  const snow=m('#e7f3ff'),ice=m('#adcddd'),pine=m('#35776e',true),deep=m('#214f54',true);
  const brown=m('#855034',true),oak=m('#b57340',true),wood=m('#efb76e',true);
  const red=m('#cc3929',true),cherry=m('#e85639',true),ink=m('#322e32'),cream=m('#fff1ce'),gold=m('#f5ad35');
  const floor=box(fixed,m('#a8c8de'),0,-1.03,0,160,0.27,160);
  floor.castShadow=false;
  plank(fixed,oak,0,-0.82,-7.4,25.6,0.57,32,0.83);
  plank(fixed,brown,0,-0.27,-7.4,25.63,0.11,32.03,0.83);
  plank(fixed,snow,0,-0.15,-7.4,25.6,0.117,32,0.8);

  // A glimpse down to the valley between the snow banks.
  blob(fixed,m('#a4b872'),-6.85,0,-12.85,2.71,0.33,1.86,1);
  const mill=makeWindmill(K,root,-6.85,0.28,-12.7,0.53);
  for(let j=0;j<7;j++)blob(fixed,snow,-9.08+j*0.7,0.18,-11.6-0.25*Math.cos(j*0.9),0.93,0.48,0.81,1);
  const portal=group(root,6.88,0,7.44);
  portal.rotation.y=Math.PI;
  makeTunnel(K,portal,0,0,-7,true);
  const approach=group(portal,-TRACK.z,0,-6.6);
  approach.rotation.y=QUARTER;
  makeTrackBuilder(K,TRACK).segment(approach,-13.89,-TRACK.start);
  batch(portal);

  // Irregular overlapping bands give the lake a frosted edge and an open centre.
  for(const [mat,scale,y] of [[ice,1.04,-0.005],[m('#539fac'),1,0.018],[m('#74c7d6'),0.92,0.037],[m('#9cdce3'),0.76,0.056]]){
    const shore=new THREE.Shape();
    const pts=[];
    for(let j=0;j<56;j++){
      const a=2*Math.PI*j/56, f=1+0.058*Math.sin(3*a)+0.045*Math.cos(5*a);
      pts.push(new THREE.Vector2(4.56*f*Math.cos(a)*scale,2.63*f*Math.sin(a)*scale));
    }
    shore.setFromPoints(pts);
    shore.closePath();
    mesh(fixed,extrude(shore,0.01,0.002).rotateX(-QUARTER),mat,0,y,-2.51);
  }
  const frost=m('#d4f6f6');
  for(const [x,z,w] of [[-3.31,-3.26,0.53],[0.44,-4.48,1.1],[2.15,-3.86,0.75],[-2.92,-1.85,1.03],[-0.64,-0.92,0.59],[2.33,-1.28,0.73],[3.56,-2.46,0.55],[-1.49,-3.14,0.44]]){
    plank(fixed,frost,x,0.086,z,w,0.01,0.052,0.018);
    plank(fixed,frost,x+0.27,0.087,z+0.15,w*0.4,0.01,0.039,0.014);
  }
  for(const [x,z,r] of [[-2.98,-3.77,0.49],[2.92,-1.32,0.38],[1.94,-4.52,0.31],[-2.15,-0.44,0.23]]){
    cyl(fixed,ice,x,0.096,z,r,r,0.12,7);
    cyl(fixed,snow,x,0.165,z,r*0.95,r,0.072,7);
  }
  function fir(x,z,s,index){
    const g=group(fixed,x,0,z);
    g.rotation.y=index*1.35;
    g.scale.setScalar(s);
    cyl(g,brown,0,0.59,0,0.16,0.23,1.17,10);
    blob(g,snow,0,0.072,0,0.68,0.15,0.6,1);
    for(let i=0;i<3;i++){
      const r=1.02-i*0.19,y=1.12+0.56*i;
      cyl(g,(index+i)%3?pine:deep,0,y,0,0.034,r,1.39,9);
      cyl(g,snow,0,y+0.26,0,0.035,r*0.87,1.19,9);
    }
  }
  for(let j=0;j<18;j++){
    fir(-12.6+j*1.47,-13.2-random()*1.71,(j===3||j===4||j===5)?0.62:0.86+random()*0.81,j);
    fir(-12.85+j*1.53,-17.78,1.1+random()*0.7,j+2);
  }
  [[-11.52,-8.59,1.19],[-9.8,-9.44,1.39],[-8.79,-10.61,0.57],[-5.12,-11.8,0.76],[-3.62,-11.05,1.32],[3.26,-10.95,1.24],[5.1,-10.51,0.88],[7.68,-11.29,1.35],[9.97,-8.34,1.14],[11.49,-6.68,1.23],
   [-10.4,-5.11,1.4],[-8.93,-4.36,0.67],[-10.03,-2.1,0.92],[-9.63,0.51,1.17],[-8.62,3.97,1.02],[-7.54,5.43,0.78],
   [10.01,1.02,0.85],[8.92,3.06,1.2],[9.4,5.63,0.86],[-4.71,-1.12,0.88],[-5.29,-2.8,0.58],[4.64,-4.54,0.63]].forEach(([x,z,s],i)=>fir(x,z,s,i));
  for(const [x,z] of [[-8.88,-6.16],[4.46,-0.32],[7.92,-6.78],[-7.48,4.11],[8.11,1.33],[-4.51,-4.91],[2.65,-5.26]]){
    for(let j=0;j<3;j++){
      const s=0.25+random()*0.26;
      blob(fixed,m('#74919b'),x+j*0.4,s*0.32,z+j%2*0.31,s,s*0.67,s*0.78,1);
      blob(fixed,snow,x+j*0.4,s*0.75,z+j%2*0.31,s*0.94,s*0.4,s*0.71,1);
    }
  }

  function platform(x,z,len,angle=0){
    const p=group(fixed,x,0,z);
    p.rotation.y=angle;
    plank(p,brown,0,0.02,0,len,0.13,1.18);
    const n=Math.round(len/0.41);
    for(let i=0;i<n;i++)plank(p,i%2?wood:oak,((i+0.5)/n-0.5)*len,0.163,0,len/n-0.046,0.07,1.16,0.04);
  }
  platform(8.72,-1.52,2.78);
  platform(-2.91,1.01,3.61);
  platform(-0.81,-8.94,4.51);
  const glow=new THREE.MeshStandardMaterial({color:0xffda75,emissive:0xff971d,emissiveIntensity:0.92});
  function light(x,z){
    cyl(fixed,deep,x,0.83,z,0.076,0.106,1.66,12);
    cyl(fixed,brown,x,0.19,z,0.18,0.22,0.38,10);
    cyl(fixed,deep,x,1.55,z,0.28,0.20,0.14,8);
    cyl(fixed,glow,x,1.87,z,0.226,0.17,0.53,8);
    cyl(fixed,red,x,2.23,z,0.075,0.36,0.28,8);
    cyl(fixed,snow,x,2.31,z,0.056,0.32,0.25,8);
    blob(fixed,gold,x,2.47,z,0.093,0.125,0.093,1);
  }
  for(const [x,z] of [[-3.11,-9.13],[1.59,-9.14],[-1.03,0.65],[10.61,-0.83],[-8.31,-0.94],[5.35,-9.25]])light(x,z);

  const {sill,door,windows}=makeCabin(K,fixed,root,9.27,-3.73);
  const smoke=Array.from({length:5},()=>blob(root,cream,0,0,0,0.22,0.22,0.22,1));

  // Four toe prints and a heel alternate on either side of the trail.
  const prints=group(fixed);
  const paw=m('#8fb2c3');
  const trail=new THREE.CatmullRomCurve3([[8.52,-1.06],[8.08,-4.19],[8.03,-7.51],[6.5,-8.94],[2.36,-9.31],
    [-3.8,-9.42],[-7.7,-8.72],[-8.25,-5.68],[-8.16,-1.5],[-8.09,2.16],[-6.39,3.82],[-4.53,3.73]].map(([x,z])=>new THREE.Vector3(x,0.015,z)));
  for(let i=0;i<52;i++){
    const p=trail.getPointAt(i/52),v=trail.getTangentAt(i/52);
    const step=group(prints,p.x,p.y,p.z);
    step.rotation.y=Math.atan2(-v.x,-v.z);
    const dx=i%2?0.124:-0.124;
    blob(step,paw,dx,0,0.045,0.115,0.022,0.092,1);
    for(let j=0;j<4;j++)blob(step,paw,dx+(j-1.5)*0.071,0,-0.076+Math.abs(j-1.5)*0.039,0.029,0.016,0.04,1);
  }
  cyl(fixed,brown,-0.38,0.53,-9.07,0.41,0.49,0.62,12);
  cyl(fixed,wood,-0.38,0.86,-9.07,0.52,0.52,0.115,12);
  batch(fixed);

  const owl=group(root,-0.38,0.92,-9.07);
  owl.scale.setScalar(1.22);
  blob(owl,brown,0,0.69,0,0.48,0.63,0.43,2);
  blob(owl,cream,0,0.6,0.18,0.386,0.44,0.31,2);
  blob(owl,oak,0,1.09,0,0.58,0.46,0.41,2);
  for(const side of [-1,1]){
    blob(owl,brown,0.37*side,1.39,0,0.121,0.22,0.12,1).rotation.z=-side*0.38;
    blob(owl,gold,0.18*side,0.09,0.16,0.153,0.085,0.179,1);
    blob(owl,cream,0.232*side,1.12,0.32,0.274,0.273,0.16,2);
    blob(owl,ink,0.205*side,1.12,0.455,0.113,0.137,0.098,2);
    blob(owl,snow,0.205*side-0.034,1.17,0.549,0.034,0.037,0.022,1);
  }
  cyl(owl,gold,0,0.947,0.483,0.098,0.005,0.19,4);
  blob(owl,brown,0.44,0.655,0,0.18,0.399,0.31,1);
  batch(owl);
  const wing=group(owl,-0.39,0.83,0);
  for(let i=0;i<3;i++)blob(wing,brown,-0.36-i*0.051,0,0.16*i-0.16,0.43,0.13,0.116,1);

  const {bird,wings}=makeMessenger(K,root,cream,gold,ink);
  const {scarf,fringes}=makeRedScarf(K,root,red,cream);
  const mom=makeFox(K,root,false);
  mom.scale.setScalar(1.26);
  const squirrel=makeSquirrel(K,root);
  squirrel.scale.setScalar(0.72);
  const nut=group(root);
  blob(nut,wood,0,0,0,0.13,0.16,0.13,1);
  cyl(nut,brown,0,0.108,0,0.113,0.149,0.085,12);

  const geometry=new THREE.BufferGeometry();
  const flakes=new Float32Array(330*3);
  for(let i=0;i<flakes.length;i+=3){
    flakes[i]=random()*26-13;
    flakes[i+1]=random()*9;
    flakes[i+2]=random()*24-17;
  }
  const positions=new THREE.BufferAttribute(flakes,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',positions);
  const fall=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xffffff,size:0.155,transparent:true,opacity:0.9,depthWrite:false}));
  fall.frustumCulled=false;
  root.add(fall);
  function snowfall(dt,time){
    for(let i=0;i<flakes.length;i+=3){
      flakes[i]+=0.28*Math.cos(time*0.66+i)*dt;
      flakes[i+1]-=dt*(0.49+i%7*0.074);
      if(flakes[i+1]<0)flakes[i+1]+=9;
    }
    positions.needsUpdate=true;
  }
  const clues=makeSnowClues(K,root,mom);
  return {...rails,...clues,portal,mill,owl,wing,bird,wings,scarf,fringes,sill,mom,squirrel,nut,windows,door,smoke,snowfall};
}

// Both foxes picture the other one. Keep the hat and backpack legible at tablet size.
function makeSnowClues(K,root,mom){
  const {group,material:m,blob,plank,cyl,box,batch}=K;
  const gold=m('#e5a238',true),iron=m('#554138');
  makeBlueHat(K,mom);
  const lamp=makeLantern(K,root,gold,iron);

  const bubble=group(root);
  const white=new THREE.MeshBasicMaterial({color:0xfffdf4});
  const edge=new THREE.MeshBasicMaterial({color:0xe3af61});
  for(const [mat,r,z] of [[edge,1.19,-0.07],[white,1.107,0]]){
    plank(bubble,mat,0,0,z,2*r,0.073,2*r,r-0.01).rotation.x=QUARTER;
  }
  const dots=[0.087,0.143,0.192].map(r=>blob(bubble,white,0,0,0,r,r,0.08,1));
  const mother=makeFox(K,bubble,false),child=makeFox(K,bubble);
  makeBlueHat(K,mother);
  for(const icon of [mother,child]){
    icon.position.set(0.08,-0.82,0.47);
    icon.rotation.y=icon===mother?-1.24:-0.79;
    icon.scale.setScalar(icon===mother?1.02:1.1);
    icon.pose({reach:-0.97});
    icon.children.filter(part=>!part.visible).forEach(part=>part.removeFromParent());
    batch(icon);
  }
  const heart=group(bubble);
  for(const side of [-1,1])blob(heart,m('#ee4139'),side*0.264,0,0.26,0.437,0.76,0.21,2).rotation.z=-side*0.73;
  bubble.traverse(o=>{o.castShadow=o.receiveShadow=false;});
  const card=makeFamilyCard(K,root);
  function think(camera,actor,icon,dx,dy,amount){
    if(amount<=0)return;
    bubble.visible=true;
    bubble.quaternion.copy(camera.quaternion);
    bubble.position.set(dx,dy,2.33).applyQuaternion(camera.quaternion).add(actor.position);
    bubble.scale.setScalar(amount);
    mother.visible=icon==='mom';
    child.visible=icon==='cub';
    heart.visible=icon==='heart';
    dots.forEach((o,i)=>{
      const u=0.23+i*0.155;
      o.position.set(-dx*(1-u),-(dy-0.93)*(1-u),0.085);
    });
  }
  return {lamp,card,bubble,think};
}

function makeCabin(K,fixed,root,x,z){
  const {group,material:m,box,cyl,plank,blob}=K;
  const snow=m('#e7f3ff'),deep=m('#214f54',true),brown=m('#855034',true);
  const oak=m('#b57340',true),wood=m('#efb76e',true),gold=m('#f5ad35');
  const red=m('#cc3929',true),cherry=m('#e85639',true),ink=m('#322e32'),cream=m('#fff1ce');
  const house=group(fixed,x,0,z);
  // The left window has a deeper ledge for the squirrel's landing.
  const sill=new THREE.Vector3(-1.15,0.84,1.80).add(house.position);
  const windows=new THREE.MeshStandardMaterial({color:0x658593,emissive:0xffa129,emissiveIntensity:0});
  box(house,wood,0,1.06,0,2.89,2.12,2.47);
  box(house,wood,0,2.05,0,1.95,1.95,2.37).rotation.z=0.785;
  for(let j=0;j<5;j++)box(house,oak,0,0.15+j*0.386,1.237,2.87,0.039,0.025);
  for(const side of [-1,1]){
    box(house,cherry,0.864*side,2.55,0,2.42,0.25,2.96).rotation.z=-0.7*side;
    box(house,red,0.864*side,2.51,1.48,2.48,0.225,0.16).rotation.z=-0.7*side;
    box(house,snow,0.718*side,2.95,0,1.68,0.17,2.84).rotation.z=-0.7*side;
    box(house,brown,1.34*side,0.93,1.25,0.15,1.88,0.18);
    box(house,cream,0.91*side,1.21,1.28,0.71,0.78,0.13);
    for(const a of [-1,1])for(const b of [-1,1])
      box(house,windows,0.91*side+a*0.148,1.21+b*0.16,1.36,0.246,0.267,0.053);
    if(side<0)plank(house,brown,-1.04,0.72,1.62,0.95,0.08,0.82,0.05);
    else plank(house,brown,0.91,0.72,1.37,0.84,0.08,0.44,0.05);
  }
  box(house,brown,0,0.91,1.27,0.95,1.78,0.08);
  box(house,ink,0,0.91,1.33,0.84,1.6,0.03);
  const door=group(root,x-0.42,0.11,z+1.39);
  box(door,deep,0.42,0.8,0,0.84,1.6,0.09);
  blob(door,gold,0.68,0.79,0.086,0.076,0.076,0.076,1);
  for(const [mat,r,z] of [[brown,0.29,1.26],[windows,0.22,1.33]])cyl(house,mat,0,2.42,z,r,r,0.085,20).rotation.x=QUARTER;
  box(house,red,0.9,2.95,-0.36,0.45,1.69,0.49);
  box(house,brown,0.9,3.74,-0.36,0.57,0.18,0.6);
  box(house,snow,0.9,3.86,-0.36,0.6,0.081,0.61);
  return {sill,door,windows};
}

function makeBlueHat(K,actor){
  const {group,material:m,blob,cyl,batch}=K;
  const teal=m('#1887ac',true),cream=m('#fff5db');
  const cap=group(actor.head,-0.07,0.26,0);
  blob(cap,teal,-0.039,0.115,0,0.339,0.254,0.342,2);
  cyl(cap,teal,0,0,0,0.369,0.381,0.107,20);
  cyl(cap,cream,0,0.028,0,0.375,0.38,0.039,20);
  blob(cap,cream,-0.143,0.366,0,0.122,0.121,0.122,1);
  batch(cap);
}
