(() => {
  'use strict';

  // One fixed location for every classroom: Vista Grande Elementary, Rio Rancho.
  // Open-Meteo provides modeled area conditions, not an on-campus thermometer.
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=35.3444&longitude=-106.6171&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timeformat=unixtime&timezone=America%2FDenver&forecast_days=1';
  const refreshMs = 10 * 60 * 1000;
  const maxAgeMs = 60 * 60 * 1000;
  const cacheKey = 'grizzly-weather-v1-35.3444--106.6171';
  const panels = [...document.querySelectorAll('[data-tv-weather]')];
  if (!panels.length) return;
  let reading = null;
  let lastAttempt = 0;
  let lastSuccess = 0;
  let pending = false;
  let failed = false;
  let visible = false;

  const descriptions = {
    0: ['Clear', 'clear'], 1: ['Mostly clear', 'clear'],
    2: ['Partly cloudy', 'partly'], 3: ['Cloudy', 'cloud'],
    45: ['Fog', 'fog'], 48: ['Freezing fog', 'fog'],
    51: ['Light drizzle', 'rain'], 53: ['Drizzle', 'rain'], 55: ['Heavy drizzle', 'rain'],
    56: ['Freezing drizzle', 'ice'], 57: ['Freezing drizzle', 'ice'],
    61: ['Light rain', 'rain'], 63: ['Rain', 'rain'], 65: ['Heavy rain', 'rain'],
    66: ['Freezing rain', 'ice'], 67: ['Freezing rain', 'ice'],
    71: ['Light snow', 'snow'], 73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'],
    77: ['Snow grains', 'snow'], 80: ['Rain showers', 'rain'],
    81: ['Rain showers', 'rain'], 82: ['Heavy showers', 'rain'],
    85: ['Snow showers', 'snow'], 86: ['Heavy snow', 'snow'],
    95: ['Thunderstorms', 'storm'], 96: ['Storms with hail', 'storm'], 99: ['Storms with hail', 'storm']
  };
  const icon = `<svg viewBox="0 0 100 88" aria-hidden="true">
    <g class="weather-sun"><circle cx="48" cy="37" r="18"/><path d="M48 7v-5m0 65v5M18 37h-5m65 0h5M27 16l-4-4m50 50-4-4M27 58l-4 4m50-50-4 4"/></g>
    <path class="weather-moon" d="M59 9A30 30 0 1 0 81 53 30 30 0 0 1 59 9Z"/>
    <path class="weather-cloud" d="M26 62h51a15 15 0 0 0 0-30 23 23 0 0 0-42-7 19 19 0 0 0-9 37Z"/>
    <path class="weather-rain" d="m31 72-4 9m23-9-4 9m23-9-4 9"/>
    <g class="weather-snow"><path d="M30 69v14m-6-11 12 8m-12 0 12-8M62 69v14m-6-11 12 8m-12 0 12-8"/></g>
    <path class="weather-fog" d="M18 70h63M24 80h50"/>
    <path class="weather-bolt" d="m48 51-10 20h13l-6 16 25-27H54l6-9Z"/>
  </svg>`;
  for (const panel of panels) {
    // All markup is local; API values are assigned with textContent below.
    panel.innerHTML = `<span class="weather-heading">VISTA GRANDE <span>WEATHER</span></span>
      <span class="weather-location">Rio Rancho</span>
      <span class="weather-main"><span class="weather-icon">${icon}</span><strong class="weather-temperature">—</strong></span>
      <span class="weather-condition">Checking the weather…</span>
      <span class="weather-details"></span>
      <span class="weather-stamp">School-area conditions · Open-Meteo</span>`;
    panel.setAttribute('role', 'img');
    panel.hidden = true;
  }

  function numberIn(value, min, max) {
    return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
  }

  function parse(payload, now = Date.now()) {
    const current = payload?.current;
    const units = payload?.current_units;
    if (units?.time !== 'unixtime' || units?.temperature_2m !== '°F' || units?.wind_speed_10m !== 'mp/h') return null;
    if (!current || !numberIn(current.time, 1, now / 1000 + 300)
      || now - current.time * 1000 > maxAgeMs
      || !numberIn(current.temperature_2m, -100, 150)
      || !Number.isInteger(current.weather_code) || !descriptions[current.weather_code]
      || ![0, 1].includes(current.is_day)) return null;
    return {
      time: current.time * 1000,
      temperature: Math.round(current.temperature_2m),
      feels: numberIn(current.apparent_temperature, -150, 200) ? Math.round(current.apparent_temperature) : null,
      wind: numberIn(current.wind_speed_10m, 0, 250) ? Math.round(current.wind_speed_10m) : null,
      direction: numberIn(current.wind_direction_10m, 0, 360) ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(current.wind_direction_10m / 45) % 8] : '',
      code: current.weather_code,
      day: current.is_day === 1
    };
  }

  function render() {
    const now = Date.now();
    const usable = reading && now - reading.time <= maxAgeMs && reading.time <= now + 300000;
    let condition = failed ? 'Weather unavailable' : 'Checking the weather…';
    let temperature = '—';
    let details = failed ? 'We’ll check again soon.' : '';
    let stamp = 'School-area conditions · Open-Meteo';
    let kind = 'unavailable';
    let day = true;
    if (usable) {
      [condition, kind] = descriptions[reading.code];
      day = reading.day;
      if (reading.code === 0 && day) condition = 'Sunny';
      temperature = `${reading.temperature}°`;
      const parts = [];
      if (reading.feels !== null) parts.push(`Feels ${reading.feels}°`);
      if (reading.wind !== null) parts.push(reading.wind === 0 ? 'Calm wind' : `Wind ${reading.direction} ${reading.wind} mph`.replace(/\s+/g, ' '));
      details = parts.join(' · ');
      const time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', hour: 'numeric', minute: '2-digit' }).format(reading.time);
      const old = failed || now - reading.time > 30 * 60 * 1000;
      stamp = `${old ? 'Last data' : 'As of'} ${time} · Open-Meteo`;
    } else if (reading) {
      condition = 'Weather unavailable';
      details = 'We’ll check again soon.';
    }
    for (const panel of panels) {
      panel.dataset.weather = kind;
      panel.dataset.day = String(day);
      panel.querySelector('.weather-temperature').textContent = temperature;
      panel.querySelector('.weather-condition').textContent = condition;
      panel.querySelector('.weather-details').textContent = details;
      panel.querySelector('.weather-stamp').textContent = stamp;
      panel.setAttribute('aria-label', `Vista Grande area weather, Rio Rancho. ${usable ? temperature + ' Fahrenheit. ' : ''}${condition}. ${details}. ${stamp}.`);
    }
    if (visible) document.getElementById('tv-screen')?.setAttribute('aria-label', `Open holiday TV: Vista Grande weather. ${usable ? temperature + ' Fahrenheit, ' : ''}${condition}.`);
  }

  async function refresh() {
    const now = Date.now();
    // Opening the expanded TV or revisiting this slide does not make extra requests.
    if (pending || (lastAttempt && now - lastAttempt < refreshMs)) return;
    pending = true;
    lastAttempt = now;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(endpoint, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
      if (!response.ok) throw new Error('Weather request failed');
      const payload = await response.json();
      const next = parse(payload);
      if (!next) throw new Error('Weather reading is missing or out of date');
      reading = next;
      lastSuccess = Date.now();
      failed = false;
      try { localStorage.setItem(cacheKey, JSON.stringify({ payload, checkedAt: lastSuccess })); } catch (_) {}
    } catch (_) {
      failed = true;
    } finally {
      window.clearTimeout(timeout);
      pending = false;
      render();
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    const cached = parse(saved?.payload);
    if (cached && numberIn(saved.checkedAt, 1, Date.now()) && Date.now() - saved.checkedAt < maxAgeMs) {
      reading = cached;
      lastSuccess = saved.checkedAt;
      // Share the last successful fetch across reloads and tabs on this device.
      if (Date.now() - lastSuccess < refreshMs) lastAttempt = lastSuccess;
    }
  } catch (_) {}

  window.GrizzlyWeather = {
    show(show) {
      visible = show;
      for (const panel of panels) panel.hidden = !show;
      const credit = document.getElementById('tv-weather-credit');
      if (credit) credit.hidden = !show;
      if (show) { render(); refresh(); }
      else document.getElementById('tv-screen')?.setAttribute('aria-label', 'Open holiday TV');
    }
  };
  render();
  refresh();
  window.setInterval(() => { render(); refresh(); }, refreshMs);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { render(); refresh(); }
  });
})();
