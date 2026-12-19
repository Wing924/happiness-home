'use strict';

// Distance along either route is zero at the centre of the station.
// A pair of tangent quarter circles connects each end of the passing loop.
const passRail=(()=>{
  const dock=2.34,span=2.42,edge=dock+span,line=1.15,loop=-2.97;
  // Two equal, tangent circular arcs. Both ends and the join have the
  // same position and tangent as the adjoining pieces.
  const r=3.11,turn=Math.acos(1-(line-loop)/(2*r)),halfRun=r*Math.sin(turn);
  const reach=upper=>edge+2*(upper?turn*r:halfRun);
  const start=upper=>-reach(upper)-1.91,park=0.91,delivery=17.03;
  const plaza={x:16.12,z:-10.19};
  const home=reach(true)+plaza.x-reach(false);
  const slots=[loop,line].flatMap(z=>[-1,1].map(sign=>({x:sign*(dock+span/2),z})));
  function sample(s,upper){
    if(!upper)return {x:s,z:line,angle:0};
    const d=Math.abs(s),sign=Math.sign(s);
    if(d<=edge)return {x:s,z:loop,angle:0};
    if(d>=reach(true))return {x:sign*(reach(false)+d-reach(true)),z:line,angle:0};
    const first=d<=edge+r*turn;
    const a=(first?d-edge:reach(true)-d)/r;
    const dx=r*Math.sin(a),dz=r*(1-Math.cos(a));
    return {x:sign*(first?edge+dx:reach(false)-dx),z:first?loop+dz:line-dz,angle:-sign*a};
  }
  // Rail edges are offset along the normal, including on the movable blades.
  function rail(s,upper,offset){
    const p=sample(s,upper);
    return {x:p.x+Math.sin(p.angle)*offset,z:p.z+Math.cos(p.angle)*offset,angle:p.angle};
  }
  const tongue=3.47,engineGap=2.29,flatOffsets=[-4.92,-7.98];
  function blade(k,u,offset,setting){
    const a=rail(k*(reach(false)-u),false,offset);
    const b=rail(k*(reach(true)-u),true,offset);
    return {x:a.x+(b.x-a.x)*setting,z:a.z+(b.z-a.z)*setting};
  }
  // Place the axles on the track and keep the drawbar length through the
  // reverse bend. A fixed arc gap makes the carriage corners overlap.
  function chassis(sample,d,half){
    const back=sample(d-half),front=sample(d+half);
    return {d,back,front,x:(front.x+back.x)/2,z:(front.z+back.z)/2,
      angle:Math.atan2(back.z-front.z,front.x-back.x)};
  }
  function hitch(car,x){
    return {x:car.x+x*Math.cos(car.angle),z:car.z-x*Math.sin(car.angle)};
  }
  function follow(sample,prev,half,spacing,rear){
    const a=hitch(prev,-rear),length=spacing-rear-0.63;
    let gap=spacing;
    for(let i=0;i<6;i++){
      const next=chassis(sample,prev.d-gap,half),b=hitch(next,0.63);
      const error=Math.hypot(a.x-b.x,a.z-b.z)-length;
      if(Math.abs(error)<0.0001)return next;
      gap-=error;
    }
    return chassis(sample,prev.d-gap,half);
  }
  // The freight train faces left. Both drivers use increasing distance.
  function point(s,upper,freight){
    const p=sample(freight?-s:s,upper);
    if(freight)p.angle+=Math.PI;
    return p;
  }
  const initial=()=>({stage:0,levers:[false,false],tiles:[-1,-1]});
  function route({stage,levers,tiles},freight){
    const side=freight?1:0,parked=stage>0&&!freight;
    const upper=parked||levers[side],offset=upper?0:2;
    const from=parked?park:start(upper);
    const trip=(result,to,slot=-1)=>({result,from,to,upper,freight,slot});
    if(!parked&&!tiles.includes(offset+side))return trip('gap',-edge-1.47,offset+side);
    if(upper&&!parked){
      if(stage>0)return trip('meet',-dock-1.69);
      // Both engines stop at the same mark. The freight train faces left,
      // so its rear axle remains on the turnout at the right.
      return freight?trip('long',-park):trip('park',park);
    }
    if(!tiles.includes(offset+1-side))return trip('gap',dock-1.39,offset+1-side);
    if(levers[1-side]!==upper)return trip('switch',edge-1.46,1-side);
    if(stage===0||parked&&stage===1)return trip('meet',reach(upper)-1.21);
    return trip(freight?'pass':'home',freight?delivery:home);
  }
  return {dock,span,edge,line,loop,plaza,slots,reach,start,park,sample,point,initial,route,rail,tongue,engineGap,flatOffsets,blade,chassis,hitch,follow,delivery};
})();
