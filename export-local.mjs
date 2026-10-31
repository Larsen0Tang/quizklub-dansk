import fs from 'node:fs';
import path from 'node:path';
const destination=path.resolve(process.argv[2]||'../../outputs');fs.mkdirSync(destination,{recursive:true});
const manifest=fs.readFileSync('dist/data/manifest.json','utf8');
const dataTags=['general','disney','logic','personal','pointless'].map(id=>`<script type="application/json" id="pack-${id}">${JSON.stringify((JSON.parse(manifest).packs.find(p=>p.id===id).files||[id+'.json']).flatMap(file=>JSON.parse(fs.readFileSync('dist/data/'+file,'utf8')))).replace(/</g,'\\u003c')}</script>`).join('\n');
let app=fs.readFileSync('dist/app.js','utf8');
const from="const promise=Promise.all((entry.files||[entry.file]).map(file=>fetch('data/'+file).then(r=>{if(!r.ok)throw new Error('Kunne ikke hente spørgsmålspakken.');return r.json();}))).then(parts=>parts.flat())";
const to="const promise=Promise.resolve().then(()=>JSON.parse(document.getElementById('pack-'+id).textContent))";
if(!app.includes(from))throw new Error('Cannot replace data loader');app=app.replace(from,to);
const manifestLoader="fetch('data/manifest.json').then(r=>{if(!r.ok)throw new Error('Spørgsmålsbanken kunne ikke hentes.');return r.json();})";
if(!app.includes(manifestLoader))throw new Error('Cannot replace manifest loader');app=app.replace(manifestLoader,`Promise.resolve(${manifest})`);
const credit='data:text/plain;charset=utf-8,'+encodeURIComponent(fs.readFileSync('dist/data/ATTRIBUTION.txt','utf8')+'\n\n'+fs.readFileSync('dist/data/POINTLESS-SOURCES.txt','utf8'));
app=app.replace('href="data/ATTRIBUTION.txt"',`href="${credit}"`);
// Isolate modules so the standalone build preserves import aliases and local names.
const bundled=new Set(),chunks=['const __qkModules={};'];
function bundle(name){if(bundled.has(name))return;bundled.add(name);let source=name==='app.js'?app:fs.readFileSync('dist/'+name,'utf8');
 source=source.replace(/^import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)['"];\r?\n/gm,(_,bindings,dependency)=>{bundle(dependency);return 'const {'+bindings.replace(/\s+as\s+/g,':')+'}=__qkModules['+JSON.stringify(dependency)+'];\n';});
 const exports=[...source.matchAll(/export\s+(?:(?:async\s+)?function|class|const|let)\s+(\w+)/g)].map(m=>m[1]);
 if(/^import\s/m.test(source))throw Error('Unsupported import in '+name);
 source=source.replace(/\bexport\s+/g,'');chunks.push('__qkModules['+JSON.stringify(name)+']=(()=>{\n'+source+'\nreturn {'+exports.join(',')+'};\n})();');
}
bundle('app.js');const js=chunks.join('\n');
fs.writeFileSync(path.resolve('../quizklub-bundle-check.mjs'),js);
const css=['style.css','players.css','party.css','new-modes.css','quizmaster-show.css','polish.css','pointless.css','tour.css','categories.css'].map(f=>fs.readFileSync('dist/'+f,'utf8')).join('\n');
const icon='data:image/svg+xml,'+encodeURIComponent(fs.readFileSync('dist/icon.svg','utf8'));
const html=`<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101719"><title>Quizklub — saml jer om spillet</title><link rel="icon" href="${icon}"><style>${css}</style></head><body><div id="app"></div><div id="toast" role="status" aria-live="polite"></div>${dataTags}<script type="module">${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
fs.writeFileSync(path.join(destination,'Quizklub.html'),html);
fs.copyFileSync('README.txt',path.join(destination,'Kom-i-gang.txt'));
console.log(JSON.stringify({file:path.join(destination,'Quizklub.html'),bytes:Buffer.byteLength(html),questions:JSON.parse(manifest).total}));
