# Mein Kalender-Applet v1.6.9 (calendar-custom@meinapplet.org)

Dieses eigene Cinnamon-Applet wurde aus den Quelldateien von `calendar@cinnamon.org` (Linux Mint) erstellt und 1:1 an das Design der Vorschau angepasst.

## Installation / Update unter Linux Mint / Cinnamon

1. Kopiere den Ordner `calendar-custom@meinapplet.org` (oder entpacke das heruntergeladene ZIP-Archiv) in dein lokales Applets-Verzeichnis:

```bash
mkdir -p ~/.local/share/cinnamon/applets
unzip -o calendar-custom@meinapplet.org-v1.6.9.zip -d ~/.local/share/cinnamon/applets/
```

2. Öffne die **Cinnamon-Systemeinstellungen → Applets** und aktiviere **Mein Kalender-Applet** (`calendar-custom@meinapplet.org`, Version `1.6.9`).
3. Bei einem Update Cinnamon mit `Alt + F2` → `r` → `Enter` neu laden, damit das neue `stylesheet.css`, `weather.js`, `icons/weather-*.svg`, `scrollFix.py` und `settings-schema.json` geladen werden.

## Enthaltenes Design & Features (v1.6.9)

- **Eigenes Wetter-Iconset & größere Typografie:** 10 eigene mehrfarbige SVG-Wettersymbole (`icons/weather-*.svg`) für Taskleiste, Popup und Terminlisten-Kopf sowie gut lesbare Schriftgrößen im gesamten Wetterbereich.
- **24-Stunden-Vorschau & tabellarische 5-Tage-Vorhersage:** Volle 24-Stunden-Vorhersage per Pfeiltasten (`‹`/`›`) oder Mausrad durchblätterbar; 5-Tage-Vorhersage als Tabelle mit **Heute**, **Morgen**, **Übermorgen** und vollen Wochentagsnamen (*Dienstag*, *Mittwoch*, …).
- **Terminliste mit „+ Termin“-Schaltfläche:** Relative Datumsangaben (*Heute*, *Morgen*, *Übermorgen*, *Gestern*, *Vorgestern*), Terminanzahl, Tageswetter (*Variante C*) und direkter Start der installierten Kalender-App (Clockenstein, GNOME Kalender, Evolution, Thunderbird).
- **Übersichtliche Reiter & Scroll-Fix für Linux Mint 22.3:** Die Applet-Einstellungen sind in 3 Reiter aufgeteilt (**Allgemein**, **Datum & Kürzel**, **Wetter**) und `scrollFix.py` stellt sicher, dass alle Reiter in Cinnamon zuverlässig vertikal scrollbar bleiben.
- **Linux Mint 27 / Clockenstein & EDS kompatibel:** Unterstützt sowohl das neue Clockenstein-Backend unter Linux Mint 27 (inkl. Kalendernamen direkt aus `~/.local/share/clockenstein/calendars.db`) als auch klassisches Evolution Data Server (EDS) unter Linux Mint 21–23.
