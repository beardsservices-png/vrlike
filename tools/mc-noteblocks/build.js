// node build.js — inlines core.js into page.html -> index.html, and writes the .mid next to it.
var fs = require('fs'), path = require('path');
var dir = __dirname;
var page = fs.readFileSync(path.join(dir, 'page.html'), 'utf8');
var core = fs.readFileSync(path.join(dir, 'core.js'), 'utf8');
fs.writeFileSync(path.join(dir, 'index.html'), page.replace('/*CORE*/', function () { return core; }));
require('child_process').execFileSync('node', [path.join(dir, 'make-midi.js'), path.join(dir, 'twin-lakes-low-ride.mid')], { stdio: 'inherit' });
console.log('built index.html');
