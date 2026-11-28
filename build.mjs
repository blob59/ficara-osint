import {mkdir,cp,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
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
