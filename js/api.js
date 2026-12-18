/* ============================================================
   API.JS
   Client générique pour parler au Web App Apps Script.
   Astuce CORS : Content-Type "text/plain" en POST => pas de
   preflight OPTIONS (que Apps Script ne sait pas gérer nativement).
   ============================================================ */

async function apiCall(action, payload = {}) {
  // Droits en écriture (js/permissions.js) : lève une Error en mode Lecture.
  if (window.URSPerm) URSPerm.verifierAppel(action, payload);
  let data;
  signalerAppel(1);
  try {
    const res = await fetch(GAS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...payload })
    });
    if (!res.ok) throw new Error(`Erreur réseau (${res.status})`);
    data = await res.json();
  } catch (err) {
    signalerConnexion(action, false);
    throw err;
  } finally {
    signalerAppel(-1);
  }
  signalerConnexion(action, true);
  if (!data.ok) throw new Error(data.error || "Erreur backend inconnue");
  return data.result;
}

// Début (+1) / fin (-1) d'un appel : sert au trait de chargement d'index.html.
function signalerAppel(delta) {
  window.dispatchEvent(new CustomEvent("ursapp:appel", { detail: { delta } }));
}

// Prévient la page de l'état de la connexion (écouté par index.html).
function signalerConnexion(action, ok) {
  window.dispatchEvent(new CustomEvent("ursapp:connexion", { detail: { action, ok } }));
}

// Raccourcis CRUD génériques : sheetName = nom de l'onglet Google Sheets
const api = {
  list: (sheetName) => apiCall("list", { sheet: sheetName }),
  create: (sheetName, record) => apiCall("create", { sheet: sheetName, record }),
  update: (sheetName, id, record) => apiCall("update", { sheet: sheetName, id, record }),
  remove: (sheetName, id) => apiCall("delete", { sheet: sheetName, id })
};
