// Directions are clockwise from north. The same curves drive rails, wheels and route checks.
const finaleRail=(()=>{
  const size=2.3,r=size/2,dx=[0,1,0,-1],dz=[-1,0,1,0];
  const ports=[[3,3],[0,0],[8,1],[7,2]];
  const stock=['line','bend','bend','cross','bend','bend','line'];
  function center(i,w=3,h=3){
    return [(i%w-(w-1)/2)*size,(Math.floor(i/w)-(h-1)/2)*size];
  }
  function line([x,z],[X,Z]){
    const u=X-x,v=Z-z,length=Math.hypot(u,v);
    return {length,at:d=>({x:x+u*d/length,z:z+v*d/length,angle:Math.atan2(-v,u)})};
  }
  function arc([x,z],[X,Z],[cx,cz]){
    const a=Math.atan2(z-cz,x-cx),radius=Math.hypot(x-cx,z-cz);
    const dir=Math.sign((x-cx)*(Z-cz)-(z-cz)*(X-cx));
    return {length:radius*Math.PI/2,at(d){
      const t=a+dir*d/radius;
      return {x:cx+radius*Math.cos(t),z:cz+radius*Math.sin(t),angle:-t-dir*Math.PI/2};
    }};
  }
  function join(paths){
    const length=paths.reduce((n,p)=>n+p.length,0);
    return {length,at(d){
      d=Math.max(0,Math.min(length,d));
      for(const p of paths){if(d<=p.length)return p.at(d);d-=p.length;}
      const p=paths[paths.length-1];return p.at(p.length);
    }};
  }
  function reverse(path){
    return {length:path.length,at(d){const p=path.at(path.length-d);p.angle+=Math.PI;return p;}};
  }
  function rounded(points){
    const paths=[];
    let last=points[0];
    for(let i=1;i<points.length-1;i++){
      const [x,z,radius]=points[i];
      const edge=([X,Z])=>[x+Math.sign(X-x)*radius,z+Math.sign(Z-z)*radius];
      const a=edge(points[i-1]),b=edge(points[i+1]);
      if(Math.hypot(last[0]-a[0],last[1]-a[1])>0.001)paths.push(line(last,a));
      paths.push(arc(a,b,[a[0]+b[0]-x,a[1]+b[1]-z]));last=b;
    }
    paths.push(line(last,points[points.length-1]));
    return join(paths);
  }
  const left=rounded([[-3*r,0],[-5.25,0,1.38],[-5.25,3.95,1.65],[-11,3.95,2.75],[-11,-5.35,3.1],[-size,-5.35,1.68],[-size,-3*r]]);
  const right=rounded([[3*r,size],[5.35,size,1.6],[5.35,-4.25,2.6],[11,-4.25,2.6],[11,5.35,2.98],[0,5.35,1.68],[0,3*r]]);
  function nearest(path,x,z){
    let best=Infinity,s=0;
    for(let d=0;d<path.length;d+=0.03){
      const p=path.at(d),dist=(p.x-x)**2+(p.z-z)**2;
      if(dist<best){s=d;best=dist;}
    }
    return s;
  }
  const start=nearest(left,-8,3.95),red=nearest(left,-7,-5.35),gold=nearest(right,8,-4.25);
  function piece(x,z,a,b){
    const point=j=>[x+r*dx[j],z+r*dz[j]];
    return a%2===b%2?line(point(a),point(b)):arc(point(a),point(b),[x+r*(dx[a]+dx[b]),z+r*(dz[a]+dz[b])]);
  }
  // Sweep both edges of the arrow, including its point, along the selected rail.
  function arrowOutline(path,inset){
    const [start,shaft,wing,head,end]=inset?[0.16,0.085,0.215,0.55,0.17]:[0.11,0.14,0.32,0.61,0.08];
    const neck=path.length-head,tip=path.length-end;
    const left=[],right=[];
    function pair(d,width){
      const {x,z,angle}=path.at(d),u=Math.sin(angle)*width,v=Math.cos(angle)*width;
      left.push({x:x-u,z:z-v});
      right.push({x:x+u,z:z+v});
    }
    const curved=path.length<size;
    const bodySteps=curved?14:1,headSteps=curved?7:1;
    for(let i=0;i<=bodySteps;i++)pair(start+(neck-start)*i/bodySteps,shaft);
    for(let i=0;i<headSteps;i++)pair(neck+(tip-neck)*i/headSteps,wing*(1-i/headSteps));
    return [...left,path.at(tip),...right.reverse()];
  }
  // The first pair is both the selected exit and the route painted on the toy.
  // Keep fork/branch as the saved names for the original right-hand switch.
  const switches=new Map();
  for(const [straight,curve,side] of [['fork','branch',1],['leftFork','leftBranch',-1]]){
    switches.set(straight,{side,curved:false,toggle:curve});
    switches.set(curve,{side,curved:true,toggle:straight});
  }
  const turnout=kind=>switches.get(kind);
  function pairs({kind,rot=0}){
    const lever=turnout(kind);
    const list=kind==='cross'?[[0,2],[3,1]]:kind==='bend'?[[0,1]]:
      lever?[[2,0],[2,lever.side===1?1:3]]:
      ['line','station','tunnel','bridge'].includes(kind)?[[0,2]]:[];
    if(lever?.curved)list.reverse();
    return list.map(pair=>pair.map(a=>(a+rot)%4));
  }
  function neighbor(i,e,w,h){
    const x=i%w+dx[e],z=Math.floor(i/w)+dz[e];
    return x<0||x>=w||z<0||z>=h?-1:z*w+x;
  }
  // A crossing preserves direction. Visiting the perpendicular channel is a distinct step.
  function trace(grid,origin){
    const free=!!origin,w=free?9:3,h=free?6:3;
    let [i,a]=origin||ports[1],bell=null,loop=false,length=free?0:left.length;
    const paths=free?[]:[left],seen=new Map(),steps=[];
    let loopStart=0;
    while(i>=0&&grid[i]){
      const pair=pairs(grid[i]).find(p=>p.includes(a));
      if(!pair)break;
      const key=i*4+a;
      if(seen.has(key)){
        // A turnout can take the train from a feeder line into a closed loop.
        if(free){loop=true;loopStart=seen.get(key);}
        break;
      }
      seen.set(key,length);steps.push(i);
      const e=pair[0]===a?pair[1]:pair[0],path=piece(...center(i,w,h),a,e);
      paths.push(path);length+=path.length;
      const exit=free?-1:ports.findIndex(([j,b])=>j===i&&b===e);
      if(exit===0){loop=true;break;}
      if(exit===2||exit===3){
        if(bell!==null)break;
        bell=length+(exit===2?gold:right.length-gold);
        paths.push(exit===2?right:reverse(right));length+=right.length;
        [i,a]=ports[5-exit];
      }else {i=neighbor(i,e,w,h);a=(e+2)%4;}
    }
    if(!paths.length)return null;
    const route=join(paths);
    return {...route,loop,loopStart,bell,steps,win:loop&&bell!==null,gap:i,sample(d){
      if(loop&&d>=length)d=loopStart+(d-loopStart)%(length-loopStart);
      else if(loop&&!loopStart&&d<0)d=(d%length+length)%length;
      return route.at(d);
    }};
  }
  function fromStation(grid){
    const index=grid.findIndex(tile=>tile?.kind==='station');
    if(index<0)return null;
    // The gold arrow points north before rotation. Start at the center of this straight.
    const entry=(grid[index].rot+2)%4;
    return {...trace(grid,[index,entry]),station:index,start:r};
  }
  return {center,start,size,red,gold,left,right,stock,turnout,pairs,piece,arrowOutline,trace,fromStation};
})();
