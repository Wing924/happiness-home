'use strict';

function makePassingStation(K,root,summit){
  const {group,material:m,box,cyl,blob,plank,batch,random}=K,T=THREE;
  const village=makeWinterVillage(K,root);
  const {fixed,surround,bark,oak,honey,red,white,gold,ink,mint,slate,snow,lit,
    glow,lantern,tree,chalet,observatory,groundSnow}=village;
  const {edge,dock,span,loop,line,reach,slots,sample,plaza}=passRail;
  const sky=makeStarSky(K,root,0.53);
  const rim=m('#462c2a',true),nut=m('#824329',true),dark=m('#995435',true);
  const birch=m('#ffd18b',true),rail=m('#ffebbd',true),brass=m('#ffb837',true),steel=m('#d7e3f6');
  const green=m('#15534b',true),ice=m('#95a8da'),recess=m('#475888');
  const bulbs=[0xff6561,0xffd575,0x64ffcf,0xfffadc].map(color=>new T.MeshBasicMaterial({color}));
  const hill=observatory(7.02,-12.28).hill;hill.scale.setScalar(0.49);
  for(let i=0;i<44;i++){
    const x=i*1.2-22,z=x>9?-16.62:-12.7;
    blob(surround,snow,x,-0.3,z,2.28,0.48+random()*0.76,2.49,1);
    if(Math.abs(x-7.02)>1.92)tree(x,z+1.1-random()*1.6,0.87+random()*0.72);
  }
  for(const [x,z,s] of [[-17.85,-6,1.23],[-7.46,-5.5,0.83],[9.21,-6.5,0.74],
    [-6.7,-8.76,1.19],[-4.65,-8.3,0.82],[4,-8,1.25],[5.4,-8,0.84],[7.95,-5.7,0.78],
    [21.48,-7.17,1.13],[21.96,-4,0.9],[-15.1,6.88,1.61],[-13.22,8.14,0.91],
    [-10.32,9.28,1.04],[-9.03,9.3,0.6],[9.02,9.17,1.03],[10.52,9.1,0.75],[15,7.14,1.32],[16.93,6.71,1.17]]){
    tree(x,z,s,-0.14);
    blob(surround,snow,x,-0.28,z,1.6*s,0.41,1.39*s,1);
  }
  for(const x of [-17.63,-21.66,-25.74,23.8,28.3,32])tree(x,-2.72,1.44);
  for(const [x,z] of [[-9.14,-2.38],[10.43,-2.45],[3.26,-5.44],
    [-16.35,4.8],[17.69,4.8],[-7.34,7.49],[7.34,7.49]])lantern(x,z);
  groundSnow(-0.19,'#91a9e0',-17);
  // Clock and garland over the short platform.
  chalet(0,-7.65,1.37,red,-0.16);
  const clock=group(fixed,0,2.87,-5.98);
  cyl(clock,bark,0,0,0.07,0.684,0.684,0.21,28).rotation.x=QUARTER;
  cyl(clock,lit,0,0,0.196,0.571,0.571,0.07,28).rotation.x=QUARTER;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(clock,ink,0.473*Math.sin(a),0.473*Math.cos(a),0.244,0.04,0.105,0.04).rotation.z=-a;
  }
  box(clock,bark,-0.143,0.064,0.26,0.38,0.077,0.06).rotation.z=-0.42;
  box(clock,bark,0,0.178,0.26,0.059,0.413,0.06);
  blob(clock,red,0,0,0.32,0.09,0.09,0.09,1);
  for(let i=-8;i<=8;i++){
    const x=i*0.277,h=4.36-0.206*Math.abs(i);
    blob(fixed,green,x,h,-5.55,0.24,0.172,0.19,1);
    blob(fixed,bulbs[(i+8)%4],x,h-0.088,-5.408,0.093,0.095,0.107,1);
    if(i%3===0)glow(root,x,h-0.09,-5.29,1.03,0.57);
  }
  plank(fixed,rim,0,-0.152,loop-1.42,dock*2+0.25,0.38,1.23,0.16);
  for(let i=-6;i<=6;i++)box(fixed,honey,i*0.368,0.267,loop-1.42,0.35,0.13,1.23);
  for(const k of [-1,1]){
    const post=group(fixed,k*dock,0,loop-1.21);
    cyl(post,white,0,0.86,0,0.104,0.104,1.38,10);
    for(let i=0;i<3;i++)cyl(post,red,0,0.57+i*0.336,0,0.113,0.113,0.161,10);
    blob(post,gold,0,1.59,0,0.196,0.196,0.196,2);
  }
  // Keep the toy railway on a snowy platform alongside the through track.
  plank(fixed,snow,plaza.x,-0.295,plaza.z+4.07,10.3,0.26,12.58,1.1);
  const sails=makeWindmill(K,root,plaza.x-6.49,-0.18,plaza.z+0.58,0.55);
  for(const [dx,dz,s,color] of [[-3.64,-3.34,0.87,slate],[4.59,-2.58,0.98,red],[8.31,-1.34,0.84,mint]]){
    const x=plaza.x+dx,z=plaza.z+dz;
    chalet(x,z,s,color,-0.17);
    for(let i=-5;i<=5;i++)
      blob(fixed,bulbs[(i+5)%4],x+i*s*0.344,(3.39-Math.abs(i)*0.32)*s-0.17,z+1.565*s,0.094,0.094,0.094,1);
  }
  // The stockings match the ribbon colours on the freight train.
  const cottages=[];
  for(const [i,x] of [-14.77,-12.32,-9.91].entries()){
    const z=-7.87+(i===1?0.76:0),s=i===1?0.688:0.642;
    chalet(x,z,s,i===1?mint:red,-0.17);
    const front=z+s*1.64;
    const sock=group(fixed,x,0.67,front);
    sock.rotation.z=-0.21;
    box(sock,red,0,0,0,0.328,0.577,0.182);
    box(sock,white,0,0.27,0,0.441,0.178,0.22);
    blob(sock,red,0.092,-0.243,0,0.277,0.153,0.099,2);
    const lamp=glow(root,x,1.4,front+0.1,4.08,0);
    const garland=group(root);
    for(let j=-4;j<=4;j++)blob(garland,bulbs[(j+4)%4],x+j*0.25,2.04-0.19*Math.abs(j),front,0.069,0.07,0.07,1);
    batch(garland);
    cottages.push({garland,lamp,door:new T.Vector3(x,-0.13,front+0.49)});
  }
  // Dark fixed rails, four recessed sockets and two removable maple spans.
  function track(parent,upper,from,to,loose=false){
    const route=(d,z)=>passRail.rail(d,upper,z);
    const {ribbon}=makeTrackBuilder(K,TRACK,route);
    ribbon(parent,loose?birch:dark,from+0.032,to-0.032,-0.78,0.78,0,0.126);
    const count=Math.max(1,Math.round((to-from)/0.62));
    for(let i=0;i<count;i++){
      const d=from+(to-from)*(i+0.5)/count,p=route(d,0);
      box(parent,loose?oak:nut,p.x,0.148,p.z,0.222,0.077,1.48).rotation.y=p.angle;
      if(!loose&&(!i||i===count-1||i%4===0))for(const k of [-1,1]){
        const q=route(d,k*0.62);
        cyl(parent,steel,q.x,0.213,q.z,0.094,0.094,0.062,10);
        box(parent,ink,q.x,0.248,q.z,0.127,0.015,0.028).rotation.y=p.angle+0.57;
      }
    }
    for(const z of [-0.45,0.45])ribbon(parent,loose?rail:rim,from+0.015,to-0.015,z-0.084,z+0.084,0.177,0.078);
  }
  plank(fixed,bark,0,-0.45,-0.91,22.43,0.28,7.69,0.77);
  plank(fixed,ice,0,-0.178,-0.91,22.34,0.139,7.6,0.74);
  for(const k of [-1,1]){
    const end=35,tip=reach(false),run=end-tip;
    box(fixed,bark,k*(tip+run/2),-0.133,line,run,0.26,1.47);
    track(fixed,false,k<0?-end:tip,k<0?-tip:end);
    for(const upper of [false,true]){
      const joint=reach(upper)-passRail.tongue;
      track(fixed,upper,k<0?-joint:edge,k<0?-edge:joint);
    }
  }
  for(const top of [true,false])track(fixed,top,-dock,dock);
  const sockets=slots.map(({x,z})=>{
    plank(fixed,recess,x,-0.036,z,span-0.026,0.028,1.76,0.183);
    plank(fixed,slate,x,-0.012,z,span-0.132,0.016,1.563,0.152);
    for(const k of [-1,1])for(const side of [-1,1]){
      box(fixed,steel,x+k*0.929,0.021,z+side*0.45,0.39,0.029,0.142);
    }
    return glow(root,x,0.214,z,3.23,0);
  });
  const tray=group(root,0,-0.02,7.08);
  plank(tray,bark,0,-0.2,0,8.68,0.39,3.56,0.64);
  plank(tray,honey,0,0.183,0,8.58,0.117,3.48,0.64);
  const pieces=[-1,1].map(k=>{
    const x=k*1.94;
    plank(tray,nut,x,0.309,0,3.68,0.057,2.68,0.31);
    plank(tray,rim,x,0.352,0,3.49,0.054,2.52,0.29);
    const body=group(root);
    track(body,false,-span/2,span/2,true);body.children.forEach(c=>c.position.z-=line);batch(body);
    return {body,home:new T.Vector3(x,0.394,tray.position.z)};
  });
  batch(tray);
  const ghost=pieces[0].body.clone();
  const tint=new T.MeshBasicMaterial({color:0xffdf80,transparent:true,opacity:0.62,depthWrite:false});
  ghost.traverse(o=>{if(o.isMesh){o.material=tint;o.castShadow=false;}});
  root.add(ghost);ghost.visible=false;
  const levers=[-1,1].map(k=>{
    const x=k*(reach(false)-2.37),z=line+2.63;
    cyl(fixed,bark,x,0.03,z,0.94,1.02,0.43,24);
    cyl(fixed,brass,x,0.28,z,0.83,0.88,0.16,24);
    cyl(fixed,ink,x,0.397,z,0.699,0.729,0.106,24);
    box(fixed,steel,x,0.458,z,0.36,0.04,1.15);
    const lever=group(root,x,0.51,z);
    cyl(lever,gold,0,0.6,0,0.129,0.165,1.16,12);
    cyl(lever,white,0,0.67,0,0.142,0.16,0.17,12);
    blob(lever,red,0,1.17,0,0.493,0.493,0.493,3);
    blob(lever,white,-0.14,1.5,0.315,0.094,0.1,0.069,1);
    // A single fan-shaped bed carries both outlets. Its brass points are
    // the running rails, so there is no second track through the wheels.
    const {tongue,blade}=passRail;
    const bed=new T.Shape();
    const start=blade(k,0,-0.78,0);
    bed.moveTo(start.x,-start.z);
    for(let j=1;j<=24;j++){
      const p=blade(k,tongue*j/24,-0.78,1);
      bed.lineTo(p.x,-p.z);
    }
    for(const [u,side,branch] of [[tongue,0.78,1],[tongue,-0.78,0],[tongue,0.78,0],[0,0.78,0]]){
      const p=blade(k,u,side,branch);bed.lineTo(p.x,-p.z);
    }
    bed.closePath();
    K.mesh(fixed,K.extrude(bed,0.126,0.012).rotateX(-QUARTER),dark);
    for(const pos of [0.26,0.89,1.52,2.15,2.78,3.26]){
      const base=blade(k,pos,0,0);
      const dz=pos*pos*0.111;
      box(fixed,nut,base.x,0.143,line-dz/2,0.204,0.056,1.49+dz);
      for(const z of [line+0.614,line-0.614-dz])
        cyl(fixed,steel,base.x,0.173,z,0.074,0.074,0.031,10);
    }
    // Equal-length strips cut along the two actual wheel paths. The heel
    // stays pinned while the tie rod draws the free ends across the bed.
    function strip(offset){
      const geometry=new T.BufferGeometry(),indices=[];
      const vertices=setting=>{
        const pts=[];
        for(let i=0;i<=24;i++){
          for(const [dy,width] of [[0,-1],[1,-1],[1,1],[0,1]]){
            const p=blade(k,tongue*i/24,offset+width*0.091,setting);
            pts.push(p.x,0.175+dy*0.081,p.z);
          }
        }
        return new T.Float32BufferAttribute(pts,3);
      };
      for(let i=0;i<24;i++)for(let j=0;j<4;j++){
        const a=i*4+j,b=i*4+(j+1)%4;
        if(k===-1)indices.push(a,b,a+4,b,b+4,a+4);
        else indices.push(a,a+4,b,b,a+4,b+4);
      }
      geometry.setIndex(indices);
      geometry.setAttribute('position',vertices(0));
      geometry.morphAttributes.position=[vertices(1)];
      geometry.computeVertexNormals();
      return K.mesh(root,geometry,brass);
    }
    const points=[strip(-0.45),strip(0.45)];
    const slide=box(root,steel,0,0.156,0,0.206,0.066,1.32);
    const linkage=box(root,gold,0,0.189,0,0.163,0.097,1);
    const pivot=group(root);
    cyl(pivot,brass,0,0.197,0,0.145,0.145,0.105,12);
    cyl(pivot,ink,0,0.255,0,0.064,0.064,0.041,10);
    function set(u,shake){
      lever.rotation.x=0.63-u*1.32;
      lever.rotation.z=shake;
      for(const p of points)p.morphTargetInfluences[0]=u;
      const a=blade(k,2.67,-0.61,u),b=blade(k,2.67,0.61,u);
      slide.position.set((a.x+b.x)/2,0.153,(a.z+b.z)/2);
      slide.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
      pivot.position.set(b.x,0,b.z);
      linkage.position.set((x+b.x)/2,0.148,(z+b.z)/2);
      linkage.rotation.y=Math.atan2(x-b.x,z-b.z);
      linkage.scale.z=Math.hypot(x-b.x,z-b.z);
    }
    set(0,0);
    return {x,z,lever,set,value:0};
  });
  batch(surround);batch(fixed);
  const crew=makeMountainCrew(K,root,village);
  crew.gift.visible=crew.coupling.visible=false;
  const freight=makeRollingStock(K,root);
  for(let i=0;i<2;i++){
    const body=group(root);
    plank(body,i?red:mint,0,0.134,0,2.51,0.159,1.064,0.099);
    batch(body);
    freight.push({body,offset:passRail.flatOffsets[i],half:0.853,axles:freight[1].axles.map(a=>{
      const copy=a.clone();root.add(copy);return copy;
    })});
  }
  // One set of parcels travels with the wagons and lands on the doorsteps.
  const parcels=cottages.map(({door},i)=>{
    const cargo=group(root);
    if(!i)summit.present(cargo,0,0,0,0.839,red);
    else for(const k of [-1,1])summit.present(cargo,-k*0.41,0,0,k>0?0.738:0.616,i===2?mint:slate);
    batch(cargo);
    return {cargo,door};
  });
  const rods=Array.from({length:4},()=>box(root,ink,0,0,0,0.119,0.104,1));
  const headlights=[0,1].map(()=>glow(root,0,0,0,2.34,0.75));
  const flurries=new T.BufferGeometry(),coords=[];
  for(let j=0;j<452;j++)coords.push(random()*44-21,random()*13,random()*27-15);
  flurries.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  const flakes=new T.Points(flurries,new T.PointsMaterial({color:0xfffaff,size:0.271,map:village.soft,
    transparent:true,opacity:0.84,depthWrite:false,blending:T.AdditiveBlending}));
  root.add(flakes);
  function weather(dt,clock){
    sails.rotation.z=clock*0.22;
    const p=flurries.attributes.position;
    for(let i=0;i<p.count;i++){
      const h=p.getY(i)-dt*(0.47+i%9*0.085);
      p.setY(i,h<0?13:h);
    }
    flakes.position.x=0.52*Math.sin(clock*0.46);
    p.needsUpdate=true;
  }
  // The unfinished toy circle lies in front of the tree, in the same plaza.
  const circle=group(summit.village.plaza,0,0,6.37);
  const path=(s,z)=>({x:(2.19+z)*Math.sin(s/2.19),z:(2.19+z)*Math.cos(s/2.19),angle:s/2.19});
  const {ribbon}=makeTrackBuilder(K,TRACK,path);
  for(let j=1;j<7;j++){
    const a=j*Math.PI/4*2.19,b=a+Math.PI/4*2.19;
    ribbon(circle,oak,a+0.04,b-0.04,-0.41,0.41,0,0.16);
    for(const dz of [-0.22,0.22])ribbon(circle,birch,a+0.015,b-0.015,dz-0.064,dz+0.064,0.156,0.067);
  }
  batch(circle);circle.visible=false;
  // The level-seven puzzle pieces are put away for this shot.
  // Continue the fixed station rail past the front wheels before departure.
  const balcony=group(summit.scope.parent);
  const joint=starRail.centers[0].x+starRail.size/2;
  summit.track(group(balcony,joint+4.1,0,starRail.centers[0].z),false,true,8.2);
  plank(balcony,oak,-10.91,3.223,-6.96,2.37,0.149,1.07,0.17);
  box(balcony,bark,-11.62,2.92,-6.99,1.53,0.166,0.21).rotation.z=0.55;
  cyl(balcony,slate,-11.36,4.05,-7.03,0.145,0.145,0.69,18).rotation.z=QUARTER;
  cyl(balcony,gold,-11.05,4.05,-7.03,0.202,0.202,0.155,18).rotation.z=QUARTER;
  cyl(balcony,slate,-11.67,4.05,-7.37,0.154,0.154,0.76,18).rotation.x=QUARTER;
  batch(balcony);balcony.visible=false;
  return {glow,crew,freight,headlights,rods,parcels,levers,sockets,pieces,ghost,tray,cottages,circle,balcony,sky,weather};
}
