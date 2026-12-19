'use strict';

// Distances are measured from the first points, positive towards the workshops.
const VALLEY = {radius:1.45, straight:2.05, trayZ:6.73, spacing:2.31, entry:0.8, startZ:1.05};

function makeValleyTrack(K,root,fixed) {
  const {group,material:m,mesh,box,blob,cyl,plank,extrude,batch}=K;
  const {radius:r,straight:L,trayZ,spacing,entry:x,startZ:z}=VALLEY;
  const arc=r*QUARTER, half=(r+0.67)/2;
  const builder=makeTrackBuilder(K,{start:0,z:0,radius:r,gauge:TRACK.gauge});
  const timber=m('#dfa969',true), edge=m('#995532',true), cream=m('#ffe1a4',true);
  const gold=m('#ffc138'), red=m('#e53520',true);
  const slots=[], points=[];
  function straight(parent,x,z,angle,length) {
    const rail=group(parent,x+length*Math.cos(angle),0,z-length*Math.sin(angle));
    rail.rotation.y=angle;
    builder.segment(rail,-length,0);
  }
  function part(parent,type) {
    const body=group(parent);
    if(type==='curve') builder.segment(group(body,-half,0,r-half),0,arc);
    else {
      const length=type==='line'?L:1.2;
      straight(body,-length/2,0,0,length);
    }
    batch(body);
    return body;
  }
  function gap(x,z,dir,bend) {
    const slot={type:bend?'curve':'line',turn:bend && dir<0?3:0,
      x:x+dir*(bend?half:L/2),z:z-(bend?r-half:0),length:bend?arc:L,piece:null};
    slot.sample=d=>{
      const a=bend?d/r:0;
      return {x:x+dir*(bend?r*Math.sin(a):d),z:z-r*(1-Math.cos(a)),angle:dir>0?a:Math.PI-a};
    };
    slots.push(slot);
    return slot;
  }
  function north(x,z,length) {
    return {length,sample:d=>({x,z:z-d,angle:QUARTER})};
  }

  // A fixed Y-shaped bed with a pair of movable rails. Both vehicles follow
  // the same circular centreline as the ends of the moving rail sections.
  function turnout(x,z,side) {
    const block=group(fixed,x,0,z);
    const shape=new THREE.Shape();
    shape.moveTo(-0.67,0);
    shape.absarc(-r,0,r-0.67,0,QUARTER,false);
    shape.lineTo(-r,r+0.67);
    shape.lineTo(r,r+0.67);
    shape.lineTo(r,r-0.67);
    shape.absarc(r,0,r-0.67,QUARTER,Math.PI,false);
    shape.closePath();
    mesh(block,extrude(shape,0.115,0.018).rotateX(-QUARTER),timber);
    for(const dz of [0.18,0.48,0.78,1.10,1.42,1.74,2.01]){
      const w=dz<r-0.67?2*(r-Math.sqrt((r-0.67)**2-dz**2)):2*r;
      box(block,edge,0,0.15,-dz,w,0.05,0.12);
    }
    const lever=group(root,x+side*1.79,0,z+0.88);
    cyl(lever,edge,0,0.11,0,0.49,0.55,0.22,20);
    cyl(lever,gold,0,0.25,0,0.43,0.45,0.12,20);
    const pivot=group(lever,0,0.28,0);
    cyl(pivot,m('#434843'),0,0.47,0,0.088,0.13,0.94,14);
    const knob=blob(pivot,red,0,1.03,0,0.415,0.405,0.415,2);
    blob(pivot,m('#ffb372'),-0.13,1.29,0.26,0.084,0.065,0.074,1);
    const rails=group(root,x,0,z);
    const strips=[];
    for(const offset of [-0.45,0.45])for(let j=0;j<15;j++){
      strips.push({offset,j,bar:box(rails,cream,0,0.216,0,0.156,0.078,1)});
    }
    const junction={x,z,lever,knob,length:arc,dir:1,slide:1,
      sample(d) {
        const a=d/r;
        return {x:x+this.dir*r*(1-Math.cos(a)),z:z-r*Math.sin(a),angle:QUARTER-this.dir*a};
      },
      move(value) {
        this.slide=value;
        pivot.rotation.z=-0.52*value;
        const at=(i,offset)=>{
          const a=i*QUARTER/15;
          return [value*r*(1-Math.cos(a))+offset*Math.cos(a),-(r-offset*value)*Math.sin(a)];
        };
        for(const {offset,j,bar} of strips){
          const [a,b]=at(j,offset),[c,d]=at(j+1,offset);
          bar.position.set((a+c)/2,0.216,(b+d)/2);
          bar.rotation.y=Math.atan2(c-a,d-b);
          bar.scale.z=Math.hypot(c-a,d-b)+0.013;
        }
      }};
    junction.move(1);
    points.push(junction);
    return junction;
  }

  straight(fixed,x,5.24,QUARTER,5.24-z);
  const approach=group(root);
  straight(approach,x,8.65,QUARTER,8.65-5.24);
  batch(approach);
  const A=turnout(x,z,1);
  const branchZ=z-r, bx=x-2*r-L, bz=branchZ-r-0.60;
  const left=[gap(x-r,branchZ,-1,false),gap(x-r-L,branchZ,-1,true),north(bx,bz+0.6,0.6)];
  straight(fixed,bx,bz+0.6,QUARTER,0.6);
  const B=turnout(bx,bz,-1);
  const upper=bz-r, endZ=upper-r;
  const woodX=bx-2*r-L, gearX=bx+2*r, bridgeX=x+2*r+L;
  straight(fixed,bx-r,upper,Math.PI,L);
  const wood=[{length:L,sample:d=>({x:bx-r-d,z:upper,angle:Math.PI})},
    gap(bx-r-L,upper,-1,true),north(woodX,endZ,2.48)];
  const gear=[gap(bx+r,upper,1,true),north(gearX,endZ,2.48)];
  for(const xx of [woodX,gearX])straight(fixed,xx,endZ,QUARTER,2.48);
  const right=[gap(x+r,branchZ,1,false),gap(x+r+L,branchZ,1,true),
    north(bridgeX,branchZ-r,2.85)];
  const bank=branchZ-r-2.85;
  straight(fixed,bridgeX,branchZ-r,QUARTER,2.85);
  straight(fixed,bridgeX,bank-3.5,QUARTER,9);
  const deck=group(root,bridgeX,0,bank);
  straight(deck,0,0,QUARTER,3.5);
  for(let j=0;j<10;j++)plank(deck,timber,0,-0.108,-0.175-j*0.35,2.28,0.17,0.31,0.055);
  for(const s of [-1,1]){
    box(deck,edge,s*1.02,0.105,-1.75,0.13,0.19,3.49);
    for(const zz of [bank,bank-3.5]){
      cyl(fixed,edge,bridgeX+1.16*s,0.41,zz,0.16,0.19,0.92,12);
      cyl(fixed,gold,bridgeX+1.16*s,0.91,zz,0.2,0.19,0.12,12);
    }
  }
  batch(deck);
  function route(){
    const dest=A.dir>0?'bridge':B.dir>0?'gear':'wood';
    const planned=dest==='bridge'?[A,...right]:[A,...left,B,...(dest==='gear'?gear:wood)];
    let length=0;
    const path=[];
    for(const segment of planned){
      if(segment.type && !segment.piece)break;
      path.push(segment);
      length+=segment.length;
    }
    const complete=path.length===planned.length;
    function sample(d){
      if(d<=0)return {x,z:z-d,angle:QUARTER};
      for(const segment of path){
        if(d<=segment.length)return segment.sample(d);
        d-=segment.length;
      }
      const tail=path[path.length-1], p=tail.sample(tail.length);
      return {x:p.x+d*Math.cos(p.angle),z:p.z-d*Math.sin(p.angle),angle:p.angle};
    }
    return {dest,complete,length,sample};
  }

  const tray=group(root);
  const width=7*spacing+0.47;
  plank(tray,timber,0,0.03,trayZ,width,0.16,2.93,0.42);
  const rim=K.roundedOutline(width,2.93,0.42);
  rim.holes.push(K.roundedOutline(width-0.39,2.56,0.24));
  mesh(tray,extrude(rim,0.31,0.04).rotateX(-QUARTER),edge,0,0.045,trayZ);
  for(let i=1;i<7;i++)plank(tray,edge,(i-3.5)*spacing,0.2,trayZ,0.064,0.067,2.22,0.03);
  batch(tray);
  const pieces=['curve','line','curve','short','curve','line','curve'].map((type,i)=>{
    const body=part(root,type), ghost=body.clone();
    const mat=new THREE.MeshBasicMaterial({color:0xffed86,transparent:true,opacity:0.52,depthWrite:false});
    ghost.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=false;}});
    root.add(ghost);
    const home=new THREE.Vector3((i-3)*spacing,0.225,trayZ);
    return {type,body,ghost,home,initial:[0,1,3,0,1,0,2][i]};
  });
  const markers=[];
  function marker(x,z){
    const p=group(root,x,0,z);
    cyl(p,gold,0,0.17,0,0.17,0.17,0.12,18);
    cyl(p,m('#fff4c9'),0,0.24,0,0.075,0.075,0.034,16);
    markers.push(p);
    return p;
  }
  for(const slot of slots){
    slot.markers=[0,slot.length].map(d=>{
      const p=slot.sample(d);
      return markers.find(a=>separation(a.position,p)<0.01)||marker(p.x,p.z);
    });
  }
  return {approach,tray,points,slots,pieces,markers,route,deck,bank,bridgeX,woodX,gearX};
}
