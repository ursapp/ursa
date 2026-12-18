/* ============================================================
   NAVBAR_MOBILE.JS
   Mobile (<= 1080px) :
   1) Pages "métier" (.navbar_metier) : les boutons d'action et
      "Se déconnecter" (.navbar_actions_col) sont rangés dans un menu
      hamburger, empilés sous le bouton ; l'icône du fil d'ariane (comme
      sur les pages à sidebar, pop-in au clic) vient juste après.
   2) .page_eyebrow : réduit à sa première partie ("DTI · Droits de
      tirage individuels" -> "DTI"). Le texte complet est conservé
      (title) et réaffiché sur grand écran.
   3) Boutons passés en icône seule : libellé conservé en title /
      aria-label pour rester identifiable.
   4) Pages métier : les stats d'en-tête de bloc (.block_metiers_status)
      sont remplacées par une icône (même style que l'icône lien « virement commun » de pp.html) ;
      un clic affiche leur contenu courant dans une pop-in.
   ============================================================ */
(function () {
  const mq = window.matchMedia("(max-width: 1080px)");

  /* Icône du fil d'ariane + pop-in (même rendu que js/navbar_breadcrumb.js,
     qui ignore les pages métier). Placée juste après le hamburger. */
  function initBreadcrumbIcon(navbar, after) {
    const bc = navbar.querySelector(".navbar_breadcrumb");
    if (!bc) return;
    const t = document.createElement("button");
    t.type = "button";
    t.className = "navbar_breadcrumb_toggle";
    t.setAttribute("aria-label", "Afficher le fil d'ariane");
    t.innerHTML = '<i class="bi bi-signpost-split"></i>';
    const pop = document.createElement("div");
    pop.className = "navbar_breadcrumb_popover";
    pop.innerHTML = bc.innerHTML;
    pop.hidden = true;
    after.insertAdjacentElement("afterend", t);
    document.body.appendChild(pop);
    const sync = () => { t.hidden = bc.hidden; if (bc.hidden) pop.hidden = true; };
    sync();
    new MutationObserver(sync).observe(bc, { attributes: true, attributeFilter: ["hidden"] });
    // Exclusion mutuelle avec le menu des boutons (voir initMenu).
    navbar.addEventListener("navpanel", (e) => { if (e.detail !== "bc") pop.hidden = true; });
    t.addEventListener("click", (e) => {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
      if (!pop.hidden) navbar.dispatchEvent(new CustomEvent("navpanel", { detail: "bc" }));
    });
    document.addEventListener("click", (e) => { if (!pop.hidden && !pop.contains(e.target) && e.target !== t) pop.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") pop.hidden = true; });
  }

  /* ---------- 1) Menu hamburger des pages métier ---------- */
  function initMenu() {
    const navbar = document.querySelector(".navbar_metier");
    const col = navbar && navbar.querySelector(".navbar_actions_col");
    if (!col) return;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "navbar_menu_toggle";
    toggle.setAttribute("aria-label", "Menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<i class="bi bi-list"></i>';
    navbar.querySelector(".navbar_actions").prepend(toggle);
    initBreadcrumbIcon(navbar, toggle);
    const setOpen = (open) => {
      navbar.classList.toggle("menu_open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) navbar.dispatchEvent(new CustomEvent("navpanel", { detail: "menu" }));
    };
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!navbar.classList.contains("menu_open"));
    });
    navbar.addEventListener("navpanel", (e) => { if (e.detail !== "menu") setOpen(false); });
    document.addEventListener("click", (e) => {
      if (navbar.classList.contains("menu_open") && !col.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    mq.addEventListener("change", () => setOpen(false));
  }

  /* ---------- 2) Eyebrow : première partie seulement ---------- */
  function wrapEyebrow(el) {
    if (el.children.length) return;
    const txt = el.textContent;
    const i = txt.indexOf("·");
    if (i < 0) return;
    el.title = txt.trim();
    el.textContent = "";
    const first = document.createElement("span");
    first.textContent = txt.slice(0, i).trim();
    const rest = document.createElement("span");
    rest.className = "eyebrow_rest";
    rest.textContent = " " + txt.slice(i);
    rest.hidden = mq.matches;
    el.append(first, rest);
  }
  function initEyebrow() {
    document.querySelectorAll(".page_eyebrow").forEach((el) => {
      wrapEyebrow(el);
      // Texte réassigné dynamiquement (ex. class.html en mode invité).
      new MutationObserver(() => wrapEyebrow(el)).observe(el, { childList: true, characterData: true });
    });
    mq.addEventListener("change", () => {
      document.querySelectorAll(".page_eyebrow .eyebrow_rest").forEach((r) => { r.hidden = mq.matches; });
    });
  }

  /* ---------- 3) Boutons icône seule (mobile) ----------
     Marque .btn_icon_only sur tout bouton btn_* qui a une icône + un libellé
     (y compris rendu dynamiquement : tableaux, modales), sans dépendre de
     :has(). Le libellé reste en title / aria-label. */
  function tagButtons(root) {
    (root || document).querySelectorAll('[class*="btn_"]').forEach((b) => {
      if (b.classList.contains("btn_icon_only") || !b.querySelector("i, svg")) return;
      const t = b.textContent.replace(/\s+/g, " ").trim();
      if (!t) return;
      b.classList.add("btn_icon_only");
      if (!b.title) b.title = t;
      if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", t);
    });
  }
  function initButtons() {
    tagButtons();
    let raf = 0;
    new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; tagButtons(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- 4) Stats d'en-tête de bloc -> icône + pop-in (pages métier) ---------- */
  function initStats() {
    if (!document.querySelector(".navbar_metier")) return;
    const pop = document.createElement("div");
    pop.className = "block_stats_popover";
    pop.hidden = true;
    document.body.appendChild(pop);
    let current = null;
    const close = () => {
      pop.hidden = true;
      if (current) current.classList.remove("is_open");
      current = null;
    };
    document.querySelectorAll(".block_metiers_header .block_metiers_status").forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "block_stats_toggle";
      btn.title = "Statistiques";
      btn.setAttribute("aria-label", "Statistiques");
      btn.innerHTML = '<i class="bi bi-bar-chart-line"></i>';
      const titre = st.closest(".block_metiers_header").querySelector("h2, h3");
      if (titre) titre.insertAdjacentElement("afterend", btn);
      else st.insertAdjacentElement("beforebegin", btn);
      const sync = () => { btn.hidden = !st.textContent.trim(); };
      sync();
      new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (current === btn) return close();
        if (current) close();
        const clone = st.cloneNode(true);
        clone.removeAttribute("id");
        clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
        pop.replaceChildren(clone);
        const r = btn.getBoundingClientRect();
        pop.style.top = r.bottom + 6 + "px";
        pop.style.right = Math.max(8, window.innerWidth - r.right) + "px";
        pop.hidden = false;
        current = btn;
        btn.classList.add("is_open");
      });
    });
    document.addEventListener("click", (e) => { if (!pop.hidden && !pop.contains(e.target)) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("scroll", close, { passive: true });
    mq.addEventListener("change", close);
  }

  function init() { initMenu(); initEyebrow(); initButtons(); initStats(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
