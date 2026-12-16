'use strict';
(() => {
  // Key by recording, never by a track's position in the library or custom queue.
  const settings = {
    'yt-4PzetPqepXA':'breathe gold',   'yt-4EvZOXEoJ84':'parade berry',
    'yt-1ewNpv1M_jY':'waltz frost',   'yt-sc68kYdUH-k':'sweep jewel',
    'yt-fiAYDAQvHYA':'sway gold',     'yt-HiTzokWweEE':'breathe sugar',
    'yt-b9XNyeeJZ2k':'swing jewel',   'yt-gset79KMmt0':'snow frost',
    'yt-wKj92352UAE':'parade pop',    'yt-prawDIf4JzE':'bells frost',
    'yt-HR1wvwm9mLE':'candle amber',  'yt-l3l83C-we-k':'swing gold',
    'yt-F2TcCrf1Imo':'swing berry',   'yt-wSgTCG4M_4I':'sweep frost',
    'yt-YiadNVhaGwk':'chase holly',   'yt-Ozk8xq0Lp1g':'sweep pine',
    'yt-TK7cjf3kcIE':'parade sugar',  'yt-GAs67cRfmQI':'chase lime',
    'yt-p1M6CjKzpi4':'swing pop',     'yt-nlR0MkrRklg':'bells sugar',
    'yt-VkGD-FpYoLA':'sweep pop',     'yt-MGanJGGVSrw':'chase berry',
    'yt-VVB18xbRMI4':'swing mint',    'yt-BNT1DUxxXuE':'waltz berry',
    'yt-nEXdv-dxXEI':'twoStep holly', 'yt-LRP8d7hhpoQ':'candle frost',
    'yt-tRPbYld42s0':'dance jewel',   'yt-DlMP7FGYJmk':'twoStep frost',
    'yt-d_i2fFopPlw':'candle gold',   'yt-N1lhXOHqAqU':'breathe frost',
    'yt-OjPm0o04lGE':'parade plum',   'yt-akLlOGYU0JA':'bells gold',
    'yt-BO_g0BgWiLI':'swing holly',    'yt-EM2Fnp_qnE8':'chase pop',
    'yt-yXQViqx6GMY':'finale pop',    'yt-PPcpd-YBlGw':'sweep berry',
    'yt-6wGcOo7TzcQ':'candle sugar',   'yt-NRSvczD9840':'swing frost',
    'yt-LUjn3RpkcKY':'breathe holly',
    'yt-2cwzjQNQU6Q':'chase jewel',   'yt-Uv1rVj8XLYQ':'swing holly',
    'yt-1GfzDA21Gmo':'parade pop',    'yt-kdgYRVTd-5o':'bells gold',
    'yt-zviAsdMPgF4':'sweep frost'
  };
  const palettes = {
    gold:'ffac32 ffe38b ffc452 ffeab0', amber:'ff7c18 ffa532 ffc365 ff9824',
    berry:'ff2842 ff964a ffa842 ff3f63', holly:'ff273d 20e387 ffe582 2ddf6e',
    frost:'52bbff a7dfff f1f6ff 818aff', pine:'10cc94 ffe17e 4cf7be e83540',
    jewel:'ff2849 38c4ff ffba21 38ed8f', pop:'ff2059 33ddff ffd339 aa67ff 3cff94 ff6a20',
    sugar:'ff96aa fff4d2 ff5485 ffb971', lime:'76ff57 c8fe3c 37d984 f73a49',
    mint:'65ffcd f6dd94 74d4e9 25ef9a', plum:'b381ff ff6b9e 69c9ff ffa540'
  };
  const glowCache = new Map();
  function lamp(color) {
    if (glowCache.has(color)) return glowCache.get(color);
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const ctx = sprite.getContext('2d');
    const gradient = ctx.createRadialGradient(48,48,0,48,48,48);
    for (const [radius, value] of [[0,'#ffffed'],[.066,'#fffbe4'],[.105,'#'+color],
      [.155,'#'+color+'cc'],[.26,'#'+color+'68'],[.48,'#'+color+'29'],[1,'#'+color+'00']]) {
      gradient.addColorStop(radius, value);
    }
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,96,96);
    glowCache.set(color,sprite);
    return sprite;
  }
  function decode(id) {
    const [mode,palette] = (settings[id]||'breathe gold').split(' ');
    const cues = window.GRIZZLY_LIGHT_CUES?.[id] || ['',''];
    const bytes = atob(cues[0]), attacks = [];
    let ticks = 0;
    for (let i=0;i<bytes.length;i+=2) {
      ticks+=bytes.charCodeAt(i);
      const mark=bytes.charCodeAt(i+1);
      if (mark) attacks.push({time:ticks/50, strength:(mark&63)/63, band:mark>>6});
    }
    return {mode, lamps:palettes[palette].split(' ').map(lamp), envelope:atob(cues[1]), attacks};
  }
  const clamp = x => Math.min(1,Math.max(0,x));
  const tau = 2*Math.PI;
  function sample(show,t) {
    const {attacks,envelope} = show;
    // Binary search also handles seeking, looping and returning from the library.
    let lo=0,hi=attacks.length;
    while(lo<hi) {
      const mid=(lo+hi)>>1;
      if (attacks[mid].time<=t) lo=mid+1;
      else hi=mid;
    }
    const n=lo-1, event=attacks[n], age=event ? t-event.time : Infinity;
    const pulse=event ? event.strength*clamp(age/.055)*Math.exp(-age*3.4) : 0;
    const i=Math.floor(t*2), fraction=t*2-i;
    const a=envelope.charCodeAt(i)||0,b=envelope.charCodeAt(i+1)||0;
    return {n, pulse, band:event?.band||0, energy:(a+(b-a)*fraction)/255};
  }

  // The star leads the top branches. The lower boughs follow with some lag;
  // the base, room walls, presents and window all stay fixed.
  const ornaments = [[607,188],[662,201],[598,244],[647,249],[710,255],[584,307],[688,312],
    [607,353],[683,369],[747,354],[536,402],[612,419],[693,428],[743,413],[590,473],[664,496],[769,523]];
  function sway(y,phase,amount) {
    const height=clamp((598-y)/482);
    return amount*height*(Math.sin(phase+height*.95)*19+3.2*Math.sin(phase*2-height*2));
  }
  function dance(ctx,day,night,phase,amount) {
    const alpha=night.naturalWidth?Number(getComputedStyle(night).opacity):0;
    if (!day.naturalWidth) return;
    ctx.save();
    // Crossfade only the edges of each branch layer into the unchanged photograph.
    for(let y=67;y<598;y+=4) {
      const r=Math.round(Math.min(192,56+Math.max(0,y-135)*.34)),x=648-r;
      const offset=sway(y,phase,amount);
      const draw=photo=>{
        const scaleX=photo.naturalWidth/1672,scaleY=photo.naturalHeight/941;
        ctx.drawImage(photo,x*scaleX,y*scaleY,2*r*scaleX,4*scaleY,x+offset,y,2*r,4);
      };
      ctx.globalAlpha=1;
      if(alpha<1) draw(day);
      if(alpha>0) { ctx.globalAlpha=alpha; draw(night); }
    }
    ctx.globalCompositeOperation='destination-in';
    ctx.globalAlpha=1;
    for(let side of [-1,1]) {
      const edge=ctx.createLinearGradient(648+side*42,121,648+side*200,67);
      edge.addColorStop(0,'#000');edge.addColorStop(.13,'#0000');
      ctx.fillStyle=edge;ctx.fillRect(433,55,438,550);
    }
    ctx.restore();

    // Independent pendulums lag behind the branch and catch the firelight.
    for (const [x,y] of ornaments) {
      const anchor=x+sway(y,phase,amount);
      const angle=amount*.27*Math.sin(phase+.01*y+x*.035);
      ctx.save();
      ctx.translate(anchor,y-19);
      ctx.rotate(angle);
      const photo=alpha>.5?night:day;
      ctx.beginPath();ctx.ellipse(0,19,10.4,12.3,0,0,tau);ctx.clip();
      const sx=photo.naturalWidth/1672,sy=photo.naturalHeight/941;
      ctx.drawImage(photo,(x-12)*sx,(y-13)*sy,24*sx,26*sy,-12,6,24,26);
      ctx.fillStyle='#fff8d2c0';ctx.beginPath();ctx.arc(-3+angle*8,15,1.7,0,tau);ctx.fill();
      ctx.restore();
    }
  }

  function create(bulbs,music,reduced) {
    const canvas=document.getElementById('tree-show');
    const ctx=canvas.getContext('2d');
    const idle=document.querySelector('.tree-lights');
    const day=document.querySelector('.room-photo'),night=document.getElementById('room-photo-night');
    const gold=lamp('ffc138');
    const rows=bulbs.map(([x,y])=>Math.floor((y-139)/76));
    let recording,show;
    function frame(id) {
      const playing=!reduced&&!music.paused&&!music.ended;
      if (canvas.hidden===playing) {
        canvas.hidden=!playing;
        idle.style.visibility=playing?'hidden':'';
      }
      if (!playing) return;
      if (id!==recording) {show=decode(id); recording=id;}
      const t=music.currentTime,{n,pulse,band,energy}=sample(show,t);
      let {mode,lamps}=show;
      // The first kick in this edit is at 54.78s. Stay warm during the rubato intro.
      if(mode==='finale'&&t<54.78) mode='breathe';
      const phase=tau*(Math.min(48,t)/1.17+Math.max(0,Math.min(96,t)-48)/1.155+Math.max(0,t-96)/1.123);
      const amount=mode==='dance'?clamp(t*1.7)*(.48+energy*.43+pulse*.23):0;
      ctx.setTransform(1,0,0,1,-433,-40);
      ctx.clearRect(433,40,438,600);
      if(amount) dance(ctx,day,night,phase,amount);
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<bulbs.length;i++) {
        let [x,y]=bulbs[i];
        const row=rows[i];
        let index=i, light=.22+energy*.18;
        const wave=(x,y)=>.5+.5*Math.cos(tau*(x-y));
        switch(mode) {
          case 'candle':
            light+=.19*wave(t*.29,i*.27)+.13*wave(t*.83,i*.37)+.19*pulse;
            break;
          case 'breathe':
            light+=.41*wave(t*.2,row*.06)+.19*pulse;
            break;
          case 'snow':
            light+=.51*wave(t*.42,y/340)**3+pulse*(i%4===band?.6:.18);
            break;
          case 'bells':
            // Each measured attack lights a different cluster with a fading tail.
            for(let j=n;j>=0&&j>n-4;j--) {
              const note=show.attacks[j],age=t-note.time;
              if ((i+note.band*3+j*5)%11<2) light+=1.18*note.strength*Math.exp(-age*2.15);
            }
            break;
          case 'waltz':
            light+=.43*wave(t*.35,i/16)+pulse*(row%3===(n%3)?.67:.17);
            break;
          case 'chase': {
            const step=recording==='yt-YiadNVhaGwk'?t*152/60:t*2.25;
            light+=.64*wave(i/10,step/4)**2+.44*pulse;
            index=((i-Math.floor(step))%lamps.length+lamps.length)%lamps.length;
            break;
          }
          case 'sweep':
            light+=.6*wave(t*.53,-y/426)**2+pulse*(row%2===band%2?.61:.18);
            break;
          case 'twoStep':
            light+=.48*wave(t*.87,x<647?0:.5)+.4*pulse;
            break;
          case 'swing':
            light+=.42*wave(t*.66,(x-510)/322)+.54*pulse*(i%2===n%2?1:.25);
            break;
          case 'parade':
            light+=.49*wave(t*.5,i/13)+pulse*(i%4===band?.66:.25);
            break;
          case 'dance':
            x+=sway(y,phase,amount);
            light+=.53*wave(phase/tau+.11*row,x>648?0:.5)+.42*pulse;
            break;
          case 'finale':
            index=i+Math.floor((t-54.78)*1.25);
            light+=.22+.48*wave(t*.63,(x+y)/295)+pulse*(i%2===band%2?.75:.28);
            break;
        }
        const size=25+light*29;
        ctx.globalAlpha=clamp(light);
        const bulb=show.mode==='finale'&&mode==='breathe'?gold:lamps[index%lamps.length];
        ctx.drawImage(bulb,x-size/2,y-size/2,size,size);
      }
      const starSize=63+energy*32+pulse*(mode==='finale'?66:32);
      ctx.globalAlpha=.45+energy*.31;
      ctx.drawImage(gold,647+sway(116,phase,amount)-starSize/2,116-starSize/2,starSize,starSize);
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-over';
    }
    return {frame};
  }
  window.GrizzlyTree={create};
})();
