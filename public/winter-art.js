'use strict';
// Small painted props shared by the living room and the silent TV shorts.
(() => {
  const tau = Math.PI*2;
  const clamp = t => Math.min(1,Math.max(0,t));
  function ease(t) { t=clamp(t);return t*t*(3-2*t); }
  function fade(t,duration,ramp=1) {
    return ease(t/ramp)*ease((duration-t)/ramp);
  }
  function begin(c,x,y,angle=0,sx=1,sy=sx) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);
  }
  function rect(c,x,y,w,h,fill,r=0) {
    c.fillStyle=fill;
    if(!r) {c.fillRect(x,y,w,h);return;}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function oval(c,x,y,w,h,fill,angle=0) {
    c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=fill;c.fill();
  }
  const paths = new Map();
  function path(c,d,fill,stroke,width=1) {
    if(!paths.has(d)) paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
  }
  function line(c,x1,y1,x2,y2,stroke,width=1) {
    c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  function gradient(c,x,y,x1,y1,...colors) {
    const g=c.createLinearGradient(x,y,x1,y1);
    colors.forEach((color,k)=>g.addColorStop(k/(colors.length-1),color));
    return g;
  }
  function halo(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(c,x-r,y-r,r*2,r*2,g);
  }
  function spark(c,x,y,r,color) {
    begin(c,x,y,0,r);
    path(c,'M0 -1 Q.08 -.08 .78 0 Q.08 .08 0 1 Q-.08 .08 -.78 0 Q-.08 -.08 0 -1',color);
    c.restore();
  }
  function present(c,x,y,width,height,color,ribbon) {
    begin(c,x,y,0,width/40,height/40);
    rect(c,-20,-40,40,40,color,2);
    rect(c,10,-40,10,40,'#22152546');
    rect(c,-20,-34,40,4,'#43153266');
    rect(c,-22,-41,44,8,color,2);
    rect(c,-5,-41,8,41,ribbon);
    path(c,'M-1 -41C-30 -42 -19 -63 -1 -41C17 -64 23 -41 -1 -41',null,ribbon,4);
    c.restore();
  }
  function wheel(c,x,r,turn) {
    begin(c,x,-r,turn);
    oval(c,0,0,r,r,'#0b162b');
    oval(c,0,0,r-3,r-3,'#cb4c3a');
    oval(c,0,0,r-5,r-5,'#342a40');
    for(let i=0;i<8;i++){
      line(c,0,0,0,r-4,'#f89b52',2);
      c.rotate(tau/8);
    }
    oval(c,0,0,4,4,'#ffdc85');c.restore();
  }
  // Local origin at the locomotive nose and rail head. Rotation follows distance.
  function train(c,travel,t,{wheels=true}={}) {
    const brass=gradient(c,0,-76,0,-22,'#aa5f29','#ffe494','#c87939');
    for(let i=0;i<17;i++) {
      const age=(t/2.65+i/17)%1, r=6+age*22;
      oval(c,-37-age*184,-94-age*60+Math.sin(age*11+t)*6,r*1.28,r,'rgba(237,235,229,'+(.71*(1-age))+')');
    }
    for(let j=0;j<3;j++) {
      const x=-325-164*j;
      begin(c,x,0);
      rect(c,0,-25,170,7,'#1b263c');
      if(wheels) for(const p of [20,47,111,138]) wheel(c,p,11,travel/11);
      rect(c,0,-73,156,53,j===1?'#187675':'#a72c38',5);
      rect(c,-4,-81,164,11,'#151e36',5);
      rect(c,-2,-84,160,5,'#f4efe6',4);
      rect(c,0,-37,156,4,'#fcb855');
      for(let k=0;k<6;k++) {
        const u=8+k*24;
        rect(c,u,-66,18,22,'#462736',4);
        rect(c,u+2,-64,14,18,k===j?'#ed9d4d':'#ffe3a0',2);
        line(c,u+9,-64,u+9,-46,'#9e502d',1.7);
        halo(c,u+8,-56,18,'#ffc35b41');
      }
      c.restore();
    }
    rect(c,-174,-31,157,10,'#701a29');
    rect(c,-173,-87,64,64,'#c42e36',5);
    rect(c,-177,-96,76,10,'#12243d',4);
    rect(c,-174,-98,65,4,'#f8efe3',3);
    rect(c,-159,-77,34,31,'#ffc671',5);
    line(c,-142,-78,-142,-45,'#904429',4);
    rect(c,-114,-73,96,47,gradient(c,0,-73,0,-26,'#0b2835','#257273','#112839'),10);
    for(let k=0;k<3;k++)rect(c,-107+k*36,-73,5,47,brass);
    path(c,'M-49 -72L-51 -86L-57 -93V-100H-21V-93L-27 -86L-30 -72Z','#1b2437');
    rect(c,-57,-99,36,4,'#ffbf65');
    rect(c,-95,-86,24,15,brass,6);
    path(c,'M-23 -30L-1 -3H-28Z','#cf4340','#ffbc66',2);
    if(wheels) {
      for(let i=0;i<3;i++) wheel(c,-148+i*44,21,travel/21);
      const a=travel/21;
      line(c,-148+12*Math.cos(a),-21+12*Math.sin(a),-60+12*Math.cos(a),-21+12*Math.sin(a),'#ffe3aa',5);
    }
    const beam=gradient(c,-20,-58,117,-58,'#ffd586a3','#ffe5a200');
    path(c,'M-18 -63L118 -82L118 -11L-18 -54Z',beam);
    oval(c,-18,-58,5,8,'#fffadb');halo(c,-18,-58,30,'#ffca5de0');
  }
  window.WinterArt={tau,clamp,ease,fade,begin,rect,oval,path,line,gradient,halo,spark,present,train};
})();
