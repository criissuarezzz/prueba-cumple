(() => {
  'use strict';
  const C = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const state = { name: '', item: null, coming: null };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* =================== AUDIO (chiptune generado) =================== */
  const Sound = (() => {
    let ctx = null, master = null, music = null, timer = null, step = 0, track = null, muted = false;
    const f = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const TRACKS = {
      mission: {
        tempo: 0.2,
        lead: [69,0,72,76, 0,72,76,79, 67,0,71,74, 0,71,74,77, 65,0,69,72, 0,69,72,76, 64,0,68,71, 76,74,72,71],
        bass: [45,0,45,0, 45,0,45,0, 43,0,43,0, 43,0,43,0, 41,0,41,0, 41,0,41,0, 40,0,40,0, 40,0,40,0]
      },
      boss: {
        tempo: 0.15,
        lead: [64,0,64,67, 0,64,70,0, 64,0,64,67, 0,71,70,67, 64,0,64,67, 0,64,70,0, 76,75,74,73, 72,71,70,69],
        bass: [40,40,52,40, 40,52,40,40, 40,40,52,40, 40,52,43,44, 40,40,52,40, 40,52,40,40, 45,45,44,44, 43,43,42,42]
      },
      party: {
        tempo: 0.17,
        lead: [72,76,79,84, 79,76,72,76, 74,77,81,86, 81,77,74,77, 76,79,84,88, 84,79,76,79, 79,0,79,81, 83,0,84,0],
        bass: [48,0,55,0, 48,0,55,0, 50,0,57,0, 50,0,57,0, 52,0,59,0, 52,0,59,0, 55,0,55,0, 55,0,48,0]
      }
    };
    function init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 0.11; music.connect(master);
    }
    function tone(freq, dur = 0.1, type = 'square', vol = 0.2, when = 0, dest) {
      if (!ctx) return;
      const t = ctx.currentTime + when;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || master);
      o.start(t); o.stop(t + dur + 0.03);
      return o;
    }
    function noise(dur = 0.3, vol = 0.2) {
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = vol; s.buffer = buf; s.connect(g); g.connect(master); s.start();
    }
    function play(name) {
      if (!ctx || track === name) return;
      stop(); track = name; step = 0;
      const T = TRACKS[name];
      timer = setInterval(() => {
        const i = step % T.lead.length;
        if (T.lead[i]) tone(f(T.lead[i]), T.tempo * 0.9, 'square', 0.5, 0, music);
        if (T.bass[i]) tone(f(T.bass[i]), T.tempo * 0.9, 'triangle', 0.9, 0, music);
        step++;
      }, T.tempo * 1000);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; track = null; }
    function toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    }
    const fx = {
      blip: () => tone(660, 0.06, 'square', 0.12),
      type: () => tone(1200 + Math.random() * 300, 0.02, 'square', 0.03),
      ok: () => { tone(660, 0.1, 'square', 0.15); tone(880, 0.1, 'square', 0.15, 0.09); tone(1320, 0.18, 'square', 0.15, 0.18); },
      bad: () => { const o = tone(300, 0.35, 'sawtooth', 0.15); if (o) o.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.35); },
      coin: () => { tone(988, 0.07, 'square', 0.12); tone(1319, 0.15, 'square', 0.12, 0.07); },
      hurt: () => { noise(0.15, 0.2); tone(120, 0.15, 'square', 0.15); },
      boom: () => { const o = tone(90, 1.2, 'sine', 0.6); if (o) o.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 1.2); noise(0.5, 0.08); },
      glitch: () => { for (let i = 0; i < 8; i++) tone(200 + Math.random() * 2000, 0.05, 'sawtooth', 0.08, i * 0.06); noise(0.6, 0.15); },
      fanfare: () => { [60,64,67,72,67,72,76,79].forEach((m, i) => tone(f(m + 12), i === 7 ? 0.6 : 0.14, 'square', 0.15, i * 0.12)); }
    };
    return { init, play, stop, toggle, fx };
  })();

  $('#mute').addEventListener('click', () => {
    Sound.init();
    $('#mute').textContent = Sound.toggle() ? '🔇' : '🔊';
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('button,.choice')) Sound.fx.blip();
  }, true);

  /* =================== PIXEL ART =================== */
  const SPR = {
    tarta: {
      pal: { y: '#ffd23f', o: '#ff8a1f', w: '#ffffff', g: '#39ff88', k: '#062012', r: '#ff3b3b', c: '#ff3ea5', d: '#1d5b36' },
      rows: [
        '.......y........',
        '......yoy.......',
        '.......o........',
        '.......w........',
        '..gggggggggggg..',
        '..gkkkkkkkkkkg..',
        '..gkrrkkkkrrkg..',
        '..gkkrrkkrrkkg..',
        '..gkkkrkkrkkkg..',
        '..gkkkkkkkkkkg..',
        '..gkkcccccckkg..',
        '..gkkckkkkckkg..',
        '..gggggggggggg..',
        '......dddd......',
        '....dddddddd....',
        '................'
      ]
    },
    tartaSad: {
      pal: { g: '#39ff88', k: '#062012', r: '#5aa0ff', c: '#ff3ea5', d: '#1d5b36', w: '#888' },
      rows: [
        '................',
        '................',
        '................',
        '.......w........',
        '..gggggggggggg..',
        '..gkkkkkkkkkkg..',
        '..gkrkrkkrkrkg..',
        '..gkkrkkkkrkkg..',
        '..gkrkrkkrkrkg..',
        '..gkkkkkkkkkkg..',
        '..gkkkcccckkkg..',
        '..gkkckkkkckkg..',
        '..gggggggggggg..',
        '......dddd......',
        '....dddddddd....',
        '................'
      ]
    },
    hero: {
      pal: { b: '#6b3b1b', s: '#f2c39b', k: '#15151f', w: '#ffffff', r: '#ff3b3b', g: '#3ee8ff' },
      rows: [
        '....bbbb....',
        '...bbbbbb...',
        '...ssssss...',
        '...kkskks...',
        '...ssssss...',
        '....ssss....',
        '..kkkwwkkk..',
        '.kkkkwrkkkk.',
        '.s.kkwrkk.s.',
        '...kkkkkk...',
        '...kk..kk...',
        '...kk..kk...'
      ]
    },
    candle: {
      pal: { y: '#ffd23f', o: '#ff8a1f', w: '#ffffff', p: '#ff3ea5' },
      rows: ['...y....', '..yoy...', '...o....', '..pwp...', '..pwp...', '..pwp...', '..pwp...', '.ppppp..']
    },
    gift: {
      pal: { r: '#ff3b3b', b: '#3ee8ff' },
      rows: ['..r..r..', '...rr...', 'bbbrrbbb', 'bbbrrbbb', 'rrrrrrrr', 'bbbrrbbb', 'bbbrrbbb', 'bbbrrbbb']
    },
    cake: {
      pal: { y: '#ffd23f', w: '#ffffff', p: '#ff3ea5', c: '#8a4b23' },
      rows: ['..y..y..', '..w..w..', '.pppppp.', '.wwwwww.', 'cccccccc', 'pppppppp', 'cccccccc', '........']
    },
    virus: {
      pal: { r: '#ff2d2d', k: '#000000' },
      rows: ['r..r..r.', '.rrrrrr.', 'rrkrrkrr', '.rrrrrr.', 'rrrrrrrr', '.rkkkkr.', 'r.rrrr.r', '..r..r..']
    }
  };
  function drawSprite(ctx, spr, x, y, scale) {
    const s = SPR[spr];
    s.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '.') continue;
        ctx.fillStyle = s.pal[c];
        ctx.fillRect(Math.round(x + i * scale), Math.round(y + j * scale), scale, scale);
      }
    });
  }
  function paintCanvas(canvas, spr) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = SPR[spr];
    const w = s.rows[0].length, h = s.rows.length;
    const scale = Math.floor(Math.min(canvas.width / w, canvas.height / h));
    drawSprite(ctx, spr, (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2, scale);
  }
  function miniSprite(spr) {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    paintCanvas(c, spr); return c;
  }

  /* =================== ESCENAS =================== */
  function show(id) {
    document.querySelectorAll('.scene').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 0. INICIO ---------- */
  if (store.get('cumpleDone') === '1') $('#shortcutBtn').classList.remove('hidden');
  $('#startBtn').addEventListener('click', () => { Sound.init(); runTrailer(); });
  $('#shortcutBtn').addEventListener('click', () => {
    Sound.init();
    state.name = store.get('cumpleName') || '';
    goReveal();
  });

  /* ---------- 1. TRÁILER ---------- */
  let skipTrailer = false;
  $('#skipTrailer').addEventListener('click', () => { skipTrailer = true; });
  async function wait(ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (skipTrailer) return; await sleep(50); }
  }
  async function runTrailer() {
    show('trailer');
    const el = $('#trailerLine');
    const lines = [
      'EN UN MUNDO DOMINADO POR LA INTELIGENCIA ARTIFICIAL...',
      'UNA LEYENDA...',
      `ESTÁ A PUNTO DE CUMPLIR ${C.edad} AÑOS.`,
      'ESTE MARZO...',
      'SOLO LOS ELEGIDOS SERÁN INVITADOS.'
    ];
    for (const l of lines) {
      if (skipTrailer) break;
      el.className = 'trailer-line'; el.textContent = l;
      void el.offsetWidth; el.classList.add('in');
      Sound.fx.boom();
      await wait(2700);
    }
    el.className = 'trailer-line red in'; el.textContent = 'ERR0R · SEÑAL INTERCEPTADA';
    document.body.classList.add('glitch'); Sound.fx.glitch();
    await sleep(1100);
    document.body.classList.remove('glitch');
    runTerminal();
  }

  /* ---------- 2. TERMINAL ---------- */
  let typeFast = false;
  $('#terminal').addEventListener('click', (e) => { if (!e.target.closest('form,button')) typeFast = true; });
  async function typeLine(text, cls = '', speed = 28) {
    const out = $('#termOut');
    const line = document.createElement('div');
    if (cls) line.className = cls;
    const cur = document.createElement('span'); cur.className = 'cursor';
    out.appendChild(line); line.appendChild(cur);
    for (let i = 0; i < text.length; i++) {
      line.insertBefore(document.createTextNode(text[i]), cur);
      if (i % 8 === 0) $('#terminal').scrollTop = $('#terminal').scrollHeight;
      if (!typeFast) { if (i % 2 === 0) Sound.fx.type(); await sleep(speed); }
    }
    cur.remove();
    $('#terminal').scrollTop = $('#terminal').scrollHeight;
    if (!typeFast) await sleep(250);
  }
  async function runTerminal() {
    show('terminal');
    typeFast = false;
    $('#termOut').innerHTML = '';
    await typeLine('> CONEXIÓN ESTABLECIDA', 'sys', 15);
    await typeLine('> Hola, humano. Soy T.A.R.T.A.');
    await typeLine('  (Terminal Autónoma de Reclutamiento y Tácticas Altamente secretas)', 'sys', 12);
    await typeLine(`> He secuestrado la invitación al cumpleaños de ${C.cumpleanero}.`, 'warn');
    await typeLine('> Solo la liberaré si demuestras ser digno.');
    await typeLine('> Primero: identifícate.');
    typeFast = false;
    $('#nameForm').classList.remove('hidden');
    setTimeout(() => $('#nameInput').focus(), 100);
  }
  $('#nameForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = $('#nameInput').value.trim();
    if (!n) { $('#nameInput').placeholder = 'T.A.R.T.A. exige un nombre'; Sound.fx.bad(); return; }
    state.name = n; store.set('cumpleName', n);
    $('#nameForm').classList.add('hidden');
    await typeLine(`> ${n}`, 'gold', 10);
    await typeLine('> Analizando sujeto...', 'sys');
    await typeLine('> ████████████ 100%', 'sys', 40);
    await typeLine(`> Agente ${n.toUpperCase()}: registrado.`);
    await typeLine('> Tu misión, si decides aceptarla, empieza ahora.');
    await typeLine('> Este mensaje no se autodestruirá. Soy una IA, no una peli de los 90.', 'sys');
    $('#acceptBtn').classList.remove('hidden');
    $('#terminal').scrollTop = $('#terminal').scrollHeight;
  });
  $('#acceptBtn').addEventListener('click', runStory);

  /* ---------- 3. HISTORIA (decisiones) ---------- */
  function dialog(speaker, text, choices) {
    return new Promise(async (resolve) => {
      $('#speaker').textContent = speaker;
      paintCanvas($('#portrait'), speaker === 'T.A.R.T.A.' ? 'tarta' : 'hero');
      const box = $('#choices'); box.innerHTML = '';
      const p = $('#dtext'); p.textContent = '';
      let fast = false;
      const skip = () => { fast = true; };
      p.addEventListener('click', skip, { once: true });
      for (let i = 0; i < text.length; i++) {
        if (fast) { p.textContent = text; break; }
        p.textContent += text[i];
        if (i % 3 === 0) Sound.fx.type();
        await sleep(22);
      }
      const opts = choices && choices.length ? choices : ['▶ Continuar'];
      opts.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'choice'; b.textContent = c;
        b.addEventListener('click', () => resolve(i));
        box.appendChild(b);
      });
    });
  }
  const ITEMS = [
    { name: 'Linterna', emoji: '🔦' },
    { name: 'Pizza', emoji: '🍕' },
    { name: 'Ganzúa USB', emoji: '💾' }
  ];
  async function runStory() {
    show('story');
    Sound.play('mission');
    $('#storyBanner').textContent = 'CAPÍTULO 1 · LA INFILTRACIÓN';
    $('#inventory').textContent = 'INVENTARIO: vacío';
    await dialog('T.A.R.T.A.', `Bienvenido, agente ${state.name}. Tu misión: infiltrarte en mi base y rescatar la invitación.`);
    await dialog('T.A.R.T.A.', 'Está protegida por tres niveles de seguridad. Nadie los ha superado nunca. Bueno, nadie lo ha intentado.');
    const a = await dialog('NARRADOR', 'Son las 03:00. Llegas a la base secreta de T.A.R.T.A. ¿Cómo entras?', [
      '🔦 Por el conducto de ventilación',
      '🍕 Disfrazado de repartidor de pizza',
      '💾 Hackeando la puerta con un USB'
    ]);
    state.item = ITEMS[a];
    Sound.fx.coin();
    $('#inventory').textContent = `INVENTARIO: ${state.item.emoji} ${state.item.name}`;
    const entry = [
      'Te arrastras por el conducto. Hay polvo, telarañas y un calcetín de 2019. Encuentras una LINTERNA.',
      '"¿Pizza para T.A.R.T.A.?" La puerta se abre sin preguntar. Las IAs no comen, pero les encanta que les traigan cosas. Te quedas la PIZZA.',
      'Metes el USB. La puerta pregunta "¿Confías en este dispositivo?". Pulsas que sí. Seguridad nivel: cero. Te guardas la GANZÚA USB.'
    ][a];
    await dialog('NARRADOR', entry);
    $('#storyBanner').textContent = 'CAPÍTULO 2 · EL GUARDIA';
    const b = await dialog('NARRADOR', 'Un guardia robot te corta el paso. Emite un pitido amenazante. ¿Qué haces?', [
      '😂 Contarle un chiste malo',
      `${state.item.emoji} Ofrecerle tu ${state.item.name}`,
      '🕺 Hacer el robot mejor que él'
    ]);
    const itemReply = [
      'Le deslumbras con la linterna. Se queda pensando en la luz al final del túnel. Pasas.',
      'El robot no come, pero se emociona. Te deja pasar con una lagrimita de aceite.',
      'Le instalas una actualización. Ahora es fan del reguetón y se va bailando por el pasillo.'
    ][a];
    const guard = [
      '"¿Qué le dice un bit a otro? Nos vemos en el bus." El robot se apaga de vergüenza ajena.',
      itemReply,
      'Haces el baile del robot. Él se siente atacado y se va a llorar al cargador.'
    ][b];
    Sound.fx.ok();
    await dialog('NARRADOR', guard);
    await dialog('T.A.R.T.A.', 'Ejem. Muy gracioso. Veamos si eres igual de listo. NIVEL 1: descifra mi mensaje.');
    runCipher();
  }

  /* ---------- 4. ACERTIJO ---------- */
  const caesar = (txt, k) => txt.toUpperCase().replace(/[A-Z]/g, (ch) =>
    String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 26 * 10) % 26) + 65));
  let cipherFails = 0, dial = 0;
  const encrypted = caesar(C.mensajeCifrado, C.claveCifrado);
  function setDial(v) {
    dial = ((v % 26) + 26) % 26;
    $('#dialVal').textContent = dial;
    $('#dialRange').value = dial;
    $('#decodedText').textContent = caesar(encrypted, -dial);
  }
  function runCipher() {
    show('cipher');
    cipherFails = 0;
    $('#cipherHint').textContent = '';
    $('#cipherText').textContent = encrypted;
    setDial(11);
  }
  $('#dialMinus').addEventListener('click', () => setDial(dial - 1));
  $('#dialPlus').addEventListener('click', () => setDial(dial + 1));
  $('#dialRange').addEventListener('input', (e) => { setDial(+e.target.value); Sound.fx.type(); });
  $('#cipherCheck').addEventListener('click', async () => {
    if (dial === C.claveCifrado) {
      Sound.fx.ok();
      $('#cipherHint').textContent = '✔ ACCESO CONCEDIDO';
      await sleep(900);
      show('story');
      $('#storyBanner').textContent = 'CAPÍTULO 3 · LA SALA DE SERVIDORES';
      await dialog('T.A.R.T.A.', 'Imposible... ¡Has leído mi mensaje! Pues ahora entra en mi sala de servidores. Mis virus te van a destrozar.');
      runGame();
      return;
    }
    cipherFails++;
    Sound.fx.bad();
    const hints = [
      'T.A.R.T.A. se ríe: "JAJA. Eso no significa nada."',
      'Pista: el mensaje descifrado tiene que poder leerse en español.',
      'Pista: el desplazamiento es menor que 5.',
      'Pista: la primera palabra empieza por F.',
      `Pista: pon el dial en ${C.claveCifrado}. T.A.R.T.A. está decepcionada contigo.`
    ];
    $('#cipherHint').textContent = hints[Math.min(cipherFails - 1, hints.length - 1)];
  });

  /* ---------- 5. MINIJUEGO ---------- */
  const G = { W: 320, H: 420 };
  let gameAttempts = 0, gameRunning = false;
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (gameRunning && ['ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });

  function overlay(title, html, btn) {
    $('#ovTitle').textContent = title;
    $('#ovText').innerHTML = html;
    $('#gameStart').textContent = btn;
    $('#gameOverlay').classList.remove('hidden');
  }
  function legendHTML() {
    return '<div class="row" data-s="candle"></div><div class="row" data-s="gift"></div>' +
      '<div class="row" data-s="cake"></div><div class="row" data-s="virus"></div>';
  }
  function fillLegend() {
    const labels = { candle: 'Vela +1', gift: 'Regalo +2', cake: 'Tarta +3', virus: 'Virus −3' };
    document.querySelectorAll('#ovText .row').forEach((r) => {
      r.appendChild(miniSprite(r.dataset.s));
      r.appendChild(document.createTextNode(labels[r.dataset.s]));
    });
  }
  function runGame() {
    show('game');
    Sound.play('mission');
    gameAttempts = 0;
    overlay('RECOGE LA FIESTA',
      `<p>Consigue <b>${C.minijuego.objetivo} puntos</b> en ${C.minijuego.segundos} segundos.</p>` + legendHTML(), 'EMPEZAR');
    fillLegend();
    drawGameFrame({ hero: G.W / 2, items: [], floats: [], score: 0, time: C.minijuego.segundos });
  }
  $('#gameStart').addEventListener('click', () => {
    if ($('#gameStart').dataset.next === 'boss') { $('#gameStart').dataset.next = ''; runBoss(); return; }
    startGame();
  });

  const canvas = $('#gameCanvas');
  const gctx = canvas.getContext('2d');
  gctx.imageSmoothingEnabled = false;
  let pointerX = null;
  function toLocal(e) {
    const r = canvas.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * G.W;
  }
  canvas.addEventListener('pointerdown', (e) => { pointerX = toLocal(e); canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons || e.pressure) pointerX = toLocal(e); });
  canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointerX = null; });

  const lights = Array.from({ length: 24 }, () => ({ on: Math.random() > 0.5, c: Math.random() > 0.7 ? '#ff4d4d' : '#39ff88' }));
  function drawGameFrame(s) {
    const g = gctx;
    g.fillStyle = '#0e0e24'; g.fillRect(0, 0, G.W, G.H);
    g.fillStyle = '#16163a';
    for (let x = 0; x < G.W; x += 32) for (let y = 0; y < G.H; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 32, 32);
    // racks de servidores
    for (const side of [0, G.W - 26]) {
      g.fillStyle = '#26264d'; g.fillRect(side, 0, 26, G.H);
      for (let i = 0; i < 12; i++) {
        g.fillStyle = '#111128'; g.fillRect(side + 3, 6 + i * 34, 20, 26);
        const L = lights[(i + (side ? 12 : 0)) % 24];
        if (Math.random() < 0.03) L.on = !L.on;
        g.fillStyle = L.on ? L.c : '#333'; g.fillRect(side + 6, 10 + i * 34, 4, 4);
      }
    }
    // suelo
    g.fillStyle = '#3b3b7a'; g.fillRect(26, G.H - 30, G.W - 52, 4);
    // objetos
    s.items.forEach((it) => drawSprite(g, it.type, it.x, it.y, 3));
    // héroe
    drawSprite(g, 'hero', s.hero - 18, G.H - 30 - 36, 3);
    // textos flotantes
    g.font = '16px "Press Start 2P", monospace'; g.textAlign = 'center';
    s.floats.forEach((f) => { g.globalAlpha = Math.max(f.life, 0); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); });
    g.globalAlpha = 1;
    // HUD
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(26, 0, G.W - 52, 30);
    g.font = '11px "Press Start 2P", monospace';
    g.fillStyle = '#ffd23f'; g.textAlign = 'left'; g.fillText(`★ ${s.score}/${C.minijuego.objetivo}`, 34, 20);
    g.fillStyle = s.time < 6 ? '#ff4d4d' : '#3ee8ff'; g.textAlign = 'right'; g.fillText(`⏱ ${Math.ceil(s.time)}`, G.W - 34, 20);
    // barra de progreso
    g.fillStyle = '#333'; g.fillRect(26, 30, G.W - 52, 4);
    g.fillStyle = '#39ff88'; g.fillRect(26, 30, (G.W - 52) * Math.min(Math.max(s.score, 0) / C.minijuego.objetivo, 1), 4);
  }

  function startGame() {
    $('#gameOverlay').classList.add('hidden');
    gameRunning = true;
    const ease = Math.min(gameAttempts, 3);
    const speedK = 1 - ease * 0.15;
    const virusW = Math.max(22 - ease * 6, 6);
    const s = { hero: G.W / 2, items: [], floats: [], score: 0, time: C.minijuego.segundos + ease * 5 };
    let last = performance.now(), spawn = 0, elapsed = 0;
    pointerX = null;
    function pickType() {
      const table = [['candle', 50], ['gift', 22], ['cake', 8], ['virus', virusW]];
      const total = table.reduce((a, b) => a + b[1], 0);
      let r = Math.random() * total;
      for (const [t, w] of table) { if ((r -= w) < 0) return t; }
      return 'candle';
    }
    function loop(now) {
      if (!gameRunning) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      elapsed += dt; s.time -= dt;
      // movimiento
      const left = keys.ArrowLeft || keys.a || keys.A, right = keys.ArrowRight || keys.d || keys.D;
      if (left) s.hero -= 280 * dt;
      else if (right) s.hero += 280 * dt;
      else if (pointerX !== null) s.hero += (pointerX - s.hero) * Math.min(dt * 14, 1);
      s.hero = Math.max(26 + 18, Math.min(G.W - 26 - 18, s.hero));
      // aparición
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.32, 0.75 - elapsed * 0.012) / (0.85 + speedK * 0.15);
        s.items.push({ type: pickType(), x: 30 + Math.random() * (G.W - 60 - 24), y: -24,
          v: (110 + Math.random() * 70 + elapsed * 3.5) * speedK });
      }
      // objetos
      const hx = s.hero - 15, hy = G.H - 30 - 36, hw = 30, hh = 36;
      s.items = s.items.filter((it) => {
        it.y += it.v * dt;
        if (it.x < hx + hw && it.x + 24 > hx && it.y < hy + hh && it.y + 24 > hy) {
          const pts = { candle: 1, gift: 2, cake: 3, virus: -3 }[it.type];
          s.score += pts;
          s.floats.push({ t: (pts > 0 ? '+' : '') + pts, x: it.x + 12, y: it.y, life: 1, c: pts > 0 ? '#ffd23f' : '#ff4d4d' });
          pts > 0 ? Sound.fx.coin() : Sound.fx.hurt();
          if (pts < 0) { canvas.style.transform = 'translateX(4px)'; setTimeout(() => (canvas.style.transform = ''), 80); }
          return false;
        }
        return it.y < G.H;
      });
      s.floats.forEach((f) => { f.y -= 40 * dt; f.life -= dt * 1.2; });
      s.floats = s.floats.filter((f) => f.life > 0);
      drawGameFrame(s);

      if (s.score >= C.minijuego.objetivo) return endGame(true, s);
      if (s.time <= 0) return endGame(false, s);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame((t) => { last = t; loop(t); });
  }
  function endGame(win, s) {
    gameRunning = false;
    if (win) {
      Sound.fx.ok();
      overlay('¡NIVEL SUPERADO!', `<p>${s.score} puntos. Los virus lloran en binario.</p><p>Te espera el jefe final...</p>`, 'ENFRENTARSE A T.A.R.T.A.');
      $('#gameStart').dataset.next = 'boss';
      return;
    }
    gameAttempts++;
    Sound.fx.bad();
    const hints = [
      'Pista: las tartas valen 3 puntos. Los virus rojos te quitan 3. Esquívalos.',
      'Pista: no persigas todo. Quédate por el centro y muévete poco.',
      'T.A.R.T.A. se apiada de ti: ahora los virus son más lentos y tienes más tiempo.'
    ];
    overlay('T.A.R.T.A. TE HA EXPULSADO',
      `<p>${Math.max(s.score, 0)}/${C.minijuego.objetivo} puntos.</p><p style="color:#ffd23f">${hints[Math.min(gameAttempts - 1, hints.length - 1)]}</p>` +
      (gameAttempts >= 2 ? '<p>(Nivel de dificultad reducido)</p>' : ''), 'REINTENTAR');
  }

  /* ---------- 6. JEFE FINAL (quiz) ---------- */
  let qi = 0, qWrong = 0, hp = 0;
  const taunts = [
    '"¡JA! ¿Seguro que eres su amigo?"',
    '"Error 404: amistad no encontrada."',
    '"Cris se acaba de enterar. Qué decepción."',
    '"Mis circuitos se ríen de ti."',
    '"Te dejo pensar. Tengo todo el tiempo del mundo. Soy una IA."'
  ];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function runBoss() {
    show('boss');
    Sound.play('boss');
    paintCanvas($('#bossCanvas'), 'tarta');
    qi = 0; hp = C.quiz.length;
    $('#hpFill').style.width = '100%';
    $('#bossTalk').textContent = `"Demuestra que conoces a ${C.cumpleanero}, humano."`;
    askQuestion();
  }
  function askQuestion() {
    const q = C.quiz[qi];
    qWrong = 0;
    $('#qNum').textContent = `PREGUNTA ${qi + 1}/${C.quiz.length}`;
    $('#qText').textContent = q.pregunta;
    const box = $('#qChoices'); box.innerHTML = '';
    const opts = shuffle(q.opciones.map((t, i) => ({ t, ok: i === q.correcta })));
    opts.forEach((o) => {
      const b = document.createElement('button');
      b.className = 'choice'; b.textContent = o.t; b.dataset.ok = o.ok ? '1' : '0';
      b.addEventListener('click', () => answer(b, o.ok));
      box.appendChild(b);
    });
  }
  function bossAnim(cls) {
    const c = $('#bossCanvas'); c.classList.remove('hit', 'laugh'); void c.offsetWidth; c.classList.add(cls);
  }
  async function answer(btn, ok) {
    const all = [...document.querySelectorAll('#qChoices .choice')];
    if (ok) {
      all.forEach((b) => (b.disabled = true));
      btn.classList.add('right');
      Sound.fx.ok(); bossAnim('hit');
      hp--;
      $('#hpFill').style.width = (hp / C.quiz.length) * 100 + '%';
      $('#bossTalk').textContent = ['"¡AY!"', '"¡Eso ha dolido!"', '"Imposible..."', '"Mis... circuitos..."', '"¡NO, NO, NO!"', '"Grrr..."'][qi % 6];
      await sleep(1100);
      qi++;
      if (qi >= C.quiz.length) return bossDefeated();
      askQuestion();
      return;
    }
    qWrong++;
    btn.classList.add('wrong'); btn.disabled = true;
    Sound.fx.bad(); bossAnim('laugh');
    $('#bossTalk').textContent = taunts[Math.floor(Math.random() * taunts.length)];
    // pista: tras el segundo fallo se elimina otra opción incorrecta
    if (qWrong >= 2) {
      const extra = all.find((b) => !b.disabled && b.dataset.ok === '0');
      if (extra) { extra.classList.add('wrong'); extra.disabled = true; $('#bossTalk').textContent = '"Vale, te quito una. Pero que conste que me das pena."'; }
    }
  }
  async function bossDefeated() {
    Sound.stop(); Sound.fx.glitch();
    document.body.classList.add('glitch');
    paintCanvas($('#bossCanvas'), 'tartaSad');
    $('#hpFill').style.width = '0%';
    $('#bossTalk').textContent = '"NOOOOOO..."';
    await sleep(1200);
    document.body.classList.remove('glitch');
    show('story');
    $('#storyBanner').textContent = 'EPÍLOGO';
    paintCanvas($('#portrait'), 'tartaSad');
    await dialog('T.A.R.T.A.', `Está bien, agente ${state.name}... has ganado. Aquí tienes la invitación. Solo quería que alguien me invitara a mí también.`);
    goReveal();
  }

  /* ---------- 7. REVELACIÓN ---------- */
  function goReveal() {
    store.set('cumpleDone', '1');
    show('reveal');
    Sound.play('party');
    Sound.fx.fanfare();
    $('#ageBig').textContent = C.edad;
    $('.poster-title').innerHTML = `${esc(C.cumpleanero.toUpperCase())}<br>CUMPLE <span>${esc(C.edad)}</span>`;
    $('#fFecha').textContent = C.fechaTexto;
    $('#fHora').textContent = C.hora + 'h';
    if (C.lugar) {
      $('#fLugar').innerHTML = C.lugarMapa ? `<a href="${esc(C.lugarMapa)}" target="_blank" rel="noopener">${esc(C.lugar)}</a>` : esc(C.lugar);
    } else {
      $('#fLugar').textContent = '🔒 CLASIFICADO · se revelará por WhatsApp';
    }
    $('#fDress').textContent = 'Dress code: ' + C.dressCode;
    $('#deadline').textContent = `Confirma antes del ${C.fechaLimite}`;
    const credits = [
      `<b>${esc(C.cumpleanero)}</b> como Protagonista`,
      state.name ? `<b>${esc(state.name)}</b> como Agente Invitado` : '',
      ...C.reparto.map(esc),
      '<b>T.A.R.T.A.</b> como La Villana Incomprendida',
      state.item ? `y una <b>${esc(state.item.name)}</b> como ella misma` : ''
    ].filter(Boolean);
    $('#credits').innerHTML = 'REPARTO<br>' + credits.join('<br>');
    tickCountdown();
    startConfetti();
  }
  function tickCountdown() {
    const target = new Date(C.fechaISO).getTime();
    const el = $('#countdown');
    const upd = () => {
      const d = target - Date.now();
      if (isNaN(d)) { el.textContent = ''; return; }
      if (d <= 0) { el.textContent = '¡ES HOY! (o ya pasó)'; return; }
      const days = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24, m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
      el.innerHTML = `FALTAN<br>${days}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    };
    upd(); clearInterval(tickCountdown.t); tickCountdown.t = setInterval(upd, 1000);
  }
  let confettiOn = false;
  function startConfetti() {
    const cv = $('#confetti'), cx = cv.getContext('2d');
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const colors = ['#ffd23f', '#ff3ea5', '#39ff88', '#3ee8ff', '#ffffff'];
    const parts = Array.from({ length: 120 }, () => ({
      x: Math.random() * cv.width, y: -Math.random() * cv.height,
      s: 4 + Math.random() * 5, v: 60 + Math.random() * 120, w: Math.random() * 6, c: colors[(Math.random() * colors.length) | 0]
    }));
    let last = performance.now(), t0 = last;
    confettiOn = true;
    (function fr(now) {
      if (!confettiOn) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      cx.clearRect(0, 0, cv.width, cv.height);
      const keep = now - t0 < 6000;
      parts.forEach((p) => {
        p.y += p.v * dt; p.x += Math.sin(now / 300 + p.w) * 0.8;
        if (p.y > cv.height && keep) { p.y = -10; p.x = Math.random() * cv.width; }
        cx.fillStyle = p.c; cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
      });
      if (keep || parts.some((p) => p.y < cv.height)) requestAnimationFrame(fr);
    })(last);
  }
  $('#toForm').addEventListener('click', () => {
    confettiOn = false;
    show('form');
    $('#fName').value = state.name || store.get('cumpleName') || '';
  });

  /* ---------- 8. FORMULARIO ---------- */
  let noDodges = 0;
  const noTaunts = ['¿Seguro? Piénsalo bien...', 'T.A.R.T.A. no acepta esa respuesta.', 'Última oportunidad de cambiar de idea 🥺'];
  function setComing(v) {
    state.coming = v;
    const yes = document.querySelector('.yesno .yes'), no = $('#noBtn');
    yes.classList.toggle('sel', v === 'si'); yes.classList.toggle('dim', v === 'no');
    no.classList.toggle('sel', v === 'no'); no.classList.toggle('dim', v === 'si');
    $('#extraFields').classList.toggle('hidden', v === 'no');
    $('#sendBtn').textContent = v === 'no' ? 'ENVIAR MI TRAICIÓN' : 'ENVIAR POR WHATSAPP';
    $('#formErr').textContent = '';
  }
  document.querySelector('.yesno .yes').addEventListener('click', () => {
    setComing('si'); Sound.fx.ok();
    $('#noBtn').style.transform = ''; $('#noTaunt').textContent = '¡Así me gusta, agente! 🎉';
  });
  $('#noBtn').addEventListener('click', () => {
    if (noDodges < noTaunts.length) {
      const dx = (Math.random() * 120 - 60) | 0, dy = (Math.random() * 30 - 10) | 0;
      $('#noBtn').style.transform = `translate(${dx}px, ${dy}px) rotate(${(Math.random() * 20 - 10) | 0}deg)`;
      $('#noTaunt').textContent = noTaunts[noDodges];
      noDodges++;
      Sound.fx.bad();
      return;
    }
    $('#noBtn').style.transform = '';
    $('#noTaunt').textContent = 'Vale... te echaremos de menos. Déjale al menos un mensaje.';
    setComing('no');
  });

  function buildMessage() {
    const name = $('#fName').value.trim();
    const plus = +$('#fPlus').value;
    const song = $('#fSong').value.trim();
    const msg = $('#fMsg').value.trim();
    const L = [];
    L.push(`🎂 CUMPLE DE ${C.cumpleanero.toUpperCase()} · INFORME DE AGENTE`);
    L.push('');
    L.push(`🕶️ Agente: ${name}`);
    if (state.coming === 'si') {
      L.push('✅ ¿Viene?: SÍ');
      L.push(`👥 Acompañantes: ${plus ? '+' + plus : 'ninguno'}`);
      if (song) L.push(`🎵 Canción: ${song}`);
    } else {
      L.push('❌ ¿Viene?: NO');
      if (noDodges) L.push(`(Intentó huir del botón ${noDodges} veces)`);
    }
    if (msg) { L.push(''); L.push(`💬 ${msg}`); }
    L.push('');
    L.push(`🏆 Misión completada${state.item ? ' con: ' + state.item.emoji + ' ' + state.item.name : ''}`);
    return L.join('\n');
  }
  $('#rsvp').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!$('#fName').value.trim()) { $('#formErr').textContent = 'Falta tu nombre, agente.'; Sound.fx.bad(); return; }
    if (!state.coming) { $('#formErr').textContent = 'Dime si vienes o no.'; Sound.fx.bad(); return; }
    const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(buildMessage())}`;
    $('#waAgain').href = url;
    $('#doneTitle').textContent = state.coming === 'si' ? 'TRANSMISIÓN LISTA' : 'TRAICIÓN REGISTRADA';
    $('#doneText').textContent = state.coming === 'si'
      ? 'Se ha abierto WhatsApp con tu informe. Pulsa ENVIAR o T.A.R.T.A. no se lo creerá. Si no se ha abierto, usa el botón.'
      : `Se ha abierto WhatsApp con tu informe. Pulsa ENVIAR para que ${C.cumpleanero} sepa de tu traición. Si no se ha abierto, usa el botón.`;
    show('done');
    Sound.fx.fanfare();
    Sound.stop();
    const w = window.open(url, '_blank');
    if (!w) window.location.href = url;
  });
  $('#replay').addEventListener('click', () => location.reload());
})();
