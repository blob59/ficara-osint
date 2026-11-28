import {mkdir,cp,writeFile,readFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {generateSeo} from './scripts/seo.mjs';
execFileSync(process.execPath,['--check','public/app.js'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','public/boot.js'],{stdio:'inherit'});
const source='https://raw.githubusercontent.com/lockfale/OSINT-Framework/master/public/arf.json';
const res=await fetch(source,{signal:AbortSignal.timeout(60000)});
if(!res.ok) throw Error('Catalogo originale non disponibile: '+res.status);
const raw=await res.text();
const sha256=createHash('sha256').update(raw).digest('hex');
const root=JSON.parse(raw);
let count=0,nodes=0;
function walk(n){if(n==null)return;if(typeof n!=='object'||typeof n.name!=='string')throw Error('Nodo non valido');nodes++;if(n.url)count++;if(n.children){if(!Array.isArray(n.children))throw Error('Rami non validi');n.children.forEach(walk);}}
walk(root);
if(count<500)throw Error('Catalogo originale insolitamente piccolo: '+count);
const italian=JSON.parse(await readFile('public/italia.json','utf8'));
const seen=new Set();let italianCount=0;
function checkItaly(n){if(n.url){const u=new URL(n.url);if(u.protocol!=='https:'||seen.has(n.url))throw Error('URL italiano non valido o duplicato: '+n.url);seen.add(n.url);italianCount++}for(const c of n.children||[])checkItaly(c)}
checkItaly(italian);
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
await writeFile('dist/arf.json',raw);
await writeFile('dist/LICENSE',await readFile('LICENSE'));
await writeFile('dist/catalog-info.json',JSON.stringify({source,sha256,italianResources:italianCount,resources:count,nodes,importedAt:new Date().toISOString()},null,2));
console.log('Importazione integrale:',count,'risorse,',nodes,'nodi');

 // Fingerprint each release's assets and data to prevent old cached JS/CSS
 // from being paired with new HTML on the production domain.
const version=JSON.parse(await readFile('package.json','utf8')).version;
const auditHash=createHash('sha256').update(await readFile('public/link-status.json')).digest('hex').slice(0,10);
const tag=version+'-'+sha256.slice(0,12)+'-'+auditHash;
const assetNames=['style.css','app.js','boot.js','logo.svg','arf.json','italia.json','catalog-info.json','link-status.json'];
const names=Object.fromEntries(assetNames.map(n=>[n,n.replace(/(\.[^.]+)$/,'-'+tag+'$1')]));
let html=await readFile('dist/index.html','utf8');
let js=await readFile('dist/app.js','utf8');
for(const [oldName,newName] of Object.entries(names)){
 html=html.replaceAll('"'+oldName+'"','"'+newName+'"');
 js=js.replaceAll("'"+oldName+"'","'"+newName+"'");
}
await writeFile('dist/index.html',html);
await writeFile('dist/app.js',js);
for(const [oldName,newName] of Object.entries(names)) await rename('dist/'+oldName,'dist/'+newName);
execFileSync(process.execPath,['--check','dist/'+names['app.js']],{stdio:'inherit'});
console.log('Asset coordinati e verificati:',tag);

await generateSeo(root,italian,names['style.css']);
