// Navigation (par le # de l'adresse), pages et carte mentale
{
const main = el("main"), known = () => mem.ok || (mem.ok = {});
const band = (s, c = "") => `<section class="band ${c}"><div class="in">${s}</div></section>`;
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${tx(t)}</a>`;
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const formes = a => `<ul class="form" style="margin-top:0">${a.map(([x, y]) => `<li><b>${tx(x)}</b><span>${tx(y)}</span></li>`).join("")}</ul>`;

// iPhone d'avant iOS 17.5 : pas de couleurs doubles clair/sombre, on garde les claires
const clair = CSS.supports("color", "light-dark(#fff,#000)") ? s => s : s => s.replace(/light-dark\(([^,]+),[^)]*\)/g, "$1");
const TEINTES = ["var(--ph)", "var(--ne)", "var(--pe)", "var(--l1)", "var(--l3)", "var(--ink)"];
const carte = ([c, b]) => {
 const br = (x, i) => `<div class="br" style="--c:${TEINTES[i % 6]}"><b>${tx(x[0])}</b><ul>${x[1].map(t => `<li>${tx(t)}</li>`).join("")}</ul></div>`, h = Math.ceil(b.length / 2);
 return `<div class="map" id="map"><svg aria-hidden="true"></svg><div class="side">${b.slice(0, h).map(br).join("")}</div><div class="mid">${tx(c)}</div><div class="side">${b.slice(h).map((x, i) => br(x, i + h)).join("")}</div></div>`;
};
const traits = () => {
 const m = el("map"); if (!m) return; const o = m.getBoundingClientRect(), c = m.querySelector(".mid").getBoundingClientRect(), s = m.querySelector("svg"), cx = c.left + c.width / 2 - o.left, cy = c.top + c.height / 2 - o.top;
 s.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
 s.innerHTML = [...m.querySelectorAll(".br")].map(e => { const r = e.getBoundingClientRect(), g = r.right < c.left + c.width / 2, x = (g ? r.right : r.left) - o.left, y = r.bottom - o.top - 2, k = (cx + x) / 2; return `<path d="M${cx} ${cy}C${k} ${cy} ${k} ${y} ${x} ${y}" fill="none" stroke="${e.style.getPropertyValue("--c")}" stroke-width="4"/>`; }).join("");
};
const taille = new ResizeObserver(traits);

const prochaine = () => {
 const d = new Date(), auj = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, n = DATES.find(x => x[0] >= auj);
 if (!n) return "";
 const deb = n[0] === "2027-06-04" ? new Date(2027, 4, 24) : new Date(...n[0].split("-").map((v, i) => i === 1 ? v - 1 : +v)), j = Math.round((deb - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
 return `<div class="next"><b>${j > 0 ? `Premières épreuves dans ${j} jours`.replace("Premières épreuves", n === DATES[0] ? "Premières épreuves écrites" : "Prochaine date") : "C'est maintenant"}</b><span>${tx(n[1] + " : " + n[2])}</span><a href="#ccf">Voir le calendrier</a></div>`;
};
const liste = () => `<div class="groups">${GROUPES.map((g, i) => `<div><h3>${tx(g)}</h3><ul>${FICHES.filter(f => f.g === i).map(f => `<li><a href="#${f.id}"><span class="tick${known()[f.id] ? " on" : ""}" aria-hidden="true">${known()[f.id] ? "✓" : ""}</span>${tx(f.t)}</a></li>`).join("")}</ul></div>`).join("")}</div>`;

const pages = {
 accueil() {
  const n = FICHES.filter(f => known()[f.id]).length;
  main.innerHTML = `<section class="hero"><div class="txt"><div class="in"><h1>Tout le bac pro MELEC en ${FICHES.length} fiches</h1><p>${tx("Clique sur une étiquette du dessin, ou choisis une fiche dans la liste. Chaque fiche a un schéma, les mots-clés, ce qu'il faut retenir et une carte mentale.")} <span class="hint">Fais glisser le dessin pour tout voir.</span></p></div></div><div class="scroll">${clair(SCENE).replace(/'/g, "’")}</div></section>${prochaine()}`
   + band(`<div class="top2"><div><h2>Les fiches</h2><p>${n ? `${n} fiche${n > 1 ? "s" : ""} sur ${FICHES.length} déjà comprise${n > 1 ? "s" : ""}` : "Commence par « Les bases », puis suis l’ordre."}</p></div><input id="q" type="search" placeholder="Chercher un mot : DDR, COP, GRAFCET…" aria-label="Chercher un mot"></div><div id="res">${liste()}</div>`);
  const sc = main.querySelector(".hero .scroll"); if (sc.scrollWidth > sc.clientWidth) sc.scrollLeft = sc.scrollWidth * .47;
  el("q").addEventListener("input", e => {
   const q = plain(e.target.value.trim()); if (q.length < 2) { el("res").innerHTML = liste(); return; }
   const r = []; FICHES.forEach(f => { if (plain(f.t).includes(q)) r.push([f, "", "Fiche complète"]); f.k.filter(k => plain(k[0]).includes(q) || q.length > 3 && plain(k[1]).includes(q)).forEach(k => r.push([f, k[0], k[1]])); });
   el("res").innerHTML = r.length ? r.slice(0, 30).map(([f, a, b]) => `<a class="hit" href="#${f.id}"><b>${tx(a || f.t)}</b> ${tx(b)}${a ? ` <span style="color:var(--soft)">(${tx(f.t)})</span>` : ""}</a>`).join("") : `<p>Aucun mot trouvé. Essaie plus court, par exemple « moteur » ou « terre ».</p>`;
  });
 },
 fiche(f) {
  const i = FICHES.indexOf(f), a = FICHES[i - 1], b = FICHES[i + 1], g = FIG[f.id];
  main.innerHTML = `<section class="band head"><div class="in"><a href="#accueil">Toutes les fiches</a><h1>${tx(f.t)}</h1><p class="ess">${tx(f.s)}</p><div class="meta"><span>Pour le CCF : ${f.e}</span><span>Compétences ${f.c}</span><button type="button" id="ok" aria-pressed="${!!known()[f.id]}"></button></div></div></section>`
   + band(`<h2>En image</h2>${clair(g.html)}`, "fig")
   + band(`<div class="two"><div><div class="sub"><h2>Les mots-clés</h2><button type="button" id="hid" aria-pressed="false">Me tester</button></div><dl id="mots">${f.k.map(([k, d]) => `<div><dt>${tx(k)}</dt><dd>${tx(d)}</dd></div>`).join("")}</dl></div><div><div class="sub" style="min-height:44px"><h2>À retenir</h2></div><ul class="keep">${f.n.map(x => `<li>${tx(x)}</li>`).join("")}</ul>${f.f.length ? `<h3 style="margin:28px 0 8px">Les formules</h3>${formes(f.f)}` : ""}<div class="trap"><b>Le piège</b>${tx(f.w)}</div></div></div>`)
   + band(`<h2 style="margin-bottom:26px">La carte mentale</h2>${carte(f.m)}<div class="pn">${a ? `<a href="#${a.id}">Avant : ${tx(a.t)}</a>` : "<span></span>"}${b ? `<a href="#${b.id}">Après : ${tx(b.t)}</a>` : `<a href="#ccf">Après : le CCF</a>`}</div>`, "fig");
  const ok = el("ok"), lab = () => { const v = !!known()[f.id]; ok.setAttribute("aria-pressed", v); ok.textContent = v ? "Fiche comprise ✓" : tx("J'ai compris cette fiche"); };
  ok.onclick = () => { known()[f.id] ? delete known()[f.id] : known()[f.id] = 1; save(); lab(); }; lab();
  const h = el("hid"), m = el("mots");
  h.onclick = () => { const v = m.classList.toggle("hide"); h.setAttribute("aria-pressed", v); h.textContent = v ? "Tout montrer" : "Me tester"; m.querySelectorAll("dd").forEach(d => { d.classList.remove("see"); v ? (d.tabIndex = 0, d.setAttribute("role", "button"), d.setAttribute("aria-label", "Montrer la définition")) : (d.removeAttribute("tabindex"), d.removeAttribute("role"), d.removeAttribute("aria-label")); }); };
  const see = e => { const d = e.target.closest("dd"); if (d && m.classList.contains("hide")) { d.classList.toggle("see"); d.classList.contains("see") ? d.removeAttribute("aria-label") : d.setAttribute("aria-label", "Montrer la définition"); } };
  m.onclick = see; m.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); see(e); } };
  g.go && g.go(); taille.observe(el("map")); traits();
 },
 ccf() {
  main.innerHTML = `<section class="band head"><div class="in"><h1>${tx("Le CCF : 12 points de coefficient sur 26")}</h1><p class="ess">${tx("Les trois épreuves professionnelles se passent en contrôle en cours de formation, au lycée et en entreprise. Il n'y a pas un seul grand jour : tes professeurs suivent tes compétences toute l'année.")}</p></div></section>`
   + band(`<h2>Le poids de chaque épreuve</h2>` + fig(bars([["E31 Réalisation et mise en service", 80, "7", "r"], ["E5 Français, histoire-géo, EMC", 57, "5"], ["E2 Préparation", 34, "3", "r"], ["E1 Maths et physique-chimie", 34, "3"], ["E32 Maintenance", 23, "2", "r"], ["E4 Langue vivante", 23, "2"], ["E33 Économie-gestion", 11, "1"], ["E34 Prévention santé environnement", 11, "1"], ["E6 Arts appliqués", 11, "1"], ["E7 Sport", 11, "1"]]), "Coefficients du référentiel de 2024. En rouge : les épreuves professionnelles en CCF. L'oral de projet s'ajoute à part."), "fig")
   + band(`<h2 style="margin-bottom:22px">Ce que l'on attend de toi</h2><div class="three">${EPREUVES.map(e => `<div><h3>${e.n} : ${tx(e.t)}<small>Coefficient ${e.c}</small></h3><p style="margin-top:10px">${tx(e.v)}</p><ul>${e.comp.map(c => `<li>${tx(c)}</li>`).join("")}</ul></div>`).join("")}</div>`.replace(/l'on/g, "l’on"))
   + band(`<h2 style="margin-bottom:22px">Comment la note est décidée</h2>` + fig(steps([["Livret de suivi", "Chaque activité au lycée ou en stage montre une compétence."], ["Deux bilans par an", "Un entretien de 15 minutes maximum avec un professeur."], ["Commission", "Au moins deux professeurs et un professionnel regardent ton parcours."], ["Proposition de note", "Elle se fait avec la grille nationale. Le jury décide à la fin."]]), "Le stage compte vraiment : 22 semaines de PFMP sur les trois ans, et elles peuvent servir à prouver tes compétences."), "fig")
   + band(`<div class="two"><div><h2 style="margin-bottom:14px">Es-tu prêt ?</h2><div class="todo">${CHECK.map((c, i) => `<label for="ck${i}"><input type="checkbox" id="ck${i}"${mem["ck" + i] ? " checked" : ""}><span>${tx(c)}</span></label>`).join("")}</div></div><div><h2 style="margin-bottom:14px">Le calendrier 2027</h2><ul class="dates">${DATES.map(d => `<li><b>${tx(d[1])}</b><span>${tx(d[2])}</span></li>`).join("")}</ul><p style="margin-top:14px;color:var(--soft)">${tx("Dates publiées par le CIDJ, le CNED et L'Étudiant. Ta convocation est la seule qui compte. Les dates des CCF sont fixées par ton lycée.")}</p></div></div>`);
  main.querySelectorAll(".todo input").forEach(c => c.onchange = () => { mem[c.id] = c.checked; save(); });
 },
 memo() {
  main.innerHTML = `<section class="band head"><div class="in"><h1>Formules et symboles</h1><p class="ess">${tx("Tout ce qui se calcule et tout ce qui se dessine, sur une seule page.")}</p></div></section>`
   + band(`<h2 style="margin-bottom:22px">Les symboles des schémas</h2>` + fig(`<ul class="sym">${SYMB.map(([s, n, d]) => `<li><svg viewBox="0 0 60 60" aria-hidden="true">${S[s]}</svg><b>${tx(n)}</b><span>${tx(d)}</span></li>`).join("")}</ul>`), "fig")
   + band(`<h2 style="margin-bottom:22px">Les formules</h2><div class="three">${FICHES.filter(f => f.f.length).map(f => `<div><h3 style="margin-bottom:6px"><a href="#${f.id}">${tx(f.t)}</a></h3>${formes(f.f)}</div>`).join("")}</div>`);
 },
 sources() {
  const l = a => `<ul class="keep">${a.map(([t, d, u]) => `<li>${link(u, t)}<br>${tx(d)}</li>`).join("")}</ul>`;
  main.innerHTML = `<section class="band head"><div class="in"><h1>Les sources</h1><p class="ess">${tx("Le programme et les coefficients viennent du référentiel officiel. Pour la norme, le texte complet est payant : les valeurs viennent de guides, donc vérifie-les avec les documents de ton lycée.")}</p></div></section>`
   + band(`<div class="two"><div><h2 style="margin-bottom:12px">Lues pour écrire ces fiches</h2>${l(SRC1)}</div><div><h2 style="margin-bottom:12px">Pour aller plus loin</h2>${l(SRC2)}</div></div>`);
 }
};

let avant = "", place = 0;
const route = () => {
 if (avant === "accueil") place = scrollY;
 const h = location.hash.slice(1) || "accueil", f = FICHES.find(x => x.id === h), p = f ? "fiche" : pages[h] && h !== "fiche" ? h : "accueil";
 taille.disconnect(); pages[p](f);
 document.querySelectorAll("nav a").forEach(a => { const u = a.hash.slice(1); (u === p || u === "accueil" && p === "fiche") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
 scrollTo(0, p === "accueil" && avant === "fiche" ? place : 0); // retour à la liste : on revient au même endroit
 avant = p;
};
addEventListener("hashchange", route);
route();
}
