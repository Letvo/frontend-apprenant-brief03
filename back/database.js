const sqlite3 = require("sqlite3").verbose();


const db = new sqlite3.Database("../data/epidemies.db",(err)=>{
    if(err) {console.error("ERREUR BASE DE DONNEES: " + err.message);}
    else{console.log("CONNEXION A LA BASE DE DONNEES REUSSIE");};
});

module.exports = db;