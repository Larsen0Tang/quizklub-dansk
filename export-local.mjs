import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project=path.dirname(fileURLToPath(import.meta.url));
const destination=path.resolve(process.argv[2]||'outputs');
const dist=path.join(project,'dist');
const read=name=>fs.readFileSync(path.join(dist,name),'utf8');

const manifestText=read('data/manifest.json'), manifest=JSON.parse(manifestText);
const dataFiles=new Set(['manifest.json',...manifest.packs.flatMap(pack=>pack.files||[pack.file])]);
// Preserve compact question data exactly as the regular browser receives it.
const dataTags=[...dataFiles].map(file=>'<script type="application/json" id="quiz-data-'+file+'">'+(file==='manifest.json'?manifestText:read('data/'+file)).replace(/</g,'\\u003c')+'</script>').join('\n');
const credit='data:text/plain;charset=utf-8,'+encodeURIComponent(read('data/ATTRIBUTION.txt')+'\n\n'+read('data/POINTLESS-SOURCES.txt'));
const app=read('app.js').replace('href="data/ATTRIBUTION.txt"',`href="${credit}"`);

// Isolate modules so the standalone build preserves import aliases and local names.
const bundled=new Set(),chunks=['const __qkModules={};'];
function bundle(name){
 if(bundled.has(name))return;
 bundled.add(name);
 let source=name==='app.js'?app:read(name);
 source=source.replace(/^import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)['"];\r?\n/gm,(_,bindings,dependency)=>{
  bundle(dependency);
  return 'const {'+bindings.replace(/\s+as\s+/g,':')+'}=__qkModules['+JSON.stringify(dependency)+'];\n';
 });
 const exports=[...source.matchAll(/^export\s+(?:(?:async\s+)?function|class|const|let)\s+(\w+)/gm)].map(match=>match[1]);
 if(/^import\s/m.test(source))throw Error('Unsupported import in '+name);
 source=source.replace(/^export\s+/gm,'');
 chunks.push('__qkModules['+JSON.stringify(name)+']=(()=>{\n'+source+'\nreturn {'+exports.join(',')+'};\n})();');
}
bundle('app.js');
const js=chunks.join('\n');
const html=read('index.html')
 .replace(/<script type="importmap">[\s\S]*?<\/script>/g,'')
 .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">/g,(_,name)=>'<style>'+read(name).replace('url(icon.svg)','url("data:image/svg+xml,'+encodeURIComponent(read('icon.svg'))+'")')+'</style>')
 .replace('href="icon.svg"','href="data:image/svg+xml,'+encodeURIComponent(read('icon.svg'))+'"')
 .replace(/<script type="module" src="app\.js(?:\?[^"]*)?"><\/script>/,()=>dataTags+'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>');

fs.mkdirSync(destination,{recursive:true});
const file=path.join(destination,'Quizklub.html');
fs.writeFileSync(file,html);
fs.copyFileSync(path.join(project,'README.txt'),path.join(destination,'Kom-i-gang.txt'));
console.log(JSON.stringify({file,bytes:Buffer.byteLength(html),questions:manifest.total}));
