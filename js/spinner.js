/* ============================================================
   SPINNER.JS — unique point d'entrée des spinners (style : css/spinner.css).
   Spinner.html()          libellé « Chargement… » (liste, bloc) (à insérer dans un innerHTML)
   Spinner.tableRow(n, libelle)  ligne de chargement de tableau (colspan n) : texte
                           « Chargement… » (ou libelle) ; le trait bas de la ligne
                           d'en-têtes s'anime tant que cette ligne est présente
                           (voir css/spinner.css)
   Spinner.show(el)/hide(el)  conteneur estompé et inerte (.is_loading)
   Spinner.navbar(visible) spinner de la navbar (#navbar_loading)
   setBtnSaving(btn, saving, label)  bouton "Enregistrer..." (spinner + désactivation)
   ============================================================ */
const Spinner = {
  html(extraClass = "") {
    // Plus de rond orange : simple libellé (le tableau a son trait animé).
    const cls = extraClass ? `loading_text ${extraClass}` : "loading_text";
    return `<span class="${cls}" role="status">Chargement…</span>`;
  },
  tableRow(colspan, libelle = "Chargement…") {
    return `<tr class="table_state_row table_loading_row"><td colspan="${colspan}" role="status">${libelle}</td></tr>`;
  },
  show(el) {
    if (!el) return;
    el.classList.add("is_loading");
    el.setAttribute("aria-busy", "true");
  },
  hide(el) {
    if (!el) return;
    el.classList.remove("is_loading");
    el.removeAttribute("aria-busy");
  },
  navbar(visible) {
    const el = document.getElementById("navbar_loading");
    if (el) el.hidden = !visible;
  }
};

function setBtnSaving(btn, saving, savingLabel = "Enregistrement...") {
  if (!btn) return;
  if (saving) {
    if (btn.dataset.originalHtml === undefined) btn.dataset.originalHtml = btn.innerHTML;
    btn.innerHTML = `<span class="spinner spinner_inline"></span> ${savingLabel}`;
    btn.classList.add("btn_saving");
    btn.disabled = true;
  } else {
    if (btn.dataset.originalHtml !== undefined) btn.innerHTML = btn.dataset.originalHtml;
    btn.classList.remove("btn_saving");
    btn.disabled = false;
  }
}
