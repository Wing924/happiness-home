'use strict';

// A spring turnout has an east stem and two branches, west and north.
// Facing its stem, the returning train takes the branch it did not use.
const starRail=(()=>{
  const {centers,entry,size,neighbor,other,segment,at}=moonRail;
  const fork=7,sockets=[11,12,13],station=0,buffer=9;
  const stock=[2,2,2,2,fork,1,1,1,1];
  const fixed={0:0,9:5,15:3};
  const board=()=>centers.map((_,i)=>fixed[i]??-1);
  const editable=i=>i>=0&&i<20&&i!==6&&!(i in fixed);
  const accepts=(i,type)=>editable(i)&&(type!==fork||sockets.includes(i));
  const spin=type=>type===fork?fork:moonRail.spin(type);
  const connects=(type,side)=>type===fork?(side===3?-1:side===0?2:0):other(type,side);
  const fit=(tiles,i,type)=>type===fork?fork:moonRail.fit(tiles,i,type,connects);
  const boundary=2.5*size;
  const bumperX=12.35,craneX=-10.18;
  function walk(tiles,back,branch){
    let i=back?buffer:entry,d=back?2:0,length=0,exit='gap',points=null;
    const path=[],seen=new Set();
    while(i>=0&&!seen.has(i)){
      const side=(d+2)%4,type=tiles[i];
      let t=connects(type,side);
      if(type===fork){
        if(!sockets.includes(i)||t<0)break;
        if(back&&side===0)t=branch===2?1:2;
        points={i,side};
      }
      if(t<0)break;
      seen.add(i);
      const piece=segment(i,d,t,true);
      path.push({...piece,start:length});
      length+=piece.length;
      if(type===fork)points.end=length;
      if(i===station&&t===2){exit='station';break;}
      if(i===buffer&&t===0){exit='buffer';break;}
      i=neighbor(i,t);d=t;
    }
    function sample(s){
      if(s<0)return {x:back?boundary-s:s-boundary,y:0,z:centers[back?buffer:entry].z,angle:back?Math.PI:0};
      if(s>length&&exit==='buffer')return {x:boundary+s-length,y:0,z:centers[buffer].z,angle:0};
      const a=path.find(p=>s<=p.start+p.length)||path[path.length-1];
      const p=a.point(Math.min(s-a.start,a.length));
      p.y=0;
      return p;
    }
    return {length,path,sample,exit,points,gap:exit==='gap'?i:-1};
  }
  function trace(tiles){
    const out=walk(tiles,false);
    const bump=out.exit==='buffer',direct=out.exit==='station';
    const stop=out.length+(bump?bumperX-boundary-1.4:direct?-0.75:-1.47);
    const flip=out.points?.side>0&&stop>=out.points.end+3.28;
    const back=bump&&flip?walk(tiles,true,out.points.side):null;
    const win=back?.exit==='station';
    // Keep the engine's distance coordinate on both legs. On the return
    // the wagon leads by 2.2 units, with the lamp a further 0.52 behind it.
    const finish=back?out.length-back.length+(win?boundary+craneX+2.72:4.02):stop;
    function reverse(d){
      const p=back.sample(out.length-d);
      p.angle+=Math.PI;
      return p;
    }
    return {...out,stop,back,reverse,finish,flip,bump,direct,win,gate:win};
  }
  return {size,centers,stock,fixed,board,at,editable,accepts,spin,fit,trace,segment,
    fork,sockets,station,buffer,bumperX,craneX};
})();
