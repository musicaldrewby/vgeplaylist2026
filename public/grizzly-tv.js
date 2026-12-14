'use strict';
(() => {
  // On-air copy is local. The station never interrupts the music or plays an ad from the web.
  const quiz = [
    ['Who sings “Snowman”?', 'Sia'],
    ['How many singers are in a duet?', 'Two'],
    ['Who sings “Christmas Tree Farm”?', 'Taylor Swift'],
    ['What jingles on a sleigh?', 'Bells'],
    ['What animal does Gayla Peevey want for Christmas?', 'A hippo!'],
    ['Who sings “Santa Tell Me”?', 'Ariana Grande'],
    ['Which instrument has 88 black and white keys?', 'A piano'],
    ['Who sings “Run Rudolph Run”?', 'Chuck Berry'],
    ['What do we call a group of singers?', 'A choir'],
    ['Who sings “All I Want for Christmas Is You”?', 'Mariah Carey'],
    ['Which holiday song is also called “Noche de Paz”?', 'Silent Night'],
    ['Who sings “The Happiest Christmas Tree”?', 'Nat King Cole'],
    ['Who sings “Here Comes Santa Claus” here?', 'Elvis Presley'],
    ['What do we call a group of three singers?', 'A trio'],
    ['What does a conductor often wave?', 'A baton'],
    ['Who sings “Underneath the Tree”?', 'Kelly Clarkson'],
    ['Which is lower, a flute or a tuba?', 'A tuba'],
    ['What does “forte” mean in music?', 'Loud'],
    ['Which instrument rhymes with “sharp”?', 'A harp'],
    ['What symbol tells a musician to be silent?', 'A rest'],
    ['Who sings “My Only Wish (This Year)”?', 'Britney Spears'],
    ['What word means the speed of the music?', 'Tempo'],
    ['What do we call four singers together?', 'A quartet'],
    ['Which word means to get louder?', 'Crescendo']
  ];
  const jokes = [
    ['What do gingerbread kids sleep on?', 'Cookie sheets!'],
    ['What do elves learn first at school?', 'The elf-abet!'],
    ['How does a snowman get to school?', 'On an ice cycle!'],
    ['Where does Santa keep his money?', 'In a snow bank!'],
    ['Why did the tree visit the barber?', 'It needed a trim!'],
    ['What falls in winter but never gets hurt?', 'Snow!'],
    ['What does a snowman eat for breakfast?', 'Frosted flakes!'],
    ['Which reindeer loves to dance?', 'Dancer!'],
    ['Why can’t a piano open a present?', 'All those keys and no hands!'],
    ['What do you call a cold dog in December?', 'A pupsicle!'],
    ['What is a snowman’s favorite snack?', 'Ice Krispies!'],
    ['What do you call a snowman in July?', 'A puddle!'],
    ['What does Santa use to measure a room?', 'A Santa meter!'],
    ['What music do elves like while packing?', 'Wrap music!'],
    ['What is a tree’s favorite part of a song?', 'The fir-st verse!'],
    ['How does a penguin build a house?', 'Igloos it together!']
  ];
  const stories = [
    ['Sled traffic!', 'Rush hour on the bunny hill.', 'sled'],
    ['Butter missing!', 'Last seen on the coffee table.', 'butter-squishy'],
    ['Sock on the run', 'Its partner is still in the dryer.', 'sock'],
    ['Toast questioned', 'Crumbs found at the scene.', 'butter-squishy'],
    ['Cocoa forecast', 'Marshmallows after lunch.', 'mug'],
    ['Fairy sighting!', 'Watch for flying butter.', 'butter-fairy-body'],
    ['Big snow day!', 'One flake spotted in the gym.', 'snow'],
    ['Butter found!', 'It was hiding under a pancake.', 'butter-squishy'],
    ['Mail mix-up!', 'Penguin gets Santa’s mail.', 'mail'],
    ['Bell mystery', 'Someone rang and ran.', 'bell']
  ];
  const fairy = ['Butter Fairy!', 'It’s raining butter at Vista Grande!', 'butter-fairy-body'];
  const schoolDates = [1130,1201,1202,1203,1204,1207,1208,1209,1210,1211,1214,1215,1216,1217,1218];
  const localDay = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/Denver', day:'2-digit', month:'2-digit', year:'numeric'
  });
  function daysLeft(now) {
    const d = Object.fromEntries(localDay.formatToParts(now).map(p => [p.type,p.value]));
    const date = Number(d.year+d.month+d.day);
    // Count today's school day for everyone. Peeling a present is local to that classroom.
    return schoolDates.filter(day => 20260000 + day >= date).length;
  }

  const mountain = '<svg class="vge-ridge" viewBox="0 0 640 184" preserveAspectRatio="none" aria-hidden="true">' +
    '<path fill="#9c7fab" d="M0 94 64 74 93 78 164 41 181 48 211 34 237 44 261 39 322 64 375 49 461 75 512 69 580 48 640 62V184H0Z"/>' +
    '<path fill="#e4dfee" d="M93 78 164 41 181 48 211 34 237 44 261 39 322 64 256 49 266 58 209 43 184 67 190 54 166 52 153 69 152 56Z"/>' +
    '<path fill="#514379" d="M0 56 88 101 166 80 232 102 328 79 414 94 489 43 514 54 525 49 640 104V184H0Z"/>' +
    '<path fill="#bcb6db" d="M414 94 489 43 514 54 525 49 583 77 524 59 531 72 490 54 487 74 475 61Z"/>' +
    '<path fill="#272454" d="M0 89 72 112 210 130 314 105 366 113 512 92 599 115 640 108V184H0Z"/></svg>';
  // Uneven spacing keeps the snow from looking like a polka-dot pattern.
  const snow = '<svg class="vge-flurries" viewBox="0 0 640 620" aria-hidden="true">' +
    Array.from({length:76}, (_,i) => '<circle fill="#fff" opacity="'+(.28+(i*17%51)/100)+
      '" cx="'+(319+Math.cos(i*714.227)*307)+'" cy="'+(i*137%620)+'" r="'+(1+i%4*.62)+'"/>').join('')+'</svg>';
  const bug = '<span class="vge-bug"><b>5</b>VGE</span>';
  const music = '<svg class="vge-staff" viewBox="0 0 640 480" preserveAspectRatio="none" aria-hidden="true">' +
    '<g fill="none" stroke="#f5be77" stroke-width="5">' +
    [0,16,32,48,64].map(y => '<path transform="translate(0 '+y+')" d="M-60 229Q86-55 322 200T700 122"/>').join('') +
    '</g><path fill="#facedc" d="M84 199v-89l76-18v86a19 15-20 1 1-8-10v-53l-60 15v65a20 15-20 1 1-8-11Z"/>' +
    '<path fill="#ffe798" d="M545 342v-98q38 18 29 49l-19-22v76a24 18-20 1 1-10-13Z"/></svg>';
  const can = '<svg viewBox="0 0 150 218" class="vge-item" aria-hidden="true">' +
    '<path fill="#a7d8ea" d="M15 25H135V196Q74 218 15 196Z"/><path fill="#39659a" d="M15 42Q80 58 135 42V171Q77 193 15 171Z"/>' +
    '<ellipse cx="75" cy="25" rx="60" ry="12" fill="#dedeca" stroke="#ecf9ff" stroke-width="5"/><ellipse cx="75" cy="24" rx="51" ry="7" fill="#89919d"/>' +
    '<path stroke="#fff8db" stroke-width="7" stroke-linecap="round" d="M75 67v87M37 89l76 43m0-43-76 43M61 75l14 14 14-14M61 146l14-14 14 14M37 104l20-4-6-20m48 61-6-20 20-4m-14-37-6 20 20 4m-76 13 20 4-6 20"/>' +
    '<path fill="#fff" opacity=".22" d="M25 36l22 3v162l-22-5Z"/></svg>';
  const sock = '<svg viewBox="0 0 176 207" class="vge-item" aria-hidden="true">' +
    '<g transform="rotate(14 92 100)"><path fill="#b32935" stroke="#662537" stroke-width="6" d="M73 31h74v107c0 26-10 47-43 47H44c-34 0-42-48-15-62l44-18Z"/>' +
    '<g fill="#fff4d5"><rect x="65" y="9" width="90" height="38" rx="11"/><path d="M73 64h74v16H73zM42 118Q76 142 54 185H40C7 185 0 140 29 123ZM147 125Q105 119 106 185Q151 184 147 125Z"/></g></g></svg>';

  const picture = body => '<svg viewBox="0 0 190 190" class="vge-item" aria-hidden="true">'+body+'</svg>';
  const art = {
    snow:can, sock,
    mug:picture('<g fill="none" stroke="#fff8df" stroke-width="7" stroke-linecap="round">'+
      '<path d="M61 53Q43 44 61 26M91 49Q72 40 91 18M119 53Q100 38 119 27"/></g>'+
      '<ellipse cx="144" cy="101" rx="31" ry="28" fill="none" stroke="#8e2637" stroke-width="13"/>'+
      '<path fill="#b7283d" d="M24 69H150V121Q148 169 89 169T24 123Z"/>'+
      '<ellipse cx="87" cy="69" rx="64" ry="17" fill="#ffecbf"/><ellipse cx="87" cy="71" rx="57" ry="13" fill="#622d28"/>'+
      '<g fill="#fffbe5"><rect x="57" y="58" width="19" height="16" rx="5"/><rect x="91" y="62" width="25" height="16" rx="5"/>'+
      '<path d="M88 143C30 110 75 87 88 109C103 87 145 110 88 143Z"/></g>'),
    mail:picture('<g transform="rotate(-13 98 98)"><rect x="12" y="42" width="166" height="109" rx="7" fill="#fffae0" stroke="#90462d" stroke-width="4"/>'+
      '<path d="M16 146L95 83L174 146" fill="#f1c699" stroke="#925845" stroke-width="4"/><path d="M16 47L95 109L174 47" fill="#fff6cb" stroke="#9e6048" stroke-width="4"/>'+
      '<circle cx="95" cy="105" r="21" fill="#c53442"/><path d="M95 116C62 97 92 91 95 101C99 91 128 97 95 116Z" fill="#ffe080"/></g>'),
    bell:picture('<g transform="rotate(-17 96 95)"><circle cx="95" cy="38" r="14" fill="none" stroke="#83412a" stroke-width="9"/>'+
      '<circle cx="94" cy="148" r="20" fill="#a45128"/><path d="M29 140Q48 119 50 84C58 26 134 26 141 84Q147 123 163 140Z" fill="#ffcc43" stroke="#8c4229" stroke-width="6"/>'+
      '<path d="M52 114H141M29 139H161" stroke="#ce6429" stroke-width="9"/><path d="M73 80Q75 72 89 67" stroke="#fff2ba" stroke-width="10" stroke-linecap="round"/></g>'),
    sled:picture('<g transform="rotate(-18 94 102)" stroke-linecap="round" fill="none"><path d="M13 147H143Q190 140 171 111Q158 105 156 120M39 95L33 146M112 95L132 146" stroke="#5e2a27" stroke-width="10"/>'+
      '<rect x="23" y="41" width="81" height="55" rx="4" fill="#317564"/><path d="M21 54H108M64 35V96" stroke="#ffde89" stroke-width="12"/>'+
      '<path d="M13 94H136L161 68" stroke="#c32b38" stroke-width="17"/></g>')
  };
  const spots=[
    [can,'Instant','Snow Day','Just add snow!'],
    [sock,'Sock Finder','2000','Finds one sock. Never its match.'],
    [art.mug,'Pocket','Cocoa','Now with a waterproof pocket!'],
    [art.bell,'Silent','Bells','You’ll never hear them coming!'],
    [art.sled,'Uphill','Sled','Some pushing required.'],
    [art.mail,'Express','Elf Mail','Delivered by next Christmas!']
  ];
  function news([headline,sub,icon]) {
    const feature=art[icon]?art[icon].replace('vge-item','vge-feature'):'<img class="vge-feature" alt="" src="assets/'+icon+'.webp">';
    return '<span class="vge-band">GRIZZLY NEWS</span>'+bug+
      '<span class="vge-orbit"></span>'+feature+
      '<span class="vge-newsbar"><small>'+(icon==='butter-fairy-body'?'FAIRY BULLETIN':'BREAKING NEWS')+
      '</small><strong>'+headline+'</strong><span>'+sub+'</span></span>';
  }
  function commercial(index) {
    const [product,first,last,tagline]=spots[index%spots.length];
    return '<span class="vge-sunburst"></span><span class="vge-sponsor">A WORD FROM OUR SPONSOR</span>'+
      product+'<span class="vge-pitch">'+first+'<br><i>'+last+'</i></span><span class="vge-tagline">'+tagline+'</span>';
  }
  function joke([setup,punchline],reveal) {
    return '<span class="vge-band">JOKE BREAK</span>'+bug+'<span class="vge-rings"></span>'+
      '<span class="vge-question'+(reveal?' vge-answer':'')+'"><strong>'+(reveal?punchline:setup)+'</strong></span>'+
      (reveal?'':'<span class="vge-clock"><span></span></span>');
  }
  function question([prompt,answer], reveal) {
    return music+'<span class="vge-band">MUSIC QUIZ</span>'+bug+
      '<span class="vge-question'+(reveal?' vge-answer':'')+'"><small>'+(reveal?'THE ANSWER':'HOLIDAY EDITION')+
      '</small><strong>'+(reveal?answer:prompt)+'</strong></span>'+
      (reveal?'':'<span class="vge-clock"><span></span></span>');
  }
  function countdown(now) {
    const left = daysLeft(now);
    return '<span class="vge-sunset"></span>'+mountain+snow+
      '<span class="vge-count"><small>VISTA GRANDE</small>'+
      (left?'<b>'+left+'</b><strong>school day'+(left===1?'':'s')+' left</strong>':'<strong>Enjoy your<br>winter break!</strong>')+
      '</span><span class="vge-break">'+(left?'UNTIL WINTER BREAK':'STAY SAFE, GRIZZLIES!')+'</span>';
  }
  function start(lineup, butter) {
    const byId = id => document.getElementById(id);
    const screens = Array.from(document.querySelectorAll('.vge-program'));
    const images = [byId('room-tv-image'),byId('big-tv-image')];
    const presets = Array.from(document.querySelectorAll('[data-tune]'));
    let index = 0, revision = 0, timer, revealTimer, stopMovie;
    let gag = 0, film = 0;
    let story = 0, ad = 0, round = 0, startedAt = 0;
    // A closed dialog does not advance CSS animations. Join an in-progress
    // question at the room screen's exact remaining time when the TV opens.
    byId('tv-dialog').addEventListener('toggle', () => {
      const meter = byId('tv-dialog').querySelector('.vge-clock span');
      if (meter && byId('tv-dialog').open) meter.style.animationDelay = -(performance.now()-startedAt)+'ms';
    });
    function display(html, type) {
      for (const panel of screens) {
        panel.hidden = !html;
        panel.dataset.program = type;
        panel.innerHTML = html;
      }
      const title = byId('channel-label').textContent;
      const text = Array.from(screens[0].querySelectorAll('strong, .vge-count b, .vge-tagline, .vge-break, .vge-newsbar span'))
        .map(node=>node.innerText.trim()).join('. ');
      if (type !== 'weather') byId('tv-screen').setAttribute('aria-label', 'Open Grizzly TV. '+title+(text?'. '+text:''));
    }
    async function tune(slot, interrupt = false) {
      const current = ++revision;
      startedAt = performance.now();
      clearTimeout(timer);
      clearTimeout(revealTimer);
      stopMovie?.();
      stopMovie = null;
      index = slot;
      const item = interrupt ? {type:'news',title:'Butter Fairy bulletin',loopMs:9000} : lineup[slot];
      const type = item.type || 'shows';
      const next = () => { if (revision === current) tune((slot+1)%lineup.length); };
      byId('channel-label').textContent = item.title;
      for (const b of presets) b.setAttribute('aria-pressed',String(b.dataset.tune===type));
      window.GrizzlyWeather?.show(type==='weather');
      for (const image of images) image.hidden = !item.src;
      if (item.src) {
        display('', type);
        for (const image of images) {
          image.alt = item.description;
          if (image.getAttribute('src')!==item.src) image.src=item.src;
        }
        // Never let a slow download take the controls back from the teacher.
        timer = setTimeout(next, 15000);
        try { await images[0].decode(); }
        catch {
          if (current===revision) { clearTimeout(timer); timer=setTimeout(next,1000); }
          return;
        }
        if (current!==revision) return;
        clearTimeout(timer);
      } else if (type==='shorts') {
        const studio = window.GrizzlyShorts;
        const number = film++ % studio.titles.length;
        const title = studio.titles[number];
        byId('channel-label').textContent = title;
        display('<canvas width="640" height="480" role="img" aria-label="'+title+'"></canvas>',type);
        stopMovie = studio.play(screens,number,startedAt);
      } else if (type==='quiz' || type==='jokes') {
        const funny=type==='jokes', render=funny?joke:question;
        const entry = funny?jokes[gag++ % jokes.length]:quiz[round++ % quiz.length];
        display(render(entry,false),type);
        revealTimer = setTimeout(() => {
          if (current===revision) display(render(entry,true),type);
        }, funny?6500:7500);
      } else if (type==='news') display(news(interrupt?fairy:stories[story++ % stories.length]),type);
      else if (type==='ad') display(commercial(ad++),type);
      else if (type==='break') display(countdown(new Date()),type);
      else display('',type);
      timer = setTimeout(next, item.loopMs);
    }
    for (const b of presets) b.addEventListener('click', () => {
      for (let step=1;step<=lineup.length;step++) {
        const slot = (index+step)%lineup.length;
        if ((lineup[slot].type||'shows')===b.dataset.tune) return tune(slot);
      }
    });
    // A deferred fairy visit should not be announced until she actually arrives.
    butter.addEventListener('fairy-arrived', () => tune(index,true));
    tune(0);
  }
  window.GrizzlyTV = {start};
})();
