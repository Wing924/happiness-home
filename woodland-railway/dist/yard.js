'use strict';

// Shared by the freight yard and the moonlit railway.
function makeWinterVillage(K,root){
  const {group,material:m,plank,box,blob,cyl,mesh,batch,random}=K;
  const T=THREE;
  const snow=m('#d6e7ff'),white=m('#fff7e5'),pine=m('#194957',true),spruce=m('#23676c',true);
  const bark=m('#613a34',true),oak=m('#ca8050',true),honey=m('#efa958',true),red=m('#cb3d35',true);
  const ink=m('#323044'),gold=m('#ffc66c',true),slate=m('#365070',true),mint=m('#28867d',true);
  const warm=new T.MeshBasicMaterial({color:0xffdf8c}),lit=new T.MeshBasicMaterial({color:0xfff5c9});
  const fixed=group(root),surround=group(root);
  const disc=document.createElement('canvas');
  disc.width=disc.height=128;
  const pen=disc.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[0.18,0.63],[0.44,0.21],[0.72,0.06],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')');
  pen.fillStyle=gradient;pen.fillRect(0,0,128,128);
  const soft=new T.CanvasTexture(disc);
  function glow(parent,x,y,z,d,alpha=0.5,color=0xffb141){
    const light=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,opacity:alpha,
      depthWrite:false,blending:T.AdditiveBlending}));
    light.position.set(x,y,z);light.scale.set(d,d,1);parent.add(light);
    return light;
  }
  const lamps=[];
  function lantern(x,z){
    cyl(fixed,slate,x,0.98,z,0.072,0.12,1.96,12);
    cyl(fixed,bark,x,0.23,z,0.18,0.23,0.55,10);
    for(const y of [0.47,1.63,2.14])cyl(fixed,gold,x,y,z,0.129,0.137,0.076,12);
    cyl(fixed,ink,x,1.83,z,0.285,0.172,0.14,8);
    cyl(fixed,warm,x,2.11,z,0.237,0.186,0.47,8);
    for(const s of [-1,1])box(fixed,bark,x+s*0.202,2.11,z,0.044,0.51,0.044);
    cyl(fixed,red,x,2.42,z,0.072,0.39,0.232,8);
    cyl(fixed,snow,x,2.498,z,0.093,0.336,0.168,8);
    blob(fixed,gold,x,2.611,z,0.079,0.11,0.079,1);
    glow(root,x,2.26,z+0.235,2.63,0.74);
    lamps.push([x,z]);
  }
  function tree(x,z,s,y=0){
    const p=group(surround,x,y,z);
    p.scale.setScalar(s);
    cyl(p,bark,0,0.35,0,0.152,0.18,0.9,9);
    for(let j=0;j<3;j++){
      const r=1.13-0.224*j,y=1.18+0.69*j;
      cyl(p,j%2?spruce:pine,0,y,0,0.05,r,1.36,9).rotation.y=j;
      cyl(p,snow,0,y+0.18,0,0.038,r*0.93,1.28,9).rotation.y=j;
    }
    blob(p,snow,0,0,0,1.02,0.22,0.89,1);
  }
  function windowPane(p,x,y,z,w=0.73){
    box(p,bark,x,y,z,w+0.139,0.84,0.089);
    for(const a of [-1,1])for(const b of [-1,1])
      box(p,warm,x+a*w*0.24,y+b*0.161,z+0.054,w*0.395,0.267,0.051);
    box(p,snow,x,y-0.418,z+0.058,w+0.24,0.094,0.2);
  }
  function chalet(x,z,s,color,y=0){
    const p=group(fixed,x,y,z);p.scale.setScalar(s);
    box(p,oak,0,0.925,0,3.3,1.85,2.36);
    box(p,oak,0,1.75,0,2.21,2.21,2.27).rotation.z=Math.PI/4;
    for(const sign of [-1,1]){
      box(p,bark,1.54*sign,0.97,1.18,0.14,1.94,0.14);
      box(p,color,sign*0.91,2.454,0,2.53,0.232,2.98).rotation.z=-sign*0.679;
      box(p,snow,sign*0.87,2.605,0,2.52,0.184,2.95).rotation.z=-sign*0.679;
      windowPane(p,sign*0.987,1.08,1.209,0.592);
      glow(root,x+s*sign*0.987,y+1.16*s,z+s*1.37,1.86*s,0.37);
    }
    box(p,mint,0,0.756,1.191,0.861,1.512,0.148);
    blob(p,gold,0.261,0.761,1.294,0.071,0.071,0.049,1);
    cyl(p,warm,0,2.17,1.169,0.258,0.258,0.128,16).rotation.x=QUARTER;
    box(p,bark,0.97,2.88,-0.28,0.445,1.52,0.58);
    box(p,snow,0.97,3.67,-0.28,0.54,0.124,0.68);
  }
  function star(parent,mat,r){
    const outline=new T.Shape();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,d=j%2?r*0.492:r;
      outline[j?'lineTo':'moveTo'](d*Math.sin(a),d*Math.cos(a));
    }
    outline.closePath();
    return mesh(parent,K.extrude(outline,0.098,0.023),mat);
  }
  function groundSnow(y=-0.01,shade='#667ec2',back=-30){
    // Bake pools of amber light into the snow instead of adding a light per lantern.
    const landscape=new T.PlaneGeometry(92,30-back,184,(30-back)*2).rotateX(-QUARTER).translate(0,0,(30+back)/2);
    const pos=landscape.attributes.position,colors=[],color=new T.Color();
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i);
      let brightness=0;
      for(const [a,b] of lamps)brightness+=Math.exp(-((a-x)**2+(b-z)**2)/3.94);
      color.set(shade).lerp(new T.Color('#ffd8a4'),Math.min(1,brightness));
      colors.push(color.r,color.g,color.b);
    }
    landscape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const ground=mesh(root,landscape,new T.MeshStandardMaterial({vertexColors:true}),0,y,0);
    ground.castShadow=false;
  }
  function observatory(x,z){
    const beacon=new T.MeshStandardMaterial({color:'#e39938',emissive:'#ffab27',emissiveIntensity:2.1});
    const hill=group(root,x,0,z);
    blob(hill,snow,0,0,0,6.2,2.91,4.92,2);
    cyl(hill,oak,0,3.41,0,1.61,1.99,2.8,16);
    cyl(hill,bark,0,4.72,0,1.89,1.89,0.235,16);
    blob(hill,slate,0,4.92,0,1.85,1.53,1.85,3);
    cyl(hill,gold,0,4.95,0,1.87,1.87,0.165,20);
    for(const a of [-1,-0.5,0,0.5,1]){
      const win=group(hill,Math.sin(a)*1.745,3.825,Math.cos(a)*1.745);
      win.rotation.y=a;
      box(win,warm,0,0,0,0.32,0.78,0.115);
    }
    cyl(hill,ink,0,6.66,0,0.062,0.077,0.82);
    const peak=star(hill,beacon,0.75);
    peak.position.y=7.43;peak.rotation.x=-0.47;
    const halo=glow(hill,0,7.56,0.28,5.34,0.79);
    const telescope=group(hill,1.01,5.71,0.38);
    telescope.rotation.z=-1.13;
    cyl(telescope,slate,0,1.01,0,0.418,0.29,2.16);
    cyl(telescope,gold,0,2.16,0,0.485,0.485,0.33);
    cyl(telescope,ink,0,2.35,0,0.367,0.367,0.1);

    // A wooden perch keeps the messenger clear of the curved observatory dome.
    cyl(hill,bark,-2.29,2.37,1.24,0.11,0.153,2.13,10);
    plank(hill,oak,-2.29,3.34,1.24,1.08,0.107,0.61,0.125);
    for(const s of [-1,1])blob(hill,snow,s*0.76,6.177,-0.22,0.893,0.202,0.81,2);
    return {hill,beacon,halo};
  }
  return {fixed,surround,snow,white,bark,oak,honey,red,ink,gold,slate,mint,warm,lit,soft,
    glow,lantern,tree,windowPane,chalet,star,groundSnow,observatory};
}

function makeYardScene(K,root){
  const {group,material:m,plank,box,blob,cyl,mesh,batch,random}=K;
  const {gates,depot,line,cell}=yardPuzzle;
  const T=THREE;
  const {fixed,surround,snow,white,bark,oak,honey,red,ink,gold,slate,mint,warm,lit,soft,
    glow,lantern,tree,windowPane,chalet,star,groundSnow,observatory}=makeWinterVillage(K,root);
  // The freight shed occupies exactly three permanent cells.
  const shed=group(fixed,-3.15,0.16,-5.25);
  box(shed,oak,0,0.755,0,5.83,1.51,1.77);
  for(const x of [-2.11,2.11])windowPane(shed,x,0.88,0.895,0.87);
  for(const x of [-2.82,-1.38,1.38,2.82])box(shed,bark,x,0.753,0.916,0.122,1.51,0.115);
  for(const sign of [-1,1]){
    box(shed,mint,0.618*sign,0.718,0.911,1.183,1.43,0.087);
    box(shed,honey,0.618*sign,0.741,0.987,1.592,0.092,0.05).rotation.z=0.81*sign;
    box(shed,red,0,1.805,0.52*sign,6.062,0.209,1.287).rotation.x=0.476*sign;
    box(shed,snow,0,1.977,0.508*sign,6.04,0.146,1.302).rotation.x=0.476*sign;
  }
  for(let j=0;j<13;j++)blob(shed,snow,(j-6)*0.459,1.674,1.018,0.34,0.104+random()*0.09,0.216,1);
  box(shed,bark,-2.02,2.31,-0.14,0.56,1.34,0.56);
  box(shed,snow,-2.02,3.02,-0.14,0.712,0.156,0.71);
  for(const [mat,r,z] of [[bark,0.56,1.121],[gold,0.488,1.22],[lit,0.409,1.287]])
    cyl(shed,mat,0,1.952,z,r,r,0.119,28).rotation.x=QUARTER;
  box(shed,ink,0,2.088,1.366,0.063,0.303,0.036);
  box(shed,ink,0.085,2.032,1.369,0.057,0.243,0.037).rotation.z=-0.79;

  function tracks(board){
    const n=board.size,width=n*cell;
    const p=group(fixed,board.x,0,0);
    plank(p,bark,0,-0.314,0,width+0.42,0.345,width+0.42,0.32);
    plank(p,honey,0,0.008,0,width+0.237,0.086,width+0.237,0.21);
    // All rails are flush at crossings. Run only the lines that have rolling stock.
    for(let row=0;row<n;row++)for(let col=0;col<n;col++){
      if(board===depot&&row===0&&col<3)continue;
      const x=(col-(n-1)/2)*cell,z=(row-(n-1)/2)*cell;
      plank(p,(col+row)%2?m('#c38a60',true):m('#cd9364',true),x,0.114,z,2.015,0.042,2.015,0.086);
      const across=board.cars.some(c=>c.horizontal&&c.lane===row);
      const vertical=board.cars.some(c=>!c.horizontal&&c.lane===col);
      for(const s of [-1,1]){
        if(across)box(p,bark,x,0.197,z+s*0.45,cell,0.087,0.14);
        if(vertical)box(p,bark,x+s*0.45,0.197,z,0.14,0.088,cell);
        for(const a of [-1,1])cyl(p,m('#815235'),x+a*0.86,0.18,z+0.856*s,0.043,0.046,0.03,7);
      }
      if(!across&&!vertical)box(p,snow,x,0.182,z,1.97,0.061,1.97);
    }
    for(const s of [-1,1])for(let j=0;j<n*2;j++){
      const v=-width/2+(j+0.48)*cell/2;
      blob(p,snow,v,0.139,s*(width/2+0.118),0.64,0.09+random()*0.1,0.19,1);
      if(Math.abs(v-line)>1.22)blob(p,snow,s*(width/2+0.115),0.151,v,0.19,0.127,0.63,1);
    }
  }
  tracks(gates);tracks(depot);
  for(const [start,end] of [[-37,-22.2],[-13.8,-6.3],[6.3,27]]){
    const mid=(start+end)/2;
    box(fixed,oak,mid,0.052,line,end-start,0.182,1.45);
    for(let x=start+0.25;x<end;x+=0.55)box(fixed,bark,x,0.157,line,0.214,0.088,1.62);
    for(const s of [-1,1])box(fixed,ink,mid,0.211,line+s*0.45,end-start,0.088,0.132);
  }
  for(const x of [-9.16,9.16]){
    const p=group(fixed,x,0,0.79);
    plank(p,bark,0,0,0,4.37,0.17,1.85);
    for(let i=-4;i<=4;i++)plank(p,i%2?oak:honey,0.463*i,0.182,0,0.399,0.079,1.77,0.04);
    for(const sign of [-1,1])lantern(x+1.93*sign,1.475);
  }
  chalet(9.96,-4.37,1.13,red);chalet(-10.09,-4.31,0.94,slate);
  chalet(-22.42,-6.23,1.28,red);chalet(13.7,-5.38,0.92,slate);
  for(const [x,z] of [[-6.78,-4.1],[6.91,-3.24],[-6.88,5.84],[6.86,5.84],
    [-21.87,-4.72],[-13.44,-2.69],[-22.85,3.49],[-13.62,4.46],[14.06,-2.74]])lantern(x,z);
  for(const [x,z,s] of [[-7.83,-5.61,1.2],[7.79,-5.45,1.05],[-7.96,4.85,0.61],[8.26,4.34,0.82],
    [-11.35,6.56,1.25],[10.26,6.04,1.46],[-7.19,7.49,1], [7.57,7.88,1.12],
    [-23.49,-3.23,1.14],[-12.58,3.79,1.25],[-22.98,5.51,1.22],[12.98,1.95,1.31]])tree(x,z,s);
  for(const [x,z,s] of [[-31.55,-3.75,1.12],[-25.94,-4.98,1.37],[-25.27,2.39,1.09],[-32.36,2.51,1.3]])tree(x,z,s);
  lantern(-26.85,1.73);
  for(let x=-31;x<24;x+=1.74){
    for(const z of [-11.4,-8.61,10.23]){
      tree(x+random()*0.655,z+random()*0.92,0.73+random()*0.8);
    }
  }
  for(let i=0;i<32;i++){
    const x=random()*45-27;
    blob(surround,snow,x,-0.18,(i%2?1:-1)*(7.26+random()*2.57),1.98,0.45,1.04,1);
  }
  for(const [x,z,n] of [[-6.03,7.47,5],[3.08,7.47,5],[-20.87,5.31,9],[-0.23,-7.24,9]]){
    for(let j=0;j<=n;j++){
      const a=x+j*0.692;
      box(surround,bark,a,0.46,z,0.15,0.92,0.152);
      blob(surround,snow,a,0.956,z,0.119,0.087,0.111,1);
    }
    for(const y of [0.29,0.658])box(surround,oak,x+0.346*n,y,z,0.7*n,0.112,0.112);
    box(surround,snow,x+0.346*n,0.747,z,0.701*n,0.077,0.126);
  }
  for(const x of [-5.27,-1.04])glow(root,x,1.16,-4.08,2.56,0.48);
  // Warm bulbs are tucked under the edges of the snowy timber eaves.
  for(let i=0;i<16;i++){
    const x=(i-7.5)*0.359;
    if(Math.abs(x)<0.62)continue;
    const y=1.45+0.099*Math.cos((i-0.5)*Math.PI/3);
    box(shed,ink,x,y+0.089,1.079,0.028,0.21,0.022);
    blob(shed,i%2?lit:warm,x,y,1.079,0.062,0.077,0.066,1);
  }
  batch(fixed);
  groundSnow();
  const {hill,beacon,halo}=observatory(6.7,-15.48);
  for(let i=0;i<13;i++){
    const x=(i-6)*1.36;
    tree(x+6.7,-20.38+Math.sin(i),0.84+random()*0.87);
  }
  for(const side of [-1,1]){
    for(let j=0;j<4;j++)tree(6.7+side*(4.09+random()*1.27),-16.87+j*1.55,0.65+random()*0.62);
    for(let j=0;j<6;j++){
      const p=group(hill,0.06,2.95,0);
      p.rotation.y=side*(0.22+j*0.182);
      cyl(p,bark,0,-0.36,2.9,0.063,0.081,0.77,9);
      box(p,honey,0,0,2.9,0.58,0.089,0.14);
      blob(p,snow,0,0.079,2.9,0.33,0.073,0.109,1);
    }
  }
  batch(surround);
  const falling=new T.BufferGeometry(),count=555;
  const flakes=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<count;i++)flakes.setXYZ(i,random()*29-14.5,random()*12,random()*27-13.5);
  falling.setAttribute('position',flakes);
  const snowfall=new T.Points(falling,new T.PointsMaterial({map:soft,color:0xffffff,size:0.417,
    depthWrite:false,transparent:true,opacity:0.97}));
  snowfall.frustumCulled=false;
  root.add(snowfall);
  // Thin drifts blow across both yards when the storm sets the freight cars rolling.
  const drifts=Array.from({length:12},()=>{
    const drift=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xe9f4ff,
      transparent:true,depthWrite:false}));
    root.add(drift);
    return drift;
  });
  const smoke=Array.from({length:5},()=>blob(root,snow,0,0,0,0.26,0.26,0.26,1));
  for(const p of smoke)p.castShadow=false;
  function weather(dt,time,focus,wind){
    const squall=Math.max(0,(wind-0.35)/1.28);
    snowfall.material.opacity=0.81+0.19*squall;
    snowfall.material.size=0.417+0.41*squall;
    drifts.forEach((p,i)=>{
      p.visible=squall>0;
      if(!p.visible)return;
      const u=(time*0.74+i*0.433)%1;
      p.position.set(focus.x+24*u-12,2.17+0.16*(i%4),focus.z+i-5.5+0.44*Math.sin(5*u+i));
      p.scale.set(5.7+1.27*(i%3),0.39+0.18*(i%4),1);
      p.material.opacity=0.49*Math.sin(Math.PI*u)*squall;
      p.material.rotation=0.11*Math.cos(5*u+i);
    });
    snowfall.position.x=focus.x;
    snowfall.position.z=focus.z;
    for(let i=0;i<count;i++){
      let x=flakes.getX(i)+dt*(0.22+wind*1.88+0.19*Math.cos(time*1.36+i));
      let y=flakes.getY(i)-dt*(0.67+wind*0.52+(i%11)*0.072);
      if(x>14.5)x-=29;
      if(y<0)y+=12;
      flakes.setXY(i,x,y);
    }
    flakes.needsUpdate=true;
    smoke.forEach((p,i)=>{
      const u=(time*0.29+i/5)%1;
      p.position.set(-5.17+u*(1.06+wind),3.16+u*2.16,-5.39);
      p.scale.setScalar(1.11*Math.sin(u*Math.PI));
    });
  }
  const cars=[gates,depot].map(board=>board.cars.map((car,i)=>i?makeFreightCar(K,root,car):null));
  const kids=[makeYardRabbit(K,root,white,mint,0.73),makeYardRabbit(K,root,m('#ffce91'),red,0.71)];
  const mum=makeYardRabbit(K,root,white,m('#dd5283'),1.21);
  const squirrel=makeSquirrel(K,root);
  squirrel.scale.setScalar(0.77);
  const {bird,wings}=makeMessenger(K,root,white,gold,ink);
  const lamp=makeLantern(K,root,gold,ink);
  glow(lamp,0,0.42,0.19,1.98,0.83);
  const scarf=makeRedScarf(K,root,red,white).scarf;
  const gift=group(root);
  star(gift,warm,0.337);
  glow(gift,0,0,0.17,1.93,0.78);
  const markers=[];
  for(let j=0;j<6;j++){
    const marker=group(root);
    for(const x of [-1,1]){
      box(marker,warm,x*0.145,0,0,0.133,0.054,0.47).rotation.y=-x*0.79;
    }
    markers.push(marker);
  }
  const signal=group(root,6.64,0.114,line);
  for(let j=0;j<3;j++){
    const pair=group(signal,j*0.43,0,0);
    for(const s of [-1,1])box(pair,lit,0,0.167,0.171*s,0.125,0.072,0.49).rotation.y=-s*0.78;
  }
  const keyLight=new T.PointLight(0xffbe68,7,6.5,1.6);
  root.add(keyLight);
  return {cars,kids,mum,squirrel,bird,wings,lamp,scarf,gift,beacon,halo,weather,markers,signal,keyLight};
}
