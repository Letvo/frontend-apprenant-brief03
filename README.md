# Portail Simplon Tech / ECDC

Dans cette mise en situation, Simplon Tech développe un portail de veille sanitaire pour le Centre européen de prévention et de contrôle des maladies (ECDC). Le partenariat et les données sont fictifs.

Le projet est composé de :

- un **front-end** statique en HTML, CSS et JavaScript natif ;
- un **back-end** Node.js/Express qui sert le front et expose une API pour les données épidémiologiques.

Dépendances back-end : **Express** (serveur) et **sqlite3** (base SQLite, prête pour faire évoluer le stockage). Les données sont actuellement lues depuis `data/epidemies.json`.

## Prérequis

- [Node.js](https://nodejs.org/) (version 18+ recommandée, inclut **npm**).
- Un terminal (Terminal macOS/Linux, ou Git Bash/PowerShell sur Windows).

Vérifier l’installation :

```bash
node -v
npm -v
```

> **Node.js** permet d’exécuter du JavaScript côté serveur. **npm** est le gestionnaire de paquets de Node : il télécharge et installe les bibliothèques (dépendances) dont le projet a besoin.

## Mise en place du back-end (pas à pas)

Le back-end se trouve dans le dossier `back/`. Il utilise **Express** (serveur web) et **sqlite3** (base SQLite). Il sert les fichiers du front et expose une API qui lit `data/epidemies.json`.

> Le back est déjà prêt dans ce dépôt. Les commandes ci-dessous documentent exactement comment il a été mis en place, pour que l’équipe puisse le reproduire/comprendre.

### 1) Créer le dossier et initialiser le projet Node

Depuis la racine du projet :

```bash
mkdir back
cd back
npm init -y
```

- `npm init -y` crée un fichier `package.json` avec la configuration par défaut du projet (nom, version, scripts, etc.).

### 2) Installer les dépendances

Toujours dans `back/` :

```bash
npm install express sqlite3
```

- **express** : framework pour créer le serveur HTTP et les routes API.
- **sqlite3** : module pour utiliser une base de données SQLite (prévu pour faire évoluer le stockage).

Cette commande crée/met à jour :

- `node_modules/` : dossier qui contient les dépendances téléchargées (ne pas modifier à la main, ne pas versionner) ;
- `package-lock.json` : verrouille les versions exactes installées.

### 3) Créer le serveur `back/server.js`

Créer le fichier `back/server.js` avec la logique suivante :

- importer les modules (`express`, `path`, `fs`) ;
- créer l’application Express ;
- servir les fichiers statiques du front (le dossier racine du projet) avec `express.static(...)` ;
- exposer la route `GET /api/epidemies` qui lit `data/epidemies.json` et renvoie le contenu en JSON ;
- démarrer le serveur sur le port `3000` (ou `process.env.PORT`).

Implémentation : voir [`back/server.js`](back/server.js).

### 4) Configurer les scripts npm

Dans `back/package.json`, ajouter les scripts de lancement :

```json
"scripts": {
  "start": "node server.js",
  "dev": "node --watch server.js"
}
```

- `npm start` : lance le serveur.
- `npm run dev` : lance le serveur en mode "watch" (redémarre automatiquement à chaque modification, Node 18+).

### 5) Ignorer `node_modules/` dans Git

Le dossier `node_modules/` est volumineux et se régénère avec `npm install`. Il ne doit pas être commité. Vérifier que le fichier `.gitignore` à la racine contient :

```text
node_modules/
```

## Structure du projet

```text
frontend-apprenant-brief03/
├── back/
│   ├── server.js            # Serveur Express (API + fichiers statiques)
│   ├── package.json
│   └── package-lock.json
├── data/
│   └── epidemies.json       # Données fictives des signalements
│   └── epidemies.db       # Vraie base de données fictives des signalements
├── images/
│   ├── SimplonTech.png
│   └── veille-sanitaire.jpg
├── index.html               # Page d'accueil (indicateurs)
├── presentation.html        # Présentation Simplon Tech / ECDC
├── epidemies.html           # Liste des épidémies avec filtre
├── simulation.html          # Page de présentation du futur outil SIR
├── accueil.js               # Logique de la page d'accueil
├── epidemies.js             # Logique de la page épidémies
├── styles.css               # Styles globaux
├── favicon.ico
├── .gitignore
└── README.md
```

## Lancer le projet (back-end)

1. **Installer les dépendances** (à faire une seule fois, ou après un changement de dépendances) :

   ```bash
   cd back
   npm install
   ```

   > Cette commande lit `back/package.json` et télécharge les dépendances dans `back/node_modules/`.

2. **Démarrer le serveur** :

   ```bash
   npm start
   ```

   Pour le développement (redémarrage automatique à chaque sauvegarde, Node 18+) :

   ```bash
   npm run dev
   ```

   Le terminal doit afficher quelque chose comme : `Serveur démarré sur http://localhost:3000`.

3. **Ouvrir le site** dans le navigateur :

   [http://localhost:3000](http://localhost:3000)

4. **Arrêter le serveur** : dans le terminal, appuyer sur `Ctrl + C`.

> Important : les commandes `npm install` / `npm start` doivent être lancées **depuis le dossier `back/`** (là où se trouve `package.json`). Si vous êtes à la racine du projet, faites d’abord `cd back`.

Le serveur Express sert les fichiers du front et expose l’API.

## API disponible

| Méthode | Route            | Description                            |
| ------- | ---------------- | -------------------------------------- |
| GET     | `/api/epidemies` | Retourne la liste des épidémies (JSON) |

Test rapide (dans un autre terminal, serveur lancé) :

```bash
curl http://localhost:3000/api/epidemies
```

Vous pouvez aussi ouvrir l’URL directement dans le navigateur : [http://localhost:3000/api/epidemies](http://localhost:3000/api/epidemies).

## Lancer le front seul (Live Server)

Il est aussi possible d'ouvrir le front sans le back, car les pages chargent directement `data/epidemies.json`.

1. Dans VS Code, installez l’extension **Live Server** (Ritwick Dey, `ritwickdey.liveserver`).[Fiche de l’extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.liveserver)
2. Ouvrez le dossier du projet dans VS Code.
3. Faites un clic droit sur `index.html` puis choisissez **Open with Live Server**.

> ⚠️ N'ouvrez pas `index.html` directement depuis le disque (`file://`) : le navigateur peut bloquer la requête `fetch` vers le fichier JSON. Utilisez Live Server ou le back-end Express.
> [Explication sur MDN](https://developer.mozilla.org/fr/docs/Web/HTTP/Guides/CORS/Errors/CORSRequestNotHttp)

## Notes

- Le dossier `back/node_modules/` est ignoré par Git (voir `.gitignore`).
