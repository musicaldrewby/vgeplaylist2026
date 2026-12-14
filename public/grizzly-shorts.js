'use strict';
// Original 4:3 station shorts. The small and expanded CRT share one timeline.
(() => {
  const {tau,ease,begin,rect,oval,path,line,gradient,halo,spark,train}=window.WinterArt;
  const titles=['Luminaria Lane','The Tinsel Express','Butter on Ice'];
  function snow(c,t,count,size) {
    for(let i=1;i<=count;i++) {
      const q=.16+(i*71%191)/191;
      const x=(i*91.43+t*(7+13*q)+8*Math.sin(i+t*q))%685-23;
      const y=(i*37.134+t*(16+27*q))%522-21;
      oval(c,x,y,size*q,size*q,'rgba(245,247,255,'+(.33+.44*q)+')');
    }
  }
  function stars(c,t) {
    for(let i=0;i<52;i++){
      const x=17+(i*273.12)%616,y=15+(i*83.21)%221;
      spark(c,x,y,2+1.7*Math.cos(i*41+t*2)+(i%13===0?3:0),'#fff3c8');
    }
  }
  function ridge(c,color,base,seed) {
    c.fillStyle=color;c.beginPath();c.moveTo(0,480);
    for(let i=0;i<=66;i++) {
      c.lineTo(i*10,base+Math.sin(i*.19+seed)*17+Math.cos(i*.43+seed)*6+Math.sin(i*314.76)*5);
    }
    c.lineTo(660,480);c.fill();
  }
  function pine(c,x,y,scale,tint) {
    begin(c,x,y,0,scale);
    rect(c,-3,-36,6,38,'#382e43');
    for(let i=0;i<4;i++){
      begin(c,0,-95+i*17,0,1+i*.24);
      path(c,'M0 -10L-17 19L-8 17L-21 28Q-3 23 18 27L12 19L17 22Z',tint);
      path(c,'M0 -10L-17 19L-4 11L1 15L6 11L15 20L7 2Z','#cfdeeb');
      c.restore();
    }
    c.restore();
  }
  function balloon(c,x,y,scale,t,colors) {
    begin(c,x,y,.055*Math.sin(1.54*t+x*.008),scale);
    const d='M0 -96C-95 -96 -91 -4 -49 37L-18 73H18L49 37C91 -4 95 -96 0 -96Z';
    c.save();c.clip(new Path2D(d));
    rect(c,-86,-99,172,175,colors[0]);
    for(const [w,k] of [[55,1],[34,2],[16,3]]) {
      oval(c,0,-7,w,92,colors[k]);
    }
    path(c,'M-85 -36L-56 -10L-28 -31L0 -6L28 -31L56 -10L85 -36V-10L56 16L28 -4L0 20L-28 -4L-56 16L-85 -10Z',
      '#ffdd87','#a03748',3);
    rect(c,-84,40,168,9,colors[2]);rect(c,-84,48,168,7,'#fff0ad');
    rect(c,-84,-100,168,180,gradient(c,-75,0,75,0,'#240d3885','#fff5b42d','#00000000','#15092178'));
    const fire=Math.pow(.5+.5*Math.cos(2.3*t),3);
    halo(c,0,66,40+fire*84,'#ffb62ad9');c.restore();
    path(c,d,null,'#6b3149',2);
    for(const side of [-1,1])line(c,side*16,70,side*11,90,'#422638',2);
    rect(c,-13,87,26,17,'#743f2a',3);rect(c,-15,87,30,5,'#df8639',1);
    for(let k=-9;k<=9;k+=6)line(c,k,93,k,102,'#b87733',2);
    c.restore();
  }
  function adobe(c,x,y,w,h,t,color) {
    begin(c,x,y);
    rect(c,0,-h,w,h,color,4);
    rect(c,w*.74,-h,w*.26,h,'#401d4854');
    for(let u=14;u<w*.74;u+=22) {
      oval(c,u,-h+17,5,4,'#652d30');oval(c,u-1,-h+15,4,3,'#391e2c');
    }
    rect(c,w*.4,-h-27,20,29,color);
    rect(c,w*.38,-h-30,26,7,'#f9eee3',3);
    rect(c,-3,-h-3,w+6,10,'#f5eae7',5);
    for(let u=5;u<w;u+=13){
      const on=Math.sin(t*3+u)>.5;
      rect(c,u-2,-h-9,6,9,on?'#ffef90':'#ffb544',1);
      halo(c,u,-h-5,12,on?'#ffdc7777':'#ff8a3033');
    }
    rect(c,14,-h+28,27,h-28,'#492b46',4);
    rect(c,18,-h+31,19,h-31,'#227785',2);
    for(let u=52;u<w*.65;u+=36) {
      rect(c,u,-h+33,24,29,'#61344a');
      rect(c,u+3,-h+36,18,23,'#ffdb87');
      rect(c,u+11,-h+36,2,23,'#9a4c37');
      rect(c,u+3,-h+26+2+19,18,2,'#9a4c37');
      halo(c,u+12,-h+47,29,'#ffc5515b');
    }
    c.restore();
  }
  function lane(c,t) {
    rect(c,0,0,640,480,gradient(c,0,0,0,360,'#292259','#835280','#f6906a','#ffd18a'));
    stars(c,t*.65);
    const y=201+Math.sin(t*.23)*17;
    halo(c,486,y,136,'#ffd16b9c');oval(c,486,y,59,59,'#ffe294');
    path(c,'M0 255L77 238L110 243L139 229L168 231L241 193L267 206L302 190L372 218L400 217L498 262L640 209V480H0Z','#824569');
    path(c,'M139 229L168 231L241 193L267 206L302 190L372 218L299 203L312 221L282 206L246 230L253 213L236 204L210 229L220 211L169 239Z','#f5b49b');
    balloon(c,470+t*6,144-t*5,.42,t+3,['#1e5469','#81c08c','#236d83','#ffd474']);
    balloon(c,37+t*8.2,193-t*8.5,.56,t+2,['#db4a41','#ff8d3b','#8e2b58','#ffb547']);
    ridge(c,'#4f3b6c',272,3);ridge(c,'#342d56',315,7);
    for(let i=0;i<94;i++)rect(c,(i*71.23)%630,287+(i*27.6)%45,3,2,'#febe72');
    balloon(c,188+22*t,265-t*16+4*Math.sin(t*.87),.95,t,['#7e2854','#d33946','#23979b','#a92241']);
    snow(c,t,92,1.35);
    adobe(c,385,369,170,89,t,'#b96046');adobe(c,507,382,152,107,t,'#e68855');
    adobe(c,202,376,140,68,t,'#c37156');adobe(c,61,391,190,106,t,'#dd855a');
    adobe(c,-35,393,125,74,t,'#91495a');
    path(c,'M0 376Q152 363 273 383T640 373V480H0Z','#a59ece');
    path(c,'M0 402Q220 368 472 404T640 397V480H0Z','#eee0df');
    path(c,'M302 390Q422 395 318 436Q242 465 353 480H536Q381 460 408 440Q466 392 302 390Z','#c6b4cb');
    for(let d of [-1,1])for(let k=0;k<8;k++) {
      const u=k/7,x=319+38*Math.sin(u*4.6)+d*(28+214*u*u),y=390+89*u*u;
      begin(c,x,y,0,.19+u*.88);rect(c,-11,-30,22,31,'#e87b2b');rect(c,-8,-28,13,24,'#ffd871');
      halo(c,0,-16,40+2*Math.sin(t*5+k),'#ffcf55cb');oval(c,-2,-16,3,7,'#fff6b7');c.restore();
    }
    snow(c,t,42,2.7);
  }
  function express(c,t) {
    rect(c,0,0,640,480,gradient(c,0,0,0,412,'#152249','#245489','#86bbc8'));
    stars(c,t);halo(c,479,114,123,'#ffed9854');
    oval(c,479,114,66,66,'#fff4c9');
    for(const [x,y,r] of [[448,89,10],[470,68,6],[524,127,8],[503,143,15],[459,132,5]])oval(c,x,y,r,r,'#ebddac80');
    ridge(c,'#608ba9',212,5);
    path(c,'M0 242L176 112L264 212L318 150L446 235L540 162L640 229V480H0Z','#3f6491');
    path(c,'M75 188L176 112L233 178L188 158L200 188L166 145L149 174L151 150Z M266 208L318 150L383 193L334 177L339 193L310 169Z M483 207L540 162L597 201L544 183L524 204L520 187Z','#dbe8e8');
    for(let i=0;i<37;i++)pine(c,i*19,299+Math.cos(i*.81)*13,.28+(i*1.569)%1*.56,'#214763');
    rect(c,0,298,640,182,'#8fb0c7');
    snow(c,t,160,1.6);
    for(let i=0;i<18;i++)pine(c,2+i*40,393+(i*71%56),.63+(i*47%30)/63,'#1c3758');
    rect(c,0,318,640,35,'#2f2b46');
    for(let i=-1;i<5;i++){
      begin(c,145*i+20,342);
      path(c,'M0 125V0H145V125H127V71C127 -8 18 -8 18 71V125Z','#43374e');
      path(c,'M18 100V71C18 -8 127 -8 127 71V101',null,'#ac8181',5);
      rect(c,4,49,10,74,'#34253b');c.restore();
    }
    rect(c,0,311,640,10,'#efeff8');
    rect(c,0,308,640,5,'#2c2235');
    const distance=t*140;
    begin(c,-134+distance,309);train(c,distance,t);c.restore();
    for(let j=0;j<36;j++) {
      const x=18*j+4,y=334+Math.sin(Math.PI*j/9)**2*8;
      oval(c,x,y,3,4,j%2?'#fe9c42':'#ffeeae');halo(c,x,y,12,'#ffb84777');
    }
    path(c,'M0 424Q90 391 294 445T640 417V480H0Z','#c8dbed');
    pine(c,9,471,1.68,'#12344a');pine(c,66,496,1.34,'#175160');pine(c,624,481,1.66,'#132f51');
    snow(c,t,83,2.9);
  }
  function butter(c,t,lean,jump) {
    // Boots swing opposite the arms. The body rolls on its edge during the jump.
    begin(c,0,0,lean);
    for(let d of [-1,1]) {
      const push=Math.max(0,Math.sin(t*6)*d);
      begin(c,34*d,-32,d*(.05+.54*push+.41*jump));
      line(c,0,-13,0,14,'#552b38',8);
      rect(c,-14,2,40,20,'#fff5d8',7);rect(c,-14,1,22,8,'#d64a3e',3);
      path(c,'M-15 27H21Q29 27 30 20M-3 24V18M15 25V19',null,'#6d839a',4);c.restore();
    }
    for(const d of [-1,1]) {
      begin(c,62*d,-72,d*(-.94+.65*Math.sin(t*6)*d-1.18*jump));
      line(c,0,0,0,39,'#60283b',8);oval(c,0,41,12,14,'#bf2a3f');rect(c,-12,23,24,8,'#ffe3aa',3);c.restore();
    }
    rect(c,-69,-126,138,91,'#b9771e',15);
    rect(c,-69,-130,132,89,gradient(c,0,-129,0,-40,'#fff3a0','#f7be39'),14);
    rect(c,-60,-121,101,5,'#fff7c3',3);
    for(const d of [-1,1]){
      const blink=t%3.56<.145;
      oval(c,d*25,-95,5,blink?1:8,'#332637');
      if(!blink)oval(c,d*25+1,-98,1.7,2,'white');
      oval(c,d*42,-83,9,4,'#ff9860');
    }
    path(c,'M-10 -84Q0 -68 10 -84',null,'#4b2335',4);
    c.font='800 26px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillStyle='#58412d';c.fillText('BUTTER',0,-49);
    begin(c,-17,-128,-.17);
    path(c,'M-39 1C-35 -60 35 -66 41 1Z','#b72440');rect(c,-44,-10,88,16,'#fff6db',7);
    oval(c,0,-49,13,13,'#fff8dc');c.restore();c.restore();
  }
  function ice(c,t) {
    rect(c,0,0,640,480,gradient(c,0,0,0,340,'#331d58','#a45c8b','#f0a587'));
    stars(c,t);ridge(c,'#583665',181,9);ridge(c,'#332d54',220,1);
    for(let i=0;i<16;i++)pine(c,i*43,278,1.06+(i*38%17)/40,'#203853');
    rect(c,0,263,640,217,gradient(c,0,261,0,480,'#fbecdb','#61a9bb','#306981'));
    for(let i=0;i<34;i++)rect(c,(49*i*7)%640,280+(i*47)%203,9+i*2,2,'#fff6e352');
    for(let i=0;i<11;i++){
      const x=i*64,y=58+24*Math.sin(i*Math.PI/5)**2;
      if(i)line(c,x-64,58+24*Math.sin((i-1)*Math.PI/5)**2,x,y,'#1d203a',3);
      line(c,x,y,x,y+12,'#1d203a',3);
      const light=['#ffb343','#ff4261','#69efc9'][i%3];
      halo(c,x,y+17,29,light+'bf');oval(c,x,y+17,6,8,light);
    }
    const u=ease(t/12),x=-89+835*u+128*Math.sin(u*tau),y=342+56*Math.sin(u*tau*1.7);
    const jump=4*ease((t-4.9)/2.2)*(1-ease((t-4.9)/2.2));
    const spin=tau*ease((t-4.9)/2.2);
    oval(c,x,y,98-jump*30,12,'#1d4a665c');
    for(let i=0;i<15;i++) {
      const p=(i/15+t*1.5)%1;
      oval(c,x-22-p*77,y-p*(1-p)*112,3*(1-p),2,'#fff7e6b3');
    }
    begin(c,x,y-86-jump*102,spin);c.translate(0,86);
    butter(c,t,.16*Math.sin(t*3.1)-.09,jump);c.restore();
    snow(c,t,95,2);
  }
  const movies=[lane,express,ice];
  function play(panels,index,startedAt) {
    const i=index%movies.length;
    const canvases=panels.map(panel=>panel.querySelector('canvas'));
    const contexts=canvases.map(canvas=>canvas.getContext('2d',{alpha:false}));
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let handle, last=-Infinity;
    function draw(now) {
      if(!still)handle=requestAnimationFrame(draw);
      if(now-last<1000/25-1) return;
      last=now;
      const t=still?[5.8,4.4,4][i]:Math.min(12,Math.max(0,(now-startedAt)/1000));
      const c=contexts[0];
      c.save();c.lineJoin='round';c.lineCap='round';
      movies[i](c,t);c.restore();
      contexts[1].drawImage(canvases[0],0,0);
    }
    draw(performance.now());
    return ()=>cancelAnimationFrame(handle);
  }
  window.GrizzlyShorts={titles,play};
})();
