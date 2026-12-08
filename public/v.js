/* Contador de visitas Orquestra.cs: anônimo, sem cookie. Guarda só a data da última visita no navegador. */
(function () {
  try {
    var script = document.currentScript;
    var site = script && script.getAttribute("data-site");
    if (!site) return;
    if (site === "portal" && /^\/(central-admin|portal)(\/|$)/.test(location.pathname)) return;
    var day = new Date().toISOString().slice(0, 10);
    var first = false;
    try {
      var key = "oq_visit_" + site;
      first = localStorage.getItem(key) !== day;
      localStorage.setItem(key, day);
    } catch { /* sem contador */ }
    var url = "https://portal.orquestracs.com/api/public/visit";
    var body = JSON.stringify({ site: site, first: first });
    if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }));
    else fetch(url, { method: "POST", body: body, keepalive: true, mode: "no-cors" });
  } catch { /* sem contador */ }
})();
