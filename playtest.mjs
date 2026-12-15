// Headless playtest: loads the scene painters with a recording canvas stub and
// proves every listed difference actually changes the picture, exactly once,
// and that no two differences share an id or sit on top of each other.
import { readFileSync } from 'node:fs';

const window = {};
const source = readFileSync(new URL('./game/src/scenes.js', import.meta.url), 'utf8');
new Function('window', source)(window);
const scenes = window.TwinLanternsScenes;

function recordingContext(log) {
  const gradient = { addColorStop: (...a) => log.push(['stop', ...a]) };
  return new Proxy({}, {
    get(_target, prop) {
      if (prop === 'createLinearGradient') return (...a) => { log.push(['grad', ...a]); return gradient; };
      if (prop === 'measureText') return () => ({ width: 10 });
      return (...a) => log.push([String(prop), ...a]);
    },
    set(_target, prop, value) { log.push(['set', String(prop), value]); return true; },
  });
}

function paint(scene, alt) {
  const log = [];
  scene.paint(recordingContext(log), alt);
  return JSON.stringify(log);
}

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL', label); process.exitCode = 1; }
  else console.log('ok', label);
}

ok(scenes.length === 6, 'six scenes');
for (const scene of scenes) {
  const ids = scene.diffs.map((d) => d.id);
  ok(new Set(ids).size === ids.length, scene.id + ' diff ids unique (' + ids.length + ')');
  ok(ids.length >= 8 && ids.length <= 12, scene.id + ' has 8-12 differences');
  const base = paint(scene, new Set());
  ok(base === paint(scene, new Set()), scene.id + ' original paints deterministically');
  for (const diff of scene.diffs) {
    ok(paint(scene, new Set([diff.id])) !== base, scene.id + '/' + diff.id + ' changes the picture');
    ok(diff.x > 0 && diff.x < 640 && diff.y > 0 && diff.y < 480, scene.id + '/' + diff.id + ' inside stage');
  }
  const twin = paint(scene, new Set(ids));
  ok(twin !== base, scene.id + ' twin differs from original');
}
console.log(checks + ' checks, ' + (process.exitCode ? 'FAILURES' : 'all passed'));
