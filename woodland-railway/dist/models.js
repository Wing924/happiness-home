'use strict';

// All dimensions are in tabletop units. Y is up and the railway starts along +X.
function makeToyKit() {
  const T = THREE;
  const geo = new Map(), palette = new Map();
  let seed = 251;
  function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 256; grainCanvas.height = 128;
  const pen = grainCanvas.getContext('2d');
  pen.fillStyle = '#fff9f0'; pen.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 175; i++) {
    const y = random()*128, phase = random()*6.28, sway = 0.3 + random()*1.5;
    pen.beginPath();
    for (let x = 0; x <= 256; x += 4) {
      const v = y + Math.sin(x*Math.PI/128 + phase)*sway + Math.sin(x*Math.PI/64+phase)*0.5;
      if (x) pen.lineTo(x,v); else pen.moveTo(x,v);
    }
    pen.strokeStyle = 'rgba(129,73,29,' + (0.035 + random()*0.09) + ')';
    pen.lineWidth = 0.4 + random()*0.8; pen.stroke();
  }
  const grain = new T.CanvasTexture(grainCanvas);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.colorSpace = T.SRGBColorSpace;
  function material(color, wood = false) {
    const key = color + (wood ? 'w' : '');
    if (!palette.has(key)) palette.set(key, new T.MeshStandardMaterial({ color, map: wood ? grain : null, roughness: wood ? 0.76 : 0.88, flatShading: true }));
    return palette.get(key);
  }
  function shape(key, make) { if (!geo.has(key)) geo.set(key,make()); return geo.get(key); }
  function mesh(parent, geometry, mat, x=0,y=0,z=0) {
    const obj = new T.Mesh(geometry, mat);
    obj.position.set(x,y,z); obj.castShadow = obj.receiveShadow = true; parent.add(obj); return obj;
  }
  function group(parent,x=0,y=0,z=0) {
    const g = new T.Group(); parent.add(g); g.position.set(x,y,z); return g;
  }
  function box(parent,mat,x,y,z,w,h,d) {
    const obj = mesh(parent,shape('cube',()=>new T.BoxGeometry()),mat,x,y,z);
    obj.scale.set(w,h,d); return obj;
  }
  function cyl(parent,mat,x,y,z,top,bottom,height,sides=16) {
    const key = ['c',top,bottom,height,sides].join(':');
    return mesh(parent,shape(key,()=>new T.CylinderGeometry(top,bottom,height,sides)),mat,x,y,z);
  }
  function blob(parent,mat,x,y,z,w,h,d,detail=0) {
    const obj=mesh(parent,shape('stone'+detail,()=>new T.IcosahedronGeometry(1,detail)),mat,x,y,z);
    obj.scale.set(w,h,d);return obj;
  }
  function extrude(outline,depth,bevel=0.04) {
    return new T.ExtrudeGeometry(outline,{depth,bevelEnabled:bevel>0,bevelSegments:2,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:20});
  }
  function roundedOutline(w,d,r) {
    const s=new T.Shape(), a=w/2,b=d/2;
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
    s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    return s;
  }
  function plank(parent,mat,x,y,z,w,h,d,r=0.12) {
    const key=['plank',w,h,d,r].join(':');
    const geometry=shape(key,()=>extrude(roundedOutline(w,d,r),h,Math.min(0.035,h/4)).rotateX(-Math.PI/2));
    return mesh(parent,geometry,mat,x,y,z);
  }
  // Batch rigid parts by material once. Moving pieces keep their own transforms
  // and the shadow pass uses exactly the same geometry as the colour pass.
  function batch(root) {
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert(), buckets=new Map(), originals=[];
    root.traverse(obj=>{
      if(!obj.isMesh) return;
      const g=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld));
      const key=obj.material.uuid;
      if(!buckets.has(key)) buckets.set(key,{mat:obj.material,p:[],n:[],uv:[]});
      const b=buckets.get(key);
      for(const [field,attr] of [['p','position'],['n','normal'],['uv','uv']]) {
        const values=g.getAttribute(attr).array;
        for(let i=0;i<values.length;i++) b[field].push(values[i]);
      }
      g.dispose(); originals.push(obj);
    });
    originals.forEach(obj=>obj.removeFromParent());
    buckets.forEach(b=>{
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      mesh(root,g,b.mat);
    });
  }
  return {material,group,box,cyl,blob,mesh,plank,roundedOutline,extrude,batch,random};
}

function makeRollingStock(K,scene) {
  const {material:m,group,box,cyl,blob,plank,batch}=K;
  const red=m('#b94831',true), vermilion=m('#dc633f',true), gold=m('#edb65d',true), oak=m('#b9804b',true);
  const charcoal=m('#344445',true), dark=m('#594439',true), teal=m('#39766b',true), cream=m('#f4d99e',true);
  const loco=group(scene), wagon=group(scene);
  // The y origin of each vehicle sits at the axle height.
  plank(loco,red,0,0.08,0,2.30,0.20,0.95);
  const boiler=cyl(loco,vermilion,0.33,0.65,0,0.42,0.42,1.33,32);
  boiler.rotation.z=-Math.PI/2;
  for(const x of [-0.12,0.62,0.99]) cyl(loco,x===0.99?charcoal:gold,x,0.65,0,0.437,0.437,0.082,32).rotation.z=-Math.PI/2;
  cyl(loco,gold,0.12,1.09,0,0.19,0.20,0.32,20);
  blob(loco,gold,0.12,1.25,0,0.19,0.10,0.19,1);
  cyl(loco,charcoal,0.69,1.28,0,0.19,0.13,0.52,20);
  cyl(loco,charcoal,0.69,1.56,0,0.24,0.24,0.105,24);
  cyl(loco,dark,0.69,1.62,0,0.135,0.135,0.01,20);
  box(loco,red,-0.70,0.48,0,0.79,0.48,0.94);
  for(const x of [-1.02,-0.39]) for(const z of [-0.39,0.39]) box(loco,vermilion,x,1.02,z,0.106,0.98,0.105);
  box(loco,cream,-0.72,0.73,0.462,0.63,0.08,0.055);
  plank(loco,teal,-0.70,1.50,0,1.12,0.16,1.18,0.18);
  plank(loco,gold,-0.69,1.45,0,1.03,0.055,1.10);
  box(loco,dark,1.14,0.04,0,0.15,0.15,1.08);
  cyl(loco,gold,1.07,0.71,0,0.23,0.23,0.11,24).rotation.z=-Math.PI/2;
  cyl(loco,cream,1.14,0.71,0,0.145,0.145,0.03,24).rotation.z=-Math.PI/2;
  plank(wagon,teal,0,0.08,0,1.53,0.16,0.96);
  for(const z of [-0.46,0.46]) {
    box(wagon,teal,0,0.36,z,1.46,0.30,0.09);
    box(wagon,gold,0,0.53,z,1.55,0.08,0.11);
  }
  for(const x of [-0.7,0.70]) box(wagon,teal,x,0.32,0,0.10,0.27,0.9);
  box(wagon,dark,0.97,0.03,0,0.53,0.10,0.14);
  batch(loco);batch(wagon);
  function axle() {
    const ax=group(scene);
    const shaft=cyl(ax,dark,0,0,0,0.082,0.082,0.98,12);shaft.rotation.x=Math.PI/2;
    for(const sign of [-1,1]) {
      const wheel=cyl(ax,dark,0,0,sign*0.45,0.285,0.285,0.15,24);wheel.rotation.x=Math.PI/2;
      cyl(ax,oak,0,0,sign*0.533,0.24,0.24,0.046,24).rotation.x=Math.PI/2;
      cyl(ax,gold,0,0,sign*0.56,0.086,0.086,0.038,16).rotation.x=Math.PI/2;
      box(ax,cream,0.115,0,sign*0.558,0.14,0.045,0.025);
    }
    batch(ax);return ax;
  }
  return [{body:loco,half:0.72,offset:0,axles:[axle(),axle()]},{body:wagon,half:0.49,offset:-2.20,axles:[axle(),axle()]}];
}

function makeFox(K,parent,withBag=true) {
  const {group,material:m,blob,cyl,batch}=K;
  const fox=group(parent), orange=m('#cb652f',true), ginger=m('#e6813d',true), ivory=m('#ffdfac',true), black=m('#3d342d');
  blob(fox,orange,0,0.43,0,0.31,0.46,0.31,1);
  blob(fox,ivory,0.13,0.52,0.11,0.22,0.32,0.20,1);
  for(const z of [-0.15,0.15]) blob(fox,black,0.16,0.12,z,0.15,0.12,0.10,1);
  const head=group(fox,0.02,0.93,0), ears=[];
  blob(head,ginger,0,0,0,0.36,0.32,0.34,1);
  for(const z of [-0.21,0.21]) {
    const ear=cyl(head,orange,-0.09,0.30,z,0.012,0.18,0.40,3);
    ears.push(ear);ear.rotation.x=z<0?-0.18:0.18;
    blob(head,black,0.22,0.045,z,0.048,0.055,0.043,1);
  }
  blob(head,ivory,0.25,-0.10,0,0.23,0.14,0.19,1);
  blob(head,black,0.43,-0.07,0,0.082,0.071,0.078,1);
  const tail=group(fox,-0.29,0.28,-0.07);tail.rotation.z=0.98;
  blob(tail,orange,0,0.25,0,0.22,0.45,0.24,1);
  blob(tail,ivory,0,0.62,0,0.14,0.22,0.16,1);
  const bag=group(fox,-0.24,0.53,0);
  K.plank(bag,m('#24685e',true),0,-0.17,0,0.22,0.32,0.56,0.09);
  K.plank(bag,m('#53947b',true),0,0.08,0,0.25,0.08,0.57,0.1);
  blob(bag,m('#ffbf46'),0,0.04,0.31,0.048,0.05,0.04,1);
  const paw=group(fox,0.12,0.53,0.235);
  blob(paw,orange,0.14,0,0,0.21,0.095,0.1,1);
  blob(paw,black,0.31,0,0,0.092,0.09,0.087,1);
  const otherPaw=paw.clone();
  otherPaw.position.z=-0.235;
  fox.add(otherPaw);
  batch(tail);batch(bag);
  bag.visible=withBag;
  fox.pose=({look=0,bow=0,tilt=0,droop=0,wag=0,reach=-1.2,hug=0,tailTurn=0}={})=>{
    head.rotation.set(tilt,look,bow);
    for(const ear of ears) {
      ear.rotation.z=droop;
      ear.position.y=0.30-0.13*droop;
      ear.position.x=-0.09-0.10*droop;
    }
    tail.rotation.x=wag;
    tail.rotation.y=tailTurn;
    tail.rotation.z=0.98+0.45*droop;
    paw.rotation.z=reach;
    paw.rotation.y=hug*1.06;
    otherPaw.visible=hug>0;
    otherPaw.rotation.set(0,-hug*1.06,reach-0.34);
  };
  fox.head=head;
  fox.paw=paw;
  fox.pose();
  return fox;
}

function makeMessenger(K,root,cream,gold,ink){
  const {group,blob,cyl}=K;
  const bird=group(root);
  blob(bird,cream,0,0.32,0,0.36,0.28,0.26,2);
  blob(bird,cream,-0.23,0.58,0,0.271,0.268,0.249,2);
  blob(bird,cream,0.35,0.37,0,0.28,0.085,0.17,1).rotation.z=0.32;
  cyl(bird,gold,-0.5,0.56,0,0.012,0.1,0.24,10).rotation.z=QUARTER;
  const wings=[];
  for(const side of [-1,1]){
    blob(bird,ink,-0.31,0.637,side*0.221,0.045,0.053,0.043,1);
    blob(bird,gold,-0.05,0.065,side*0.089,0.103,0.071,0.054,1);
    const w=group(bird,0.03,0.41,side*0.14);
    for(let i=0;i<3;i++)blob(w,cream,-0.13+i*0.13,0,side*(0.22+i*0.034),0.119,0.06,0.32,1);
    wings.push(w);
  }
  return {bird,wings};
}

function makeRedScarf(K,root,red,cream){
  const {group,box,cyl}=K;
  const scarf=group(root);
  cyl(scarf,red,0,0,0,0.331,0.351,0.135,18);
  const fringes=group(scarf,0.316,0,0);
  for(const sign of [-1,1]){
    const end=group(fringes,0,0,sign*0.069);
    const length=sign<0?0.41:0.32;
    end.rotation.x=-sign*0.11;
    box(end,red,0,-length/2,0,0.095,length,0.135);
    box(end,cream,0,-length+0.07,0,0.099,0.042,0.138);
  }
  return {scarf,fringes};
}

function makeLantern(K,root,gold,iron){
  const {group,cyl,box,batch}=K;
  const lamp=group(root);
  const glow=new THREE.MeshStandardMaterial({color:0xffd260,emissive:0xffb02c,emissiveIntensity:1.2});
  cyl(lamp,glow,0,0.31,0,0.176,0.196,0.383,10);
  cyl(lamp,iron,0,0.078,0,0.25,0.249,0.106,12);
  cyl(lamp,gold,0,0.52,0,0.13,0.262,0.127,12);
  cyl(lamp,iron,0,0.604,0,0.072,0.11,0.083,12);
  for(const s of [-1,1])box(lamp,iron,s*0.18,0.31,0,0.034,0.39,0.046);
  K.mesh(lamp,new THREE.TorusGeometry(0.136,0.029,6,16),iron,0,0.735,0);
  batch(lamp);
  lamp.scale.setScalar(0.86);
  return lamp;
}
