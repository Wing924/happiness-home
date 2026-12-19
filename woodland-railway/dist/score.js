'use strict';

// Eight characters per bar. 1 is middle C, 8 is the octave, a is high E.
// A dash sustains the preceding note and a dot leaves space for the accompaniment.
const railwayScore = (() => {
  const degrees=[0,60,62,64,65,67,69,71,72,74,76,77,79];
  const chords={
    C:[48,55,60,64,67],G:[43,55,59,62,67],Am:[45,52,57,60,64],
    F:[41,53,57,60,65],Dm:[50,53,57,62,65],Em:[40,52,55,59,64]
  };
  const themes={
    pond:{bpm:76,lead:['piano','flute','marimba'],
      harmony:'C G Am Em F C Dm G Am Em F C Dm Am G G C G Am Em F Dm G C',
      melody:[
        '3-5-6-5-','2---.23-','6-8-7-6-','5----.3.',
        '4-6-5-4-','3--.132-','2-4-6-4-','5---.2..',
        '6--.865-','7-5-3---','4--.684-','5-----..',
        '2-4-6---','3--.6-3-','2-3-5-7-','9---....',
        'a-8-6-5-','7--.5-2-','3-6-8-6-','5---3-2-',
        '1-4-6---','4-3-2---','2-5-7-9-','8-----..'
      ]},
    forest:{bpm:96,lead:['pizz','clarinet','xylo','pizz'],
      harmony:'C C F G Am Dm G C Em Am Dm G Em F Dm G C C F G Am Dm G C F C G Am F Dm G C',
      melody:[
        '3.535.8.','..5.3-1.','4.646.8.','7-5-2-..',
        '6.868.6.','4.2.4-6.','7.9.7.5.','8---....',
        '5-3.5-7.','6---..31','2-4.6-8.','7-5-2-..',
        '3-5.7-5.','6-8.6-4.','2.34..6.','5---....',
        '3.535.8.','a.8.5-3.','4.646.8.','9-7-5-..',
        'a.8.6.3.','4.2.6-4.','5.79..7.','8---..5.',
        '6-4.1.4.','5.3.1-..','2.575.9.','8-6-3-..',
        '4.686.4.','2..46-4.','5.2.7.9.','8-----..'
      ]},
    valley:{bpm:104,lead:['reed','strum','clarinet','reed'],
      harmony:'C G C C F C G G Am Em F C Dm Am G G C G C Am F C G C F C G Am Dm G G C',
      melody:[
        '5-335-8-','7.5.2-5-','3-135-3-','1---..3.',
        '4-466-8-','5-3.1-3-','2-357-5-','2---..5.',
        '6.8.a-8-','7.5.3-5-','6-468-6-','5---..3.',
        '2-246-4-','3-136-3-','2.5.7-9-','5---....',
        '5-335-8-','7.9.7-5-','8-53a-8-','6---..3.',
        '4-466-8-','5.3.1-3-','2-357-9-','8---..5.',
        '6-468-6-','5-135-3-','2-357-9-','8---6-3-',
        '4.2.6-4-','5-237-5-','9-7.5-7-','8-----..'
      ]},
    finale:{bpm:86,lead:['bell','clarinet','strings','piano'],
      harmony:'C G Am Em F C Dm G C F G C Am F Dm G C Em F C Am Dm G C C G Am Em F Dm G C',
      melody:[
        '3-5-6-5-','2---.23-','6-8-7-6-','5----.3.',
        '4-6-5-4-','3--.132-','2-4-6-4-','5---.2..',
        '3.5.838.','6.8.a-6-','7-9.757.','8---.53.',
        '6-8.a-8-','4.6.868.','9-6-4-2-','5---..7.',
        '8-5-3-5-','7-5-3-..','6-8-a-6-','5---3-5-',
        '6.8.a-8-','9-6-4-6-','7-9-b-9-','a-----..',
        'a-8-6-5-','7--.5-2-','3-6-8-6-','5---3-2-',
        '4-6-8-6-','4-2-4-6-','7-9-5-7-','8-----..'
      ]},
    pass:{bpm:88,lead:['pizz','clarinet','bell'],
      harmony:'C F C G Am Dm G C F C Dm G Em Am Dm G C G Am Em F G C C',
      melody:[
        '3.5.8-5-','6-4.6-4.','5.3.5-8-','7---2-..',
        '3.6.8.6.','4-2.4-6.','5.7.9-7-','8----.5.',
        '6.8.a-8-','5-3.1-3.','4.2.6-4-','7----.5.',
        '7.5.9-7-','8-6.3-6.','4.6.9-6-','5----.2.',
        '3.5.8-5-','7-5.2-5.','6.8.a-8-','7---5.3.',
        '4.6.8-6-','7.9.5-7-','8-5.3-5.','8-----..'
      ]},
    star:{bpm:84,lead:['bell','piano','clarinet'],
      harmony:'C G Am Em F C Dm G C Em F G Am F G C F C Dm G Am F G C',
      melody:[
        '5.3.5-8-','7--.5-2-','6.3.6-a-','9-7-5---',
        '4.6.8-6-','5.3.8-5-','4-6-9-8-','7----...',
        '8-5.3.5-','7-5.3.5-','6.8.a-8-','9---7.5.',
        'a-8-6.3.','4-6.8-6.','7.5.9-7-','8----...',
        '8.6.4-6-','8.5.3-5-','9-6.4-6.','7---5.7.',
        'a-6.8-3.','4-6-8-a-','9.7.5-7-','8-----..'
      ]},
    moon:{bpm:80,lead:['bell','marimba','piano'],
      harmony:'Am Em F C Dm Am G G C G Am F Dm Em F G Am Em F C Dm G C C',
      melody:[
        '6-8-3.5.','7---5-3-','4.6.8-6-','5---3-1-',
        '2-4-6.8.','6---3-1-','2-5-7-9-','7-----..',
        '8.5.3-1-','2-5-7-5-','6.8.a-8-','6---4-1-',
        '4-2-6-4-','3.5.7-5-','6-8-a-8-','9---7-..',
        'a-8-6.8.','7-5-3-2-','4-6-8-a-','5-----3-',
        '2-4-6-8-','7.5.2-7-','8-5-3-5-','8-----..'
      ]},
    yard:{bpm:88,lead:['clarinet','pizz','piano'],
      harmony:'Am Em F G C F Dm G C G Am Em F Dm G C Am F G C Dm F G C',
      melody:[
        '3.6-8-76','5---3-2-','4-6-1-4-','5--.2-5.',
        '3-5-8-5-','6.4.1-4-','2-4-6-8-','7---5-..',
        '8.5.3-5-','9-7-5-2-','3-6-8-6-','7-5-3---',
        '6-4-1-4-','2.4.6-8-','5.7.9-7-','8-----..',
        '6-8-a-8-','6--.4-6-','9-7-5-2-','3-5-8---',
        '2-4-6-4-','6.8.6-4-','2-5-7-9-','8-----..'
      ]},
    snow:{bpm:68,lead:['piano','bell','piano'],
      harmony:'Am F C G Dm Am F G C Em F C Am Dm G G F C Dm Am F C G C',
      melody:[
        '6---8-7-','6----.4.','3--.5-3-','2-----..',
        '4---6-4-','3---..1.','4--.3-1-','2-----..',
        '5---3-8-','7-----..','6---4-6-','5---3-..',
        '8--.6-3-','4---..2.','5-7-9---','7-----..',
        '6---8-6-','5--.3-1-','2-4-6---','3-----..',
        '4---6-8-','5--.3-1-','2---5-7-','8-----..'
      ]}
  };
  for(const theme of Object.values(themes))theme.harmony=theme.harmony.split(' ').map(c=>chords[c]);

  // Schedule one eighth note at a time so newly collected parts join on the beat.
  function play(level,index,flags,emit){
    const song=themes[level],beat=60/song.bpm;
    const bar=Math.floor(index/8)%song.melody.length, step=index%8;
    const pass=Math.floor(index/(8*song.melody.length));
    const line=song.melody[bar],c=song.harmony[bar];
    const pitch=degrees[parseInt(line[step],16)];
    const valley=level==='valley',forest=level==='forest',snow=level==='snow';
    if(level==='finale'&&flags.musicBox){
      if(step===0)emit('piano',c[1],beat*3.66,0.42,0);
      if(pitch&&step%2===0)emit('bell',pitch,beat*1.8,0.49,0);
      return;
    }
    const quiet=flags.idle||bar%8===7||bar%16===13;
    const accent=step===0?1.09:step%2?0.83:1;
    const send=(instrument,key,beats,strength,delay=0)=>emit(instrument,key,beats*beat,strength*accent,delay);
    if(pitch && (!quiet||step===0||step===4)){
      let span=1;
      while(line[step+span]==='-')span++;
      const voice=song.lead[(Math.floor(bar/8)+pass)%song.lead.length];
      send(voice,pitch,span*0.47,quiet?0.55:0.94);
      if(valley&&flags.wood&&flags.gear&&step===0)send('piano',pitch-12,0.8,0.47);
      if(snow&&step===0&&voice!=='bell')send('bell',pitch+12,1.25,0.3);
    }
    if(step===0||(!quiet&&step===4)){
      send(valley||forest?'bass':'piano',step===0?c[0]:c[1],snow?2.4:1.34,0.7);
    }
    if(valley){
      if(step===2||step===6){
        send('strum',c[2],0.81,0.53);
        send('strum',c[3],0.72,0.39,0.029);
      }
      if(!quiet&&flags.wood&&step%2===0)send('wood',step%4===0?49:56,0.32,step%4?0.39:0.27);
      if(!quiet&&flags.gear&&step%2)send('pizz',c[[1,2,3,2][step>>1]],0.44,0.53);
    }else if(level==='finale'){
      if(step===0)send('strings',c[2],3.28,0.39);
      if(!quiet&&step%2)send('pizz',c[[1,3,2,4][step>>1]],0.48,0.41);
      if(!quiet&&step===6)send('bell',c[3]+12,0.93,0.36);
    }else if(level==='pass'){
      if(step===2||step===6)send('pizz',c[step===2?1:2],0.47,0.56);
      if(!quiet&&step%4===1)send('bell',c[3]+12,0.69,0.24);
      if(step===0)send('strings',c[1],2.62,0.34);
    }else if(level==='star'){
      if(!quiet&&step%2)send('pizz',c[[1,2,3,4][step>>1]],0.46,0.49);
      if(step===0)send('strings',c[2],3.16,0.47);
      if(step===6&&!quiet)send('bell',c[4]+12,0.74,0.33);
    }else if(level==='moon'){
      if(step%2&&!quiet)send('pizz',c[[1,3,2,4][step>>1]],0.47,0.46);
      if(step===0)send('strings',c[2],2.96,0.36);
      if(!quiet&&step===6)send('wood',59,0.15,0.22);
    }else if(level==='yard'){
      if(step===2||step===6)send('pizz',c[step===2?2:3],0.52,0.51);
      if(!quiet&&step===3)send('bell',c[4]+12,1.07,0.25);
      if(step===0)send('strings',c[1],2.79,0.36);
    }else if(forest){
      if(step===2||step===6)send('marimba',c[step===2?2:3],0.7,0.49);
      if(!quiet&&flags.friend&&step%2)send('pizz',c[step===7?4:2],0.37,0.47);
    }else{
      if(step%2===1&&(!quiet||step===3)){
        const order=(bar+pass)%2?[1,2,3,2]:[2,3,4,3];
        send(snow?'piano':'marimba',c[order[step>>1]],0.98,0.37);
      }
      if(snow&&step%4===0)send('strings',c[step===0?2:1],2.15,0.37);
    }
    if(!quiet&&flags.friend&&!forest&&bar%4===2&&(step===3||step===7))send('pizz',c[3],0.33,0.4);
  }
  return {themes,play};
})();
