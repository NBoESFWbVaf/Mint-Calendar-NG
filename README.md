# Mein Kalender-Applet (`calendar-custom@meinapplet.org`)

Ein modernes Cinnamon-Kalender-Applet für **Linux Mint (21 – 27)** auf Basis von `calendar@cinnamon.org` mit integriertem Wetter (DWD / Bright Sky & Open-Meteo, ohne API-Key), eigenem SVG-Iconset, 24-Stunden-Vorschau, tabellarischer 5-Tage-Vorhersage, flexiblen Spalten-Layouts und voller Unterstützung für **EDS** sowie **Clockenstein** (Linux Mint 27).

## Installation (nur das Cinnamon-Applet klonen)

Mit `git sparse-checkout` lädst du ausschließlich den fertigen Ordner `calendar-custom@meinapplet.org/` herunter – ohne die Web-Vorschau-Dateien:

```bash
git clone --filter=blob:none --no-checkout <REPO-URL> cinnamon-calendar-applet
cd cinnamon-calendar-applet
git sparse-checkout set calendar-custom@meinapplet.org
git checkout
mkdir -p ~/.local/share/cinnamon/applets
cp -r calendar-custom@meinapplet.org ~/.local/share/cinnamon/applets/
```

Anschließend:
1. **Systemeinstellungen → Applets** öffnen und **Mein Kalender-Applet** (`calendar-custom@meinapplet.org`) aktivieren.
2. Bei einem Update Cinnamon mit `Alt + F2` → `r` → `Enter` neu laden.

## Funktionen

- **Kalender & Terminliste:** Monatskalender mit Kalenderwochen, Terminpunkten, relativen Datumsangaben (*Heute*, *Morgen*, *Übermorgen*, *Gestern*, *Vorgestern*), Termin-Zähler, „+ Termin“-Schaltfläche und direktem Start der Kalender-App (Clockenstein, GNOME Kalender, Evolution, Thunderbird).
- **Integriertes Wetter & Mondphasen:** Kombinierte Taskleisten-Anzeige (links oder rechts vom Datum), 3. Wetter-Spalte oder Vollbreiten-Banner, 24-Stunden-Vorschau, tabellarische 5-Tage-Vorhersage, ortsabhängige 8-Phasen-Mondanzeige unterhalb von Sonnenuntergang (mit Nord-/Südhalbkugel-Ausrichtung & eigenem SVG-Iconset) sowie tagesaktuelle Prognose direkt im Terminlisten-Kopf.
- **System-Farbschema & Einstellungen:** Übernimmt automatisch System-Akzentfarbe und Hell-/Dunkel-Modus des aktiven Linux-Mint-Themes; übersichtliche Einstellungen in 3 Reitern (*Allgemein*, *Datum & Kürzel*, *Wetter*) inkl. Scroll-Fix für Linux Mint 22.3+.
