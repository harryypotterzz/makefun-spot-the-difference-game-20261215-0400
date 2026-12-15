// Tiny WebAudio chimes, synthesized live so the game ships no sound files.
(function () {
  'use strict';
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, at, dur, type, gain) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const start = ac.currentTime + at;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain || 0.16, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  window.TwinLanternsAudio = {
    found: function (streak) {
      const base = 620 + Math.min(streak, 8) * 45;
      tone(base, 0, 0.22, 'sine', 0.18);
      tone(base * 1.5, 0.07, 0.28, 'sine', 0.14);
    },
    wrong: function () { tone(160, 0, 0.25, 'triangle', 0.16); tone(118, 0.05, 0.3, 'triangle', 0.12); },
    hint: function () { tone(880, 0, 0.18, 'sine', 0.1); tone(1174, 0.1, 0.22, 'sine', 0.09); },
    tick: function () { tone(1046, 0, 0.07, 'square', 0.045); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.11, 0.4, 'sine', 0.16); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, i * 0.16, 0.4, 'triangle', 0.14); }); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
  };
})();
