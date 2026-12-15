// Twin Lanterns — scene painters. Every picture is drawn from code on a 640x480 stage.
// A painter receives `alt`, the set of difference ids that are switched on in the twin
// panel; the original panel is painted with an empty set, so the two pictures can only
// differ where a listed difference says they do.
(function () {
  'use strict';

  function sky(g, top, bottom) {
    const grad = g.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, 640, 480);
  }
  function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
  function circ(g, x, y, r, fill) {
    g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function ell(g, x, y, rx, ry, fill, rot) {
    g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); g.fill();
  }
  function poly(g, pts, fill) {
    g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fill();
  }
  function line(g, x1, y1, x2, y2, stroke, width) {
    g.strokeStyle = stroke; g.lineWidth = width || 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  function ring(g, x, y, r, stroke, width) {
    g.strokeStyle = stroke; g.lineWidth = width || 3;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }
  function cloud(g, x, y, s, fill) {
    ell(g, x, y, 42 * s, 17 * s, fill);
    ell(g, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
    ell(g, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill);
    ell(g, x + 2 * s, y - 12 * s, 26 * s, 15 * s, fill);
  }
  function gull(g, x, y, s, stroke) {
    g.strokeStyle = stroke; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); g.stroke();
    g.beginPath(); g.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); g.stroke();
  }
  function star(g, x, y, r, fill) {
    g.fillStyle = fill; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const d = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }
  function tree(g, x, y, s, leaf, trunk) {
    rect(g, x - 5 * s, y - 46 * s, 10 * s, 48 * s, trunk || '#6b4632');
    circ(g, x, y - 78 * s, 34 * s, leaf);
    circ(g, x - 28 * s, y - 56 * s, 24 * s, leaf);
    circ(g, x + 28 * s, y - 56 * s, 24 * s, leaf);
  }
  function pine(g, x, y, s, leaf) {
    rect(g, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#5a3d2b');
    poly(g, [[x, y - 118 * s], [x - 30 * s, y - 58 * s], [x + 30 * s, y - 58 * s]], leaf);
    poly(g, [[x, y - 92 * s], [x - 36 * s, y - 28 * s], [x + 36 * s, y - 28 * s]], leaf);
    poly(g, [[x, y - 64 * s], [x - 42 * s, y - 2 * s], [x + 42 * s, y - 2 * s]], leaf);
  }
  function lantern(g, x, y, body, glow) {
    if (glow) circ(g, x, y, 30, 'rgba(255,196,86,0.28)');
    ell(g, x, y, 17, 21, body);
    rect(g, x - 9, y - 25, 18, 6, '#3d2c4e');
    rect(g, x - 9, y + 19, 18, 6, '#3d2c4e');
    line(g, x, y + 25, x, y + 38, '#ffd166', 3);
    circ(g, x, y + 41, 4, '#ffd166');
  }
  function fish(g, x, y, s, body, fin, flip) {
    const d = flip ? -1 : 1;
    ell(g, x, y, 30 * s, 15 * s, body);
    poly(g, [[x - 26 * s * d, y], [x - 48 * s * d, y - 17 * s], [x - 48 * s * d, y + 17 * s]], fin);
    poly(g, [[x - 2 * s, y - 13 * s], [x + 10 * s, y - 26 * s], [x + 16 * s, y - 11 * s]], fin);
    circ(g, x + 17 * s * d, y - 4 * s, 3.4 * s, '#10222e');
    g.strokeStyle = 'rgba(16,34,46,0.35)'; g.lineWidth = 2.4 * s;
    g.beginPath(); g.arc(x + 6 * s * d, y, 11 * s, -1.1, 1.1, d < 0); g.stroke();
  }
  function bookRow(g, x, y, widths, colors, h) {
    let cx = x;
    for (let i = 0; i < widths.length; i++) {
      rect(g, cx, y - h, widths[i], h, colors[i % colors.length]);
      rect(g, cx + 3, y - h + 8, widths[i] - 6, 4, 'rgba(255,240,200,0.75)');
      cx += widths[i] + 3;
    }
    return cx;
  }

  // ---------------------------------------------------------------- Harbor Dawn
  function paintHarbor(g, alt) {
    sky(g, '#2e4a7a', '#f6b17a');
    circ(g, 512, 96, 44, 'rgba(255,214,140,0.35)');
    circ(g, 512, 96, 32, '#ffd98a');
    cloud(g, 120, 70, 1, 'rgba(255,226,200,0.9)');
    cloud(g, 330, 52, 0.75, 'rgba(255,214,190,0.8)');
    if (!alt.has('cloud')) cloud(g, 452, 150, 0.65, 'rgba(255,226,200,0.85)');
    gull(g, 210, 118, 1, '#27405f');
    gull(g, 268, 92, 0.8, '#27405f');
    if (!alt.has('gull')) gull(g, 150, 150, 0.9, '#27405f');
    // distant headland + sea
    poly(g, [[0, 268], [150, 222], [300, 262], [300, 480], [0, 480]], '#3c5a78');
    rect(g, 0, 292, 640, 188, '#2b6f8e');
    rect(g, 0, 292, 640, 10, '#3f93ad');
    for (let i = 0; i < 26; i++) {
      const x = (i * 97) % 620 + 8, y = 316 + ((i * 53) % 140);
      line(g, x, y, x + 26, y, 'rgba(255,220,170,0.5)', 3);
    }
    ell(g, 512, 330, 60, 8, 'rgba(255,205,130,0.55)');
    ell(g, 512, 356, 44, 6, 'rgba(255,205,130,0.4)');
    // lighthouse on the rocks
    poly(g, [[58, 392], [96, 330], [168, 330], [206, 392], [220, 430], [44, 430]], '#4a4a5e');
    poly(g, [[96, 332], [112, 168], [152, 168], [168, 332]], '#f4ead8');
    const stripe = alt.has('stripe') ? '#2e8b8b' : '#d64545';
    poly(g, [[104, 268], [160, 268], [164, 306], [100, 306]], stripe);
    poly(g, [[109, 202], [155, 202], [158, 234], [106, 234]], stripe);
    rect(g, 104, 146, 56, 24, '#33415c');
    rect(g, alt.has('lamp') ? 118 : 118, 150, 28, 16, alt.has('lamp') ? '#5a6a86' : '#ffe28a');
    poly(g, [[98, 146], [132, 116], [166, 146]], '#26324a');
    if (!alt.has('flag')) {
      line(g, 132, 116, 132, 92, '#26324a', 3);
      poly(g, [[132, 92], [158, 99], [132, 107]], '#ffd166');
    }
    rect(g, 122, 310, 20, 30, '#33415c');
    // fishing boat
    const sail = alt.has('sail') ? '#7ac7a5' : '#fff3d6';
    line(g, 392, 300, 392, 196, '#5a3d2b', 5);
    poly(g, [[398, 202], [398, 292], [452, 292]], sail);
    poly(g, [[386, 214], [386, 292], [344, 292]], alt.has('sail') ? '#fff3d6' : '#f2c14e');
    poly(g, [[330, 300], [466, 300], [438, 336], [356, 336]], '#8a4b32');
    rect(g, 330, 292, 136, 10, '#6e3a26');
    circ(g, 376, 316, 7, '#ffd166'); circ(g, 404, 316, 7, '#ffd166'); circ(g, 432, 316, 7, '#ffd166');
    // buoy + crates on the quay
    ell(g, 588, 404, 30, 9, 'rgba(255,255,255,0.35)');
    poly(g, [[572, 404], [588, 366], [604, 404]], alt.has('buoy') ? '#3f7fbf' : '#e05252');
    rect(g, 580, 384, 16, 8, '#ffffff');
    circ(g, 588, 362, 6, '#ffd166');
    rect(g, 0, 430, 640, 50, '#5d4a3a');
    rect(g, 0, 430, 640, 8, '#77604a');
    const crates = alt.has('crates') ? 2 : 3;
    for (let i = 0; i < crates; i++) {
      const x = 408 + i * 52;
      rect(g, x, 392, 46, 40, '#a9764f');
      line(g, x, 392, x + 46, 432, '#7d5636', 4);
      line(g, x + 46, 392, x, 432, '#7d5636', 4);
    }
    rect(g, 238, 398, 40, 34, '#8a5f3d');
    circ(g, 258, 392, 15, '#d9a05b');
    lantern(g, 300, 404, '#e05252', true);
  }

  // ---------------------------------------------------------------- Night Market
  function paintMarket(g, alt) {
    sky(g, '#1d2440', '#4a2f5e');
    circ(g, 556, 74, 30, '#f7ead2');
    circ(g, alt.has('moon') ? 570 : 542, 64, 26, '#232c4c');
    const stars = [[60, 50], [140, 88], [230, 40], [320, 76], [410, 44], [90, 140], [470, 120], [270, 120]];
    for (const s of stars) star(g, s[0], s[1], 6, '#ffe9b0');
    if (!alt.has('star')) star(g, 368, 140, 8, '#ffd166');
    // rooftops
    poly(g, [[0, 210], [90, 150], [190, 210], [190, 480], [0, 480]], '#2c3358');
    poly(g, [[430, 220], [540, 158], [640, 220], [640, 480], [430, 480]], '#2c3358');
    rect(g, 180, 196, 280, 284, '#353d66');
    poly(g, [[164, 200], [320, 128], [476, 200]], '#232a4a');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const lit = (r * 4 + c) % 3 !== 1;
      rect(g, 206 + c * 62, 224 + r * 58, 34, 40, lit ? '#ffd98a' : '#454f7d');
      line(g, 223 + c * 62, 224 + r * 58, 223 + c * 62, 264 + r * 58, '#2c3358', 3);
    }
    if (alt.has('window')) rect(g, 330, 282, 34, 40, '#454f7d');
    // string lights
    for (let i = 0; i <= 10; i++) {
      const x = 30 + i * 58, y = 196 + Math.sin(i / 10 * Math.PI) * 34;
      if (i < 10) line(g, x, y, x + 58, 196 + Math.sin((i + 1) / 10 * Math.PI) * 34, '#141a30', 2);
      if (!(alt.has('bulb') && i === 5)) circ(g, x, y + 8, 6, i % 2 ? '#ffd166' : '#ff9d76');
    }
    // stalls
    function stall(x, awning, goods) {
      rect(g, x, 356, 170, 84, '#5d4037');
      rect(g, x - 8, 348, 186, 14, '#7a5540');
      poly(g, [[x - 14, 300], [x + 85, 262], [x + 184, 300], [x + 184, 322], [x - 14, 322]], awning);
      for (let i = 0; i < 6; i++) rect(g, x - 14 + i * 33, 306, 16, 16, 'rgba(255,255,255,0.55)');
      line(g, x + 8, 322, x + 8, 356, '#3d2c22', 6);
      line(g, x + 162, 322, x + 162, 356, '#3d2c22', 6);
      goods(x);
    }
    stall(36, alt.has('awning') ? '#3f7fbf' : '#c94f6d', (x) => {
      for (let i = 0; i < 5; i++) circ(g, x + 28 + i * 30, 336, 13, ['#f2a541', '#e05252', '#f2d16b'][i % 3]);
      for (let i = 0; i < 4; i++) circ(g, x + 42 + i * 30, 320, 11, ['#e05252', '#f2d16b', '#f2a541'][i % 3]);
    });
    stall(434, '#2e8b8b', (x) => {
      const jars = alt.has('jars') ? 3 : 4;
      for (let i = 0; i < jars; i++) {
        rect(g, x + 22 + i * 38, 306, 26, 42, ['#ffd166', '#ff9d76', '#a5d6a7', '#90caf9'][i]);
        rect(g, x + 26 + i * 38, 298, 18, 9, '#3d2c4e');
      }
    });
    // centre lantern pole + cat
    line(g, 320, 470, 320, 300, '#241d33', 7);
    lantern(g, 320, 282, alt.has('lantern') ? '#7ac7a5' : '#e05252', true);
    lantern(g, 272, 330, '#f2a541', true);
    if (!alt.has('lantern2')) lantern(g, 368, 330, '#c94f6d', true);
    rect(g, 0, 440, 640, 40, '#241d33');
    for (let i = 0; i < 12; i++) ell(g, 30 + i * 54, 458, 22, 7, '#332a47');
    const catX = alt.has('cat') ? 238 : 408;
    ell(g, catX, 428, 26, 15, '#191423');
    circ(g, catX + 24, 416, 13, '#191423');
    poly(g, [[catX + 14, 408], [catX + 18, 394], [catX + 24, 406]], '#191423');
    poly(g, [[catX + 26, 406], [catX + 34, 394], [catX + 36, 408]], '#191423');
    circ(g, catX + 20, 415, 2.6, '#ffd166'); circ(g, catX + 29, 415, 2.6, '#ffd166');
    g.strokeStyle = '#191423'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(catX - 24, 428); g.quadraticCurveTo(catX - 44, 404, catX - 34, 388); g.stroke();
  }

  // ---------------------------------------------------------------- Coral Reef
  function paintReef(g, alt) {
    sky(g, '#0d5e7a', '#083a52');
    for (let i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(190,240,255,0.10)';
      poly(g, [[90 + i * 120, 0], [140 + i * 120, 0], [90 + i * 120, 480], [20 + i * 120, 480]], 'rgba(190,240,255,0.08)');
    }
    ell(g, 320, 492, 380, 66, '#d9c08a');
    ell(g, 120, 478, 150, 40, '#cbb27c');
    // coral fans and branches
    function branch(x, y, s, color) {
      g.strokeStyle = color; g.lineCap = 'round';
      const limbs = [[0, -70], [-34, -52], [34, -52], [-52, -26], [52, -26], [-18, -84], [20, -88]];
      for (const l of limbs) { g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l[0] * s * 0.5, y + l[1] * s * 0.6, x + l[0] * s, y + l[1] * s); g.stroke(); }
    }
    branch(96, 452, 1, alt.has('coral') ? '#b388ff' : '#ff7d6b');
    branch(556, 458, 0.9, '#ff9d76');
    branch(300, 466, 0.65, '#f2a0c0');
    for (let i = 0; i < 7; i++) ell(g, 180 + i * 16, 448 - (i % 3) * 8, 10, 20, '#7ac7a5');
    for (let i = 0; i < 6; i++) ell(g, 452 + i * 15, 452 - (i % 2) * 9, 9, 18, '#5aa469');
    star(g, 210, 452, 20, alt.has('starfish') ? '#7ac7a5' : '#f2a541');
    if (!alt.has('shell')) {
      ell(g, 404, 456, 22, 15, '#f6d7e0');
      for (let i = -2; i <= 2; i++) line(g, 404, 466, 404 + i * 9, 444, '#d89bb0', 3);
    }
    // turtle
    const tx = alt.has('turtle') ? 452 : 420, ty = 150;
    ell(g, tx, ty, 58, 38, '#4e8d6b');
    ell(g, tx, ty - 4, 44, 28, '#6fae86');
    poly(g, [[tx, ty - 30], [tx + 22, ty - 12], [tx + 14, ty + 12], [tx - 14, ty + 12], [tx - 22, ty - 12]], '#4e8d6b');
    circ(g, tx + 66, ty - 8, 15, '#7fb894');
    circ(g, tx + 71, ty - 12, 3, '#10222e');
    ell(g, tx - 38, ty + 34, 22, 10, '#7fb894', 0.7);
    ell(g, tx + 40, ty + 34, 22, 10, '#7fb894', -0.7);
    // fish school
    fish(g, 150, 140, 1, '#f2a541', '#e05252', false);
    fish(g, 230, 196, 0.8, '#ffd166', '#f2a541', false);
    fish(g, 120, 240, 0.7, '#90caf9', '#3f7fbf', false);
    if (!alt.has('fish')) fish(g, 300, 110, 0.75, '#f2a0c0', '#c94f6d', false);
    fish(g, 520, 268, 0.9, '#a5d6a7', '#2e8b8b', true);
    fish(g, 430, 322, 0.65, '#ffd166', '#e05252', true);
    // jellyfish + bubbles
    const jx = 566, jy = 96;
    g.fillStyle = alt.has('jelly') ? 'rgba(144,202,249,0.9)' : 'rgba(242,160,192,0.9)';
    g.beginPath(); g.arc(jx, jy, 30, Math.PI, 0); g.closePath(); g.fill();
    g.strokeStyle = alt.has('jelly') ? '#90caf9' : '#f2a0c0'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(jx + i * 12, jy + 2);
      g.quadraticCurveTo(jx + i * 12 + 8, jy + 30, jx + i * 12 - 4, jy + 58); g.stroke();
    }
    const bubbles = [[70, 90, 7], [96, 60, 5], [330, 210, 6], [356, 176, 4], [500, 380, 6], [180, 330, 5]];
    for (const b of bubbles) { ring(g, b[0], b[1], b[2], 'rgba(220,245,255,0.8)', 2); }
    if (!alt.has('bubbles')) { ring(g, 262, 300, 8, 'rgba(220,245,255,0.85)', 2); ring(g, 282, 272, 5, 'rgba(220,245,255,0.85)', 2); }
    // treasure chest
    rect(g, 238, 404, 74, 44, '#7a4a2b');
    g.fillStyle = '#8a5a35'; g.beginPath(); g.arc(275, 404, 37, Math.PI, 0); g.closePath(); g.fill();
    rect(g, 268, 392, 14, 56, '#c9a227');
    circ(g, 275, 420, 8, alt.has('lock') ? '#90caf9' : '#ffd166');
  }

  // ---------------------------------------------------------------- Mountain Cabin
  function paintCabin(g, alt) {
    sky(g, '#7fb2d9', '#dceef7');
    circ(g, 84, 76, 30, '#fff3c4');
    cloud(g, 300, 66, 0.9, 'rgba(255,255,255,0.95)');
    if (!alt.has('cloud')) cloud(g, 520, 104, 0.8, 'rgba(255,255,255,0.9)');
    poly(g, [[-20, 320], [170, 120], [360, 320]], '#5b7a99');
    poly(g, [[170, 120], [216, 176], [190, 186], [168, 164], [146, 188], [124, 174]], '#ffffff');
    poly(g, [[250, 330], [470, 96], [680, 330]], '#4a6a8a');
    poly(g, [[470, 96], [528, 162], [496, 176], [468, 148], [440, 178], [412, 160]], '#ffffff');
    if (alt.has('peak')) poly(g, [[470, 96], [500, 132], [440, 132]], '#d7e6f2');
    rect(g, 0, 330, 640, 150, '#eef6fb');
    ell(g, 140, 420, 220, 60, '#e2eff8');
    ell(g, 520, 440, 220, 54, '#e2eff8');
    pine(g, 66, 404, 1.15, '#2f6b4f');
    pine(g, 130, 428, 0.9, '#35795a');
    pine(g, 572, 410, 1.1, '#2f6b4f');
    if (!alt.has('pine')) pine(g, 508, 438, 0.85, '#35795a');
    // cabin
    rect(g, 232, 300, 196, 128, '#8a5f3d');
    for (let i = 0; i < 5; i++) line(g, 232, 326 + i * 24, 428, 326 + i * 24, '#75502f', 4);
    poly(g, [[210, 304], [330, 216], [450, 304]], alt.has('roof') ? '#3f7fbf' : '#a33b3b');
    poly(g, [[210, 304], [330, 216], [450, 304], [428, 304], [330, 234], [232, 304]], 'rgba(255,255,255,0.85)');
    rect(g, 384, 232, 30, 52, '#6e6e7a');
    if (!alt.has('smoke')) {
      circ(g, 400, 214, 13, 'rgba(255,255,255,0.9)');
      circ(g, 414, 192, 17, 'rgba(255,255,255,0.8)');
      circ(g, 434, 166, 21, 'rgba(255,255,255,0.65)');
    }
    rect(g, 306, 348, 48, 80, '#5d4037');
    circ(g, 344, 390, alt.has('knob') ? 7 : 4, '#ffd166');
    if (!alt.has('wreath')) {
      ring(g, 330, 372, 15, '#2f6b4f', 8);
      circ(g, 318, 362, 4, '#e05252'); circ(g, 342, 362, 4, '#e05252'); circ(g, 330, 386, 4, '#e05252');
    }
    rect(g, 252, 330, 38, 38, alt.has('window') ? '#9db8cc' : '#ffe28a');
    line(g, 271, 330, 271, 368, '#5d4037', 4); line(g, 252, 349, 290, 349, '#5d4037', 4);
    rect(g, 372, 330, 38, 38, '#ffe28a');
    line(g, 391, 330, 391, 368, '#5d4037', 4); line(g, 372, 349, 410, 349, '#5d4037', 4);
    // snowman + sled + footprints
    circ(g, 512, 420, 30, '#ffffff'); circ(g, 512, 374, 21, '#ffffff'); circ(g, 512, 340, 15, '#ffffff');
    circ(g, 507, 336, 2.6, '#26324a'); circ(g, 517, 336, 2.6, '#26324a');
    poly(g, [[512, 340], [534, 345], [512, 348]], '#f27d26');
    rect(g, 494, 354, 36, 10, alt.has('scarf') ? '#3f7fbf' : '#c94f6d');
    rect(g, 518, 362, 11, 26, alt.has('scarf') ? '#3f7fbf' : '#c94f6d');
    line(g, 494, 376, 458, 352, '#6b4632', 5);
    line(g, 530, 376, 562, 350, '#6b4632', 5);
    const sledY = alt.has('sled') ? 452 : 440;
    rect(g, 150, sledY, 84, 10, '#c94f6d');
    line(g, 156, sledY + 16, 240, sledY + 16, '#8a5f3d', 5);
    line(g, 166, sledY + 10, 166, sledY + 16, '#8a5f3d', 5);
    line(g, 222, sledY + 10, 222, sledY + 16, '#8a5f3d', 5);
    for (let i = 0; i < 6; i++) ell(g, 300 + i * 22, 452 + (i % 2) * 10, 8, 4, '#c9dcea', 0.4);
    if (alt.has('prints')) ell(g, 432, 462, 8, 4, '#c9dcea', 0.4);
  }

  // ---------------------------------------------------------------- The Library
  function paintLibrary(g, alt) {
    sky(g, '#3a2c4e', '#241a33');
    rect(g, 0, 400, 640, 80, '#4a3428');
    for (let i = 0; i < 8; i++) line(g, i * 84, 400, i * 84 - 30, 480, '#3a281e', 4);
    ell(g, 320, 448, 210, 30, alt.has('rug') ? '#2e6b6b' : '#7a2e3f');
    ell(g, 320, 448, 168, 21, 'rgba(255,220,170,0.25)');
    // arched window with moon
    g.fillStyle = '#1d2a4a';
    g.beginPath(); g.moveTo(262, 300); g.lineTo(262, 130); g.arc(320, 130, 58, Math.PI, 0); g.lineTo(378, 300); g.closePath(); g.fill();
    circ(g, 346, 118, 20, '#f7ead2');
    if (alt.has('moon')) circ(g, 356, 110, 17, '#1d2a4a');
    star(g, 292, 104, 6, '#ffe9b0'); star(g, 306, 168, 5, '#ffe9b0'); star(g, 352, 196, 5, '#ffe9b0');
    if (!alt.has('star')) star(g, 282, 214, 7, '#ffd166');
    g.strokeStyle = '#6b4a2f'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(262, 300); g.lineTo(262, 130); g.arc(320, 130, 58, Math.PI, 0); g.lineTo(378, 300); g.stroke();
    line(g, 320, 74, 320, 300, '#6b4a2f', 6);
    line(g, 262, 210, 378, 210, '#6b4a2f', 6);
    // shelves
    function shelf(x, rows) {
      rect(g, x, 84, 196, 316, '#5d4037');
      rect(g, x + 10, 94, 176, 296, '#4a3226');
      rows(x);
      for (let i = 0; i < 4; i++) rect(g, x + 6, 162 + i * 74, 184, 9, '#6e4c34');
    }
    const palette = ['#c94f6d', '#2e8b8b', '#f2a541', '#3f7fbf', '#7a5aa0', '#5aa469'];
    shelf(28, (x) => {
      bookRow(g, x + 18, 162, [20, 16, 24, 18, 22, 16, 20], palette, 58);
      bookRow(g, x + 18, 236, [18, 22, 16, 24, 18, 20], palette.slice(2), 58);
      if (alt.has('globe')) { circ(g, x + 148, 206, 24, '#7ac7a5'); ell(g, x + 140, 198, 12, 8, '#3f7fbf'); }
      else { circ(g, x + 148, 206, 24, '#90caf9'); ell(g, x + 140, 198, 12, 8, '#5aa469'); ell(g, x + 158, 214, 9, 6, '#5aa469'); }
      rect(g, x + 140, 230, 16, 6, '#c9a227');
      bookRow(g, x + 18, 310, [22, 18, 20, 16, 24, 18], palette.slice(1), 58);
      const lean = alt.has('lean') ? 0 : 0.28;
      g.save(); g.translate(x + 150, 384); g.rotate(lean);
      rect(g, -11, -58, 22, 58, '#c94f6d'); rect(g, -8, -50, 16, 4, 'rgba(255,240,200,0.8)');
      g.restore();
      bookRow(g, x + 18, 384, [20, 24, 18, 22, 16], palette.slice(3), 58);
    });
    shelf(416, (x) => {
      bookRow(g, x + 18, 162, [22, 18, 20, 24, 16, 20], palette.slice(1), 58);
      if (!alt.has('plant')) {
        poly(g, [[x + 132, 236], [x + 140, 208], [x + 164, 208], [x + 172, 236]], '#c96f4a');
        for (let i = -2; i <= 2; i++) ell(g, x + 152 + i * 11, 192 - Math.abs(i) * -4, 8, 20, '#5aa469', i * 0.35);
      }
      bookRow(g, x + 18, 236, [18, 20, 16, 22], palette.slice(4), 58);
      bookRow(g, x + 18, 310, [24, 16, 20, 18, 22, 18], palette, 58);
      const clockH = alt.has('clock') ? -0.9 : 0.7;
      circ(g, x + 152, 356, 26, '#f4ead8'); ring(g, x + 152, 356, 26, '#c9a227', 5);
      line(g, x + 152, 356, x + 152, 338, '#33415c', 4);
      line(g, x + 152, 356, x + 152 + Math.sin(clockH) * 15, 356 - Math.cos(clockH) * 15, '#33415c', 4);
      bookRow(g, x + 18, 384, [20, 18, 24, 20, 16], palette.slice(2), 58);
    });
    // reading chair, lamp, cat, teapot table
    ell(g, 320, 392, 62, 20, 'rgba(0,0,0,0.3)');
    rect(g, 272, 300, 96, 84, alt.has('chair') ? '#2e6b6b' : '#8a3b4f');
    ell(g, 320, 300, 52, 26, alt.has('chair') ? '#35797a' : '#9c465e');
    rect(g, 258, 336, 26, 52, alt.has('chair') ? '#2e6b6b' : '#8a3b4f');
    rect(g, 356, 336, 26, 52, alt.has('chair') ? '#2e6b6b' : '#8a3b4f');
    rect(g, 288, 340, 64, 34, '#f2d8a7');
    if (!alt.has('book')) {
      poly(g, [[292, 352], [320, 344], [320, 368], [292, 374]], '#fff8e7');
      poly(g, [[348, 352], [320, 344], [320, 368], [348, 374]], '#f7ead2');
      line(g, 320, 344, 320, 368, '#c9a227', 3);
    }
    line(g, 452, 428, 452, 322, '#33415c', 6);
    poly(g, [[424, 322], [438, 282], [466, 282], [480, 322]], alt.has('shade') ? '#90caf9' : '#ffd166');
    circ(g, 452, 322, 34, 'rgba(255,214,140,0.22)');
    rect(g, 150, 392, 74, 10, '#5d4037');
    line(g, 160, 402, 160, 436, '#5d4037', 6); line(g, 214, 402, 214, 436, '#5d4037', 6);
    ell(g, 182, 378, 22, 16, '#2e8b8b');
    poly(g, [[200, 372], [218, 364], [202, 384]], '#2e8b8b');
    circ(g, 182, 360, 6, '#2e8b8b');
    if (!alt.has('cup')) { rect(g, 206, 382, 18, 12, '#f4ead8'); ring(g, 228, 388, 6, '#f4ead8', 3); }
    const catX = alt.has('cat') ? 512 : 120;
    ell(g, catX, 448, 30, 14, '#2b2135');
    circ(g, catX + 26, 438, 13, '#2b2135');
    poly(g, [[catX + 16, 430], [catX + 20, 416], [catX + 26, 428]], '#2b2135');
    poly(g, [[catX + 28, 428], [catX + 36, 416], [catX + 38, 430]], '#2b2135');
    line(g, catX + 18, 438, catX + 24, 438, '#ffd166', 3);
  }

  // ---------------------------------------------------------------- Garden Tea
  function paintGarden(g, alt) {
    sky(g, '#aee3f5', '#e8f9e3');
    circ(g, 566, 70, 34, '#ffd94d');
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(g, 566 + Math.cos(a) * 44, 70 + Math.sin(a) * 44, 566 + Math.cos(a) * 58, 70 + Math.sin(a) * 58, '#f2b63c', 5);
    }
    cloud(g, 130, 66, 0.9, 'rgba(255,255,255,0.95)');
    if (!alt.has('cloud')) cloud(g, 360, 52, 0.7, 'rgba(255,255,255,0.9)');
    ell(g, 90, 360, 260, 130, '#8fce7a');
    ell(g, 560, 370, 260, 140, '#7cc46a');
    rect(g, 0, 392, 640, 88, '#6db85c');
    tree(g, 84, 372, 1.25, '#4e9b47');
    tree(g, 566, 380, 1.1, alt.has('tree') ? '#7ac74f' : '#4e9b47');
    if (!alt.has('apples')) {
      circ(g, 62, 282, 8, '#e05252'); circ(g, 104, 262, 8, '#e05252'); circ(g, 84, 306, 8, '#e05252');
    }
    circ(g, 548, 300, 8, '#e05252'); circ(g, 588, 282, 8, '#e05252');
    // fence
    for (let i = 0; i < 13; i++) {
      const x = 150 + i * 30;
      if (alt.has('fence') && i === 7) continue;
      rect(g, x, 318, 14, 62, '#f4ead8');
      poly(g, [[x, 318], [x + 7, 304], [x + 14, 318]], '#f4ead8');
    }
    rect(g, 146, 334, 392, 9, '#e3d3b8');
    rect(g, 146, 358, 392, 9, '#e3d3b8');
    // tea table
    ell(g, 320, 452, 150, 18, 'rgba(46,90,40,0.35)');
    rect(g, 196, 372, 248, 16, '#ffffff');
    poly(g, [[196, 388], [444, 388], [420, 428], [220, 428]], alt.has('cloth') ? '#a5d6f2' : '#f6c6d8');
    line(g, 320, 428, 320, 452, '#8a5f3d', 8);
    ell(g, 252, 356, 30, 22, '#c94f6d');
    poly(g, [[278, 348], [304, 338], [282, 364]], '#c94f6d');
    g.strokeStyle = '#c94f6d'; g.lineWidth = 7;
    g.beginPath(); g.arc(224, 356, 16, Math.PI * 0.6, Math.PI * 1.5); g.stroke();
    circ(g, 252, 332, 8, '#a33b57');
    function cup(x, fill) {
      rect(g, x, 356, 30, 18, '#ffffff');
      rect(g, x + 3, 359, 24, 6, fill);
      ring(g, x + 36, 365, 8, '#ffffff', 4);
      ell(g, x + 15, 378, 22, 5, '#e8eef2');
    }
    cup(196, '#8a5a35');
    if (!alt.has('cup')) cup(402, '#8a5a35');
    // cake stand
    line(g, 356, 372, 356, 330, '#c9a227', 5);
    ell(g, 356, 372, 46, 8, '#e8eef2');
    rect(g, 328, 304, 56, 26, alt.has('cake') ? '#7ac7a5' : '#f2a0c0');
    rect(g, 328, 304, 56, 9, '#ffffff');
    circ(g, 342, 298, 7, '#e05252'); circ(g, 370, 298, 7, '#e05252');
    if (!alt.has('candle')) { rect(g, 353, 278, 6, 22, '#ffd166'); ell(g, 356, 272, 5, 9, '#f27d26'); }
    // chairs, watering can, flowers, butterfly, birdhouse
    rect(g, 140, 360, 14, 76, '#7a9e57'); rect(g, 140, 392, 52, 12, '#7a9e57');
    rect(g, 486, 360, 14, 76, '#7a9e57'); rect(g, 448, 392, 52, 12, '#7a9e57');
    const canX = alt.has('can') ? 96 : 516;
    rect(g, canX, 420, 44, 32, '#3f7fbf');
    poly(g, [[canX + 44, 428], [canX + 70, 414], [canX + 74, 424], [canX + 44, 440]], '#3f7fbf');
    g.strokeStyle = '#3f7fbf'; g.lineWidth = 6;
    g.beginPath(); g.arc(canX + 22, 420, 18, Math.PI, 0); g.stroke();
    const flowerCols = ['#e05252', '#ffd166', '#c94f6d', '#ffffff', '#f27d26'];
    for (let i = 0; i < 22; i++) {
      const x = 24 + (i * 61) % 600, y = 430 + ((i * 37) % 40);
      line(g, x, y + 14, x, y, '#3f7d33', 3);
      circ(g, x, y - 4, 6, flowerCols[i % 5]);
      circ(g, x, y - 4, 2.4, '#fff3c4');
    }
    const bx = alt.has('butterfly') ? 452 : 196, by = 196;
    ell(g, bx - 14, by - 8, 16, 10, '#b388ff', -0.6);
    ell(g, bx + 14, by - 8, 16, 10, '#b388ff', 0.6);
    ell(g, bx - 11, by + 9, 12, 8, '#7a5aa0', 0.6);
    ell(g, bx + 11, by + 9, 12, 8, '#7a5aa0', -0.6);
    ell(g, bx, by, 5, 16, '#3d2c4e');
    line(g, 470, 380, 470, 262, '#8a5f3d', 7);
    rect(g, 440, 196, 60, 68, alt.has('birdhouse') ? '#2e8b8b' : '#f2a541');
    poly(g, [[432, 198], [470, 164], [508, 198]], '#a33b3b');
    circ(g, 470, 224, 13, '#3d2c22');
    line(g, 456, 246, 484, 246, '#8a5f3d', 5);
    if (!alt.has('bird')) {
      ell(g, 470, 236, 11, 9, '#90caf9');
      circ(g, 479, 229, 7, '#90caf9');
      poly(g, [[485, 229], [495, 232], [485, 235]], '#f27d26');
      circ(g, 481, 227, 2, '#10222e');
    }
  }

  const SCENES = [
    {
      id: 'harbor', name: 'Harbor Dawn', tagline: 'A lighthouse, one boat, and a sky that lies politely.',
      time: 150, paint: paintHarbor,
      diffs: [
        { id: 'stripe', x: 132, y: 255, r: 42, label: 'the lighthouse stripes changed colour' },
        { id: 'lamp', x: 132, y: 158, r: 30, label: 'the lamp went dark' },
        { id: 'flag', x: 145, y: 100, r: 30, label: 'the little flag vanished' },
        { id: 'sail', x: 398, y: 248, r: 52, label: 'the sails swapped colours' },
        { id: 'buoy', x: 588, y: 388, r: 36, label: 'the buoy turned blue' },
        { id: 'crates', x: 486, y: 412, r: 40, label: 'a crate is missing from the quay' },
        { id: 'gull', x: 150, y: 150, r: 34, label: 'one gull flew away' },
        { id: 'cloud', x: 452, y: 150, r: 44, label: 'a cloud drifted off' },
      ],
    },
    {
      id: 'market', name: 'Night Market', tagline: 'Lanterns, jars of jam, and a cat that will not sit still.',
      time: 165, paint: paintMarket,
      diffs: [
        { id: 'moon', x: 556, y: 72, r: 40, label: 'the moon changed phase' },
        { id: 'star', x: 368, y: 140, r: 30, label: 'a bright star blinked out' },
        { id: 'window', x: 347, y: 302, r: 32, label: 'one window went dark' },
        { id: 'bulb', x: 320, y: 238, r: 32, label: 'a string-light bulb is out' },
        { id: 'awning', x: 121, y: 296, r: 52, label: 'the fruit stall awning changed colour' },
        { id: 'jars', x: 570, y: 326, r: 40, label: 'a jam jar is missing' },
        { id: 'lantern', x: 320, y: 282, r: 36, label: 'the big lantern turned green' },
        { id: 'lantern2', x: 368, y: 330, r: 34, label: 'a side lantern vanished' },
        { id: 'cat', x: 408, y: 420, r: 48, label: 'the cat moved to the other stall' },
      ],
    },
    {
      id: 'reef', name: 'Coral Reef', tagline: 'A turtle commute and one very smug jellyfish.',
      time: 165, paint: paintReef,
      diffs: [
        { id: 'coral', x: 96, y: 400, r: 52, label: 'the coral turned purple' },
        { id: 'starfish', x: 210, y: 452, r: 32, label: 'the starfish changed colour' },
        { id: 'shell', x: 404, y: 454, r: 34, label: 'the shell is gone' },
        { id: 'turtle', x: 420, y: 150, r: 56, label: 'the turtle swam forward' },
        { id: 'fish', x: 300, y: 110, r: 42, label: 'a pink fish left the school' },
        { id: 'jelly', x: 566, y: 104, r: 42, label: 'the jellyfish turned blue' },
        { id: 'bubbles', x: 270, y: 288, r: 36, label: 'two bubbles popped' },
        { id: 'lock', x: 275, y: 420, r: 32, label: 'the chest lock changed colour' },
      ],
    },
    {
      id: 'cabin', name: 'Mountain Cabin', tagline: 'Snow, smoke, and a snowman with opinions.',
      time: 180, paint: paintCabin,
      diffs: [
        { id: 'cloud', x: 520, y: 104, r: 48, label: 'a cloud left the peak' },
        { id: 'peak', x: 470, y: 116, r: 42, label: 'the snowcap shrank' },
        { id: 'pine', x: 508, y: 398, r: 44, label: 'a pine tree is missing' },
        { id: 'roof', x: 330, y: 262, r: 56, label: 'the roof changed colour' },
        { id: 'smoke', x: 414, y: 188, r: 42, label: 'the chimney smoke stopped' },
        { id: 'window', x: 271, y: 349, r: 34, label: 'a cabin window went dark' },
        { id: 'wreath', x: 330, y: 372, r: 34, label: 'the door wreath vanished' },
        { id: 'knob', x: 344, y: 390, r: 28, label: 'the doorknob grew' },
        { id: 'scarf', x: 512, y: 368, r: 40, label: 'the snowman scarf changed colour' },
        { id: 'sled', x: 192, y: 448, r: 44, label: 'the sled slid downhill' },
        { id: 'prints', x: 432, y: 462, r: 32, label: 'an extra footprint appeared' },
      ],
    },
    {
      id: 'library', name: 'The Library', tagline: 'Moonlight, a leaning book, and a cat asleep on duty.',
      time: 195, paint: paintLibrary,
      diffs: [
        { id: 'moon', x: 346, y: 118, r: 36, label: 'the moon changed phase' },
        { id: 'star', x: 282, y: 214, r: 30, label: 'a star vanished from the window' },
        { id: 'globe', x: 176, y: 206, r: 38, label: 'the globe changed colours' },
        { id: 'lean', x: 178, y: 356, r: 40, label: 'the leaning book stood up straight' },
        { id: 'plant', x: 568, y: 206, r: 42, label: 'the shelf plant is gone' },
        { id: 'clock', x: 568, y: 356, r: 40, label: 'the clock hands moved' },
        { id: 'rug', x: 320, y: 448, r: 52, label: 'the rug changed colour' },
        { id: 'chair', x: 320, y: 342, r: 56, label: 'the armchair changed colour' },
        { id: 'book', x: 320, y: 358, r: 40, label: 'the open book closed and left' },
        { id: 'shade', x: 452, y: 302, r: 42, label: 'the lamp shade turned blue' },
        { id: 'cup', x: 215, y: 388, r: 30, label: 'the teacup is missing' },
        { id: 'cat', x: 120, y: 442, r: 48, label: 'the cat moved across the rug' },
      ],
    },
    {
      id: 'garden', name: 'Garden Tea', tagline: 'Cake, a birdhouse, and a butterfly with travel plans.',
      time: 195, paint: paintGarden,
      diffs: [
        { id: 'cloud', x: 360, y: 52, r: 44, label: 'a cloud drifted away' },
        { id: 'tree', x: 566, y: 318, r: 52, label: 'the right tree changed shade' },
        { id: 'apples', x: 84, y: 284, r: 44, label: 'the apples vanished' },
        { id: 'fence', x: 367, y: 340, r: 38, label: 'a fence picket is missing' },
        { id: 'cloth', x: 320, y: 406, r: 52, label: 'the tablecloth changed colour' },
        { id: 'cup', x: 418, y: 366, r: 36, label: 'a teacup is missing' },
        { id: 'cake', x: 356, y: 316, r: 42, label: 'the cake changed flavour colour' },
        { id: 'candle', x: 356, y: 286, r: 32, label: 'the candle is gone' },
        { id: 'can', x: 538, y: 434, r: 46, label: 'the watering can moved' },
        { id: 'butterfly', x: 196, y: 196, r: 42, label: 'the butterfly flew to the birdhouse' },
        { id: 'birdhouse', x: 470, y: 228, r: 46, label: 'the birdhouse changed colour' },
        { id: 'bird', x: 476, y: 234, r: 34, label: 'the bird left its house' },
      ],
    },
  ];

  window.TwinLanternsScenes = SCENES;
})();
