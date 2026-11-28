# FICARA OSINT
Catalogo italiano di risorse pubbliche, basato su [OSINT Framework](https://github.com/lockfale/OSINT-Framework), Justin Nordine, licenza MIT originale inclusa.

## Cloudflare Pages
Collegare questo repository, branch main. Comando build: `npm run build`. Cartella di output: `dist`. Dominio personalizzato: osint.francoficara.com.

La compilazione scarica integralmente public/arf.json dal progetto originale, verifica la struttura e conserva tutti i nodi e metadati senza filtri. Il catalogo italiano è separato. In caso di errore la compilazione fallisce, evitando di pubblicare un catalogo incompleto. I nomi propri e i metadati originali restano nella lingua della fonte; le categorie principali e l'interfaccia sono italiane. I link esterni non sono verificati singolarmente. Utilizzare solo fonti pubbliche e nel rispetto della legge, della privacy e delle condizioni dei servizi.

Sviluppo locale: Node.js 20+, npm run build, quindi servire dist con un server statico.

## Versione 1.1.0
Preferiti locali, filtro Italia, ricerca senza accenti e a più parole, nuove traduzioni e fonti pubbliche italiane. Il manifest include SHA-256 del catalogo originale importato e conteggio delle fonti italiane. `npm run check` controlla la sintassi JavaScript; `npm run build` convalida i dati. Le nuove fonti sono un elenco editoriale, non un test di raggiungibilità dei siti.

## Versione 1.3.0
Navigazione orizzontale a colonne: ogni categoria apre il ramo successivo, con percorso cliccabile e scheda laterale. Nessun dato del catalogo viene rimosso. Le descrizioni originali non tradotte sono indicate come tali.
