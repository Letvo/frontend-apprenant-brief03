function afficherIndicateurs(epidemies) {
  let totalActives = 0;
  let totalInfectes = 0;
  const zones = [];

  for (let i = 0; i < epidemies.length; i++) {
    const epidemie = epidemies[i];
    totalInfectes += epidemie.nombreInfectes;

    // Une date de fin nulle indique que l’épidémie est encore active.
    if (epidemie.dateFin === null) {
      totalActives++;
    }

    // On ajoute chaque nom de zone une seule fois pour éviter de la compter deux fois.
    if (!zones.includes(epidemie.zone)) {
      zones.push(epidemie.zone);
    }
  }

  document.querySelector("#total-epidemies").textContent = epidemies.length;
  document.querySelector("#total-actives").textContent = totalActives;
  document.querySelector("#total-zones").textContent = zones.length;
  document.querySelector("#total-infectes").textContent = totalInfectes;
}

async function chargerIndicateurs() {
  const etat = document.querySelector("#etat");
  etat.textContent = "Chargement des données…";

  try {
    // Le navigateur demande le fichier JSON au serveur HTTP qui sert la page.
    const reponse = await fetch("data/epidemies.json");
    if (!reponse.ok) {
      throw new Error("Le fichier JSON est inaccessible.");
    }

    // La réponse JSON devient une valeur JavaScript que notre boucle peut parcourir.
    const epidemies = await reponse.json();
    if (!Array.isArray(epidemies)) {
      throw new Error("Une liste de signalements est attendue.");
    }

    afficherIndicateurs(epidemies);
    etat.textContent = "";
  } catch {
    etat.textContent = "Impossible de charger les données épidémiologiques.";
  }
}

chargerIndicateurs();
