import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: !process.argv.includes('-d'), format: 'iife', write: false, target: 'es2022', legalComments: 'none' });
const f = (n, w, p) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/' + p).toString('base64')}) format("woff2")}`;
const fonts = f('Shrikhand', 400, 'shrikhand/files/shrikhand-latin-400-normal.woff2') + f('Barlow', 500, 'barlow/files/barlow-latin-500-normal.woff2') + f('Barlow Condensed', 600, 'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2') + f('Barlow Condensed', 700, 'barlow-condensed/files/barlow-condensed-latin-700-normal.woff2');
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
let h = fs.readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => fs.readFileSync('src/style.css', 'utf8')).replace('/*JS*/', () => js);
fs.writeFileSync('index.html', h); console.log((h.length / 1024 | 0) + ' KB');
