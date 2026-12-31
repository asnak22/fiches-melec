// Installation sur le téléphone et mode sans Internet
(async () => {
 try {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  await navigator.serviceWorker.register("sw.js");
  const dansAppli = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const aide = el("installer");
  if (iphone && !dansAppli && !mem.aideVue) aide.hidden = false;
  aide.querySelector("button").onclick = () => { aide.hidden = true; mem.aideVue = 1; save(); };
  const w = (await navigator.serviceWorker.ready).active;
  el("pret").hidden = false;
  if (navigator.onLine) w.postMessage("maj");
 } catch (e) { /* pas de mode hors ligne ici (aperçu, navigation privée) : le site marche quand même */ }
})();
