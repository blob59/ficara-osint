const $=id=>document.getElementById(id);
const translations={'Username':'Nome utente','Email Address':'Indirizzo email','Domain Name':'Domini','IP Address':'Indirizzi IP','Images / Videos / Docs':'Immagini, video e documenti','Social Networks':'Social network','Instant Messaging':'Messaggistica','People Search Engines':'Motori di ricerca persone','Search Engines':'Motori di ricerca','Forums / Blogs / IRC':'Forum, blog e IRC','Geolocation Tools / Maps':'Geolocalizzazione e mappe','Transportation':'Trasporti','Business Records':'Registri aziendali','Public Records':'Registri pubblici','Telephone Numbers':'Numeri telefonici','Threat Intelligence':'Intelligence sulle minacce','Metadata':'Metadati','Mobile Emulation':'Emulazione mobile','Terrorism':'Terrorismo','Dark Web':'Web oscuro','Digital Currency':'Valute digitali','Classifieds':'Annunci','Encoding / Decoding':'Codifica e decodifica','Tools':'Strumenti','Malicious File Analysis':'Analisi file malevoli','Exploits & Advisories':'Vulnerabilità e avvisi','OpSec':'Sicurezza operativa','Documentation / Evidence Capture':'Documentazione e acquisizione prove','Training':'Formazione','General Search':'Ricerca generale','Archives':'Archivi','News':'Notizie','Maps':'Mappe','OSINT Framework':'Catalogo internazionale'};
Object.assign(translations,{"Social Media":"Social media","General":"Generale","Reverse Image Search":"Ricerca inversa immagini","Image Search":"Ricerca immagini","Video Search":"Ricerca video","Document Search":"Ricerca documenti","Historical Data":"Dati storici","DNS":"DNS","WHOIS":"WHOIS","Web Archives":"Archivi web","News Search":"Ricerca notizie","Fact Checking":"Verifica dei fatti","Weather":"Meteo","Satellite Imagery":"Immagini satellitari","Maps / Satellite":"Mappe e satelliti","Government":"Istituzioni","Company Search":"Ricerca aziende","Financial":"Finanza","Education":"Istruzione","Tutorials":"Tutorial","Books":"Libri","Courses":"Corsi","Free":"Gratuito","Paid":"A pagamento","Registration Required":"Registrazione richiesta","Search":"Ricerca","Analysis":"Analisi","Visualization":"Visualizzazione","Data Sources":"Fonti dati","Directories":"Directory","Monitoring":"Monitoraggio","Browser Extensions":"Estensioni browser","Resources":"Risorse","Tools / Resources":"Strumenti e risorse","Cyber Security":"Sicurezza informatica","Cybersecurity":"Sicurezza informatica","Network Analysis":"Analisi di rete","File Analysis":"Analisi file","Threat Feeds":"Flussi di intelligence sulle minacce","Reports":"Rapporti","Databases":"Banche dati","Websites":"Siti web","Web Search":"Ricerca web","Search by Name":"Ricerca per nome","Public Records Search":"Ricerca registri pubblici","Country Specific":"Per paese","International":"Internazionale","Europe":"Europa","Italy":"Italia","General Tools":"Strumenti generali","Online Tools":"Strumenti online","Offline Tools":"Strumenti offline","Privacy":"Privacy","Security":"Sicurezza","Communication":"Comunicazione","Translation":"Traduzione","Languages":"Lingue","Reference":"Riferimenti","Research":"Ricerca","Academic":"Accademico","Statistics":"Statistiche","Open Data":"Dati aperti","Documents":"Documenti","Images":"Immagini","Videos":"Video","Audio":"Audio","Metadata Extraction":"Estrazione metadati","File Types":"Tipi di file","Hash Lookup":"Ricerca hash","URL Analysis":"Analisi URL","Domain Tools":"Strumenti per domini","IP Tools":"Strumenti per IP","DNS Records":"Record DNS","Subdomains":"Sottodomini","Certificates":"Certificati","Search Engines (General)":"Motori di ricerca generali","Geolocation":"Geolocalizzazione","Mapping":"Cartografia","Air Traffic":"Traffico aereo","Maritime":"Navigazione marittima","Rail":"Ferrovie","Road":"Strade","Public Transport":"Trasporto pubblico","Archives / History":"Archivi e storia"});
const label=n=>translations[n.name]||n.name;
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('ficara-favorites')||'[]'))}catch{}
let scope='all';let selected=null;
function saveFav(){try{localStorage.setItem('ficara-favorites',JSON.stringify([...favorites]))}catch{}}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const children=n=>(n.children||[]).filter(Boolean);
const index=[];let root;
function visit(n,path=[]){const p=[...path,label(n)];if(n.url)index.push({n,path:p,italian:p.includes('Risorse italiane'),key:n.url,search:norm([n.name,n.description,n.url,...p].join(' '))});children(n).forEach(c=>visit(c,p))}
function details(n){const d=$('details');d.replaceChildren(el('h2','',label(n)));const item=index.find(x=>x.n===n);if(item)d.append(el('p','breadcrumb',item.path.join(' › ')));d.hidden=false;selected=n;const close=el('button','detail-close','Chiudi scheda');close.onclick=()=>{d.hidden=true};d.append(close);if(n.url){const fav=el('button','',favorites.has(n.url)?'★ Rimuovi dai preferiti':'☆ Aggiungi ai preferiti');fav.onclick=()=>{if(favorites.has(n.url))favorites.delete(n.url);else favorites.add(n.url);saveFav();fav.textContent=favorites.has(n.url)?'★ Rimuovi dai preferiti':'☆ Aggiungi ai preferiti';if(scope==='favorites')$('search').oninput()};d.append(fav)}for(const [key,title] of [['description','Descrizione originale'],['usage','Contesto di utilizzo'],['opsec','Note operative']]){if(typeof n[key]==='string')d.append(el('p','',title+': '+n[key]))}try{const u=new URL(n.url);if(['http:','https:'].includes(u.protocol)){const a=el('a','','Apri la risorsa ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';d.append(a,el('p','',u.href))}}catch{}d.scrollIntoView({block:'nearest',behavior:'smooth'})}
const counts=new WeakMap();
function count(n){if(counts.has(n))return counts.get(n);const v=(n.url?1:0)+children(n).reduce((s,c)=>s+count(c),0);counts.set(n,v);return v}
const icons=['◈','◎','▦','◇','◉','▤','⌘','▧'];
function branch(n,depth=0,openLevels=2,color=0){
 const wrap=el('div','branch depth-'+Math.min(depth,4)+' tone-'+color%8);
 const cs=children(n), b=el('button','node '+(cs.length?'folder':'leaf'));
 const symbol=el('span','node-symbol',cs.length?icons[color%8]:'↗');
 const title=el('span','node-label',label(n));b.append(symbol,title);
 if(cs.length)b.append(el('span','node-count',String(count(n))));
 wrap.append(b);
 if(cs.length){
  const group=el('div','children');group.hidden=true;wrap.append(group);let built=false;
  function toggle(){
   if(!built){cs.forEach((c,i)=>group.append(branch(c,depth+1,openLevels,depth<2?i+1:color)));built=true}
   group.hidden=!group.hidden;b.setAttribute('aria-expanded',String(!group.hidden));symbol.textContent=group.hidden?icons[color%8]:'−';
  }
  b.setAttribute('aria-expanded','false');b.onclick=toggle;if(depth<openLevels)toggle();
 }else b.onclick=()=>details(n);
 return wrap;
}
function render(levels=2){$('tree').replaceChildren(branch(root,0,levels));}
$('reset').onclick=()=>{if(root)render(1);$('details').hidden=true;$('search').value='';$('results').hidden=true};
$('overview').onclick=()=>{if(root)render(2);$('canvas').scrollTo({top:0,left:0});};
let zoom=100;
function setZoom(v){zoom=Math.max(60,Math.min(150,v));$('tree').style.zoom=zoom+'%';$('zoom-value').textContent=zoom+'%';}
$('zoom-out').onclick=()=>setZoom(zoom-10);
$('zoom-in').onclick=()=>setZoom(zoom+10);
$('zoom-value').onclick=()=>setZoom(100);
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('workspace').requestFullscreen()}catch{ $('workspace').classList.toggle('expanded')}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Esci da schermo intero':'Schermo intero'});
$('theme').onclick=()=>{const light=document.documentElement.classList.toggle('light');$('theme').textContent=light?'Tema scuro':'Tema chiaro';try{localStorage.setItem('theme',light?'light':'dark')}catch{}};
try{if(localStorage.getItem('theme')==='light'){$('theme').click()}}catch{}
$('search').oninput=()=>{const q=norm($('search').value.trim());const r=$('results');r.replaceChildren();r.hidden=!q&&scope==='all';if(r.hidden)return;const matches=index.filter(item=>(scope==='all'||(scope==='italy'&&item.italian)||(scope==='favorites'&&favorites.has(item.key)))&&q.split(/\s+/).every(word=>item.search.includes(word)));r.append(el('p','',matches.length+' risultati'));const list=el('div');r.append(list);let shown=0;function more(){const end=Math.min(shown+100,matches.length);for(;shown<end;shown++){const item=matches[shown];const b=el('button','',item.path.join(' › '));b.onclick=()=>details(item.n);list.append(b)}load.hidden=shown>=matches.length}const load=el('button','','Mostra altri risultati');load.onclick=more;r.append(load);more()};
$('scope').onchange=()=>{scope=$('scope').value;$('search').oninput()};
$('reset').addEventListener('click',()=>{$('scope').value='all';scope='all'});
async function get(path){const r=await fetch(path);if(!r.ok)throw Error(path+' '+r.status);return r.json()}
try{const [original,italia,info]=await Promise.all([get('arf.json'),get('italia.json'),get('catalog-info.json')]);root={name:'FICARA OSINT',children:[original,italia]};visit(root);render();$('search').oninput();$('stats').textContent=info.resources.toLocaleString('it-IT')+' risorse internazionali · '+(index.length-info.resources)+' italiane · '+index.length.toLocaleString('it-IT')+' totali';$('source-info').textContent='Catalogo importato: '+new Date(info.importedAt).toLocaleDateString('it-IT')}catch(e){$('stats').textContent='Catalogo non disponibile. Riprova o consulta il progetto originale.';console.error(e)}
