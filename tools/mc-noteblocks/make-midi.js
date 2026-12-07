// node make-midi.js [out.mid] — writes the DAW version of Twin Lakes Low Ride (92 BPM, General MIDI).
var fs = require('fs');
var NB = require('./core.js');
var PPQ = 480, STEP = PPQ / 4;

function vlq(n) { var b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; }
function str(s) { return s.split('').map(function (c) { return c.charCodeAt(0); }); }
function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function chunk(id, data) { return str(id).concat(u32(data.length), data); }
function track(name, ch, program, notes, vel) {
  var ev = [];
  notes.forEach(function (n) {
    ev.push({ t: n.s * STEP, d: [0x90 | ch, n.n, n.v || vel] });
    ev.push({ t: (n.s + n.len) * STEP - 10, d: [0x80 | ch, n.n, 0] });
  });
  ev.sort(function (a, b) { return a.t - b.t || (a.d[0] & 0xf0) - (b.d[0] & 0xf0); });
  var out = [0, 0xff, 0x03].concat(vlq(name.length), str(name));
  if (program !== null) out = out.concat([0, 0xc0 | ch, program]);
  var now = 0;
  ev.forEach(function (e) { out = out.concat(vlq(e.t - now), e.d); now = e.t; });
  return chunk('MTrk', out.concat([0, 0xff, 0x2f, 0]));
}

var parts = { lead: [], lead2: [], keys: [], bass: [], drums: [] };
NB.ARR.forEach(function (sec, i) {
  NB[sec].daw.forEach(function (n) { parts[n.t].push({ s: n.s + i * 64, len: n.len, n: n.n }); });
});
parts.drums.forEach(function (n) { n.v = n.n === 42 ? 70 : 110; });

var tempo = Math.round(60000000 / NB.DAW_BPM);
var meta = chunk('MTrk', [0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255,
  0, 0xff, 0x58, 4, 4, 2, 24, 8].concat([0, 0xff, 0x03], vlq(NB.TITLE.length), str(NB.TITLE), [0, 0xff, 0x2f, 0]));
var tracks = [
  meta,
  track('Lead high (whine)', 0, 80, parts.lead, 96),
  track('Lead low (buzz)', 1, 81, parts.lead2, 70),
  track('Keys (Rhodes)', 2, 4, parts.keys, 78),
  track('Bass (synth)', 3, 38, parts.bass, 105),
  track('Drums', 9, null, parts.drums, 100)
];
var file = chunk('MThd', [0, 1, 0, tracks.length, (PPQ >> 8) & 255, PPQ & 255]);
tracks.forEach(function (t) { file = file.concat(t); });
var out = process.argv[2] || 'twin-lakes-low-ride.mid';
fs.writeFileSync(out, Buffer.from(file));
console.log('wrote', out, file.length, 'bytes');
