'use strict';

function makeFinaleWorld(K,root){
  const {group,material:m,mesh,box,blob,plank,cyl,batch,random}=K;
  const T=THREE,R=finaleRail,plaza=group(root),garden=group(root);
  const v=makeWinterVillage(K,root),{fixed,surround,snow,bark,honey,red,ink,gold,slate,mint,warm,lit,soft,glow,star}=v;
  const maple=m('#ffd895',true),oak=m('#bb7642',true);
  const pine=m('#126252',true),berry=m('#c12328',true),yellow=m('#ffac0d',true);
  const sky=makeStarSky(K,root,1.25);
  for(const side of [-1,1]){
    for(let j=0;j<14;j++)v.tree(side*(13.8+random()*3.6),-16+j*2,0.63+random()*0.96);
    for(let j=0;j<5;j++)v.tree(side*(3+j*2.35),-12-random()*3,0.91+random());
    v.chalet(side*9.4,-9.6,1.03,side<0?red:slate);
    v.lantern(side*5.7,-8.2);v.lantern(side*12.7,4);
  }
  v.groundSnow(-0.06,'#a9bfea');
  batch(fixed);batch(surround);
  const miniature=group(plaza),mill=makeWindmill(K,miniature,-8.12,0,-0.9,0.64);
  function cottage(parent,x,z,s){
    const village=makeWinterVillage(K,parent);
    village.chalet(x,z,s,red);batch(village.fixed);
  }
  cottage(miniature,7.81,-0.32,0.665);
  const windowLight=glow(miniature,7.12,0.78,0.64,3);
  function tunnel(p){
    for(const sign of [-1,1]){
      box(p,slate,sign*1.02,1.1,0,0.35,2.2,1.74);
      for(let j=0;j<4;j++)box(p,j%2?bark:oak,sign*1.02,0.28+j*0.55,0,0.39,0.5,1.85);
    }
    plank(p,oak,0,2.19,0,2.53,0.27,1.95);
    plank(p,snow,0,2.46,0,2.57,0.23,1.99);
    for(let j=-2;j<=2;j++)blob(p,snow,j*0.48,2.65,0,0.6,0.26+random()*0.26,0.88,1);
    for(const s of [-1,1])for(let i=-1;i<=1;i++)blob(p,warm,i*0.53,2.29,s*1.01,0.09,0.09,0.09,1);
  }
  const cave=group(miniature,11,0,0.57);tunnel(cave);batch(cave);
  const caveLight=glow(cave,0,1.1,1.12,3.3);

  // Same raised rails, sleepers and slotted fasteners as the passing station.
  // Keep this board's smaller gauge, including both channels of the crossing.
  const dark=m('#995435',true),nut=m('#824329',true),rim=m('#462c2a',true);
  const birch=m('#ffd18b',true),ivory=m('#ffebbd',true),steel=m('#d7e3f6');
  function rail(parent,path,pinned=false,branch=false){
    function route(d,offset=0){
      const p=path.at(d);
      return {x:p.x+Math.sin(p.angle)*offset,z:p.z+Math.cos(p.angle)*offset,angle:p.angle};
    }
    const {ribbon}=makeTrackBuilder(K,TRACK,route);
    const length=path.length,lift=branch?0.004:0;
    ribbon(parent,pinned?dark:birch,0.032,length-0.032,-0.713,0.713,0.016+lift,0.11);
    const count=Math.max(1,Math.round(length/0.57));
    for(let i=0;i<count;i++){
      if(branch&&i===0)continue;
      const d=(i+0.5)*length/count,p=route(d);
      box(parent,pinned?nut:oak,p.x,0.148+lift,p.z,0.20,0.077,1.36).rotation.y=p.angle;
      if(pinned&&(!i||i===count-1||i%4===0))for(const side of [-1,1]){
        const q=route(d,side*0.563);
        cyl(parent,steel,q.x,0.213,q.z,0.083,0.083,0.062,10);
        box(parent,ink,q.x,0.248,q.z,0.115,0.015,0.026).rotation.y=p.angle+0.57;
      }
    }
    for(const z of [-0.374,0.374])
      ribbon(parent,pinned?rim:ivory,0.017,length-0.017,z-0.076,z+0.076,0.177+lift,0.078);
  }
  function crossing(parent){
    const edge=R.size/2-0.032,w=0.713;
    const shape=new T.Shape();
    shape.moveTo(-w,edge);
    for(const [x,z] of [[w,edge],[w,w],[edge,w],[edge,-w],[w,-w],[w,-edge],
      [-w,-edge],[-w,-w],[-edge,-w],[-edge,w],[-w,w]])shape.lineTo(x,z);
    shape.closePath();
    mesh(parent,K.extrude(shape,0.11,0.016).rotateX(-QUARTER),birch,0,0.016,0);
    // Interrupt the east-west rails at the four joints, avoiding stacked strips.
    for(const s of [-1,1]){
      box(parent,oak,0,0.148,s*0.86,1.36,0.077,0.20);
      box(parent,oak,s*0.86,0.148,0,0.20,0.077,1.36);
      box(parent,oak,0,0.148,s*0.286,1.36,0.077,0.20);
      const z=s*0.374;
      plank(parent,ivory,z,0.177,0,0.15,0.078,2.26,0.024);
      for(const [x,width] of [[-0.80,0.66],[0,0.52],[0.80,0.66]])
        plank(parent,ivory,x,0.177,z,width,0.078,0.15,0.024);
    }
  }
  const tracks=group(plaza);
  rail(tracks,R.left,true);rail(tracks,R.right,true);batch(tracks);
  // Match the last circular toy railway at the plaza. The engine stops at
  // the tangent shared by the old circle and the newly expanded left loop.
  const circle=group(plaza,-8,0,0.95);
  for(let j=0;j<8;j++){
    const section=group(circle);section.rotation.y=-j*Math.PI/4;
    rail(section,{length:3*Math.PI/4,at(d){
      const a=d/3;
      return {x:-3*Math.sin(a),z:3*Math.cos(a),angle:Math.PI-a};
    }},true);
  }
  batch(circle);
  function sockets(parent,w,h){
    const grid=group(parent);
    for(let i=0;i<w*h;i++){
      const [x,z]=R.center(i,w,h);
      plank(grid,m('#819ac1'),x,-0.047,z,2.19,0.053,2.19,0.22);
      plank(grid,m('#bad0eb'),x,0.007,z,2.04,0.018,2.04,0.18);
    }
    batch(grid);return grid;
  }
  const board=sockets(plaza,3,3);sockets(garden,9,6);
  const tray=group(root,0,0,7.82);
  plank(tray,bark,0,0,0,18.38,0.25,2.85,0.49);
  plank(tray,honey,0,0.26,0,18.27,0.13,2.73,0.44);
  for(let j=-3;j<=3;j++)plank(tray,m('#8e4f32',true),j*2.57,0.4,0,2.42,0.055,2.42,0.3);
  batch(tray);
  // A pale recess remains in the rail tray while its one station is on the board.
  const stationSlot=group(tray,0,0.468,0);
  plank(stationSlot,m('#edc589',true),0,0,0,2.37,0.026,2.36,0.28);
  plank(stationSlot,m('#cf9d64',true),0,0.03,0,1.93,0.024,1.55,0.12);
  batch(stationSlot);stationSlot.visible=false;
  const signal=new T.MeshBasicMaterial({color:0x54ff92});
  const arrowPaint=new T.MeshStandardMaterial({color:0xffdf58,emissive:0x994c00});
  function departurePlatform(p){
    // The raised platform is a separate touch target alongside the locomotive.
    for(const z of [-0.77,0,0.77])box(p,bark,0.856,0.39,z,0.31,0.76,0.19);
    plank(p,berry,0.85,0.55,0,0.47,0.22,2.08,0.095);
    plank(p,red,0.85,0.78,0,0.48,0.067,2.09,0.088);
    const arrow=new T.Shape();
    arrow.moveTo(-0.086,-0.60);
    for(const [x,y] of [[0.086,-0.60],[0.086,0.18],[0.211,0.18],[0,0.65],[-0.211,0.18],[-0.086,0.18]])
      arrow.lineTo(x,y);
    arrow.closePath();
    mesh(p,K.extrude(arrow,0.042,0.015).rotateX(-QUARTER),arrowPaint,0.85,0.872,-0.225);
    cyl(p,ink,0.85,1.043,0.737,0.095,0.112,0.4);
    cyl(p,gold,0.85,1.238,0.737,0.19,0.18,0.09);
    blob(p,signal,0.85,1.393,0.737,0.188,0.188,0.188,2);
  }
  const knob=m('#ef3220',true);
  function switchMarker(parent,path,side){
    for(const inset of [false,true]){
      const points=R.arrowOutline(path,inset).map(p=>new T.Vector2(p.x,-p.z));
      const arrow=K.extrude(new T.Shape(points),0.02,0).rotateX(-QUARTER);
      mesh(parent,arrow,inset?arrowPaint:bark,0,inset?0.302:0.28,0);
    }
    const x=-side*0.825;
    plank(parent,bark,x,0.06,0,0.53,0.18,1.51,0.22);
    plank(parent,gold,x,0.24,0,0.45,0.055,1.43,0.18);
    plank(parent,ink,x,0.298,0,0.21,0.044,1.21,0.10);
  }
  function switchHandle(parent,lever){
    const arm=group(parent,-lever.side*0.825,0.34,0);
    arm.name='switchHandle';arm.rotation.x=lever.curved?0.82:-0.82;
    cyl(arm,ink,0,0.29,0,0.081,0.108,0.58);
    blob(arm,knob,0,0.60,0,0.274,0.274,0.274,2);
    cyl(arm,ivory,0,0.60,0,0.275,0.275,0.065,22);
    batch(arm);
  }
  const models=new Map();
  function model(kind){
    if(!models.has(kind)){
      const p=new T.Group();
      const lever=R.turnout(kind);
      if(kind==='cross')crossing(p);
      else if(lever){
        const routes=R.pairs({kind}).map(([a,b])=>R.piece(0,0,a,b));
        rail(p,routes[lever.curved?1:0]);
        rail(p,routes[lever.curved?0:1],false,true);
        switchMarker(p,routes[0],lever.side);
      }else R.pairs({kind}).forEach(([a,b])=>rail(p,R.piece(0,0,a,b)));
      if(kind==='station')departurePlatform(p);
      if(kind==='bridge')for(const s of [-1,1]){
        for(let j=-1;j<=1;j++)cyl(p,red,s*0.71,0.39,j*0.84,0.09,0.09,0.78,10);
        box(p,red,s*0.71,0.74,0,0.14,0.14,2.15);
      }
      if(kind==='tunnel')tunnel(p);
      if(kind==='tree')makeWinterVillage(K,p).tree(0,0,0.87);
      if(kind==='house')cottage(p,0,0,0.54);
      if(kind==='mill')makeWindmill(K,p,0,0,0,0.4);
      if(kind==='fox')makeFox(K,p,false).rotation.y=-QUARTER;
      if(kind==='rabbit')makeYardRabbit(K,p,snow,mint,1);
      if(kind==='beaver')makeBeaver(K,p);
      if(kind==='squirrel')makeSquirrel(K,p).rotation.y=-QUARTER;
      batch(p);
      if(lever)switchHandle(p,lever);
      models.set(kind,p);
    }
    return models.get(kind).clone();
  }
  function bell(parent,color,x,y,z,s){
    const p=group(parent,x,y,z);p.scale.setScalar(s);
    cyl(p,color,0,-0.09,0,0.284,0.45,0.54,24);
    blob(p,color,0,0.15,0,0.31,0.27,0.31,2);
    cyl(p,gold,0,-0.37,0,0.48,0.48,0.093,24);
    blob(p,gold,0,-0.49,0,0.13,0.14,0.13,1);
    for(const sign of [-1,1])blob(p,pine,sign*0.17,0.38,0,0.23,0.105,0.11,1).rotation.z=sign*0.35;
    batch(p);return p;
  }
  const bells=[[-7,-5.35,berry],[8,-4.25,yellow]].map(([x,z,color])=>{
    const arch=group(plaza,x,0,z);
    for(const s of [-1,1]){
      cyl(arch,color,0,1.19,s*1.02,0.124,0.17,2.38);
      for(let i=0;i<5;i++)cyl(arch,maple,0,i*0.47+0.19,s*1.02,0.17,0.174,0.16);
    }
    plank(arch,pine,0,2.28,0,0.54,0.23,2.65);
    plank(arch,snow,0,2.52,0,0.59,0.12,2.65);
    batch(arch);
    arch.rotation.y=x<0?-0.29:0.29;
    const chime=bell(arch,color,0,3.2,0,1.28);chime.rotation.x=-0.53;
    const halo=glow(arch,0,3.38,0.54,3);
    return {arch,chime,halo};
  });
  const tree=group(root,1.36,0,-10.1),rings=[];
  cyl(tree,bark,0,1,0,0.42,0.5,2);
  for(let j=0;j<4;j++){
    const y=1.86+j*1.27,r=3.08-j*0.55;
    cyl(tree,j%2?pine:m('#0a4845',true),0,y,0,0.18,r,2.81,14);
    cyl(tree,snow,0,y+0.34,0,0.18,r*0.83,2.54,14);
    const ring=group(root,1.36,y,-10.1);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,x=Math.cos(a)*r*0.94,z=Math.sin(a)*r*0.94;
      blob(tree,i%2?red:gold,x,y-1.11,z,0.149,0.149,0.149,1);
      blob(ring,i%2?warm:lit,x,-1.11,z,0.176,0.176,0.176,1);
    }
    batch(ring);rings.push(ring);
  }
  batch(tree);
  const top=star(tree,gold,0.92);top.position.y=7.2;top.rotation.x=-0.36;
  const shine=glow(tree,0,7.35,0.35,4);
  function parcel(x,z,mat,s){
    const body=group(plaza,x,0,z);body.scale.setScalar(s);
    // A hollow shell leaves room for the train. The ribbon wraps only the outside.
    const wall=K.roundedOutline(3.48,2.26,0.16);
    wall.holes.push(K.roundedOutline(3.12,1.90,0.10));
    plank(body,mat,0,0.03,0,3.48,0.16,2.26,0.16);
    mesh(body,K.extrude(wall,1.62,0.029).rotateX(-QUARTER),mat,0,0.19,0);
    mesh(body,K.extrude(wall,0.075,0.017).rotateX(-QUARTER),gold,0,1.825,0);
    plank(body,honey,0,0.20,0,3.05,0.09,1.83,0.10);
    for(const side of [-1,1])box(body,yellow,0,0.96,side*1.15,0.42,1.87,0.06);
    batch(body);
    const lid=group(body,0,1.91,0);
    plank(lid,mat,0,0,0,3.72,0.46,2.57);
    box(lid,gold,0,0.25,0,0.46,0.55,2.66);
    box(lid,gold,0,0.25,0,3.81,0.54,0.34);batch(lid);
    const bow=group(lid,0,0.59,0);
    for(const sign of [-1,1]){
      const loop=mesh(bow,new T.TorusGeometry(0.41,0.113,9,28),yellow,sign*0.5,0.25,0);
      loop.scale.set(1.32,0.67,1);loop.rotation.z=sign*0.51;
      box(bow,yellow,sign*0.62,0,0.33,1.31,0.13,0.26).rotation.y=-sign*0.46;
    }
    blob(bow,gold,0,0.15,0,0.3,0.29,0.33,2);batch(bow);
    return {body,lid,bow};
  }
  const gift=parcel(1.32,-6.08,berry,1),small=parcel(4.82,-6.34,mint,0.57);
  const seals=[berry,yellow].map((color,j)=>{
    const x=j?0.91:-0.91;
    cyl(gift.body,bark,x,1.04,1.18,0.68,0.68,0.11,28).rotation.x=QUARTER;
    const icon=bell(gift.body,color,x,1.1,1.37,1.01);
    const halo=glow(gift.body,x,1.11,1.61,2.24);
    return {icon,halo};
  });

  const dots=new T.BufferGeometry(),positions=new Float32Array(460*3);
  for(let j=0;j<positions.length;j+=3){
    positions[j]=random()*35-17.5;positions[j+1]=random()*17;positions[j+2]=random()*30-19;
  }
  dots.setAttribute('position',new T.BufferAttribute(positions,3));
  const flakes=new T.Points(dots,new T.PointsMaterial({map:soft,size:0.25,transparent:true,depthWrite:false,opacity:0.83}));
  root.add(flakes);
  const lamps=new T.InstancedMesh(new T.SphereGeometry(0.068,6,4),warm,128);
  plaza.add(lamps);lamps.frustumCulled=false;
  function lightPath(path){
    const transform=new T.Matrix4();
    for(let j=0;j<128;j++){
      const p=path.sample(R.start+path.length*Math.floor(j/2)/64),s=j%2?0.641:-0.641;
      lamps.setMatrixAt(j,transform.makeTranslation(p.x+Math.sin(p.angle)*s,0.205,p.z+Math.cos(p.angle)*s));
    }
    lamps.instanceMatrix.needsUpdate=true;
  }
  const unlit=m('#653532');
  function animate(view,dt,clock,times,progress,missing,free){
    sky(view,clock);
    for(let j=1;j<positions.length;j+=3)positions[j]=(positions[j]+17-dt*1.31)%17;
    dots.attributes.position.needsUpdate=true;flakes.position.x=0.74*Math.sin(clock*0.56);
    mill.rotation.z=-clock*0.53-progress*14;
    rings.forEach((ring,j)=>ring.visible=free||progress>(j+0.4)/5);
    top.material=progress>=1||free?lit:gold;
    shine.material.opacity=progress>=1||free?0.74:0.13;
    windowLight.material.opacity=0.24+progress*0.52;
    caveLight.material.opacity=progress?0.62:0.17;
    lamps.count=Math.floor(progress*128);
    bells.forEach(({chime,halo},j)=>{
      const age=clock-times[j],on=age>=0,ring=on?Math.exp(-age*1.9):missing&&j?1:0;
      chime.rotation.z=ring*Math.sin(clock*15)*0.46;
      halo.material.opacity=on?0.43+0.32*ring:0.05;
      const seal=seals[j];
      seal.halo.material.opacity=on?0.61:0;
      if(seal.on!==on){
        seal.on=on;
        seal.icon.children.forEach(o=>{o.userData.original??=o.material;o.material=on?o.userData.original:unlit;});
      }
    });
  }
  return {tracks,circle,board,plaza,garden,tray,stationSlot,gift,small,bells,miniature,model,lightPath,animate,v};
}
