import * as esbuild from 'esbuild'; import fs from 'fs';
const out = '/home/claude/site/games'; fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) fs.rmSync(out + '/' + f, { recursive: true });
const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', splitting: true, minify: !process.argv.includes('dev'), outdir: out, target: ['es2020', 'safari15'], chunkNames: '[name]', legalComments: 'none', metafile: true, logLevel: 'warning' });
const v = Date.now().toString(36); fs.writeFileSync(out + '/index.html', fs.readFileSync('src/play.html', 'utf8').replace('main.js"', `main.js?v=${v}"`).replace('play.css"', `play.css?v=${v}"`)); fs.copyFileSync('src/play.css', out + '/play.css');
fs.writeFileSync(out + '/files.json', JSON.stringify(Object.keys(r.metafile.outputs).map(k => k.split('/').pop()).filter(k => k !== 'main.js')));
for (const [k, o] of Object.entries(r.metafile.outputs)) console.log(k.split('/').pop(), (o.bytes / 1024).toFixed(0) + ' KB');
