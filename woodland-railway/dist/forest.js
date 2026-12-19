'use strict';

const FOREST = { start: -1.45, z: 1.35, radius: 1.5, straight: 1.9, gauge: TRACK.gauge };
const QUARTER = Math.PI / 2;

// The train comes out of the near tunnel heading up-screen, then bends right.
// Sample the same reversed arc for the planks, locomotive and individual axles.
function forestApproach(K,root) {
  const {group,material:m,mesh,extrude,plank,blob}=K;
  const run=2.58, radius=1.78;
  const bend={start:0, z:0, radius, gauge:TRACK.gauge};
  const corner=group(root,FOREST.start-run,0,FOREST.z);
  corner.rotation.y=Math.PI;
  const length=QUARTER*radius+7.52-FOREST.z-radius;
  makeTrackBuilder(K,bend).segment(corner,-run,length);

  const cx=corner.position.x-radius, front=7.31, rear=6.15, spring=1.13, bore=1.27;
  const hill=new THREE.Shape();
  hill.moveTo(-3.7,0);
  for (const [x,y] of [[-3.3,1.57],[-2.51,2.39],[-1.37,2.86],[-0.58,3.04],[0.82,2.89],[1.57,2.25],[2.25,1.12],[2.4,0]]) hill.lineTo(x,y);
  hill.lineTo(bore,0);
  hill.lineTo(bore,spring);
  hill.absarc(0,spring,bore,0,Math.PI,false);
  hill.lineTo(-bore,0);
  hill.closePath();
  mesh(root,extrude(hill,front-rear,0.055),m('#718659'),cx,0,rear);
  const stones=['#bda788','#d5bd98','#c9b295','#e1c9a1'].map(c=>m(c,true));
  for(const side of [-1,1])for(let i=0;i<3;i++)
    plank(root,stones[(i+side+1)%4],cx+side*1.46,i*spring/3+0.02,front+0.065,0.42,spring/3-0.04,0.31,0.055);
  for(let i=0;i<11;i++){
    const a=i*Math.PI/11+0.014, b=(i+1)*Math.PI/11-0.014;
    const face=new THREE.Shape();
    face.absarc(0,0,i===5?1.81:1.69,a,b,false);
    face.absarc(0,0,bore,b,a,true);
    face.closePath();
    mesh(root,extrude(face,0.30,0.018),stones[i%4],cx,spring,front-0.075);
  }
  for(const [x,y,z,s] of [[-1.73,2.65,6.8,0.65],[-0.91,2.95,6.9,0.5],[1.87,0.44,6.27,0.52],[-2.78,0.45,5.85,0.66]])
    blob(root,m('#8da16b'),cx+x,y,z,s,s*0.63,s*0.85,0);

  return {
    from: -run-length-1.1,
    sample(distance) {
      const p=trackPoint(-distance-run,0,bend);
      return {x:corner.position.x-p.x, z:corner.position.z-p.z, angle:p.angle};
    }
  };
}

function makeForest(K, scene) {
  const {group, material:m, box, blob, plank, cyl, mesh, extrude, batch, random} = K;
  const {segment} = makeTrackBuilder(K, FOREST);
  const fixed = group(scene);
  const birch=m('#dfad72',true), edge=m('#a76d48',true), grass=m('#a7bc77'), moss=m('#779454');
  const {start, z, radius:r, straight:length} = FOREST;
  const cx = start + 3*r, bridgeZ = z - 3*r - length;
  const arcLength = QUARTER*r;
  const boardZ=-6.50;
  plank(fixed,birch,0,-0.78,boardZ,20,0.61,28,0.8);
  plank(fixed,edge,0,-0.38,boardZ,20.03,0.10,28.03,0.8);
  plank(fixed,grass,0,-0.22,boardZ,19.96,0.19,27.96,0.78);
  // A rounded toy table sits above the continuous studio floor.
  const floor=box(fixed,m('#b4c8ab'),0,-1.07,0,180,0.30,180);
  floor.castShadow=false;


  const gold=m('#ffc33c'), pin=m('#fff4c8'), amber=m('#ec9331',true);
  const approach=forestApproach(K,fixed);
  const far=group(fixed,2*r,0,-2*r-length);
  segment(far,arcLength,arcLength+15.5);
  const trayX=1.52,trayZ=5.08;
  plank(fixed,birch,trayX,0.035,trayZ,9.96,0.15,3.22,0.42);
  const rim=K.roundedOutline(9.96,3.22,0.42);
  rim.holes.push(K.roundedOutline(9.57,2.85,0.24));
  mesh(fixed,extrude(rim,0.32,0.042).rotateX(-Math.PI/2),edge,trayX,0.05,trayZ);
  for(let i=1;i<4;i++)plank(fixed,edge,trayX+(i-2)*2.36,0.2,trayZ,0.066,0.067,2.44,0.03);

  const pieces = [1, 2, 1, 0].map((turn, i) => {
    const bend = i !== 2;
    const home = new THREE.Vector3(trayX + (i-1.5)*2.36, 0.22, trayZ);
    const body = group(scene);
    const half = (r+0.67)/2;
    const rail = group(body, bend ? -start-half : -start+length/2, 0, bend ? -z+r-half : -z);
    if (bend) segment(rail,0,arcLength);
    else segment(rail,-length,0);
    batch(body);
    return { body, home, bend, initialTurn: turn, length: bend ? arcLength : length };
  });

  const markers = Array.from({length: 12}, () => {
    const marker = group(scene);
    cyl(marker,gold,0,0.16,0,0.185,0.185,0.10,24);
    cyl(marker,pin,0,0.22,0,0.086,0.086,0.024,24);
    return marker;
  });
  const grid = group(scene);
  for (let x=start; x<=4.75; x+=r/2) {
    for (let row=0; row<=9; row++) {
      cyl(grid,pin,x,0.025,z-row*r/2,0.038,0.038,0.012,8);
    }
  }
  batch(grid);
  grid.visible = false;
  const granite=m('#838783'),slate=m('#626d6c'),lightRock=m('#a5a797');
  const boulder=group(fixed,2.16,0,1.48);
  blob(boulder,granite,0,0.55,0,1.33,1.12,1.06,0).rotation.y=0.42;
  blob(boulder,slate,-0.73,0.26,0.38,0.65,0.56,0.65,0);
  blob(boulder,lightRock,0.8,0.39,0.28,0.63,0.65,0.60,0);
  blob(boulder,moss,-0.22,1.48,-0.10,0.53,0.14,0.36,0);
  for(let j=0;j<5;j++)blob(boulder,j%2?moss:slate,-1.23+j*0.57,0.115,0.92+0.17*Math.cos(j*3),0.21,0.18,0.22,0);
  const acorn=group(scene,start+2*r,0.36,z-2*r-length);
  acorn.rotation.z=-0.28;
  const shell=m('#ffb521');shell.emissive.set('#af4905');shell.emissiveIntensity=0.33;
  blob(acorn,shell,0,0.40,0,0.35,0.46,0.35,2);
  cyl(acorn,amber,0,0.70,0,0.29,0.40,0.20,20);
  blob(acorn,amber,0,0.78,0,0.31,0.125,0.31,1);
  cyl(acorn,edge,0,0.93,0,0.048,0.065,0.26,9);
  blob(acorn,m('#67a141'),0.18,1.02,0,0.23,0.085,0.11,1).rotation.z=0.35;
  blob(acorn,pin,-0.16,0.43,0.295,0.047,0.101,0.035,1);
  const spark=new THREE.MeshBasicMaterial({color:0xffef99});
  for(const [sx,sy,sz,s] of [[-0.62,0.71,0,0.15],[0.62,0.37,0,0.12],[-0.45,1.21,0,0.08],[0.48,1.0,0,0.075]]){
    for(const a of [0,Math.PI/2])blob(acorn,spark,sx,sy,sz,s*0.23,s,0.044,0).rotation.z=a;
  }
  batch(acorn);
  const creek=group(fixed,0,0,-2.85);
  function river(mat,width,lift) {
    const s=new THREE.Shape();
    const mid=x=>-5.45+0.65*Math.sin(x*0.8-0.75);
    for(let i=0;i<=100;i++){
      const x=-9.9+i*0.198, y=-mid(x)+width+0.24*Math.cos(x*1.3);
      if(i)s.lineTo(x,y);else s.moveTo(x,y);
    }
    for(let i=100;i>=0;i--){const x=-9.9+i*0.198;s.lineTo(x,-mid(x)-width+0.15*Math.sin(2*x))}
    s.closePath();
    mesh(creek,extrude(s,0.01,0.005).rotateX(-Math.PI/2),mat,0,lift,0);
  }
  river(m('#e8d49f'),1.62,0.012);river(m('#479f9b'),1.48,0.027);river(m('#6fc8c7'),1.18,0.042);
  for(const [x,z,w] of [[-5.25,-5.88,0.86],[-5.48,-5.55,0.37],[-1.9,-6.23,0.70],[1.8,-4.82,0.46],[1.37,-5.2,0.62],[6.1,-6.25,0.86],[6.43,-6.5,0.46],[-0.42,-5.8,0.52]])plank(creek,m('#d2f2d9'),x,0.06,z,w,0.009,0.052,0.023);
  const crimson=m('#c64c33',true),umber=m('#86432b',true),bright=m('#ef7047',true);
  for(let j=0;j<16;j++)plank(fixed,edge,cx,0.044,-5.34-j*0.36,2.65,0.074,0.333,0.04);
  for(const side of [-1,1]){
    const x=cx+1.18*side;
    for(let j=0;j<6;j++){
      const z=-5.43-j*1.06;
      cyl(fixed,crimson,x,0.6,z,0.106,0.139,1.20,10);
      cyl(fixed,bright,x,1.21,z,0.149,0.15,0.09,10);
      if(j===0||j===5)blob(fixed,gold,x,1.36,z,0.15,0.15,0.15,1);
      if(j<5){
        box(fixed,crimson,x,1.02,z-0.53,0.125,0.135,1.05);
        for(const sign of [-1,1])box(fixed,umber,x,0.55,z-0.53,0.08,0.088,1.24).rotation.x=sign*0.56;
      }
    }
  }

  function mushroom(x,z,s) {
    const g=group(fixed,x,0,z); g.scale.setScalar(s);
    cyl(g,pin,0,0.25,0,0.13,0.18,0.5,12);
    blob(g,crimson,0,0.52,0,0.45,0.255,0.45,1);
    for(let i=0;i<6;i++){const a=i*Math.PI/3;blob(g,pin,0.285*Math.cos(a),0.69,0.285*Math.sin(a),0.055,0.04,0.055,1);}
    blob(g,pin,0,0.77,0,0.08,0.04,0.08,1);
  }
  mushroom(5.43,1.02,1.06);mushroom(6.10,1.18,0.75);mushroom(4.97,1.53,0.57);
  mushroom(-3.51,-2.95,0.74);mushroom(-3.01,-2.55,0.52);

  const tree = makeTreeBuilder(K, fixed, ['#327260','#98aa47','#da912b','#c65a2a']);
  [[-8,-3.5,1.12,1],[-6.65,-4.6,1.45,1],[-5.35,-5.4,0.75,1],[-4.32,-5.77,1.18,0],[-3.1,-5.79,0.88,1],[-1.3,-6.0,0.93,1],[0.6,-6.29,0.53,1],[6.7,-5.93,1.32,1],[7.6,-3.6,1.20,0],[5.73,-3.77,0.91,1],[-8.21,4.11,1.05,1],[8.6,4.5,0.82,1],[-7.9,-1.5,0.7,0],[7.7,-0.8,0.74,1]].forEach(([x,z,s,p],i)=>tree(x,z,s,p,i));
  for(let j=0;j<15;j++){
    const x=-10+1.4*j;
    if(Math.abs(x-cx)>1.63)tree(x,-11.2-random()*1.35,0.7+random()*0.58,j%3!==0,j);
  }
    for(let j=0;j<12;j++){
    const x=-10.5+1.9*j;
    if(Math.abs(x-cx)>1.32)tree(x,-14.6,0.86+0.12*(j%3),true,j);
  }
  addGroundCover(K, fixed, [[-6,-3.8],[-3.5,-4.4],[-2.14,-5.5],[0.17,-6.2],[5.7,-3.3],[6.5,-4.36],[-7.4,4.9],[6.8,5.1]],
    [[-6.98,2.12],[5.68,2.5],[-2.81,-4.53],[-3.5,-1.24],[-8.65,-0.62],[0.36,-5.72],[5.64,-2.7],[6.17,3.83]]);

  batch(fixed);
  return {
    pieces, markers, grid, acorn, approach, boulder: boulder.position,
    entrance: {x:start, z, angle:0},
    exit: {x:cx, z:bridgeZ, angle:-QUARTER}
  };
}
