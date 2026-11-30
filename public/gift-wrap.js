'use strict';
(() => {
  const jokes = [
    ['What is a snowman’s lunch?', 'It’s an iceburger!'],
    ['How do snowmen travel?', 'They go by icicle!'],
    ['Which elf likes to rap?', 'The gift wrapper does!'],
    ['What do snowmen order on taco night?', 'They order brrr-itos!'],
    ['What do bells eat for breakfast?', 'They eat jingle rolls!'],
    ['What is a tree’s favorite candy?', 'It loves orna-mints!'],
    ['Why did the cocoa blush?', 'It was hot chocolate!'],
    ['Who tells frosty jokes?', 'A stand-up snowmedian does!'],
    ['What did one mitten say to the other?', 'I’ve got you covered!'],
    ['How did the reindeer do in school?', 'She got straight sleighs!'],
    ['What music do presents like?', 'They love wrap music!'],
    ['What do snowmen read?', 'They read The Daily Flurry!'],
    ['How does a tree stay warm?', 'It wears a fir coat!'],
    ['How did the bell answer the phone?', 'It said, “Give me a ring!”'],
    ['Enjoy your break and be safe.']
  ];
  const days = [30, 1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18];
  const key = 'grizzly-gift-wrap-2026:';
  const clock = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const board = document.getElementById('gift-board');
  const status = document.getElementById('gift-status');
  const reset = document.getElementById('gift-reset');
  const count = document.getElementById('gift-count');
  const opened = new Set();
  let displayedDate;
  let storageOK = true;
  // Trimmed field recording: “Paper tear” by colorsCrimsonTears, CC0.
  // https://freesound.org/people/colorsCrimsonTears/sounds/566199/
  const pullSound = new Audio('assets/gift-paper-pull.mp3');
  pullSound.preload = 'auto';
  function dropCover(el, index) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cover = document.createElement('div');
    cover.className = 'falling-gift' + (index === 0 ? ' gift-first' : '');
    cover.setAttribute('aria-hidden', 'true');
    cover.style.cssText = el.style.cssText;
    if (index === 0) cover.append(el.firstElementChild.cloneNode(true));
    else {
      cover.style.backgroundImage = 'url("assets/gift-wrap-school.webp")';
      cover.style.backgroundSize = board.clientWidth + 'px ' + board.clientHeight + 'px';
      cover.style.backgroundPosition = -el.offsetLeft + 'px ' + -el.offsetTop + 'px';
    }
    cover.style.setProperty('--drop', (board.clientHeight - el.offsetTop) + 'px');
    cover.addEventListener('animationend', () => cover.remove(), {once:true});
    board.append(cover);
    setTimeout(() => cover.remove(), 2200);
  }
  function isOpen(date) {
    if (storageOK) {
      try {
        if (localStorage.getItem(key + date) === '1') opened.add(date);
        else opened.delete(date);
      } catch { storageOK = false; }
    }
    return opened.has(date);
  }
  function setOpen(date, value) {
    if (value) opened.add(date);
    else opened.delete(date);
    try {
      if (value) localStorage.setItem(key + date, '1');
      else localStorage.removeItem(key + date);
    } catch { storageOK = false; }
  }
  const items = days.map((day, i) => {
    const date = '2026-' + (i ? '12' : '11') + '-' + String(day).padStart(2, '0');
    const label = (i ? 'Dec ' : 'Nov ') + day;
    const el = document.createElement('button');
    el.type = 'button';
    const left = i === 0 ? 187 : [207, 474, 729, 989, 1252][i % 5];
    const top = i === 0 ? 318 : [338, 501, 658][Math.floor(i / 5)];
    el.style.left = left / 1672 * 100 + '%';
    el.style.top = top / 941 * 100 + '%';
    el.style.width = (i === 0 ? 248 : [215, 203, 204, 205, 211][i % 5]) / 1672 * 100 + '%';
    el.style.height = (i === 0 ? 157 : [127, 124, 121][Math.floor(i / 5)]) / 941 * 100 + '%';
    el.addEventListener('click', () => {
      if (today() < date || isOpen(date)) { render(); return; }
      dropCover(el, i);
      const player = document.getElementById('music');
      pullSound.volume = player?.muted ? 0 : (player?.volume ?? 0.7);
      pullSound.currentTime = 0;
      pullSound.play().catch(() => {});
      setOpen(date, true);
      render();
      if (i > 0) el.classList.add('just-opened');
      status.textContent = label + ' · ' + jokes[i].join(' ') + (storageOK ? '' : ' · Saved for this visit only.');
    });
    board.append(el);
    return { el, date, label };
  });
  function today() {
    const parts = Object.fromEntries(clock.formatToParts(new Date()).map(p => [p.type,p.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }
  function render() {
    displayedDate = today();
    const left = items.filter(item => item.date >= displayedDate).length;
    const caption = left ? left + (left === 1 ? ' day' : ' days') + ' of school until winter break' : 'Winter break is here!';
    count.textContent = left > 1 ? left : caption;
    count.setAttribute('aria-label', caption);
    board.setAttribute('aria-label', 'Grizzly Gift Wrap. ' + caption);
    count.className = 'gift-count' + (left === 15 ? ' original' : left <= 1 ? ' single-line' : '');
    for (const [i, { el, date, label }] of items.entries()) {
      const shown = date <= displayedDate && isOpen(date);
      el.disabled = shown || displayedDate < date;
      el.className = 'gift-window';
      el.replaceChildren();
      if (shown) {
        el.classList.add('gift-note');
        if (i === 0) el.classList.add('gift-note-first');
        if ([3, 8, 11].includes(i)) el.classList.add('paper-remnant');
        for (const [tag, text] of [['small', label], ['span', jokes[i][0]], ['strong', jokes[i][1]]]) {
          if (!text) continue;
          const line = document.createElement(tag);
          line.textContent = text;
          el.append(line);
        }
      } else if (i === 0) {
        el.classList.add('gift-first');
        const tag = document.createElement('span');
        tag.textContent = label;
        el.append(tag);
      }
      el.setAttribute('aria-label', shown ? label + '. ' + jokes[i].join(' ') :
        (el.disabled ? 'Opens ' : 'Unwrap ') + label);
      el.title = el.getAttribute('aria-label');
    }
    const available = items.find(item => item.date <= displayedDate && !opened.has(item.date));
    const next = items.find(item => item.date > displayedDate);
    reset.disabled = !items.some(item => item.date <= displayedDate && opened.has(item.date));
    status.textContent = available ? 'Pick a dated gift to unwrap.' : next ? 'Next gift opens ' + next.label + '.' : 'All fifteen gifts are open.';
  }
  reset.addEventListener('click', () => {
    const currentDate = today();
    const rewrap = items.filter(item => item.date <= currentDate && isOpen(item.date));
    for (const item of rewrap) setOpen(item.date, false);
    board.querySelectorAll('.falling-gift').forEach(paper => paper.remove());
    render();
    if (rewrap.length) {
      status.textContent = rewrap.length === 1 ? 'One gift rewrapped for another turn.' : rewrap.length + ' gifts rewrapped for another turn.';
      rewrap[0].el.focus({preventScroll:true});
    }
  });
  render();
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(key)) {
      board.querySelectorAll('.falling-gift').forEach(paper => paper.remove());
      render();
    }
  });
  window.addEventListener('focus', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  setInterval(() => { if (today() !== displayedDate) render(); }, 30000);
})();
