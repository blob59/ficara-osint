import {readFile,writeFile} from 'node:fs/promises';
import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
const source='https://raw.githubusercontent.com/lockfale/OSINT-Framework/master/public/arf.json';
const response=await fetch(source,{signal:AbortSignal.timeout(60000)});
if(!response.ok)throw Error('Catalogo originale: '+response.status);
const original=await response.json(),italia=JSON.parse(await readFile('public/italia.json','utf8'));
const old=JSON.parse(await readFile('public/link-status.json','utf8')).results||{};
const urls=new Set();
function walk(n){if(!n)return;if(typeof n.url==='string')urls.add(n.url);for(const c of n.children||[])walk(c)}
walk(original);walk(italia);
const checkedAt=new Date().toISOString();
const results={};let cursor=0;const list=[...urls];
function publicIP(ip){if(isIP(ip)!==4)return false;const [a,b,c]=ip.split('.').map(Number);return !(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===2)||a===100&&b>=64&&b<=127||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113)}
async function safe(url){const u=new URL(url);if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port&&!['80','443'].includes(u.port)||u.hostname.endsWith('.onion')||u.hostname.endsWith('.local')||u.hostname==='localhost')throw Error('Indirizzo non supportato');const ips=await lookup(u.hostname,{all:true,family:4});if(!ips.length||ips.some(x=>!publicIP(x.address)))throw Error('Destinazione non pubblica');return u}
async function check(url){try{let u=await safe(url);let code;for(let i=0;i<4;i++){const r=await fetch(u,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'FICARA-OSINT-Link-Audit/1.0'}});code=r.status;if([301,302,303,307,308].includes(code)&&r.headers.get('location')){u=await safe(new URL(r.headers.get('location'),u).href);continue}break}
let state='uncertain';let note='Risposta non conclusiva; occorre una verifica manuale.';
if(code>=200&&code<300){state='ok';note='Il server ha risposto al controllo HTTP HEAD.'}
else if([401,403,407,429,451].includes(code)){state='limited';note='Accesso o controllo automatico limitato dal server.'}
else if([404,410].includes(code)){state='uncertain';note='HTTP '+code+' al controllo HEAD; verificare manualmente prima di dichiarare il link rimosso.';if(old[url]?.code===code&&old[url]?.source==='automatic'&&old[url]?.checkedAt?.slice(0,10)!==checkedAt.slice(0,10)){state='dead';note='HTTP '+code+' rilevato in due controlli su giorni diversi; resta possibile un falso positivo.'}}
return {state,code,checkedAt,source:'automatic',note}
}catch(e){const code=e.cause?.code||e.code||'';if(/CERT|TLS|SELF_SIGNED|UNABLE_TO_VERIFY|UNABLE_TO_GET_ISSUER/i.test(code))return {state:'unsafe',checkedAt,source:'automatic',note:'Verifica TLS non riuscita. Non ignorare gli avvisi del browser.'};return {state:'uncertain',checkedAt,source:'automatic',note:'Controllo non conclusivo: errore di rete, timeout o indirizzo non supportato.'}}}
await Promise.all(Array.from({length:6},async()=>{while(cursor<list.length){const url=list[cursor++];results[url]=await check(url)}}));
for(const [url,entry] of Object.entries(old))if(entry.source==='user-report'&&results[url]?.state!=='dead')results[url]={...results[url],state:entry.state==='unsafe'?'unsafe':'limited',note:entry.note,source:'user-report',checkedAt:entry.checkedAt};
await writeFile('public/link-status.json',JSON.stringify({checkedAt,results},null,2)+'\n');
const totals={};for(const s of Object.values(results))totals[s.state]=(totals[s.state]||0)+1;console.log('Controlli:',list.length,totals);
