/* Google Analytics 4 – erst nach einem Klick auf „Erlauben“.
   Gleiche Regeln wie auf clickwheel-app.pages.dev (website/analytics.js):

   1. Vor der Zustimmung passiert nichts: kein Skript von Google, keine
      Verbindung zu googletagmanager.com, kein Cookie.
   2. „Erlauben“ und „Ablehnen“ sind gleich groß und gleich weit vorn.
   3. Widerruf ist so leicht wie die Zustimmung: ein kleiner Link unten links
      („Cookie-Einstellungen“) öffnet das Banner wieder; beim Widerruf werden
      die _ga-Cookies gelöscht.
   4. Die Entscheidung liegt in localStorage, nicht in einem Cookie.
   5. Werbefunktionen bleiben aus (ad_storage, ad_user_data,
      ad_personalization = denied).

   Einbinden:  <script src="…/consent-ga.js" data-ga="G-XXXXXXXXXX"
                       data-privacy="/datenschutz/" defer></script>
   Ohne data-ga tut die Datei nichts. */
(function () {
  "use strict";

  var me = document.currentScript;
  if (!me) return;
  var MESS_ID = me.getAttribute("data-ga") || "";
  var PRIVACY = me.getAttribute("data-privacy") || "";
  if (!/^G-[A-Z0-9]{6,14}$/.test(MESS_ID)) return;
  var SCHLUESSEL = "ga_consent_" + MESS_ID;

  var T = {
    en: {
      text: "May we count visits with Google Analytics? It sets cookies and sends usage data to Google. Nothing is counted unless you allow it.",
      ja: "Allow", nein: "Decline", mehr: "Privacy", widerruf: "Cookie settings",
      danach_ja: "Counting is on. You can switch it off again at any time.",
      danach_nein: "Nothing is being counted."
    },
    de: {
      text: "Dürfen wir Besuche mit Google Analytics zählen? Dabei werden Cookies gesetzt und Nutzungsdaten an Google übertragen. Ohne deine Zustimmung wird nichts gezählt.",
      ja: "Erlauben", nein: "Ablehnen", mehr: "Datenschutz", widerruf: "Cookie-Einstellungen",
      danach_ja: "Es wird gezählt. Du kannst das jederzeit wieder abschalten.",
      danach_nein: "Es wird nichts gezählt."
    }
  };
  function t() {
    var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    return T[l] || T.en;
  }

  function gemerkt() { try { return localStorage.getItem(SCHLUESSEL); } catch (e) { return null; } }
  function merken(w) { try { localStorage.setItem(SCHLUESSEL, w); } catch (e) { /* privater Modus */ } }

  var geladen = false;
  function gtag() { window.dataLayer.push(arguments); }

  function googleLaden() {
    if (geladen) return;
    geladen = true;
    window.dataLayer = window.dataLayer || [];
    gtag("consent", "default", {
      ad_storage: "denied", ad_user_data: "denied",
      ad_personalization: "denied", analytics_storage: "granted"
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MESS_ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", MESS_ID);
  }

  function cookiesLoeschen() {
    var namen = document.cookie.split(";")
      .map(function (p) { return p.split("=")[0].trim(); })
      .filter(function (n) { return n.indexOf("_ga") === 0 || n === "_gid"; });
    var alt = "Thu, 01 Jan 1970 00:00:00 GMT";
    var wirt = location.hostname;
    var bereiche = ["", wirt, "." + wirt];
    var punkt = wirt.indexOf(".");
    if (punkt > -1) bereiche.push("." + wirt.slice(punkt + 1));
    namen.forEach(function (n) {
      bereiche.forEach(function (b) {
        document.cookie = n + "=; expires=" + alt + "; path=/" + (b ? "; domain=" + b : "");
      });
    });
  }

  var CSS =
    ".fhc{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:640px;margin:0 auto;" +
    "background:#1d1d1f;color:#f5f5f7;border-radius:14px;padding:14px 16px;box-shadow:0 8px 30px rgba(0,0,0,.35);" +
    "font:14px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}" +
    ".fhc p{margin:0 0 10px}.fhc-k{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    ".fhc button{flex:1 1 120px;min-height:40px;border-radius:10px;font:600 14px/1 inherit;font-family:inherit;cursor:pointer;" +
    "border:2px solid #f5f5f7;background:#f5f5f7;color:#1d1d1f}" +
    ".fhc button.fhc-n{background:transparent;color:#f5f5f7}" +
    ".fhc a{color:#f5f5f7;text-decoration:underline;font-size:13px;padding:0 6px}" +
    ".fhc-w{position:fixed;left:8px;bottom:8px;z-index:2147482999;font:12px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;" +
    "background:rgba(255,255,255,.85);color:#333;border:1px solid rgba(0,0,0,.15);border-radius:999px;padding:6px 10px;cursor:pointer}" +
    "@media print{.fhc,.fhc-w{display:none}}";

  var banner = null, widerruf = null;

  function stil() {
    if (document.getElementById("fhc-css")) return;
    var s = document.createElement("style");
    s.id = "fhc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function bannerBauen() {
    if (banner) return;
    stil();
    banner = document.createElement("div");
    banner.className = "fhc";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    var p = document.createElement("p");
    var k = document.createElement("div"); k.className = "fhc-k";
    var ja = document.createElement("button"); ja.type = "button";
    var nein = document.createElement("button"); nein.type = "button"; nein.className = "fhc-n";
    k.appendChild(ja); k.appendChild(nein);
    var mehr = null;
    if (PRIVACY) { mehr = document.createElement("a"); mehr.href = PRIVACY; k.appendChild(mehr); }
    banner.appendChild(p); banner.appendChild(k);
    document.body.appendChild(banner);

    ja.addEventListener("click", function () {
      merken("granted"); googleLaden(); weg(t().danach_ja);
    });
    nein.addEventListener("click", function () {
      merken("denied");
      if (geladen) gtag("consent", "update", { analytics_storage: "denied" });
      cookiesLoeschen();
      weg(t().danach_nein);
      if (geladen) setTimeout(function () { location.reload(); }, 1200);
    });
    banner.e = { p: p, ja: ja, nein: nein, mehr: mehr };
  }

  function beschriften() {
    var x = t();
    if (banner) {
      banner.e.p.textContent = x.text;
      banner.e.ja.textContent = x.ja;
      banner.e.nein.textContent = x.nein;
      if (banner.e.mehr) banner.e.mehr.textContent = x.mehr;
    }
    if (widerruf) widerruf.textContent = x.widerruf;
  }

  function weg(meldung) {
    banner.e.p.textContent = meldung;
    banner.e.ja.hidden = true; banner.e.nein.hidden = true;
    setTimeout(function () { banner.hidden = true; widerrufZeigen(); }, 2600);
  }

  function bannerZeigen() {
    bannerBauen();
    banner.hidden = false; banner.e.ja.hidden = false; banner.e.nein.hidden = false;
    if (widerruf) widerruf.hidden = true;
    beschriften();
  }

  function widerrufZeigen() {
    var eigene = document.querySelectorAll("[data-consent-open]");
    if (eigene.length) {
      for (var i = 0; i < eigene.length; i++) {
        eigene[i].hidden = false;
        eigene[i].textContent = t().widerruf;
        eigene[i].onclick = function (ev) { ev.preventDefault(); bannerZeigen(); };
      }
      return;
    }
    if (!widerruf) {
      stil();
      widerruf = document.createElement("button");
      widerruf.type = "button";
      widerruf.className = "fhc-w";
      widerruf.addEventListener("click", bannerZeigen);
      document.body.appendChild(widerruf);
    }
    widerruf.hidden = false;
    beschriften();
  }

  function los() {
    var stand = gemerkt();
    if (stand === "granted") { googleLaden(); widerrufZeigen(); }
    else if (stand === "denied") widerrufZeigen();
    else bannerZeigen();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los);
  else los();
})();
