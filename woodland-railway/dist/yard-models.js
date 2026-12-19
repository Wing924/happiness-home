'use strict';

function makeFreightCar(K,parent,car){
  const {group,plank,box,cyl,blob,material:m,batch,random}=K;
  const body=group(parent),bed=group(body);
  const {cargo,horizontal,length}=car;
  const size=length*yardPuzzle.cell-0.22;
  if(!horizontal)body.rotation.y=-QUARTER;
  const paint=m({logs:'#ad522d',apple:'#bb3828',coal:'#485374',milk:'#4689b6',
    hay:'#d48b27',gift:'#a84b78',carrot:'#258473'}[cargo],true);
  const brass=m('#f6bc56',true),oak=m('#e59a58',true),bark=m('#82492e',true);
  const iron=m('#343243'),rim=m('#9ca8b4'),cream=m('#fff3cf'),leaf=m('#75ac34',true);
  const cap=m('#f5fbff'),dark=m('#694332',true);
  plank(bed,dark,0,0.52,0,size,0.14,1.31,0.12);
  plank(bed,paint,0,0.68,0,size-0.04,0.17,1.46,0.12);
  for(const sign of [-1,1]){
    box(bed,brass,0,0.75,sign*0.74,size-0.24,0.041,0.026);
    box(bed,paint,sign*(size/2-0.139),0.96,0,0.14,0.32,1.37);
    for(const x of [-1,0,1]){
      box(bed,oak,x*(size/2-0.18),0.97,0.69*sign,0.106,0.43,0.096);
      blob(bed,brass,x*(size/2-0.18),0.98,0.75*sign,0.05,0.05,0.024,1);
    }
    if(cargo!=='logs')box(bed,paint,0,0.95,sign*0.65,size-0.3,0.23,0.075);
    // Snow gathers on the ends and in tufts along the lip, away from the load.
    blob(bed,cap,sign*(size/2-0.15),1.128,0,0.121,0.062,0.55,1);
    for(let j=0;j<3;j++)blob(bed,cap,sign*(0.44+j*0.21),1.075,sign*0.65,0.17,0.04+random()*0.04,0.084,1);
  }
  if(cargo==='logs'){
    for(const [y,z] of [[1.085,-0.36],[1.085,0.33],[1.48,0]]){
      cyl(bed,bark,0,y,z,0.277,0.277,size-0.36,12).rotation.z=QUARTER;
      for(const side of [-1,1]){
        const end=side*(size/2-0.18);
        cyl(bed,oak,end,y,z,0.229,0.229,0.033,12).rotation.z=QUARTER;
        cyl(bed,dark,end+side*0.02,y,z,0.085,0.085,0.02,12).rotation.z=QUARTER;
        cyl(bed,brass,size*0.28*side,y,z,0.29,0.29,0.122,12).rotation.z=QUARTER;
      }
    }
    blob(bed,cap,0.13,1.735,0,0.19*size,0.066,0.154,2);
  }else if(cargo==='hay'){
    for(const x of [-1.07,0,1.07]){
      plank(bed,m('#ffcc4f',true),x,0.91,0,0.9,0.56,1.02,0.09);
      for(const sign of [-1,1])plank(bed,bark,x+sign*0.219,0.89,0,0.075,0.624,1.073,0.03);
      for(let j=0;j<5;j++)box(bed,brass,x+random()*0.6-0.3,1.513,random()*0.68-0.34,0.18,0.02,0.032).rotation.y=random();
    }
  }else if(cargo==='milk'){
    for(const x of [-1.05,0,1.05]){
      cyl(bed,cream,x,1.165,0,0.407,0.441,0.65,18);
      cyl(bed,rim,x,1.55,0,0.271,0.413,0.156,18);
      cyl(bed,paint,x,1.67,0,0.3,0.3,0.112,16);
      cyl(bed,cream,x,1.741,0,0.141,0.141,0.043,14);
      cyl(bed,paint,x,1.19,0,0.438,0.44,0.085,18);
      for(const sign of [-1,1])box(bed,rim,x+sign*0.42,1.44,0,0.105,0.18,0.165);
    }
  }else if(cargo==='gift'){
    for(const [x,h,color] of [[-1.06,0.63,'#286563'],[0,0.86,'#e34f4c'],[1.06,0.69,'#865ab2']]){
      const boxColor=m(color,true),y=0.86+h;
      plank(bed,boxColor,x,0.88,0,0.91,h,0.96,0.065);
      for(const sign of [-1,1])box(bed,brass,x,y-h/2,sign*0.525,0.15,h+0.05,0.05);
      box(bed,brass,x,y+0.064,0,0.155,0.054,1.07);
      box(bed,brass,x,y+0.066,0,1,0.055,0.142);
      for(const sign of [-1,1])blob(bed,brass,x+sign*0.126,y+0.185,0,0.15,0.088,0.11,1).rotation.z=sign*0.43;
    }
  }else if(cargo==='carrot'){
    for(let i=0;i<5;i++){
      const bundle=group(bed,(i-2)*0.583,1.187,0);
      bundle.rotation.x=0.98;
      bundle.rotation.z=(i%2?1:-1)*0.12;
      cyl(bundle,m('#ff7920',true),0,-0.027,0,0.251,0.041,0.89,12);
      for(let j=-1;j<=1;j++)blob(bundle,leaf,j*0.117,0.56,0,0.091,0.247,0.12,1).rotation.z=-j*0.51;
    }
  }else{
    for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      const x=(i-2.5)*0.522,z=(j-0.5)*0.57;
      if(cargo==='apple'){
        const y=1.17+random()*0.09;
        blob(bed,m(i%3?'#f94329':'#c62726',true),x,y,z,0.274,0.27,0.271,2);
        cyl(bed,dark,x,y+0.282,z,0.025,0.031,0.119,6);
        blob(bed,leaf,x+0.088,y+0.31,z,0.114,0.042,0.077,1).rotation.z=0.37;
      }else{
        blob(bed,m(i%2?'#333240':'#242433'),x,1.18+random()*0.11,z,0.37,0.31,0.38).rotation.x=random();
        if((i+j)%3===0)blob(bed,cap,x,1.48,z,0.16,0.053,0.11,1);
      }
    }
  }
  batch(bed);
  const wheels=[];
  for(const sign of [-1,1]){
    const axle=group(body,sign*(size/2-0.53),0.53,0);
    for(const side of [-1,1]){
      cyl(axle,iron,0,0,0.52*side,0.278,0.278,0.15,14).rotation.x=QUARTER;
      cyl(axle,rim,0,0,0.615*side,0.203,0.203,0.05,14).rotation.x=QUARTER;
      cyl(axle,brass,0,0,0.65*side,0.096,0.096,0.051,12).rotation.x=QUARTER;
      box(axle,iron,0.128,0,0.649*side,0.064,0.049,0.03);
    }
    batch(axle);
    wheels.push(axle);
  }
  return {body,wheels};
}

function makeYardRabbit(K,parent,fur,knit,size){
  const {group,blob,cyl,material:m,batch}=K;
  const rabbit=group(parent),body=group(rabbit),head=group(rabbit,0,0.87,0);
  const cream=m('#fff1d9'),pink=m('#ef9993'),ink=m('#3e2e35');
  blob(body,fur,0,0.405,0,0.355,0.426,0.299,2);
  blob(body,cream,0,0.4,0.139,0.255,0.307,0.19,1);
  blob(body,cream,0,0.29,-0.28,0.172,0.172,0.172,1);
  cyl(body,knit,0,0.602,0,0.365,0.35,0.14,18);
  blob(body,knit,-0.155,0.453,0.29,0.093,0.201,0.074,1).rotation.z=-0.26;
  blob(head,fur,0,0,0,0.438,0.369,0.366,2);
  const arms=[];
  for(const s of [-1,1]){
    blob(body,fur,0.189*s,0.109,0.101,0.162,0.115,0.215,1);
    const arm=group(rabbit,0.255*s,0.492,0.05);
    blob(arm,fur,0.167*s,0,0,0.24,0.124,0.122,2);
    arms.push(arm);
    for(const [mat,z,w,h,d] of [[fur,0,0.142,0.431,0.127],[pink,0.085,0.084,0.339,0.066]])
      blob(head,mat,s*0.224,0.465,z,w,h,d,2).rotation.z=-0.19*s;
    blob(head,ink,0.17*s,0.026,0.329,0.054,0.069,0.042,1);
    blob(head,cream,0.17*s-0.012,0.051,0.36,0.017,0.021,0.015,1);
    blob(head,pink,0.246*s,-0.064,0.293,0.057,0.035,0.032,1);
    blob(head,cream,0.072*s,-0.11,0.323,0.113,0.096,0.076,2);
  }
  blob(head,ink,0,-0.044,0.398,0.049,0.034,0.03,1);
  batch(head);batch(body);
  rabbit.head=head;
  rabbit.scale.setScalar(size);
  rabbit.pose=(angle,tilt=0,reach=0)=>{
    arms[0].rotation.z=-angle;
    arms[1].rotation.z=angle;
    arms[0].rotation.y=reach;
    arms[1].rotation.y=-reach;
    head.rotation.x=-0.19;
    head.rotation.z=tilt;
  };
  return rabbit;
}
