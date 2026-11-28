import {mkdir,cp,writeFile,readFile} from 'node:fs/promises';
const source='https://raw.githubusercontent.com/lockfale/OSINT-Framework/master/public/arf.json';
const res=await fetch(source,{signal:AbortSignal.timeout(60000)});
if(!res.ok) throw Error('Catalogo originale non disponibile: '+res.status);
const raw=await res.text();
const root=JSON.parse(raw);
let count=0,nodes=0;
function walk(n){if(n==null)return;if(typeof n!=='object'||typeof n.name!=='string')throw Error('Nodo non valido');nodes++;if(n.url)count++;if(n.children){if(!Array.isArray(n.children))throw Error('Rami non validi');n.children.forEach(walk);}}
walk(root);
if(count<500)throw Error('Catalogo originale insolitamente piccolo: '+count);
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
await writeFile('dist/arf.json',raw);
await writeFile('dist/LICENSE',await readFile('LICENSE'));
await writeFile('dist/catalog-info.json',JSON.stringify({source,resources:count,nodes,importedAt:new Date().toISOString()},null,2));
console.log('Importazione integrale:',count,'risorse,',nodes,'nodi');
