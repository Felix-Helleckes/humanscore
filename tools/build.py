"""Generates the localized landing pages: index.html (English) and
<lang>/index.html for every app language. Texts come from the app's ARB
files and the store listings in the private app repo (../human-score), so
the site always says exactly what the app and the stores say.

    python3 tools/build.py
"""
import html
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(os.path.dirname(ROOT), "human-score")
SITE = "https://felix-helleckes.github.io/humanscore/"

# app language code -> (BCP 47 for hreflang/html lang, native name)
LANGS = {
    "en": ("en", "English"), "de": ("de", "Deutsch"), "ar": ("ar", "العربية"), "ca": ("ca", "Català"),
    "cs": ("cs", "Čeština"), "da": ("da", "Dansk"), "el": ("el", "Ελληνικά"), "es": ("es", "Español"),
    "fi": ("fi", "Suomi"), "fr": ("fr", "Français"), "he": ("he", "עברית"), "hi": ("hi", "हिन्दी"),
    "hr": ("hr", "Hrvatski"), "hu": ("hu", "Magyar"), "id": ("id", "Bahasa Indonesia"), "it": ("it", "Italiano"),
    "ja": ("ja", "日本語"), "ko": ("ko", "한국어"), "ms": ("ms", "Bahasa Melayu"), "nb": ("nb", "Norsk"),
    "nl": ("nl", "Nederlands"), "pl": ("pl", "Polski"), "pt": ("pt-BR", "Português (Brasil)"),
    "pt_PT": ("pt-PT", "Português (Portugal)"), "ro": ("ro", "Română"), "ru": ("ru", "Русский"),
    "sk": ("sk", "Slovenčina"), "sv": ("sv", "Svenska"), "th": ("th", "ไทย"), "tr": ("tr", "Türkçe"),
    "uk": ("uk", "Українська"), "vi": ("vi", "Tiếng Việt"), "zh": ("zh-Hans", "简体中文"),
    "zh_Hant": ("zh-Hant", "繁體中文"),
}
RTL = {"ar", "he"}
RANK_RANGES = ["0–299", "300–449", "450–599", "600–749", "750–879", "880–1000"]

# Only English and German have hand-written FAQs.
FAQ = {
    "en": ("FAQ", [
        ("Is Brain Jog free?", "Yes. The free version shows a few ads (never during a test). A one-time purchase, Brain Jog Pro, removes them and lifts the practice limit. No subscription, no account."),
        ("Does everyone get the same test?", "Yes. A new daily test unlocks at midnight and it is identical for every player, so your score is directly comparable with your friends'."),
        ("What is a good reaction time?", "Most people tap in 220–300 ms. Under 200 ms is exceptional; Brain Jog gives full points at 180 ms."),
        ("Do you collect my data?", "Your results stay on your device; only your anonymous daily total is sent for the daily comparison. The free version shows ads from Google AdMob, with your consent where required; Pro has no ads. See the privacy policy for details."),
    ]),
    "de": ("Häufige Fragen", [
        ("Ist Brain Jog kostenlos?", "Ja. Die Gratis-Version zeigt etwas Werbung (nie während eines Tests). Der Einmalkauf Brain Jog Pro entfernt sie und hebt das Übungslimit auf. Kein Abo, kein Konto."),
        ("Bekommen alle denselben Test?", "Ja. Um Mitternacht startet ein neuer Tagestest, identisch für alle – dein Score ist direkt mit deinen Freunden vergleichbar."),
        ("Was ist eine gute Reaktionszeit?", "Die meisten Menschen tippen nach 220–300 ms. Unter 200 ms ist außergewöhnlich; volle Punkte gibt es bei 180 ms."),
        ("Sammelt ihr meine Daten?", "Deine Ergebnisse bleiben auf deinem Gerät; nur dein anonymer Tageswert wird für den Tagesvergleich gesendet. Die Gratis-Version zeigt Werbung von Google AdMob, mit deiner Einwilligung, wo nötig; Pro ist werbefrei. Details in der Datenschutzerklärung."),
    ]),
}
LEGAL = {"en": ("Privacy policy", "Support", "Legal notice"), "de": ("Datenschutz", "Support", "Impressum")}


def path_for(code):
    return "" if code == "en" else code.lower().replace("_", "-") + "/"


def arb(code):
    return json.load(open(os.path.join(APP, "lib", "l10n", f"app_{code}.arb")))


def listing(code):
    return json.load(open(os.path.join(APP, "store", "listings", f"{code}.json")))


def esc(s):
    return html.escape(s, quote=True)


def page(code):
    a, li = arb(code), listing(code)
    bcp, _ = LANGS[code]
    here = path_for(code)
    p = "../" if here else ""
    mt_href, mt_label = ("gedaechtnistest.html", "Gedächtnistest") if code == "de" else (p + "memory-test.html", "Memory test")
    ct_href, ct_label = ("farbtest.html", "Farbtest") if code == "de" else (p + "color-test.html", "Color test")
    rt_href, rt_label = ("reaktionstest.html", "Reaktionstest") if code == "de" else (p + "reaction-time-test.html", "Reaction time test")
    title = f"{li['name']} – {li['subtitle']}"
    desc = li["playShortDescription"]
    tests = [
        (a["testReflex"], a["reflexHint"]), (a["testEye"], a["eyeHint"]),
        (a["testTiming"], a["timingHint"].replace("{seconds}", "5.00")),
        (a["testEstimate"], a["estimateHint"]), (a["testMemory"], a["memoryHint"]),
    ]
    ranks = [a["rankBot"], a["rankNpc"], a["rankHuman"], a["rankSharp"], a["rankSuperhuman"], a["rankLegend"]]
    legal = LEGAL.get(code, LEGAL["en"])
    faq_title, faq = FAQ.get(code, (None, []))

    alternates = "".join(
        f'<link rel="alternate" hreflang="{LANGS[c][0]}" href="{SITE}{path_for(c)}">' for c in LANGS)
    alternates += f'<link rel="alternate" hreflang="x-default" href="{SITE}">'
    options = "".join(
        f'<option value="{p}{path_for(c)}"{" selected" if c == code else ""}>{esc(n)}</option>'
        for c, (_, n) in LANGS.items())
    test_rows = "".join(
        f'<li><span class="n">{i:02d}</span><b>{esc(n)}</b><p>{esc(h)}</p></li>' for i, (n, h) in enumerate(tests, 1))
    rank_rows = "".join(
        f'<li><span>{esc(r)}</span><i>{RANK_RANGES[i]}</i></li>' for i, r in enumerate(ranks))
    tests_html = ""
    if code == "de":
        tests_html = ('<h2>Jetzt im Browser testen</h2><p class="lead">Drei der fünf Tests kannst du ohne App ausprobieren:</p>'
                      '<p><a href="reaktionstest.html">Reaktionstest</a> · <a href="farbtest.html">Farbtest</a> · <a href="gedaechtnistest.html">Gedächtnistest</a></p>')
    elif code == "en":
        tests_html = ('<h2>Try it in your browser</h2><p class="lead">Three of the five tests work without the app:</p>'
                      '<p><a href="reaction-time-test.html">Reaction time test</a> · <a href="color-test.html">Color test</a> · <a href="memory-test.html">Memory test</a></p>')
    faq_html = ""
    if faq:
        faq_html = f'<h2>{esc(faq_title)}</h2>' + "".join(
            f"<details><summary>{esc(q)}</summary><p>{esc(x)}</p></details>" for q, x in faq)
    shots = "".join(
        f'<img src="{p}img/s/{code}-{s}.jpg" alt="{esc(li["name"])}" width="300" height="652" loading="lazy">'
        for s in ("home", "result", "eye"))
    ld = {"@context": "https://schema.org", "@type": "MobileApplication", "name": "Brain Jog",
          "operatingSystem": "iOS, Android", "applicationCategory": "GameApplication", "inLanguage": bcp,
          "description": desc, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}, "contentRating": "Contains ads, in-app purchases",
          "url": SITE + here, "image": SITE + "img/og.png"}
    ld_faq = ""
    if faq:
        ld_faq = '<script type="application/ld+json">' + json.dumps(
            {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": x}} for q, x in faq]},
            ensure_ascii=False) + "</script>"
    labels = {"daily": a["dailyNumber"], "next": a["nextIn"]}

    return f"""<!doctype html>
<html lang="{bcp}" dir="{'rtl' if code in RTL else 'ltr'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{SITE}{here}">{alternates}
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{SITE}img/og.png"><meta property="og:type" content="website">
<meta property="og:locale" content="{bcp.replace('-', '_')}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F3F0E8"><link rel="icon" href="{p}img/favicon.png">
<link rel="apple-touch-icon" href="{p}img/apple-touch-icon.png"><link rel="stylesheet" href="{p}style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>{ld_faq}
</head><body>
<nav class="top"><div class="wrap"><a class="brand" href="{p or './'}"><img src="{p}img/icon-512.png" alt="" width="34" height="34">BRAIN JOG</a>
<span class="spacer"></span><label class="lang"><span class="vh">Language</span><select onchange="location.href=this.value">{options}</select></label></div></nav>
<main class="wrap">
<section class="hero">
<div class="copy">
<p class="kicker" id="daily" data-daily="{esc(labels['daily'])}" data-next="{esc(labels['next'])}">&nbsp;</p>
<h1 class="logo">BRAIN<br>JOG<b>.</b></h1>
<p class="tag">{esc(a['tagline'])}</p>
<p class="sub">{esc(li['promotionalText'])}</p>
<div class="badges"><a class="badge" data-store="ios" href="#">App Store</a><a class="badge" data-store="android" href="#">Google Play</a></div>
</div>
<div class="phone"><img src="{p}img/s/{code}-result.jpg" alt="{esc(a['yourScore'])}" width="300" height="652"></div>
</section>
<h2>{esc(a['howItWorks'])}</h2>
<p class="lead">{esc(a['howItWorksBody'])}</p>
<ol class="tests">{test_rows}</ol>
<div class="shots">{shots}</div>
<h2>{esc(a['yourScore'])}</h2>
<ol class="ranks">{rank_rows}</ol>
{tests_html}
{faq_html}
<section class="end"><p class="tag">{esc(a['tagline'])}</p>
<div class="badges"><a class="badge" data-store="ios" href="#">App Store</a><a class="badge" data-store="android" href="#">Google Play</a></div></section>
</main>
<footer><div class="wrap"><nav class="legal"><a href="{p}privacy.html">{esc(legal[0])}</a><a href="{p}support.html">{esc(legal[1])}</a><a href="{p}impressum.html">{esc(legal[2])}</a><a href="{p}press.html">Press</a><a href="{rt_href}">{rt_label}</a><a href="{ct_href}">{ct_label}</a><a href="{mt_href}">{mt_label}</a></nav>
<nav class="langs">{''.join(f'<a href="{p}{path_for(c)}" hreflang="{LANGS[c][0]}">{esc(n)}</a>' for c, (_, n) in LANGS.items())}</nav>
<p>© 2026 Felix Florian Helleckes</p></div></footer>
<script src="{p}links.js"></script><script src="{p}daily.js"></script>
</body></html>
"""


def main():
    for code in LANGS:
        d = os.path.join(ROOT, path_for(code))
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w").write(page(code))
    urls = [SITE + path_for(c) for c in LANGS] + [SITE + x for x in ("press.html", "privacy.html", "support.html", "impressum.html", "reaction-time-test.html", "de/reaktionstest.html", "color-test.html", "de/farbtest.html", "memory-test.html", "de/gedaechtnistest.html")]
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    print("ok", len(LANGS), "pages")


if __name__ == "__main__":
    main()
