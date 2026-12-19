'use strict';

function snowStory(board,camera,vehicles,fox,seat){
  const {lamp,card,bubble,think,owl,wing,bird,wings,scarf,fringes,sill,mom,squirrel,nut,door,smoke,windows}=board;
  const V=THREE.Vector3;
  const porch=new V(8.79,0.26,-1.34), doorstep=new V(9.19,0.26,-1.79);
  const nest=new V(9.91,3.87,-3.95);
  const perch=new V(1.59,2.55,-9.14), post=new V(-1.15,0.26,1.07);
  const waiting=new V(-4.16,0.26,1.02),lampBase=new V(-4.84,0.26,1.12);
  const meet=new V(-3.51,0.26,1.02);
  const landing=new V(-2.68,0.26,1.02);
  const watch=new V(-0.86,1.16,-8.14);
  const home=new V(8.23,1.25,-2.44);
  const scarfSpot=new V(9.12,0.32,-1.15);
  const lift=(p,a)=>{p.y+=a;return p;};
  const step=(t,start,duration)=>ease((t-start)/duration);
  function jump(actor,from,to,u,height){
    actor.position.lerpVectors(from,to,u);
    lift(actor.position,height*Math.sin(u*Math.PI));
  }
  function fly(from,to,u){
    jump(bird,from,to,u,2.13);
    bird.rotation.y=Math.atan2(to.z-from.z,from.x-to.x);
  }
  function carPoint(index,x,y,z){
    const car=vehicles[index].body;
    return new V(x,y,z).applyQuaternion(car.quaternion).add(car.position);
  }
  return function pose(phase,t,leg,time,companion,helper,fromTunnel){
    const intro=phase==='footprints', owlStop=phase==='lookout', reunion=phase==='reunion';
    const leaving=phase==='yardDusk';
    const ending=phase==='homecoming'||phase==='snowWon'||leaving;
    const end=phase==='snowWon'||leaving?8.24:t;
    const family=leg===2||ending;
    const wave=Math.sin(time*8);
    const cubSeat=family||companion?carPoint(1,-0.35,0.3,-0.16):seat;
    const momSeat=carPoint(1,0.37,0.3,0.14);
    const passenger=carPoint(1,0.41,0.34,0.17);
    const roof=carPoint(0,-0.68,1.69,0);
    fox.position.copy(cubSeat);
    fox.rotation.set(0,-1.13,0);
    fox.pose({wag:0.18*wave});
    mom.visible=family||reunion;
    mom.position.copy(momSeat);
    mom.rotation.set(0,-1.84,0);
    mom.pose({wag:0.14*wave,tailTurn:1.28});
    squirrel.visible=companion;
    squirrel.position.copy(family?roof:passenger);
    squirrel.rotation.y=-1.84;
    squirrel.pose(-0.43,0,0,0.16*wave);
    owl.rotation.y=-0.22;
    wing.rotation.set(0,0,1.27);
    card.visible=bubble.visible=false;
    lamp.visible=leg>0;
    lamp.scale.setScalar(0.86);
    lamp.position.copy(lampBase);
    if(leg===1){
      mom.visible=true;
      mom.position.copy(waiting);
      mom.rotation.y=-0.83;
      mom.pose({reach:0.59+0.49*wave,wag:0.39*wave});
    }
    bird.rotation.set(0,0.66,0);
    bird.position.copy(leg===0?perch:leg===1?post:nest);
    let flying=false;
    scarf.position.copy(scarfSpot);
    fringes.rotation.z=Math.PI/2;
    scarf.rotation.set(0,-0.09,0);
    scarf.scale.setScalar(0.7);
    door.rotation.y=0;
    nut.visible=false;
    windows.emissiveIntensity=0;
    smoke.forEach(p=>{p.visible=false;});
    let zoom=1,focus;
    if(phase==='snowArrival'){
      const u=step(t,0.09,1.82);
      fly(new V(6.87,2.11,3.46),new V(8.03,0.26,-1.56),u);
      bird.rotation.y+=2.0*step(t,1.48,0.48);
      flying=u<1;
      scarf.position.copy(bird.position).add(new V(0.14,0.33,-0.5));
      scarf.position.lerp(scarfSpot,step(t,1.65,0.39));
      focus=new V(6.75,1.03,1.2).lerp(home,step(t,0.19,2.19));
      zoom=1.84+0.22*step(t,0.64,1.88);
    }else if(intro){
      const exit=step(t,0.26,1.06),enter=step(t,4.59,1.02);
      const open=step(t,1.24,0.58)*(1-step(t,3.31,0.55));
      const seek=step(t,1.28,0.71)*(1-step(t,3.61,0.74));
      door.rotation.y=1.38*open;
      const p=porch.clone().lerp(doorstep,seek);
      if(enter>0)jump(fox,p,cubSeat,enter,1.16);
      else jump(fox,cubSeat,p,exit,1.08);
      fox.rotation.y=-1.13+2.31*exit-3.56*step(t,2.36,1.04)+1.25*enter;
      fox.pose({reach:open*1.41-1.05,look:0.42*Math.sin(t*6)*seek,droop:0.83*step(t,2.13,0.43)*(1-step(t,3.94,0.63))});
      think(camera,fox,'mom',-2.44,2.11,step(t,2.04,0.41)*(1-step(t,4.08,0.46)));
      const u=step(t,3.51,2.96);
      fly(new V(8.03,0.26,-1.56),perch,u);
      flying=u>0&&u<1;
      focus=home.clone().lerp(new V(6.41,1,-6.07),step(t,3.99,1.68));
      zoom=1+1.06*(fromTunnel?1:step(t,0,0.68))*(1-step(t,4.75,2.08));
    }else if(owlStop){
      // The owl recognises the portrait, turns, then holds its wing towards the far shore.
      const point=step(t,1.18,0.58)*(1-step(t,4.97,0.74));
      owl.rotation.y=-0.22-0.37*point;
      wing.rotation.z=1.27-1.32*point;
      wing.rotation.y=0.81*point;
      think(camera,owl,'mom',-2.44,1.63,step(t,1.08,0.34)*(1-step(t,2.79,0.34)));
      fox.rotation.y=-1.13-1.28*step(t,0,0.86)+1.19*step(t,1.36,0.69);
      fox.pose({bow:0.26*point,reach:0.91*point-0.3});
      const take=step(t,1.64,1.05),flight=step(t,2.81,4.51);
      const hand=cubSeat.clone().add(new V(1.03,1.12,0.16));
      const pickup=hand.clone().add(new V(0.93,-0.13,-0.36));
      const show=new V(-1.61,1.92,3.37);
      jump(bird,perch,pickup,take,0.39);
      if(flight>0)jump(bird,pickup,show,flight,1.12);
      bird.position.x-=1.98*Math.sin(flight*Math.PI);
      bird.rotation.y=0.66+0.28*Math.sin(flight*Math.PI);
      const settle=step(t,8.73,1.62);
      if(settle>0)jump(bird,show,post,settle,0.96);
      flying=(take>0&&flight<1)||settle>0&&settle<1;
      const size=step(t,0.47,0.51)*(1-step(t,8.37,0.44));
      card.visible=size>0;
      card.scale.setScalar(size*(0.307+0.024*step(t,5.31,1.22)));
      card.quaternion.copy(camera.quaternion);
      card.rotateZ(0.12+0.11*Math.sin(8*t)*Math.sin(flight*Math.PI));
      const beak=new V(-0.61,0.56,0).applyQuaternion(bird.quaternion).add(bird.position);
      card.position.copy(hand).lerp(beak,step(t,2.31,0.33));
      card.position.add(new V(-1.55*card.scale.x*step(t,1.65,0.97),-2.15*card.scale.x,0.17).applyQuaternion(card.quaternion));

      // Mum is already searching when the messenger arrives. Follow her paw prints.
      const walking=step(t,3.28,2.82),found=step(t,6.99,0.65);
      const walkToStop=step(t,8.92,1.59);
      mom.visible=t>3.11;
      mom.position.set(-6.32+1.86*walking,0.018,3.67+0.15*Math.sin(walking*Math.PI));
      mom.position.lerp(waiting,walkToStop);
      mom.position.y+=0.11*Math.abs(Math.sin((walking+walkToStop)*4*Math.PI))+0.31*Math.sin(walkToStop*Math.PI);
      mom.rotation.y=-1.17+0.98*found+1.14*Math.sin(walkToStop*Math.PI)-0.64*walkToStop;
      mom.pose({look:0.82*Math.sin(t*5)*(1-found),droop:0.71*(1-found),
        bow:-0.19+0.37*found,wag:0.72*found*wave,reach:0.26+0.28*found});
      const thought=step(t,4.82,0.4)*(1-step(t,7.02,0.37));
      think(camera,mom,'cub',-1.84,2.26,thought);
      think(camera,mom,'heart',-1.79,2.2,step(t,7.52,0.31)*(1-step(t,8.77,0.34)));
      const putDown=step(t,10.09,0.55);
      lamp.visible=mom.visible;
      lamp.position.set(0.31,0,0).applyQuaternion(mom.paw.quaternion).add(mom.paw.position)
        .multiplyScalar(mom.scale.x).applyQuaternion(mom.quaternion).add(mom.position);
      lamp.position.y-=0.71;
      lamp.position.lerp(lampBase,putDown);
      const cross=step(t,2.91,2.54);
      focus=watch.clone().lerp(new V(-4.38,1.17,3.38),cross);
      focus.lerp(bird.position,0.51*Math.sin(cross*Math.PI));
      focus.lerp(new V(-3.98,1.14,1.03),walkToStop);
      zoom=1+1.09*step(t,0,0.64)-0.42*Math.sin(cross*Math.PI)+0.03*cross;
      // Leave space for the bird above the lantern as the camera reaches the bank.
      const wide=step(t,4.13,1.12)*(1-step(t,5.33,1.17));
      focus.y+=1.25*wide;
      zoom=1+(zoom-1-0.32*wide)*(1-step(t,9.75,1.34));
    }else if(reunion){
      const out=step(t,0.19,1.64), pup=step(t,1.18,0.93);
      const embrace=step(t,2.05,0.41)*(1-step(t,3.64,0.54));
      const boardMom=step(t,4.32,1.19),boardFox=step(t,4.98,1.08);
      jump(mom,waiting,meet,out,0.33);
      if(boardMom>0)jump(mom,meet,momSeat,boardMom,1.23);
      mom.position.x+=0.094*embrace;
      mom.rotation.y=-0.54-1.3*boardMom;
      mom.pose({reach:1.18*embrace-0.92,bow:-0.36*embrace,wag:0.62*wave,tailTurn:1.28*boardMom});
      jump(fox,cubSeat,landing,pup,0.83);
      if(boardFox>0)jump(fox,landing,carPoint(1,-0.35,0.3,-0.16),boardFox,1.07);
      fox.position.x-=0.13*embrace;
      fox.rotation.y=-1.13-1.48*(1-boardFox);
      fox.pose({reach:1.37*embrace-0.85,bow:0.29*embrace,wag:0.71*wave});
      jump(squirrel,passenger,roof,step(t,3.54,0.81),1.24);
      const flight=step(t,3.28,2.94);
      fly(post,nest,flight);
      flying=flight>0&&flight<1;
      focus=new V(-3.09,1,1.18);
      zoom=1+1.61*step(t,0,1.22)*(1-step(t,4.46,1.84));
    }else if(ending){
      const a=step(end,0.56,1.03),b=step(end,1.16,1.19),wrap=step(end,2.57,1.04);
      const cuddle=step(end,3.27,0.61)*(1-step(end,4.49,0.87));
      const p=new V(8.55,0.26,-1.27);
      jump(fox,cubSeat,p,a,1.13);
      // Swing out past the roof before turning towards the porch.
      jump(mom,momSeat,new V(9.58,0.26,-1.75),b,1.51);
      mom.position.x+=0.84*b*Math.sin(b*Math.PI);
      mom.position.z+=1.02*Math.sin(b*Math.PI)**0.67;
      fox.rotation.y=-1.13+0.84*a-0.67*step(end,4.21,0.93);
      mom.rotation.y=-1.84-0.81*b+0.69*step(end,4.21,0.93);
      // Open the arm out to the side before waving, clear of the scarf.
      const waveHello=step(end,3.71,0.64);
      fox.pose({bow:0.23*cuddle,wag:0.65*wave,reach:-1.2+waveHello*(1.02+0.55*wave)});
      fox.paw.rotation.y=-1.16*step(end,2.02,0.51);
      mom.pose({reach:-1.05+1.28*cuddle,bow:-0.29*cuddle,wag:0.21*wave,tailTurn:1.28-2.72*step(end,1.62,0.53)});
      const raise=step(end,2.57,0.58);
      scarf.position.lerp(p,step(end,2.97,0.64));
      scarf.position.y=scarfSpot.y+0.66*raise;
      scarf.scale.setScalar(0.7+0.3*wrap);
      fringes.rotation.z=Math.PI/2*(1-raise);
      scarf.rotation.y+=wrap*(fox.rotation.y-scarf.rotation.y);

      // Jump around the eaves, then land sideways with the tail along the wall.
      const hop=step(end,2.08,1.42);
      jump(squirrel,roof,sill,hop,1.27);
      squirrel.position.x-=0.67*hop*Math.sin(hop*Math.PI);
      squirrel.position.z+=1.38*Math.sin(hop*Math.PI)**0.75;
      squirrel.rotation.y+=1.78*hop;
      squirrel.pose(-0.43,-1.10*hop,0,0.16*wave);
      nut.visible=companion&&end>3.51;
      nut.position.copy(squirrel.position).add(new V(0.25,0.35,0.17));
      nut.position.y+=0.041*wave;
      windows.emissiveIntensity=1.67*step(end,3.27,1.19);
      smoke.forEach((p,i)=>{
        const u=((time-3.46)*0.24+i/5)%1;
        p.visible=end>3.46+i*0.24;
        p.position.set(10.14+0.91*u,3.88+1.91*u,-4.12);
        p.scale.setScalar(Math.max(0.01,0.32*Math.sin(u*Math.PI)));
      });
      focus=home;
      zoom=1+1.12*step(end,0,1.68)-0.77*step(end,5,2.72);
      if(leaving){
        // Pan from the chimney to the treetops. The bird only brings news after the storm.
        const pan=step(t,0,1.68);
        focus=home.clone().lerp(new V(6.71,1.43,-9.52),pan);
        zoom=1.35-0.31*pan;
      }
    }else if(helper){
      const {age,slot}=helper;
      const actor=companion?squirrel:bird;
      const away=step(age,0,1.37)*(1-step(age,3.52,1.38));
      const tap=Math.max(0,Math.sin((age-1.37)*8.1))*away;
      const dest=new V(slot.center.x-0.41,0.24,slot.center.z-0.44);
      if(companion){
        const run=away;
        const hopToSnow=step(run,0,0.22);
        actor.position.lerp(new V(0.95,0.02,-8.26),hopToSnow);
        actor.position.lerp(dest,step(run,0.22,1));
        actor.position.y+=0.78*Math.sin(hopToSnow*Math.PI)+0.17*Math.abs(Math.sin(5*run*Math.PI));
      }else jump(actor,actor.position.clone(),dest,away,2.73);
      if(companion){
        actor.rotation.y=-1.84+1.15*away;
        actor.pose(-0.52-0.86*tap,0,-0.36*tap,0.28*wave);
      }else{
        bird.rotation.y=2.39;
        bird.rotation.z=tap*0.87;
        flying=away>0&&away<1;
      }
      slot.piece.body.position.y=0.14*tap;
    }
    wings.forEach((w,i)=>{w.rotation.x=(i?1:-1)*(flying?0.98*Math.sin(17*time):1.22);});
    storyFocus(camera,focus,zoom);
  };
}
