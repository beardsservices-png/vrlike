// Twin Lakes Low Ride — original G-funk groove for Minecraft Bedrock note blocks.
// Shared by the page (inlined by build.js) and by make-midi.js.
// One step = one note block + one 2-tick repeater = a 16th note at 75 BPM.
var NB = (function () {
  var NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function m(n) { var t = /^([A-G]#?)(-?\d)$/.exec(n); return 12 * (+t[2] + 1) + NOTE[t[1]]; }
  var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function name(n) { return NAMES[n % 12] + (Math.floor(n / 12) - 1); }

  // base = the pitch you hear at 0 clicks (always an F#). Rows run left to right as you face down the song.
  var ROWS = [
    { id: 'lead', name: 'Lead, high whine', block: 'clay', blockName: 'Clay', inst: 'Flute', base: 66, color: '#4fd1c5' },
    { id: 'lead2', name: 'Lead, low buzz', block: 'emerald_block', blockName: 'Emerald block', inst: 'Bit (square synth)', base: 54, color: '#3ee07a' },
    { id: 'k3', name: 'Keys, top note', block: 'glowstone', blockName: 'Glowstone', inst: 'Pling (electric piano)', base: 54, color: '#ffd166' },
    { id: 'k2', name: 'Keys, middle note', block: 'glowstone', blockName: 'Glowstone', inst: 'Pling (electric piano)', base: 54, color: '#f7b84b' },
    { id: 'k1', name: 'Keys, bottom note', block: 'glowstone', blockName: 'Glowstone', inst: 'Pling (electric piano)', base: 54, color: '#ee9b35' },
    { id: 'bass', name: 'Bass', block: 'oak_planks', blockName: 'Oak planks', inst: 'Bass', base: 30, color: '#ff6b9a' },
    { id: 'kick', name: 'Kick', block: 'stone', blockName: 'Stone', inst: 'Bass drum', base: 0, drum: 36, color: '#c8b6ff' },
    { id: 'snare', name: 'Snare', block: 'sand', blockName: 'Sand', inst: 'Snare', base: 0, drum: 38, color: '#e2d4ff' },
    { id: 'hat', name: 'Hi-hat', block: 'glass', blockName: 'Glass', inst: 'Click', base: 0, drum: 42, color: '#9aa6b8' }
  ];

  var CH = { Em7: ['G3', 'B3', 'D4'], Am7: ['G3', 'C4', 'E4'], Cmaj7: ['G3', 'B3', 'E4'], B7: ['F#3', 'A3', 'D#4'] };
  var PROG = ['Em7', 'Am7', 'Cmaj7', 'B7'];
  var BASS = [
    [[0, 'E2'], [3, 'E2'], [6, 'G2'], [8, 'E2'], [10, 'D2'], [11, 'E2'], [14, 'B1']],
    [[0, 'A1'], [3, 'A1'], [6, 'C2'], [8, 'A1'], [10, 'G1'], [11, 'A1'], [14, 'E2']],
    [[0, 'C2'], [3, 'C2'], [6, 'E2'], [8, 'C2'], [10, 'B1'], [11, 'C2'], [14, 'G1']],
    [[0, 'B1'], [3, 'B1'], [6, 'D#2'], [8, 'B1'], [10, 'A1'], [12, 'F#2'], [13, 'D#2'], [14, 'B1']]
  ];
  var KEYS = [[0, 6, 10], [0, 6, 10], [0, 6, 10], [0, 6, 10, 14]];
  var KICK = [[0, 7, 10], [0, 7, 10], [0, 7, 10], [0, 7, 10, 13]];
  var SNARE = [[4, 12], [4, 12], [4, 12], [4, 12, 14, 15]];
  function hat(b) { var a = [0, 2, 4, 6, 8, 10, 12, 14]; if (b % 2) a.push(15); return a; }
  // [step, note, length in steps, slide-up?]. Held notes re-hit every 2 steps in Minecraft.
  var LEAD = [
    [[0, 'B5', 6, 1], [6, 'D6', 2], [8, 'B5', 4], [12, 'A5', 4]],
    [[0, 'G5', 4], [4, 'A5', 2], [6, 'E5', 6], [12, 'G5', 2], [14, 'A5', 2]],
    [[0, 'G5', 6, 1], [6, 'B5', 2], [8, 'G5', 4], [12, 'E5', 4]],
    [[0, 'F#5', 4], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'A5', 4], [12, 'B5', 4, 1]]
  ];

  function section(withLead) {
    var mc = {}, daw = [];
    ROWS.forEach(function (r) { mc[r.id] = []; for (var i = 0; i < 64; i++) mc[r.id].push(null); });
    function put(id, s, n) { mc[id][s] = n; }
    for (var b = 0; b < 4; b++) {
      var o = b * 16, ch = CH[PROG[b]].map(m);
      KEYS[b].forEach(function (s, i, a) {
        var len = Math.min((i + 1 < a.length ? a[i + 1] : 16) - s, 6);
        ['k1', 'k2', 'k3'].forEach(function (id, j) { put(id, o + s, ch[j]); daw.push({ t: 'keys', s: o + s, len: len, n: ch[j] }); });
      });
      BASS[b].forEach(function (e, i, a) {
        var len = Math.min((i + 1 < a.length ? a[i + 1][0] : 16) - e[0], 3), n = m(e[1]);
        put('bass', o + e[0], n); daw.push({ t: 'bass', s: o + e[0], len: len, n: n });
      });
      [['kick', KICK[b], 36], ['snare', SNARE[b], 38], ['hat', hat(b), 42]].forEach(function (d) {
        d[1].forEach(function (s) { put(d[0], o + s, d[2]); daw.push({ t: 'drums', s: o + s, len: 1, n: d[2] }); });
      });
      if (withLead) LEAD[b].forEach(function (e) {
        var n = m(e[1]), start = o + e[0], end = start + e[2], a = start;
        if (e[3]) { // scoop up from a whole step below, like the whine sliding in
          put('lead', a, n - 2); put('lead2', a, n - 14);
          daw.push({ t: 'lead', s: a, len: 1, n: n - 2 }, { t: 'lead2', s: a, len: 1, n: n - 14 });
          a++;
        }
        for (var k = a; k < end; k += 2) put('lead', k, n);
        put('lead2', a, n - 12);
        daw.push({ t: 'lead', s: a, len: end - a, n: n }, { t: 'lead2', s: a, len: end - a, n: n - 12 });
      });
    }
    return { mc: mc, daw: daw };
  }

  var A = section(false), B = section(true);
  var ARR = ['A', 'B', 'A', 'B', 'B'];

  function clicks(row, n) { return row.drum ? 0 : n - row.base; }

  // ---- world geometry ----
  // cell c along the song (note blocks on even cells, repeaters on odd), lane l across (rows on even lanes, air gaps between).
  var DIRS = {
    east: { d: [1, 0], r: [0, 1], back: 'west' }, south: { d: [0, 1], r: [-1, 0], back: 'north' },
    west: { d: [-1, 0], r: [0, -1], back: 'east' }, north: { d: [0, -1], r: [1, 0], back: 'south' }
  };
  var OPP = { east: 'west', west: 'east', north: 'south', south: 'north' };
  var LANES = ROWS.length * 2 - 1; // 17
  var SEC = 128; // cells per 4-bar section

  function commands(o) {
    var D = DIRS[o.dir], rep = o.flip ? OPP[D.back] : D.back;
    function p(c, l, dy) { return [o.x + c * D.d[0] + l * D.r[0], o.y + dy, o.z + c * D.d[1] + l * D.r[1]]; }
    function box(c1, c2, l1, l2, y1, y2) {
      var a = p(c1, l1, y1), b = p(c2, l2, y2);
      return { a: a, b: b, min: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], vol: (Math.abs(a[0] - b[0]) + 1) * (Math.abs(a[1] - b[1]) + 1) * (Math.abs(a[2] - b[2]) + 1) };
    }
    function xyz(v) { return v.join(' '); }
    function fill(bx, blk) { return '/fill ' + xyz(bx.a) + ' ' + xyz(bx.b) + ' ' + blk; }
    function clone(src, dst) { return '/clone ' + xyz(src.a) + ' ' + xyz(src.b) + ' ' + xyz(dst.min); }
    var repeater = 'unpowered_repeater ["minecraft:cardinal_direction"="' + rep + '","repeater_delay"=1]';
    var last = ARR.length * SEC - 2, L = LANES - 1, out = [];
    function add(phase, cmd, what, vol) { out.push({ phase: phase, cmd: cmd, what: what, vol: vol || 0 }); }

    var ta = box(-3, last, 0, L, -1, 1);
    add(1, '/tickingarea add ' + xyz(ta.a) + ' ' + xyz(ta.b) + ' lowride', 'Keeps the whole song loaded so the copy commands and the music work end to end');
    var clr = box(-3, SEC - 2, 0, L, 0, 2);
    add(1, fill(clr, 'air'), 'Clears grass and flowers off the first 4 bars', clr.vol);
    add(1, fill(box(-3, 0, 0, L, -1, -1), 'smooth_stone'), 'Floor for the start');
    add(1, '/setblock ' + xyz(p(-1, 0, 0)) + ' ' + repeater, 'First repeater');
    add(1, '/setblock ' + xyz(p(0, 0, 0)) + ' noteblock', 'First note block');
    add(1, '/setblock ' + xyz(p(0, 0, -1)) + ' clay', 'Its instrument block');
    add(1, clone(box(-1, 0, 0, 0, -1, 0), box(-1, 0, 2, 2, -1, 0)), 'Copies it to row 2');
    add(1, clone(box(-1, 0, 0, 3, -1, 0), box(-1, 0, 4, 7, -1, 0)), 'Rows 3 and 4');
    add(1, clone(box(-1, 0, 0, 7, -1, 0), box(-1, 0, 8, 15, -1, 0)), 'Rows 5 to 8');
    add(1, clone(box(-1, 0, 0, 0, -1, 0), box(-1, 0, 16, 16, -1, 0)), 'Row 9');
    ROWS.forEach(function (r, i) { if (i) add(1, '/setblock ' + xyz(p(0, i * 2, -1)) + ' ' + r.block, 'Row ' + (i + 1) + ': ' + r.name); });
    add(1, 'CHECK', '');
    for (var w = 2; w < SEC; w *= 2) {
      var src = box(-1, w - 2, 0, L, -1, 0), dst = box(w - 1, 2 * w - 2, 0, L, -1, 0);
      add(1, clone(src, dst), 'Doubles the line to ' + w + ' steps', src.vol);
    }
    add(1, fill(box(-2, -2, 0, L, 0, 0), 'redstone_wire'), 'Start wire across all rows');
    add(1, fill(box(-3, -3, 8, 8, -1, -1), 'gold_block'), 'Gold block: your lever goes on top of it');
    add(1, fill(box(0, SEC - 2, 0, L, 1, 1), 'white_wool'), 'Wool caps: every note starts silent', SEC * LANES);

    var clr2 = box(SEC - 1, last, 0, L, 0, 2);
    add(3, fill(clr2, 'air'), 'Clears the rest of the song path', clr2.vol);
    var s1 = box(-1, SEC - 2, 0, L, -1, 1);
    add(3, clone(s1, box(SEC - 1, 2 * SEC - 2, 0, L, -1, 1)), 'Copies tuned bars 1-4 into bars 5-8', s1.vol);

    var s12 = box(-1, 2 * SEC - 2, 0, L, -1, 1);
    add(4, clone(s12, box(2 * SEC - 1, 4 * SEC - 2, 0, L, -1, 1)), 'Bars 1-8 copied to bars 9-16', s12.vol);
    var s2 = box(SEC - 1, 2 * SEC - 2, 0, L, -1, 1);
    add(4, clone(s2, box(4 * SEC - 1, 5 * SEC - 2, 0, L, -1, 1)), 'The hook again for bars 17-20', s2.vol);
    return out;
  }

  var api = { ROWS: ROWS, A: A, B: B, ARR: ARR, m: m, name: name, clicks: clicks, commands: commands, MC_BPM: 75, DAW_BPM: 92, TITLE: 'Twin Lakes Low Ride' };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
