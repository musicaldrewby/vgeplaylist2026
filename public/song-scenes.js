'use strict';
(() => {
  const {tau,ease,fade,begin,rect,oval,path,line,gradient,halo,spark,present,train}=window.WinterArt;
  // First appearance, spacing, and duration are in seconds of the actual recording.
  // Outside scenes reserve the glass. Indoor props can play during a window visit.
  const letter=['letter',5,53,10], coffee=['hearts',4,42,12,'table'];
  const chestnuts=['roast',4,58,13,'fire'], sleigh=['sleigh',4,52,12], star=['star',5,60,16];
  // Allow the headlight beam to enter and the last coach to clear the glass.
  const trainScale=2.5, trainSpeed=90;
  const glassLeft=820, glassRight=1348;
  const beamLength=120*trainScale, trainLength=660*trainScale;
  const trainDuration=(glassRight-glassLeft+beamLength+trainLength)/trainSpeed;
  const cues={
    'yt-4PzetPqepXA':['notes',5,44,13,'table'],
    'yt-4EvZOXEoJ84':letter,
    'yt-1ewNpv1M_jY':['crystal',4,55,14],
    'yt-sc68kYdUH-k':letter,
    'yt-fiAYDAQvHYA':coffee,
    'yt-HiTzokWweEE':chestnuts,
    'yt-b9XNyeeJZ2k':['notes',4,43,13,'table'],
    'yt-wKj92352UAE':['teddy',6,51,12,'tree'],
    'yt-prawDIf4JzE':['bells',4,48,13,'mantel'],
    'yt-HR1wvwm9mLE':['lanterns',4,61,18],
    'yt-l3l83C-we-k':coffee,
    'yt-F2TcCrf1Imo':sleigh,
    'yt-wSgTCG4M_4I':star,
    'yt-YiadNVhaGwk':['comet',5,41,9],
    'yt-TK7cjf3kcIE':letter,
    'yt-GAs67cRfmQI':['footsteps',5,47,12,'table'],
    'yt-p1M6CjKzpi4':sleigh,
    'yt-VkGD-FpYoLA':['wish',5,52,9],
    'yt-MGanJGGVSrw':['laugh',5,41,10,'fire'],
    'yt-VVB18xbRMI4':['train',4,50,trainDuration],
    'yt-BNT1DUxxXuE':['sleigh',5,48,12],
    'yt-nEXdv-dxXEI':['step',4,44,12,'table'],
    'yt-LRP8d7hhpoQ':['aurora',6,61,18],
    'yt-DlMP7FGYJmk':['frost',5,49,15],
    'yt-d_i2fFopPlw':chestnuts,
    'yt-N1lhXOHqAqU':star,
    'yt-akLlOGYU0JA':['bells',3,46,13,'mantel'],
    'yt-BO_g0BgWiLI':sleigh,
    'yt-EM2Fnp_qnE8':['teddy',4,54,12,'tree'],
    'yt-yXQViqx6GMY':['valentine',54.78,61,11,'tree'],
    'yt-PPcpd-YBlGw':['letter',4,47,10],
    'yt-6wGcOo7TzcQ':coffee,
    'yt-NRSvczD9840':sleigh,
    'yt-LUjn3RpkcKY':coffee,
    'yt-2cwzjQNQU6Q':['truck',4,38,10.5],
    'yt-Uv1rVj8XLYQ':['boots',4,43,9,'hearth'],
    'yt-1GfzDA21Gmo':sleigh,
    'yt-kdgYRVTd-5o':['notes',5,44,13,'table'],
    'yt-zviAsdMPgF4':['aurora',6,56,18]
  };
  function sleighRide(c,t,dir) {
    const x=dir===1?712+t*76:1454-t*76;
    const y=295+27*Math.sin(t*.83);
    begin(c,x,y,.22*Math.cos(t*.83)*dir,dir*.89,.89);
    for(let i=0;i<46;i++) {
      const age=(i*.573+t*.95)%1;
      spark(c,-81-age*169,16+age*35*Math.sin(i*31.8),4.8*(1-age),'#ffe59c');
    }
    // Polished runners and a sled full of wrapped parcels.
    c.lineCap='round';
    path(c,'M-103 36H80Q128 33 106 14Q93 6 94 21M-71 8L-79 36M60 9L77 36',null,'#ab5b20',7);
    path(c,'M-103 34H80Q128 31 106 12Q93 4 94 19M-71 7L-79 34M60 8L77 34',null,'#ffe29e',3);
    for(const [x,y,w,h,a,color] of [[-54,0,55,64,-.14,'#268473'],[0,0,67,89,.02,'#b83745'],[48,0,50,53,.2,'#62458c'],[-21,-7,42,42,-.18,'#2e739f']]) {
      begin(c,x,y,a+.03*Math.sin(t*4+x));present(c,0,0,w,h,color,'#ffdc87');c.restore();
    }
    path(c,'M-105 -67Q-84 -18 -17 -18H35Q74 -22 88 -52Q103 -47 92 -13L79 15Q5 26 -79 14Z',
      gradient(c,0,-65,0,18,'#721427','#ec4e34','#83162c'),'#fcb44e',4);
    path(c,'M-99 -65Q-86 -18 -17 -18H35Q74 -22 88 -52',null,'#fff0bd',5);
    for(let j=-2;j<=2;j++)spark(c,j*27,-1,j===0?13:7,'#ffe6ac');
    halo(c,91,-41,28,'#ffad478e');
    c.restore();
  }
  function airMail(c,t,dir) {
    const a=(t-5)*1.38;
    const x=1080+dir*(t*82-410-98*Math.sin(a));
    const y=263+54*Math.cos(a)+9*Math.sin(2*t);
    const tilt=-.42*dir*Math.sin(a);
    begin(c,x,y,tilt);
    for(let side of [-1,1]) {
      begin(c,side*49,-5,side*(-.45+.48*Math.sin(t*9.5)),side,1);
      path(c,'M0 19Q-3 -23 55 -44Q58 -31 39 -22Q48 -22 54 -24Q53 -12 32 -7Q43 -7 46 -9Q43 7 0 19',
        gradient(c,0,-44,0,18,'#fff9e7','#91b9e1'),'#608ca8',2);
      c.restore();
    }
    rect(c,-55,-33,110,66,'#ffffec',4);
    c.setLineDash([9,9]);c.strokeStyle='#bd3232';c.lineWidth=5;c.strokeRect(-52,-30,104,60);c.setLineDash([]);
    path(c,'M-52 30L1 -4L52 30','#eee0c1','#c0a587',1.5);
    path(c,'M-52 -30L0 7L52 -30','#fff4db','#c1a887',2);
    oval(c,0,6,12,12,'#ab1d30');spark(c,0,6,7,'#ffe8a5');c.restore();
  }
  function lanterns(c,t) {
    for(let i=0;i<14;i++) {
      const d=t-i*.41, x=827+i*39;
      if(d<=0) continue;
      begin(c,x,380-4*Math.sin(i*.65),.035*Math.cos(i*78));
      c.globalAlpha*=fade(d,13.2,.85);
      const light=.87+.09*Math.sin(i*73+t*6)+.04*Math.cos(i*51+t*16);
      halo(c,0,-16,54,'#ffc4527f');
      path(c,'M-13 -31L10 -33L14 -30L12 0H-13Z',gradient(c,0,-32,0,0,'#944932','#f8a436','#b6572b'));
      path(c,'M9 -33L14 -30L12 0L8 -2Z','#833b2a');
      c.globalAlpha*=light;
      halo(c,-2,-14,16,'#fffba5');oval(c,-2,-12,2,4.5,'#fffbc2');
      c.restore();
    }
  }
  function shootingStar(c,t,dir,red) {
    function point(p) {
      return [1080+dir*(p*90-405),red?276+32*Math.sin(p*1.65):293-90*Math.sin(p*.36)-29*Math.sin(p*1.3)];
    }
    const [x,y]=point(t);
    c.save();c.globalCompositeOperation='screen';
    for(let i=1;i<94;i++){
      const lag=(i/93)**1.3, [a,b]=point(t-lag*2.25);
      const tint=red?['#ff5d37','#e92820','#ffb854']:['#ffbc55','#fff8a6','#ffe4ba'];
      const flicker=.62+.35*Math.sin(i*779+t*9);
      const r=(1-lag)*flicker;
      oval(c,a,b+Math.sin(27*i)*lag*25,5*r,4*r,tint[i%3]);
      if(i%7===0)spark(c,a,b+Math.cos(17*i)*lag*38,10*r,'#fffac6');
    }
    halo(c,x,y,47,red?'#eb2f16f3':'#ffb53de0');
    spark(c,x,y,red?13:24,'#ffef99');
    spark(c,x,y,9,'#fff');c.restore();
  }
  function frostBranch(c,length,growth) {
    line(c,0,0,0,-length*ease(growth),'#c8ecff',2.8);
    for(let j=1;j<=5;j++) {
      const y=length*j/6,r=(length*.44-y*.28)*ease((growth-j*.1)/.4);
      if(r<.3)continue;
      for(let d of [-1,1]) {
        line(c,0,-y,d*r,-y-r,'#eaf8ff',1.9);
        line(c,d*r*.62,-y-r*.62,d*r*.62,-y-r*1.02,'#bfecff',1.5);
      }
    }
  }
  function winterGlass(c,t,center,frost) {
    c.save();c.globalAlpha*=fade(t,frost?15:14,2);c.globalCompositeOperation='screen';
    if(frost) {
      for(let i=0;i<7;i++) {
        begin(c,center+(i-3)*19,329,(i-3)*.27);
        frostBranch(c,42+24*Math.cos(i*18),(t-.21*i)/3.5);c.restore();
      }
      halo(c,center,262,100,'#c3e2ff6a');
      c.lineWidth=5;c.strokeStyle='#effaff';c.beginPath();
      const end=ease((t-3)/3.5);
      for(let i=0;i<=100*end;i++) {
        const a=i*tau/100;
        const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
        c.lineTo(center+39*Math.sin(a)**3,259-2.04*y);
      }
      c.stroke();
    } else {
      begin(c,center,273+21*Math.sin(t*.59),t*.47);
      halo(c,0,0,99,'#8fdbfd94');
      for(let i=0;i<6;i++) {
        frostBranch(c,69,t/2.6);spark(c,0,-69,(6+3*Math.sin(t*3+i))*ease(t/3),'#ffffff');c.rotate(tau/6);
      }
      c.restore();
    }
    c.restore();
  }
  function starlight(c,t,x,aurora) {
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=fade(t,aurora?18:16,3);
    if(aurora) {
      for(let i=0;i<170;i++){
        const v=i/170;
        const y=246+38*Math.sin(v*7+t*.5)+12*Math.cos(v*18+t*.41);
        const h=72+27*Math.sin(v*49+t*2);
        const light=gradient(c,0,y-h,0,y+17,'#382b8400','#9279ff28','#31f7bf7a','#34b3ff00');
        rect(c,800+v*552,y-h,4,h+17,light);
      }
    } else {
      const s=1+.08*Math.sin(t*2.6);
      begin(c,x,264,0,s);
      halo(c,0,0,100,'#ffb43e9f');spark(c,0,0,68,'#ffcf61');
      begin(c,0,0,Math.PI/4,1,.82);spark(c,0,0,41,'#ffefa2');c.restore();
      spark(c,0,0,45,'#fffef3');c.restore();
    }
    for(let i=0;i<32;i++)spark(c,819+(i*173)%522,151+(i*139)%172,3.5+3*Math.cos(i*14+t*2),'#fff6dc');
    c.restore();
  }

  function outside(c,scene,t,x,dir) {
    switch(scene) {
      case 'sleigh': return sleighRide(c,t,dir);
      case 'letter': return airMail(c,t,dir);
      case 'lanterns': return lanterns(c,t);
      case 'comet':case 'wish': return shootingStar(c,t,dir,scene==='comet');
      case 'star':case 'aurora': return starlight(c,t,x,scene==='aurora');
      case 'frost':case 'crystal': return winterGlass(c,t,x,scene==='frost');
      case 'train': {
        const travel=trainSpeed*t;
        const nose=(dir===1?glassLeft:glassRight)+dir*(travel-beamLength);
        // The sill at y=443 cuts through the lower body, 24 units above the rail.
        begin(c,nose,443+24*trainScale,0,dir*trainScale,trainScale);
        train(c,travel/trainScale,t,{wheels:false});c.restore();return;
      }
    }
  }
  function bellPair(c,t,clock,id) {
    const beat=id==='yt-akLlOGYU0JA'?clock*160.8/60-.057:clock*136.85/60-.385;
    const swing=Math.cos(Math.PI*beat);
    begin(c,439,348+12*ease(t/.8),0,.88);
    const metal=gradient(c,-26,0,27,0,'#834319','#da8829','#ffffb6','#d28a28','#8f4216','#ffd75d');
    for(let d of [-1,1]) {
      begin(c,d*10,0,-d*(.36+.22*swing));
      path(c,'M-17 32Q-15 13 0 13Q16 13 17 32Q18 47 27 54L-27 54Q-18 44 -17 32',metal,'#99512a',1.6);
      rect(c,-3,0,6,16,'#de9627',2);oval(c,0,55,28,6,'#f9cd65');oval(c,0,55,24,4,'#6a3117');
      begin(c,0,55,.37*d*Math.cos(Math.PI*beat-.8));oval(c,0,5,6,6,metal);c.restore();
      path(c,'M-17 40Q0 44 17 40',null,'#7d381f',2);
      path(c,'M-18 43Q0 47 18 43',null,'#ffd581',1.7);
      spark(c,-8,31,3+5*Math.max(0,d*swing),'#ffffe2');c.restore();
    }
    for(let d of [-1,1]){
      begin(c,0,0,0,d,1);
      path(c,'M0 0Q26 -31 37 -9Q47 15 1 5L19 24L6 20L-1 26Z',gradient(c,0,-12,0,21,'#ff5140','#871020','#ce2633'),'#681a1b',1);
      c.restore();
    }
    oval(c,0,0,9,8,'#b92323');c.restore();
  }
  function roast(c,t) {
    const rise=ease(t/1.3)-ease((t-11.3)/1.3);
    begin(c,277,599-49*rise+4*Math.cos(t*2),.04*Math.sin(t*4));
    const copper=gradient(c,-84,0,95,0,'#52241b','#cb6b34','#ffbc7a','#844832','#4b231e');
    halo(c,0,18,87,'#ff842ea0');oval(c,0,18,66,12,copper);
    path(c,'M-82 0L-63 22H63L82 0',copper);
    path(c,'M-80 0Q-104 -27 -99 6L-76 12M80 0Q104 -27 99 6L76 12',null,'#e09354',5);
    oval(c,0,0,84,15,'#f6ac6d');oval(c,0,0,79,12,'#402323');
    for(let i=0;i<7;i++) {
      const u=((t+.85*i)%3.4)/.85,jump=u<1?4*u*(1-u):0;
      begin(c,-60+i*20+4*Math.sin(i*45+t),-6+i%2*6-jump*(29+i*6),.27*Math.sin(i)+u*tau*(u<1?1:0));
      const g=c.createRadialGradient(-4,-6,0,0,0,15);
      g.addColorStop(0,'#ffc381');g.addColorStop(.55,'#a74d22');g.addColorStop(1,'#422021');
      path(c,'M0 -16C3 -9 15 -9 14 4Q15 12 0 12Q-17 13 -14 1Q-13 -8 0 -16',g);
      line(c,-6,-4,5,6,'#ffdb87',2);line(c,-3,5,7,-4,'#f1b452',2);
      c.restore();
    }
    c.restore();
  }
  function vapour(c,t,scene) {
    const laugh=scene==='laugh';
    const x=laugh?282:743, y=laugh?580:718;
    const letters=scene==='notes'?['♪','♫']:laugh?['Ho!']:['♡'];
    for(let i=0;i<(laugh?3:5);i++){
      const p=(t*.262+i/(laugh?3:5))%1;
      begin(c,x+(14+31*p)*Math.sin(p*6+3.2*i),y-p*(laugh?143:167),.19*Math.sin(p*10+i));
      c.globalAlpha*=Math.sin(Math.PI*p)*.86;
      c.font=(laugh?'800 ':'bold ')+(17+p*32)+'px Georgia,serif';
      c.shadowColor=laugh?'#ff8028':'#ffd189';c.shadowBlur=7;
      c.textAlign='center';c.fillStyle=laugh?'#ffdc85':'#fff1d9';c.fillText(letters[i%letters.length],0,0);c.restore();
    }
  }
  function cowboy(c,t,clock) {
    const phase=clock*98/60+.265;
    begin(c,855+31*Math.sin(phase*Math.PI/4),787,0,.88);
    for(const d of [-1,1]) {
      const s=phase+d*.5;
      const hop=Math.max(0,Math.cos(s*Math.PI));
      const x=d*26+Math.sin(s*Math.PI)*11;
      oval(c,x,3,29-6*hop,5,'#260f0b92');
      begin(c,x,-35*hop,.17*Math.sin(s*Math.PI)+d*.25*hop,d,1);
      const hide=gradient(c,-18,0,21,0,'#481c12','#bc6032','#e38c46','#793019','#31141a');
      path(c,'M-17 -70Q-8 -64 0 -61Q10 -66 18 -70L14 -28Q15 -16 35 -13Q43 -11 44 -5L5 -4Q-11 -13 -15 -5Z',hide,'#512718',1.5);
      path(c,'M-17 -70Q-8 -64 0 -61Q10 -66 18 -70M-14 -58L0 -46L14 -58M-14 -50L0 -38L14 -50',
        null,'#ffcd73',2);
      path(c,'M-15 -10H0L10 -6H44V-1H8L1 -5L-2 0H-15Z','#281718');
      rect(c,-14,-27,29,6,'#41171b');c.strokeStyle='#ffce70';c.lineWidth=2.5;c.strokeRect(-5,-29,10,10);
      spark(c,-4,-28,3+4*hop,'#fff3c1');c.restore();
    }
    c.restore();
  }
  function footprints(c,t) {
    // Tiny snowy tracks march across the coffee table, disappear at the butter.
    for(let i=0;i<11;i++) {
      const age=t-.53*i;
      if(age<0||age>5)continue;
      begin(c,803+i*21,795-23*i/10+Math.sin(i*.81)*6+(i%2?7:-6),1.49+.21*Math.cos(i*3));
      c.globalAlpha*=fade(age,5,.4);
      halo(c,0,0,17,'#7bef5a6f');
      oval(c,0,-5,5.5,7.6,'#a4d476');oval(c,0,5,4.8,3.2,'#d1ec94');
      for(let j=0;j<3;j++)line(c,-3,-7+j*4,3,-7+j*4,'#2c6b42',1.7);
      c.restore();
    }
  }
  function surpriseGift(c,t,heart) {
    const open=ease((t-1)/.65)-ease((t-8.35)/.8);
    const bounce=t>1?Math.exp(-(t-1)*1.18)*Math.sin((t-1)*11)*15:0;
    begin(c,742,625);
    const gold=gradient(c,-44,0,40,0,'#d1812c','#ffeb9a','#faba47');
    const red=gradient(c,-40,0,44,0,'#7b0f1b','#c92330','#8d1020');
    oval(c,0,34,48,8,'#13080888');
    rect(c,-40,-17,80,49,'#481221',3);
    c.save();c.beginPath();c.rect(-80,-163,160,149);c.clip();
    begin(c,0,40-(heart?132:109)*open+bounce,.11*Math.sin(t*3));
    if(heart) {
      halo(c,0,0,64,'#ff687fa6');
      path(c,'M0 37C-87 -19 -24 -63 0 -23C25 -63 87 -19 0 37',red,gold,4);
      spark(c,-21,-18,8,'#fff9de');
    } else {
      const fur=gradient(c,-28,0,30,0,'#965123','#e5a658','#a7592b');
      oval(c,0,38,28,32,fur);
      for(const d of [-1,1]){
        oval(c,23*d,-19,12,13,'#a55f2d');oval(c,23*d,-19,7,7,'#ffd99d');
        begin(c,19*d,28,d*(1.04+.65*Math.sin(t*6+d)));
        oval(c,0,-13,9,23,fur);oval(c,0,-28,6,6,'#ffe0a6');c.restore();
      }
      oval(c,0,0,32,29,fur);oval(c,0,10,17,13,'#f7cb89');oval(c,0,4,7,5,'#32212a');
      for(const d of [-1,1]){oval(c,12*d,-6,4,5,'#271521');oval(c,12*d-1,-8,1.5,1.5,'white');}
      path(c,'M-6 12Q0 20 6 12',null,'#6b3821',2);
      rect(c,-26,23,52,11,'#bb2232',6);rect(c,10,25,11,25,'#942037',3);
    }
    c.restore();c.restore();
    for(let i=0;i<24;i++){
      const p=(t*.51+i*.38)%1;
      spark(c,Math.sin(i*316)*(24+48*p),-8-135*p,6*open*Math.sin(p*Math.PI),'#ffe496');
    }
    rect(c,-40,-13,80,46,red,2);rect(c,-6,-13,12,46,gold);
    begin(c,55*open,-18-open*41,1.04*open);
    rect(c,-44,-7,88,14,red,3);rect(c,-7,-7,14,14,gold);
    path(c,'M0 -7C-54 -7 -33 -47 0 -7C25 -47 57 -7 0 -7',null,gold,6);c.restore();c.restore();
  }
  function inside(c,name,t,id,clock) {
    const cue=cues[id];
    if(!cue?.[4]||!name) return;
    c.save();c.globalAlpha=fade(t,cue[3],.85);
    switch(name) {
      case 'bells':bellPair(c,t,clock,id);break;
      case 'roast':roast(c,t);break;
      case 'laugh':case 'notes':case 'hearts':vapour(c,t,name);break;
      case 'step':cowboy(c,t,clock);break;
      case 'footsteps':footprints(c,t);break;
      case 'teddy':case 'valentine':surpriseGift(c,t,name==='valentine');break;
    }
    c.restore();
  }
  window.SongScenes={cues,outside,inside};
})();
