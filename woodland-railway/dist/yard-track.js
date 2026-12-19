'use strict';

// Positions are the first occupied cell on each vehicle's own rail.
const yardPuzzle=(()=>{
  const across=(cargo,x,y,length=2)=>({cargo,start:x,lane:y,length,horizontal:true});
  const down=(cargo,x,y,length=2)=>({cargo,start:y,lane:x,length,horizontal:false});
  const gates={size:4,x:-18,cars:[
    across('engine',0,1),down('milk',2,0),across('logs',2,2)
  ]};
  const depot={size:6,x:0,cars:[
    across('engine',0,2),across('apple',3,0),down('logs',3,3,3),down('hay',2,4),
    across('milk',4,3),across('gift',2,1),across('coal',4,4),down('carrot',4,1)
  ]};
  const cell=2.1;
  const line=-cell/2;
  function center(board,i,p){
    const {length,horizontal,lane}=board.cars[i],offset=(board.size-1)/2;
    const a=p+(length-1)/2;
    return {x:board.x+cell*((horizontal?a:lane)-offset),z:cell*((horizontal?lane:a)-offset)};
  }
  const initial=board=>board.cars.map(car=>car.start);
  function occupancy(board,state){
    const n=board.size,tiles=new Int8Array(n*n).fill(-1);
    if(board===depot)tiles.fill(-2,0,3); // Fixed warehouse.
    board.cars.forEach(({length,horizontal,lane},i)=>{
      for(let k=state[i];k<state[i]+length;k++)tiles[horizontal?lane*n+k:k*n+lane]=i;
    });
    return tiles;
  }
  function bounds(board,state,i,tiles=occupancy(board,state)){
    const n=board.size,{length,lane,horizontal}=board.cars[i];
    const at=k=>k<0||k>=n?-2:tiles[horizontal?lane*n+k:k*n+lane];
    let min=state[i],max=min;
    while(at(min-1)===-1)min--;
    while(at(max+length)===-1)max++;
    return {min,max,before:at(min-1),after:at(max+length)};
  }
  const clear=(board,state)=>bounds(board,state,0).max===board.size-2;
  // A full slide counts as one move, regardless of its distance.
  function hint(board,state){
    const seen=new Set([state.join('')]),queue=[{state}];
    for(let cursor=0;cursor<queue.length;cursor++){
      const {state:current,first}=queue[cursor];
      const tiles=occupancy(board,current);
      for(let i=0;i<current.length;i++){
        const {min,max}=bounds(board,current,i,tiles);
        if(i===0&&max===board.size-2)return first||{i:0,to:max};
        for(let to=min;to<=max;to++){
          if(to===current[i])continue;
          const next=current.slice();
          next[i]=to;
          const key=next.join('');
          if(seen.has(key))continue;
          seen.add(key);
          queue.push({state:next,first:first||{i,to}});
        }
      }
    }
    return null;
  }
  return {gates,depot,cell,line,center,initial,bounds,clear,hint};
})();
