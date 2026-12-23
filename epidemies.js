const filtre = document.querySelector('#statut');
const tableau = document.querySelector('#lignes-epidemies');
const etat = document.querySelector('#etat');
let epidemies = [];

function afficherEpidemies() {
  // On retire les anciennes lignes avant d’afficher les résultats du filtre.
  tableau.textContent = '';
  let nombreAffiche = 0;

  for (let i = 0; i < epidemies.length; i++) {
    const epidemie = epidemies[i];
    let statut = 'Terminée';
    let dateFin = epidemie.dateFin;

    if (dateFin === null) {
      statut = 'Active';
      dateFin = '—';
    }

    if (filtre.value !== 'Toutes' && filtre.value !== statut) {
      continue;
    }

    const ligne = document.createElement('tr');
    // L’ordre des valeurs correspond à celui des colonnes définies dans le HTML.
    const valeurs = [epidemie.nom, epidemie.zone, epidemie.dateDebut, dateFin, epidemie.nombreInfectes, statut];
    for (let j = 0; j < valeurs.length; j++) {
      const cellule = document.createElement('td');
      cellule.textContent = valeurs[j];
      ligne.appendChild(cellule);
    }

    // On ajoute un badge vert seulement pour les épidémies actives.
    if (statut === 'Active') {
      const celluleStatut = ligne.lastElementChild;
      celluleStatut.textContent = '';
      const badge = document.createElement('span');
      badge.className = 'badge-active';
      badge.textContent = statut;
      celluleStatut.appendChild(badge);
    }

    tableau.appendChild(ligne);
    nombreAffiche++;
  }

  if (nombreAffiche === 0) {
    etat.textContent = 'Aucun signalement pour ce filtre.';
  } else {
    etat.textContent = 'Signalements affichés (' + nombreAffiche + ')';
  }
}

async function chargerEpidemies() {
  etat.textContent = 'Chargement des données…';

  try {
    const reponse = await fetch('data/epidemies.json');
    if (!reponse.ok) {
      throw new Error('Le fichier JSON est inaccessible.');
    }

    epidemies = await reponse.json();
    if (!Array.isArray(epidemies)) {
      throw new Error('Une liste de signalements est attendue.');
    }

    afficherEpidemies();
    filtre.disabled = false;
  } catch {
    etat.textContent = 'Impossible de charger les données épidémiologiques.';
  }
}

// Le filtre utilise les données déjà chargées dans le navigateur.
filtre.addEventListener('change', afficherEpidemies);
chargerEpidemies();
