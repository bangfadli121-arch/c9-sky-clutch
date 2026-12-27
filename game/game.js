/* C9 SKY CLUTCH — 60-second aim rush minigame for Cloud9 booths.
   Vanilla JS + Canvas, no dependencies, works offline. */
(function () {
  'use strict';

  var W = 960, H = 540, ROUND_LEN = 60;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var el = {
    hud: document.getElementById('hud'),
    score: document.getElementById('score'),
    time: document.getElementById('time'),
    best: document.getElementById('best'),
    combo: document.getElementById('combo'),
    powerups: document.getElementById('powerups'),
    title: document.getElementById('title-screen'),
    over: document.getElementById('over-screen'),
    titleBest: document.getElementById('title-best'),
    overTitle: document.getElementById('over-title'),
    overRank: document.getElementById('over-rank'),
    finalScore: document.getElementById('final-score'),
    statHits: document.getElementById('stat-hits'),
    statAcc: document.getElementById('stat-acc'),
    statCombo: document.getElementById('stat-combo'),
    statGold: document.getElementById('stat-gold'),
    newBest: document.getElementById('new-best'),
    startBtn: document.getElementById('start-btn'),
    againBtn: document.getElementById('again-btn'),
    titleBoard: document.getElementById('title-board'),
    overBoard: document.getElementById('over-board'),
    initials: document.getElementById('initials'),
    saveBtn: document.getElementById('save-btn'),
    saveRow: document.getElementById('save-row')
  };

  var state = 'title'; // title | playing | over
  var entities = [];   // clouds, storm clouds, orbs
  var particles = [];
  var floaters = [];   // floating score texts
  var bgClouds = [];   // decorative background clouds
  var score = 0, best = 0, timeLeft = ROUND_LEN;
  var comboCount = 0, comboTimer = 0, maxCombo = 0;
  var hits = 0, shots = 0, goldHits = 0;
  var spawnTimer = 0, orbTimer = 8, elapsed = 0;
  var attractTimer = 1; // title-screen demo clouds (attract mode)
  var power = { slow: 0, dbl: 0, shield: 0 };
  var shake = 0;
  var clutchAnnounced = false;

  try { best = parseInt(localStorage.getItem('skyclutch_best') || '0', 10) || 0; } catch (e) { best = 0; }

  // ---------- booth leaderboard (local, offline, top 5) ----------
  var board = [];
  try { board = JSON.parse(localStorage.getItem('skyclutch_board') || '[]') || []; } catch (e) { board = []; }
  if (!Array.isArray(board)) board = [];
  var savedThisRound = false, lastSavedAt = -1;
  function renderBoard(elm) {
    if (!board.length) { elm.classList.add('hidden'); elm.innerHTML = ''; return; }
    var html = '<h3>BOOTH LEADERBOARD</h3><ol>';
    for (var i = 0; i < board.length; i++) {
      html += '<li' + (i === lastSavedAt ? ' class="me"' : '') + '><span>' + (i + 1) + '. ' +
        String(board[i].name).replace(/[<>&"]/g, '') + '</span><span>' + board[i].score + '</span></li>';
    }
    elm.innerHTML = html + '</ol>';
    elm.classList.remove('hidden');
  }
  function renderBoards() { renderBoard(el.titleBoard); renderBoard(el.overBoard); }
  function saveToBoard() {
    if (savedThisRound || state !== 'over') return;
    var name = (el.initials.value || 'ACE').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'ACE';
    board.push({ name: name, score: score });
    board.sort(function (a, b) { return b.score - a.score; });
    board = board.slice(0, 5);
    lastSavedAt = -1;
    for (var i = 0; i < board.length; i++) if (board[i].name === name && board[i].score === score) { lastSavedAt = i; break; }
    try { localStorage.setItem('skyclutch_board', JSON.stringify(board)); } catch (e) {}
    savedThisRound = true;
    el.saveBtn.disabled = true;
    el.saveBtn.textContent = lastSavedAt >= 0 ? 'ON THE BOARD!' : 'SAVED';
    renderBoards();
  }

  // ---------- audio (procedural, no assets) ----------
  var audioCtx = null;
  function beep(freq, dur, type, vol) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio unavailable: ignore */ }
  }
  function sfx(kind) {
    if (kind === 'pop') beep(520 + Math.random() * 180, 0.12, 'sine', 0.14);
    else if (kind === 'gold') { beep(880, 0.12, 'sine', 0.14); setTimeout(function () { beep(1320, 0.18, 'sine', 0.14); }, 70); }
    else if (kind === 'storm') beep(110, 0.3, 'sawtooth', 0.12);
    else if (kind === 'power') { beep(660, 0.1, 'triangle', 0.14); setTimeout(function () { beep(990, 0.14, 'triangle', 0.14); }, 80); }
    else if (kind === 'over') { beep(392, 0.2, 'sine', 0.14); setTimeout(function () { beep(523, 0.2, 'sine', 0.14); }, 160); setTimeout(function () { beep(659, 0.35, 'sine', 0.14); }, 320); }
  }

  // ---------- helpers ----------
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function mult() { return Math.min(5, 1 + Math.floor(comboCount / 4)); }
  function speedFactor() { return (power.slow > 0 ? 0.5 : 1) * (1 + elapsed / ROUND_LEN * 0.9); }
  function clutch() { return state === 'playing' && timeLeft <= 10; }
  function spawnInterval() { var base = Math.max(420, 900 - elapsed * 8); return clutch() ? base * 0.55 : base; }

  function makeCloud(kind) {
    var fromLeft = Math.random() < 0.5;
    var base = { kind: kind, bob: rand(0, Math.PI * 2), bobAmp: rand(6, 16), bobSpeed: rand(0.8, 2.0), born: elapsed, dead: false };
    if (kind === 'orb') {
      base.x = rand(120, W - 120); base.y = rand(110, 380); base.vx = rand(-14, 14); base.vy = rand(-10, 10);
      base.r = 22; base.ptype = pick(['slow', 'dbl', 'shield']); base.life = 6; return base;
    }
    base.y = rand(100, 440);
    base.x = fromLeft ? -70 : W + 70;
    var dir = fromLeft ? 1 : -1;
    if (kind === 'gold') { base.r = rand(26, 32); base.vx = dir * rand(120, 170); }
    else if (kind === 'storm') { base.r = rand(36, 50); base.vx = dir * rand(55, 95); }
    else { base.r = rand(36, 52); base.vx = dir * rand(45, 85); }
    return base;
  }

  function spawnOne() {
    var roll = Math.random();
    var goldP = clutch() ? 0.14 : 0.08;
    var kind = roll < goldP ? 'gold' : (roll < goldP + Math.min(0.26, 0.16 + elapsed * 0.0016) ? 'storm' : 'cloud');
    entities.push(makeCloud(kind));
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < (n || 14); i++) {
      var a = Math.random() * Math.PI * 2, sp = rand(40, 220);
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rand(0.35, 0.7), max: 0.7, color: color, r: rand(2, 5) });
    }
  }
  function floater(x, y, text, color) {
    floaters.push({ x: x, y: y, text: text, color: color, life: 0.9, max: 0.9 });
  }

  // ---------- game flow ----------
  function startGame() {
    entities = []; particles = []; floaters = [];
    score = 0; timeLeft = ROUND_LEN; elapsed = 0;
    comboCount = 0; comboTimer = 0; maxCombo = 0;
    hits = 0; shots = 0; goldHits = 0;
    spawnTimer = 0.4; orbTimer = 8;
    power = { slow: 0, dbl: 0, shield: 0 };
    savedThisRound = false; lastSavedAt = -1; clutchAnnounced = false;
    el.initials.value = ''; el.saveBtn.disabled = false; el.saveBtn.textContent = 'SAVE TO BOARD';
    state = 'playing';
    el.title.classList.add('hidden');
    el.over.classList.add('hidden');
    el.hud.classList.remove('hidden');
    updateHud();
  }

  function endGame() {
    state = 'over';
    sfx('over');
    var acc = shots ? Math.round(hits / shots * 100) : 0;
    var isBest = score > best;
    if (isBest) { best = score; try { localStorage.setItem('skyclutch_best', String(best)); } catch (e) {} }
    el.finalScore.textContent = score;
    el.statHits.textContent = hits;
    el.statAcc.textContent = acc + '%';
    el.statCombo.textContent = maxCombo;
    el.statGold.textContent = goldHits;
    el.overRank.textContent = rankFor(score);
    el.overTitle.textContent = score >= 1200 ? 'ABSOLUTELY CLUTCH!' : (score >= 700 ? 'CLUTCH!' : 'TIME UP!');
    el.newBest.classList.toggle('hidden', !isBest);
    el.best.textContent = best;
    el.titleBest.textContent = best;
    renderBoards();
    el.over.classList.remove('hidden');
  }

  function rankFor(s) {
    if (s >= 2000) return 'CLOUD9 LEGEND';
    if (s >= 1200) return 'SUPERSTAR';
    if (s >= 700) return 'CLUTCH';
    if (s >= 300) return 'RISING';
    return 'ROOKIE';
  }

  function updateHud() {
    el.score.textContent = score;
    el.time.textContent = String(Math.ceil(timeLeft));
    el.time.classList.toggle('clutch', clutch());
    el.best.textContent = best;
    var m = mult();
    el.combo.textContent = comboCount >= 2 ? 'COMBO x' + m + '  (' + comboCount + ')' : '';
    el.combo.classList.toggle('hot', comboCount >= 8);
    var parts = [];
    if (power.slow > 0) parts.push('<span>🐢 SLOW ' + Math.ceil(power.slow) + 's</span>');
    if (power.dbl > 0) parts.push('<span>✖2 PTS ' + Math.ceil(power.dbl) + 's</span>');
    if (power.shield > 0) parts.push('<span>🛡 SHIELD ' + Math.ceil(power.shield) + 's</span>');
    el.powerups.innerHTML = parts.join('');
  }

  // ---------- input ----------
  function toGameCoords(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
  }

  function onPointer(ev) {
    if (state !== 'playing') return;
    ev.preventDefault();
    var p = toGameCoords(ev);
    shots++;
    // topmost first: iterate from end (last drawn = on top)
    for (var i = entities.length - 1; i >= 0; i--) {
      var e = entities[i];
      var dx = p.x - e.x, dy = p.y - e.y;
      if (dx * dx + dy * dy <= e.r * e.r) {
        hit(e);
        return;
      }
    }
    // miss: combo decays
    comboCount = 0; comboTimer = 0;
    updateHud();
  }

  function hit(e) {
    e.dead = true;
    if (e.kind === 'orb') {
      if (e.ptype === 'slow') { power.slow = 5; floater(e.x, e.y, 'SLOW-MO!', '#22d3ee'); }
      else if (e.ptype === 'dbl') { power.dbl = 5; floater(e.x, e.y, 'DOUBLE POINTS!', '#fb923c'); }
      else { power.shield = 10; floater(e.x, e.y, 'SHIELD!', '#4ade80'); }
      burst(e.x, e.y, '#ffffff', 10);
      sfx('power');
      hits++;
      return;
    }
    if (e.kind === 'storm') {
      if (power.shield > 0) {
        floater(e.x, e.y, 'BLOCKED!', '#4ade80');
        burst(e.x, e.y, '#4ade80', 10);
        sfx('power');
      } else {
        score = Math.max(0, score - 25);
        comboCount = 0; comboTimer = 0;
        shake = 8;
        floater(e.x, e.y, '-25', '#c084fc');
        burst(e.x, e.y, '#8b7bd8', 16);
        sfx('storm');
      }
      updateHud();
      return;
    }
    hits++;
    if (e.kind === 'gold') goldHits++;
    comboCount++;
    comboTimer = 1.5;
    if (comboCount > maxCombo) maxCombo = comboCount;
    var pts = (e.kind === 'gold' ? 50 : 10) * mult() * (power.dbl > 0 ? 2 : 1);
    score += pts;
    floater(e.x, e.y, '+' + pts, e.kind === 'gold' ? '#ffd23e' : '#ffffff');
    burst(e.x, e.y, e.kind === 'gold' ? '#ffd23e' : '#ffffff', e.kind === 'gold' ? 22 : 14);
    sfx(e.kind === 'gold' ? 'gold' : 'pop');
    updateHud();
  }

  canvas.addEventListener('pointerdown', onPointer);
  el.startBtn.addEventListener('click', startGame);
  el.againBtn.addEventListener('click', startGame);
  el.saveBtn.addEventListener('click', saveToBoard);
  el.initials.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') saveToBoard(); ev.stopPropagation(); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'r' || ev.key === 'R') { if (state !== 'title') startGame(); }
    if (document.activeElement === el.initials) return;
    if ((ev.key === ' ' || ev.key === 'Enter') && state !== 'playing') { ev.preventDefault(); startGame(); }
  });

  // ---------- background ----------
  for (var b = 0; b < 6; b++) {
    bgClouds.push({ x: rand(0, W), y: rand(30, 220), s: rand(0.5, 1.1), v: rand(6, 16) });
  }

  function drawCloudShape(x, y, s, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
    ctx.arc(x + 20 * s, y - 8 * s, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 44 * s, y, 20 * s, 0, Math.PI * 2);
    ctx.arc(x + 22 * s, y + 8 * s, 22 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- loop ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  function update(dt) {
    // background drift always animates (attract mode)
    for (var i = 0; i < bgClouds.length; i++) {
      var bc = bgClouds[i];
      bc.x += bc.v * dt;
      if (bc.x - 90 * bc.s > W) { bc.x = -90 * bc.s; bc.y = rand(30, 220); }
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 30);
    // particles + floaters always animate
    for (var p = particles.length - 1; p >= 0; p--) {
      var pt = particles[p];
      pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt;
      if (pt.life <= 0) particles.splice(p, 1);
    }
    for (var f = floaters.length - 1; f >= 0; f--) {
      var fl = floaters[f];
      fl.life -= dt; fl.y -= 42 * dt;
      if (fl.life <= 0) floaters.splice(f, 1);
    }
    // Attract mode: while on the title screen, drift demo clouds across the
    // canvas behind the (semi-transparent) overlay so the booth draws eyes.
    // startGame() resets entities, so none of these ever leak into a round;
    // clicks are ignored in title state, so they can never score.
    if (state === 'title') {
      attractTimer -= dt;
      if (attractTimer <= 0) {
        entities.push(makeCloud(Math.random() < 0.12 ? 'gold' : 'cloud'));
        attractTimer = rand(0.9, 1.6);
      }
      for (var a = entities.length - 1; a >= 0; a--) {
        var ae = entities[a];
        ae.bob += ae.bobSpeed * dt;
        ae.x += ae.vx * dt;
        if (ae.x < -110 || ae.x > W + 110) entities.splice(a, 1);
      }
    }
    if (state !== 'playing') return;

    elapsed += dt;
    timeLeft -= dt;
    if (clutch() && !clutchAnnounced) {
      clutchAnnounced = true;
      floater(W / 2, 120, 'CLUTCH TIME!', '#ffd23e');
      sfx('gold');
    }
    if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboCount = 0; }
    if (power.slow > 0) power.slow -= dt;
    if (power.dbl > 0) power.dbl -= dt;
    if (power.shield > 0) power.shield -= dt;

    spawnTimer -= dt * 1000;
    if (spawnTimer <= 0) { spawnOne(); spawnTimer = spawnInterval(); }
    orbTimer -= dt;
    if (orbTimer <= 0) { entities.push(makeCloud('orb')); orbTimer = rand(10, 14); }

    var sf = speedFactor();
    for (var j = entities.length - 1; j >= 0; j--) {
      var e = entities[j];
      e.bob += e.bobSpeed * dt;
      if (e.kind === 'orb') {
        e.life -= dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.x < 40 || e.x > W - 40) e.vx *= -1;
        if (e.y < 70 || e.y > H - 60) e.vy *= -1;
        if (e.life <= 0) e.dead = true;
      } else {
        e.x += e.vx * sf * dt;
        if (e.x < -110 || e.x > W + 110) e.dead = true;
      }
      if (e.dead) entities.splice(j, 1);
    }
    updateHud();
    if (timeLeft <= 0) { timeLeft = 0; endGame(); }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));

    // sun
    ctx.fillStyle = '#fff7c0';
    ctx.beginPath(); ctx.arc(830, 78, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 247, 192, .35)';
    ctx.beginPath(); ctx.arc(830, 78, 52, 0, Math.PI * 2); ctx.fill();

    // skyline silhouette
    ctx.fillStyle = 'rgba(6, 38, 63, .55)';
    var base = H;
    var buildings = [[0, 90, 120], [110, 60, 90], [200, 110, 150], [330, 70, 100], [420, 100, 130], [540, 60, 90], [620, 120, 160], [760, 80, 110], [860, 100, 130]];
    for (var b = 0; b < buildings.length; b++) {
      var bl = buildings[b];
      ctx.fillRect(bl[0], base - bl[2], bl[1], bl[2]);
    }
    // windows
    ctx.fillStyle = 'rgba(255, 210, 62, .75)';
    for (var w = 0; w < 60; w++) {
      var wx = (w * 137) % 940 + 8, wy = H - 20 - ((w * 71) % 120);
      ctx.fillRect(wx, wy, 5, 7);
    }

    // background clouds
    for (var i = 0; i < bgClouds.length; i++) {
      var bc = bgClouds[i];
      drawCloudShape(bc.x, bc.y, bc.s, '#ffffff', 0.35);
    }

    // entities
    for (var j = 0; j < entities.length; j++) {
      var e = entities[j];
      var bobY = Math.sin(e.bob) * e.bobAmp;
      if (e.kind === 'orb') {
        var cols = { slow: '#22d3ee', dbl: '#fb923c', shield: '#4ade80' };
        var col = cols[e.ptype];
        ctx.save();
        ctx.globalAlpha = Math.min(1, e.life);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(e.x, e.y + bobY, e.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.font = 'bold 15px Arial';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(e.ptype === 'slow' ? 'SLOW' : (e.ptype === 'dbl' ? 'x2' : 'SHIELD'), e.x, e.y + bobY);
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(e.x, e.y + bobY, e.r + 6 + Math.sin(e.bob * 2) * 3, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'storm') {
        drawCloudShape(e.x - 26, e.y + bobY, e.r / 34, '#4c4660', 1);
        ctx.fillStyle = '#8b7bd8';
        ctx.beginPath();
        ctx.moveTo(e.x - 6, e.y + bobY + 18); ctx.lineTo(e.x + 6, e.y + bobY + 18);
        ctx.lineTo(e.x - 2, e.y + bobY + 34); ctx.lineTo(e.x + 8, e.y + bobY + 34);
        ctx.lineTo(e.x - 8, e.y + bobY + 52); ctx.lineTo(e.x + 2, e.y + bobY + 38);
        ctx.closePath(); ctx.fill();
      } else if (e.kind === 'gold') {
        ctx.save();
        ctx.shadowColor = '#ffd23e'; ctx.shadowBlur = 18;
        drawCloudShape(e.x - 26, e.y + bobY, e.r / 34, '#ffd23e', 1);
        ctx.restore();
        ctx.fillStyle = '#7a5200';
        ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+50', e.x, e.y + bobY);
      } else {
        drawCloudShape(e.x - 26, e.y + bobY, e.r / 34, '#ffffff', 1);
        ctx.fillStyle = '#0a84ff';
        ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+10', e.x, e.y + bobY);
      }
    }

    // particles
    for (var p = 0; p < particles.length; p++) {
      var pt = particles[p];
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // floaters
    ctx.font = '900 22px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var f = 0; f < floaters.length; f++) {
      var fl = floaters[f];
      ctx.globalAlpha = Math.max(0, fl.life / fl.max);
      ctx.fillStyle = fl.color;
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // ---------- init ----------
  el.titleBest.textContent = best;
  el.best.textContent = best;
  renderBoards();
  updateHud();
  requestAnimationFrame(frame);

  // debug hooks for automated playtests (kept in shipped build: harmless, documented)
  window.__skyclutch = {
    get state() { return state; },
    get score() { return score; },
    get timeLeft() { return timeLeft; },
    get entities() { return entities.map(function (e) { return { kind: e.kind, x: e.x, y: e.y, r: e.r, ptype: e.ptype || null }; }); },
    get hits() { return hits; },
    get board() { return board.slice(); },
    get clutch() { return clutch(); },
    get shots() { return shots; },
    start: startGame,
    setTimeLeft: function (s) { timeLeft = s; },
    spawn: function (kind) { var e = makeCloud(kind || 'cloud'); e.x = W / 2; e.y = H / 2; e.vx = 0; entities.push(e); return e; }
  };
})();
