/**
 * Serveur back-end (Node.js + Express + SQLite)
 * ------------------------------------------------
 * - Sert les fichiers statiques du front (dossier racine du projet)
 * - Expose les endpoints GET pour lire les données depuis data/epidemies.db
 *
 * Lancer depuis le dossier back/ :
 *   npm install
 *   npm start
 */

const express = require("express");
const path = require("path");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
// Autorise les requêtes depuis une autre origine (utile en dev avec Live Server)
app.use(cors());
// Permet de lire le JSON dans le corps des requêtes (pour les futurs POST)
app.use(express.json());

// Sert les fichiers statiques du front (HTML, CSS, JS, images, data)
// __dirname = dossier back/, donc ".." = racine du projet
//Pour le moment optionnel, mais utile pour le front en dev (Live Server) :
const FRONT_DIR = path.join(__dirname, "..");
app.use(express.static(FRONT_DIR));

// ---------------------------------------------------------------------------
// GET /api/virus (alias /virus)
// Liste tous les virus (utilisé pour préremplir les paramètres / le stub front)
// ---------------------------------------------------------------------------
app.get(["/api/virus", "/virus"], (_req, res) => {
  db.all(
    `SELECT code_virus, nom, type,
            ROUND(taux_transmission, 2) AS taux_transmission,
            ROUND(taux_retrait, 2) AS taux_retrait
     FROM virus
     ORDER BY nom`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ---------------------------------------------------------------------------
// GET /api/virus/:id (alias /virus/:id)
// Récupère un virus par son code
// ---------------------------------------------------------------------------
app.get(["/api/virus/:id", "/virus/:id"], (req, res) => {
  db.get(
    `SELECT code_virus, nom, type,
            ROUND(taux_transmission, 2) AS taux_transmission,
            ROUND(taux_retrait, 2) AS taux_retrait
     FROM virus
     WHERE code_virus = ?`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ message: "Aucun virus trouvé avec l'id : " + req.params.id });
      }
      res.json(row);
    }
  );
});

// ---------------------------------------------------------------------------
// GET /api/epidemies
// Liste les épidémies depuis la BD (avec infos virus)
// ---------------------------------------------------------------------------
app.get("/api/epidemies", (_req, res) => {
  db.all(
    `SELECT e.code_epidemie, e.nom, e.date_debut, e.date_fin,
            e.code_virus, v.nom AS virus_nom,
            ROUND(v.taux_transmission, 2) AS taux_transmission,
            ROUND(v.taux_retrait, 2) AS taux_retrait,
            e.nombre_infectes
     FROM epidemie e
     JOIN virus v ON v.code_virus = e.code_virus
     ORDER BY e.date_debut DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ---------------------------------------------------------------------------
// GET /api/zones
// Liste les zones (population par zone, utile pour proposer une population)
// ---------------------------------------------------------------------------
app.get("/api/zones", (_req, res) => {
  db.all(
    `SELECT code_zone, nom, population
     FROM zone
     ORDER BY nom`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ---------------------------------------------------------------------------
// GET /api/simulations
// Liste les simulations enregistrées (pour un sélecteur côté front)
// ---------------------------------------------------------------------------
app.get("/api/simulations", (_req, res) => {
  db.all(
    `SELECT s.code_simulation, s.code_epidemie, e.nom AS epidemie_nom,
            s.date_lancement, s.scenario,
            s.population, s.infectes_initiaux,
            ROUND(s.taux_transmission, 2) AS taux_transmission,
            ROUND(s.taux_retrait, 2) AS taux_retrait,
            s.duree,
            s.capacite,
            ROUND(s.taux_hospitalisation, 2) AS taux_hospitalisation
     FROM simulation s
     JOIN epidemie e ON e.code_epidemie = s.code_epidemie
     ORDER BY s.date_lancement DESC, s.code_simulation DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// ---------------------------------------------------------------------------
// GET /api/simulations/:code
// Détail d'une simulation : paramètres + séries S/I/R + indicateurs.
// Les indicateurs sont calculés à la volée depuis la table resultat.
// Les valeurs calculées sont arrondies à 2 décimales.
// ---------------------------------------------------------------------------
app.get("/api/simulations/:code", (req, res) => {
  const code = req.params.code;

  // 1) Paramètres de la simulation (inclut capacite / taux_hospitalisation persistés)
  db.get(
    `SELECT s.code_simulation, s.code_epidemie, e.nom AS epidemie_nom,
            s.date_lancement, s.scenario,
            s.population, s.infectes_initiaux,
            ROUND(s.taux_transmission, 2) AS taux_transmission,
            ROUND(s.taux_retrait, 2) AS taux_retrait,
            s.duree,
            s.capacite,
            ROUND(s.taux_hospitalisation, 2) AS taux_hospitalisation
     FROM simulation s
     JOIN epidemie e ON e.code_epidemie = s.code_epidemie
     WHERE s.code_simulation = ?`,
    [code],
    (err, simulation) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!simulation) {
        return res.status(404).json({ message: "Aucune simulation trouvée avec le code : " + code });
      }

      // 2) Séries S / I / R par jour (pour le graphique Canvas)
      db.all(
        `SELECT jour,
                ROUND(S, 2) AS S,
                ROUND(I, 2) AS I,
                ROUND(R, 2) AS R
         FROM resultat
         WHERE code_simulation = ?
         ORDER BY jour ASC`,
        [code],
        (err2, series) => {
          if (err2) {
            return res.status(500).json({ error: err2.message });
          }

          // 3) Pic d'infectés + jour du pic
          db.get(
            `SELECT jour AS jour_pic, ROUND(I, 2) AS infectes_pic
             FROM resultat
             WHERE code_simulation = ?
             ORDER BY I DESC, jour ASC
             LIMIT 1`,
            [code],
            (err3, pic) => {
              if (err3) {
                return res.status(500).json({ error: err3.message });
              }

              // 4) Dernier jour (pour calculer le % de population ayant été infectée)
              db.get(
                `SELECT jour AS dernier_jour,
                        ROUND(S, 2) AS s_final,
                        ROUND(I, 2) AS i_final,
                        ROUND(R, 2) AS r_final
                 FROM resultat
                 WHERE code_simulation = ?
                 ORDER BY jour DESC
                 LIMIT 1`,
                [code],
                (err4, dernier) => {
                  if (err4) {
                    return res.status(500).json({ error: err4.message });
                  }

                  // 5) Indicateurs de saturation / lits (calculés à la volée)
                  //    besoin en lits (jour) = I * taux_hospitalisation / 100
                  //    saturation si besoin en lits > capacite
                  //    (ces valeurs dépendent de capacite/taux_hospitalisation persistés)
                  db.get(
                    `SELECT
                       (SELECT MIN(r.jour)
                        FROM resultat r
                        WHERE r.code_simulation = s.code_simulation
                          AND s.capacite IS NOT NULL
                          AND s.taux_hospitalisation IS NOT NULL
                          AND (r.I * s.taux_hospitalisation / 100.0) > s.capacite
                       ) AS premier_jour_saturation,
                       (SELECT COUNT(*)
                        FROM resultat r
                        WHERE r.code_simulation = s.code_simulation
                          AND s.capacite IS NOT NULL
                          AND s.taux_hospitalisation IS NOT NULL
                          AND (r.I * s.taux_hospitalisation / 100.0) > s.capacite
                       ) AS jours_saturation,
                       (SELECT ROUND(MAX(r.I * s.taux_hospitalisation / 100.0), 2)
                        FROM resultat r
                        WHERE r.code_simulation = s.code_simulation
                          AND s.taux_hospitalisation IS NOT NULL
                       ) AS besoin_max_lits
                     FROM simulation s
                     WHERE s.code_simulation = ?`,
                    [code],
                    (err5, saturation) => {
                      if (err5) {
                        return res.status(500).json({ error: err5.message });
                      }

                      // % de population ayant été infectée = ((population - S_final) / population) * 100
                      // Arrondi à 2 décimales.
                      let pourcentageInfectes = null;
                      if (dernier && simulation.population) {
                        pourcentageInfectes =
                          Math.round((((simulation.population - dernier.s_final) / simulation.population) * 100) * 100) / 100;
                      }

                      // Si capacité/taux d'hospitalisation ne sont pas renseignés (anciennes lignes),
                      // on renvoie null pour les indicateurs de saturation (plutôt qu'un faux 0).
                      const hasCapacite = simulation.capacite !== null && simulation.capacite !== undefined;
                      const hasTauxHosp = simulation.taux_hospitalisation !== null && simulation.taux_hospitalisation !== undefined;

                      // Réponse agrégée : tout ce dont la page simulation a besoin
                      res.json({
                        simulation,
                        series,
                        indicateurs: {
                          infectesPic: pic ? pic.infectes_pic : null,
                          jourPic: pic ? pic.jour_pic : null,
                          premierJourSaturation:
                            hasCapacite && hasTauxHosp && saturation && saturation.premier_jour_saturation !== null
                              ? saturation.premier_jour_saturation
                              : null,
                          joursSaturation: hasCapacite && hasTauxHosp && saturation ? saturation.jours_saturation : 0,
                          besoinMaxLits: hasTauxHosp && saturation ? saturation.besoin_max_lits : null,
                          pourcentageInfectes,
                        },
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

// ---------------------------------------------------------------------------
// Démarrage du serveur
// ---------------------------------------------------------------------------
// Avec Express 5, le callback de listen reçoit aussi une éventuelle erreur
// (ex. EADDRINUSE si le port est déjà occupé) : on la vérifie pour ne pas
// afficher un faux message "Serveur démarré" puis quitter silencieusement.
app.listen(PORT, (err) => {
  if (err) {
    console.error("Impossible de démarrer le serveur :", err.message);
    return;
  }
  console.log("Serveur démarré sur http://localhost:" + PORT);
});
