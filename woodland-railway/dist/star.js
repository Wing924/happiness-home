'use strict';

function makeTurnout(K,track){
  const {group,box,cyl,blob,batch,material:m}=K;
  const body=new THREE.Group(),straight=group(body),arc=group(body);
  track(straight,false,false);
  track(arc,true,false);
  arc.position.y=0.014;
  const red=m('#d93123',true),gold=m('#ffc54d',true),iron=m('#493336',true);
  cyl(body,iron,0,0.112,1.22,0.48,0.55,0.24,16);
  cyl(body,gold,0,0.25,1.22,0.39,0.44,0.09,16);
  batch(body);
  const lever=group(body,0,0.28,1.22);
  cyl(lever,iron,0,0.32,0,0.1,0.1,0.64,10);
  blob(lever,red,0,0.73,0,0.308,0.308,0.308,2);
  const blade=group(body,1.56,0.251,0);
  box(blade,gold,-0.59,0,0,1.18,0.072,0.097);
  function set(u){
    lever.rotation.z=0.66-1.32*u;
    blade.rotation.y=-0.37*u;
  }
  set(0);
  return {body,set};
}

// Distant painted sky and low-poly peaks, held behind the tabletop as the
// camera moves. Only the backdrop follows the lens.
function makeStarSky(K,root,intensity=1){
  const T=THREE,{group,mesh,blob,cyl,random,batch}=K;
  const sky=group(root);
  const plane=new T.PlaneGeometry(12,3,1,1);
  const aurora=new T.ShaderMaterial({
    uniforms:{time:{value:0},intensity:{value:intensity}},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;
      uniform float time, intensity;
      void main(){
        float x=(vUv.x-.5)*6.,y=vUv.y;
        vec3 c=mix(vec3(.14,.24,.59),vec3(.007,.012,.081),smoothstep(.62,1.,y));
        float wave=.847+.041*sin(6.*x+time*.13)+.024*sin(13.*x+time*.18);
        float h=y-wave;
        float curtain=exp(-abs(h)*(h>0.?19.:94.))*(.69+.23*sin(106.*x+time*.21)+.08*sin(x*239.));
        c+=intensity*vec3(.013,.38,.29)*curtain*exp(-x*x*7.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const panel=mesh(sky,plane,aurora);panel.castShadow=panel.receiveShadow=false;
  const distant=group(sky),moon=new T.MeshBasicMaterial({color:0xfff9d8});
  blob(distant,moon,1.192,1.144,0.09,0.073,0.073,0.07,3);
  for(let j=0;j<285;j++){
    const x=random()*5-2.5,y=random()*0.75+0.65,r=0.001+random()**3*0.0042;
    blob(distant,moon,x,y,0.067,r,r,r);
  }
  const rock=K.material('#46528b'),ice=K.material('#bbc9f8');
  for(let j=0;j<24;j++){
    const x=j*0.193-2.21,h=0.25+random()*0.274;
    cyl(distant,rock,x,0.345+h/2,0.16,0.009,0.45,h+0.29,6);
    cyl(distant,ice,x,0.49+h-(h+0.29)*0.109,0.16,0.012,0.12,(h+0.29)*0.244,6);
  }
  const drift=K.material('#91a8e6');
  for(let j=0;j<22;j++){
    const x=j*0.26-2.7;
    blob(distant,drift,x,0.067+0.055*Math.sin(j*2.3),0.53,0.52,0.32,0.18,1);
  }
  batch(distant);distant.traverse(o=>o.castShadow=o.receiveShadow=false);
  return (view,time)=>{
    sky.quaternion.copy(view.quaternion);
    sky.position.set(0,0,-80).applyQuaternion(view.quaternion).add(view.position);
    sky.scale.setScalar(80*Math.tan(view.fov*Math.PI/360)/1.31);
    aurora.uniforms.time.value=time;
  };
}

function makeSummit(K,root){
  const T=THREE,{group,material:m,plank,box,cyl,mesh,blob,batch,random}=K;
  const v=makeWinterVillage(K,root);
  const {fixed,surround,snow,white,bark,oak,honey,red,ink,gold,slate,mint,warm,
    glow,lantern,tree,chalet,star}=v;
  const board=makeMountainBoard(K,root,v,starRail);
  const crew=makeMountainCrew(K,root,v);
  const sky=makeStarSky(K,root);
  const {centers,bumperX,craneX}=starRail;
  const brass=m('#e9a33a',true),steel=m('#929fb3'),pine=m('#10684a',true);
  const bulbs=()=>[0xffad34,0xff5044,0x69edb3,0xffec95].map(color=>
    new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0}));
  const strings=bulbs();
  function ring(parent,mat,x,y,z,r,t){
    return mesh(parent,new T.TorusGeometry(r,t,7,32),mat,x,y,z);
  }
  function bow(parent,x,y,z,s){
    const a=group(parent,x,y,z);
    a.scale.setScalar(s);
    for(const k of [-1,1]){
      blob(a,red,k*0.24,0.076,0,0.27,0.194,0.112,1).rotation.z=k*0.42;
      box(a,red,k*0.141,-0.184,0,0.186,0.56,0.051).rotation.z=k*0.44;
    }
    blob(a,red,0,0,0.036,0.135,0.131,0.139,1);
  }
  // Snow shelf and the ascending approach from the moonlit valley.
  box(fixed,m('#859bda'),0,-1.23,5.65,38,1.17,37);
  for(let j=0;j<39;j++){
    const x=-16+j*0.85;
    blob(surround,snow,x,-0.64,-11.53-random()*0.6,1.53,0.44+random()*0.55,1.38,1);
    if(j%3===0&&x>-10&&x<5)tree(x,-10.94,0.43+random()*0.32,-0.12);
  }
  for(const [x,z,s] of [[-15.87,-2.65,0.94],[-14,1.38,1.24],[-15.07,8.65,0.94],
    [14.67,-6.23,1.1],[15.67,2.43,0.92],[12.31,4.43,0.9],[14.12,7.11,1.14],
    [-20.4,1.9,1.34],[-23.61,2.11,1.16],[-17.83,2.55,1.04]]){
    tree(x,z,s,-0.59);blob(surround,snow,x,-0.8,z,1.75,0.48,1.67,1);
  }
  for(const x of [-16.43,-19.64,-22.76,-25.82])blob(surround,snow,x,-3.53,3.67,3.74,3.28,4.38,2);
  for(const [x,z] of [[-11.55,-1.68],[-11.72,3.32],[12.06,1.66],[11.98,-5.96],[-18.16,4.03]]){
    lantern(x,z);cyl(fixed,bark,x,-0.32,z,0.22,0.33,0.73);
    blob(fixed,snow,x,-0.6,z,0.6,0.21,0.54,1);
  }
  const isle=centers[6];
  blob(fixed,snow,isle.x,0,isle.z,1.83,0.27,1.47,2);
  tree(isle.x-0.43,isle.z-0.29,0.86,0.16);
  tree(isle.x+0.72,isle.z+0.36,0.58,0.14);
  const seats=starRail.sockets.map(i=>{
    const {x,z}=centers[i],pin=group(root,x,0,z);
    cyl(pin,bark,0,0.052,0,0.42,0.4,0.097,24);
    ring(pin,brass,0,0.132,0,0.354,0.103).rotation.x=QUARTER;
    for(const s of [-1,1])blob(pin,ink,s*0.36,0.225,0,0.046,0.021,0.043,1);
    const halo=glow(pin,0,0.25,0,2.6,0);
    return {i,pin,halo};
  });
  function siding(x,z,length){
    box(fixed,bark,x,-0.342,z,length,0.66,1.44);
    board.track(group(fixed,x,0,z),false,true,length);
  }
  siding(-18.25,centers[15].z,16);
  siding(11.41,centers[9].z,2.32);
  siding(-10.68,centers[0].z,0.86);
  const ramp=group(fixed,-26.25,0,centers[15].z);
  ramp.rotation.z=0.167;
  board.track(group(ramp,-6,0,0),false,true,12);
  box(ramp,bark,-6,-0.24,0,12,0.45,1.48);
  for(let i=0;i<6;i++){
    const x=-27.1-1.94*i;
    blob(surround,snow,x,-3.96-i*0.328,4.18,3.1,3.86,4.66,2);
    tree(x,3.29,-0.039*i+1.1,-0.27-i*0.328);
  }

  // Red and white buffer with a real helical spring and hanging bell.
  const base=group(fixed,bumperX,0,centers[9].z);
  box(base,bark,0.99,-0.24,0,2.2,0.58,1.48);
  box(base,red,1.91,0.43,0,0.33,1.06,1.78);
  const pad=group(root,bumperX,0,centers[9].z);
  box(pad,red,0.143,0.75,0,0.305,1.044,2.33);
  for(let j=-2;j<=2;j++){
    box(pad,white,0.143,0.75,j*0.5,0.318,1.064,0.21);
  }
  const coilPath=Array.from({length:161},(_,j)=>{
    const a=j*Math.PI/10;
    return new T.Vector3(1.48*j/160,0.675+Math.sin(a)*0.344,Math.cos(a)*0.344);
  });
  const coil=mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(coilPath),160,0.075,7,false),steel,bumperX+0.296,0,centers[9].z);
  const bell=group(root,bumperX+1.84,1.22,centers[9].z+1.088);
  cyl(bell,brass,0,-0.14,0,0.055,0.055,0.41,10);
  cyl(bell,gold,0,-0.51,0,0.176,0.39,0.426,14);
  ring(bell,brass,0,-0.718,0,0.363,0.067).rotation.x=QUARTER;
  blob(bell,bark,0,-0.79,0,0.117,0.119,0.119,1);
  function bounce(amount,swing){
    pad.position.x=bumperX+0.68*amount;
    coil.position.x=pad.position.x+0.296;
    coil.scale.x=1-0.68*amount/1.48;
    bell.rotation.x=swing;
  }

  const summit=new T.Vector3(-13.35,4.86,-6.87);
  const dome=group(fixed,summit.x,0,summit.z);
  cyl(dome,oak,0,0.52,0,1.79,2.08,2.37,18);
  cyl(dome,bark,0,1.78,0,1.99,1.99,0.224,24);
  blob(dome,slate,0,2.04,0,1.94,1.64,1.94,3);
  cyl(dome,brass,0,2.038,0,1.963,1.963,0.17,26);
  for(let i=-4;i<=4;i++){
    const a=i*0.364,post=group(dome,Math.sin(a)*1.9,1.13,Math.cos(a)*1.9);
    post.rotation.y=a;
    if(Math.abs(i)>1)box(post,warm,0,-0.154,0,0.396,0.947,0.12);
    blob(post,strings[(i+4)%4],0,0.496,0.119,0.104,0.119,0.11,1);
  }
  ring(dome,pine,0,0.879,2.02,0.565,0.153);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    blob(dome,j%3?mint:red,Math.sin(a)*0.546,0.884+Math.cos(a)*0.546,2.15,0.112,0.11,0.088,1);
  }
  bow(dome,0,0.5,2.28,1.08);
  const scope=group(root,summit.x+0.89,3.02,summit.z-0.75);
  scope.rotation.z=-0.92;
  cyl(scope,slate,0,1.08,0,0.43,0.28,2.25,24);
  cyl(scope,gold,0,2.195,0,0.487,0.487,0.296,24);
  cyl(scope,ink,0,2.366,0,0.381,0.381,0.084,24);
  cyl(dome,bark,0,3.98,0,0.092,0.092,1.11,10);
  const beacon=new T.MeshStandardMaterial({color:0xee982a,emissive:0xffb83e,emissiveIntensity:0});
  const socket=star(dome,beacon,0.781);
  socket.position.y=summit.y;socket.rotation.x=-0.53;
  const halo=glow(root,summit.x,4.96,summit.z+0.36,6.8,0,0xffde71);
  const perch=new T.Vector3(-15.46,0.96,-5.91);
  plank(fixed,oak,perch.x,0.808,perch.z,1.56,0.136,0.65);
  cyl(fixed,bark,perch.x,0.112,perch.z,0.138,0.171,1.46,12);

  // A slewing telescopic jib keeps the hoist directly over the cargo.
  const pivot=new T.Vector3(-11.33,0,-5.24);
  const pickup=new T.Vector3(craneX,1.222,centers[0].z+0.564);
  box(fixed,bark,pivot.x,1.63,pivot.z,0.39,4.54,0.393);
  box(fixed,oak,pivot.x,0.21,pivot.z,0.74,0.61,0.71);
  const mast=group(root,pivot.x,0,pivot.z);
  const boom=group(mast),arm=box(boom,oak,0,0,0,1,0.254,0.29);
  const gear=group(mast,0,0,0.26);
  cyl(gear,brass,0,0,0,0.334,0.334,0.148,18).rotation.x=QUARTER;
  for(let i=0;i<10;i++){
    const a=i*0.6283;
    box(gear,brass,0.35*Math.sin(a),0.35*Math.cos(a),0,0.128,0.159,0.145).rotation.z=-a;
  }
  cyl(gear,bark,0,0,0.09,0.141,0.141,0.1,10).rotation.x=QUARTER;
  const telescoping=box(root,honey,pivot.x,4,pivot.z,0.28,1,0.28);
  const cable=cyl(root,ink,0,0,0,0.032,0.032,1,9),claw=group(root);
  const pulley=group(root);
  cyl(pulley,ink,0,0,0,0.188,0.188,0.382).rotation.x=QUARTER;
  cyl(pulley,gold,0,0,0.21,0.101,0.101,0.101).rotation.x=QUARTER;
  cyl(claw,brass,0,0.689,0,0.16,0.19,0.21);
  const fingers=[-1,1].map(sign=>{
    const finger=group(claw,sign*0.092,0.61,0);
    box(finger,brass,sign*0.104,-0.161,0,0.123,0.442,0.165).rotation.z=sign*0.584;
    box(finger,gold,sign*0.211,-0.412,0,0.118,0.259,0.164);
    blob(finger,gold,sign*0.17,-0.556,0,0.094,0.104,0.11,1);
    return finger;
  });
  function hoist(y,turn,open,extend=0){
    const x=pickup.x+(summit.x-pickup.x)*turn,z=pickup.z+(summit.z-pickup.z)*turn;
    const top=4.03+3.77*extend,span=Math.hypot(x-pivot.x,z-pivot.z);
    mast.position.y=top;boom.rotation.y=Math.atan2(pivot.z-z,x-pivot.x);
    arm.position.x=span/2;arm.scale.x=span;
    telescoping.position.y=(3.66+top)/2;telescoping.scale.y=top-3.66;
    gear.rotation.z=turn*5.6-y*1.71;
    pulley.position.set(x,top,z);
    cable.scale.y=top-y-0.72;cable.position.set(x,(top+y+0.72)/2,z);
    claw.position.set(x,y,z);
    fingers.forEach((o,i)=>o.rotation.z=(i?1:-1)*open*0.647);
  }
  function illuminate(u){
    halo.material.opacity=u*0.91;beacon.emissiveIntensity=u*2.49;
    strings.forEach((b,i)=>b.emissiveIntensity=2.1*ease(2.5*u-i*0.46));
  }

  // A separate ridge track carries the gift train in the final shot.
  const ridge=group(root,0,0.81,0);
  box(ridge,bark,6,-0.715,-9.83,34,1.448,1.46);
  board.track(group(ridge,6,0,-9.83),false,true,34);
  batch(ridge);
  const freight=group(ridge);
  const engine=makeRollingStock(K,freight);
  for(const v of engine){
    v.body.position.set(-v.offset,0.54,0);v.body.rotation.y=Math.PI;
    v.axles.forEach((a,j)=>a.position.set(-v.offset+(j?1:-1)*v.half,0.54,0));
  }
  const festival=group(freight);
  function present(parent,x,y,z,size,color){
    box(parent,color,x,y+size/2,z,size,size,size);
    box(parent,gold,x,y+size/2,z,0.128,size+0.023,size+0.023);
    box(parent,gold,x,y+size/2,z,size+0.023,size+0.025,0.128);
    bow(parent,x,y+size,z,0.48);
  }
  present(festival,2.19,0.827,0,0.839,red);
  for(let j=0;j<2;j++){
    const x=4.331+j*2.16;
    plank(festival,j?red:mint,x,0.465,0,1.95,0.354,1.06);
    box(festival,ink,x-1,0.55,0,0.64,0.139,0.128);
    for(const s of [-1,1]){
      present(festival,x+s*0.41,0.841,0,s>0?0.737:0.61,j?mint:slate);
      for(const k of [-1,1])cyl(festival,bark,x+s*0.592,0.54,k*0.478,0.29,0.29,0.16,12).rotation.x=QUARTER;
    }
  }
  batch(festival);
  for(const [x,z,s] of [[5.38,-11.58,0.53],[7.29,-11.11,0.45],[9.29,-11.58,0.58]]){
    blob(surround,snow,x,-0.84,z,2.53,0.69,1.89,1);
    chalet(x,z,s,red,-0.268);
  }
  batch(fixed);batch(surround);
  const village=makeChristmasVillage(K,root,bulbs,present,bow);
  return {...board,...crew,seats,sky,bounce,perch,summit,pickup,hoist,illuminate,scope,ridge,freight,village,present,bow};
}

// The same plaza is seen first through the telescope and again after the lift.
function makeChristmasVillage(K,parent,bulbs,present,bow){
  const {group,box,blob,cyl,material:m,batch,random}=K;
  const root=group(parent,64,0,0);
  const {fixed,surround,tree,chalet,snow,white,mint,red,slate,bark,gold,glow,star}=makeWinterVillage(K,root);
  box(fixed,snow,0,-0.31,3,43,0.59,25);
  const sails=makeWindmill(K,root,-6.52,0,-4.75,0.59);
  const buildings=[];
  for(const [x,z,s,color] of [[-10,-3.54,1.15,red],[-3.32,-6,1.04,slate],[4.68,-4.93,1.25,red],[9.49,-4.52,1.06,mint]]){
    chalet(x,z,s,color);
    const lamps=bulbs();
    for(let i=-5;i<=5;i++)
      blob(fixed,lamps[(i+5)%4],x+i*s*0.344,(3.39-Math.abs(i)*0.32)*s,z+1.565*s,0.094,0.094,0.094,1);
    buildings.push(lamps);
  }
  for(let i=0;i<22;i++)tree(i*1.43-15,-8+random()*0.72,0.75+random()*0.64);
  for(const k of [-1,1])for(let i=0;i<6;i++)tree(k*(8.6+i*1.1),-1.65+random()*3.18,0.8+random()*0.45);
  // The tree and its visitors share a single origin in both chapters.
  const plaza=group(root),fir=group(plaza);
  const garlands=[],green=m('#116044',true);
  cyl(fir,bark,0,0.5,0,0.45,0.51,1,10);
  for(let row=0;row<4;row++){
    const r=2.49-row*0.455,y=0.61+row*1.19;
    cyl(fir,green,0,y+1.21,0,0.042,r,2.42,12);
    cyl(fir,snow,0,y+1.47,0,0.04,r*0.856,2.08,12);
    const colors=bulbs(),halos=[];
    for(let i=0;i<15;i++){
      const a=i*Math.PI/14-Math.PI/2,x=Math.sin(a)*r,z=Math.cos(a)*r;
      const h=y+0.098+0.131*Math.cos(a*8);
      blob(fir,colors[i%4],x,h,z,0.115,0.127,0.115,1);
      if(i%3===1)halos.push(glow(plaza,x,h+0.05,z+0.093,1.54,0,[0xffce55,0xff7961,0x77ffe2,0xffd05d][i%4]));
      if(i%4===2)blob(fir,i%3===0?gold:red,x*0.85,y+0.438,z*0.85,0.171,0.186,0.17,1);
    }
    garlands.push({colors,halos});
  }
  const cap=star(fir,garlands[3].colors[0],0.468);
  cap.position.set(0,6.63,0);cap.rotation.x=-0.15;
  const children=[makeYardRabbit(K,plaza,white,mint,0.79),makeYardRabbit(K,plaza,m('#ffce91'),red,0.755)];
  const baubles=children.map((_,i)=>blob(plaza,i?gold:red,0,0,0,0.163,0.186,0.164,2));
  const mum=makeYardRabbit(K,plaza,white,m('#dd5283'),1.24);
  mum.position.set(3.99,0,1.16);
  const switchBox=group(plaza,3.03,0,1.42);
  box(switchBox,bark,0,0.376,0,0.826,0.752,0.72);
  const handle=group(plaza,3.04,0.722,1.42);
  cyl(handle,gold,0,0.281,0,0.063,0.063,0.58);
  blob(handle,red,0,0.579,0,0.172,0.172,0.172,2);
  const mother=makeFox(K,plaza,false);makeBlueHat(K,mother);
  mother.scale.setScalar(1.29);mother.position.set(-3.12,0,0.832);mother.rotation.y=-0.52;
  const ribbon=group(plaza);bow(ribbon,0,0,0,0.85);
  const {beaver,arm}=makeBeaver(K,plaza);
  const parcel=group(plaza);present(parcel,0,0,0,0.741,mint);
  batch(fixed);batch(surround);batch(fir);
  function update(time,party,clock){
    const step=(t,d)=>ease((time-t)/d);
    const pull=party?step(0.86,0.594):0;
    const cheer=party?step(1.4,0.71):0;
    const decorate=party?1:step(0.26,1.71);
    handle.rotation.z=-0.56+pull*1.32;
    mum.pose(0.56+pull*0.337,0.12*Math.cos(clock*3));
    children.forEach((kid,i)=>{
      const k=i?1:-1;
      const hop=cheer*Math.abs(Math.sin(clock*5.9+i))*0.58;
      kid.position.set(k*(1.52-0.3*decorate),hop,2.55);
      kid.rotation.y=k*(0.04-1.28*(1-cheer));
      kid.pose(0.3+0.81*decorate,0.12*Math.cos(clock*4+i));
      baubles[i].position.set(k*(1.29-0.35*decorate),0.67+0.49*decorate,2.39-0.44*decorate);
    });
    const tie=party?1:step(1.72,1.46);
    mother.pose({look:0.18,bow:0.07+cheer*0.35,reach:0.15+tie*0.34,wag:0.26*Math.sin(clock*5)});
    ribbon.position.set(-2.64+tie*0.559,0.94+0.217*tie,0.97);
    const carry=party?1:step(2.79,1.99);
    beaver.position.set(-6.53+2.45*carry,0.04*Math.abs(Math.sin(clock*7)),2.29);
    beaver.rotation.y=1.12-0.98*carry;arm.rotation.z=-0.74;
    parcel.position.set(beaver.position.x+0.692,0.45*(1-ease((carry-0.71)/0.29)),2.614);
    sails.rotation.z=clock*0.22;
    garlands.forEach(({colors,halos},i)=>{
      const u=party?step(1.31+i*0.457,0.55):0;
      colors.forEach(b=>b.emissiveIntensity=u*2.53);
      halos.forEach(h=>h.material.opacity=u*0.83);
    });
    buildings.forEach((row,j)=>row.forEach(b=>b.emissiveIntensity=party?step(3.25+j*0.38,0.54)*2.8:0));
  }
  root.visible=false;
  return {root,plaza,update,mother,mum,children,baubles,switchBox,handle};
}
