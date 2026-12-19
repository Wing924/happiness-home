'use strict';

function makeValley(K,root) {
  const {group,material:m,plank,blob,mesh,cyl,box,extrude,batch,random}=K;
  const fixed=group(root);
  const track=makeValleyTrack(K,root,fixed);
  const {bridgeX,bank,woodX,gearX}=track;
  const red=m('#c8432f',true), roof=m('#e35a32',true), brown=m('#845131',true);
  const oak=m('#bc7439',true), pine=m('#efb966',true), milk=m('#fff0c9',true);
  const teal=m('#317066',true), iron=m('#345150'), gold=m('#ffc235',true), brass=m('#c97716',true);
  const grass=m('#b8bd6a'), moss=m('#829348'), wheat=m('#ecb040',true);
  const lamp=m('#ffcf57');
  const floor=box(fixed,m('#b4c8ab'),0,-1.08,0,180,0.3,180);
  floor.castShadow=false;
  plank(fixed,oak,0,-0.86,-7.42,25.6,0.62,32,0.82);
  plank(fixed,brown,0,-0.23,-7.42,25.62,0.08,32.02,0.82);
  plank(fixed,grass,0,-0.14,-7.42,25.58,0.11,31.98,0.8);
  // Water winds around the mill and under both bridges.
  function water(x,z,w,d){
    for(const [color,s,y] of [['#ebc281',1.06,0],['#479c91',1,0.014],['#64bdb7',0.92,0.027]]){
      const p=plank(fixed,m(color),x,y,z,w*s,0.009,d*s,Math.min(w,d)*0.44*s);
      p.castShadow=false;
    }
  }
  water(8.16,bank-1.75,9.03,2.86);
  water(0.78,3.95,6.76,1.52);
  for(const [x,z,w] of [[4.68,-6.94,0.62],[7.31,-5.57,0.49],[8.1,-7.17,0.79],[10.4,-5.95,1.25],[3.02,3.9,0.61],[-1.1,4.16,0.61]]){
    plank(fixed,m('#c6efce'),x,0.052,z,w,0.01,0.06,0.025);
  }
  for(let j=0;j<9;j++)plank(fixed,oak,VALLEY.entry,0.04,4.88-j*0.31,2.45,0.05,0.28,0.03);
  for(const s of [-1,1]){
    const x=VALLEY.entry+s*1.13;
    box(fixed,red,x,0.8,3.74,0.12,0.14,2.52);
    for(let j=0;j<4;j++){
      cyl(fixed,red,x,0.5,4.96-j*0.82,0.105,0.13,1,12);
      blob(fixed,gold,x,1.04,4.96-j*0.82,0.14,0.14,0.14,1);
    }
  }
  function cabin(x,z,size,workshop) {
    const h=group(fixed,x,0,z);
    h.scale.setScalar(size);
    box(h,pine,0,0.91,0,2.65,1.82,1.98);
    box(h,pine,0,1.76,0,1.77,1.77,1.89).rotation.z=Math.PI/4;
    for(const sign of [-1,1]){
      box(h,workshop?teal:roof,sign*0.79,2.24,0,2.22,0.2,2.52).rotation.z=-sign*0.676;
      box(h,brown,sign*1.23,0.95,1.01,0.15,1.9,0.16);
      box(h,workshop?teal:red,sign*0.79,2.14,1.23,2.22,0.15,0.15).rotation.z=-sign*0.676;
    }
    cyl(h,brown,0,2.16,1.01,0.25,0.25,0.105,18).rotation.x=QUARTER;
    cyl(h,lamp,0,2.16,1.08,0.18,0.18,0.055,18).rotation.x=QUARTER;
    box(h,workshop?brown:teal,0,0.65,1.05,0.86,1.3,0.14);
    for(const s of [-1,1]){
      box(h,milk,s*0.825,1.04,1.055,0.64,0.68,0.12);
      for(const a of [-1,1])for(const b of [-1,1])
        box(h,lamp,s*0.825+a*0.135,1.04+b*0.14,1.135,0.22,0.23,0.052);
    }
    box(h,red,0.87,2.22,-0.44,0.4,1.53,0.41);
    box(h,brown,0.87,3.01,-0.44,0.5,0.19,0.55);
    blob(h,gold,0.26,0.66,1.15,0.073,0.073,0.073,1);
    plank(h,brown,0,0,1.35,1.25,0.13,0.51,0.07);
  }
  cabin(-6.48,-8.95,1.15,true);
  cabin(8.24,-11.17,1.12,false);
  for(const [x,y] of [[-5.77,0.25],[-5.28,0.25],[-4.79,0.25],[-5.53,0.69],[-5.03,0.69],[-5.27,1.13]]){
    cyl(fixed,brown,x,y,-6.96,0.25,0.25,1.32,12).rotation.x=QUARTER;
    cyl(fixed,pine,x,y,-6.26,0.203,0.203,0.09,12).rotation.x=QUARTER;
    cyl(fixed,oak,x,y,-6.2,0.078,0.078,0.045,12).rotation.x=QUARTER;
  }
  const sails=makeWindmill(K,root,1.42,0,-8.88);

  function cog(parent,x,y,z,scale) {
    const g=group(parent,x,y,z);
    const ring=new THREE.Shape();
    ring.absarc(0,0,0.53,0,Math.PI*2,false);
    const hole=new THREE.Path();
    hole.absarc(0,0,0.207,0,Math.PI*2,true);
    ring.holes.push(hole);
    mesh(g,extrude(ring,0.19,0.025),gold,0,0,-0.1);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      box(g,gold,0.57*Math.sin(a),0.57*Math.cos(a),0,0.194,0.239,0.19).rotation.z=-a;
      blob(g,brass,0.36*Math.sin(a),0.36*Math.cos(a),0.105,0.048,0.048,0.025,1);
    }
    g.scale.setScalar(scale);
    batch(g);
    return g;
  }
  function boards(parent,x,y,z) {
    const g=group(parent,x,y,z);
    for(let i=0;i<3;i++){
      plank(g,i%2?oak:pine,0,0.188*i,0,1.65,0.146,0.74,0.05);
      for(const s of [-1,1])blob(g,brown,s*0.6,0.188*i+0.065,0.392,0.042,0.047,0.028,1);
    }
    for(const s of [-1,1])box(g,teal,s*0.44,0.25,0,0.123,0.62,0.83);
    batch(g);
    return g;
  }
  const stock={wood:boards(root,woodX+1.53,0.42,-5.65),gear:cog(root,gearX+1.48,1.04,-5.62,1.07)};
  for(const p of Object.values(stock)){
    plank(fixed,brown,p.position.x,0.02,p.position.z,1.84,0.29,1.06);
    plank(fixed,pine,p.position.x,0.31,p.position.z,1.92,0.078,1.13);
  }
  const cargo={wood:boards(root,0,0,0),gear:cog(root,0,0,0,1)};
  const sockets={wood:boards(root,bridgeX,0.42,bank-1.53),gear:cog(root,bridgeX+1.16,1.04,bank,1)};
  const preview=new THREE.MeshBasicMaterial({color:0xffedb7,transparent:true,opacity:0.43,depthWrite:false});
  for(const p of Object.values(sockets))p.traverse(o=>{
    if(o.isMesh){o.material=preview;o.castShadow=false;}
  });
  const {beaver,arm}=makeBeaver(K,root);
  beaver.position.set(-8.05,0,-2.72);

  for(const [x,z,r,h] of [[-3.3,-12.91,2.14,2.72],[-1.29,-13.46,2.29,2.95],[3.39,-15.97,2.19,4.26],[9.82,-15.6,2.9,3.67]]){
    mountain(K,fixed,x,0,z,r,h,'#698681');
  }
  const tree=makeTreeBuilder(K,fixed,['#447958','#92a33e','#d89129','#c75728']);
  for(let i=0;i<18;i++){
    const x=-12+i*1.48;
    if(Math.abs(x-bridgeX)>1.41)tree(x,-13.5-random()*2,0.56+random()*0.47,i%3===1,i);
    if(Math.abs(x-bridgeX)>1.3)tree(x,-17-random()*1.5,1.32+random()*0.6,true,i);
  }
  [[-11.1,-7.4,1.2],[-10.9,-3.2,0.92],[-10.86,1.5,1.3],[-9.3,3.26,0.95],
   [10.14,3.8,1.1],[10.8,-1.36,1.32],[9.4,-2.36,0.8],[11.24,-8.35,1.4],
   [-3.48,-10.5,1.15],[-9.41,-10.55,0.96],[3.76,-10.93,0.73],[8.15,-3.28,0.68],
   [-0.4,-11.46,0.67],[-3.73,3.91,0.72]].forEach(([x,z,s],i)=>tree(x,z,s,i%2===0,i));
  for(const [x,z,n] of [[-8.42,1.17,4],[7.0,1.22,3],[-4.65,-10.32,2],[10.04,-10.97,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<5;j++){
      const xx=x+0.515*i, zz=z+0.45*j;
      const h=0.38+random()*0.29;
      cyl(fixed,moss,xx,h/2,zz,0.044,0.057,h,6);
      blob(fixed,j%2?pine:wheat,xx,h,zz,0.145,0.32,0.12,0).rotation.z=0.19;
    }
    for(let j=0;j<3;j++)box(fixed,milk,x-0.14+n*0.27*j,0.34,z+2.39,0.125,0.69,0.125);
    box(fixed,pine,x-0.14+n*0.27,0.38,z+2.39,n*0.54+0.23,0.15,0.1);
  }
  for(const [x,z] of [[-5.21,2.23],[5.54,3.41],[9.44,-4.37],[-9.35,-0.83]]){
    for(let i=0;i<3;i++){
      const g=group(fixed,x+0.56*i,0,z+Math.cos(i*4)*0.42);
      g.scale.setScalar(i===1?1.31:0.83);
      for(let j=0;j<6;j++)blob(g,m('#e47522'),0.21*Math.cos(j*1.047),0.29,0.21*Math.sin(j*1.047),0.21,0.32,0.22,1);
      cyl(g,moss,0,0.65,0,0.067,0.105,0.27,8).rotation.z=0.2;
    }
  }
  addGroundCover(K,fixed,[[-10,2.5],[-3.05,3.23],[9.2,3.1],[3.45,-6.67],[7.27,-8.43],[-3.7,-6.52]],
    [[-9.3,0.3],[-5.6,1.06],[4.17,3.52],[6.95,0.13],[8.34,-4.53],[-3.63,-5.42],[3.35,-4.62],[-2.82,1.83]]);
  batch(fixed);
  // A messenger carries the same scarlet colour as the mother's scarf.
  const bird=group(root);
  const snow=m('#fff8df'), scarf=m('#e33722',true);
  blob(bird,snow,0,0.32,0,0.36,0.28,0.26,2);
  blob(bird,snow,-0.23,0.58,0,0.271,0.268,0.249,2);
  blob(bird,snow,0.35,0.37,0,0.28,0.085,0.17,1).rotation.z=0.32;
  cyl(bird,gold,-0.5,0.56,0,0.012,0.1,0.24,10).rotation.z=QUARTER;
  const wings=[];
  for(const side of [-1,1]){
    blob(bird,iron,-0.31,0.637,side*0.221,0.045,0.053,0.043,1);
    blob(bird,brass,-0.05,0.065,side*0.089,0.103,0.071,0.054,1);
    const wing=group(bird,0.03,0.41,side*0.14);
    for(let i=0;i<3;i++)
      blob(wing,snow,-0.13+i*0.13,0,side*(0.22+i*0.034),0.119,0.06,0.32,1);
    wings.push(wing);
    const ribbon=group(bird,-0.56,0.557,0);
    const len=side===1?0.71:0.45;
    ribbon.rotation.z=side*0.33;
    box(ribbon,scarf,0,-len/2,0,0.135,len,0.12);
    box(ribbon,milk,0,-len+0.095,0,0.14,0.041,0.124);
  }
  const smoke=Array.from({length:4},()=>{
    const puff=blob(root,milk,0,0,0,0.14,0.14,0.14,1);
    puff.castShadow=false;
    return puff;
  });
  function arrival(t,clock){
    bird.visible=t>=0;
    bird.scale.setScalar(1);
    const u=ease(t/2.48);
    bird.position.set(9.29-2.38*u,3.92-2.93*u+0.61*Math.sin(u*Math.PI),-11.48+3.28*u);
    bird.rotation.y=0.55-0.29*u;
    const fold=ease((t-2.22)/0.34);
    wings.forEach((wing,i)=>{
      wing.rotation.x=(i?1:-1)*(1.23*fold+(1-fold)*0.88*Math.sin(t*16));
    });
    // On a quiet board the messenger occasionally flies down from the ridge.
    const pass=(clock+12)%19;
    if(t<0 && pass<4.4){
      bird.scale.setScalar(0.89*ease(pass/0.39)*ease((4.4-pass)/0.47));
      wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*Math.sin(clock*17));
      bird.visible=true;
      bird.position.set(4.85+pass,2.68+0.27*Math.sin(pass*3),-13.6+0.99*pass);
      bird.rotation.y=2.37;
    }
    smoke.forEach((puff,i)=>{
      const life=(Math.max(0,t)*0.35+i/4)%1;
      puff.visible=t>0;
      puff.position.set(9.24+life*0.87,3.45+1.93*life,-11.67);
      puff.scale.setScalar(0.24*Math.sin(Math.PI*life));
    });
  }
  const squirrel=makeSquirrel(K,root);
  squirrel.scale.setScalar(0.79);
  return {...track,arrival,bird,wings,stock,cargo,sockets,beaver,arm,sails,squirrel,lamp};
}

// Anchor the thought bubble to the fox, keeping the miniature cargo facing the camera.
function makeBridgeHint(K,root,stock) {
  const {group,blob,plank,mesh,extrude}=K;
  const bubble=group(root);
  const white=new THREE.MeshBasicMaterial({color:0xfffdf2});
  const rim=new THREE.MeshBasicMaterial({color:0xe5b976});
  const backing=group(bubble);
  for(const [mat,z,w,h] of [[rim,-0.1,2.54,2.19],[white,0,2.42,2.07]]){
    plank(backing,mat,0,0,z,w,0.07,h,1.01).rotation.x=QUARTER;
  }
  const trail=[0.104,0.182,0.252].map(r=>blob(bubble,white,0,0,0,r,r,r,2));
  const heartShape=new THREE.Shape();
  heartShape.moveTo(0,-0.67);
  heartShape.bezierCurveTo(-1.69,0.38,-0.56,1.16,0,0.53);
  heartShape.bezierCurveTo(0.56,1.16,1.69,0.38,0,-0.67);
  const heart=mesh(bubble,extrude(heartShape,0.1,0.06),K.material('#ef4238'),0,0,0.21);
  const icons={},lights={};
  for(const [type,model] of Object.entries(stock)){
    const icon=model.clone();
    bubble.add(icon);
    icons[type]=icon;
    icon.rotation.set(type==='wood'?0.46:0.09,-0.15,0);
    // Isolate emissive highlights from the shared timber and metal palette.
    const materials=[];
    model.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.material=obj.material.clone();
      obj.material.emissive.setHex(0xffbd45);
      obj.material.emissiveIntensity=0;
      materials.push(obj.material);
    });
    const sparkle=group(root,model.position.x,model.position.y,model.position.z);
    const shine=new THREE.MeshBasicMaterial({color:0xfff7ab});
    for(const [x,y,s] of [[-1,0.48,0.21],[0.85,0.75,0.22],[-0.47,1.18,0.14],[1.11,0.03,0.12]]){
      for(const a of [0,QUARTER]){
        const ray=blob(sparkle,shine,x,y,0,s*0.22,s,0.045);
        ray.rotation.z=a;
        ray.castShadow=false;
      }
    }
    sparkle.visible=false;
    lights[type]={materials,sparkle,base:model.position.y};
  }
  bubble.traverse(obj=>{obj.castShadow=obj.receiveShadow=false;});
  bubble.visible=false;

  function show(camera,fox,missing,time) {
    const success=missing.length===0;
    const age=success?time+0.75:time;
    const open=ease((age-0.74)/0.44)*(1-ease((age-(success?2.03:2.83))/0.42));
    bubble.visible=open>0;
    if(!bubble.visible)return;
    const pair=missing.length===2;
    const dx=pair?3.51:2.58;
    bubble.quaternion.copy(camera.quaternion);
    bubble.position.set(-dx,2.11,0.59).applyQuaternion(camera.quaternion).add(fox.position);
    bubble.position.y+=0.93;
    bubble.scale.setScalar(open);
    backing.scale.x=pair?1.84:1;
    trail.forEach((dot,i)=>dot.position.set(dx-0.44-i*0.32,-1.79+0.315*i,0.06));
    heart.visible=success;
    heart.scale.setScalar(0.94+0.085*Math.sin(10*time));
    for(const [type,icon] of Object.entries(icons)){
      const i=missing.indexOf(type);
      const size=ease((age-1.18-i*0.19)/0.32);
      icon.visible=i>=0&&size>0;
      if(!icon.visible)continue;
      icon.position.set(pair?(i?1.04:-1.01):0,type==='wood'?-0.24:0,0.79);
      icon.scale.setScalar((type==='wood'?1.06:1.13)*size);
    }
  }

  function glow(type,progress){
    for(const [key,light] of Object.entries(lights)){
      const a=key===type?Math.sin(Math.PI*progress):0;
      const bounce=a*(0.57+0.43*Math.abs(Math.sin(2*Math.PI*progress)));
      stock[key].position.y=light.base+0.79*bounce;
      light.sparkle.visible=a>0;
      light.sparkle.position.y=stock[key].position.y;
      light.sparkle.scale.setScalar(0.97+0.25*a);
      for(const material of light.materials)material.emissiveIntensity=0.82*bounce;
    }
  }
  function clear(){
    bubble.visible=false;
    glow(null,0);
  }
  return {show,glow,clear};
}

function makeBeaver(K,root){
  const {group,material:m,blob,box,batch}=K;
  const brown=m('#845131',true),pine=m('#efb966',true),iron=m('#345150'),milk=m('#fff0c9',true);
  const beaver=group(root);
  const fur=m('#88502d',true);
  blob(beaver,brown,0.5,0.18,-0.26,0.62,0.13,0.36,2);
  blob(beaver,fur,0,0.5,0,0.41,0.55,0.37,2);
  blob(beaver,pine,0,0.51,0.224,0.32,0.43,0.19,1);
  blob(beaver,fur,0,1.04,0,0.5,0.43,0.45,2);
  for(const s of [-1,1]){
    blob(beaver,fur,s*0.32,1.36,0,0.146,0.166,0.13,1);
    blob(beaver,iron,s*0.201,1.12,0.387,0.051,0.068,0.045,1);
    blob(beaver,pine,s*0.113,0.96,0.409,0.186,0.123,0.105,1);
    box(beaver,milk,s*0.057,0.83,0.49,0.098,0.146,0.05);
    blob(beaver,brown,s*0.218,0.107,0.209,0.19,0.119,0.21,1);
  }
  blob(beaver,iron,0,1.026,0.52,0.112,0.084,0.073,1);
  batch(beaver);
  const arm=group(beaver,-0.32,0.72,0.13);
  blob(arm,fur,-0.2,0,0,0.267,0.113,0.129,1);
  return {beaver,arm};
}
