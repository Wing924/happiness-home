'use strict';

const TRACK = { start: 0.4, z: 1.05, radius: 3.25, railY: 0.255, gauge: 0.90 };
const ARC_LENGTH = Math.PI * TRACK.radius / 2;
function trackPoint(distance, offset=0, track=TRACK) {
  const {start,z,radius}=track;
  const arcLength = Math.PI * radius / 2;
  if(distance<0) return {x:start+distance, z:z+offset, angle:0};
  if(distance>arcLength) return {x:start+radius+offset,z:z-radius-(distance-arcLength),angle:Math.PI/2};
  const angle=distance/radius;
  return {x:start+(radius+offset)*Math.sin(angle), z:z-radius+(radius+offset)*Math.cos(angle),angle};
}

const route = (distance, offset) => trackPoint(distance, offset, TRACK);

function makeTrackBuilder(K, track, route = (distance, offset) => trackPoint(distance, offset, track)) {
  const { material: m, mesh, plank, extrude } = K;
  const trackWood=m('#edc68a',true), sleeper=m('#c19461',true), rail=m('#ffe1a4',true);
  function ribbon(parent,mat,from,to,left,right,y,height) {
    const s=new THREE.Shape(), count=Math.max(1,Math.ceil((to-from)/0.17));
    for(let i=0;i<=count;i++){
      const p=route(from+(to-from)*i/count,left);
      if(i===0)s.moveTo(p.x,-p.z);else s.lineTo(p.x,-p.z);
    }
    for(let i=count;i>=0;i--){
      const p=route(from+(to-from)*i/count,right);s.lineTo(p.x,-p.z);
    }
    s.closePath();
    return mesh(parent,extrude(s,height,Math.min(0.016,height/4)).rotateX(-Math.PI/2),mat,0,y,0);
  }
  function segment(parent,from,to,bed=trackWood,tie=sleeper) {
    ribbon(parent,bed,from,to,-0.67,0.67,0.018,0.105);
    const count=Math.max(1,Math.round((to-from)/0.58));
    for(let i=0;i<count;i++){
      const p=route(from+(i+0.5)*(to-from)/count);
      plank(parent,tie,p.x,0.125,p.z,0.16,0.057,1.28,0.05).rotation.y=p.angle;
    }
    for(const center of [-track.gauge/2,track.gauge/2])
      ribbon(parent,rail,from,to,center-0.078,center+0.078,0.177,0.078);
  }
  return { ribbon, segment };
}

function makeTreeBuilder(K, fixed, colors) {
  const { material: m, group, cyl, blob } = K;
  const bark=m('#926c48',true);
  const leaves = colors.map(color => m(color, true));
  function tree(x,z,size,pine,index) {
    const g=group(fixed,x,0,z);g.scale.setScalar(size);g.rotation.y=index*0.58;
    cyl(g,bark,0,0.66,0,0.15,0.24,1.35,9);
    if(pine) {
      for(let j=0;j<3;j++)cyl(g,leaves[(index+j)%3],0,1.10+j*0.48,0,0.035,1.02-j*0.23,1.32-j*0.13,9);
    } else {
      const limb=cyl(g,bark,0.29,1.18,0,0.084,0.13,0.79,8);limb.rotation.z=-0.7;
      blob(g,leaves[index%4],0.22,1.95,0,0.94,1.08,0.89,1);
      blob(g,leaves[(index+1)%4],-0.47,1.52,0.12,0.66,0.76,0.65,1);
    }
  }
  return tree;
}

function addGroundCover(K, fixed, rocks, flowers) {
  const { material: m, random, blob, cyl } = K;
  const moss = m('#779454');
  const rock=m('#959e87'), daisy=m('#fff0ce'), yellow=m('#e7ad51');
  for(const [x,z] of rocks) {
    for(let i=0;i<3;i++){
      const r=0.14+random()*0.20;
      blob(fixed,i===0?rock:moss,x+random()*0.55,r*0.36,z+random()*0.50,r*1.24,r*0.86,r,0);
    }
  }
  for(const [x,z] of flowers) {
    for(let i=0;i<3;i++){
      const xx=x+random()*0.66, zz=z+random()*0.68;
      cyl(fixed,moss,xx,0.13,zz,0.025,0.032,0.26,6);
      for(let k=0;k<5;k++) {
        const a=k*2*Math.PI/5;blob(fixed,daisy,xx+0.082*Math.cos(a),0.26,zz+0.082*Math.sin(a),0.078,0.043,0.078);
      }
      cyl(fixed,yellow,xx,0.28,zz,0.057,0.057,0.055,9);
    }
  }
}

function makeTable(K, scene) {
  const {group,material:m,box,blob,plank,cyl,mesh,extrude,batch}=K;
  const fixed=group(scene);
  const birch=m('#dfad72',true), edge=m('#a76d48',true), grass=m('#a7bc77'), moss=m('#779454');
  const { ribbon, segment } = makeTrackBuilder(K, TRACK);
  const boardZ=-3.50;
  plank(fixed,birch,0,-0.78,boardZ,20,0.61,22,0.8);
  plank(fixed,edge,0,-0.38,boardZ,20.03,0.10,22.03,0.8);
  plank(fixed,grass,0,-0.22,boardZ,19.96,0.19,21.96,0.78);
  // A rounded toy table sits above the continuous studio floor.
  const floor=box(fixed,m('#b4c8ab'),0,-1.07,0,180,0.30,180);
  floor.castShadow=false;

  const tunnelDepth = 12;
  segment(fixed,-10.25,0);segment(fixed,ARC_LENGTH,ARC_LENGTH+tunnelDepth);
  const socket=m('#d5ba78',true);
  ribbon(fixed,socket,0,ARC_LENGTH,-0.68,0.68,0.00,0.012);
  const dots=group(scene), marker=m('#fff0b1');
  for(let i=0;i<12;i++){
    const p=route((i+0.5)*ARC_LENGTH/12);
    cyl(dots,marker,p.x,0.023,p.z,0.066,0.066,0.014,12);
  }
  batch(dots);
  const curve=group(scene);
  segment(curve,0,ARC_LENGTH);batch(curve);
  const trayOffset = new THREE.Vector3(-2.85, 0.22, 5.23);
  const outerRadius = TRACK.radius + 0.67;
  const trayX = TRACK.start + outerRadius / 2 + trayOffset.x;
  const trayZ = TRACK.z - TRACK.radius + outerRadius / 2 + trayOffset.z;
  // A continuous hollow lip casts a shadow on the recessed wooden floor.
  plank(fixed,birch,trayX,0.035,trayZ,5.86,0.15,4.52,0.48);
  const rim = K.roundedOutline(5.86,4.52,0.48);
  rim.holes.push(K.roundedOutline(5.52,4.18,0.31));
  const wall = extrude(rim,0.33,0.045).rotateX(-Math.PI/2);
  mesh(fixed,wall,edge,trayX,0.05,trayZ);
  // Hand-cut pond, a wooden shoreline and inset water share one outline.
  function pondLayer(mat,scale,y,thickness) {
    const s=new THREE.Shape(), points=[];
    for(let i=0;i<22;i++){
      const a=i/22*Math.PI*2, r=1+0.09*Math.sin(3*a+0.4)+0.06*Math.cos(4*a);
      points.push(new THREE.Vector2(Math.cos(a)*3.17*r*scale,Math.sin(a)*1.75*r*scale));
    }
    const path=new THREE.SplineCurve([...points,points[0]]);
    const verts=path.getPoints(70);s.setFromPoints(verts);
    mesh(fixed,extrude(s,thickness,0.022).rotateX(-Math.PI/2),mat,-2.72,y,-2.55);
  }
  pondLayer(m('#d6ca8c'),1.065,0.005,0.028);
  pondLayer(m('#529a97'),1,0.039,0.025);
  pondLayer(m('#6fbdba'),0.91,0.068,0.009);
  const lily=m('#7eaa65'), pale=m('#efdfad');
  for(const [x,z,r] of [[-4.85,-2.1,0.28],[-4.40,-1.9,0.19],[-1.0,-3.0,0.24],[-0.62,-3.2,0.17]]){
    cyl(fixed,lily,x,0.102,z,r,r,0.05,12);
    if(r>0.25) blob(fixed,pale,x,0.18,z,0.1,0.10,0.1,0);
  }
  const waterGlint=m('#b4ded0');
  for(const [x,z,l] of [[-2.6,-2.8,0.92],[-2.0,-2.62,0.40],[-3.5,-1.75,0.52],[-4,-3.35,0.52]])
    plank(fixed,waterGlint,x,0.095,z,l,0.012,0.037,0.016);
  function duck(x,z,size) {
    const toy=group(fixed,x,0.10,z);toy.scale.setScalar(size);toy.rotation.y=-0.34;
    blob(toy,pale,0,0.17,0,0.34,0.19,0.19,1);
    blob(toy,m('#538a75'),0.22,0.39,0,0.17,0.17,0.16,1);
    blob(toy,m('#e4aa56'),0.39,0.36,0,0.12,0.045,0.078,1);
    blob(toy,m('#393a35'),0.27,0.42,0.13,0.023,0.023,0.023,1);
  }
  duck(-3.34,-2.95,1);duck(-4.17,-3.14,0.64);
  for(const [x,z] of [[-5.3,-2.65],[-5.45,-2.47],[-5.53,-2.74],[-0.58,-3.42]]){
    cyl(fixed,moss,x,0.32,z,0.022,0.033,0.62,6);
    cyl(fixed,edge,x,0.62,z,0.048,0.055,0.22,8);
  }

  // The arch and hill are hollow extrusions. The camera sees the engine through
  // the portal until the lintel and tunnel roof physically occlude it.
  const cx=TRACK.start+TRACK.radius;
  makeTunnel(K,fixed,cx,-3.78,TRACK.z-TRACK.radius-tunnelDepth);
  const platformX=cx+1.65,platformZ=-1.35;
  plank(fixed,edge,platformX,0.02,platformZ,1.14,0.26,2.75,0.18);
  for(let j=0;j<7;j++) plank(fixed,birch,platformX,0.29,platformZ-1.15+j*0.38,1.20,0.075,0.35,0.045);
  const post=group(fixed,platformX+0.40,0.36,platformZ-1.0);
  cyl(post,edge,0,0.68,0,0.07,0.08,1.36,10);
  box(post,m('#b95135',true),0.21,1.14,0,0.43,0.29,0.065);

  const tree = makeTreeBuilder(K, fixed, ['#547c5e','#6a955e','#8eae61','#aec274']);
  [[-8.2,-5.5,1.24,1],[-6.9,-5.9,0.86,1],[-8.7,-2.5,1.10,0],[-6.7,-3.55,0.76,0],[-4.2,-5.75,0.83,1],[-1.5,-5.75,0.95,0],[0.05,-6.25,0.8,1],[7.62,-4.96,1.06,1],[8.47,-3.6,0.78,0],[6.96,-1.98,0.86,0],[-8.3,4.8,0.9,0],[-6.9,5.36,0.62,1],[7.9,4.85,0.72,1]].forEach(([x,z,s,p],i)=>tree(x,z,s,p,i));
  [[-8.6,-8.9,1.03],[-7.1,-8.4,0.88],[-3.6,-8.7,1.05],[-2.4,-9.35,0.78],[7.9,-8.4,0.85]].forEach(([x,z,s],i)=>tree(x,z,s,true,i));
  addGroundCover(K, fixed, [[-6,-2.2],[-6.2,-3.1],[-0.2,-4.1],[6.75,-3.2],[7.65,1.6],[-5.5,4.1],[5.9,3.5],[0.1,-5.2]],
    [[-5.9,2.3],[6.65,2.55],[3.3,4.05],[-8.3,-0.75],[7.6,-2.45],[-4.7,-4.65]]);
  batch(fixed);
  return {curve,dots,trayOffset,tunnelDepth,platform:new THREE.Vector3(platformX,0.37,platformZ),center:route(ARC_LENGTH/2)};
}

function makeTunnel(K,fixed,cx,front,rear,winter=false){
  const {material:m,mesh,extrude,box,blob,plank}=K;
  const spring=winter?1.48:1.14,bore=1.31;
  const hillShape=new THREE.Shape();
  hillShape.moveTo(-3.55,0);hillShape.lineTo(-3.30,1.25);hillShape.lineTo(-2.37,2.68);
  hillShape.lineTo(-1.52,3.0);hillShape.lineTo(-0.5,3.65);hillShape.lineTo(0.52,3.54);
  hillShape.lineTo(1.6,3.14);hillShape.lineTo(2.71,2.38);hillShape.lineTo(3.43,0.95);hillShape.lineTo(3.61,0);
  hillShape.lineTo(bore,0);hillShape.lineTo(bore,spring);
  hillShape.absarc(0,spring,bore,0,Math.PI,false);hillShape.lineTo(-bore,0);hillShape.closePath();
  mesh(fixed,extrude(hillShape,front-rear,0.075),m(winter?'#758798':'#718659'),cx,0,rear);
  // Dark timber lining gives the bore visible depth between the portal stones.
  const lining=new THREE.Shape();
  lining.moveTo(-bore,0);lining.lineTo(-bore,spring);
  lining.absarc(0,spring,bore,Math.PI,0,true);lining.lineTo(bore,0);
  lining.lineTo(bore-0.08,0);lining.lineTo(bore-0.08,spring);
  lining.absarc(0,spring,bore-0.08,0,Math.PI,false);lining.lineTo(-bore+0.08,0);lining.closePath();
  mesh(fixed,extrude(lining,front-rear-0.08,0),m('#574b40',true),cx,0,rear);
  box(fixed,m('#423f35'),cx,1.29,rear+0.02,2.64,2.6,0.10);
  for(const [x,y,z,w,h,d] of [[-2.64,0.38,0,0.82,0.56,0.57],[-2.28,0.75,-0.20,0.72,0.70,0.45],[-1.90,0.44,0.04,0.55,0.55,0.52],[2.47,0.37,0.06,0.74,0.48,0.65],[2.85,0.33,0.23,0.49,0.38,0.42],[-0.32,3.45,-1.13,0.88,0.54,0.70],[0.47,3.32,-1.50,0.75,0.48,0.77]]) {
    blob(fixed,m(winter?'#e7f3ff':'#84956e'),cx+x,y,front+z,w,h,d,0);
  }
  const stones=['#bda788','#d5bd98','#c9b295','#e1c9a1'].map(c=>m(c,true));
  for(const sign of [-1,1])for(let j=0;j<3;j++)
    plank(fixed,stones[(j+(sign+1))%4],cx+sign*1.53,j*spring/3+0.025,front+0.08,0.48,spring/3-0.035,0.38,0.08);
  for(let i=0;i<11;i++) {
    const a=i*Math.PI/11+0.015,b=(i+1)*Math.PI/11-0.015,outer=i===5?1.88:1.78;
    const face=new THREE.Shape();
    face.absarc(0,0,outer,a,b,false);face.absarc(0,0,bore,b,a,true);face.closePath();
    mesh(fixed,extrude(face,0.33,0.023),stones[i%4],cx,spring,front-0.08);
  }
  if(winter){
    for(let i=0;i<7;i++)blob(fixed,m('#e7f3ff'),cx,3.52,front-i*1.23,1.76,0.52,1.17,1);
  }
}
