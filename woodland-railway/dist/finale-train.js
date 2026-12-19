'use strict';

// Start with the wheel-aligned poses. Move the engine, then rebuild each
// coupling in polar coordinates so a half-turn never folds the train in two.
function flyChristmasTrain(cars,t){
  const lift=ease((t-0.24)/1.32),turn=ease((t-1.5)/1.61);
  const across=ease((t-1.8)/1.46),forward=ease((t-1.5)/1.72);
  const drop=ease((t-2.51)/0.98);
  const small=0.38+0.11*ease((lift-0.44)/0.56),scale=small+(1-small)*forward;
  const startX=1.32+2.6*small;
  // The station straddles the +/- pi boundary. Turn every car clockwise.
  const heading=a=>(a>0?a-2*Math.PI:a)*turn;
  let prevX,prevZ;
  cars.forEach((car,j)=>{
    const p=car.position,{x,z}=p;
    if(!j){
      p.x=startX+(x-startX)*across;
      p.z=-6.08+(z+6.08)*forward;
      p.y=0.78+2.99*lift+0.58*Math.sin(Math.PI*forward)+(p.y-3.77)*drop;
    }else{
      const front=cars[j-1].position;
      const angle=heading(Math.atan2(z-prevZ,prevX-x));
      const distance=scale*(1.8+(Math.hypot(prevX-x,z-prevZ)-1.8)*turn);
      p.x=front.x-distance*Math.cos(angle);
      p.z=front.z+distance*Math.sin(angle);
      p.y=front.y;
    }
    car.scale.setScalar(scale);
    car.rotation.y=heading(car.rotation.y);
    prevX=x;prevZ=z;
  });
}

function makeChristmasExpress(K,root,v){
  const {group,box,plank,blob,cyl,mesh,batch,material:m}=K;
  const {snow,ink,red,lit,warm,mint,honey,glow}=v;
  const wine=m('#941628',true),brass=new THREE.MeshStandardMaterial({color:0xffb831,metalness:0.26,roughness:0.31,emissive:0x542200});
  const ordinary=group(root),[little,extra]=makeRollingStock(K,ordinary);
  for(const o of [extra.body,...extra.axles])ordinary.remove(o);
  little.body.position.y=0.285;
  const cars=[],wheels=[],rods=[],links=[];
  for(let j=0;j<4;j++){
    const car=group(root),body=group(car),paint=[wine,mint,wine,mint][j],half=j?0.42:0.56;
    cars.push(car);
    plank(body,paint,0,0.33,0,j?1.36:1.96,0.18,0.97);
    plank(body,brass,0,0.51,0,j?1.36:1.96,0.061,0.98);
    for(const s of [-1,1]){
      for(const x of [-half,half]){
        const axle=group(car,x,0.272,s*0.395);
        for(const [r,z,mat] of [[0.271,0,ink],[0.236,0.055,brass],[0.178,0.079,wine],[0.069,0.099,brass]])
          cyl(axle,mat,0,0,z*s,r,r,z?0.035:0.11,20).rotation.x=QUARTER;
        for(let n=0;n<4;n++)box(axle,brass,0,0,s*0.097,0.34,0.024,0.015).rotation.z=n*Math.PI/4;
        batch(axle);wheels.push(axle);
      }
      if(!j)rods.push(box(car,brass,0,0.25,s*0.543,1.24,0.069,0.044));
      else{
        box(body,paint,0,0.67,s*0.44,1.34,0.26,0.081);
        box(body,brass,0,0.818,s*0.44,1.35,0.065,0.108);
        box(body,paint,s*0.628,0.69,0,0.085,0.29,0.86);
        for(let i=-2;i<=2;i++)blob(body,i%2?lit:warm,i*0.247,0.67,s*0.494,0.055,0.055,0.05,1);
      }
    }
    if(!j){
      cyl(body,wine,0.39,0.89,0,0.356,0.356,1.11,32).rotation.z=QUARTER;
      for(const x of [-0.11,0.15,0.67,0.93])cyl(body,brass,x,0.89,0,0.375,0.375,0.065,28).rotation.z=QUARTER;
      for(const [y,r,h,mat] of [[1.34,0.14,0.31,ink],[1.52,0.192,0.15,brass],[1.61,0.211,0.051,wine]])
        cyl(body,mat,0.655,y,0,r,r,h,20);
      blob(body,brass,0.056,1.23,0,0.15,0.16,0.15,2);
      for(const s of [-1,1])for(const x of [-0.922,-0.185])cyl(body,brass,x,1.02,s*0.416,0.043,0.047,0.89);
      plank(body,wine,-0.545,1.456,0,1.074,0.109,1.14);
      plank(body,snow,-0.545,1.57,0,1,0.091,1.09);
      for(let i=0;i<18;i++){
        const a=i*Math.PI/9;
        blob(body,i%3?mint:red,1,0.91+0.289*Math.cos(a),0.289*Math.sin(a),0.078,0.078,0.078,1);
      }
      for(const s of [-1,1])blob(body,red,1.04,0.61,s*0.08,0.076,0.096,0.09,1);
      cyl(body,lit,1.037,0.91,0,0.164,0.164,0.119,20).rotation.z=QUARTER;
      glow(car,1.16,0.928,0,1.28,0.69);
    }else links.push(box(root,brass,0,0,0,1,1,1));
    batch(body);
  }
  const steam=Array.from({length:11},(_,i)=>i%2?v.star(root,warm,0.112):blob(root,snow,0,0,0,0.14,0.154,0.17,1));
  const actors=group(root),cub=makeFox(K,actors,false),mom=makeFox(K,actors,false),squirrel=makeSquirrel(K,actors);
  makeBlueHat(K,mom);makeRedScarf(K,cub,red,snow).scarf.position.y=0.72;
  const kids=[makeYardRabbit(K,actors,snow,mint,1),makeYardRabbit(K,actors,m('#ffce91'),red,1)];
  const rabbitMom=makeYardRabbit(K,actors,snow,m('#dd5283'),1);
  const {beaver,arm}=makeBeaver(K,actors);
  const card=makeFamilyCard(K,actors);
  const {bird,wings}=makeMessenger(K,actors,snow,honey,ink);
  // Each passenger keeps the same model from the plaza to the carriage and portrait.
  // Seat coordinates are local to the carriage, with the rabbit children slightly in front.
  const passengers=[
    {actor:cub,      home:[-0.91,-5.31],seat:[0,-0.56,0,0.474],    row:-0.56,size:1.01,face:-QUARTER},
    {actor:mom,      home:[3.58,-5.31], seat:[1,-0.246,0.052,0.565],row:0.62,size:1.19,face:-QUARTER},
    {actor:squirrel, home:[-4.1,-2.42], seat:[1,0.297,0.079,0.445],row:2.08,size:0.91,face:-QUARTER},
    {actor:rabbitMom,home:[-7.96,-3.28],seat:[2,0,-0.118,0.541],  row:-2.79,size:1.24},
    {actor:kids[0],  home:[-6.53,-3.06],seat:[2,0.405,0.101,0.38],row:-1.61,size:0.867},
    {actor:kids[1],  home:[-9.26,-3.38],seat:[2,-0.405,0.101,0.37],row:-3.96,size:0.824},
    {actor:beaver,   home:[5.51,-5.42], seat:[3,0,0.043,0.624],   row:3.62,size:1}
  ];
  const perch=new THREE.Vector3(),landing=new THREE.Vector3();
  function flyBird(path,d,phase,t,clock,progress,missing){
    const photo=phase==='finalPhoto'||phase==='finalWon';
    const end=phase==='finalWon'?10:t;
    const open=phase==='finalOpen',ride=phase==='finalParade';
    const flap=Math.sin(clock*13);
    let flight=1;
    const hint=missing?Math.sin(Math.PI*clamp(t/2.25))**2:0;
    bird.rotation.y=0.67;
    bird.scale.setScalar(0.84);
    bird.position.set(-4.05+11.25*hint,2.14+Math.sin(clock*3)*0.17+1.65*Math.sin(hint*Math.PI),0.88-3.98*hint);
    if(phase==='finalIntro')bird.position.x=-4.05-1.8*(1-ease(t/3));
    if(open||ride||photo||phase==='finalWhistle'){
      const engine=cars[0];
      perch.set(-0.54,1.69,0).applyQuaternion(engine.quaternion).add(engine.position);
      const p=path.sample(d-3.12);
      // Climb over the two hanging bells and the snow on top of the tunnel.
      const obstacle=Math.min(Math.hypot(p.x+7,p.z+5.35),Math.hypot(p.x-8,p.z+4.25));
      const height=2.39+0.14*Math.sin(clock*4)+1.97*ease((4.2-obstacle)/2.91)+1.06*ease((p.x-8.1)/2.3);
      landing.set(p.x,height,p.z-0.32);
      // Leave the landing bend clear until the last wagon is on the rails.
      if(open)bird.position.x+=2.75*ease((t-1.57)/0.92);
      const follow=open?ease((t-3.49)/2.46):1;
      const settle=photo?1:ride?ease((progress-0.943)/0.054):0;
      bird.position.lerp(landing,follow).lerp(perch,settle);
      bird.position.y+=1.12*Math.sin(Math.PI*follow)+0.72*Math.sin(Math.PI*settle);
      const heading=p.angle+Math.PI-0.22;
      if(ride)bird.rotation.y+=Math.atan2(Math.sin(heading-0.67),Math.cos(heading-0.67))*ease(t/1.2)*(1-settle);
      flight=1-settle;
      if(photo){
        const join=ease((end-3.07)/1.78);
        bird.position.lerp(landing.set(1.43,0.03,7.95),join);
        flight=Math.sin(join*Math.PI);
        bird.position.y+=2.22*flight;
        bird.rotation.y=0.67+join*0.18;
        bird.scale.setScalar(0.84+0.23*join);
      }
    }
    wings.forEach((o,j)=>o.rotation.x=(j?1:-1)*(flight*flap*0.65+(1-flight)*0.54));
  }
  function put(o,p,y){
    o.position.set(p.x,y,p.z);o.rotation.y=p.angle;
  }
  function draw({path,d,phase,t,clock,free,golden,progress,missing,demo}){
    const open=phase==='finalOpen',photo=phase==='finalPhoto'||phase==='finalWon',intro=phase==='finalIntro';
    const parade=phase==='finalParade',ride=parade||phase==='finalWhistle';
    const replace=open?ease((t-1.5)/1.55):1;
    ordinary.visible=!golden||open&&replace<1;
    ordinary.scale.setScalar(0.77*(open?1-replace:1));
    // Use the wheel contacts to place the chassis on tight bends.
    function onTrack(vehicle,at,half){
      const a=path.sample(at-half),b=path.sample(at+half);
      vehicle.position.set((a.x+b.x)/2,0.271,(a.z+b.z)/2);
      vehicle.rotation.y=Math.atan2(a.z-b.z,b.x-a.x);
    }
    onTrack(ordinary,d,0.55);
    little.axles.forEach((axle,j)=>{
      axle.position.set(j?0.72:-0.72,0.285,0);axle.rotation.z=-d/0.22;
    });
    const offsets=[0,2.23,4,5.77];
    cars.forEach((car,j)=>{
      car.visible=golden&&(!free||!j);
      if(!car.visible)return;
      onTrack(car,d-offsets[j],j?0.42:0.56);
      car.scale.setScalar(1);
    });
    if(open)flyChristmasTrain(cars,t);
    links.forEach((link,i)=>{
      link.visible=golden&&!free;
      if(!link.visible)return;
      const a=cars[i].position,b=cars[i+1].position,scale=cars[i].scale.x;
      link.position.copy(a).lerp(b,0.5);link.position.y+=0.39*scale;
      link.scale.set(a.distanceTo(b),0.089*scale,0.091*scale);link.rotation.y=Math.atan2(b.z-a.z,a.x-b.x);
    });
    wheels.forEach(w=>w.rotation.z=-d/0.271);
    rods.forEach(o=>{o.position.x=0.13*Math.cos(d/0.271);o.position.y=0.271-0.13*Math.sin(d/0.271);});
    steam.forEach((o,i)=>{
      o.visible=parade&&progress<0.944||phase==='finalWhistle'||free&&golden&&phase==='boxRun';
      if(!o.visible)return;
      const age=(clock*0.82+i/steam.length)%1,q=path.sample(d+0.65-age*(parade?2.48:0.48));
      put(o,q,1.86+age*1.55);o.rotation.set(-0.35,0,age*4);
      o.scale.setScalar(Math.sin(age*Math.PI)*(i%2?1.23:0.145));
    });
    actors.visible=!free;
    if(free)return;
    const end=phase==='finalWon'?10:t,hug=photo?ease((end-1.6)/1.51):0;
    const greet=parade?1-ease(t/2.73)+ease((progress-0.88)/0.11):1;
    passengers.forEach(({actor:o,home:[x,z],seat:[seat,u,w,scale],row,size,face=0},i)=>{
      const car=cars[seat];
      const board=open?ease((t-3.52-i*0.26)/1.26):ride||photo?1:0;
      const leave=photo?ease((end-i*0.087)/1.12):0;
      const hop=Math.sin(board*Math.PI)+Math.sin(leave*Math.PI);
      const jump=intro?Math.max(0,Math.sin((t-i)*4))*0.17:0;
      o.position.set(x,jump,z);
      landing.set(u,0.582,seat===2?w*(1-greet)+u*0.21*greet:w).applyQuaternion(car.quaternion).add(car.position);
      o.position.lerp(landing,board);
      landing.set(row+(o===cub?0.205:o===mom?-0.153:0)*hug,0,o===rabbitMom?6.98:7.18);
      o.position.lerp(landing,leave);
      o.position.y+=hop*2.98;
      let angle=face+(x>1?-0.47:0.47);
      if(o===cub&&intro)angle=0.68-1.78*ease((t-5)/1.86);
      const turn=seat===2?2.25:3.17;
      const seated=car.rotation.y+(o===cub?-0.12:face+0.12+turn*greet);
      o.rotation.y=angle+(seated-angle)*board+(face+(o===cub?0.37:o===mom?-0.38:0)-seated)*leave;
      o.scale.setScalar(size+(scale-size)*board*(1-leave));
    });
    cub.pose({look:ride?0.81*greet:0,wag:0.2*Math.sin(clock*3),reach:intro?0.4:photo?0.19:-0.89,hug,bow:intro?0.15*Math.sin(t*6):0,tailTurn:0.73});
    mom.pose({wag:0.18*Math.sin(clock*1.72),hug,reach:photo?0.27:-0.95,tailTurn:photo?-0.72:0.95});
    kids.forEach((kid,i)=>kid.pose(i===0&&missing?1.27:0,0.08*Math.sin(clock*3+i),missing||photo?1:0.3));
    rabbitMom.pose(ride?0.19:0.75+0.27*Math.sin(clock*3.5),0.064*Math.sin(clock*3),photo?0.31:1.12);
    arm.rotation.z=0.44*Math.sin(clock*3);
    squirrel.pose(-0.57,0,0,0.09*Math.sin(clock*4));
    if(demo>=0){
      squirrel.position.set(-3.64,0,4.34);squirrel.rotation.y=-0.37;
      squirrel.pose(0.81,0,0.21);
    }
    card.visible=photo&&end>1.19&&end<3.47;
    card.position.set(0,0.68,7.94);card.rotation.x=-0.35;
    card.scale.setScalar(0.29*ease((end-1.2)/0.59)*(1-ease((end-2.46)/0.97)));
    flyBird(path,d,phase,t,clock,progress,missing);
  }
  return {draw,ordinary,cars};
}
