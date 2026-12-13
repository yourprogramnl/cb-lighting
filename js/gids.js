// Opmaak van de hoofdstukken in de DIALux-uitleg.
// Chris typt gewone tekst; een paar eenvoudige tekens zorgen voor de opmaak:
//   ## Tussenkopje              -> een kopje in de tekst
//   - punt                      -> een opsomming
//   [plaatje: naam.png]         -> een plaatje (naam komt van de knop in het beheer)
//   [plaatje: naam.png | tekst] -> een plaatje met een onderschrift
// Deze functies worden gebruikt op de hoofdstukpagina en in het voorbeeld in het beheer.
(function () {
  var PLAATJE = /^\[plaatje:\s*([^\]|]+?)\s*(?:\|\s*([^\]]*?)\s*)?\]$/i;

  function plaatjeUrl(naam) {
    var C = window.CBL_CONFIG;
    if (/^https:\/\//i.test(naam)) return naam;
    if (!/^[\w.-]+$/.test(naam)) return null;
    return C.SUPABASE_URL + "/storage/v1/object/public/" + C.FOTO_BUCKET + "/gids/" + naam;
  }

  // Zet de tekst als nette opmaak in het element "doel"
  window.cblGidsOpmaak = function (doel, tekst) {
    doel.textContent = "";
    var alinea = [];
    var lijst = null;

    function sluitAlinea() {
      if (!alinea.length) return;
      var p = document.createElement("p");
      p.textContent = alinea.join("\n");
      doel.appendChild(p);
      alinea = [];
    }
    function sluitLijst() { lijst = null; }

    String(tekst || "").replace(/\r/g, "").split("\n").forEach(function (regel) {
      var r = regel.trim();
      if (!r) { sluitAlinea(); sluitLijst(); return; }

      var plaatje = r.match(PLAATJE);
      if (plaatje) {
        sluitAlinea(); sluitLijst();
        var url = plaatjeUrl(plaatje[1]);
        if (!url) return;
        var figuur = document.createElement("figure");
        var img = document.createElement("img");
        img.src = url;
        img.alt = plaatje[2] || "";
        img.loading = "lazy";
        figuur.appendChild(img);
        if (plaatje[2]) {
          var onderschrift = document.createElement("figcaption");
          onderschrift.textContent = plaatje[2];
          figuur.appendChild(onderschrift);
        }
        doel.appendChild(figuur);
        return;
      }

      if (/^##\s*/.test(r)) {
        sluitAlinea(); sluitLijst();
        var kop = document.createElement("h2");
        kop.textContent = r.replace(/^#+\s*/, "");
        doel.appendChild(kop);
        return;
      }

      if (/^[-•]\s+/.test(r)) {
        sluitAlinea();
        if (!lijst) { lijst = document.createElement("ul"); doel.appendChild(lijst); }
        var punt = document.createElement("li");
        punt.textContent = r.replace(/^[-•]\s+/, "");
        lijst.appendChild(punt);
        return;
      }

      sluitLijst();
      alinea.push(r);
    });
    sluitAlinea();
  };

  // Dezelfde tekst zonder opmaaktekens, voor samenvattingen en deelteksten
  window.cblGidsKaal = function (tekst) {
    return String(tekst || "").replace(/\r/g, "").split("\n").map(function (regel) {
      var r = regel.trim();
      if (PLAATJE.test(r)) return "";
      return r.replace(/^#+\s*/, "").replace(/^[-•]\s+/, "");
    }).join(" ").replace(/\s+/g, " ").trim();
  };
})();
