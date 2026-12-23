/**
 * Accueil (index.html) : indicateurs chargés depuis le back-end Express/SQLite.
 * Remplace l'ancien fetch du fichier statique data/epidemies.json.
 */

// Le front peut être ouvert via Live Server (port 5500) : on cible explicitement
// le back-end Express sur le port 3000 (CORS activé côté serveur).
const API_BASE = "http://localhost:3000";
const API_EPIDEMIES = `${API_BASE}/api/epidemies`;
const API_ZONES = `${API_BASE}/api/zones`;

// Vérifie que la réponse HTTP est valide avant de la convertir en JSON.
const verifierReponse = (reponse) => {
  if (!reponse.ok) {
    throw new Error(`Erreur HTTP ${reponse.status}`);
  }
  return reponse.json();
};

// Supprime les doublons d'épidémies sur leur identifiant (code_epidemie).
const dedupliquerEpidemies = (epidemies) => {
  const codesVus = new Set();

  return epidemies.filter((epidemie) => {
    const cle = epidemie.code_epidemie ?? epidemie.nom;
    if (codesVus.has(cle)) return false;
    codesVus.add(cle);
    return true;
  });
};

// Met à jour les compteurs de la page à partir des données de la BD.
const afficherIndicateurs = ({ epidemies, zones }) => {
  const listeUnique = dedupliquerEpidemies(epidemies);

  // Une date de fin nulle signale une épidémie encore active.
  const totalActives = listeUnique.filter((epidemie) => epidemie.date_fin === null).length;

  // Somme des infectés via reduce (arrondi pour éviter les dérives décimales).
  const totalInfectes = listeUnique.reduce(
    (total, epidemie) => total + Number(epidemie.nombre_infectes ?? 0),
    0
  );

  const indicateurs = {
    "#total-epidemies": listeUnique.length,
    "#total-actives": totalActives,
    "#total-zones": zones.length,
    "#total-infectes": totalInfectes,
  };

  Object.entries(indicateurs).forEach(([selecteur, valeur]) => {
    document.querySelector(selecteur).textContent = valeur;
  });
};

const chargerIndicateurs = async () => {
  const etat = document.querySelector("#etat");
  etat.textContent = "Chargement des données…";

  try {
    // Les deux requêtes sont indépendantes : on les lance en parallèle.
    const [epidemies, zones] = await Promise.all([
      fetch(API_EPIDEMIES).then(verifierReponse),
      fetch(API_ZONES).then(verifierReponse),
    ]);

    if (!Array.isArray(epidemies) || !Array.isArray(zones)) {
      throw new Error("Liste de signalements attendue.");
    }

    afficherIndicateurs({ epidemies, zones });
    etat.textContent = "";
  } catch (erreur) {
    console.error("Chargement des indicateurs impossible :", erreur);
    etat.textContent = "Impossible de charger les données épidémiologiques.";
  }
};

chargerIndicateurs();
