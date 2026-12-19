'use strict';

// Directions are east, north, west, south. Curves 2..5 join consecutive
// directions, starting with east/north. The bridge has two independent lanes.
const moonRail=(()=>{
  const size=4.1,r=size/2,bridge=12,entry=15,exit=9;
  const dirs=[[1,0],[0,-1],[-1,0],[0,1]];
  const centers=Array.from({length:20},(_,i)=>({x:(i%5-2)*size,z:(Math.floor(i/5)-1.5)*size-0.5}));
  const fixed={1:5,11:0,12:6,13:0,15:3,17:2,19:3};
  const stock=[2,3,4,5,2,3,1,1,1];
  const lamps=[1,19];
  const editable=i=>i>=0&&i<20&&i!==16&&!(i in fixed);
  const board=()=>centers.map((_,i)=>fixed[i]??-1);
  const at=(x,z)=>{
    const col=Math.round(x/size+2),row=Math.round((z+0.5)/size+1.5);
    return col<0||col>=5||row<0||row>=4?-1:row*5+col;
  };
  function neighbor(i,d){
    const [x,z]=dirs[d],p=centers[i];
    return at(p.x+x*size,p.z+z*size);
  }
  function other(type,side){
    if(type===6||type===side%2)return (side+2)%4;
    if(type<2)return -1;
    const a=type-2,b=(a+1)%4;
    return side===a?b:side===b?a:-1;
  }
  const spin=type=>type<2?1-type:2+(type-1)%4;
  // Snap to local joints only. No solution or station order is encoded here.
  function fit(tiles,i,type,connects=other){
    let best=type,score=-1;
    for(let k=0;k<(type<2?2:4);k++,type=spin(type)){
      let matches=0;
      for(let d=0;d<4;d++){
        if(other(type,d)<0)continue;
        const n=neighbor(i,d);
        if(n>=0?connects(tiles[n],(d+2)%4)>=0:i===exit&&d===0)matches++;
      }
      if(matches>score){score=matches;best=type;}
    }
    return best;
  }
  // Use actual distance along the grade so both wheelsets roll at constant speed.
  const edge=1.5*size,crest=1.26;
  function height(x){
    const u=Math.max(0,Math.min(1,(edge-Math.abs(x))/(edge-crest)));
    return 1.85*(1-Math.cos(Math.PI*u));
  }
  const profile=[0],steps=432;
  for(let k=1;k<=steps;k++){
    const dx=3*size/steps,x=-edge+k*dx;
    profile.push(profile[k-1]+Math.hypot(dx,height(x)-height(x-dx)));
  }
  function rampX(d){
    let a=0,b=steps;
    while(b-a>1){
      const m=(a+b)>>1;
      if(profile[m]>d)b=m;else a=m;
    }
    return -edge+3*size*(a+(d-profile[a])/(profile[b]-profile[a]))/steps;
  }
  function segment(i,d,t,flat=false){
    const center=centers[i],ramp=i===11||i===13;
    const top=!flat&&(ramp||i===bridge&&d%2===0);
    const offset=(i-11)*steps/3;
    const length=top?profile[offset+steps/3]-profile[offset]:d===t?size:r*Math.PI/2;
    const [dx,dz]=dirs[d],[tx,tz]=dirs[t];
    function point(u){
      let x=center.x-r*dx,z=center.z-r*dz,angle=d*Math.PI/2;
      if(top){
        x=rampX(profile[offset]+(dx>0?u:length-u));
      }else if(d===t){
        x+=dx*u;z+=dz*u;
      }else{
        const a=u/r,s=r*Math.sin(a),h=r*(1-Math.cos(a));
        x+=s*dx+h*tx;z+=s*dz+h*tz;
        angle+=((t-d+4)%4===1?1:-1)*a;
      }
      return {x,z,angle,y:top?height(x):0};
    }
    return {i,d,t,length,point};
  }
  function trace(tiles){
    const path=[],events=[],seen=new Set();
    let i=entry,d=0,length=0,mask=0,gate=false;
    while(i>=0){
      const t=other(tiles[i],(d+2)%4),key=i*4+d;
      if(t<0||seen.has(key))break;
      seen.add(key);
      const piece=segment(i,d,t);
      path.push({...piece,start:length});
      const index=lamps.indexOf(i);
      if(index>=0){
        mask|=1<<index;
        events.push({index,distance:length+piece.length*0.56});
      }
      length+=piece.length;
      gate=i===exit&&t===0;
      i=neighbor(i,t);d=t;
    }
    function sample(dist){
      if(dist<0)return {x:-2.5*size+dist,z:centers[entry].z,angle:0,y:0};
      if(gate&&dist>length)return {x:2.5*size+dist-length,z:centers[exit].z,angle:0,y:0};
      const p=path.find(a=>dist<=a.start+a.length)||path[path.length-1];
      return p.point(Math.min(p.length,dist-p.start));
    }
    return {path,length,events,gate,mask,sample,gap:i,win:gate&&mask===3};
  }
  return {size,r,bridge,entry,exit,centers,fixed,stock,lamps,editable,board,at,neighbor,other,spin,fit,height,segment,trace};
})();
