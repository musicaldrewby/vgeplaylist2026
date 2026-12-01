'use strict';
(() => {
  function topTracks(counts, trackIds) {
    return trackIds.filter(id => Number.isSafeInteger(counts[id]) && counts[id] > 0)
      .sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)).slice(0, 10);
  }
  // Count real listening time, excluding seeks, buffering, pauses and muted playback.
  function createTracker(snapshot, emit, uuid = () => crypto.randomUUID()) {
    let current = snapshot || null;
    let previous = null;
    return {
      begin(trackId, resume = false) {
        if (!resume || current?.trackId !== trackId) current = { trackId, eventId: uuid(), listenedSeconds: 0, counted: false };
        previous = null;
      },
      resetSample() { previous = null; },
      sample({ time, now, active, rate = 1 }) {
        if (previous && active && previous.active && current && !current.counted) {
          const wall = Math.max(0, (now - previous.now) / 1000);
          const media = time - previous.time;
          if (media > 0 && media <= wall * rate + 0.75) {
            current.listenedSeconds += Math.min(wall, media / rate);
            if (current.listenedSeconds >= 30) {
              current.counted = true;
              emit({ trackId: current.trackId, eventId: current.eventId, listenedSeconds: 30 });
            }
          }
        }
        previous = { time, now, active };
      },
      snapshot() { return current ? { ...current } : null; },
    };
  }
  function connect(audio, initialId, onChange) {
    const storageKey = 'grizzly-schoolwide-plays-v1';
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}'); } catch (_) {}
    let pending = Array.isArray(saved.pending) ? saved.pending.slice(-100) : [];
    let counts = {};
    let sending = false;
    let reading = false;
    let updated = false;
    let failed = false;
    // GitHub Pages uses the existing Site's shared database. Previews stay local.
    const endpoint = location.hostname === 'musicaldrewby.github.io'
      ? 'https://grizzly-movie-night.musicaldrewby.chatgpt.site/api/plays' : '/api/plays';
    const tracker = createTracker(saved.current, event => {
      pending.push(event);
      persist();
      flush();
    });
    tracker.begin(initialId, true);
    function persist() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ current: tracker.snapshot(), pending })); } catch (_) {}
    }
    function publish(data) {
      if (!data || !data.counts || typeof data.counts !== 'object') throw new Error('Invalid counts');
      for (const [id, count] of Object.entries(data.counts)) {
        if (Number.isSafeInteger(count) && count >= 0) counts[id] = Math.max(counts[id] || 0, count);
      }
      updated = true;
      failed = false;
      onChange(counts, { updated, failed });
    }
    async function request(options = {}) {
      const response = await fetch(endpoint, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000), ...options });
      if (!response.ok) throw new Error('Counts unavailable');
      return response.json();
    }
    async function refresh() {
      if (reading || sending) return;
      reading = true;
      try { publish(await request()); }
      catch (_) { failed = true; onChange(counts, { updated, failed }); }
      finally { reading = false; }
    }
    async function flush() {
      if (sending || !pending.length) return;
      sending = true;
      try {
        while (pending.length) {
          const event = pending[0];
          const data = await request({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event), keepalive: true });
          pending.shift();
          persist();
          publish(data);
        }
      } catch (_) { failed = true; onChange(counts, { updated, failed }); }
      finally { sending = false; }
    }
    function sample() {
      tracker.sample({ time: audio.currentTime, now: performance.now(), rate: audio.playbackRate,
        active: !audio.paused && !audio.ended && !audio.seeking && !audio.muted && audio.volume > 0 && audio.readyState >= 2 });
      persist();
    }
    audio.addEventListener('timeupdate', sample);
    for (const event of ['play', 'pause', 'seeking', 'seeked', 'waiting', 'playing', 'ratechange', 'volumechange']) {
      audio.addEventListener(event, () => { tracker.resetSample(); sample(); });
    }
    window.addEventListener('pagehide', () => { sample(); persist(); });
    window.addEventListener('online', () => { flush(); refresh(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { flush(); refresh(); } });
    setInterval(() => { if (pending.length) flush(); else if (!document.hidden) refresh(); }, 60000);
    refresh();
    flush();
    return {
      begin(id) { tracker.begin(id); persist(); },
      refresh,
    };
  }
  globalThis.GrizzlyPlayCounts = { topTracks, createTracker, connect };
})();
