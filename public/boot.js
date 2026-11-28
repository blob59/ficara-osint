window.ficaraLoaded=false;
function showLoadError(message){if(window.ficaraLoaded)return;const s=document.getElementById('status');const d=document.getElementById('details');if(s)s.textContent='Errore di caricamento';if(d){d.replaceChildren();const p=document.createElement('p');p.textContent=message;const b=document.createElement('button');b.textContent='Ricarica la pagina';b.onclick=()=>location.reload();d.append(p,b)}}
window.addEventListener('error',e=>{if(!window.ficaraLoaded&&(e.target?.tagName==='SCRIPT'||e instanceof ErrorEvent))showLoadError('Il programma non è stato caricato correttamente. Ricarica la pagina.')},true);
window.addEventListener('unhandledrejection',()=>showLoadError('Errore durante il caricamento del catalogo. Ricarica la pagina.'));
setTimeout(()=>showLoadError('Il catalogo non ha risposto entro 30 secondi. Ricarica la pagina.'),30000);
