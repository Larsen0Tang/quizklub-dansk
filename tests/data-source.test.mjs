import test from 'node:test';
import assert from 'node:assert/strict';
import {readQuizData,isRarityCard,libraryQuestionText} from '../dist/data-source.js';
import {expandPointlessPack} from '../dist/pointless-bank.js';

test('Offline compact Pointless data follows the same expansion as the online pack',async ()=>{
 const data={format:'pointless-sand-3',universes:{fruits:[{id:'p',text:'Pære'}]},categories:['Mad'],scopes:['Frugt'],questions:[{i:1,f:'f',u:'fruits',c:0,q:'Nævn en frugt',s:0,n:1,d:1,a:[0,34]}]};
 let fetches=0;
 const fromFile=await readQuizData('pointless-sand.json',{documentRef:{getElementById(id){assert.equal(id,'quiz-data-pointless-sand.json');return {textContent:JSON.stringify(data)};}},fetchData:async()=>{fetches++;throw Error('Expected no network');}});
 assert.equal(fetches,0);
 const fromWeb=await readQuizData('pointless-sand.json',{documentRef:null,fetchData:async path=>{assert.equal(path,'data/pointless-sand.json');return {ok:true,json:async()=>data};}});
 assert.deepEqual(expandPointlessPack(fromFile),expandPointlessPack(fromWeb));
 const [question]=expandPointlessPack(fromFile);
 assert(isRarityCard(question));
 assert.match(libraryQuestionText(question),/pære/);
 assert.equal(isRarityCard({options:['Pære','Æble'],question:'Frugter'}),false);
});
test('Library search handles alias variants, ordinary cards and missing optional aliases',()=>{
 assert.equal(libraryQuestionText({question:'Nævn en HVAL',answers:[{text:'Delfin'}, {text:'Vågehval',aliases_da:['Dværgfinhval'],aliases_en:['Minke Whale']}]}),'nævn en hval delfin vågehval dværgfinhval minke whale');
 assert.match(libraryQuestionText({question:'Vælg',options:['Æble']}),/æble/);
});

test('Standalone export is self-contained and keeps compact Pointless JSON',async ()=>{
 const fs=await import('node:fs/promises');
 const path=await import('node:path');
 const {tmpdir}=await import('node:os');
 const {fileURLToPath}=await import('node:url');
 const {execFileSync}=await import('node:child_process');
 const tmp=await fs.mkdtemp(path.join(tmpdir(),'quizklub-export-test-'));
 try{
  const exporter=fileURLToPath(new URL('../export-local.mjs',import.meta.url));
  const result=JSON.parse(execFileSync(process.execPath,[exporter,tmp],{cwd:tmp,encoding:'utf8'}));
  const html=await fs.readFile(path.join(tmp,'Quizklub.html'),'utf8');
  assert.match(html,/quiz-data-manifest\.json/);
  assert.match(html,/quiz-data-pointless-sand\.json">\{"format":"pointless-sand-3"/);
  assert.match(html,/quiz-data-general\.json/);
  assert.doesNotMatch(html,/<script[^>]+src="app\.js"|<link rel="stylesheet"/);
  const manifest=JSON.parse(await fs.readFile(new URL('../dist/data/manifest.json',import.meta.url),'utf8'));
  assert.equal(result.questions,manifest.total);
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
});
