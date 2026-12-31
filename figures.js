// Schémas (SVG) et petits simulateurs. FIG[id] = { html, go } : go() branche les réglages une fois la fiche affichée.
const tx = s => String(s).replace(/'/g, "’").replace(/ ([:;?!»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(S7|\b[04])-(?=\d)/g, "$1-\u2060").replace(/(\d) °C/g, "$1\u00a0°C").replace(/(\d) (?=(V|A|mA|kA|kV|W|kW|kWh|kVA|mm²|mm|cm|m|m²|Ω|MΩ|lx|K|h|ms|s|In|Hz)(?![\wà-ÿ]))/g, "$1\u00a0");
const T = (x, y, s, c = "", a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${tx(s)}</text>`;
const P = (d, c = "") => `<path class="wi ${c}" d="${d}"/>`;
const B = (x, y, w, h, c = "") => `<rect class="box ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
const C = (x, y, r, c = "box") => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${tx(label).replace(/"/g, "")}">${body}</svg>`;
const wide = s => `<div class="scroll">${s}</div>`;
const fig = (body, cap = "") => `<figure>${body}${cap ? `<figcaption>${tx(cap)}</figcaption>` : ""}</figure>`;
const h3 = s => `<h3>${tx(s)}</h3>`;
const steps = a => `<ol class="steps">${a.map(([b, t], i) => `<li><span class="n">${i + 1}</span><b>${tx(b)}</b>${tx(t)}</li>`).join("")}</ol>`;
const flow = a => `<ol class="flow">${a.map(([b, t]) => `<li><b>${tx(b)}</b><span>${tx(t)}</span></li>`).join("")}</ol>`;
const bars = a => `<ul class="bars">${a.map(([l, w, v, c = "", s = ""]) => `<li class="${c}"><span>${tx(l)}${s ? `<span>${tx(s)}</span>` : ""}</span><div class="v"><i style="width:${w}%"></i><em>${tx(v)}</em></div></li>`).join("")}</ul>`;
const range = (id, label, min, max, val, unit, step = 1) => `<label for="${id}"><span>${tx(label)} : <output id="${id}-o"></output> ${unit}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const el = i => document.getElementById(i);
const put = (i, v) => { const e = el(i); if (e) e.textContent = tx(v); };
const nb = (x, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
// Réglages gardés dans le navigateur de l'élève
let mem = {}; try { mem = JSON.parse(localStorage.getItem("melec") || "{}"); } catch (e) { mem = {}; }
const save = () => { try { localStorage.setItem("melec", JSON.stringify(mem)); } catch (e) { /* stockage bloqué : le site marche quand même */ } };
const watch = (ids, f) => { ids.forEach(i => { const e = el(i); if (mem[i] !== undefined) e.value = mem[i]; e.addEventListener("input", () => { mem[i] = e.value; save(); f(); }); }); f(); };
const val = i => { const e = el(i); put(i + "-o", nb(+e.value, 2)); return +e.value; };

// Symboles normalisés, dessinés dans un carré de 60 (fil qui entre en haut, sort en bas)
const S = {
 no: `<path class="wi" d="M30 2V20M30 40V58M30 40L16 20"/>`,
 nc: `<path class="wi" d="M30 2V20H42M30 40V58M30 40L40 17"/>`,
 bobine: `<path class="wi" d="M30 2V20M30 40V58"/><rect class="box" x="12" y="20" width="36" height="20"/>`,
 fusible: `<path class="wi" d="M30 2V58"/><rect class="wi" x="21" y="14" width="18" height="32"/>`,
 disj: `<path class="wi" d="M30 2V20M30 40V58M30 40L16 20M25 15L35 25M35 15L25 25"/>`,
 ddr: `<path class="wi" d="M30 2V14M30 32V58M30 32L16 14M25 9L35 19M35 9L25 19"/><ellipse class="wi" cx="30" cy="46" rx="13" ry="5"/>`,
 sect: `<path class="wi" d="M30 2V20M22 20H38M30 40V58M30 40L16 20"/>`,
 inter: `<path class="wi" d="M30 2V14M22 14H38M30 40V58M30 40L16 21"/><circle class="wi" cx="30" cy="19" r="4"/>`,
 contacteur: `<path class="wi" d="M30 2V20M30 40V58M30 40L16 20M24 20a6 6 0 0 1 12 0"/>`,
 therm: `<rect class="box" x="8" y="18" width="44" height="24"/><path class="wi" d="M30 2V24H40V36H30V58"/>`,
 moteur: `<circle class="box" cx="30" cy="32" r="22"/><path class="wi" d="M30 2V10"/><text x="30" y="33" text-anchor="middle" style="font-size:16px;font-weight:600">M</text><text x="30" y="47" text-anchor="middle" style="font-size:13px">3~</text>`,
 lampe: `<path class="wi" d="M30 2V14M30 46V58"/><circle class="box" cx="30" cy="30" r="16"/><path class="wi" d="M19 19L41 41M41 19L19 41"/>`,
 prise: `<path class="wi" d="M30 58V38M12 20A18 18 0 0 0 48 20M12 38H48"/>`,
 terre: `<path class="wi we" d="M30 6V32M12 32H48M19 40H41M26 48H34"/>`,
 transfo: `<path class="wi" d="M30 2V9M30 51V58"/><circle class="wi" cx="30" cy="23" r="14"/><circle class="wi" cx="30" cy="37" r="14"/>`,
 bp: `<path class="wi" d="M30 2V20M30 40V58M30 40L16 20M23 30H8M8 24V36"/>`
};
const at = (n, x, y, k = 1) => `<g transform="translate(${x - 30 * k} ${y}) scale(${k})">${S[n]}</g>`;
const SYMB = [["disj", "Disjoncteur", "protège"], ["ddr", "Disjoncteur différentiel", "protège les personnes"], ["fusible", "Fusible", "protège"], ["sect", "Sectionneur", "isole"], ["inter", "Interrupteur-sectionneur", "isole et coupe en charge"], ["contacteur", "Contacteur (pôle)", "commande à distance"], ["therm", "Relais thermique", "surcharge moteur"], ["bobine", "Bobine", "contacteur, relais"], ["no", "Contact NO", "ouvert au repos"], ["nc", "Contact NC", "fermé au repos"], ["bp", "Bouton-poussoir NO", "marche"], ["moteur", "Moteur triphasé", ""], ["transfo", "Transformateur", ""], ["lampe", "Lampe", ""], ["prise", "Prise de courant", "2P+T : avec une barre"], ["terre", "Terre", ""]];

const wave = (w, h, f, cls, x0 = 0, y0 = h / 2, amp = h * .4) => { let d = ""; for (let i = 0; i <= 120; i++) d += (i ? "L" : "M") + (x0 + w * i / 120).toFixed(1) + " " + (y0 - amp * f(i / 120)).toFixed(1); return P(d, cls); };
const sin = Math.sin, PI2 = Math.PI * 2;

const FIG = {};

FIG.lois = {
 html: fig(`<div class="duo"><div>${svg(420, 250, "Circuit : une source, un ampèremètre en série, une lampe et un voltmètre en parallèle",
  P("M60 95V40H190M230 40H300V95M300 155V210H60V155", "wp") + P("M300 70H380V105M380 145V180H300") + C(60, 125, 30) + P("M44 125q8 -16 16 0t16 0") + T(60, 175, "") + C(210, 40, 20) + T(210, 46, "A", "b") + C(300, 125, 30) + `<circle id="glow" class="lamp" cx="300" cy="125" r="28" fill="#ffd12e" opacity=".5"/>` + P("M279 104L321 146M321 104L279 146") + C(380, 125, 20) + T(380, 131, "V", "b") + T(105, 130, "Source", "s", "start") + T(210, 82, "en série", "s") + T(262, 131, "R", "b") + T(380, 205, "en parallèle", "s"))}</div>
  <div class="ctl">${range("lu", "Tension U", 0, 240, 230, "V")}${range("lr", "Résistance R", 20, 500, 100, "Ω", 5)}
  <div class="res"><div>I = U ÷ R<span class="big" id="li"></span></div><div>P = U × I<span class="big" id="lp"></span></div></div></div></div>`, "Bouge les réglages : si R diminue, le courant et la puissance montent. C'est ce qui arrive quand on branche trop d'appareils.")
  + fig(wide(svg(700, 230, "Les trois tensions du triphasé, décalées d'un tiers de période", P("M50 115H680M50 15V215") + wave(600, 230, t => sin(PI2 * t * 1.5), "w1", 50) + wave(600, 230, t => sin(PI2 * (t * 1.5 - 1 / 3)), "", 50) + wave(600, 230, t => sin(PI2 * (t * 1.5 - 2 / 3)), "w3", 50) + T(150, 16, "L1", "b") + T(283, 16, "L2", "b") + T(416, 16, "L3", "b") + P("M50 222H450M50 216V228M450 216V228", "wp") + `<rect x="190" y="208" width="120" height="22" fill="var(--bg)"/>` + T(250, 226, "1 période = 20 ms", "s"))), "Le triphasé, c'est trois tensions identiques décalées d'un tiers de période. Les phases sont marron, noire et grise."),
 go() { watch(["lu", "lr"], () => { const u = val("lu"), i = u / val("lr"), p = u * i; put("li", nb(i, 2) + " A"); put("lp", nb(p, 0) + " W"); el("glow").setAttribute("opacity", Math.min(1, p / 900).toFixed(2)); }); }
};

FIG.habilitation = {
 html: fig(steps([["Séparer", "Ouvrir le sectionneur ou le disjoncteur : on coupe tous les conducteurs, neutre compris."], ["Condamner", "Bloquer avec un cadenas et poser une pancarte « ne pas manœuvrer »."], ["Identifier", "Être sûr que c'est le bon circuit : schéma, repères, étiquettes."], ["Vérifier (VAT)", "Tester l'appareil, vérifier entre tous les conducteurs et la terre, retester l'appareil."], ["Mettre à la terre", "Relier les conducteurs à la terre et entre eux, quand la situation l'exige."]]), "Les cinq étapes de la consignation, toujours dans cet ordre.")
  + fig(h3("Ce que fait le courant dans le corps").replace("<h3>", '<h3 style="margin-top:0">') + bars([["On le sent", 8, "0,5 mA", "g"], ["Secousse, début du danger", 32, "5 mA", "r"], ["On ne peut plus lâcher", 40, "10 mA", "r"], ["Les poumons se bloquent", 49, "25 mA", "r"], ["Le cœur s'affole", 55, "40 mA pendant 5 s", "r"], ["Le cerveau est touché", 78, "2 000 mA", "r"]]), "Valeurs de l'INRS en courant alternatif. L'échelle est comprimée : 2 000 mA, c'est 4 000 fois plus que 0,5 mA. Un petit radiateur demande déjà plus de 4 000 mA.")
  + fig(`<div class="code"><div><span class="big">B</span><b>Le domaine</b><br>${tx("B : basse tension. H : haute tension.")}</div><div><span class="big">2</span><b>Le rôle</b><br>${tx("0 non électricien, 1 exécutant, 2 chargé de travaux, C consignation, R intervention générale, S intervention élémentaire, E spécifique, P photovoltaïque.")}</div><div><span class="big">V</span><b>En plus</b><br>${tx("V : voisinage. T : sous tension. N : nettoyage. X : spécial.")}</div></div>`, "Lire un titre d'habilitation : B2V est un chargé de travaux en basse tension, autorisé au voisinage.")
};

FIG.reseau = {
 html: (() => {
  const a = [["Centrale", "20 kV", 95, ""], ["Transport", "400 kV", 210, "RTE"], ["Répartition", "90 ou 63 kV", 150, "RTE"], ["Distribution", "20 kV", 95, "Enedis"], ["Chez toi", "230/400 V", 40, ""]];
  let o = P("M20 250H780");
  a.forEach(([n, v, h, q], i) => { const x = 30 + i * 155, y = 250 - h; o += `<rect x="${x}" y="${y}" width="96" height="${h}" fill="${i == 1 ? "var(--ph)" : "var(--ne)"}" rx="4"/>` + T(x + 48, y - 10, v, "b") + T(x + 48, 274, n, "b") + (q ? T(x + 48, 294, q, "s") : ""); if (i < 4) o += at("transfo", x + 126, 192, .95); });
  return fig(wide(svg(790, 305, "Niveaux de tension de la centrale à la maison : 20 kV, 400 kV, 90 kV, 20 kV puis 230/400 V", o)), "La hauteur montre l'idée, pas l'échelle exacte. Entre deux niveaux, il y a toujours un transformateur.");
 })()
  + `<div class="duo top" style="margin-top:20px">` + fig(h3("Pourquoi monter la tension ?").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Pertes à 20 kV", 100, "100", "r"], ["Pertes à 200 kV", 1, "1", "g"]]), "Même puissance, même ligne : tension × 10, courant ÷ 10, pertes ÷ 100.")
  + fig(h3("D'où vient l'électricité en France").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Nucléaire", 80, "68 %"], ["Éolien", 11, "9 %"], ["Solaire", 7, "6 %"], ["Hydraulique et autres", 20, "17 %"]]), "Parts arrondies de la production en 2025, d'après les chiffres de RTE.") + `</div>`
};

FIG.cables = {
 html: fig(`<ul class="secs">${[["1,5", 28, "16 A", "éclairage, volets"], ["2,5", 36, "20 A", "prises, four, lave-linge, chauffe-eau"], ["4", 45, "25 A", "chauffage jusqu'à 5 750 W"], ["6", 55, "32 A", "plaque de cuisson"], ["10", 71, "40 A", "borne de recharge 7,4 kW"]].map(([s, d, c, u]) => `<li><span class="c"><i style="width:${d}px;height:${d}px"></i></span><span class="big">${c}</span><b>${s}\u00a0mm²</b><span>${tx(u)}</span></li>`).join("")}</ul>`, "Section du cuivre et calibre maximal du disjoncteur dans un logement. Plus le fil est gros, plus il laisse passer de courant sans chauffer.")
  + fig(`<div class="duo"><div class="ctl">${range("cl", "Longueur du câble", 5, 150, 40, "m", 5)}${range("ci", "Courant Ib", 1, 40, 16, "A")}<label for="cs">Section<select id="cs">${["1.5", "2.5", "4", "6", "10", "16"].map(s => `<option value="${s}"${s == "2.5" ? " selected" : ""}>${s.replace(".", ",")} mm²</option>`).join("")}</select></label><label for="cu">Usage<select id="cu"><option value="5">Autres usages : 5 % maximum</option><option value="3">Éclairage : 3 % maximum</option></select></label></div>
  <div><div class="res"><div>Tension perdue<span class="big" id="cv"></span></div><div>En pourcentage<span class="big" id="cp"></span></div></div><p class="say" id="cm" role="status"></p></div></div>`, "Calcul de la chute de tension en monophasé 230 V, câble en cuivre, cos φ = 1."),
 go() { watch(["cl", "ci", "cs", "cu"], () => { const s = +el("cs").value, i = val("ci"), v = 2 * .023 * val("cl") / s * i, p = v / 2.3, max = +el("cu").value, lim = { 1.5: 16, 2.5: 20, 4: 25, 6: 32, 10: 40, 16: 63 }[s]; put("cv", nb(v) + " V"); put("cp", nb(p) + " %"); const m = el("cm"), ko = p > max || i > lim; m.className = "say " + (ko ? "ko" : "ok"); put("cm", i > lim ? `Interdit : ce câble est protégé à ${lim} A maximum. Prends une section plus grosse.` : p > max ? `Trop de perte, la limite est ${max} %. Prends une section plus grosse.` : `C'est bon : on reste sous ${max} %.`); }); }
};

FIG.materiel = {
 html: (() => {
  const X = k => 70 + 560 * Math.log(k) / Math.log(30), Y = t => 20 + 270 * (Math.log10(3600) - Math.log10(t)) / (Math.log10(3600) + 2);
  const th = k => 3600 * Math.pow((k - 1) / .3, -2.2);
  let d = ""; for (let k = 1.3; k <= 20; k *= 1.05) d += (d ? "L" : "M") + X(k).toFixed(1) + " " + Y(th(k)).toFixed(1);
  const zone = (a, b, n, c) => `<rect x="${X(a)}" y="${Y(th(b))}" width="${X(b) - X(a)}" height="${Y(.01) - Y(th(b))}" fill="${c}" opacity=".85"/>` + T((X(a) + X(b)) / 2, 272, n, "b");
  return fig(wide(svg(660, 340, "Courbes de déclenchement B, C et D d'un disjoncteur", zone(3, 5, "B", "var(--ye)").replace("<text", '<text style="fill:#10203f"') + zone(5, 10, "C", "light-dark(#8fc0ff,#2c5fae)") + zone(10, 20, "D", "light-dark(#ffab9e,#8c3529)") + P(d, "wp") + P(`M70 14V290H645`) + [1, 2, 3, 5, 10, 20].map(k => P(`M${X(k)} 286V294`) + T(X(k), 312, k)).join("") + T(360, 334, "Courant, en nombre de fois In", "s") + T(12, 26, "Temps", "s", "start") + T(X(2.1), Y(900), "Zone thermique : surcharge, lent", "b", "start") + T(X(20) + 8, 200, "Zone", "s", "start") + T(X(20) + 8, 220, "magnétique :", "s", "start") + T(X(20) + 8, 240, "immédiat", "s", "start"))), "Courbe de principe. À gauche, le disjoncteur attend. Quand le courant entre dans la zone B, C ou D, il coupe tout de suite. Pour la courbe D, beaucoup de fabricants s'arrêtent à 14 In.");
 })()
  + fig(`<table class="t5"><thead><tr><th>Appareil</th><th>Isole</th><th>Commande</th><th>Surcharge</th><th>Court-circuit</th></tr></thead><tbody>${[["Sectionneur", 1, 0, 0, 0], ["Interrupteur-sectionneur", 1, 1, 0, 0], ["Contacteur", 0, 1, 0, 0], ["Relais thermique", 0, 0, 1, 0], ["Fusible aM", 0, 0, 0, 1], ["Fusible gG", 0, 0, 1, 1], ["Disjoncteur", 1, 1, 1, 1]].map(([n, ...v]) => `<tr><th scope="row">${n}</th>${v.map(k => k ? `<td class="y">oui</td>` : `<td class="x">non</td>`).join("")}</tr>`).join("")}</tbody></table>`, "Qui fait quoi ? C'est la question la plus posée. Le relais thermique ne coupe pas lui-même : il fait ouvrir le contacteur.")
};

const slt = (n, t, d, body) => `<div>${svg(280, 210, "Schéma " + n + " : " + t, C(38, 60, 20, "wi") + C(58, 60, 20, "wi") + P("M78 45H100V30H205V95", "wp") + P("M78 75H185V95", "wn") + B(165, 95, 60, 46, "tin") + T(195, 124, "Appareil", "s").replace("<text", '<text style="font-size:13px"') + body)}<b>${n} : ${tx(t)}</b><br>${tx(d)}</div>`;
const gnd = (x, y) => `<path class="wi we" d="M${x} ${y}V${y + 14}M${x - 16} ${y + 14}H${x + 16}M${x - 10} ${y + 21}H${x + 10}M${x - 4} ${y + 28}H${x + 4}"/>`;
FIG.personnes = {
 html: fig(`<div class="duo"><div>${svg(440, 290, "Un différentiel compare le courant de la phase et celui du neutre", P("M20 70H70", "wp") + P("M20 130H70", "wn") + T(20, 58, "Phase", "s", "start") + T(20, 152, "Neutre", "s", "start") + B(70, 40, 130, 120, "tin") + T(135, 30, "DDR 30 mA", "b") + `<g id="dk"></g><ellipse cx="160" cy="100" rx="15" ry="46" class="wi"/>` + P("M200 70H300", "wp") + P("M200 130H300", "wn") + B(300, 45, 90, 110, "") + C(345, 105, 28) + P("M300 145H280V230", "we") + gnd(280, 230) + `<path id="leak" class="wi wp" d="M390 80H412V205H280" stroke-dasharray="7 7"/>` + T(308, 262, "fuite vers la terre", "s", "start") + T(345, 180, "Lave-linge", "s"))}</div>
  <div class="ctl">${range("pf", "Courant de fuite", 0, 60, 0, "mA")}<div class="res"><div>Dans la phase<span class="big" id="pa"></span></div><div>Dans le neutre<span class="big" id="pn"></span></div></div><p class="say" id="pm" role="status"></p></div></div>`, "Le différentiel fait une soustraction : courant qui part moins courant qui revient. La différence, c'est ce qui fuit.")
  + fig(`<div class="duo tri">${slt("TT", "neutre à la terre, masses à la terre", "Logement. Au premier défaut, le DDR coupe.", P("M48 80V150", "we") + gnd(48, 150) + P("M195 141V150", "we") + gnd(195, 150))}${slt("TN", "neutre à la terre, masses au neutre", "Industrie. Au premier défaut, court-circuit : le disjoncteur coupe.", P("M48 80V150M48 135H120V165H195V141", "we") + gnd(48, 150))}${slt("IT", "neutre isolé, masses à la terre", "Hôpital. Alarme au premier défaut, coupure au deuxième.", P("M48 80V104") + `<rect class="box" x="34" y="104" width="28" height="28"/>` + T(48, 123, "Z", "b") + P("M48 132V150", "we") + gnd(48, 150) + P("M195 141V150", "we") + gnd(195, 150))}</div>`, "Rouge : phase. Bleu : neutre. Vert : terre. Z est une grande impédance, ou rien du tout si le neutre est complètement isolé."),
 go() { watch(["pf"], () => { const f = val("pf"), off = f >= 30, m = el("pm"); el("dk").innerHTML = off ? P("M70 70H90L120 48M125 70H200", "wp") + P("M70 130H90L120 108M125 130H200", "wn") : P("M70 70H200", "wp") + P("M70 130H200", "wn"); el("leak").style.opacity = f && !off ? 1 : .15; put("pa", off ? "0 A" : "10,000 A"); put("pn", off ? "0 A" : (10 - f / 1000).toFixed(3).replace(".", ",") + " A"); m.className = "say " + (off ? "ko" : "ok"); put("pm", off ? "Fuite de 30 mA ou plus : le différentiel a coupé." : f >= 15 ? "Entre 15 et 30 mA : il peut déjà couper." : f ? "Petite fuite : le différentiel laisse passer." : "Aucune fuite : tout ce qui part revient."); }); }
};

FIG.logement = {
 html: (() => {
  const m = (n, a, s) => `<div class="mod"><b>${a}\u00a0A</b><i></i><span>${n}<br>${s}\u00a0mm²</span></div>`, d = t => `<div class="mod d"><b>DDR 63\u00a0A</b><i></i><span>30\u00a0mA<br>type ${t}</span></div>`;
  return fig(`<div class="rail" tabindex="0" aria-label="Première rangée du tableau">${d("A")}${m("Plaque", 32, "6")}${m("Lave-linge", 20, "2,5")}${m("Prises séjour", 20, "2,5")}${m("Prises chambres", 20, "2,5")}${m("Éclairage 1", 16, "1,5")}</div><div class="rail" tabindex="0" aria-label="Deuxième rangée du tableau">${d("AC")}${m("Prises cuisine", 20, "2,5")}${m("Four", 20, "2,5")}${m("Lave- vaisselle", 20, "2,5")}${m("Chauffe-eau", 20, "2,5")}${m("Éclairage 2", 16, "1,5")}${m("VMC", 2, "1,5")}</div>`, "Exemple de tableau. On répartit l'éclairage et les prises sur les deux différentiels : si l'un saute, il reste de la lumière.");
 })()
  + fig(`<table><thead><tr><th>Circuit</th><th>Cuivre</th><th>Calibre max.</th><th>Limite</th></tr></thead><tbody>${[["Éclairage", "1,5 mm²", "16 A", "8 points"], ["Prises", "1,5 mm²", "16 A", "8 prises"], ["Prises", "2,5 mm²", "20 A", "12 prises"], ["Prises cuisine", "2,5 mm²", "20 A", "6 prises"], ["Four, lave-linge, lave-vaisselle", "2,5 mm²", "20 A", "1 appareil"], ["Chauffe-eau", "2,5 mm²", "20 A", "1 appareil"], ["Plaque de cuisson", "6 mm²", "32 A", "1 appareil"], ["Volets roulants", "1,5 mm²", "16 A", "selon moteurs"], ["VMC", "1,5 mm²", "2 A", "1 appareil"], ["Chauffage 3 500 W", "1,5 mm²", "16 A", "par circuit"], ["Chauffage 4 500 W", "2,5 mm²", "20 A", "par circuit"]].map(r => `<tr>${r.map((c, i) => `<td>${i == 1 || i == 2 ? `<b>${tx(c)}</b>` : tx(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`, "Le tableau à connaître par cœur. Valeurs en monophasé 230 V, relevées dans des guides et à confirmer avec le document de l'épreuve.")
  + fig(wide(svg(700, 330, "Volumes de sécurité d'une salle de bain", `<rect x="60" y="60" width="250" height="225" fill="light-dark(#ffb4a8,#7d3226)"/><rect x="310" y="60" width="110" height="225" fill="light-dark(#ffe9a3,#5c4a10)"/><rect x="420" y="30" width="250" height="255" fill="light-dark(#d5efdd,#1b4430)"/><path d="M60 205H310V270Q310 285 295 285H75Q60 285 60 270Z" fill="light-dark(#7fb0ff,#2f62b8)" stroke="currentColor" stroke-width="2.5"/>` + P("M60 30V285H670") + P("M80 205V110H112V122") + T(185, 252, "Volume 0", "b") + T(185, 100, "Volume 1", "b") + T(200, 124, "TBTS 12 V, IPX4", "s") + T(365, 100, "Volume 2", "b") + T(365, 124, "IPX4", "s") + T(365, 144, "classe II", "s") + T(545, 70, "Hors volume", "b") + T(545, 94, "prise 16 A autorisée,", "s") + T(545, 114, "avec DDR 30 mA", "s") + B(530, 190, 34, 34) + C(541, 207, 2.5) + C(553, 207, 2.5) + P("M310 300H420M310 294V306M420 294V306", "wp") + T(365, 322, "60 cm", "b") + P("M40 60V285M34 60H46M34 285H46", "wp") + T(22, 178, "2,25 m", "b").replace("<text", '<text transform="rotate(-90 22 178)"'))), "Volume 0 : dans l'eau, TBTS 12 V et IPX7. Volume 1 : au-dessus de la baignoire jusqu'à 2,25 m. Volume 2 : 60 cm autour.")
};

FIG.eclairage = {
 html: fig(`${wide(svg(660, 230, "Va-et-vient : deux interrupteurs, deux navettes, une lampe", `<g id="vv"></g>`))}<div class="sub" style="margin:16px 0 0"><span><button type="button" id="va">Interrupteur 1</button> <button type="button" id="vb">Interrupteur 2</button></span><p class="say" id="vm" role="status" style="min-height:0"></p></div>`, "Le va-et-vient : appuie sur les deux interrupteurs. La lampe s'allume quand les deux sont sur la même navette.")
  + fig(`<table><thead><tr><th>Je veux allumer…</th><th>Montage</th><th>Exemple</th></tr></thead><tbody>${[["d'un seul endroit", "Simple allumage", "Placard, WC"], ["deux lampes séparément, du même endroit", "Double allumage", "Salle de bain"], ["de deux endroits", "Va-et-vient", "Chambre, petit couloir"], ["de trois endroits ou plus", "Télérupteur", "Grand couloir, séjour"], ["sans penser à éteindre", "Minuterie ou détecteur", "Escalier, parking"]].map(r => `<tr><td>${tx(r[0])}</td><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`, "Choisir le bon montage."),
 go() {
  let a = mem.va || 0, b = mem.vb || 0;
  const draw = () => { const on = a === b, ya = a ? 130 : 60, yb = b ? 130 : 60, c = k => k ? "wp" : "off";
   el("vv").innerHTML = P("M20 95H110", "wp") + P(`M110 95L170 ${ya}`, "wp") + P("M176 60H354", c(!a)) + P("M176 130H354", c(a)) + P(`M420 95L360 ${yb}`, c(on)) + P("M420 95H510", c(on)) + C(540, 95, 30) + `<circle cx="540" cy="95" r="28" fill="#ffd12e" class="lamp" opacity="${on ? 1 : 0}"/>` + P("M519 74L561 116M561 74L519 116") + P("M570 95H610V200H20", "wn") + [[110, 95], [173, 60], [173, 130], [357, 60], [357, 130], [420, 95]].map(p => C(...p, 5)).join("") + T(20, 82, "Phase", "s", "start") + T(20, 190, "Neutre", "s", "start") + T(265, 48, "navette 1", "s") + T(265, 152, "navette 2", "s") + T(140, 30, "Interrupteur 1", "b") + T(390, 30, "Interrupteur 2", "b") + T(540, 50, "Lampe", "b");
   put("vm", on ? "Lampe allumée." : "Lampe éteinte : la phase s'arrête sur une navette."); mem.va = a; mem.vb = b; save(); };
  el("va").onclick = () => { a = 1 - a; draw(); }; el("vb").onclick = () => { b = 1 - b; draw(); }; draw();
 }
};

FIG.moteurs = {
 html: (() => {
  const xs = [70, 110, 150], tri = n => xs.map(x => at(n, x, 0)).join(""), g = (y, s) => `<g transform="translate(0 ${y})">${s}</g>`;
  const pw = xs.map((x, i) => P(`M${x} 24V42M${x} 100V118M${x} 176V194M${x} 252V${i == 1 ? 282 : 268}`, ["w1", "", "w3"][i]) + T(x, 16, "L" + (i + 1), "b")).join("") + g(42, tri("disj")) + g(118, tri("contacteur")) + g(194, xs.map(x => `<path class="wi" d="M${x} 0V20H${x + 9}V38H${x}V58"/>`).join("") + `<rect class="wi" x="52" y="10" width="116" height="38"/>`) + P("M70 268L88 290M150 268L132 290") + C(110, 312, 34) + T(110, 313, "M", "b") + T(110, 332, "3~", "s");
  const lab = [[72, "Q1", "isole et protège du court-circuit"], [148, "KM1", "commande le moteur"], [224, "F1", "protège de la surcharge"], [312, "M", "transforme en mouvement"]].map(([y, n, t]) => T(196, y, n, "b", "start") + T(196, y + 20, t, "s", "start")).join("");
  const X = 540, cmd = P(`M${X} 24V32M${X} 90V98M${X} 156V168M${X} 226V262M${X} 320V340M${X} 164H${X + 80}V168M${X + 80} 226V236H${X}`) + T(X, 16, "24 V", "b") + g(32, at("nc", X, 0)) + g(98, at("nc", X, 0)) + g(168, at("bp", X, 0) + at("no", X + 80, 0)) + g(262, at("bobine", X, 0)) + T(X, 358, "0 V", "b") + [[62, "F1", "surcharge : ouvre"], [128, "S1", "arrêt (NC)"]].map(([y, n, t]) => T(X + 26, y, n, "b", "start") + T(X + 26, y + 19, t, "s", "start")).join("") + T(X - 34, 202, "S2 marche", "b", "end") + T(X + 100, 196, "KM1", "b", "start") + T(X + 100, 215, "auto-maintien", "s", "start") + T(X + 28, 297, "KM1 bobine", "b", "start");
  const born = (n, d, t) => `<div>${svg(260, 150, "Couplage " + n, B(20, 12, 220, 126, "tin") + d + [60, 130, 200].map((x, i) => C(x, 45, 12) + C(x, 105, 12) + T(x, 26 + 5, ["U1", "V1", "W1"][i], "s").replace("<text", '<text dy="-6" style="font-size:13px"') + T(x, 132, ["W2", "U2", "V2"][i], "s").replace("<text", '<text style="font-size:13px"')).join(""))}<b>${n}</b><br>${tx(t)}</div>`;
  const barre = `stroke="var(--ph)" stroke-width="10" stroke-linecap="round"`;
  return fig(wide(svg(755, 368, "Départ moteur : circuit de puissance à gauche, circuit de commande à droite", pw + lab + P("M412 10V360", "off") + cmd)), "À gauche la puissance (400 V), à droite la commande (24 V). On appuie sur S2 : la bobine KM1 colle, les trois pôles se ferment et le contact KM1 garde la bobine alimentée.")
   + fig(`<div class="duo tri">${born("Étoile (Y)", `<path d="M60 105H200" ${barre}/>`, "Une barrette relie les trois bornes du bas. Moteur 230/400 V sur un réseau 400 V.")}${born("Triangle (Δ)", `<path d="M60 45V105M130 45V105M200 45V105" ${barre}/>`, "Trois barrettes verticales. Moteur 400/690 V sur un réseau 400 V.")}</div>`, "Où placer les barrettes sur la plaque à bornes.")
   + fig(h3("Pointe de courant au démarrage").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Direct", 80, "5 à 8 In", "r"], ["Étoile-triangle", 27, "2 à 3 In"], ["Variateur", 15, "1,5 In", "g"]]), "Valeurs courantes : le vrai chiffre est sur la documentation du moteur.");
 })()
};

FIG.confort = {
 html: fig(`<div class="duo top" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${[["Confort", "aucun signal", () => 0], ["Éco", "230 V complet, environ −3,5 °C", t => sin(PI2 * 4 * t)], ["Hors-gel", "demi-alternance négative, environ 7 °C", t => Math.min(0, sin(PI2 * 4 * t))], ["Arrêt", "demi-alternance positive", t => Math.max(0, sin(PI2 * 4 * t))]].map(([n, d, f]) => `<div>${svg(220, 90, "Signal " + n, P("M0 45H220", "off") + wave(216, 90, f, "wp", 2))}<b>${n}</b><br>${tx(d)}</div>`).join("")}</div>`, "Les ordres du fil pilote : c'est la forme du signal qui donne l'ordre. Il existe aussi Confort −1 °C et −2 °C, avec de courtes impulsions de 230 V. Si le fil pilote est coupé, le radiateur reste en confort.")
  + fig(h3("Pour obtenir 3 kWh de chaleur, on paie…").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Radiateur électrique", 85, "3 kWh", "r"], ["Pompe à chaleur, COP 3", 28, "1 kWh", "g", "les 2 autres sont pris dehors, gratuits"]]), "Le COP baisse quand il fait très froid dehors.")
  + fig(flow([["Capteur", "mesure la température : 18 °C"], ["Régulateur", "compare avec la consigne : 20 °C"], ["Contacteur ou vanne", "reçoit l'ordre de chauffer"], ["Radiateur", "chauffe la pièce, puis on mesure à nouveau"]]), "La boucle de régulation.")
};

FIG.solaire = {
 html: fig(wide(svg(780, 330, "Du panneau solaire à la maison, à la batterie et à la voiture",
  `<path d="M20 30L130 14V96L20 112Z" fill="light-dark(#1b3f86,#3a68bd)" stroke="currentColor" stroke-width="2.5"/>` + `<path d="M56 25V107M93 19V101M20 71L130 55" stroke="#cfe2ff" stroke-width="1.5"/>` + T(75, 138, "Panneaux", "b")
  + P("M130 62H200M270 62H330", "wp") + B(200, 36, 70, 52, "tin") + T(235, 58, "Coffret", "s") + T(235, 76, "DC", "b") + B(330, 30, 96, 64) + P("M338 86L418 38") + T(356, 54, "=", "b") + T(400, 82, "~", "b") + T(378, 20, "Onduleur", "b")
  + P("M426 62H480M550 62H610", "wn") + B(480, 36, 70, 52, "tin") + T(515, 58, "Coffret", "s") + T(515, 76, "AC", "b") + B(610, 30, 110, 64, "tin") + T(665, 68, "Tableau", "b")
  + P("M378 94V190", "wp") + B(320, 190, 116, 56) + P("M436 208H446V228H436") + T(378, 224, "Batterie", "b") + T(378, 270, "garde le surplus", "s")
  + P("M640 94V190", "wn") + B(570, 190, 90, 56) + T(615, 224, "Maison", "b") + P("M695 94V190", "wn") + B(680, 190, 80, 56) + T(720, 214, "Borne", "b") + T(720, 234, "IRVE", "s") + P("M720 30V12H620", "wn") + T(610, 17, "Compteur et réseau", "b", "end")
  + P("M20 300H70", "wp") + T(80, 306, "courant continu (DC)", "", "start") + P("M260 300H310", "wn") + T(320, 306, "courant alternatif (AC)", "", "start"))), "Avant l'onduleur : du continu, toujours dangereux en plein jour. Après l'onduleur : de l'alternatif 230 V. Selon les modèles, la batterie se branche côté continu ou côté alternatif.")
  + fig(h3("Temps pour recharger 40 kWh").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Prise ordinaire", 85, "environ 17 h", "r", "2,3 kW"], ["Prise renforcée", 54, "environ 11 h", "", "3,7 kW"], ["Borne 7,4 kW", 27, "environ 5 h 30", "", "32 A monophasé"], ["Borne 22 kW", 9, "environ 1 h 50", "g", "32 A triphasé"]]), "Calcul : temps = énergie ÷ puissance. En vrai, il faut un peu plus, à cause des pertes et de la voiture qui peut limiter.")
};

FIG.energie = {
 html: fig(`<div class="duo"><div class="ctl">${range("ep", "Puissance de l'appareil", 10, 3000, 1500, "W", 10)}${range("eh", "Durée par jour", .5, 24, 4, "h", .5)}${range("ej", "Jours par an", 10, 365, 180, "jours", 5)}${range("ex", "Prix du kWh (exemple)", .1, .4, .2, "€", .01)}</div><div class="res"><div>Énergie par an<span class="big" id="ee"></span></div><div>Coût par an<span class="big" id="ec"></span></div></div></div>`, "Le prix de 0,20 € est un exemple : mets celui de ta facture.")
  + fig(h3("Même lumière (environ 800 lm), pas la même puissance").replace("<h3>", '<h3 style="margin-top:0">') + bars([["Ancienne ampoule", 85, "60 W", "r"], ["Halogène", 65, "46 W", "r"], ["Fluocompacte", 20, "14 W"], ["LED", 12, "8 W", "g"]]), "Remplacer les lampes, c'est l'économie la plus simple à proposer à un client."),
 go() { watch(["ep", "eh", "ej", "ex"], () => { const e = val("ep") * val("eh") * val("ej") / 1000; put("ee", nb(e, 0) + " kWh"); put("ec", nb(e * val("ex"), 0) + " €"); }); }
};

FIG.automatismes = {
 html: fig(flow([["Capteur", "fin de course, détecteur : il voit"], ["Automate", "il décide avec le programme"], ["Préactionneur", "contacteur, distributeur : il donne la puissance"], ["Actionneur", "moteur, vérin : il agit"], ["Machine", "elle bouge, et le capteur voit le résultat"]]), "La boucle d'un système automatisé. L'information va du capteur à l'automate, l'énergie va du préactionneur à la machine.")
  + fig(`<div class="duo top"><div>${svg(400, 400, "GRAFCET d'une perceuse : attendre, descendre, percer, monter", (() => { let o = ""; [["0", "Attendre", "départ et en haut"], ["1", "Descendre", "en bas"], ["2", "Percer 3 s", "3 s passées"], ["3", "Monter", "en haut"]].forEach(([n, a, r], i) => { const y = 14 + i * 94; o += P(`M80 ${y + 42}V${y + 94}M66 ${y + 68}H94`) + B(58, y, 44, 42, i ? "" : "tin") + (i ? "" : `<rect class="wi" x="63" y="5" width="34" height="32" transform="translate(0 14)"/>`) + T(80, y + 27, n, "b") + P(`M102 ${y + 21}H130`) + B(130, y + 3, 130, 36) + T(195, y + 27, a) + T(104, y + 73, r, "s", "start"); }); return o + P("M80 390H20V6H80V14") + P("M14 206L20 194L26 206", "wp"); })())}</div><ul class="keep"><li>${tx("Carré = étape. Le double carré est l'étape de départ.")}</li><li>${tx("Rectangle à droite = ce que la machine fait pendant l'étape.")}</li><li>${tx("Petit trait = transition. Le texte à côté est la condition pour passer à la suite.")}</li><li>${tx("On lit de haut en bas, puis on revient au début.")}</li><li>${tx("Pour dépanner : regarde quelle étape est bloquée. La condition d'après n'est pas vraie, donc vérifie ce capteur.")}</li></ul></div>`, "Le GRAFCET d'une perceuse automatique.")
};

FIG.vdi = {
 html: (() => {
  const w = [["blanc-orange", "#f08a24", 1], ["orange", "#f08a24", 0], ["blanc-vert", "#2f9e55", 1], ["bleu", "#2f6fdb", 0], ["blanc-bleu", "#2f6fdb", 1], ["vert", "#2f9e55", 0], ["blanc-marron", "#8a5a33", 1], ["marron", "#8a5a33", 0]];
  return fig(flow([["Fibre (PTO)", "arrivée de l'opérateur"], ["Box", "routeur : Internet, téléphone, télé"], ["Coffret", "switch et bandeau de prises RJ45"], ["Prises RJ45", "un câble par prise, en étoile"], ["Appareils", "PC, télé, caméra, borne Wi-Fi"]]), "Le chemin des données dans un logement ou un petit bureau.")
   + fig(wide(svg(640, 300, "Ordre des 8 fils en T568B", `<rect class="box tin" x="120" y="10" width="400" height="150" rx="8"/>` + w.map(([n, c, s], i) => { const x = 145 + i * 50; return `<rect x="${x - 8}" y="60" width="16" height="140" fill="${s ? "#fff" : c}" stroke="${c}" stroke-width="2"/>` + (s ? `<path d="M${x - 7} 90l14 -14M${x - 7} 120l14 -14M${x - 7} 150l14 -14M${x - 7} 180l14 -14" stroke="${c}" stroke-width="5"/>` : "") + `<rect x="${x - 7}" y="22" width="14" height="34" fill="#e0b13a"/>` + T(x, 222, i + 1, "b") + `<text x="${x}" y="${i % 2 ? 268 : 246}" text-anchor="middle" style="font-size:14px">${n}</text>`; }).join(""))), "Le code T568B, contacts face à toi. Repère : orange, vert coupé en deux par les bleus, marron. Le même ordre à chaque bout du câble.");
 })()
};

FIG.domotique = {
 html: fig(`<div class="duo top"><div>${svg(330, 230, "Installation classique : l'interrupteur coupe la phase", P("M10 60H80", "wp") + P("M80 60L130 36", "wp") + P("M136 60H240V90", "wp") + C(80, 60, 5) + C(136, 60, 5) + C(240, 116, 26) + P("M222 98L258 134M258 98L222 134") + P("M240 142V200H10", "wn") + T(108, 90, "Interrupteur", "b") + T(108, 110, "coupe le 230 V", "s") + T(280, 122, "Lampe", "s", "start") + T(10, 48, "Phase", "s", "start") + T(10, 190, "Neutre", "s", "start"))}<b>Classique</b><br>${tx("1 interrupteur, 1 fil de phase coupé. Pour changer, on refait le câblage.")}</div>
  <div>${svg(400, 230, "Installation à bus : le bouton envoie un message au module", P("M20 100H380", "we") + [[62, "Bouton"], [172, "Détecteur"], [282, "Thermostat"]].map(([x, n]) => P(`M${x} 100V66`, "we") + B(x - 50, 30, 100, 36, "tin") + T(x, 54, n)).join("") + P("M350 100V130", "we") + B(260, 130, 130, 40) + T(325, 155, "Module", "b") + P("M325 170V204", "wp") + T(316, 196, "230 V vers la lampe", "s", "end") + T(20, 124, "Bus 30 V : les messages", "s", "start"))}<b>Bus KNX</b><br>${tx("Tous les appareils sur la même ligne. Pour changer, on reprogramme.")}</div></div>`, "La grande différence : en domotique, l'information (vert) et la puissance (rouge) sont séparées.")
  + fig(flow([["Appui sur le bouton", "participant 1.1.5"], ["Message sur le bus", "« groupe 1/0/3 : marche »"], ["Module de sortie", "il écoute le groupe 1/0/3"], ["Lampe du salon", "elle s'allume"]]), "Le trajet d'un ordre en KNX.")
};

FIG.mesures = {
 html: fig(h3("1. Hors tension").replace("<h3>", '<h3 style="margin-top:0">') + steps([["Regarder", "Matériel conforme au schéma, serrages, repères, couleurs."], ["Continuité de la terre", "Chaque masse et chaque prise reliées à la terre : 2 Ω maximum."], ["Isolement", "Conducteurs actifs et terre, sous 500 V continu : 0,5 MΩ minimum."], ["Prise de terre", "100 Ω maximum en TT avec un différentiel de 500 mA."]]) + h3("2. Sous tension") + steps([["Tensions", "230 V entre phase et neutre, 400 V entre phases."], ["Différentiels", "Un DDR 30 mA coupe entre 15 et 30 mA. Essai aussi du bouton test."], ["Fonctionnement", "Chaque circuit, chaque commande, chaque sécurité."], ["Compte rendu", "Écrire les valeurs, signer la fiche, expliquer au client."]]), "L'ordre d'une mise en service. Si un contrôle hors tension est mauvais, on ne met pas sous tension.")
  + fig(`<div class="duo tri">${[["Voltmètre", "en parallèle, sur les deux bornes", P("M20 60H220M20 120H220") + C(120, 90, 20) + P("M120 60V70M120 110V120") + T(120, 96, "V", "b") + T(20, 50, "phase", "s", "start") + T(20, 142, "neutre", "s", "start")], ["Pince", "autour d'un seul conducteur", P("M20 60H220", "wp") + P("M20 120H220", "wn") + `<ellipse class="wi" cx="120" cy="60" rx="14" ry="26" style="stroke-width:6"/>` + T(150, 40, "A", "b", "start")], ["Isolement", "hors tension, conducteurs actifs et terre", P("M20 50H150", "wp") + P("M20 75H150", "wn") + P("M150 50V75") + P("M20 130H150", "we") + P("M150 62H190V72M190 112V130H150") + C(190, 92, 20) + T(190, 98, "MΩ", "b").replace("<text", '<text style="font-size:14px"')]].map(([n, t, b]) => `<div>${svg(240, 150, n + " : " + t, b)}<b>${n}</b><br>${tx(t)}</div>`).join("")}</div>`, "Trois branchements à ne pas confondre.")
};

FIG.depannage = {
 html: fig(steps([["Observer", "Que s'est-il passé ? Voyants, odeur, bruit."], ["Lire le schéma", "Puissance ou commande ?"], ["Faire des hypothèses", "De la plus simple à la plus compliquée."], ["Mesurer", "Éliminer les hypothèses une par une."], ["Remplacer", "Consigner, puis monter le même matériel."], ["Essayer et noter", "Vérifier tout, écrire le compte rendu."]]), "La méthode, à dire à voix haute le jour du CCF.")
  + fig(`${h3("Trouve la panne").replace("<h3>", '<h3 style="margin-top:0">')}<p style="margin:8px 0 16px">${tx("Le moteur ne démarre pas, la bobine KM1 ne colle pas. Le bouton marche S2 est maintenu appuyé. Mesure aux points A, B, C et D par rapport au 0 V, puis clique sur l'élément en panne.")}</p><div class="chain" id="dc"></div><p class="say" id="dm" role="status" style="margin-top:16px"></p><button type="button" id="dn">Nouvelle panne</button>`, "On remonte la tension : elle est là avant l'élément en panne, et elle n'est plus là après."),
 go() {
  const E = ["F1 thermique", "S1 arrêt", "S2 marche", "Bobine KM1"]; let k, seen;
  const start = () => { k = Math.floor(Math.random() * 4); seen = {}; put("dm", "Commence par mesurer en A."); draw(); };
  const draw = () => { el("dc").innerHTML = "<b>24\u00a0V</b>" + E.map((n, i) => `<button type="button" class="pt" data-p="${i}" aria-label="Mesurer au point ${"ABCD"[i]}">${"ABCD"[i]}</button><button type="button" data-e="${i}">${n}${""}</button>`).join("") + "<b>0\u00a0V</b>"; };
  el("dc").onclick = ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.p) { const i = +b.dataset.p, v = i <= k ? 24 : 0; seen[i] = v; put("dm", "Mesures : " + Object.keys(seen).sort().map(j => "ABCD"[j] + " = " + seen[j] + " V").join(", ") + "."); } else { const i = +b.dataset.e, m = Object.keys(seen).length; put("dm", i === k ? (m ? "Bravo, c'est " + E[k] + ". " : "Oui, c'est " + E[k] + ", mais sans mesure c'est de la chance. ") + (k === 3 ? "24 V arrivent jusqu'à la bobine et elle ne colle pas : elle est coupée." : "Il y a 24 V avant et 0 V après.") : "Non. " + (m ? "Cherche entre le dernier point à 24 V et le premier point à 0 V." : "Mesure d'abord.")); } };
  el("dn").onclick = start; start();
 }
};

FIG.chantier = {
 html: fig(flow([["Avant", "Lire le CCTP et les plans, lister le matériel, repérer les risques et les habilitations"], ["Pendant", "Organiser le poste, câbler, trier les déchets, parler avec les autres métiers"], ["À la fin", "Autocontrôle, essais, mise en service, réception avec le client"], ["Après", "Plans à jour, DOE, notices, conseils et entretien"]]), "Les quatre temps d'une opération.")
  + fig(`<div class="duo tri"><div>${svg(260, 250, "Schéma unifilaire d'un circuit de prises", P("M130 10V24M130 82V130M130 188V214") + at("ddr", 130, 24) + at("disj", 130, 130) + at("prise", 130, 186, 1).replace('d="M30 58V38M12 20A18 18 0 0 0 48 20M12 38H48"', 'd="M30 22V30M12 48A18 18 0 0 1 48 48M12 30H48"') + P("M124 112L138 100M124 120L138 108") + T(168, 60, "DDR 30 mA", "s", "start") + T(168, 116, "2 conducteurs", "s", "start") + T(168, 166, "20 A", "b", "start") + T(168, 226, "Prises", "s", "start"))}<b>Unifilaire</b><br>${tx("Un trait pour tout le circuit. On voit la structure.")}</div>
  <div>${svg(260, 250, "Schéma développé du même circuit", P("M90 10V24M90 82V110M90 168V205", "wp") + P("M150 10V24M150 82V110M150 168V205", "wn") + P("M215 10V205", "we") + g2() + T(90, 226, "phase", "s") + T(150, 226, "neutre", "s") + T(215, 226, "terre", "s"))}<b>Développé</b><br>${tx("Tous les fils sont là. On s'en sert pour câbler et dépanner.")}</div>
  <div>${svg(260, 250, "Schéma architectural d'une chambre", `<path d="M100 230H20V20H240V230H150" fill="none" stroke="currentColor" stroke-width="8"/>` + P("M100 230A50 50 0 0 1 150 180V230", "off") + C(130, 115, 14, "wi") + P("M120 105L140 125M140 105L120 125") + [[36, 60], [36, 170]].map(([x, y]) => P(`M24 ${y}H${x}M${x} ${y - 14}V${y + 14}M${x + 14} ${y - 14}A14 14 0 0 0 ${x + 14} ${y + 14}`)).join("") + P("M224 200m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M220 195L200 178L208 170", "wp") + `<path class="wi wp" d="M200 178Q150 170 132 130" stroke-dasharray="6 6"/>` + T(130, 86, "point lumineux", "s") + T(62, 65, "prise", "s", "start") + T(62, 175, "prise", "s", "start") + T(232, 146, "commande", "s", "end"))}<b>Architectural</b><br>${tx("Les symboles sont posés sur le plan. On voit où placer le matériel.")}</div></div>`, "Trois façons de dessiner la même installation.")
};
function g2() { return at("disj", 90, 24) + at("sect", 150, 24) + at("disj", 90, 110) + at("sect", 150, 110) + P("M76 43H136M76 129H136", "off"); }

// La grande image de l'accueil
const SCENE = (() => {
 const R = (x, y, w, h, f, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, D = (d, f, o = "") => `<path d="${d}" fill="${f}" ${o}/>`, L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const pyl = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${L("M-24 0L-7 -150L0 -210L7 -150L24 0M-20 -36L14 -78L-11 -116L8 -150M20 -36L-14 -78L11 -116L-8 -150M-46 -150H46M-34 -178H34M-46 -150L-7 -162M46 -150L7 -162", "var(--steel)", 4)}</g>`;
 const lab = (id, x, y, s, px, py) => { const w = s.length * 9.4 + 26; return `<a href="#${id}" aria-label="Fiche : ${s}">${L(`M${x} ${y}L${px} ${py}`, "#fff", 3)}<circle cx="${px}" cy="${py}" r="6" fill="var(--ye)" stroke="#10203f" stroke-width="2"/><rect class="pill" x="${x - w / 2}" y="${y - 18}" width="${w}" height="36" rx="18" stroke="#10203f" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle">${s}</text></a>`; };
 const tower = x => D(`M${x} 400C${x + 22} 330 ${x + 24} 280 ${x + 16} 236H${x + 84}C${x + 76} 280 ${x + 78} 330 ${x + 100} 400Z`, "light-dark(#f3f5f8,#6f83a8)") + D(`M${x + 54} 400C${x + 56} 330 ${x + 58} 280 ${x + 52} 236H${x + 84}C${x + 76} 280 ${x + 78} 330 ${x + 100} 400Z`, "light-dark(#c7d1e0,#4c6087)");
 const pv = (x, y) => D(`M${x} ${y}l46 -34l34 0l-46 34Z`, "light-dark(#1b3f86,#4270c4)", 'stroke="#cfe2ff" stroke-width="2"');
 return `<svg class="scene" viewBox="0 0 1240 510" role="group" aria-label="Du réseau électrique à la maison et à l'usine. Chaque étiquette ouvre une fiche."><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs>`
 + R(0, 0, 1240, 510, "url(#sky)") + D("M0 340Q160 270 330 330T660 310T960 330T1240 290V510H0Z", "var(--hill)")
 + `<g fill="light-dark(#fff,#53698f)"><ellipse cx="92" cy="206" rx="44" ry="20"/><ellipse cx="122" cy="180" rx="56" ry="24"/><ellipse cx="172" cy="150" rx="70" ry="26"/></g>` + tower(24) + tower(116)
 + D("M283 400L289 190H295L301 400Z", "light-dark(#fff,#b8c6df)") + `<g fill="light-dark(#fff,#b8c6df)">${[10, 130, 250].map(a => `<path transform="translate(292 190) rotate(${a})" d="M-4 0Q-9 -46 0 -96Q6 -46 4 0Z"/>`).join("")}</g><circle cx="292" cy="190" r="7" fill="var(--steel)"/>`
 + D("M0 398H1240V510H0Z", "var(--ground)") + D("M0 446H1240V510H0Z", "light-dark(#6b4a33,#2a1f1c)")
 + L("M216 330Q290 300 352 262Q440 292 498 250Q540 282 586 318M216 340Q300 330 444 262Q520 290 590 324", "var(--steel)", 2.5) + pyl(398, 400, .92) + pyl(520, 400, .8)
 + R(560, 318, 66, 82, "light-dark(#d8c9a8,#5f5a4a)") + R(593, 318, 33, 82, "light-dark(#bda983,#474336)") + R(554, 308, 78, 12, "var(--roof)") + D("M593 336L611 368H575Z", "var(--ye)", 'stroke="#10203f" stroke-width="2.5"') + D("M595 344L588 356H594L590 365L600 352H594Z", "#10203f")
 // maison en coupe
 + D("M664 210L812 104L960 210Z", "var(--roof)") + D("M812 104L960 210H930L812 124Z", "light-dark(#7f2f1f,#43201b)") + pv(692, 188) + pv(732, 158)
 + R(684, 208, 256, 190, "var(--wall)") + R(694, 214, 116, 84, "var(--room)") + R(820, 214, 110, 84, "var(--room)") + R(694, 308, 116, 84, "var(--room)") + R(820, 308, 110, 84, "var(--room)")
 + L("M752 214V228", "#10203f", 3) + D("M738 240Q752 218 766 240Z", "#10203f") + `<circle cx="752" cy="244" r="7" fill="#fff6b0"/>` + D("M740 246L716 298H788L764 246Z", "var(--glow)", 'opacity=".55"')
 + R(840, 262, 58, 28, "light-dark(#fff,#dfe8fa)", 'rx="4" stroke="#10203f" stroke-width="2"') + L("M850 266V286M860 266V286M870 266V286M880 266V286M889 266V286", "#8a98b0", 2.5)
 + R(712, 322, 44, 58, "#fff", 'rx="3" stroke="#10203f" stroke-width="2.5"') + [332, 350, 366].map(y => [718, 727, 736, 745].map((x, i) => R(x, y - 5, 6, 11, i ? "#1557c0" : "#d62f1c")).join("")).join("")
 + R(846, 356, 56, 8, "#8a5a33") + L("M852 364V390M896 364V390", "#8a5a33", 4) + R(856, 344, 36, 12, "#10203f", 'rx="3"') + L("M864 344V332M884 344V332", "#10203f", 3) + L("M856 326Q874 312 892 326M863 334Q874 326 885 334", "#1557c0", 3)
 + L("M734 380V398M734 398V440", "#1c9148", 6) + L("M734 398V440", "var(--ye)", 2.5) + R(730, 436, 8, 62, "#c8692c")
 // voiture et borne
 + R(962, 330, 20, 70, "light-dark(#fff,#dfe8fa)", 'rx="4" stroke="#10203f" stroke-width="2"') + `<circle cx="972" cy="346" r="4" fill="#1c9148"/>` + L("M976 366Q990 398 1002 376", "#10203f", 4)
 + D("M994 392V368Q996 360 1010 356L1026 336Q1032 328 1046 328H1078Q1090 328 1098 340L1108 356Q1124 360 1124 372V392Z", "var(--ph)") + D("M1024 356L1036 341Q1040 336 1048 336H1058V356ZM1066 356V336H1076Q1084 336 1090 344L1098 356Z", "light-dark(#d6ebff,#9fc3ee)") + `<g fill="#10203f"><circle cx="1022" cy="392" r="14"/><circle cx="1096" cy="392" r="14"/></g><g fill="#c7d1e0"><circle cx="1022" cy="392" r="6"/><circle cx="1096" cy="392" r="6"/></g>`
 // usine
 + D("M1136 398V250L1184 214V250L1232 214V250H1240V398Z", "light-dark(#8fa3bf,#3a4d74)") + R(1150, 268, 90, 130, "light-dark(#eef3fa,#223458)") + R(1168, 350, 64, 34, "var(--ne)", 'rx="6"') + L("M1180 350V384M1192 350V384M1204 350V384", "#cfe2ff", 2) + R(1154, 362, 16, 8, "var(--steel)") + R(1164, 384, 72, 8, "#10203f") + R(1184, 338, 24, 12, "#10203f", 'rx="2"') + R(1160, 280, 44, 34, "#10203f", 'rx="3"') + L("M1167 304V292H1178V304H1189V290H1197", "#4fc97c", 2.5)
 + lab("reseau", 398, 70, "Réseau", 398, 206) + lab("solaire", 640, 82, "Solaire et recharge", 736, 172) + lab("eclairage", 812, 44, "Éclairage", 752, 236) + lab("confort", 1000, 104, "Chauffage", 880, 272) + lab("domotique", 1010, 238, "Domotique", 892, 330) + lab("logement", 596, 254, "Tableau", 716, 336) + lab("automatismes", 1150, 60, "Automate", 1182, 284) + lab("moteurs", 1160, 456, "Moteur", 1200, 370) + lab("personnes", 905, 470, "Terre et différentiel", 736, 462) + lab("materiel", 480, 470, "Protections", 712, 372).replace("M480 470L712 372", "M480 470L664 420L712 372") + `</svg>`;
})();

// ---------------------------------------------------------------------------
// Équations logiques : lire « K1 = /S1 . (S2 + K1) », calculer, dessiner les contacts, les blocs et la table de vérité
const LOG = (() => {
 const lire = s => {
  const p = s.toUpperCase().replace(/\bET\b/g, "·").replace(/\bOU\b/g, "+").replace(/\bNON\b/g, "/").split("=");
  if (p.length !== 2) throw "Il faut un seul signe = : la sortie à gauche, la formule à droite.";
  const out = p[0].trim(), j = p[1].match(/[A-ZÀ-Ý_][A-ZÀ-Ý0-9_]*|\S/g) || [], vars = []; let i = 0;
  if (!/^[A-ZÀ-Ý_][A-ZÀ-Ý0-9_]*$/.test(out)) throw "À gauche du signe =, écris une seule sortie, par exemple K1.";
  const nom = t => t && /^[A-ZÀ-Ý_]/.test(t), et = t => t && "·.*&×•".includes(t), non = t => t && "/!¬".includes(t);
  const atome = () => {
   const t = j[i++];
   if (t === undefined) throw "Il manque quelque chose à la fin de l'équation.";
   if (non(t)) return { k: "n", a: atome() };
   let a;
   if (t === "(") { a = ou(); if (j[i++] !== ")") throw "Il manque une parenthèse fermante."; }
   else if (t === "0" || t === "1") a = { k: "c", v: +t };
   else if (nom(t)) { if (!vars.includes(t)) vars.push(t); a = { k: "v", n: t }; }
   else throw `Je ne comprends pas « ${t} » à cet endroit.`;
   while (j[i] && "'’".includes(j[i])) { i++; a = { k: "n", a }; }
   return a;
  };
  const suite = (f, ok, k) => { const l = [f()]; while (ok()) l.push(f()); return l.length > 1 ? { k, l } : l[0]; };
  const fet = () => suite(atome, () => et(j[i]) ? ++i : nom(j[i]) || non(j[i]) || j[i] === "(", "&");
  const ou = () => suite(fet, () => j[i] === "+" && ++i, "+");
  const a = ou();
  if (i < j.length) throw j[i] === ")" ? "Il y a une parenthèse fermante en trop." : `Je ne comprends pas « ${j[i]} » à cet endroit.`;
  if (vars.length > 4) throw "Quatre variables maximum, sinon la table devient trop longue.";
  return { out, a, vars };
 };
 const ev = (a, e) => a.k === "v" ? e[a.n] : a.k === "c" ? a.v : a.k === "n" ? 1 - ev(a.a, e) : a.k === "&" ? +a.l.every(x => ev(x, e)) : +a.l.some(x => ev(x, e));
 // Écriture avec la barre au-dessus, puis en mots
 const joli = (a, p = 0) => a.k === "v" ? a.n : a.k === "c" ? a.v : a.k === "n" ? `<span class="barre">${joli(a.a)}</span>` : a.k === "&" ? a.l.map(x => joli(x, 1)).join(" · ") : (p ? "(" : "") + a.l.map(x => joli(x)).join(" + ") + (p ? ")" : "");
 // Le NON descend jusqu'aux contacts (règle de De Morgan) : un contact est NO ou NC
 const nc = (a, n = 0) => a.k === "n" ? nc(a.a, !n) : a.k === "v" ? { ...a, neg: !!n } : a.k === "c" ? { k: "c", v: n ? 1 - a.v : a.v } : { k: n ? (a.k === "&" ? "+" : "&") : a.k, l: a.l.map(x => nc(x, n)) };
 const mots = (a, p = 0) => a.k === "v" ? `${a.n}\u00a0=\u00a0${a.neg ? 0 : 1}` : a.k === "c" ? (a.v ? "toujours" : "jamais") : a.k === "&" ? a.l.map(x => mots(x, 1)).join(" ET ") : (p ? "(" : "") + a.l.map(x => mots(x)).join(p ? " OU " : ", OU ") + (p ? ")" : "");
 const fil = (d, on) => P(d, on ? "we" : "");
 // Schéma à contacts (CONT)
 const W = 88, H = 66;
 const dim = a => a.k === "&" ? a.l.map(dim).reduce((s, d) => [s[0] + d[0], Math.max(s[1], d[1])], [0, 0]) : a.k === "+" ? a.l.map(dim).reduce((s, d) => [Math.max(s[0], d[0] + 36), s[1] + d[1]], [0, 0]) : [W, H];
 const des = (a, x, y, w, on, e) => {
  if (a.k === "&") { let s = "", o = on; a.l.forEach((c, i) => { const l = i === a.l.length - 1 ? x + w - (x + a.l.slice(0, i).reduce((t, d) => t + dim(d)[0], 0)) : dim(c)[0], r = des(c, x + a.l.slice(0, i).reduce((t, d) => t + dim(d)[0], 0), y, l, o, e); s += r[0]; o = r[1]; }); return [s, o]; }
  if (a.k === "+") {
   let s = "", o = 0, yy = y; const ys = [];
   a.l.forEach(c => { const r = des(c, x + 18, yy, w - 36, on, e); s += r[0]; o = o || r[1]; ys.push(yy); yy += dim(c)[1]; });
   const b = ys[ys.length - 1]; return [fil(`M${x} ${y}H${x + 18}V${b}`, on) + fil(`M${x + w - 18} ${b}V${y}H${x + w}`, o) + s, o];
  }
  const v = a.k === "c" ? a.v : a.neg ? 1 - e[a.n] : e[a.n], m = x + w / 2, o = on && v ? 1 : 0;
  if (a.k === "c") return [fil(a.v ? `M${x} ${y}H${x + w}` : `M${x} ${y}H${m - 14}M${m + 14} ${y}H${x + w}`, o) + T(m, y - 14, a.v ? "1" : "0", "b"), o];
  return [fil(`M${x} ${y}H${m - 9}`, on) + fil(`M${m + 9} ${y}H${x + w}`, o) + P(`M${m - 9} ${y - 13}V${y + 13}M${m + 9} ${y - 13}V${y + 13}` + (a.neg ? `M${m - 13} ${y + 15}L${m + 13} ${y - 15}` : ""), v ? "we" : "") + T(m, y - 22, a.n, "b"), o];
 };
 const contacts = (q, e) => {
  const a = nc(q.a), [w, h] = dim(a), r = des(a, 24, 44, w, 1, e), X = 24 + w, on = r[1], hh = h + 22;
  return svg(X + 96, hh, "Schéma à contacts de " + q.out, P(`M24 14V${hh - 8}M${X + 82} 14V${hh - 8}`) + r[0] + fil(`M${X} 44H${X + 24}M${X + 56} 44H${X + 82}`, on) + `<circle class="wi ${on ? "we" : ""}" cx="${X + 40}" cy="44" r="16"${on ? ' style="fill:var(--ye)"' : ""}/>` + T(X + 40, 20, q.out, "b")).replace("<svg ", `<svg style="--w:${X + 96}px;max-width:${Math.round((X + 96) * 1.15)}px" `);
 };
 // Schéma à blocs (LOG), comme dans le LOGO!
 const dl = a => a.k === "n" ? dl(a.a) : a.l ? (() => { const d = a.l.map(dl); return [Math.max(...d.map(x => x[0])) + 92, Math.max(56, d.reduce((s, x) => s + x[1], 0))]; })() : [52, 38];
 const bl = (a, x, y, w, h, e) => { // renvoie le dessin et la hauteur du fil de sortie, posé en x + w
  if (a.k === "n") return bl(a.a, x, y, w, h, e);
  const m = y + h / 2, v = ev(a, e);
  if (!a.l) return [T(x + w - 14, m + 5, a.k === "c" ? a.v : a.n, "b", "end") + fil(`M${x + w - 10} ${m}H${x + w}`, v), m];
  const ds = a.l.map(dl), th = ds.reduce((s, d) => s + d[1], 0), bx = x + w - 58, cw = w - 92; let yy = y + (h - th) / 2, s = "";
  const bh = Math.max(46, a.l.length * 22 + 6);
  a.l.forEach((c, i) => { const r = bl(c, x, yy, cw, ds[i][1], e), iy = m - bh / 2 + bh * (i + .5) / a.l.length, n = c.k === "n", mx = x + cw + 16; const cv = ev(n ? c.a : c, e); s += r[0] + fil(`M${x + cw} ${r[1]}H${mx}V${iy}H${bx - (n ? 11 : 0)}`, cv) + (n ? `<circle class="box" cx="${bx - 5.5}" cy="${iy}" r="5.5"/>` : ""); yy += ds[i][1]; });
  return [s + B(bx, m - bh / 2, 44, bh, v ? "" : "tin") + T(bx + 22, m + 6, a.k === "&" ? "&amp;" : "≥1", "b") + fil(`M${bx + 44} ${m}H${x + w}`, v), m];
 };
 const blocs = (q, e) => {
  const inv = q.a.k === "n", a = inv ? q.a.a : q.a, [w, h] = dl(a), r = bl(a, 8, 8, w, h, e), v = ev(q.a, e), X = 8 + w, m = r[1], u = inv ? 78 : 8;
  return svg(X + u + 66, h + 16, "Schéma à blocs de " + q.out, r[0] + (inv ? fil(`M${X} ${m}H${X + 12}`, ev(a, e)) + B(X + 12, m - 23, 44, 46, "tin") + T(X + 34, m + 6, "1", "b") + `<circle class="box" cx="${X + 61.5}" cy="${m}" r="5.5"/>` + fil(`M${X + 67} ${m}H${X + u}`, v) : fil(`M${X} ${m}H${X + u}`, v)) + `<rect class="box" x="${X + u}" y="${m - 17}" width="54" height="34" rx="5"${v ? ' style="fill:var(--ye)"' : ""}/><text x="${X + u + 27}" y="${m + 6}" text-anchor="middle" class="b"${v ? ' style="fill:#10203f"' : ""}>${q.out}</text>`).replace("<svg ", `<svg style="--w:${X + u + 66}px;max-width:${Math.round((X + u + 66) * 1.15)}px" `);
 };
 const table = (q, e) => {
  const n = q.vars.length, L = [...Array(1 << n)].map((_, i) => q.vars.map((_, b) => i >> (n - 1 - b) & 1));
  return `<table class="vt"><thead><tr>${q.vars.map(v => `<th>${v}${v === q.out ? " avant" : ""}</th>`).join("")}<th>${q.out}</th></tr></thead><tbody>${L.map(l => { const x = Object.fromEntries(q.vars.map((v, i) => [v, l[i]])), r = ev(q.a, x), ici = q.vars.every(v => x[v] === e[v]); return `<tr${ici ? ' class="ici" aria-current="true"' : ""}>${l.map(c => `<td>${c}</td>`).join("")}<td class="${r ? "y" : "x"}">${r}</td></tr>`; }).join("")}</tbody></table>`;
 };
 const zero = q => Object.fromEntries([...q.vars, q.out].map(v => [v, 0]));
 return { lire, ev, joli, nc, mots, contacts, blocs, table, zero };
})();

FIG.logique = {
 html: (() => {
  const ex = [["ET", "K1 = S1 · S2"], ["OU", "K1 = S1 + S2"], ["NON", "K1 = /S1"], ["NAND", "K1 = /(S1 · S2)"], ["NOR", "K1 = /(S1 + S2)"], ["OU exclusif", "K1 = S1 · /S2 + /S1 · S2"], ["Auto-maintien", "K1 = /S1 · (S2 + K1)"], ["Verrouillage", "K1 = S1 · /K2"], ["Mélange", "K1 = S1 · (S2 + S3)"]];
  const carte = (t, e, d) => { const q = LOG.lire(e); return `<div>${LOG.contacts(q, LOG.zero(q))}<b class="eqp">${t} : ${q.out} = ${LOG.joli(q.a)}</b><br>${tx(d)}</div>`; };
  return fig(`<div class="puces" id="lex">${ex.map(([n, e]) => `<button type="button" data-e="${e}">${n}</button>`).join("")}</div>
   <label class="champ" for="leq"><span>${tx("Ou écris ton équation :")}</span><input id="leq" type="text" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="done"></label>
   <p id="ler" class="ko" role="status"></p><p class="eq" id="ljo"></p><p id="lmo"></p>
   <div class="puces" id="lin"></div>
   <div class="duo top"><div><h3>${tx("En contacts (CONT)")}</h3><div class="simu" id="lco"></div><h3>${tx("En blocs (LOG), comme sur le LOGO!")}</h3><div class="simu" id="lbl"></div></div><div><h3>Table de vérité</h3><div id="lta"></div></div></div>`,
   "Touche S1 ou S2 pour les passer à 1. Le vert montre où ça passe, la bobine jaune est alimentée. Pour écrire : le point ou · pour ET, + pour OU, / pour NON.")
  + fig(`<div class="duo tri">${carte("ET", "K1 = S1 · S2", "En série : il faut les deux.")}${carte("OU", "K1 = S1 + S2", "En parallèle : un seul suffit.")}${carte("NON", "K1 = /S1", "Contact NC : ça marche si on n'appuie pas.")}${carte("NAND", "K1 = /(S1 · S2)", "Tout, sauf les deux à la fois.")}${carte("NOR", "K1 = /(S1 + S2)", "Seulement si personne n'appuie.")}${carte("OU exclusif", "K1 = S1 · /S2 + /S1 · S2", "L'un ou l'autre, pas les deux.")}</div>`, "Les six fonctions à connaître, dessinées en contacts. La barre au-dessus veut dire NON.")
  + fig(steps([["Donne les noms", "Entrées : S1 arrêt, S2 marche. Sortie : KM1, le contacteur."], ["Dis la phrase", "KM1 marche si on n'appuie PAS sur S1, ET si on appuie sur S2 OU si KM1 marche déjà."], ["Traduis les mots", "PAS devient /, ET devient ·, OU devient +. Ça donne : KM1 = /S1 · (S2 + KM1)."], ["Vérifie", "Fais la table de vérité : regarde surtout le cas où l'on appuie sur les deux."]]), "Passer d'une phrase à une équation. Ici, si on appuie sur S1 et S2 ensemble, l'arrêt gagne : c'est ce que l'on veut.");
 })(),
 go() {
  let q, e; const eq = el("leq");
  const montre = () => {
   if (q.vars.includes(q.out)) { let i = 0, v = LOG.ev(q.a, e); while (v !== e[q.out] && i++ < 4) { e[q.out] = v; v = LOG.ev(q.a, e); } } else e[q.out] = LOG.ev(q.a, e);
   el("lin").innerHTML = q.vars.filter(v => v !== q.out).map(v => `<button type="button" data-v="${v}" aria-pressed="${!!e[v]}">${v} = ${e[v]}</button>`).join("") + `<span class="sortie${e[q.out] ? " on" : ""}">${q.out} = ${e[q.out]}</span>`;
   el("lco").innerHTML = LOG.contacts(q, e); el("lbl").innerHTML = LOG.blocs(q, e); el("lta").innerHTML = LOG.table(q, e);
  };
  const prend = s => {
   try { const n = LOG.lire(s); q = n; e = LOG.zero(q); el("ler").textContent = ""; el("ljo").innerHTML = `${q.out} = ${LOG.joli(q.a)}`; el("lmo").innerHTML = tx(`${q.out} vaut 1 si ${LOG.mots(LOG.nc(q.a))}.`); mem.leq = s; save(); montre(); }
   catch (x) { if (typeof x !== "string") throw x; el("ler").innerHTML = tx(x); }
   el("lex").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.e === s));
  };
  el("lex").onclick = x => { const b = x.target.closest("button"); if (b) { eq.value = b.dataset.e; prend(b.dataset.e); } };
  el("lin").onclick = x => { const b = x.target.closest("button"); if (b) { const v = b.dataset.v; e[v] = 1 - e[v]; montre(); el("lin").querySelector(`[data-v="${v}"]`).focus({ preventScroll: true }); } };
  eq.oninput = () => prend(eq.value); eq.onkeydown = x => { if (x.key === "Enter") eq.blur(); };
  eq.value = mem.leq || "K1 = S1 · S2"; prend(eq.value); if (!q) { eq.value = "K1 = S1 · S2"; prend(eq.value); }
 }
};

FIG.api = {
 html: (() => {
  const t = (x, y, s, c = "s", a = "middle") => T(x, y, s, c, a), borne = (x, y, s, c = "") => `<circle class="box" cx="${x}" cy="${y}" r="7"/>` + T(x, y + (c || 25), s, "bo");
  // Capteur 3 fils : + à gauche, - à droite, signal en bas
  const cap = (x, n, d, hp, hm) => B(x - 12, 84, 64, 42, "tin") + T(x + 20, 102, n, "b") + T(x + 20, 119, d, "bo") + P(`M${x} 84V${hp}`, "wp") + P(`M${x + 40} 84V${hm}`, "wn") + P(`M${x} 126V163`);
  const rails = (x1, x2, y, ym, p, m) => P(`M${x1} ${y}H${x2}`, "wp") + P(`M${x1} ${ym}H${x2}`, "wn") + T(x1 - 8, y + 5, p, "b", "end") + T(x1 - 8, ym + 5, m, "b", "end");
  const bp = (n, x, s) => at(n, x, 74) + P(`M${x} 48V76M${x} 132V163`) + (n === "nc" ? T(x - 10, 98, s, "b", "end") : T(x + 9, 98, s, "b", "start"));
  const logo = rails(110, 690, 48, 22, "L+ 24 V", "M 0 V") + `<rect class="box" x="130" y="160" width="560" height="130" rx="8"/>` + P("M160 48V163", "wp") + P("M212 22V163", "wn")
   + bp("nc", 264, "S1") + bp("no", 316, "S2") + cap(368, "B1", "PNP", 48, 22) + cap(576, "B2", "0-10 V", 48, 22)
   + ["L+", "M", "I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8"].map((n, i) => borne(160 + i * 52, 170, n)).join("") + T(410, 232, "LOGO! 12/24RCE", "b")
   + [0, 1, 2, 3].map(i => { const x = 190 + i * 132; return P(`M${x} 273V262H${x + 12}L${x + 32} 252M${x + 36} 262H${x + 50}V273`) + `<circle class="box" cx="${x}" cy="280" r="7"/><circle class="box" cx="${x + 50}" cy="280" r="7"/>` + T(x + 25, 285, "Q" + (i + 1), "b"); }).join("")
   + P("M110 330H690", "wp") + P("M110 440H690", "wn") + T(102, 335, "L", "b", "end") + T(102, 445, "N", "b", "end") + P("M190 287V330M322 287V330", "wp") + P("M240 287V354M372 287V354") + at("bobine", 240, 352) + at("lampe", 372, 352) + P("M240 408V440M372 408V440", "wn") + T(266, 387, "KM1", "b", "start") + T(396, 387, "H1", "b", "start") + t(600, 375, "Q3 et Q4 : libres") + t(600, 395, "chaque sortie est un contact");
  const s7 = rails(110, 730, 48, 22, "24 V", "0 V") + `<rect class="box" x="120" y="160" width="620" height="130" rx="8"/>` + P("M148 48V163", "wp") + P("M196 22V163M316 22V163", "wn") + P("M244 163V146M232 146H256M236 141H252M240 136H248", "we")
   + bp("nc", 364, "S1") + bp("no", 412, "S2") + cap(460, "B1", "PNP", 48, 22) + cap(652, "B2", "0-10 V", 48, 22) + P("M604 163V22", "wn")
   + [["L+", 148], ["M", 196], ["Terre", 244], ["1M", 316], ["I0.0", 364], ["I0.1", 412], ["I0.2", 460], ["2M", 604], ["AI0", 652], ["AI1", 700]].map(([n, x]) => borne(x, 170, n)).join("") + T(532, 175, "… I1.5", "s") + T(430, 236, "S7-1200, CPU 1214C DC/DC/DC", "b")
   + [["3L+", 160], ["3M", 210], ["Q0.0", 290], ["Q0.1", 380], ["Q0.2", 470]].map(([n, x]) => borne(x, 280, n, -15)).join("") + T(545, 285, "… Q1.1", "s") + B(650, 252, 70, 34, "tin") + T(685, 274, "RJ45", "bo")
   + P("M110 330H730", "wp") + P("M110 440H730", "wn") + T(102, 335, "24 V", "b", "end") + T(102, 445, "0 V", "b", "end") + P("M160 287V330", "wp") + P("M210 287V440M290 408V440M380 408V440", "wn") + P("M290 287V354M380 287V354") + at("bobine", 290, 352) + at("lampe", 380, 352) + T(316, 387, "KA1", "b", "start") + T(404, 387, "H1", "b", "start") + t(590, 375, "KA1 est un petit relais 24 V :") + t(590, 395, "son contact commande KM1");
  const l = a => `<tbody>${a.map(r => `<tr>${r.map((c, i) => `<td>${i ? tx(c) : `<b class="mou">${tx(c)}</b>`}</td>`).join("")}</tr>`).join("")}</tbody>`;
  return fig(`<table><thead><tr><th></th><th>LOGO! 8 (12/24RCE)</th><th>S7-1200 (1214C)</th></tr></thead>${l([["Pour quoi ?", "Petit automatisme : éclairage, pompe, portail", "Machine, ligne, bâtiment entier"], ["Entrées TOR", "8, jusqu'à 24 avec des modules", "14, plus avec 8 modules maximum"], ["Sorties", "4 relais, 10 A maximum chacun", "10 transistors, 0,5 A chacune"], ["Analogique", "4 entrées 0-10 V : I1, I2, I7, I8", "2 entrées 0-10 V : AI0, AI1"], ["Langages", "LOG et CONT", "CONT, LOG et SCL"], ["Logiciel", "LOGO!Soft Comfort, ou les touches de l'appareil", "TIA Portal"]])}</table>`, "TOR veut dire tout ou rien : 0 ou 1. Ces valeurs sont celles des deux modèles les plus courants au lycée : lis toujours la référence écrite sur le tien.")
   + fig(steps([["Couper", "Coupe, consigne et vérifie l'absence de tension."], ["Clipser", "Sur le rail DIN de 35 mm. Laisse 25 mm d'air au-dessus et en dessous du S7-1200."], ["Alimenter", "24 V continu sur L+ et M. Terre obligatoire sur le S7-1200, pas sur le LOGO!, qui est à double isolation."], ["Entrées et sorties", "D'abord les boutons et capteurs, puis les relais et voyants."], ["Réseau", "Câble Ethernet entre l'automate et le PC."], ["Tester", "Remets sous tension, puis teste chaque entrée une par une avant de lancer le programme."]]), "L'ordre pour installer un automate dans un coffret.")
   + fig(`<h3 style="margin-top:0">Câbler le LOGO!</h3>` + wide(svg(720, 460, "Câblage d'un LOGO! 12/24RCE : alimentation et capteurs en haut, sorties relais en bas", logo)) + `<span class="hint">Glisse le schéma vers la gauche pour voir la suite.</span>`, "En haut, tout est en 24 V. En bas, chaque sortie est un simple contact : il coupe la phase du contacteur KM1 ou du voyant H1. Le LOGO! ne fournit pas la tension, il l'ouvre et la ferme. La ligne L vient d'un disjoncteur.")
   + fig(h3("Câbler le S7-1200").replace("<h3>", '<h3 style="margin-top:0">') + wide(svg(760, 460, "Câblage d'un S7-1200 CPU 1214C DC/DC/DC : alimentation et capteurs en haut, sorties 24 volts en bas", s7)) + `<span class="hint">Glisse le schéma vers la gauche pour voir la suite.</span>`, "Deux bornes à ne pas oublier : 1M au 0 V pour que les entrées marchent, et 3L+ avec 3M pour alimenter les sorties. Schéma de principe : la place des bornes est gravée sur l'appareil.")
   + fig(`<h3 style="margin-top:0">Quel capteur, sur quelle borne ?</h3><table><thead><tr><th>Capteur</th><th>LOGO!</th><th>S7-1200</th></tr></thead>${l([["Bouton, fin de course", "entre L+ et I1", "entre 24 V et I0.0"], ["Inductif, capacitif ou optique, PNP 3 fils", "marron L+, bleu M, noir I3", "marron 24 V, bleu 0 V, noir I0.2"], ["Sonde 0-10 V", "I7, qui devient AI1", "AI0, adresse %IW64"], ["Sonde 4-20 mA", "module AM2", "module SM 1231"], ["Température Pt100", "module AM2 RTD", "module SM 1231 RTD"]])}</table>`, "PNP : le fil noir envoie du +24 V quand le capteur détecte. NPN : il envoie du 0 V, donc il ne marche pas avec ce câblage.");
 })()
};

FIG.programme = {
 html: (() => {
  const q = LOG.lire("KM1 = S1 · (S2 + KM1)"), e = { S1: 1, S2: 0, KM1: 0 };
  const ol = a => `<ol class="chemin">${a.map(([b, t]) => `<li><b>${tx(b)}</b>${tx(t)}</li>`).join("")}</ol>`;
  const ad = [["%", "adresse", 60], ["I", "entrée", 130], ["0", "octet n° 0", 200], [".", "", 250], ["2", "bit n° 2", 300]];
  return fig(`<div class="puces"><button type="button" id="cs2" aria-pressed="false">Appuyer sur S2 (marche)</button><button type="button" id="cs1" aria-pressed="false">Appuyer sur S1 (arrêt)</button></div>
   <ol class="flow" id="cyc"><li><b>Bornes d’entrée</b><span id="c0"></span></li><li><b>1. Lire</b><span id="c1"></span></li><li><b>2. Calculer</b><span id="c2"></span></li><li><b>3. Écrire</b><span id="c3"></span></li><li><b>Contacteur KM1</b><span id="c4"></span></li></ol>
   <p class="say" id="cm" role="status" style="margin-top:18px"></p><div class="puces"><button type="button" id="cn">Étape suivante</button><button type="button" id="ca" aria-pressed="false">Faire tourner</button></div>`, "L'automate répète ce tour sans arrêt, en quelques millisecondes. Essaie : appuie sur S2 juste après « Lire ». L'automate ne le voit qu'au tour suivant.")
   + fig(`<div class="duo"><div>${svg(360, 130, "Lire l'adresse %I0.2 : entrée, octet 0, bit 2", ad.map(([c, l, x]) => `<text x="${x}" y="62" text-anchor="middle" class="b" style="font-size:52px">${c}</text>` + (l ? P(`M${x} 76V90`, "wp") + T(x, 110, l, "s") : "")).join(""))}</div><table><thead><tr><th></th><th>LOGO!</th><th>S7-1200</th></tr></thead><tbody>${[["Entrée", "I1, I2…", "%I0.0 à %I1.5"], ["Sortie", "Q1, Q2…", "%Q0.0 à %Q1.1"], ["Mémoire", "M1, M2…", "%M0.0…"], ["Analogique", "AI1 : 0 à 1 000", "%IW64 : 0 à 27 648"]].map(r => `<tr>${r.map((c, i) => `<td>${i ? tx(c) : `<b>${c}</b>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, "Les bits vont de 0 à 7. Après %I0.7, on passe donc à %I1.0 : %I0.8 n'existe pas.")
   + fig(`<div class="duo top"><div><h3 style="margin-top:0">CONT : des contacts</h3>${LOG.contacts(q, e)}</div><div><h3 style="margin-top:0">LOG : des blocs</h3>${LOG.blocs(q, e)}</div></div><h3>SCL : du texte</h3><pre class="src">"KM1" := "S1_arret" AND ("S2_marche" OR "KM1");</pre>`, "Le même auto-maintien dans trois langages. En CONT, le courant va de gauche à droite. Sur un LOGO!, tu dessines en LOG ou en CONT.")
   + fig(`<div class="duo top"><div><h3 style="margin-top:0">Les chemins dans TIA Portal</h3>${ol([["Créer un projet", "Donne un nom simple."], ["Ajouter un appareil", "Contrôleurs > SIMATIC S7-1200 > CPU, puis la référence exacte gravée sur la tienne."], ["CPU > Propriétés > Adresses Ethernet", "Par exemple 192.168.0.1, masque 255.255.255.0."], ["Variables API > Table de variables", "Donne un nom à chaque adresse : S1_arret = %I0.0."], ["Blocs de programme > Main [OB1]", "Dessine ton programme, un réseau par idée."], ["Clic droit sur la CPU > Compiler", "Zéro erreur, sinon le chargement est refusé."], ["Charger dans l'appareil", "Choisis la carte Ethernet du PC, puis ton automate."], ["Visualiser (les lunettes)", "En vert, la condition est vraie. En bleu, elle est fausse."]])}</div>
    <div><h3 style="margin-top:0">Les chemins dans LOGO!Soft Comfort</h3>${ol([["Créer un nouveau schéma", "Menu Fichier. Choisis LOG (blocs) ou CONT (contacts)."], ["Choisir le matériel", "Menu Outils. Prends le même LOGO! que le tien."], ["Glisser les blocs", "I1, I2, puis ≥1, puis &, puis Q1. Relie-les avec l'outil de connexion."], ["Simuler", "Menu Outils. Teste sur le PC, même sans LOGO! branché."], ["Régler l'adresse IP", "Le PC et le LOGO! doivent être sur le même réseau : 192.168.0.x par exemple."], ["Transférer du PC vers le LOGO!", "Menu Outils > Transfert. Le LOGO! est en STOP pour recevoir le programme. Remets-le en RUN après."], ["Tester en ligne", "Menu Outils. Regarde les vrais états des entrées et des sorties."]])}</div></div>`, "Le nom exact des menus change selon la version et la langue du logiciel. Suis surtout l'ordre des étapes.")
   + fig(steps([["Logique", "ET, OU, NON, auto-maintien."], ["Temps et comptage", "Bloc TON (retard), compteurs, mise à 1 et mise à 0."], ["Cycle", "Un GRAFCET : une mémoire par étape."], ["Mesure", "Lire une sonde, comparer à un seuil, convertir en °C."], ["Programme rangé", "Des blocs FC et FB appelés par OB1, plus un écran."]]), "Les niveaux de programmation, du plus simple au plus dur. Sois à l'aise sur les deux premiers avant de passer aux suivants.");
 })(),
 go() {
  const s = { s1: 0, s2: 0, i0: 1, i1: 0, q: 0, km: 0, ph: 0 }; let h = 0;
  const M = ["Prêt. Au repos, I0.0 vaut déjà 1, car S1 est un contact NC.", "Lire : l'automate copie les bornes dans sa mémoire. Il ne les regarde plus jusqu'au prochain tour.", "Calculer : il exécute le programme avec les valeurs copiées.", "Écrire : il envoie le résultat sur la sortie."];
  const vue = () => {
   const r = (i, x) => { el("c" + i).innerHTML = tx(x); };
   r(0, `I0.0 = ${1 - s.s1}<br>I0.1 = ${s.s2}`); r(1, `Mémoire : I0.0 = ${s.i0}, I0.1 = ${s.i1}`); r(2, `Q0.0 = I0.0 · (I0.1 + Q0.0) = ${s.q}`); r(3, `Borne Q0.0 = ${s.km}`); r(4, s.km ? "collé, le moteur tourne" : "au repos, moteur arrêté");
   [...el("cyc").children].forEach((l, i) => l.classList.toggle("act", i === s.ph && i > 0 && i < 4 || i === 4 && !!s.km));
   el("cm").innerHTML = tx(M[s.ph]);
  };
  const pas = () => { s.ph = s.ph % 3 + 1; if (s.ph === 1) { s.i0 = 1 - s.s1; s.i1 = s.s2; } else if (s.ph === 2) s.q = s.i0 & (s.i1 | s.q); else s.km = s.q; vue(); };
  const bt = (id, k) => { const b = el(id); b.onclick = () => { s[k] = 1 - s[k]; b.setAttribute("aria-pressed", !!s[k]); b.textContent = (s[k] ? "Relâcher" : "Appuyer sur") + (k === "s1" ? " S1 (arrêt)" : " S2 (marche)"); vue(); }; };
  bt("cs1", "s1"); bt("cs2", "s2"); el("cn").onclick = pas;
  el("ca").onclick = () => { if (h) { clearInterval(h); h = 0; } else h = setInterval(() => { if (el("cyc")) pas(); else clearInterval(h); }, 900); el("ca").setAttribute("aria-pressed", !!h); el("ca").textContent = h ? "Arrêter" : "Faire tourner"; };
  vue();
 }
};
