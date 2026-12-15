// Twin Lanterns — game state, input, markers, timer, hints and scoring.
(function () {
  'use strict';
  const SCENES = window.TwinLanternsScenes;
  const audio = window.TwinLanternsAudio;
  const $ = function (id) { return document.getElementById(id); };

  const canvasA = $('canvas-a'), canvasB = $('canvas-b');
  const ctxA = canvasA.getContext('2d'), ctxB = canvasB.getContext('2d');

  const state = {
    sceneIndex: 0,
    found: new Set(),
    foundOrder: [],
    foundAt: {},
    wrong: [],
    hintId: null,
    hintUntil: 0,
    hintsLeft: 3,
    mistakes: 0,
    streak: 0,
    score: 0,
    secondsLeft: 0,
    playing: false,
    finished: false,
    crosshair: { panel: 'a', x: 320, y: 240, visible: false },
    completed: {},
    lastTickSecond: -1,
  };

  function scene() { return SCENES[state.sceneIndex]; }
  function remaining() { return scene().diffs.length - state.found.size; }
  function multiplier() { return 1 + Math.min(3, Math.floor(state.streak / 3)); }

  function formatTime(s) {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function buildLevelButtons() {
    const nav = $('levels');
    nav.innerHTML = '';
    SCENES.forEach(function (sc, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-btn' + (i === state.sceneIndex ? ' active' : '');
      btn.innerHTML = (i + 1) + ' ' + sc.name + (state.completed[sc.id] ? ' <span class="done">&#10003;</span>' : '');
      btn.addEventListener('click', function () { startScene(i); });
      nav.appendChild(btn);
    });
  }

  function startScene(index) {
    state.sceneIndex = index;
    state.found = new Set();
    state.foundOrder = [];
    state.foundAt = {};
    state.wrong = [];
    state.hintId = null;
    state.hintsLeft = 3;
    state.mistakes = 0;
    state.streak = 0;
    state.score = 0;
    state.secondsLeft = scene().time;
    state.playing = true;
    state.finished = false;
    state.lastTickSecond = -1;
    $('overlay').hidden = true;
    $('scene-name').textContent = scene().name;
    $('scene-tag').textContent = '— ' + scene().tagline + ' Find all ' + scene().diffs.length + ' differences.';
    setMessage('Click either picture where the two disagree. ' + remaining() + ' differences are hiding.', '');
    buildLevelButtons();
    syncHud();
  }

  function setMessage(text, kind) {
    const el = $('message');
    el.textContent = text;
    el.className = kind || '';
  }

  function syncHud() {
    $('remaining').textContent = remaining();
    $('found-count').textContent = state.found.size + ' / ' + scene().diffs.length;
    $('timer').textContent = formatTime(state.secondsLeft);
    $('timer').className = state.secondsLeft <= 20 && state.playing ? 'low' : '';
    $('score').textContent = state.score;
    $('streak').innerHTML = '&times;' + multiplier();
    $('mistakes').textContent = state.mistakes;
    $('hints-left').textContent = '(' + state.hintsLeft + ')';
    $('hint-btn').disabled = state.hintsLeft <= 0 || !state.playing;
    $('progress-bar').style.width = (100 * state.found.size / scene().diffs.length) + '%';
    const list = $('found-list');
    list.innerHTML = '';
    state.foundOrder.forEach(function (id, i) {
      const diff = scene().diffs.find(function (d) { return d.id === id; });
      const li = document.createElement('li');
      li.innerHTML = '<b>' + (i + 1) + '</b> ' + diff.label;
      list.appendChild(li);
    });
  }

  function drawMarkers(g, now) {
    state.foundOrder.forEach(function (id, i) {
      const diff = scene().diffs.find(function (d) { return d.id === id; });
      const age = now - (state.foundAt[id] || 0);
      const pop = age < 350 ? 1 + 0.55 * (1 - age / 350) : 1;
      const r = (diff.r * 0.78 + 8) * pop;
      g.strokeStyle = 'rgba(23,18,38,0.85)';
      g.lineWidth = 7;
      g.beginPath(); g.arc(diff.x, diff.y, r, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#ffd166';
      g.lineWidth = 4;
      g.beginPath(); g.arc(diff.x, diff.y, r, 0, Math.PI * 2); g.stroke();
      const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
      g.fillStyle = '#ffd166';
      g.beginPath(); g.arc(bx, by, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#33240a'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#33240a';
      g.font = 'bold 15px "Avenir Next", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(i + 1), bx, by + 1);
    });
    if (state.hintId && now < state.hintUntil) {
      const diff = scene().diffs.find(function (d) { return d.id === state.hintId; });
      if (diff && !state.found.has(diff.id)) {
        const pulse = 1 + 0.16 * Math.sin(now / 160);
        g.strokeStyle = '#4fd1c5';
        g.lineWidth = 4;
        g.setLineDash([10, 8]);
        g.beginPath(); g.arc(diff.x, diff.y, (diff.r + 22) * pulse, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
      }
    }
    state.wrong = state.wrong.filter(function (w) { return now - w.at < 900; });
    for (const w of state.wrong) {
      const fade = 1 - (now - w.at) / 900;
      g.strokeStyle = 'rgba(255,82,82,' + fade.toFixed(2) + ')';
      g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(w.x - 14, w.y - 14); g.lineTo(w.x + 14, w.y + 14);
      g.moveTo(w.x + 14, w.y - 14); g.lineTo(w.x - 14, w.y + 14);
      g.stroke();
    }
  }

  function drawCrosshair(g, panel) {
    const c = state.crosshair;
    if (!c.visible || c.panel !== panel) return;
    g.strokeStyle = '#ffffff'; g.lineWidth = 5;
    g.beginPath(); g.arc(c.x, c.y, 20, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#171226'; g.lineWidth = 2;
    g.beginPath(); g.arc(c.x, c.y, 20, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(c.x, c.y, 3.5, 0, Math.PI * 2); g.fill();
  }

  function render(now) {
    const alt = new Set(scene().diffs.map(function (d) { return d.id; }));
    scene().paint(ctxA, new Set());
    scene().paint(ctxB, alt);
    drawMarkers(ctxA, now);
    drawMarkers(ctxB, now);
    drawCrosshair(ctxA, 'a');
    drawCrosshair(ctxB, 'b');
  }

  function frame(now) {
    render(now || performance.now());
    requestAnimationFrame(frame);
  }

  function markAt(x, y, panel) {
    if (!state.playing || state.finished) return;
    let best = null, bestDist = Infinity;
    for (const diff of scene().diffs) {
      if (state.found.has(diff.id)) continue;
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist <= diff.r + 10 && dist < bestDist) { best = diff; bestDist = dist; }
    }
    if (best) {
      state.found.add(best.id);
      state.foundOrder.push(best.id);
      state.foundAt[best.id] = performance.now();
      if (state.hintId === best.id) state.hintId = null;
      const gained = 100 * multiplier();
      state.score += gained;
      state.streak += 1;
      audio.found(state.streak);
      if (remaining() === 0) {
        finishScene(true);
      } else {
        setMessage('Found it — ' + best.label + '. +' + gained + ' points. ' + remaining() + ' still hiding.', 'good');
      }
    } else {
      state.mistakes += 1;
      state.streak = 0;
      state.secondsLeft = Math.max(0, state.secondsLeft - 5);
      state.wrong.push({ x: x, y: y, at: performance.now() });
      audio.wrong();
      const wrap = $(panel === 'a' ? 'wrap-a' : 'wrap-b');
      wrap.classList.remove('shake');
      void wrap.offsetWidth;
      wrap.classList.add('shake');
      setMessage('Nothing differs there. Minus 5 seconds — ' + remaining() + ' still hiding.', 'bad');
      if (state.secondsLeft <= 0) finishScene(false);
    }
    syncHud();
  }

  function useHint() {
    if (!state.playing || state.hintsLeft <= 0) return;
    const hidden = scene().diffs.filter(function (d) { return !state.found.has(d.id); });
    if (!hidden.length) return;
    const pick = hidden[Math.floor(Math.random() * hidden.length)];
    state.hintId = pick.id;
    state.hintUntil = performance.now() + 2600;
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - 40);
    audio.hint();
    setMessage('The teal ring is circling one difference. Hints cost 40 points.', '');
    syncHud();
  }

  function starsFor() {
    let stars = 3;
    if (state.mistakes >= 3 || state.hintsLeft < 3) stars -= 1;
    if (state.mistakes >= 7 || state.secondsLeft < scene().time * 0.15) stars -= 1;
    return Math.max(1, stars);
  }

  function finishScene(won) {
    state.playing = false;
    state.finished = true;
    const overlay = $('overlay');
    if (won) {
      const timeBonus = Math.ceil(state.secondsLeft) * 5;
      state.score += timeBonus;
      state.completed[scene().id] = true;
      audio.win();
      const stars = starsFor();
      $('overlay-title').textContent = scene().name + ' — complete!';
      $('overlay-stars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
      const allDone = SCENES.every(function (sc) { return state.completed[sc.id]; });
      $('overlay-text').textContent =
        'All ' + scene().diffs.length + ' differences found with ' + formatTime(state.secondsLeft) +
        ' to spare (time bonus +' + timeBonus + '). Score ' + state.score + ', ' +
        state.mistakes + (state.mistakes === 1 ? ' mistake' : ' mistakes') + '.' +
        (allDone ? ' Every scene is lit — you are a true Twin Lantern keeper!' : '');
      $('overlay-next').textContent = state.sceneIndex < SCENES.length - 1 ? 'Next scene' : 'Back to Harbor Dawn';
      setMessage('Scene complete. Every difference is ringed in gold on both pictures.', 'good');
    } else {
      audio.lose();
      $('overlay-title').textContent = 'The lanterns dimmed…';
      $('overlay-stars').textContent = '☆☆☆';
      $('overlay-text').textContent =
        'Time ran out with ' + remaining() + ' of ' + scene().diffs.length +
        ' differences still hiding in ' + scene().name + '. Score ' + state.score + '. Try again — the scene keeps its secrets in the same places.';
      $('overlay-next').textContent = 'Try this scene again';
      setMessage('Time up. ' + remaining() + ' differences stayed hidden.', 'bad');
    }
    overlay.hidden = false;
    buildLevelButtons();
    syncHud();
  }

  function canvasPoint(canvas, event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * 640 / box.width,
      y: (event.clientY - box.top) * 480 / box.height,
    };
  }

  [['a', canvasA], ['b', canvasB]].forEach(function (pair) {
    const panel = pair[0], canvas = pair[1];
    canvas.addEventListener('click', function (event) {
      const p = canvasPoint(canvas, event);
      state.crosshair = { panel: panel, x: p.x, y: p.y, visible: false };
      markAt(p.x, p.y, panel);
    });
    canvas.addEventListener('focus', function () {
      state.crosshair.panel = panel;
      state.crosshair.visible = true;
    });
    canvas.addEventListener('blur', function () { state.crosshair.visible = false; });
  });

  document.addEventListener('keydown', function (event) {
    const c = state.crosshair;
    const step = event.shiftKey ? 42 : 16;
    if (event.key.startsWith('Arrow')) {
      c.visible = true;
      if (event.key === 'ArrowLeft') c.x = Math.max(8, c.x - step);
      if (event.key === 'ArrowRight') c.x = Math.min(632, c.x + step);
      if (event.key === 'ArrowUp') c.y = Math.max(8, c.y - step);
      if (event.key === 'ArrowDown') c.y = Math.min(472, c.y + step);
      event.preventDefault();
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (document.activeElement === canvasA || document.activeElement === canvasB) {
        markAt(c.x, c.y, c.panel);
        event.preventDefault();
      }
    } else if (event.key === 'h' || event.key === 'H') {
      useHint();
    } else if (event.key === 'r' || event.key === 'R') {
      startScene(state.sceneIndex);
    } else if (/^[1-6]$/.test(event.key)) {
      startScene(Number(event.key) - 1);
    }
  });

  $('hint-btn').addEventListener('click', useHint);
  $('restart-btn').addEventListener('click', function () { startScene(state.sceneIndex); });
  $('sound-btn').addEventListener('click', function () {
    $('sound-btn').textContent = audio.toggleMute() ? 'Sound off' : 'Sound on';
  });
  $('overlay-replay').addEventListener('click', function () { startScene(state.sceneIndex); });
  $('overlay-next').addEventListener('click', function () {
    if (!state.completed[scene().id]) { startScene(state.sceneIndex); return; }
    startScene((state.sceneIndex + 1) % SCENES.length);
  });

  setInterval(function () {
    if (!state.playing) return;
    state.secondsLeft -= 0.25;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      audio.tick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishScene(false);
    }
    syncHud();
  }, 250);

  // Screenshot staging: ?shot=<scene-id>&found=<n>&hint=1 freezes a mid-hunt moment —
  // several differences ringed, several still hiding, the counter mid-count.
  function stageShot() {
    const params = new URLSearchParams(location.search);
    const shot = params.get('shot');
    if (!shot) return false;
    const index = SCENES.findIndex(function (sc) { return sc.id === shot; });
    if (index < 0) return false;
    startScene(index);
    const want = Math.min(Number(params.get('found') || 3), scene().diffs.length - 2);
    for (let i = 0; i < want; i++) {
      const diff = scene().diffs[i];
      state.found.add(diff.id);
      state.foundOrder.push(diff.id);
      state.foundAt[diff.id] = performance.now() - 1000;
    }
    state.streak = want;
    state.score = want * 100 + 60;
    state.secondsLeft = scene().time - 47;
    if (params.get('hint') === '1') {
      const hidden = scene().diffs[want];
      state.hintId = hidden.id;
      state.hintUntil = performance.now() + 60000;
      state.hintsLeft = 2;
    }
    state.playing = false;
    setMessage('Found it — ' + scene().diffs[want - 1].label + '. ' + remaining() + ' still hiding.', 'good');
    syncHud();
    return true;
  }

  if (!stageShot()) startScene(0);
  requestAnimationFrame(frame);

  // Playtest hook: lets an automated check read state and click exact differences.
  window.__twinLanterns = {
    state: state,
    scenes: SCENES,
    startScene: startScene,
    markAt: markAt,
    useHint: useHint,
  };
})();
