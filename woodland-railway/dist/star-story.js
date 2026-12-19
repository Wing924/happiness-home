'use strict';

function createStarStory({world,canvas,fox,vehicles,focus,blend,boardView,train,fly,change,ready,mark}){
  const {seats,turnout,joint,perch,pickup,summit,scope,hoist,bounce,illuminate,
    ridge,freight,village,gift,scarf,squirrel,light,marker,tray}=world;
  const mask=document.getElementById('scope');
  const V=THREE.Vector3,step=(time,at,duration)=>ease((time-at)/duration);
  const {centers,bumperX,editable}=starRail;
  const bell=new V(bumperX+0.12,1.305,centers[9].z);
  const starTop=summit.clone().add(new V(0,0.77,0));
  const lens=new V(-10.91,4.84,-7.62);
  const home=[-11.85,2.1,-6.46,4.46,0.74];
  const liftView=[-10.72,2.36,-6.32,4.29,0.73];
  const finishView=[-9.58,1.92,-7.13,6.06,0.74];
  const start=-1.68;
  let distance,backwards,lever,leverAngle,teaching,ringing,failed,returnFrom;
  function reset(){
    distance=start;backwards=false;lever=teaching=0;failed=ringing=false;
    mask.hidden=true;village.root.visible=ridge.visible=false;
    tray.visible=gift.visible=true;
    gift.scale.setScalar(1);
    joint.visible=marker.visible=false;
    delete canvas.dataset.helper;
    for(const {pin,halo} of seats){pin.visible=true;halo.material.opacity=0;}
    turnout.set(0);bounce(0,0);illuminate(0);hoist(2.28,0,1);
    scope.rotation.z=-0.92;
    focus(...boardView);
  }
  function showSwitch(){teaching=1;}
  function play(dt,clock,quiet,selected,drag,tiles,trip){
    const held=(drag?.piece||selected)?.type===starRail.fork;
    for(const {i,pin,halo} of seats){
      pin.visible=tiles[i]===-1;
      halo.material.opacity=held?0.73+0.26*Math.sin(clock*6):0.07;
    }
    joint.visible=!trip.bump&&!trip.direct;
    joint.scale.setScalar(1+0.16*Math.sin(clock*6));
    teaching=Math.max(0,teaching-dt);
    turnout.set(teaching?Math.sin(Math.PI*teaching):0);
    if(quiet<19){
      fly(perch,perch,0,0);bounce(0,0);ringing=false;
      return;
    }
    const a=(quiet-19)%27;
    const press=step(a,2.72,0.29)*(1-step(a,3.01,0.29));
    const pad=bell.clone();pad.x+=press*0.68;
    if(a<2.72)fly(perch,pad,step(a,0,2.72),4.12);
    else if(a<3.04)fly(pad,pad,0,0);
    else if(a<6.2)fly(pad,perch,step(a,3.04,3.16),5.53);
    else fly(perch,perch,0,0);
    if(a>2.76&&a<3.53&&!ringing){soundtrack.effect('spring');ringing=true;}
    if(a>6.2)ringing=false;
    bounce(press,sway(a-2.85));
    if(a<6.2)canvas.dataset.helper='buffer';
    else delete canvas.dataset.helper;
  }
  function sway(age){return age<0?0:Math.sin(age*16)*Math.exp(-age*2.38)*0.94;}
  function depart(trip){
    distance=start;backwards=false;failed=false;
    bounce(0,0);joint.visible=false;
    leverAngle=lever=trip.points?.side===1?1:0;turnout.set(lever);
    for(const seat of seats)seat.halo.material.opacity=0;
    change('starRide','沿木轨出发。');
  }
  function done(){
    change('starWon','第一颗星亮起来了！山下的朋友们也点亮了圣诞树。');
  }
  function skip(phase){
    if(['starIntro','starBack','starMiss','starGap','starRetry'].includes(phase))ready();
    else if(phase==='starLift')done();
    else return false;
    return true;
  }
  function plaza(t,party,clock){
    village.root.visible=true;village.update(t,party,clock);
    if(party){
      blend([67.76,1.04,1.31,2.39,0.69],[64,2.28,-0.36,5.32,0.68],step(t,0.67,2.1));
      if(t>2.77)blend([64,2.28,-0.36,5.32,0.68],[64,2.25,-0.62,9.04,0.62],step(t,2.77,2.81));
    }else{
      const shots=[[64,1.09,2.2,2.73,0.76],[60.93,1.31,1.28,2.71,0.75],
        [59.25,1.08,2.46,2.69,0.72],[64,2.54,0,6.65,0.8],[67.39,1.01,1.26,2.53,0.78]];
      const k=t<1.65?0:t<3.15?1:t<4.84?2:3;
      blend(shots[k],shots[k+1],step(t,[1.13,2.71,4.23,6.19][k],[0.52,0.44,0.61,0.78][k]));
    }
  }
  function intro(t,clock,trip){
    const d=start-19.2*(1-step(t,0,4.77));
    train(d,s=>{
      const p=trip.sample(s);
      if(s< -16){p.x=-26.25+(s+16)*Math.cos(0.167);p.y=(s+16)*Math.sin(0.167);}
      return p;
    });
    const from=[d-11.18,1.19+Math.min(0,d+16)*0.165,5.65,4.01,0.67];
    const watch=[-11.59,3.51,-7.22,2.21,0.81];
    const ride=[-12.61,1.29,5.65,3.42,0.56];
    const approach=step(t,3.48,2.01);
    const through=t>=7.13&&t<14.81;
    mask.hidden=!through;
    if(through)plaza(t-7.13,false,clock);
    else if(t<5.49)blend(from,home.map((v,i)=>i===3?v+4*Math.sin(Math.PI*approach):v),approach);
    else if(t<7.13)blend(home,watch,step(t,5.86,1.27));
    else if(t<17.26)blend(watch,home,step(t,14.81,1.14));
    else if(t<19.52){
      const u=step(t,17.26,2.26);
      blend(home,ride.map((v,i)=>i===3?v+4.72*Math.sin(Math.PI*u):v),u);
    }else blend(ride,boardView,step(t,20.36,2.09));
    if(t<14.81)fly(perch,lens,step(t,4.86,1.38),1.52);
    else if(t<17.26){
      fly(lens,starTop,step(t,14.94,1.18),1.09);
      illuminate(0.17*Math.sin(Math.PI*step(t,16.17,0.62)));
    }else if(t<19.64)fly(starTop,new V(-14.34,1.53,5.18),step(t,17.26,2.26),1.87);
    else fly(new V(-14.34,1.53,5.18),perch,step(t,19.64,2.62),2.34);
    gift.position.y+=0.42*Math.sin(Math.PI*step(t,19.24,1.57));
    hoist(2.28-1.32*Math.sin(Math.PI*step(t,21.12,1.49)),0,1);
    if(t>=22.77)ready();
  }
  function finale(t,clock,trip){
    train(trip.finish,trip.reverse);
    const raise=step(t,1.71,2.05),turn=step(t,3.71,1.52);
    const attach=step(t,5.23,1.05),on=step(t,6.15,0.83);
    const y=2.28-(2.28-pickup.y)*step(t,0.26,1.11)+(6.39-pickup.y)*raise-1.53*attach;
    const release=step(t,6.39,0.42);
    hoist(y+0.96*release-3.54*step(t,8.33,1.31),turn*(1-step(t,6.93,1.3)),1-step(t,1.33,0.4)+release,raise*(1-step(t,8.33,1.31)));
    if(t>1.71){
      gift.position.lerpVectors(pickup,summit,turn);
      gift.position.y=y;gift.position.z+=turn*0.135;
      gift.rotation.x=-0.53;
      gift.scale.setScalar(1+turn*0.89);
    }
    gift.visible=t<6.59;
    light.position.copy(gift.position);light.position.y+=0.71;
    light.intensity=7+on*6;
    illuminate(on);
    scope.rotation.z=-0.92+0.35*step(t,7.16,1.24);
    fly(perch,perch,0,0);
    if(t<7.74){
      blend(liftView,[-12.33,3.34,-6.53,4.74,0.82],raise);
    }else if(t<14.19)plaza(t-7.74,true,clock);
    else{
      const social=step(t,14.2,1.4),arrival=step(t,16.21,4.48);
      const roof=vehicles[0].body.position.clone().add(new V(-0.34,1.68,-0.05));
      fox.position.lerp(roof,social);fox.position.y+=Math.sin(Math.PI*social)*1.34;
      fox.rotation.y+=social*0.88;
      scarf.position.copy(fox.position);scarf.position.y+=0.534;scarf.quaternion.copy(fox.quaternion);
      squirrel.position.x-=0.55*social;squirrel.position.y+=Math.sin(social*Math.PI)*0.7;
      ridge.visible=true;freight.position.set(14.62-19.72*arrival,0,-9.83);
      blend(liftView,finishView,step(t,14.19,3.48));
    }
  }
  function block(trip){
    failed=true;
    change('starGap','轨道还没有接通。');
    soundtrack.effect('fixed');
    const path=backwards?trip.back:trip;
    const end=path.sample(path.length);
    joint.position.set(end.x,0,end.z);joint.rotation.y=end.angle;
    joint.visible=true;
    if(editable(path.gap))mark(path.gap);
  }
  function ride(dt,phase,t,trip){
    const switched=trip.points?.side===2?1:0;
    let push=0,swing=0;
    if(phase==='starRide'){
      distance=Math.min(trip.stop,distance+4.69*dt);
      if(trip.flip&&distance>=trip.points.end+3.28&&lever!==switched){
        lever=switched;soundtrack.effect('lever');
      }
      if(distance>=trip.stop){
        if(trip.bump)change('starSpring','碰到弹簧，火车开始倒车。');
        else if(trip.direct)change('starMiss','吊爪够不到星星灯，试试让车厢先到。');
        else block(trip);
      }
    }else if(phase==='starSpring'){
      push=step(t,0,0.34)*(1-step(t,0.38,0.43));
      distance=trip.stop+push*0.68;swing=sway(t);
      if(t>=0.83){
        distance=trip.stop;
        backwards=!!trip.back;
        if(backwards)change('starReverse','现在是车厢走在前面。');
        else {returnFrom=distance;change('starBack','试试用道岔连接另一条轨道。');}
      }
    }else if(phase==='starReverse'){
      distance=Math.max(trip.finish,distance-dt*4.18);
      if(distance<=trip.finish){
        if(trip.win)change('starLift','吊臂接到了星星灯！');
        else block(trip);
      }
    }else if(phase==='starMiss'){
      const dip=step(t,0.66,0.58)*(1-step(t,2.72,0.56));
      const raised=step(t,0,0.57)-step(t,3.43,0.88);
      hoist(2.28+0.38*raised-0.42*dip,0,1-0.97*dip*Math.abs(Math.sin(Math.PI*step(t,1.19,1.54)*2)));
      if(t>4.42){returnFrom=distance;change('starBack','试试让车厢先到。');}
    }else if(phase==='starGap'&&t>1.71){
      joint.visible=false;
      if(backwards){returnFrom=distance;change('starRetry','从岔路退回车挡。');}
      else {returnFrom=distance;change('starBack','小火车退回起点。');}
    }else if(phase==='starRetry'){
      distance=returnFrom+(trip.stop-returnFrom)*step(t,0,0.76+(trip.stop-returnFrom)/11);
      if(distance>=trip.stop){
        returnFrom=trip.stop;backwards=false;
        change('starBack','小火车退回起点。');
      }
    }else if(phase==='starBack'){
      distance=returnFrom+(start-returnFrom)*step(t,0,0.91+(returnFrom-start)/11);
      if(trip.flip&&distance<trip.points.end+3.28)lever=1-switched;
      if(distance<=start+0.001){ready();return;}
    }
    leverAngle+=Math.max(-dt*3,Math.min(dt*3,lever-leverAngle));
    turnout.set(leverAngle);
    bounce(push,swing);
    const sample=backwards?trip.reverse:trip.sample;
    train(distance,sample);
    fly(perch,perch,0,0);
    if(phase==='starMiss'){
      const wave=Math.sin(Math.PI*step(t,2.41,1.97));
      gift.position.y+=wave*0.89;fox.paw.rotation.z+=wave*1.41;
    }
    const p=sample(distance);
    const follow=[0.69*p.x,0.59,0.71*p.z,8.87,0.16];
    const arriving=backwards&&trip.win?step(trip.finish+8-distance,0,8):
      !backwards&&trip.direct?step(distance,trip.stop-7,7):0;
    const nearBuffer=trip.bump?step(distance,trip.stop-6,6):0;
    const close=arriving?liftView:[10.41,0.76,-2.3,4.83,0.52];
    const u=Math.max(nearBuffer,arriving);
    const back=phase==='starBack'||phase==='starRetry'||phase==='starGap';
    const zoom=back?(failed&&phase!=='starGap'?0:1-step(t,0,0.78)):step(distance,start,5);
    blend(boardView,follow.map((v,i)=>v+(close[i]-v)*u),zoom);
  }
  function tick(dt,phase,t,clock,trip){
    village.root.visible=false;
    joint.visible=phase==='starGap';
    tray.visible=phase!=='starLift'&&phase!=='starWon';
    if(phase==='starIntro')intro(t,clock,trip);
    else if(phase==='starLift'||phase==='starWon'){
      if(phase==='starLift'&&t>=21.68)done();
      finale(phase==='starWon'?22:t,clock,trip);
    }else ride(dt,phase,t,trip);
  }
  return {reset,showSwitch,play,depart,skip,tick};
}
