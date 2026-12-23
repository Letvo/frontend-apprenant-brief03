# Portail Simplon Tech / ECDC

Dans cette mise en situation, Simplon Tech développe un portail de veille sanitaire pour le Centre européen de prévention et de contrôle des maladies (ECDC). Le partenariat et les données sont fictifs.

Le site utilise HTML, CSS et JavaScript natif. Les données sont stockées dans un fichier JSON local.

## Fichiers

```text
frontend_apprenant/
├── index.html
├── epidemies.html
├── simulation.html
├── presentation.html
├── styles.css
├── accueil.js
├── epidemies.js
├── favicon.ico
├──── data/epidemies.json
├──── images/veille-sanitaire.jpg
├──── images/SimplonTech.png
└── README.md
```

## Lancer le portail avec Live Server

1. Dans VS Code, ouvrez **Extensions**, recherchez **Live Server** de Ritwick Dey (`ritwickdey.liveserver`), puis cliquez sur **Installer**. [Fiche de l’extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.liveserver)
2. Décompressez l’archive. Dans VS Code, choisissez **Fichier → Ouvrir le dossier…** et sélectionnez le dossier extrait qui contient `index.html`.
3. Dans l’explorateur de VS Code, faites un clic droit sur `index.html`, puis choisissez **Open with Live Server**. Le portail s’ouvre dans le navigateur à l’adresse HTTP locale indiquée par l’extension.

Le portail lit `data/epidemies.json` avec `fetch`. En ouvrant directement `index.html` depuis le disque (`file://`), le navigateur peut bloquer cette requête. Live Server sert la page et le JSON depuis la même adresse HTTP locale. [Explication sur MDN](https://developer.mozilla.org/fr/docs/Web/HTTP/Guides/CORS/Errors/CORSRequestNotHttp)
