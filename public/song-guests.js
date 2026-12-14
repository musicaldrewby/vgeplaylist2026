'use strict';
(() => {
  // One turn per visitor. A waiting animation has no running clock until it enters.
  class WindowTurns {
    constructor() {
      this.waiting = new Set();
      this.active = null;
      this.clearAt = 0;
    }
    enter(name) {
      if (this.active === name) return true;
      this.waiting.add(name);
      if (this.active || performance.now() < this.clearAt ||
          this.waiting.values().next().value !== name) return false;
      this.waiting.delete(name);
      this.active = name;
      return true;
    }
    leave(name) {
      this.waiting.delete(name);
      if (this.active !== name) return;
      this.active = null;
      this.clearAt = performance.now() + 700;
    }
  }

  // Scene, first appearance, interval, running time, optional room placement.
  const surprises = {
    ...window.SongScenes.cues,
    'yt-OjPm0o04lGE': ['hippo',4,39,13],
    'yt-gset79KMmt0': ['snowman',3,44,16],
    'yt-Ozk8xq0Lp1g': ['truck',4,38,10.5],
    'yt-nlR0MkrRklg': ['boots',4,43,9,'hearth']
  };
  const tau=Math.PI*2;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(x) { x=clamp(x);return x*x*(3-2*x); }
  function oval(c,x,y,rx,ry,fill,angle=0) {
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fill();
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    return g;
  }
  function line(c,points,color,width) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();
  }
  function hippo(c,picture,t,center,side) {
    if(!picture.naturalWidth||t>13) return;
    const peep=ease(t/2.25)-ease((t-10.6)/2.4);
    const lean=ease((t-3)/1.5)-ease((t-7.9)/1.7);
    const x=center+side*(27*(1-peep)-8*lean)+Math.sin(t*2)*3;
    const y=465-206*peep+4*Math.sin(2.5*t)-5*lean;
    c.save();
    c.translate(x,y);
    c.rotate(side*(.18*(1-peep)+.11*lean+.05*Math.sin(t*1.5)));
    const scale=1+.075*lean;
    c.scale(scale,scale);
    c.drawImage(picture,-96,-51,192,188);
    c.restore();
    // Fog forms on the glass, then drifts up independently of the nose.
    for (const breath of [4.35,7.85]) {
      const age=t-breath;
      if(age<=0||age>2.4) continue;
      const r=12+age*16;
      const fog=glow(c,center-4,286-age*11,r,'#daeeff92');
      c.save();c.globalAlpha*=Math.sin(Math.PI*age/2.4);
      oval(c,center-4,286-age*11,r,r,fog);
      c.restore();
    }
  }
  function truck(c,picture,t,direction) {
    if(!picture.naturalWidth||t>10.5) return;
    // The bottom of the glass is y=439–443. Let the sill hide the tire
    // contact patches on both passes, with the TV in front of the truck.
    const tireLine=143;
    const streetY=446;
    c.translate(direction===1?510+t*86:1658-t*86,streetY-tireLine);
    c.scale(direction,1);
    // Only the truck and a little loose powder move through the existing scenery.
    for (let i=0;i<46;i++) {
      const k=(i*.317+t*1.1)%1;
      const x=(i%2?247:94)-k*(45+i%9*5);
      oval(c,x,tireLine-85*k*(1-k)*(i%7)/7,2+k*3,1.4+k*2,'rgba(189,214,239,'+(.65*(1-k))+')');
    }
    c.drawImage(picture,0,0,312,156);
    for(const x of [97,257]){
      c.save();c.translate(x,118);c.rotate(t*86/24);
      for(let i=0;i<5;i++) {
        oval(c,0,-8,1.4,1.4,'#583838');
        c.rotate(tau/5);
      }
      c.restore();
    }
    c.save();c.globalCompositeOperation='screen';
    const beam=c.createLinearGradient(286,86,398,86);
    beam.addColorStop(0,'#ffe9959c');beam.addColorStop(1,'#fff1b100');
    c.fillStyle=beam;c.beginPath();c.moveTo(290,84);c.lineTo(398,65);c.lineTo(398,128);c.lineTo(290,93);c.fill();
    oval(c,291,86,32,32,glow(c,291,86,32,'#ffda7bd9'));
    oval(c,36,98,15,15,glow(c,36,98,15,'#ff4b31c9'));
    c.restore();
  }
  function snowball(c,x,y,r,rotation=0) {
    const g=c.createRadialGradient(x-r*.32,y-r*.5,0,x,y,r);
    g.addColorStop(0,'#f6f6ec');g.addColorStop(.6,'#c8deed');g.addColorStop(.9,'#8eb2cc');g.addColorStop(1,'#5576a0');
    oval(c,x,y,r,r,g);
    for(let i=0;i<34;i++) {
      const a=rotation+i*2.4,d=r*Math.sqrt(i/36);
      oval(c,x+d*Math.cos(a),y+d*Math.sin(a),.9,.9,i%2?'#f2f9ff77':'#4a76a63a');
    }
  }
  function drop(t,distance) {
    if(t<0) return -distance;
    if(t<1) return -distance*(1-t*t);
    return -12*Math.abs(Math.sin((t-1)*10))*Math.exp(-(t-1)*4);
  }
  function snowman(c,t,center,side) {
    if(t>16) return;
    const exit=ease((t-13.4)/2.4);
    c.translate(center,200*exit);
    const x=side*271*(1-ease(t/2.2));
    snowball(c,x,387,55,x/55);
    if(t<1.85) return;
    const lift=drop((t-1.85)/1.28,286);
    c.save();
    c.translate(0,323+lift);
    for(const dir of [-1,1]) {
      c.save();c.scale(dir,1);c.translate(33,-4);
      c.rotate((1-ease((t-3.2)/.8))*.93+(dir===1&&t>7&&t<11.5?.26*Math.sin(t*6):0));
      line(c,[0,0,22,-16,36,-21,52,-42],'#4a3133',5);
      line(c,[36,-21,59,-23],'#513436',3);
      line(c,[24,-17,25,-34],'#513436',3);
      c.restore();
    }
    snowball(c,0,0,43);
    for(const y of [-9,11,30]) oval(c,3,y,4.6,4.6,'#263347');
    c.restore();
    if(t<3.35) return;
    c.save();
    c.translate(0,263+drop((t-3.35)/1.1,205));
    c.rotate(.13*Math.sin(t*1.75)*ease((t-5)/.8));
    snowball(c,0,0,33);
    for(const pos of [-13,11]) {
      oval(c,pos,-7,4,5,'#172239');oval(c,pos-1,-8.5,1.3,1.3,'#fff');
    }
    for(let i=-3;i<=3;i++) oval(c,i*5.5,17-i*i*.86,2.25,2.25,'#1f2d40');
    const carrot=c.createLinearGradient(0,-4,0,10);
    carrot.addColorStop(0,'#ffd688');carrot.addColorStop(.35,'#fa8925');carrot.addColorStop(1,'#ad3622');
    c.fillStyle=carrot;c.beginPath();c.moveTo(0,-3);c.lineTo(-31,6);c.lineTo(0,9);c.quadraticCurveTo(10,3,0,-3);c.fill();
    if(t>4.6) {
      c.save();c.translate(0,drop((t-4.6)/1.1,132));
      c.rotate(-.12);
      oval(c,0,-25,43,7,'#122038');
      const hat=c.createLinearGradient(-23,0,22,0);
      hat.addColorStop(0,'#142038');hat.addColorStop(.3,'#485777');hat.addColorStop(1,'#122039');
      c.fillStyle=hat;c.fillRect(-24,-65,48,40);
      c.fillStyle='#d32842';c.fillRect(-24,-40,48,10);
      oval(c,0,-65,24,4,'#d9edfa');
      c.restore();
    }
    c.restore();
    if(t>4.3) {
      const length=ease((t-4.3)/.6);
      c.save();c.translate(20,290);c.rotate(-.24+.09*Math.sin(t*5));c.scale(1,length);
      c.fillStyle='#93213b';c.fillRect(-9,0,16,45);c.fillStyle='#ffd976';c.fillRect(-9,33,16,4);
      c.restore();
      line(c,[-29,286,0,291,28,286],'#ae1d39',13*length);
      line(c,[-29,284,0,289,28,284],'#ff6571',2*length);
    }
    for(const start of [3.13,4.45,5.7]) {
      const q=(t-start)/.62;
      if(q<0||q>1)continue;
      for(let i=0;i<22;i++) oval(c,(i%2?1:-1)*(14+q*(i*3)),(start<4?343:start<5?288:232)-q*110*(1-q)*(i%8)/8,2,2,'rgba(246,252,255,'+(1-q)+')');
    }
  }

  function boot(c,side,t,height) {
    const kick=Math.sin(t*5.6+side*1.7);
    c.save();c.translate(110+side*24,height-157+kick*8);c.scale(side,1);
    c.rotate(-.09+.12*kick);
    const cloth=c.createLinearGradient(-25,0,24,0);
    cloth.addColorStop(0,'#420e1b');cloth.addColorStop(.48,'#df2926');cloth.addColorStop(1,'#7f1020');
    c.fillStyle=cloth;c.fillRect(-23,-40,46,129);
    c.translate(0,79);c.rotate(kick*.1);
    const leather=c.createLinearGradient(-18,0,32,0);
    leather.addColorStop(0,'#120f16');leather.addColorStop(.34,'#443c40');leather.addColorStop(.7,'#211922');leather.addColorStop(1,'#0e0d13');
    c.fillStyle=leather;
    c.beginPath();c.moveTo(-20,0);c.lineTo(22,0);c.lineTo(20,38);
    c.bezierCurveTo(24,52,50,40,53,64);c.quadraticCurveTo(52,78,9,73);
    c.lineTo(-20,72);c.closePath();c.fill();
    line(c,[-19,69,12,71,38,70,50,66],'#140d14',8);
    line(c,[-19,73,12,75,38,74,50,70],'#c57c41',2);
    line(c,[-17,37,19,36],'#0c0c13',10);
    c.strokeStyle='#ffbe55';c.lineWidth=3;c.strokeRect(-1,30,14,12);
    line(c,[6,36,15,36],'#ffeaa2',2);
    for(let k=-2;k<=2;k++){
      const x=k*9;
      const tuft=c.createRadialGradient(x-2,0,1,x,1,11);
      tuft.addColorStop(0,'#fff6d9');tuft.addColorStop(1,'#c99468');
      oval(c,x,1+Math.cos(k*3),10,11,tuft);
    }
    c.restore();
  }
  function create(player,reduced,turns=new WindowTurns()) {
    const hearth=document.getElementById('song-hearth'),c=hearth.getContext('2d');
    const hip=new Image(),pickup=new Image();
    if(!reduced){hip.src='assets/holiday-hippo.webp';pickup.src='assets/tree-truck.webp';}
    let guest, age, side, key, started, requested, finished;
    function reset() {
      turns.leave('song');
      key=null;
      started=null;
      requested=finished=false;
    }
    player.addEventListener('seeking',reset);
    player.addEventListener('emptied',reset);
    function frame(id) {
      const cue=surprises[id], t=player.currentTime;
      const elapsed=cue?t-cue[1]:-1;
      const cycle=elapsed<0?-1:Math.floor(elapsed/cue[2]);
      const next=cycle<0?null:id+'/'+cycle;
      if(key!==next) { reset();key=next; }
      guest=null;
      if(reduced||player.paused||player.ended||!next) {
        turns.leave('song');
      } else {
        const [name,,,duration,room]=cue;
        const local=elapsed%cue[2];
        side=cycle%2?-1:1;
        if(room) {
          if(local<duration) { guest=name;age=local; }
        } else if(!finished) {
          // A queued entrance can outlive its usual slot. Never cut into the
          // middle of a walk or miss it just because someone was already there.
          if(local<duration) requested=true;
          if(requested&&turns.enter('song')) {
            if(started===null) started=t;
            age=t-started;
            if(age<duration) guest=name;
            else { finished=true;turns.leave('song'); }
          }
        }
      }
      const visible=guest==='boots';
      if(hearth.hidden===visible) hearth.hidden=!visible;
      if(!visible) return;
      c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,221,185);
      const height=128*(ease(age/1.8)-ease((age-7)/1.95))+6*Math.sin(age*3.4)-13;
      boot(c,1,age,height);
      boot(c,-1,age,height);
    }
    function outside(ctx,paneCenter) {
      if(!guest||turns.active!=='song') return;
      ctx.save();ctx.globalAlpha=.9;
      if(guest==='hippo') hippo(ctx,hip,age,paneCenter,side);
      else if(guest==='snowman') snowman(ctx,age,paneCenter,side);
      else if(guest==='truck') truck(ctx,pickup,age,side);
      else window.SongScenes.outside(ctx,guest,age,paneCenter,side);
      ctx.restore();
    }
    function inside(ctx,id) {
      window.SongScenes.inside(ctx,guest,age,id,player.currentTime);
    }
    return {frame,outside,inside};
  }
  window.GrizzlyGuests={create,WindowTurns};
})();
