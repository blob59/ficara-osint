import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base='https://osint.francoficara.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kids=n=>Array.isArray(n?.children)?n.children.filter(Boolean):[];
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)||'risorse';
const safe=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}};
const translations={};
const app=await readFile('public/app.js','utf8');
// Read only the existing JSON dictionaries; never execute application code.
for(const m of app.matchAll(/Object\.assign\(translations,(\{[^\n]*\})\);/g)){try{Object.assign(translations,JSON.parse(m[1]))}catch{}}
Object.assign(translations,{'Username':'Nome utente','Email Address':'Indirizzo email','Domain Name':'Domini','IP & MAC Address':'Indirizzi IP e MAC','Images / Videos / Docs':'Immagini, video e documenti','Social Networks':'Social network','Instant Messaging':'Messaggistica','People Search Engines':'Motori di ricerca persone','Transportation':'Trasporti','Geolocation Tools / Maps':'Geolocalizzazione e mappe','Search Engines':'Motori di ricerca','Telephone Numbers':'Numeri telefonici','Training':'Formazione'});
const label=n=>Object.hasOwn(translations,n.name)?translations[n.name]:n.name;
const descriptions={
'Username':'Strumenti per cercare nomi utente nelle fonti pubbliche e verificare la presenza online.',
'Email Address':'Risorse per comprendere e verificare informazioni pubbliche relative agli indirizzi email.',
'Domain Name':'Consultazione di domini, DNS, registrazioni e informazioni tecniche pubbliche sui siti web.',
'Images / Videos / Docs':'Ricerca inversa, metadati e strumenti per verificare immagini, video e documenti.',
'Geolocation Tools / Maps':'Mappe, cartografia, immagini satellitari e fonti geografiche per la verifica dei luoghi.',
'Transportation':'Fonti pubbliche relative a trasporti, traffico, voli, navigazione e ferrovie.',
'Search Engines':'Motori di ricerca e strumenti per consultare informazioni disponibili sul web.',
'Training':'Materiali formativi per imparare le tecniche OSINT e l’uso responsabile delle fonti aperte.'};
export async function generateSeo(original,italia,stylesheet){
 const health=JSON.parse(await readFile('public/link-status.json','utf8')).results||{};
 const sections=[{name:'Catalogo internazionale',key:'internazionale',nodes:kids(original)},{name:'Fonti italiane',key:'italia',nodes:kids(italia)}];
 const urls=[base+'/'];const dir=[];const used=new Set();
 for(const section of sections){const links=[];
 for(const n of section.nodes){if(!kids(n).length&&!n.url)continue;
 const id=section.key+'-'+slug(label(n));let path='/categorie/'+id+'/';if(used.has(path))path='/categorie/'+id+'-'+createHash('sha256').update(n.name).digest('hex').slice(0,8)+'/';if(used.has(path))throw Error('Categoria duplicata '+path);used.add(path);
 const name=label(n),title=name+' – strumenti e fonti OSINT | FICARA OSINT';
 const description=descriptions[n.name]||'Consulta le risorse della categoria '+name+' nel catalogo '+section.name.toLowerCase()+' di FICARA OSINT, con collegamenti alle fonti originali.';
 const render=x=>{if(!x)return '';const url=health[x.url]?.state==='unsafe'?null:safe(x.url);const children=kids(x);return '<li>'+(url?'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(label(x))+'</a>':'<strong>'+esc(label(x))+'</strong>')+(typeof x.description==='string'?'<p class="muted">'+esc(x.description)+'</p>':'')+(children.length?'<ul>'+children.map(render).join('')+'</ul>':'')+'</li>'};
 const list='<ul class="directory-list">'+(kids(n).length?kids(n).map(render).join(''):render(n))+'</ul>';
 const body='<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+base+path+'"><meta property="og:type" content="website"><meta property="og:locale" content="it_IT"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+base+path+'"><link rel="stylesheet" href="/'+esc(stylesheet)+'"></head><body><header><a class="brand" href="/">FICARA OSINT</a><a href="/">Apri atlante interattivo</a></header><main class="static-directory"><nav aria-label="Percorso"><a href="/">Home</a> › '+esc(section.name)+'</nav><h1>'+esc(name)+'</h1><p>'+esc(description)+'</p><p class="muted">Le fonti esterne possono richiedere registrazione e presentare limitazioni. Le descrizioni originali possono essere in inglese. Rispetta la privacy e le condizioni dei servizi.</p>'+list+'<p><a href="/#directory-title">Tutte le categorie OSINT</a></p></main><footer><a href="https://github.com/lockfale/OSINT-Framework">Catalogo originale · Justin Nordine</a><a href="/LICENSE">Licenza MIT</a></footer></body></html>';
 await mkdir('dist'+path,{recursive:true});await writeFile('dist'+path+'index.html',body);urls.push(base+path);links.push('<li><a href="'+path+'">'+esc(name)+'</a></li>');
 }dir.push('<div><h3>'+esc(section.name)+'</h3><ul>'+links.join('')+'</ul></div>')}
 const home=await readFile('dist/index.html','utf8');if(!home.includes('<!--SEO_DIRECTORY-->'))throw Error('Directory SEO mancante');await writeFile('dist/index.html',home.replace('<!--SEO_DIRECTORY-->','<div class="directory-grid">'+dir.join('')+'</div>'));
 await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('\n')+'</urlset>\n');
 await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
 console.log('SEO:',urls.length,'URL canonici generati');
}
