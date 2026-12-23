const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Dossier racine du front (les fichiers HTML/CSS/JS sont à la racine du projet)
const FRONT_DIR = path.join(__dirname, "..");
const DATA_FILE = path.join(FRONT_DIR, "data", "epidemies.json");

app.use(express.json());

// Sert les fichiers statiques du front (HTML, CSS, JS, images, data)
app.use(express.static(FRONT_DIR));

// API : renvoie la liste des épidémies depuis le fichier JSON
app.get("/api/epidemies", (_req, res) => {
  fs.readFile(DATA_FILE, "utf-8", (err, content) => {
    if (err) {
      return res.status(500).json({ error: "Impossible de lire les données." });
    }
    try {
      const data = JSON.parse(content);
      return res.json(data);
    } catch {
      return res.status(500).json({ error: "Données JSON invalides." });
    }
  });
});

// Page d'accueil par défaut
app.get("/", (_req, res) => {
  res.sendFile(path.join(FRONT_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
