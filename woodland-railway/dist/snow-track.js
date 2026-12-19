'use strict';

// The loop starts at the first missing bend, just beyond the home platform.
// Positive distance always follows the same counterclockwise centre line.
function snowRoute(){
  const radius=2, line=2.16, half=(radius+0.67)/2;
  const sections=[], slots=[], stops=[-1.75];
  let x=6.88,z=-5.45,turn=1,total=0;
  function add(length,gap=false,bend=false){
    const angle=turn*QUARTER, c=Math.cos(angle), s=Math.sin(angle);
    const startX=x,startZ=z;
    function at(dx,dz,a=0){
      return {x:startX+c*dx+s*dz,z:startZ-s*dx+c*dz,angle:angle+a};
    }
    function sample(d){
      const a=d/radius;
      return bend?at(radius*Math.sin(a),radius*(Math.cos(a)-1),a):at(d,0);
    }
    const part={start:total,length,bend,turn,sample,center:bend?at(half,half-radius):sample(length/2)};
    if(gap){
      part.leg=stops.length-1;
      slots.push(part);
    }
    sections.push(part);
    total+=length;
    const end=sample(length);
    x=end.x;z=end.z;
    if(bend)turn=(turn+1)%4;
  }
  const curve=()=>add(radius*QUARTER,true,true);
  const gap=()=>add(line,true);
  curve();gap();
  stops.push(total+4.86);
  add(7.60);
  curve();add(1.92);gap();add(1.92);curve();
  stops.push(total+4.14);
  add(5.44);gap();gap();curve();add(6);
  stops.push(total+stops[0]);
  function sample(d){
    d=(d%total+total)%total;
    const segment=sections.find(p=>d<p.start+p.length);
    return segment.sample(d-segment.start);
  }
  return {sections,slots,stops,radius,line,sample};
}

function makeSnowTrack(K,root){
  const route=snowRoute();
  const {slots,sections,radius,line}=route;
  const {material:m,group,mesh,extrude,plank,cyl,batch}=K;
  const builder=makeTrackBuilder(K,{start:0,z:0,radius,gauge:TRACK.gauge});
  const walnut=m('#87583e',true),dark=m('#613e2b',true),steel=m('#94a1aa'),slot=m('#3e464c');
  const amber=m('#ef9a27'), white=m('#fff7cb');
  const joints=[],platformRails=[];
  for(const part of sections){
    const start=part.sample(0);
    if(part.leg===undefined){
      const end=part.sample(part.length);
      const rail=group(root,end.x,0,end.z);
      rail.rotation.y=start.angle;
      builder.segment(rail,-part.length,0,walnut,dark);
      for(const x of [-0.34,0.34-part.length]){
        cyl(rail,slot,x,0.178,0,0.187,0.198,0.041,16);
        cyl(rail,steel,x,0.21,0,0.152,0.161,0.044,16);
        K.box(rail,slot,x,0.235,0,0.24,0.01,0.046).rotation.y=0.74;
      }
      batch(rail);
      platformRails.push({rail,center:part.center,x:end.x});
      continue;
    }
    part.joints=[start,part.sample(part.length)].map(p=>{
      const other=joints.find(j=>separation(j.position,p)<0.01);
      if(other)return other;
      const joint=group(root,p.x,0,p.z);
      cyl(joint,amber,0,0.095,0,0.228,0.228,0.144,20);
      cyl(joint,white,0,0.17,0,0.115,0.115,0.035,18);
      joints.push(joint);
      return joint;
    });
  }
  const trayZ=6.19, spacing=3.02;
  const tray=group(root);
  plank(tray,m('#dfac73',true),0,0.045,trayZ,12.6,0.15,3.34,0.46);
  const rim=K.roundedOutline(12.6,3.34,0.46);
  rim.holes.push(K.roundedOutline(12.17,2.94,0.27));
  const edge=m('#985733',true);
  mesh(tray,extrude(rim,0.33,0.038).rotateX(-QUARTER),edge,0,0.064,trayZ);
  for(const j of [-1,0,1])plank(tray,edge,j*spacing,0.2,trayZ,0.075,0.092,2.5,0.03);
  batch(tray);
  const ghostMat=new THREE.MeshBasicMaterial({color:0xffcf48,transparent:true,opacity:0.54,depthWrite:false});
  const pieces=[2,0,3,1].map((initial,i)=>{
    const bend=i%2===0,body=group(root);
    if(bend){
      const h=(radius+0.67)/2;
      builder.segment(group(body,-h,0,radius-h),0,radius*QUARTER);
    }else builder.segment(group(body,line/2,0,0),-line,0);
    batch(body);
    const ghost=body.clone();
    ghost.traverse(child=>{if(child.isMesh){child.material=ghostMat;child.castShadow=false;}});
    ghost.visible=false;
    root.add(ghost);
    return {initial,body,ghost,bend,home:new THREE.Vector3((i-1.5)*spacing,0.23,trayZ)};
  });
  return {...route,platformRails,spacing,trayZ,pieces,joints,tray};
}
