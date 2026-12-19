'use strict';

function createRailwayAudio(canvas,button,mixer){
  const parts=['music','ambience','effects'];
  const volume={music:0.85,ambience:0.64,effects:0.83};
  let muted=false,ctx,master,noise,bed,story,air,timer;
  let level,phase,age=0,index=0,nextBeat=0,nextBird=0,nextRustle=0,lastInput=0;
  let lastDistance=null,rolling=0,axle=0;
  const buses={},samples={};
  const dynamics={piano:.19,flute:.097,clarinet:.119,reed:.085,strings:.13,
    strum:.182,pizz:.222,bass:.176,marimba:.149,xylo:.115,bell:.129,wood:.26,whistle:.29};
  const clock=()=>ctx.currentTime;
  const wanted=()=>!muted&&!document.hidden&&!away;
  const active=()=>ctx&&wanted()&&ctx.state==='running';
  const gain=(output,value=1)=>{
    const node=ctx.createGain();
    node.gain.value=value;
    node.connect(output);
    return node;
  };
  function fade(node,to,seconds){
    const now=clock(),v=node.gain.value;
    node.gain.cancelScheduledValues(now);
    node.gain.setValueAtTime(v,now);
    node.gain.linearRampToValueAtTime(to,now+seconds);
  }
  function decode(){
    // The small embedded bank also works when index.html is opened from disk.
    const table=Float32Array.from({length:256},(_,i)=>{
      const x=(i-128)/127;
      return Math.sign(x)*(256**Math.abs(x)-1)/255;
    });
    for(const [name,root,data] of railSamples){
      const bytes=atob(data),buffer=ctx.createBuffer(1,bytes.length,22050);
      const channel=buffer.getChannelData(0);
      for(let i=0;i<bytes.length;i++)channel[i]=table[bytes.charCodeAt(i)];
      (samples[name]??=[]).push({root,buffer});
    }
    noise=ctx.createBuffer(1,44100*3,44100);
    const channel=noise.getChannelData(0);
    for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
  }

  function play(bus,name,key,length,level=1,delay=0){
    if(!active()||!bus)return;
    const sample=samples[name].reduce((a,b)=>Math.abs(a.root-key)<Math.abs(b.root-key)?a:b);
    const rate=2**((key-sample.root)/12);
    const t=clock()+delay,amp=dynamics[name]*level;
    const soft=['reed','strings','flute','clarinet'].includes(name);
    const end=t+Math.min(sample.buffer.duration/rate,length+(soft ? .13 : .23));
    const voice=gain(bus,0),v=voice.gain;
    v.setValueAtTime(0,t);
    v.linearRampToValueAtTime(amp,t+Math.min(length*.33,soft ? .041 : .002));
    v.setValueAtTime(amp,Math.max(t+0.045,end-Math.min(soft ? .19 : .29,(end-t)*.63)));
    v.linearRampToValueAtTime(0,end);
    function sound(speed,output){
      const source=ctx.createBufferSource();
      source.buffer=sample.buffer;
      source.playbackRate.value=speed;
      source.connect(output);
      source.start(t);
      source.stop(end);
    }
    sound(rate,voice);
    // Two slightly detuned reeds give the windmill theme a gentle tremolo.
    if(name==='reed')sound(rate*1.006,gain(voice,.31));
  }
  function sequence(bus,instrument,keys,gap,length,strength,delay=0){
    keys.forEach((key,i)=>play(bus,instrument,key,length,strength,delay+gap*i));
  }

  function breeze(bus,freq,quality,length,volume,delay=0){
    const t=clock()+delay;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=noise;
    source.loop=true;
    filter.type='bandpass';
    filter.frequency.value=freq;
    filter.Q.value=quality;
    const v=gain(bus,0);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(volume,t+Math.min(length*.2,length<1 ? .025 : .6));
    v.gain.exponentialRampToValueAtTime(.0001,t+length);
    source.connect(filter).connect(v);
    source.start(t,Math.random()*2);
    source.stop(t+length);
  }
  function chirp(bus,frequency,strength,delay=0){
    const t=clock()+delay;
    const voice=ctx.createOscillator(),v=gain(bus,0);
    voice.frequency.setValueAtTime(frequency,t);
    voice.frequency.exponentialRampToValueAtTime(frequency*1.31,t+.084);
    voice.frequency.exponentialRampToValueAtTime(frequency*.92,t+.174);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(strength,t+.033);
    v.gain.linearRampToValueAtTime(0,t+.18);
    voice.connect(v);
    voice.start(t);
    voice.stop(t+.185);
  }
  function ambience(now){
    const fire=phase==='snowWon'||phase==='homecoming'&&age>3;
    const cold=level==='snow'||level==='yard'||level==='star'||level==='finale'||level==='pass'||level==='moon'||phase==='climb';
    if(now>=nextRustle){
      nextRustle=now+1.4+Math.random()*1.7;
      if(fire){
        breeze(air,380,0.65,5,.125);
        for(let i=0;i<5;i++)breeze(air,800+Math.random()*2600,1.2,.055,.09,Math.random()*2);
      }else if(cold){
        breeze(air,355+Math.random()*190,1.55,6,.112);
      }else{
        breeze(air,level==='forest'?1550:1060,0.75,5,.065);
        breeze(air,490,1.5,4,.068);
        if(level==='valley'){
          for(let i=0;i<3;i++)breeze(air,240,2,.99,.1,i*.77);
        }else play(air,'marimba',77+Math.floor(Math.random()*8),.16,.16,.35);
      }
    }
    if(now<nextBird)return;
    nextBird=now+6+Math.random()*7;
    if(cold)return;
    if(level==='valley'){
      sequence(air,'wood',[43,48,42],.22,.21,.37);
      for(let i=0;i<4;i++)play(air,'wood',65+i%2,.1,.12,1+i*.15);
    }else{
      chirp(air,1460,.022);
      chirp(air,1790,.017,.24);
      if(level==='forest')chirp(air,1590,.014,.51);
    }
  }
  function schedule(){
    if(!active()||!level)return;
    const now=clock(),step=30/railwayScore.themes[level].bpm;
    if(nextBeat<now-.06)nextBeat=now+.02;
    while(nextBeat<now+.26){
      const flags={
        idle:now-lastInput>18&&phase!=='finalParade',
        musicBox:phase==='finalWon',
        friend:canvas.dataset.companion==='squirrel',
        wood:canvas.dataset.cargo?.includes('wood'),
        gear:canvas.dataset.cargo?.includes('gear')
      };
      const at=nextBeat;
      if(phase!=='snowWon'&&phase!=='climb'){
        railwayScore.play(level,index,flags,(name,key,length,level,delay)=>{
          play(bed,name,key,length,level,Math.max(0,at-now)+delay);
        });
      }
      index++;
      nextBeat+=step;
    }
    ambience(now);
  }

  function startLevel(){
    if(bed)fade(bed,0,.52);
    if(air)fade(air,0,.39);
    bed=gain(buses.music,0);
    air=gain(buses.ambience,0);
    fade(air,1,.52);
    index=0;
    lastInput=nextRustle=clock();
    nextBeat=clock()+.04;
    nextBird=clock()+3.6;
  }
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||!level)return;
    ctx=new Audio();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-9;
    limiter.ratio.value=5;
    limiter.knee.value=8;
    limiter.connect(ctx.destination);
    master=gain(limiter,0);
    for(const part of parts)buses[part]=gain(master,volume[part]);
    if(!noise)decode();
    startLevel();
    mixScene();
    ctx.addEventListener('statechange',stateChanged);
  }
  const playButton=document.getElementById('startSound');
  let away=false,waiting=false,checkTimer,hasPlayed=false,protectTap=false;
  function waitForStart(value){
    if(waiting===value)return;
    waiting=value;
    playButton.hidden=!value;
  }
  function stopScheduling(){
    clearInterval(timer);timer=null;
  }
  function sync(){
    if(!active()){stopScheduling();return;}
    if(timer)return;
    hasPlayed=true;protectTap=false;
    waitForStart(false);
    updateButton();
    fade(master,1,.12);
    schedule();
    timer=setInterval(schedule,55);
  }
  function resume(){
    if(!wanted()||!ctx)return;
    if(active()){sync();return;}
    // A blocked resume() can stay pending until a later user gesture.
    // Never make a touch wait for that earlier promise.
    if(ctx.state!=='closed')ctx.resume().then(sync).catch(()=>{});
  }
  function stateChanged(){
    const interrupted=!!timer&&!active();
    sync();
    if(interrupted&&wanted())restore();
  }
  function prepare(){
    if(ctx&&ctx.state!=='closed')return;
    stopScheduling();
    bed=story=air=null;
    const beat=index;
    try{
      init();
      if(hasPlayed)index=beat;
    }catch{
      if(ctx)ctx.close().catch(()=>{});
      ctx=null;
      waitForStart(false);
    }
  }
  // On some devices returning to the foreground precedes the audio device
  // becoming available. Verify that the audio clock actually starts moving.
  function verify(at,attempt){
    clearTimeout(checkTimer);
    checkTimer=setTimeout(()=>{
      if(!wanted()||!ctx)return;
      if(active()&&clock()>at){sync();return;}
      if(active()&&attempt===0){
        stopScheduling();
        ctx.suspend().then(resume).catch(resume);
      }else{
        if(ctx.state==='closed'||active()){
          // The old clock is stuck even after a suspend/resume cycle.
          master.disconnect();
          ctx.removeEventListener('statechange',stateChanged);
          ctx.close().catch(()=>{});
          ctx=null;
          prepare();
          protectTap=!!ctx&&!active();
        }
        resume();
      }
      if(attempt===0&&ctx)verify(clock(),1);
      else updateButton();
    },attempt===0?480:1050);
  }
  function restore(){
    if(!wanted()||!level)return;
    prepare();
    if(!ctx)return;
    protectTap=!active();
    if(!hasPlayed&&protectTap)waitForStart(true);
    resume();
    verify(clock(),0);
    updateButton();
  }
  function unlock(){
    if(!wanted())return;
    protectTap=false;
    waitForStart(false);
    prepare();
    if(!ctx)return;
    lastInput=clock();
    if(!active())verify(clock(),0);
    resume();
  }
  function wake(){
    const needed=waiting||protectTap;
    unlock();
    return needed;
  }
  function pause(){
    clearTimeout(checkTimer);
    stopScheduling();
    if(!ctx)return;
    master.gain.cancelScheduledValues(clock());
    master.gain.value=0;
    if(ctx.state==='running')ctx.suspend().catch(()=>{});
  }

  // Story time advances with the animation, so skipping a cutscene cancels its remaining cues.
  const family=[64,67,72,71,69,67];
  const cub=()=>sequence(story,'flute',[64,67,69,67],.225,.32,.89);
  const squirrel=()=>sequence(story,'pizz',[72,69,64,67,72],.129,.21,.94);
  const bird=()=>sequence(story,'flute',[79,81,84],.139,.16,.54);
  const strings=(keys,length)=>keys.forEach(key=>play(story,'strings',key,length,.53));
  function whistle(echo=false){
    play(buses.effects,'whistle',60,.93,.92);
    if(echo){
      play(buses.effects,'whistle',59.85,.9,.37,.23);
      play(buses.effects,'whistle',59.8,.9,.18,.46);
    }
  }
  const cues={
    finalIntro:[[0.32,whistle],[3.95,cub],[4.81,()=>effect('fixed')],[5.62,()=>effect('spring')],[7.3,()=>effect('redBell')],[8.72,()=>effect('goldBell')],[9.56,bird]],
    finalGift:[[0.38,()=>sequence(story,'bell',[72,76,79,84],0.21,1.42,0.78)]],
    finalOpen:[[0.1,()=>strings([48,55,60,64,67],3.6)],[2.85,whistle],[4.1,()=>sequence(story,'marimba',[60,64,67,72,76,79],0.27,0.49,0.71)]],
    finalParade:[[0.51,()=>strings([48,60,67,72],3.9)],[1.3,()=>sequence(story,'bell',[76,79,81,79],0.43,0.94,0.49)]],
    finalPhoto:[[0.11,()=>strings([48,55,60,64,67],4.6)],[1.27,()=>sequence(story,'bell',[76,79,81,79,74],0.47,1.15,0.69)],[6.93,()=>effect('rotate')]],
    finalWon:[[0.1,()=>sequence(story,'bell',[67,72,76,79,84],0.43,1.7,0.6)]],
    passIntro:[[0.71,bird],[3.43,()=>strings([60,64,67],2.84)],[5.66,()=>effect('place')],[6.83,()=>effect('fixed')],[7.31,cub],[12.06,()=>effect('lowHorn')],
      [14.22,()=>sequence(story,'bell',[72,76,79],0.48,0.89,0.59)],[16.43,bird],[19.85,whistle],[20.89,()=>effect('lowHorn')],[22.18,whistle],[24.86,()=>effect('lowHorn')]],
    passGrab:[[0.6,()=>effect('lift')]],passStow:[[1.18,()=>effect('place')]],
    passWon:[[0.19,whistle],[0.48,()=>sequence(story,'bell',[67,72,76,79,84],0.21,1.21,0.69)]],
    passBlock:[[1.28,cub]],passDelivery:[[1.01,()=>sequence(story,'bell',[72,76,79],0.55,1.16,0.73)],[2.56,()=>effect('lowHorn')]],
    passFinal:[[0.17,whistle],[0.58,()=>strings([60,64,67,72],3.2)],[2.27,bird]],
    starIntro:[[0.38,whistle],[4.76,bird],[7.26,()=>sequence(story,'bell',[67,72,76,79],.36,1,.54)],
      [10.51,()=>strings([60,64,67],3.76)],[15.99,bird],[19.54,cub],[21.31,()=>effect('lever')]],
    starSpring:[[.04,()=>effect('spring')]],
    starMiss:[[1.53,()=>effect('fixed')],[2.32,()=>effect('fixed')],[2.95,cub]],
    starLift:[[0.41,()=>effect('lever')],[1.62,()=>effect('place')],
      [2.19,()=>sequence(story,'marimba',[60,62,64,67,69,72,74,76],.36,.65,.53)],
      [6.17,()=>sequence(story,'bell',[72,76,79,84],.19,1.61,.91)],
      [6.51,()=>strings([60,64,67,72],3.4)],[8.96,()=>effect('lever')],
      [9.2,()=>sequence(story,'bell',[64,67,72,76,79,76,79,84],.38,1.21,.82)],
      [12.68,()=>strings([65,69,72],2.62)],[15.63,()=>effect('spring')],[17.33,whistle]],
    moonLeave:[[1.23,whistle]],
    moonIntro:[[0.23,()=>sequence(story,'bell',[69,72,76],.34,1.17,.78)],[4.36,bird],
      [5.23,()=>sequence(story,'piano',[60,67],.32,.82,.72)],
      [7.74,()=>play(story,'bell',79,1.08,.72)],[10.13,()=>play(story,'bell',84,1.2,.76)],[10.78,cub]],
    moonExit:[[.15,whistle],[1.21,()=>strings([60,64,67],3.13)],[3.87,bird],
      [5.14,()=>sequence(story,'bell',[72,67,76,72],.42,1.03,.87)]],
    yardDusk:[[0.43,()=>sequence(story,'bell',[67,72,76],.28,.85,.69)]],
    yardIntro:[[.53,()=>sequence(story,'marimba',[64,67,72],.42,.48,.76)],
      [2.34,()=>sequence(story,'pizz',[67,72,76],.29,.34,.75)],[5.73,whistle],
      [6.24,()=>sequence(story,'wood',[48,44,52,48,44,52,48,44],.32,.14,.42)],
      [10.04,()=>sequence(story,'pizz',[67,72,76,79,84],.47,.38,.87)],
      [12.67,()=>breeze(story,655,1.31,2.79,.2)],
      [13.19,()=>sequence(story,'wood',[48,44,52,48,44,48,46,44,40],.27,.18,.67)],
      [15.51,()=>sequence(story,'clarinet',[57,52],.71,.43,.94)],
      [16.96,()=>sequence(story,'piano',family.slice(0,3),.58,1.06,.88)],
      [19.37,bird],[21.47,()=>breeze(story,840,.87,1.25,.15)],[24.19,bird],
      [25.97,cub],[27.46,()=>sequence(story,'bell',[67,72,76],.27,.97,.78)],
      [29.14,whistle],[31.98,squirrel]],
    yardBoard:[[2.46,()=>sequence(story,'pizz',[67,72,76,79],.21,.43,.88)],[3.68,whistle]],
    yardExit:[[2.88,()=>strings([60,64,67],2.95)],[3.19,()=>sequence(story,'piano',family,.57,1.35,1.11)],
      [6.09,()=>strings([60,67,72],2.53)],[7.7,()=>sequence(story,'marimba',[67,72,76,79],.18,.31,.72)],
      [9.35,()=>sequence(story,'bell',[72,76,79,84],.19,.98,.74)],
      [12.26,bird],[14.67,()=>sequence(story,'bell',[81,76,69],.21,.45,.69)]],
    wind:[[1.6,cub],[4.57,whistle]],
    boarding:[[.22,cub]],
    photo:[[.36,()=>sequence(story,'piano',family.slice(0,3),.58,1.52,1.03)]],
    depart:[[.64,()=>whistle(true)]],
    acorn:[[.15,squirrel],[1.31,()=>sequence(story,'marimba',[79,77,76,72,69,67,64,60],.22,.29,.74)],
      [3.45,()=>{chirp(air,1120,.041);chirp(air,1520,.027,.19);}]],
    gift:[[.63,cub],[1.7,squirrel],[3.39,()=>sequence(story,'bell',[72,76,79],.24,.87,.59)]],
    farewell:[[.55,squirrel]],
    loading:[[.72,()=>sequence(buses.effects,'wood',canvas.dataset.destination==='gear'?[62,69,67]:[44,48,43],.28,.22,.69)]],
    repair:[[.16,()=>sequence(story,'strum',[48,55,60,64,67,72,76,79],.39,.83,.92)],
      [1.28,()=>sequence(buses.effects,'wood',[43,49,44,52],.36,.33,.84)]],
    overBridge:[[0,()=>{whistle();sequence(story,'reed',[60,64,67,72,76,72],.36,.48,1.04);}],
      [1.86,bird]],
    followBird:[[.1,bird],[.52,()=>sequence(story,'reed',[67,69,71,72],.34,.41,.84)]],
    climb:[[0,()=>sequence(story,'strum',[55,60,64,67,69,72,76],.31,.68,.96)],
      [1.58,()=>strings([60,67],2.55)],
      [2.58,()=>sequence(story,'bell',[76,79,81,84],.54,1.17,.63)],
      [4.94,()=>whistle(true)]],
    snowArrival:[[.11,()=>sequence(story,'bell',[81,79,76],.51,1.05,.79)]],
    footprints:[[1.24,()=>fade(bed,0,.42)],[3.53,()=>{fade(bed,.47,1.1);sequence(story,'piano',[60,64,67,69],.45,.75,.68);}],[4.55,bird]],
    lookout:[[.43,cub],[1.51,()=>sequence(story,'clarinet',[57,52],.43,.56,1.1)],
      [2.79,bird],[3.43,()=>sequence(story,'marimba',[64,67,69,72,76],.27,.53,.68)],
      [5.21,()=>sequence(story,'piano',family.slice(3),.61,1.3,1.09)],
      [7.52,()=>{strings([60,64,67],2.17);sequence(story,'bell',[72,76,79],.32,.87,.71);}]],
    reunion:[[.26,()=>strings([48,55,60],2.54)],
      [.41,()=>sequence(story,'piano',family,.66,1.65,1.23)],
      [2.17,()=>strings([53,60,64],1.88)],[3.61,()=>strings([55,59,62],1.79)],[4.45,bird]],
    homecoming:[[.2,()=>strings([60,64,67],2.15)],[2.53,()=>sequence(story,'bell',family,.64,1.57,.83)],
      [3.72,()=>strings([57,60,64],1.96)],[6.49,()=>sequence(story,'piano',[48,55,64,72],.14,1.55,.77)]]
  };
  const departing=new Set(['starRide','moonRide','yardBoard','yardExit','drive','crossing','trial','snowRide','outbound']);
  const arriving=new Set(['boarding','acorn','gift','farewell','pause','loading','repair','shortage','missing','snowPause','lookout','reunion','homecoming']);
  const quietScenes={finalIntro:.62,finalGift:.6,finalOpen:.51,finalPhoto:.37,finalWon:.55,passIntro:.58,passDelivery:.62,passFinal:.56,starIntro:.52,starLift:.55,starMiss:.5,starWon:.75,moonLeave:.41,moonIntro:.49,moonBlocked:.58,moonExit:.4,moonWon:.65,yardExit:.25,yardDusk:.17,yardIntro:.51,yardWon:.37,photo:.18,acorn:.49,gift:.5,repair:.46,overBridge:.47,followBird:.32,climb:0,
    snowArrival:.42,footprints:.45,lookout:.24,reunion:.14,homecoming:.13,snowWon:0,won:.42};
  function mixScene(){
    if(story)fade(story,0,.135);
    story=gain(buses.music);
    fade(bed,quietScenes[phase]??1,phase==='climb' ? .8 : .32);
    if(phase==='footprints'&&age>1.24&&age<3.53)fade(bed,0,.05);
  }
  function setPhase(name){
    const changed=level!==canvas.dataset.level;
    const restart=['wind','tunnel','valleyIntro','footprints'].includes(name)&&phase!=='snowArrival';
    const previous=phase;
    level=canvas.dataset.level;
    phase=name;
    age=0;
    lastDistance=null;
    if(!ctx)return;
    if(changed||restart)startLevel();
    mixScene();
    if(!active())return;
    if(departing.has(phase))whistle();
    if(arriving.has(phase)||phase==='footprints'&&previous==='snowArrival'){
      breeze(buses.effects,1460,.72,.75,.23);
    }
    if(['missing','pause','snowPause'].includes(phase))sequence(buses.effects,'marimba',[65,60],.17,.31,.8);
    if(phase==='won')sequence(story,'marimba',[60,64,67,72],.16,.49,.84);
    if(phase==='snowWon'){play(story,'bell',72,1.42,.53);nextRustle=clock();}
  }
  function tick(dt){
    const before=age;
    age+=dt;
    if(!active())return;
    for(const [at,perform] of cues[phase]||[]){
      if(at>=before&&at<age)perform();
    }
  }
  function travel(distance){
    const d=lastDistance===null?0:Math.abs(distance-lastDistance);
    lastDistance=distance;
    if(!active()||d===0||d>2.1)return;
    rolling+=d;
    if(rolling<.71)return;
    rolling%=.71;
    const bridge=phase==='overBridge'||phase==='onward'||phase==='valleyIntro';
    const tunnel=phase==='tunnel'||phase==='climb'&&age>5||phase==='depart'&&age>1.14;
    const key=(bridge?39:47)+[0,3,0,-2][axle++%4];
    play(buses.effects,'wood',key,.115,axle%2 ? .51 : .34);
    if(bridge)play(buses.effects,'bass',43,.12,.31);
    if(tunnel)play(buses.effects,'wood',key,.16,.21,.135);
    if(axle%4===0)breeze(buses.effects,960,1,.24,.072);
  }
  function effect(action){
    const bus=buses.effects;
    if(!active())return;
    switch(action){
      case 'redBell': sequence(bus,'bell',[72,76],.15,1.52,.94);break;
      case 'goldBell': sequence(bus,'bell',[79,84],.16,1.6,.91);break;
      case 'lowHorn': play(bus,'whistle',53,.96,.86);break;
      case 'highHorn': whistle();break;
      case 'spring': play(bus,'wood',43,.24,.71);sequence(bus,'bell',[79,83,86],.127,.88,.72);break;
      case 'moonLight': sequence(bus,'bell',[72,76,79,84],.205,.81,.76);break;
      case 'roll': play(bus,'wood',47,.11,.49);break;
      case 'lift': play(bus,'wood',55,.12,.69);break;
      case 'remove': sequence(bus,'wood',[44,51],.066,.135,.71);break;
      case 'rotate': sequence(bus,'wood',[61,68],.052,.088,.6);break;
      case 'fixed': sequence(bus,'wood',[35,37],.136,.17,.75);break;
      case 'place': play(bus,'wood',48,.15,.73);play(bus,'marimba',67,.28,.72,.05);break;
      case 'ready': play(bus,'wood',48,.17,.73);sequence(bus,'marimba',[60,64,67],.103,.34,.91,.048);break;
      case 'helper': sequence(bus,'marimba',[72,76],.18,.27,.66);break;
      case 'lever': sequence(bus,'wood',[46,60],.087,.135,.91);break;
      case 'drop': play(bus,'wood',42,.17,.48);break;
    }
  }

  const storageKey='rail-sound-v1';
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved){
      muted=saved.muted===true;
      for(const part of parts)if(Number.isFinite(saved[part]))volume[part]=Math.max(0,Math.min(saved[part],1));
    }
  }catch{ /* Volume settings remain usable in private browsing. */ }
  function updateButton(){
    const needsSound=!!(ctx&&wanted()&&!active());
    button.toggleAttribute('data-wake',needsSound);
    button.setAttribute('aria-pressed',String(muted));
    button.setAttribute('aria-label',(muted||needsSound?'打开声音':'静音')+'，长按调节音量');
  }
  function save(){
    try{localStorage.setItem(storageKey,JSON.stringify({...volume,muted}));}catch{}
    updateButton();
  }
  updateButton();
  let press,held=false;
  function showMixer(open){
    mixer.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  }
  function cancelPress(){clearTimeout(press);}
  button.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    held=false;
    button.setPointerCapture(e.pointerId);
    press=setTimeout(()=>{held=true;showMixer(mixer.hidden);},530);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,cancelPress);
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('click',e=>{
    if(held&&e.detail!==0){held=false;return;}
    if(!mixer.hidden){showMixer(false);return;}
    if(button.hasAttribute('data-wake')){unlock();return;}
    muted=!muted;
    if(muted)pause();else unlock();
    save();
  });
  for(const input of mixer.querySelectorAll('input')){
    const name=input.name;
    input.value=Math.round(volume[name]*100);
    input.addEventListener('input',()=>{
      muted=false;
      volume[name]=Number(input.value)/100;
      unlock();
      if(ctx)fade(buses[name],volume[name],.04);
      save();
    });
    input.addEventListener('change',()=>{
      if(!active())return;
      if(name==='effects')effect('place');
      if(name==='ambience')chirp(air,1420,.037);
      if(name==='music')play(buses.music,'piano',67,.59,.75);
    });
  }
  playButton.addEventListener('click',unlock);
  function gesture(e){
    if(button.contains(e.target)||playButton.contains(e.target))return;
    if(!mixer.hidden&&!mixer.contains(e.target))showMixer(false);
    // The canvas checks whether the press is waking audio before it can skip.
    if(e.target===canvas&&e.type==='pointerdown')return;
    unlock();
  }
  for(const type of ['pointerdown','pointerup','touchend'])document.addEventListener(type,gesture,{capture:true,passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')showMixer(false);
    if(e.target===button&&e.key==='ArrowDown'){
      e.preventDefault();showMixer(true);mixer.querySelector('input').focus();
    }
    unlock();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelPress();pause();}
    else restore();
  });
  window.addEventListener('pagehide',()=>{away=true;cancelPress();pause();});
  window.addEventListener('pageshow',()=>{away=false;restore();});
  window.addEventListener('focus',restore);
  return {setPhase,tick,travel,effect,unlock,wake,restore,get waiting(){return waiting;}};
}
