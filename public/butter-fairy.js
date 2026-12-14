'use strict';

class ButterFairyVisit {
  constructor({button, canvas, player, notify, fitCanvas, reducedMotion, turns}) {
    this.turns = turns;
    this.button = button;
    this.waiting = false;
    this.canvas = canvas;
    this.fitCanvas = fitCanvas;
    this.reducedMotion = reducedMotion;
    this.notify = notify;
    this.startedAt = null;
    this.hints = [
      'Maybe you shouldn’t squeeze the butter so much. Something just tapped on the window.',
      'Two little wings just fluttered past the glass. Did they smell like toast?',
      'There’s a golden drip on the windowsill. Who puts butter on the end of a wand?',
      'Look outside. Someone with wings is counting along with you…'
    ];
    this.preview = new URLSearchParams(location.search).get('butter') === 'preview';
    this.count = this.preview ? 99 : 0;
    if (!this.preview) {
      try {
        const saved = Number(sessionStorage.getItem('grizzly-butter-squeezes'));
        if (Number.isInteger(saved) && saved >= 0 && saved < 100) this.count = saved;
      } catch (_) {}
    }
    this.body = new Image();
    this.wand = new Image();
    this.toy = button.querySelector('img');
    this.wow = new Audio();
    this.wow.preload = 'auto';
    const setVolume = () => { this.wow.volume = player.volume; this.wow.muted = player.muted; };
    setVolume();
    player.addEventListener('volumechange', setVolume);
    this.wow.addEventListener('playing', () => {
      const elapsed = this.age();
      if (elapsed < 0 || elapsed >= this.wow.duration) this.wow.pause();
      else if (elapsed - this.wow.currentTime > 0.15) this.wow.currentTime = elapsed;
    });
    button.addEventListener('click', () => this.squeeze());
    if (this.preview || this.count >= 80) this.loadAssets();
  }

  loadAssets() {
    if (this.body.src) return;
    this.body.src = 'assets/butter-fairy-body.webp';
    this.wand.src = 'assets/butter-fairy-wand.webp';
    // This copy of the soundboard cue includes a lead-in up to the wand strike.
    this.wow.src = 'assets/butter-fairy-wow.mp3';
  }

  squeeze() {
    this.count = (this.count + 1) % 100;
    if (!this.preview) {
      try { sessionStorage.setItem('grizzly-butter-squeezes', String(this.count)); } catch (_) {}
    }
    if (this.count === 1 || this.count >= 80) this.loadAssets();
    if (this.count % 20 !== 0) return;
    if (this.count) {
      this.notify(this.hints[this.count / 20 - 1]);
      return;
    }
    this.loadAssets();
    if (this.startedAt !== null) return;
    this.waiting = true;
    this.tryStart();
  }

  tryStart() {
    if (!this.waiting || !this.turns.enter('fairy')) return;
    this.waiting = false;
    this.notify('Look in the window! The Butter Fairy is here!');
    this.startedAt = performance.now();
    this.button.dispatchEvent(new Event('fairy-arrived'));
    this.makePiles();
    this.canvas.hidden = false;
    this.wow.currentTime = 0;
    this.wow.play().catch(() => {});
  }

  age() {
    if (this.waiting) this.tryStart();
    if (this.startedAt === null) return -1;
    const elapsed = (performance.now() - this.startedAt) / 1000;
    // The shower indoors can finish after the window is clear.
    if (elapsed > 4.05) this.turns.leave('fairy');
    return elapsed;
  }

  makePiles() {
    // Each base rests on a pictured surface in the 1672 by 941 room.
    const piles = [
      [95, 732, 93, 3], [244, 837, 110, 5], [383, 719, 78, 2], [488, 886, 108, 4],
      [580, 790, 84, 5], [702, 807, 76, 3], [828, 794, 83, 6], [998, 804, 80, 3],
      [1162, 887, 99, 5], [1287, 807, 81, 4], [1434, 757, 94, 3], [1573, 835, 108, 5]
    ];
    this.drops = [];
    let lastBounce = 0;
    for (let layer = 0; layer < Math.max(...piles.map(pile => pile[3])); layer++) {
      const order = piles.filter(pile => layer < pile[3]).map(pile => ({pile, order:Math.random()})).sort((a,b) => a.order-b.order);
      for (const {pile:[x,y,width]} of order) {
        const release = 0.95 + this.drops.length * 0.048;
        const flight = 0.85 + Math.abs(x - 1000) / 3000;
        this.drops.push({
          x: x + (Math.random()-.5)*width*.18, y: y-layer*width*.225,
          width: width*(.94+Math.random()*.12), base: y, layer, release, flight,
          tilt: (Math.random()-.5)*.19, spin: (Math.random()-.5)*5.5,
          lift: 65+Math.random()*135
        });
        lastBounce = Math.max(lastBounce, release+flight+.28);
      }
    }
    this.drops.sort((a,b) => a.base-b.base || a.layer-b.layer);
    this.endsAt = lastBounce + 5;
  }

  stop() {
    this.waiting = false;
    this.turns.leave('fairy');
    this.startedAt = null;
    this.canvas.hidden = true;
    this.wow.pause();
    this.drops = [];
  }

  pose(age) {
    const still = this.reducedMotion;
    const progress = Math.min(1, age/.62);
    const wave = Math.max(0, Math.min(1, (age-.61)/.74));
    const retreat = Math.max(0, Math.min(1, (age-3.25)/.8));
    const x = this.paneCenter - (still ? 0 : 29*(1-progress)**2 + 16*retreat);
    const y = 273 + (still ? 0 : 13*(1-progress)**2 + 4*Math.sin(age*3) - 24*retreat);
    const arm = still ? 0 : -.53*Math.sin(Math.PI*2*wave);
    return {x,y,arm,opacity:Math.min(1,progress*2)*(1-retreat)};
  }

  drawOutside(ctx, age) {
    if (age < 0 || age > 4.05 || !this.body.naturalWidth || !this.wand.naturalWidth) return;
    const {x,y,arm,opacity} = this.pose(age);
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x,y);
    ctx.scale(.204,.204);
    ctx.translate(-384,-256);
    ctx.drawImage(this.body,0,0);
    ctx.translate(537,251);
    ctx.rotate(arm);
    ctx.translate(-537,-251);
    ctx.drawImage(this.wand,0,0);
    if (age > .78 && age < 1.65) {
      const pulse = Math.sin((age-.78)/.87*Math.PI);
      const glow = ctx.createRadialGradient(718,86,0,718,86,94);
      glow.addColorStop(0,'rgba(255,255,220,'+pulse+')');
      glow.addColorStop(.22,'rgba(255,215,103,'+pulse*.9+')');
      glow.addColorStop(1,'rgba(255,196,72,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(624,-8,188,188);
    }
    ctx.restore();
  }

  drawInside(age) {
    if (age < 0) return;
    if (age >= this.endsAt) { this.stop(); return; }
    const {ctx,width,height} = this.fitCanvas(this.canvas);
    ctx.clearRect(0,0,width,height);
    if (age < .95 || !this.toy.naturalWidth) return;
    ctx.save();
    ctx.scale(width/1672,height/941);
    ctx.globalAlpha = Math.min(1,(this.endsAt-age)/.35);
    for (const drop of this.drops) {
      if (age < drop.release) continue;
      const p = Math.min(1,(age-drop.release)/drop.flight);
      const u = this.reducedMotion ? 1 : p;
      const bounce = Math.max(0,Math.min(1,(age-drop.release-drop.flight)/.28));
      const hop = this.reducedMotion ? 0 : Math.sin(bounce*Math.PI)*(1-bounce)*18;
      const x = (1-u)*(this.paneCenter+68) + u*drop.x;
      const y = (1-u)*(1-u)*236 + 2*(1-u)*u*(236-drop.lift) + u*u*drop.y - hop;
      const w = drop.width*(.14+.86*u);
      const h = w*this.toy.naturalHeight/this.toy.naturalWidth;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(drop.tilt + (1-u)*drop.spin);
      if (u === 1) {
        ctx.fillStyle = 'rgba(40,20,11,.28)';
        ctx.beginPath(); ctx.ellipse(1,-h*.06,w*.43,h*.105,0,0,Math.PI*2); ctx.fill();
      }
      ctx.drawImage(this.toy,-w/2,-h,w,h);
      ctx.restore();
    }
    ctx.restore();
  }
}
