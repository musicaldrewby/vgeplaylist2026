'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const tracks = window.GRIZZLY_TRACKS || [];
  const byId = new Map(tracks.map((t) => [t.id, t]));
  const music = $('music');
  const key = 'grizzly-movie-night-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (_) {}
  const state = {
    current: byId.has(saved.current) ? saved.current : tracks[0]?.id,
    volume: Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : 0.7,
    shuffle: saved.shuffle === true, repeat: saved.repeat !== false,
    queue: Array.isArray(saved.queue) ? saved.queue.filter((id) => byId.has(id)) : [],
    scope: tracks.map((t) => t.id), bag: [], history: [], view: 'home',
    orderAnchor: byId.has(saved.orderAnchor) ? saved.orderAnchor : byId.has(saved.current) ? saved.current : tracks[0]?.id
  };
  let playToken = 0;
  const startTrim = (track) => (track?.leadingSilenceTrimSeconds || 0) + (track?.introTrimSeconds || 0);
  const currentTrim = startTrim(byId.get(state.current));
  const savedTrim = Number.isFinite(saved.startTrimSeconds) ? saved.startTrimSeconds
    : Number.isFinite(saved.leadingSilenceTrimSeconds) ? saved.leadingSilenceTrimSeconds : 0;
  let pendingSeek = Number.isFinite(saved.position) ? Math.max(0, saved.position - currentTrim + savedTrim) : 0;
  let seeking = false;
  let lastSave = 0;
  let toastTimer;
  let idleTimer;
  let statusError = '';
  const rowMap = new Map();
  const fireRowMap = new Map();
  let popularIds = new Set();
  let playCounts;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let requestedRoomLights = true;
  let lightingChange = 0;
  const nightPhoto = $('room-photo-night');
  const roomLightButtons = [$('room-lamp-switch'), $('room-lights-control')];
  async function setRoomLights(on, persist = true) {
    requestedRoomLights = on;
    const change = ++lightingChange;
    if (!on) {
      try { await nightPhoto.decode(); }
      catch (_) {
        if (change === lightingChange) {
          requestedRoomLights = true;
          toast('The darker room could not load. Please try the lamp again.');
        }
        return;
      }
    }
    if (change !== lightingChange) return;
    $('room-world').dataset.lights = on ? 'on' : 'off';
    for (const button of roomLightButtons) {
      button.setAttribute('aria-pressed', String(on));
      button.title = 'Turn ' + (on ? 'off' : 'on') + ' room lights (L)';
    }
    if (persist) {
      try { localStorage.setItem('grizzly-room-lights', on ? 'on' : 'off'); } catch (_) {}
    }
  }
  for (const button of roomLightButtons) button.onclick = () => setRoomLights(!requestedRoomLights);
  try { setRoomLights(localStorage.getItem('grizzly-room-lights') !== 'off', false); } catch (_) {}
  const butter = document.querySelector('.butter-squishy');
  const butterShape = butter.querySelector('.butter-shape');
  const windowTurns = new window.GrizzlyGuests.WindowTurns();
  const butterFairy = new ButterFairyVisit({
    turns: windowTurns,
    button: butter, canvas: $('butter-shower'), player: music, notify: toast, fitCanvas, reducedMotion
  });
  let butterRelease;
  butter.addEventListener('pointerdown', () => butterRelease?.cancel());
  butter.addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    butterRelease?.cancel();
    butterRelease = butterShape.animate([
      {transform:'scale(1.11,.65) skewX(-3deg)'},
      {transform:'scale(.98,1.035)', offset:.66},
      {transform:'scale(1,1)'}
    ], {duration:390, easing:'ease-out'});
  });
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function time(seconds) {
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({
        current: state.current, volume: state.volume, shuffle: state.shuffle,
        repeat: state.repeat, queue: state.queue, position: music.currentTime || 0,
        orderAnchor: state.orderAnchor,
        startTrimSeconds: startTrim(byId.get(state.current))
      }));
    } catch (_) {}
  }
  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3500);
  }
  function shuffled(ids) {
    const list = ids.slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function resetBag() { state.bag = shuffled(state.scope.filter((id) => id !== state.current)); }
  function setShuffle(value) {
    state.shuffle = Boolean(value);
    if (state.shuffle) resetBag();
    for (const id of ['shuffle', 'shuffle-all']) {
      $(id).setAttribute('aria-pressed', String(state.shuffle));
      $(id).classList.toggle('is-active', state.shuffle);
    }
    $('shuffle').setAttribute('aria-label', 'Turn shuffle ' + (state.shuffle ? 'off' : 'on'));
    renderQueue();
    save();
  }
  function upcoming() {
    let base;
    if (state.shuffle) base = state.bag.slice();
    else {
      const i = state.scope.indexOf(state.orderAnchor);
      base = state.scope.slice(i + 1);
      if (state.repeat && i >= 0) base = base.concat(state.scope.slice(0, i + 1));
    }
    return state.queue.map((id, index) => ({ id, queued: true, index })).concat(
      base.filter((id) => !state.shuffle || !state.queue.includes(id)).map((id) => ({ id, queued: false }))
    );
  }
  function renderQueue() {
    const list = $('up-next');
    list.replaceChildren();
    $('clear-queue').hidden = state.queue.length === 0;
    $('play-queue').hidden = state.queue.length === 0;
    list.closest('.now-panel').classList.toggle('has-queue', state.queue.length > 0);
    const planned = upcoming().slice(0, Math.max(3, state.queue.length));
    if (!planned.length) {
      const li = element('li', '', state.repeat ? 'The collection will play again.' : 'End of the collection');
      li.style.cssText = 'font-size:13px;color:var(--muted);line-height:1.5';
      list.append(li);
    }
    for (const entry of planned) {
      const track = byId.get(entry.id);
      const li = element('li');
      li.append(element('span', 'queue-marker', entry.queued ? String(entry.index + 1) : '♪'));
      const button = element('button', 'queued-song');
      button.setAttribute('aria-label', 'Play ' + track.title + ' by ' + track.artist);
      button.append(element('strong', '', track.title), element('small', '', track.artist));
      button.onclick = () => {
        if (entry.queued) state.queue.splice(entry.index, 1);
        playTrack(entry.id, { manual: !entry.queued, fromQueue: entry.queued });
      };
      li.append(button);
      if (entry.queued) {
        const remove = element('button', 'icon-button');
        remove.setAttribute('aria-label', 'Remove ' + track.title + ' from queue position ' + (entry.index + 1));
        remove.append(icon('close'));
        remove.onclick = () => { state.queue.splice(entry.index, 1); renderQueue(); save(); };
        li.append(remove);
      }
      list.append(li);
    }
  }
  function queueTrack(id) {
    state.queue.push(id);
    renderQueue();
    save();
    toast('Added to Up next: ' + byId.get(id).title);
  }
  function normalized(text) {
    return text.toLocaleLowerCase().replace(/p!nk/g, 'pink').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function filteredTracks() {
    const query = normalized($('song-search').value.trim());
    const teacher = $('teacher-filter').value;
    return tracks.filter((t) =>
      (!teacher || t.requestedBy.includes(teacher)) &&
      (!query || normalized([t.title, t.artist, ...t.requestedBy].join(' ')).includes(query))
    );
  }
  function renderTracks() {
    rowMap.clear();
    const list = $('track-list');
    const visible = filteredTracks();
    list.replaceChildren();
    $('empty-search').hidden = visible.length !== 0;
    $('track-list').hidden = visible.length === 0;
    $('showing-count').textContent = visible.length === tracks.length ? tracks.length + ' songs' : visible.length + ' of ' + tracks.length + ' songs';
    $('play-all').disabled = visible.length === 0;
    $('shuffle-all').disabled = visible.length === 0;
    for (const track of visible) {
      const row = element('div', 'track-row');
      row.setAttribute('role', 'listitem');
      row.dataset.trackId = track.id;
      const play = element('button', 'row-play');
      play.append(icon('play'));
      play.onclick = () => track.id === state.current ? togglePlay() : playTrack(track.id, { manual: true, all: true });
      const title = element('button', 'track-title-button');
      title.append(element('span', '', track.title));
      const metadata = element('span', 'mobile-metadata');
      metadata.append(element('span', 'mobile-artist', track.artist + ' · '), document.createTextNode('Picked by ' + track.requestedBy.join(', ')));
      title.append(metadata);
      title.setAttribute('aria-label', 'Play ' + track.title + ' by ' + track.artist);
      title.onclick = play.onclick;
      const add = element('button', 'queue-add');
      add.append(icon('add'));
      add.setAttribute('aria-label', 'Add ' + track.title + ' to queue');
      add.title = 'Add to Up next';
      add.onclick = () => queueTrack(track.id);
      const number = element('span', 'track-number', String(tracks.indexOf(track) + 1).padStart(2, '0'));
      number.setAttribute('aria-hidden', 'true');
      row.append(number, play, title, element('span', 'track-artist', track.artist),
        element('span', 'track-teacher', track.requestedBy.join(', ')),
        element('span', 'track-time', time(Math.round(track.durationSeconds))), add);
      list.append(row);
      rowMap.set(track.id, { row, play });
    }
    updatePopularity();
    updatePlaying();
  }
  function renderFireTracks() {
    const list = $('fire-tracks');
    for (const track of tracks) {
      const button = element('button', 'fire-track');
      button.append(icon('play'));
      const label = element('span');
      label.append(element('strong', '', track.title), element('small', '', track.artist));
      button.append(label);
      button.setAttribute('aria-label', 'Play ' + track.title + ' by ' + track.artist);
      button.onclick = () => track.id === state.current ? togglePlay() : playTrack(track.id, { manual: true, all: true });
      list.append(button);
      fireRowMap.set(track.id, button);
    }
  }
  function updatePopularity() {
    const update = (row, id, parent) => {
      const hot = popularIds.has(id);
      row.classList.toggle('is-popular', hot);
      const titleButton = row.querySelector('.track-title-button') || row;
      const track = byId.get(id);
      titleButton.setAttribute('aria-label', 'Play ' + track.title + ' by ' + track.artist + (hot ? ', top ten track' : ''));
      let badge = row.querySelector('.hot-track-badge');
      if (!hot) { badge?.remove(); return; }
      if (!badge) {
        badge = element('span', 'hot-track-badge');
        const flame = element('span', 'hot-flame', '🔥');
        flame.setAttribute('aria-hidden', 'true');
        badge.append(flame);
        parent.append(badge);
      }
      badge.setAttribute('aria-label', 'Top ten track');
      badge.title = 'Top 10 tracks across our school';
    };
    for (const [id, {row}] of rowMap) update(row, id, row.querySelector('.track-title-button'));
    for (const [id, row] of fireRowMap) update(row, id, row.querySelector('span'));
  }
  function updatePlaying() {
    const playing = !music.paused && !music.ended;
    document.body.classList.toggle('is-playing', playing);
    $('play-pause').replaceChildren(icon(playing ? 'pause' : 'play'));
    $('play-pause').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $('play-pause').title = playing ? 'Pause' : 'Play';
    $('now-status').textContent = statusError || (playing ? 'NOW PLAYING' : music.currentTime > 0 ? 'PAUSED' : 'READY TO PLAY');
    $('home-play').replaceChildren(icon(playing ? 'pause' : 'play'), element('span', '', playing ? 'Pause the music' : music.currentTime > 0 ? 'Resume the music' : 'Play the collection'));
    for (const [id, controls] of rowMap) {
      const current = id === state.current;
      controls.row.classList.toggle('is-current', current);
      controls.play.replaceChildren(icon(current && playing ? 'pause' : 'play'));
      controls.play.setAttribute('aria-label', (current && playing ? 'Pause ' : 'Play ') + byId.get(id).title);
    }
    for (const [id, button] of fireRowMap) {
      button.classList.toggle('is-current', id === state.current);
      button.querySelector('use').setAttribute('href', id === state.current && playing ? '#i-pause' : '#i-play');
    }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }
  function updateSong() {
    const track = byId.get(state.current);
    if (!track) return;
    $('player-title').textContent = track.title;
    $('player-artist').textContent = track.artist;
    $('now-title').textContent = track.title;
    $('now-artist').textContent = track.artist;
    $('now-requester').textContent = 'Requested by ' + track.requestedBy.join(', ');
    $('fire-title').textContent = track.title;
    $('fire-artist').textContent = track.artist + ' · Picked by ' + track.requestedBy.join(', ');
    for (const id of ['player-art', 'now-art']) $(id).src = track.art;
    $('now-art').alt = 'Artwork supplied with ' + track.title;
    $('duration').textContent = time(Math.round(track.durationSeconds));
    $('elapsed').textContent = '0:00';
    $('seek').value = 0;
    $('seek').style.setProperty('--fill', '0%');
    statusError = '';
    updatePlaying();
    renderQueue();
    wakeFire();
    if ('mediaSession' in navigator && 'MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist, album: 'Grizzly Holiday Playlist 2026', artwork: [{ src: new URL(track.art, location.href).href }] });
    }
  }
  async function startAudio() {
    const token = ++playToken;
    statusError = '';
    try {
      await music.play();
      if (token === playToken) updatePlaying();
    } catch (error) {
      if (token !== playToken || error.name === 'AbortError') return;
      toast(error.name === 'NotAllowedError' ? 'Press Play to start the music.' : 'This song could not play. Try the next song.');
      statusError = 'PLAYBACK PAUSED';
      updatePlaying();
    }
  }
  function playTrack(id, opts = {}) {
    if (!byId.has(id)) return;
    if (opts.all) state.scope = tracks.map((t) => t.id);
    if (!opts.fromHistory && (state.current !== id || opts.fromQueue)) state.history.push(state.current);
    if (state.history.length > 100) state.history.shift();
    state.current = id;
    playCounts?.begin(id);
    if (opts.fromQueue) state.bag = state.bag.filter((value) => value !== id);
    else state.orderAnchor = id;
    if (opts.manual && state.shuffle) resetBag();
    pendingSeek = 0;
    ++playToken;
    music.src = byId.get(id).src;
    music.load();
    updateSong();
    save();
    startAudio();
  }
  function togglePlay() {
    if (music.paused) startAudio();
    else { ++playToken; music.pause(); save(); }
  }
  function nextSong(automatic = false) {
    let id;
    const fromQueue = state.queue.length > 0;
    if (state.queue.length) {
      id = state.queue.shift();
      state.bag = state.bag.filter((v) => v !== id);
    } else if (state.shuffle) {
      if (!state.bag.length) {
        if (!state.repeat && automatic) { music.pause(); updatePlaying(); return; }
        state.bag = shuffled(state.scope);
        if (state.bag[0] === state.current && state.bag.length > 1) [state.bag[0], state.bag[1]] = [state.bag[1], state.bag[0]];
      }
      id = state.bag.shift();
    } else {
      const index = state.scope.indexOf(state.orderAnchor);
      if (index === state.scope.length - 1 && !state.repeat && automatic) { music.pause(); updatePlaying(); return; }
      id = state.scope[(index + 1) % state.scope.length];
    }
    if (id) playTrack(id, { fromQueue });
  }
  function previousSong() {
    if (music.currentTime > 3) { music.currentTime = 0; return; }
    const id = state.history.pop() || state.scope[(state.scope.indexOf(state.current) - 1 + state.scope.length) % state.scope.length];
    if (id) playTrack(id, { fromHistory: true });
  }
  function playCollection(shuffle = false) {
    const available = state.view === 'library' ? filteredTracks() : tracks;
    if (!available.length) return;
    state.scope = available.map((t) => t.id);
    state.history = [];
    state.shuffle = shuffle;
    const first = shuffle ? shuffled(state.scope)[0] : state.scope[0];
    playTrack(first, { manual: true });
    setShuffle(shuffle);
  }
  function updateVolume() {
    music.volume = state.volume;
    $('volume').value = Math.round(state.volume * 100);
    $('volume').style.setProperty('--fill', Math.round(state.volume * 100) + '%');
    $('volume-value').textContent = music.muted ? '0%' : Math.round(state.volume * 100) + '%';
    $('mute').replaceChildren(icon(music.muted || state.volume === 0 ? 'muted' : 'volume'));
    $('mute').setAttribute('aria-label', music.muted ? 'Unmute music' : 'Mute music');
    $('mute').title = music.muted ? 'Unmute music' : 'Mute music';
  }
  function setView(view) {
    if (!['home', 'library', 'fireplace', 'gifts'].includes(view)) return;
    if (state.view === 'gifts' && view !== 'gifts' && location.pathname.endsWith('/gift-wrap.html')) {
      history.replaceState(null, '', 'room.html');
    }
    if (state.view !== view) {
      lastSnowTime = undefined;
      if (view !== 'home' && (butterFairy.waiting || butterFairy.startedAt !== null)) butterFairy.stop();
    }
    state.view = view;
    if (view === 'library') playCounts?.refresh();
    document.body.dataset.view = view;
    for (const name of ['home', 'library', 'fireplace', 'gifts']) {
      $(name + '-view').hidden = view !== name;
      $(name + '-view').classList.toggle('active', view === name);
    }
    document.querySelectorAll('.view-nav [data-view]').forEach((button) => {
      if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    if (view === 'fireplace') $('full-fire').play().catch(() => {});
    else $('full-fire').pause();
    if (view === 'home' && !reducedMotion && !document.hidden) $('room-fire').play().catch(() => {});
    else $('room-fire').pause();
    $('main').focus({ preventScroll: true });
    resizeRoom();
    wakeFire();
  }
  function wakeFire() {
    document.body.classList.remove('fire-idle');
    clearTimeout(idleTimer);
    if (state.view === 'fireplace') {
      idleTimer = setTimeout(() => {
        if (!$('fire-playlist').hidden || document.querySelector('dialog[open]')) return;
        document.body.classList.add('fire-idle');
      }, 5000);
    }
  }
  function resizeRoom() {
    const box = $('room-viewport').getBoundingClientRect();
    if (!box.width || !box.height) return;
    const scale = Math.max(box.width / 1672, box.height / 941);
    $('room-world').style.width = 1672 * scale + 'px';
    $('room-world').style.height = 941 * scale + 'px';
    const world = $('room-world').getBoundingClientRect();
    const visibleRight = (box.right-world.left)/scale;
    butterFairy.paneCenter = visibleRight < 1070 ? 880 : 1005;
    // Keep the fidget on the table and within reach when a narrow screen crops the room.
    butter.style.left = Math.min(1032, visibleRight-118)/1672*100 + '%';
    const mobileNav = document.querySelector('.mobile-room-nav').getBoundingClientRect();
    const bottomLimit = mobileNav.height ? mobileNav.top : box.bottom;
    const bottomInRoom = (bottomLimit-world.top)/scale;
    butter.style.top = Math.min(771,bottomInRoom-53)/941*100 + '%';
    // The lamp can fall outside the room's cover crop on a narrow display.
    const lamp = $('room-lamp-switch').getBoundingClientRect();
    const visibleWidth = Math.max(0, Math.min(lamp.right, box.right) - Math.max(lamp.left, box.left));
    const visibleHeight = Math.max(0, Math.min(lamp.bottom, box.bottom) - Math.max(lamp.top, box.top));
    const offscreen = visibleWidth < 32 || visibleHeight < 32;
    $('room-lights-control').hidden = !offscreen;
    $('room-lamp-switch').tabIndex = offscreen ? -1 : 0;
    document.body.classList.toggle('lamp-offscreen', offscreen);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else toast('Use your browser’s full-screen option for this device.');
    } catch (_) { toast('Full screen is unavailable here. Try opening the site in its own tab.'); }
  }
  function openDialog(id) { $(id).showModal(); wakeFire(); }
  document.querySelectorAll('[data-view]').forEach((button) => {
    if (button.tagName === 'BUTTON') button.addEventListener('click', () => setView(button.dataset.view));
  });
  document.querySelectorAll('[data-close-dialog]').forEach((button) => button.onclick = () => button.closest('dialog').close());
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', wakeFire);
  });
  $('fullscreen-button').onclick = toggleFullscreen;
  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    $('fullscreen-button').setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
    $('fullscreen-button').title = active ? 'Exit full screen' : 'Enter full screen';
    resizeRoom();
  });
  for (const link of document.querySelectorAll('[data-open-gifts]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({giftWrap: true}, '', link.href);
      setView('gifts');
    });
  }
  $('gift-back').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (history.state?.giftWrap) history.back();
    else setView('home');
  };
  window.addEventListener('popstate', () => setView(location.pathname.endsWith('/gift-wrap.html') ? 'gifts' : 'home'));
  $('home-play').onclick = togglePlay;
  $('play-pause').onclick = togglePlay;
  $('next').onclick = () => nextSong();
  $('previous').onclick = previousSong;
  $('player-track').onclick = () => setView('library');
  $('play-all').onclick = () => playCollection(false);
  $('shuffle-all').onclick = () => { if (state.shuffle) setShuffle(false); else playCollection(true); };
  $('shuffle').onclick = () => setShuffle(!state.shuffle);
  $('repeat').onclick = () => {
    state.repeat = !state.repeat;
    $('repeat').setAttribute('aria-pressed', String(state.repeat));
    $('repeat').setAttribute('aria-label', 'Turn repeat collection ' + (state.repeat ? 'off' : 'on'));
    $('repeat').classList.toggle('is-active', state.repeat);
    renderQueue();
    save();
  };
  $('volume').oninput = () => { state.volume = Number($('volume').value) / 100; music.muted = false; updateVolume(); save(); };
  $('mute').onclick = () => { music.muted = !music.muted; if (!music.muted && state.volume === 0) state.volume = 0.5; updateVolume(); };
  $('song-search').oninput = renderTracks;
  $('teacher-filter').onchange = renderTracks;
  $('clear-search').onclick = () => { $('song-search').value = ''; $('teacher-filter').value = ''; renderTracks(); $('song-search').focus(); };
  $('play-queue').onclick = () => { if (state.queue.length) nextSong(); };
  $('clear-queue').onclick = () => { state.queue = []; renderQueue(); save(); };
  const setFireList = (open) => { $('fire-playlist').hidden = !open; $('fire-playlist-button').setAttribute('aria-expanded', String(open)); wakeFire(); };
  $('fire-playlist-button').onclick = () => setFireList($('fire-playlist').hidden);
  $('close-fire-list').onclick = () => setFireList(false);
  $('seek').oninput = () => {
    seeking = true;
    const d = Number.isFinite(music.duration) ? music.duration : byId.get(state.current).durationSeconds;
    $('elapsed').textContent = time(Number($('seek').value) / 1000 * d);
    $('seek').style.setProperty('--fill', Number($('seek').value) / 10 + '%');
  };
  $('seek').onchange = () => { if (Number.isFinite(music.duration)) music.currentTime = Number($('seek').value) / 1000 * music.duration; seeking = false; save(); };
  music.addEventListener('loadedmetadata', () => {
    if (pendingSeek > 0 && pendingSeek < music.duration - 1) music.currentTime = pendingSeek;
    pendingSeek = 0;
    $('duration').textContent = time(Math.round(music.duration));
  });
  music.addEventListener('timeupdate', () => {
    if (!seeking) {
      $('elapsed').textContent = time(music.currentTime);
      const fraction = Number.isFinite(music.duration) && music.duration > 0 ? music.currentTime / music.duration : 0;
      $('seek').value = Math.round(fraction * 1000);
      $('seek').style.setProperty('--fill', fraction * 100 + '%');
    }
    if (Date.now() - lastSave > 3000) { save(); lastSave = Date.now(); }
  });
  music.addEventListener('play', updatePlaying);
  music.addEventListener('pause', updatePlaying);
  music.addEventListener('ended', () => nextSong(true));
  music.addEventListener('error', () => { statusError = 'SONG UNAVAILABLE'; updatePlaying(); toast('This audio file could not load. Try the next song.'); });
  window.addEventListener('resize', resizeRoom);
  window.addEventListener('pagehide', () => { save(); butterFairy.stop(); });
  document.addEventListener('pointermove', () => { if (state.view === 'fireplace') wakeFire(); }, { passive: true });
  document.addEventListener('pointerdown', wakeFire, { passive: true });
  document.addEventListener('focusin', wakeFire);
  document.addEventListener('keydown', (event) => {
    const editable = event.target.closest('input,textarea,select,button,a,[contenteditable=true]');
    if (event.code === 'Space' && !editable && !document.querySelector('dialog[open]')) { event.preventDefault(); togglePlay(); wakeFire(); }
    if (event.code === 'KeyL' && !editable && state.view === 'home' && !event.ctrlKey && !event.metaKey && !event.altKey && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      setRoomLights(!requestedRoomLights);
    }
    if (event.key === 'Escape' && !document.querySelector('dialog[open]') && state.view !== 'home') setView('home');
  });
  if ('mediaSession' in navigator) {
    const actions = { play: startAudio, pause: () => music.pause(), previoustrack: previousSong, nexttrack: () => nextSong(), seekto: (details) => { if (Number.isFinite(details.seekTime)) music.currentTime = details.seekTime; } };
    for (const [action, handler] of Object.entries(actions)) { try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {} }
  }
  // Keep the two eight-second Grizzly messages opposite each other in the loop.
  // Each half includes 45 seconds of station features. Bumpers start at 0s and 90.11s.
  // Rebalance by playback duration (not clip count) when changing this list.
  const tvChannels = [
    { title: 'Happy Holidays, Vista Grande Grizzlies', src: 'assets/tv/grizzlies-happy-holidays.gif',
      description: 'Glowing Happy Holidays, Vista Grande Grizzlies lettering with falling snow', loopMs: 8000 },
    { title: 'Vista Grande Weather', type: 'weather', loopMs: 12000 },
    { title: 'Grizzly Shorts', type: 'shorts', loopMs: 12000 },
    { title: 'A Christmas Story', src: 'assets/tv/christmas-story.gif',
      description: 'The flagpole scene from A Christmas Story', loopMs: 8340 },
    { title: 'Grizzly News', type: 'news', loopMs: 9000 },
    { title: 'Blizzard Warning', src: 'assets/tv/blizzard-warning.gif',
      description: 'A snowy street behind a TV graphic that reads “Blizzard Warning”', loopMs: 4070 },
    { title: 'Joke Break', type: 'jokes', loopMs: 12000 },
    { title: 'Mickey’s Christmas Carol', src: 'assets/tv/mickeys-christmas-carol.gif',
      description: 'The Ghost of Christmas Present carries Scrooge McDuck through the snow', loopMs: 2940 },
    { title: 'The Nightmare Before Christmas', src: 'assets/tv/nightmare-before-christmas.gif',
      description: 'Jack Skellington holds up strands of colorful Christmas lights', loopMs: 3000 },
    { title: 'Holiday Music Quiz', type: 'quiz', loopMs: 12000 },
    { title: 'Christmas Vacation', src: 'assets/tv/santa-by-the-tree.gif',
      description: 'A Santa hat beside a decorated tree in Christmas Vacation', loopMs: 2520 },
    { title: 'The Grinch', src: 'assets/tv/grinch.gif',
      description: 'The Grinch wearing a red Santa hat', loopMs: 4240 },
    { title: 'Thanks for watching Grizzly TV', src: 'assets/tv/grizzly-tv-thanks-for-watching.gif',
      description: 'A rotating news-style globe and silver lettering: Thanks for watching Grizzly TV', loopMs: 8000 },
    { title: 'Joke Break', type: 'jokes', loopMs: 12000 },
    { title: 'The Polar Express', src: 'assets/tv/polar-express.gif',
      description: 'The conductor punching a ticket on the Polar Express', loopMs: 4540 },
    { title: 'A Christmas Story', src: 'assets/tv/pink-bunny-suit.gif',
      description: 'Ralphie wearing the pink bunny suit in A Christmas Story', loopMs: 5400 },
    { title: 'A word from our sponsor', type: 'ad', loopMs: 9000 },
    { title: 'Dancing Bear', src: 'assets/tv/dancing-bear.gif',
      description: 'A bear dances across a holiday ballet stage', loopMs: 8760 },
    { title: 'Grizzly Shorts', type: 'shorts', loopMs: 12000 },
    { title: 'Holiday Dance', src: 'assets/tv/holiday-dance--WmkqburJqXziM.gif',
      description: 'A dancer in a festive sweater beside wreath-covered doors', loopMs: 4500 }, // Three 1.5-second animation cycles.
    { title: 'QVC', src: 'assets/tv/qvc-shopping.gif',
      description: 'Looping QVC television clip', loopMs: 5200 },
    { title: 'Winter Break Countdown', type: 'break', loopMs: 12000 },
    { title: 'The Goldbergs', src: 'assets/tv/goldbergs-hanukkah.gif',
      description: 'The Goldbergs share Hanukkah dinner around a table with lit menorahs', loopMs: 3920 },
    { title: 'SpongeBob’s Christmas Dance', src: 'assets/tv/spongebob-christmas-dance--phmwMLY1kkkMg.gif',
      description: 'SpongeBob dances in a Santa hat with swirling candy canes', loopMs: 4800 }, // Three 1.6-second animation cycles.
  ];
  window.GrizzlyTV.start(tvChannels, butter);
  for (const id of ['tv-screen', 'mobile-tv-button']) $(id).onclick = () => openDialog('tv-dialog');
  // Most of the snowfall is distant and fine, with fewer nearby, defocused flakes.
  // Continuous depth avoids the three equally sized bands of the earlier effect.
  const windowSnow = Array.from({ length: 1350 }, () => {
    const depth = Math.pow(Math.random(), 2.2);
    return { x:795+Math.random()*580, y:105+Math.random()*370, depth,
      speed:(21+depth*73)*(.78+Math.random()*.44), vx:0,
      radius:(.34+depth*1.75)*(.75+Math.random()*.5),
      opacity:(.2+Math.sqrt(depth)*.37+Math.random()*.1)*(depth>.78?.78:1),
      aspect:.72+Math.random()*.44, phase:Math.random()*Math.PI*2,
      flutter:.36+Math.random()*.61, sprite:depth>.78?2:depth>.28?1:0 };
  });
  const distantSnow = windowSnow.filter(flake => flake.depth < .42);
  const foregroundSnow = windowSnow.filter(flake => flake.depth >= .42);
  // Soft, pre-rendered flakes keep the animation smooth without a blur per flake.
  const snowSprites = [0,1,2].map((layer) => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const context = sprite.getContext('2d');
    const color = layer===0?'201,221,237':'235,244,250';
    const halo = context.createRadialGradient(30,29,1,32,32,30);
    halo.addColorStop(0, 'rgba('+color+','+(layer===2?.68:1)+')');
    halo.addColorStop(.23, 'rgba('+color+','+(layer===2?.5:.86)+')');
    halo.addColorStop(.55, 'rgba('+color+','+(layer===2?.23:.36)+')');
    halo.addColorStop(1, 'rgba('+color+',0)');
    context.fillStyle = halo;
    context.fillRect(0,0,64,64);
    return sprite;
  });
  let lastSnowTime;
  // Trace each glass pane so snow stays outside the room and behind the TV.
  const glassPanes = [
    [[820,147],[925,141],[925,220],[820,225]],
    [[936,141],[1074,134],[1074,211],[936,218]],
    [[820,234],[925,228],[925,327],[820,331]],
    [[936,227],[1074,218],[1074,325],[936,327]],
    [[820,338],[925,336],[925,443],[820,439]],
    [[936,335],[1074,333],[1074,443],[936,443]],
    [[1128,131],[1267,123],[1267,209],[1128,214]],
    [[1278,123],[1348,118],[1345,207],[1278,210]],
    [[1128,223],[1267,217],[1267,322],[1128,324]],
    [[1278,217],[1345,214],[1343,319],[1278,322]],
    [[1128,333],[1267,332],[1267,443],[1128,443]],
    [[1278,331],[1343,328],[1340,442],[1278,442]]
  ];
  const glassMask = new Path2D();
  for (const pane of glassPanes) {
    glassMask.moveTo(...pane[0]);
    for (const point of pane.slice(1)) glassMask.lineTo(...point);
    glassMask.closePath();
  }
  // The wooden cabinet projects beyond the screen and into the lower-right pane.
  const behindTvMask = new Path2D();
  behindTvMask.rect(0, 0, 1672, 941);
  behindTvMask.moveTo(845, 386);
  behindTvMask.lineTo(856, 384);
  behindTvMask.lineTo(1003, 382);
  behindTvMask.lineTo(1140, 379.5);
  behindTvMask.lineTo(1208, 379.5);
  behindTvMask.lineTo(1214, 382);
  behindTvMask.lineTo(1233, 388);
  behindTvMask.lineTo(1234, 770);
  behindTvMask.lineTo(845, 770);
  behindTvMask.closePath();

  const visitorCels = { grinch: new Image(), rudolph: new Image() };
  if (!reducedMotion) {
    visitorCels.grinch.src = 'assets/window-grinch.webp?v=24e959ab8fbb';
    visitorCels.rudolph.src = 'assets/window-rudolph.webp';
  }
  const visitOrder = ['grinch', 'rudolph'];
  const secondsPerVisit = 60;
  const previewIndex = visitOrder.indexOf(new URLSearchParams(location.search).get('preview'));
  const firstVisitAt = performance.now() / 1000 + (previewIndex >= 0 ? 1 : secondsPerVisit);
  let lastVisitNumber = -1;
  let windowVisit;

  function beginWindowVisit(name, preview) {
    const direction = preview || Math.random() < .5 ? 1 : -1;
    const visibleRight = 836 + 836 * $('room-viewport').clientWidth / $('room-world').clientWidth;
    const leftPane = Math.max(963, Math.min(1003, visibleRight - 52));
    const stop = !preview && visibleRight > 1267 && Math.random() < .5 ? 1190 : leftPane;
    const start = direction === 1 ? 735 : 1430;
    // Let the reindeer's tail clear the last pane in either direction.
    const travel = name === 'rudolph' ? 845 : 695;
    const speed = preview ? 76 : 66 + Math.random() * 16;
    return { name, age: 0, start, direction, speed, travel, stopDistance: Math.abs(stop - start) };
  }

  function drawWindowVisitor(ctx, seconds) {
    const sinceFirst = seconds - firstVisitAt;
    if (sinceFirst < 0) return;
    // Keep the minute cadence, but start a delayed walk at the edge of
    // the window. A background tab does not accumulate a backlog of walks.
    const visitNumber = Math.floor(sinceFirst / secondsPerVisit);
    if (!windowVisit && visitNumber !== lastVisitNumber) {
      const name = visitOrder[(Math.max(0, previewIndex) + visitNumber) % visitOrder.length];
      if (!visitorCels[name].complete) return;
      if (!visitorCels[name].naturalWidth) {
        lastVisitNumber = visitNumber;
        windowTurns.leave('regular');
        return;
      }
      if (!windowTurns.enter('regular')) return;
      lastVisitNumber = visitNumber;
      windowVisit = beginWindowVisit(name, visitNumber === 0 && previewIndex >= 0);
      windowVisit.began = seconds;
    }
    if (!windowVisit) return;
    windowVisit.age = seconds - windowVisit.began;
    const { age, start, direction, speed, stopDistance, travel } = windowVisit;
    const ramp = .72;
    const arrival = stopDistance / speed + ramp / 2;
    const turn = .46;
    const stopTime = turn + 2.2 + turn;
    const atPane = age - arrival;
    const leaving = Math.max(0, atPane - stopTime);
    let distance = stopDistance;
    if (atPane < -ramp) distance = speed * age;
    else if (atPane < 0) distance -= speed * atPane * atPane / (2 * ramp);
    else if (leaving < ramp) distance += speed * leaving * leaving / (2 * ramp);
    else distance += speed * (leaving - ramp / 2);
    if (distance >= travel) {
      windowVisit = undefined;
      windowTurns.leave('regular');
      return;
    }

    // Distance drives the footfalls so he settles naturally as he slows down.
    const stride = distance / 77;
    const walking = Math.min(1, Math.max(0, -atPane, leaving) / ramp);
    const look = Math.max(0, Math.min(1, atPane / turn, (stopTime - atPane) / turn));
    const x = start + direction * distance;
    ctx.save();
    ctx.globalAlpha = 1;
    if ($('room-world').dataset.lights === 'off') ctx.filter = 'brightness(89%)';
    ctx.translate(x, 0);
    ctx.scale(direction, 1);
    if (windowVisit.name === 'rudolph') drawRudolph(ctx, x, stride, walking, look, atPane);
    else drawGrinch(ctx, stride, walking, look, atPane, stopTime);
    ctx.restore();
  }

  function drawGrinch(ctx, stride, walking, look, atPane, stopTime) {
    const phase = stride * Math.PI * 2;
    let cel = Math.floor((stride % 1) * 12);
    if (atPane >= 0 && atPane <= stopTime) {
      cel = look >= .5 ? 12 : 13;
      if (atPane > .08 && atPane < .20) cel = 14;
    }

    const bob = walking * (Math.cos(phase * 2) - 1) * 1.65;
    ctx.translate(0, 455 + bob);
    ctx.rotate(walking * (.014 + .018 * Math.sin(phase)) - look * .014);
    ctx.scale(1 + look * .035, 1 + look * .023);
    ctx.drawImage(visitorCels.grinch, (cel % 6) * 240, Math.floor(cel / 6) * 254, 240, 254,
      -118 * .48, -354 * .48, 334 * .48, 354 * .48);
  }

  // Nose positions follow the four walking poses and the nine-frame turn to the glass.
  const nosePositions = [[447,165],[447,159],[447,165],[447,160],[447,165],
    [438,161],[430,157],[421,152],[411,149],[396,157],[381,166],[365,174],[351,183]];
  function softSpot(rgb) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(' + rgb + ',1)');
    gradient.addColorStop(.35, 'rgba(' + rgb + ',.58)');
    gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
  }
  const redGlow = softSpot('249,65,47');
  const breathMist = softSpot('200,218,227');
  function drawRudolph(ctx, x, stride, walking, look, atPane) {
    const cel = look > 0 ? 4 + Math.round(look * 8) : Math.floor((stride % 1) * 4);
    const sniff = look * Math.sin(Math.PI * Math.min(1, Math.max(0, (atPane - .45) / 1.6)));
    const scale = .48 + look * .014;
    const top = 276 - walking * (1 - Math.cos(stride * Math.PI * 4)) * 1.2 - look * 2 - sniff * 1.5;
    const left = -356 * scale + sniff * 2;
    ctx.drawImage(visitorCels.rudolph, cel % 5 * 256, Math.floor(cel / 5) * 256, 256, 256,
      left, top, 512 * scale, 512 * scale);
    const [u, v] = nosePositions[cel];
    const noseX = left + u * scale, noseY = top + v * scale;
    ctx.globalAlpha = .64;
    ctx.drawImage(redGlow, noseX - 12, noseY - 11, 24, 22);
    ctx.globalAlpha = .88;
    ctx.fillStyle = '#ff8a61';
    ctx.beginPath();
    ctx.ellipse(noseX - .7, noseY - .8, 1.5, 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    const { direction, age } = windowVisit;
    const glassX = x + direction * noseX;
    windowVisit.glintX = glassX + direction * (41 - 33 * look);
    windowVisit.glintY = noseY + 1;
    if (atPane > .72 && !windowVisit.breath) {
      windowVisit.breath = { x: glassX + direction * 3, y: noseY - 1, start: age };
    }
  }

  function drawWindowGlass(ctx, visit) {
    if (visit?.name !== 'rudolph') return;
    ctx.save();
    ctx.globalAlpha = .33;
    ctx.drawImage(redGlow, visit.glintX - 12, visit.glintY - 5.5, 24, 11);
    if (visit.breath) {
      const { x, y, start } = visit.breath;
      const age = visit.age - start;
      const opacity = Math.min(1, age / .85) * Math.max(0, 1 - Math.max(0, age - 1.15) / 3.1);
      const width = 24 + 20 * Math.min(1, age);
      ctx.globalAlpha = .42 * opacity;
      ctx.drawImage(breathMist, x - width / 2, y - 11, width, 24);
      ctx.globalAlpha = .17 * opacity;
      ctx.drawImage(breathMist, x - 4, y - 8, 18, 15);
    }
    ctx.restore();
  }
  const bulbs = [
    [642,155],[650,168],[625,179],[610,198],[647,212],[675,218],[698,229],[722,247],
    [689,278],[664,282],[632,281],[607,276],[584,285],[559,313],
    [550,335],[579,345],[618,365],[653,371],[688,377],[728,375],[753,365],[775,389],
    [784,422],[759,441],[722,457],[684,462],[648,459],[611,447],[572,435],[542,429],[519,437],
    [514,477],[540,491],[581,505],[615,518],[657,532],[703,540],[745,539],[788,526],[814,539],
    [800,568],[767,582],[725,586],[679,579],[640,573],[590,570],[550,557],[515,544]
  ];
  const colors = ['#ffad37','#ff4340','#ffd981','#58be76','#65aaff','#ffb643'];
  bulbs.forEach((point,index) => {
    const bulb = element('i');
    bulb.style.cssText = 'left:'+point[0]/1672*100+'%;top:'+point[1]/941*100+'%;--bulb:'+colors[index%colors.length]+';--speed:'+(3.2+(index%5)*.47)+'s;--delay:-'+index*.61+'s';
    document.querySelector('.tree-lights').append(bulb);
  });
  const treeShow = window.GrizzlyTree.create(bulbs, music, reducedMotion);
  const songGuests = window.GrizzlyGuests.create(music, reducedMotion, windowTurns);
  const fireSampler = document.createElement('canvas');
  fireSampler.width = 16; fireSampler.height = 12;
  const fireContext = fireSampler.getContext('2d', { willReadFrequently:true });
  let lastFireSample = 0;
  let firelight = .3;
  function drawWindowSnow(seconds, fairyAge) {
    const {ctx,width:w,height:h}=fitCanvas($('window-snow'));
    ctx.clearRect(0,0,w,h);
    if (reducedMotion && fairyAge < 0) return;
    ctx.save();
    ctx.scale(w/1672,h/941);
    ctx.clip(glassMask);
    ctx.clip(behindTvMask, 'evenodd');
    const elapsed = lastSnowTime === undefined ? 0 : Math.max(0, seconds - lastSnowTime);
    lastSnowTime = seconds;
    const dt = Math.min(.05, elapsed);
    const wind = 5+Math.sin(seconds*.17)*7+Math.sin(seconds*.41+1.7)*3+Math.sin(seconds*.093+3.4)*5;
    if (!reducedMotion) {
      drawFlakes(ctx, distantSnow, seconds, dt, wind);
      songGuests.outside(ctx, butterFairy.paneCenter);
      drawWindowVisitor(ctx, seconds);
    }
    butterFairy.drawOutside(ctx, fairyAge);
    if (!reducedMotion) {
      drawFlakes(ctx, foregroundSnow, seconds, dt, wind);
      drawWindowGlass(ctx, windowVisit);
    }
    ctx.restore();
    if (!reducedMotion) {
      ctx.save();
      ctx.scale(w/1672,h/941);
      songGuests.inside(ctx, state.current);
      ctx.restore();
    }
  }
  function drawFlakes(ctx, flakes, seconds, dt, wind) {
    for (const flake of flakes) {
      const eddy = Math.sin(flake.y*.014+seconds*.38)*3
        + Math.sin(flake.x*.009-seconds*.23)*2;
      const flutter = Math.sin(seconds*flake.flutter+flake.phase)*(1+flake.depth*4);
      const targetVx = (wind+eddy+flutter)*(.35+flake.depth*.9);
      flake.vx += (targetVx-flake.vx)*(1-Math.exp(-dt*(.65+flake.depth)));
      flake.x += flake.vx*dt;
      flake.y += flake.speed*(1+Math.sin(seconds*.48+flake.phase)*.045)*dt;
      if (flake.y>475) { flake.y-=370; flake.x=795+Math.random()*580; }
      if (flake.x>1375) flake.x-=580;
      else if (flake.x<795) flake.x+=580;
      const radius = flake.radius*(flake.sprite===2?2.1:1.7);
      const width = radius*flake.aspect;
      const height = radius*(1.03+flake.speed*.002);
      ctx.globalAlpha = flake.opacity;
      ctx.drawImage(snowSprites[flake.sprite],flake.x-width,flake.y-height,width*2,height*2);
    }
  }
  const steamPuff = document.createElement('canvas');
  steamPuff.width = 64; steamPuff.height = 64;
  const puffContext = steamPuff.getContext('2d');
  const vapor = puffContext.createRadialGradient(32,32,0,32,32,32);
  vapor.addColorStop(0,'rgba(255,247,231,.7)');
  vapor.addColorStop(.35,'rgba(249,240,222,.32)');
  vapor.addColorStop(1,'rgba(249,240,222,0)');
  puffContext.fillStyle = vapor;
  puffContext.fillRect(0,0,64,64);
  function drawCoffeeSteam(seconds) {
    const {ctx,width:w,height:h}=fitCanvas($('coffee-steam'));
    ctx.clearRect(0,0,w,h);
    if (reducedMotion) return;
    ctx.save();ctx.scale(w/145,h/161);
    for (let stream=0;stream<3;stream++) {
      for (let i=0;i<28;i++) {
        const age = (i/28 + seconds*(.135+stream*.007) + stream*.19)%1;
        const spread = 2+age*12;
        const x = 55+(stream-1)*8+Math.sin(age*7-seconds*.65+stream*1.9)*spread+age*7;
        const y = 158-age*150;
        const radius = 3+age*9;
        ctx.globalAlpha = .16*Math.sin(Math.PI*age)*Math.pow(1-age,.45);
        ctx.drawImage(steamPuff,x-radius,y-radius*1.8,radius*2,radius*3.6);
      }
    }
    ctx.restore();
  }
  function syncFirelight(timestamp) {
    const video = $('room-fire');
    if (reducedMotion || timestamp-lastFireSample < 140 || video.readyState < 2) return;
    lastFireSample = timestamp;
    fireContext.drawImage(video,0,0,16,12);
    const pixels = fireContext.getImageData(0,0,16,12).data;
    let warmth = 0;
    for (let i=0;i<pixels.length;i+=4) warmth += pixels[i]*.65+pixels[i+1]*.3+pixels[i+2]*.05;
    firelight = firelight*.45 + Math.min(.9, .16+warmth/192/190)*.55;
    $('room-world').style.setProperty('--firelight',firelight.toFixed(3));
  }
  function fitCanvas(canvas, ratioLimit = 1.5) {
    const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(devicePixelRatio || 1, ratioLimit);
    const w = Math.round(width*ratio), h = Math.round(height*ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width=w; canvas.height=h; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    return { ctx, width, height };
  }
  let lastFrame=0;
  function animate(timestamp) {
    requestAnimationFrame(animate);
    if(document.hidden || timestamp-lastFrame<1000/30-1) return;
    lastFrame=timestamp;
    const seconds=reducedMotion?0:timestamp/1000;
    if(state.view==='home') {
      const fairyAge = butterFairy.age();
      treeShow.frame(state.current);
      songGuests.frame(state.current);
      drawWindowSnow(seconds, fairyAge);
      butterFairy.drawInside(fairyAge);
      drawCoffeeSteam(seconds);
      syncFirelight(timestamp);
    }
  }
  document.addEventListener('visibilitychange', () => {
    lastSnowTime = undefined;
    if(document.hidden){$('room-fire').pause();$('full-fire').pause();save();}
    else if(state.view==='home'&&!reducedMotion) $('room-fire').play().catch(()=>{});
    else if(state.view==='fireplace') $('full-fire').play().catch(()=>{});
  });
  const requestingTeachers = [...new Set(tracks.flatMap((t) => t.requestedBy))].sort();
  for (const teacher of requestingTeachers) {
    const option=element('option','',teacher);option.value=teacher;$('teacher-filter').append(option);
  }
  const total=Math.round(tracks.reduce((sum,t)=>sum+t.durationSeconds,0));
  $('collection-count').textContent=tracks.length+' SONGS · '+Math.floor(total/60)+' MIN '+total%60+' SEC';
  $('about-summary').textContent = tracks.length + ' holiday favorites, picked by ' + new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(requestingTeachers) + '. Choose a song, make a queue, or let the whole collection play by the fire.';
  $('about-song-count').textContent = tracks.length;
  $('about-duration').textContent = time(total);
  $('about-teacher-count').textContent = requestingTeachers.length;
  $('repeat').setAttribute('aria-pressed',String(state.repeat));
  $('repeat').classList.toggle('is-active',state.repeat);
  $('repeat').setAttribute('aria-label','Turn repeat collection '+(state.repeat?'off':'on'));
  music.src=byId.get(state.current).src;
  updateVolume();
  renderFireTracks();
  renderTracks();
  playCounts = window.GrizzlyPlayCounts.connect(music, state.current, (counts, status) => {
    popularIds = new Set(window.GrizzlyPlayCounts.topTracks(counts, tracks.map(t => t.id)));
    updatePopularity();
    $('popularity-status').textContent = status.failed
      ? 'Top 10 highlights are temporarily unavailable. Music still works.'
      : popularIds.size ? 'Favorites across our school.'
      : 'Flames will appear as our school listens.';
  });
  updateSong();
  setShuffle(state.shuffle);
  setView(location.hash === '#gift-wrap' ? 'gifts' : 'home');
  resizeRoom();
  requestAnimationFrame(animate);
})();
