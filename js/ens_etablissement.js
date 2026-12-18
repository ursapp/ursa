// js/ens_etablissement.js
// Un enregistrement "ensform" appartient à l'établissement de la classe si sa
// colonne "Etablissement" correspond au sigle OU au nom complet du partenaire
// (comparaison insensible à la casse et aux espaces).
function ensDeEtablissement(rec, etabClasse, partenaires) {
  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const cible = norm(etabClasse);
  if (!cible) return false;
  const eEns = norm(rec && rec["Etablissement"]);
  if (!eEns) return false;
  if (eEns === cible) return true;
  // la classe stocke le sigle (à défaut le nom) : on élargit au partenaire correspondant
  const p = (partenaires || []).find((x) => norm(x["Sigle"]) === cible || norm(x["Etablissement"]) === cible);
  return !!p && (eEns === norm(p["Sigle"]) || eEns === norm(p["Etablissement"]));
}
