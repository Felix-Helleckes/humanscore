"""Generates the localized landing pages (index.html, de/index.html)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://felix-helleckes.github.io/humanscore/"

T = {
 "en": dict(
  title="Human Score – Daily Brain Test: Reflex, Memory & Color Vision",
  desc="Human Score is a free 60-second daily brain test. 5 mini-tests (reaction time, color vision, timing, estimation, memory), one score from 0 to 1000. Beat your friends!",
  tag="How human are you today?", sub="5 tests. 60 seconds. One score. Same test for everyone, every day.",
  dl="Download on the", gp="Get it on", ranks="Ranks", faq="FAQ",
  tests=[("⚡","Reflex","Tap the moment the screen turns green."),("👁","Eye","Find the tile with a slightly different color."),
         ("⏱","Timing","Stop the clock at exactly the right second. Blind."),("🔢","Estimate","How many dots did you just see?"),("🧠","Memory","Repeat the sequence of lit tiles.")],
  rk=["🤖 Bot","🧍 NPC","🙂 Human","🎯 Sharp","⚡ Superhuman","👑 Legend"],
  qa=[("Is Human Score free?","Yes. No ads, no account, no in-app purchases."),
      ("Does everyone get the same test?","Yes. A new daily test unlocks at midnight and it is identical for every player, so your score is directly comparable with your friends'."),
      ("What is a good reaction time?","Most people tap in 220–300 ms. Under 200 ms is exceptional; Human Score gives full points at 180 ms."),
      ("Do you collect my data?","No personal data. Your results stay on your device; only your anonymous daily total is sent so the app can show how many players you beat today. No tracking, no analytics.")],
  privacy="Privacy policy", support="Support", imprint="Legal notice", lang="Deutsch", langhref="de/", prefix=""),
 "de": dict(
  title="Human Score – Täglicher Hirntest: Reaktion, Gedächtnis & Farbsehen",
  desc="Human Score ist ein kostenloser 60-Sekunden-Hirntest für jeden Tag. 5 Mini-Tests (Reaktionszeit, Farbsehen, Timing, Schätzen, Gedächtnis), ein Score von 0 bis 1000. Schlag deine Freunde!",
  tag="Wie menschlich bist du heute?", sub="5 Tests. 60 Sekunden. Ein Score. Jeden Tag derselbe Test für alle.",
  dl="Laden im", gp="Jetzt bei", ranks="Ränge", faq="Häufige Fragen",
  tests=[("⚡","Reflex","Tippe, sobald der Bildschirm grün wird."),("👁","Auge","Finde die Kachel mit der leicht anderen Farbe."),
         ("⏱","Timing","Stoppe die Uhr auf die Sekunde genau. Blind."),("🔢","Schätzen","Wie viele Punkte hast du gerade gesehen?"),("🧠","Gedächtnis","Wiederhole die Reihenfolge der Kacheln.")],
  rk=["🤖 Bot","🧍 NPC","🙂 Mensch","🎯 Scharf","⚡ Überflieger","👑 Legende"],
  qa=[("Ist Human Score kostenlos?","Ja. Keine Werbung, kein Konto, keine In-App-Käufe."),
      ("Bekommen alle denselben Test?","Ja. Um Mitternacht startet ein neuer Tagestest, identisch für alle – dein Score ist direkt mit deinen Freunden vergleichbar."),
      ("Was ist eine gute Reaktionszeit?","Die meisten Menschen tippen nach 220–300 ms. Unter 200 ms ist außergewöhnlich; volle Punkte gibt es bei 180 ms."),
      ("Sammelt ihr meine Daten?","Keine personenbezogenen Daten. Deine Ergebnisse bleiben auf deinem Gerät; nur dein anonymer Tageswert wird gesendet, damit die App zeigen kann, wie viele Spieler du heute schlägst. Kein Tracking, keine Analyse.")],
  privacy="Datenschutz", support="Support", imprint="Impressum", lang="English", langhref="../", prefix="../"),
}

def page(lang):
    t = T[lang]; p = t["prefix"]
    shots = "".join(f'<img src="{p}img/shot-{lang}-{s}.png" alt="" loading="lazy" width="220" height="478">' for s in ["home","result","eye","stats"])
    tests = "".join(f'<div class="test"><span class="ico">{e}</span><b>{n}</b><p>{d}</p></div>' for e,n,d in t["tests"])
    ranks = "".join(f'<span class="rank">{r}</span>' for r in t["rk"])
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in t["qa"])
    ld = {"@context":"https://schema.org","@type":"MobileApplication","name":"Human Score","operatingSystem":"iOS, Android",
          "applicationCategory":"GameApplication","description":t["desc"],"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"},
          "url":SITE + ("de/" if lang=="de" else "")}
    faqld = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t["qa"]]}
    return f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t['title']}</title><meta name="description" content="{t['desc']}">
<link rel="canonical" href="{SITE}{'de/' if lang=='de' else ''}">
<link rel="alternate" hreflang="en" href="{SITE}"><link rel="alternate" hreflang="de" href="{SITE}de/"><link rel="alternate" hreflang="x-default" href="{SITE}">
<meta property="og:title" content="{t['title']}"><meta property="og:description" content="{t['desc']}"><meta property="og:image" content="{SITE}img/og.png">
<meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0A12"><link rel="icon" href="{p}img/favicon.png"><link rel="apple-touch-icon" href="{p}img/apple-touch-icon.png">
<link rel="stylesheet" href="{p}style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faqld, ensure_ascii=False)}</script>
</head><body>
<nav class="top"><div class="wrap"><a class="brand" href="{p or './'}"><img src="{p}img/icon-512.png" alt="">HUMAN SCORE</a><span class="spacer"></span><a class="l" href="{t['langhref']}">{t['lang']}</a></div></nav>
<main class="wrap">
<section class="hero"><h1 class="logo">HUMAN<br>SCORE</h1><p class="tag">{t['tag']}</p><p class="sub">{t['sub']}</p>
<div class="badges"><a class="badge" data-store="ios" href="#"><span><small>{t['dl']}</small>App Store</span></a><a class="badge" data-store="android" href="#"><span><small>{t['gp']}</small>Google Play</span></a></div></section>
<div class="shots">{shots}</div>
<div class="tests">{tests}</div>
<h2>{t['ranks']}</h2><div class="ranks">{ranks}</div>
<h2>{t['faq']}</h2>{faq}
</main>
<footer><div class="wrap"><a href="{p}privacy.html">{t['privacy']}</a><a href="{p}support.html">{t['support']}</a><a href="{p}impressum.html">{t['imprint']}</a><p>© 2026 Felix Florian Helleckes</p></div></footer>
<script src="{p}links.js"></script>
</body></html>
"""

open(os.path.join(ROOT,"index.html"),"w").write(page("en"))
open(os.path.join(ROOT,"de","index.html"),"w").write(page("de"))
print("ok")
