(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const KEY = 'lantern-town-demo-v1';
  const W = 320, H = 180, GROUND = 146, CAP = 16;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = $('#town'), ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const SPR = {
    odo: { pal: { h: '#2b2350', s: '#f1c7a0', c: '#4a6fd8', b: '#1b1530', p: '#8a6a3a' }, map: ['..hhh..', '..hhh..', '.hhhhh.', '..sss..', '..sss..', '.ccccc.', '.ccccc.', '.ccccc.', '..b.b..', '..b.b..'] },
    pip: { pal: { w: '#f4ecd8', s: '#e8b48c', c: '#d0543a', b: '#3a2a20' }, map: ['.......', '..www..', '.wwwww.', '..sss..', '..sss..', '.ccccc.', '.ccccc.', '..ccc..', '..b.b..', '..b.b..'] },
    mossy: { pal: { g: '#9a9aa8', e: '#ffd23f', d: '#5f5f70' }, map: ['.......', '.......', '.......', '.......', 'g...g..', 'ggggg..', 'gegeg..', 'gggggg.', '.ggggg.', '.d.d.d.'] },
    wren: { pal: { k: '#2f7fa8', s: '#c99470', c: '#2f7fa8', y: '#e0b44a', b: '#1b1530' }, map: ['.......', '..kkk..', '.kkkkk.', '..sss..', '..sss..', '.ccccc.', 'ycccccy', '.yyyyy.', '..b.b..', '..b.b..'] }
  };
  const FOLK = [
    { id: 'odo', short: 'Odo', name: 'Lamplighter Odo', x: 60, lines: ['Every lantern on that string is something somebody finished. Tell me yours.', 'Small things count. A washed mug glows the same as a finished novel.', 'I light the first one. You light the rest.'] },
    { id: 'pip', short: 'Pip', name: 'Pip from the bakery', x: 150, lines: ['Quest! Hang three lanterns before tea and I\u2019ll name a bun after you.', 'Mum says you can\u2019t start a new loaf until the last one\u2019s out of the oven.', 'The town looks cosier every time a lantern goes up!'] },
    { id: 'mossy', short: 'Mossy', name: 'Mossy the cat', x: 230, lines: ['Mrrp. (Mossy is sitting exactly where you wanted to walk.)', 'Mossy blinks slowly at the lanterns. That means approval.', '(Mossy has finished a nap. Mossy would like a lantern for it.)'] },
    { id: 'wren', short: 'Wren', name: 'Wren the postie', x: 290, lines: ['No letters for you tonight, just good news on strings.', 'I carry lanterns up the ladder too, if Odo\u2019s busy.', 'Fun fact: the strings hold sixteen. Then we start a fresh night.'] }
  ].map(f => ({ ...f, tx: f.x, y: GROUND, dir: 1, task: null, wait: 0 }));
  const SAMPLE = ['Watered the basil', 'Answered the old email', 'Fixed the squeaky door', 'Walked to the market', 'Finished chapter six'];
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  let lanterns = st && Array.isArray(st.l) ? st.l : SAMPLE.map((t, i) => ({ t, by: FOLK[i % 4].id, at: Date.now() - (5 - i) * 37 * 6e4 }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ l: lanterns })); } catch (e) {} };
  const slot = (i) => { const row = i < 8 ? 0 : 1, k = i % 8, x = 26 + k * 38.5 + row * 14, t = (x - 10) / 300, y = (row ? 64 : 40) + Math.sin(t * Math.PI) * 12; return { x, y }; };
  const live = lanterns.map((l, i) => ({ ...slot(i), lit: 1, rise: 0 }));
  let pending = null, focusLantern = -1, sparks = [], frame = 0;
  const HOUSES = [[8, 96, 50, 50, '#3b2f5c', '#7a2c3c'], [70, 104, 46, 42, '#2f3d63', '#4c3a6b'], [128, 90, 58, 56, '#45305a', '#82402f'], [198, 100, 48, 46, '#2d3f5a', '#5a2f50'], [258, 94, 54, 52, '#3a3358', '#7a3a2a']];
  const STARS = Array.from({ length: 70 }, (_, i) => [(i * 97) % W, (i * 53) % 88, i % 3]);
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  function sprite(id, x, y, flip, bob) {
    const s = SPR[id]; s.map.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') px(x + (flip ? 6 - c : c) * 2 - 7, y - 20 + r * 2 + bob, 2, 2, s.pal[ch]); }));
    if (id === 'odo') { px(x + (flip ? -9 : 8), y - 30 + bob, 1, 22, '#8a6a3a'); px(x + (flip ? -10 : 7), y - 32 + bob, 3, 3, '#ffc94a'); }
  }
  function lantern(x, y, lit, hl) {
    px(x, y - 4, 1, 4, '#6b6a8a');
    if (lit > 0) { const g = ctx.createRadialGradient(x, y + 3, 0, x, y + 3, 14 * lit); g.addColorStop(0, `rgba(255,190,80,${.45 * lit})`); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 15, y - 12, 31, 31); }
    const fl = lit > 0 && (frame + x) % 23 < 2 ? '#ffd98a' : '#ffe9a8';
    px(x - 2, y, 5, 1, '#7a2c1c'); px(x - 3, y + 1, 7, 5, lit > 0 ? '#ffb23f' : '#2a2a48'); px(x - 2, y + 2, 5, 3, lit > 0 ? fl : '#3a3a5e'); px(x - 2, y + 6, 5, 1, '#7a2c1c');
    if (hl) { px(x - 5, y - 2, 1, 10, '#fff'); px(x + 5, y - 2, 1, 10, '#fff'); }
  }
  function draw() {
    const n = live.filter(l => l.lit >= 1).length, warm = n / CAP;
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, `rgb(${11 + warm * 30},${15 + warm * 10},${36 + warm * 30})`); g.addColorStop(1, `rgb(${40 + warm * 90},${30 + warm * 40},${80 + warm * 10})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    STARS.forEach(([x, y, k]) => px(x, y, 1, 1, (frame / 8 + k + x) % 9 < 1 ? '#6c6f9e' : '#e8e4ff'));
    px(268, 14, 12, 12, '#f4ecd8'); px(272, 14, 8, 8, '#d9d2c0'); px(266, 16, 2, 8, '#f4ecd8');
    ctx.fillStyle = '#1a1a3a'; ctx.beginPath(); ctx.moveTo(0, 112); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, 104 - Math.sin(x / 40) * 10 - Math.sin(x / 13) * 3); ctx.lineTo(W, GROUND); ctx.lineTo(0, GROUND); ctx.fill();
    // strings
    [0, 1].forEach(row => { ctx.strokeStyle = '#6b6a8a'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 10; x <= 310; x += 4) { const t = (x - 10) / 300, y = (row ? 64 : 40) + Math.sin(t * Math.PI) * 12 - 4; x === 10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); });
    px(8, 34, 3, GROUND - 34, '#4a3a2a'); px(309, 34, 3, GROUND - 34, '#4a3a2a');
    // houses, windows light with lanterns
    let wi = 0;
    HOUSES.forEach(([x, y, w, h, wall, roof]) => {
      px(x, y, w, h, wall); ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + w / 2, y - 18); ctx.lineTo(x + w + 4, y); ctx.fill();
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const on = wi++ < Math.ceil(n * 10 / CAP); px(x + 8 + c * (w - 24), y + 8 + r * 16, 8, 8, on ? '#ffd07a' : '#1b1d3a'); if (on) px(x + 11 + c * (w - 24), y + 8 + r * 16, 1, 8, '#c98a3a'); }
      px(x + w / 2 - 4, y + h - 13, 8, 13, '#24182c');
    });
    px(0, GROUND, W, H - GROUND, '#2a2438');
    for (let x = 0; x < W; x += 6) px(x + ((x / 6) % 2) * 3, GROUND + 6 + ((x / 6) % 3) * 8, 4, 2, '#352d48');
    live.forEach((l, i) => lantern(l.x, l.y - l.rise, Math.min(1, l.lit), i === focusLantern && frame % 20 < 12));
    for (let i = live.length; i < CAP; i++) { const s = slot(i); px(s.x, s.y - 4, 1, 2, '#3a3a5e'); }
    FOLK.forEach(f => {
      if (!reduce) {
        if (f.task) { f.tx = f.task.x; } else if (f.wait-- <= 0) { f.tx = 20 + Math.random() * 280; f.wait = 120 + Math.random() * 240; }
        const d = f.tx - f.x; if (Math.abs(d) > .6) { f.x += Math.sign(d) * (f.task ? .9 : .35); f.dir = Math.sign(d); } else if (f.task) arrive(f);
      } else if (f.task) arrive(f);
      const moving = Math.abs(f.tx - f.x) > .6 && !reduce;
      sprite(f.id, f.x, f.y, f.dir < 0, moving && frame % 16 < 8 ? -1 : 0);
      if (f.task && f.task.carry) lantern(f.x + 6, f.y - 30, 0, false);
    });
    live.forEach(l => { if (l.rise > 0) l.rise = Math.max(0, l.rise - 1.2); if (l.lit < 1 && l.rise <= 0) l.lit = Math.min(1, l.lit + .05); });
    sparks = sparks.filter(s => (s.life -= 1) > 0); sparks.forEach(s => { s.x += s.vx; s.y += s.vy; s.vy += .03; px(s.x, s.y, 1, 1, s.c); });
    frame++;
  }
  function loop() { draw(); requestAnimationFrame(loop); }
  function arrive(f) {
    const t = f.task; f.task = null;
    const l = { ...slot(t.i), lit: 0, rise: reduce ? 0 : 60 }; live[t.i] = l;
    if (reduce) l.lit = 1;
    burst(l.x, l.y, 14);
    updateHud();
    if (lanterns.length === CAP) { for (let k = 0; k < 6; k++) setTimeout(() => burst(40 + Math.random() * 240, 20 + Math.random() * 40, 40), k * 300); talk(FOLK[0], 'Every lantern is lit! That\u2019s a whole night of finished things. Start a new night whenever you like.'); }
    else talk(f, `Up it goes: \u201c${t.text}.\u201d That\u2019s lantern ${t.i + 1} tonight.`);
  }
  function burst(x, y, n) { const cs = ['#ffc94a', '#ff7a5a', '#f4ecd8', '#8fd3ff']; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = .3 + Math.random() * 1.1; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .4, life: 30 + Math.random() * 30, c: cs[i % 4] }); } }

  // dialogue
  let typeT = 0;
  function talk(f, text) {
    $('#who').textContent = f.name; const el = $('#say'); clearInterval(typeT);
    if (reduce) { el.textContent = text; return; }
    let i = 0; el.textContent = ''; typeT = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typeT); }, 18);
  }
  const lineIdx = {};
  function chat(f) { const k = (lineIdx[f.id] = ((lineIdx[f.id] ?? -1) + 1) % f.lines.length); let t = f.lines[k]; if (f.id === 'pip' && k === 0 && lanterns.length >= 3) t = 'You hung three already! Fine, fine. The cinnamon bun is now called \u201cThe Lantern.\u201d'; talk(f, t); }
  $('#folk').innerHTML = FOLK.map(f => `<button class="btn" data-f="${f.id}">${f.short}</button>`).join('');
  $('#folk').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) chat(FOLK.find(f => f.id === b.dataset.f)); });
  const fmt = (t) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  function readLantern(i) {
    if (!lanterns.length) { talk(FOLK[0], 'No lanterns yet tonight. Tell me something you finished.'); return; }
    focusLantern = i; const l = lanterns[i], f = FOLK.find(x => x.id === l.by) || FOLK[0];
    talk({ name: `Lantern ${i + 1} of ${lanterns.length}` }, `\u201c${l.t}.\u201d Hung by ${f.short} at ${fmt(l.at)}.`);
  }
  $('#read').addEventListener('click', () => readLantern(lanterns.length ? (focusLantern + 1) % lanterns.length : 0));
  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    const f = FOLK.find(f => Math.abs(f.x - x) < 9 && y > f.y - 24 && y < f.y + 3); if (f) { chat(f); return; }
    const i = live.findIndex(l => Math.abs(l.x - x) < 6 && y > l.y - 6 && y < l.y + 10); if (i >= 0) readLantern(i);
  });
  $('#done-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = $('#done-in').value.trim().replace(/[.!]+$/, ''); if (!v) { talk(FOLK[0], 'Type what you finished first, then I\u2019ll fetch a lantern.'); return; }
    if (lanterns.length >= CAP) { talk(FOLK[3], 'The strings are full! Start a new night to clear them.'); return; }
    const i = lanterns.length, free = FOLK.filter(f => !f.task && f.id !== 'mossy'), f = free.sort((a, b) => Math.abs(a.x - slot(i).x) - Math.abs(b.x - slot(i).x))[0] || FOLK[0];
    lanterns.push({ t: v, by: f.id, at: Date.now() }); save(); $('#done-in').value = '';
    f.task = { i, x: slot(i).x, text: v, carry: true };
    talk(f, `On my way with a lantern for \u201c${v}.\u201d`);
  });
  let armed = 0;
  $('#newday').addEventListener('click', (e) => {
    if (Date.now() - armed > 3000) { armed = Date.now(); e.currentTarget.textContent = 'Sure? Tap again'; setTimeout(() => { $('#newday').textContent = 'New night'; }, 3000); return; }
    lanterns = []; live.length = 0; FOLK.forEach(f => { f.task = null; }); focusLantern = -1; save(); updateHud(); $('#newday').textContent = 'New night';
    talk(FOLK[0], 'Fresh strings, fresh night. What\u2019s the first thing you finished?');
  });
  function updateHud() { const n = lanterns.length; $('#lit').textContent = n; $('#cap').textContent = CAP; $('#glow').style.width = (n / CAP * 100) + '%'; cv.setAttribute('aria-label', `A pixel town at night with ${n} of ${CAP} lanterns lit`); }
  updateHud();
  talk(FOLK[0], st ? 'Welcome back. The lanterns kept your spot.' : 'Evening! Every lantern on that string is something somebody finished. Tell me yours below.');
  if (reduce) { draw(); setInterval(draw, 500); } else loop();
})();
