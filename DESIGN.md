# Nachtblau-Stil – Design-Guide

Verbindliche Regeln für alle Karten und Views in diesem Repo. Die Farbwerte
selbst stehen in [`design/palette.yaml`](design/palette.yaml); diese Datei
erklärt, wofür sie gedacht sind und wie die Bausteine aussehen.

**Verbindlich heißt:** `ci/check_palette.py` (Karten) und `ci/check_grafana.py`
(Grafana) lassen keine Farbe durch, die nicht in `design/palette.yaml` steht.
Die Werte des hellen Modus sind nur im erzeugten Theme erlaubt (siehe
„Heller Modus“). Die Prüfung läuft in der CI bei jedem Push und
Pull Request und lokal per pre-commit (siehe [`ci/README.md`](ci/README.md)).

## Geltungsbereich

| Bereich | Geprüft | Anmerkung |
|---|---|---|
| Karten und Views (`*.yaml`, `*.js` außerhalb von `ci/` und `design/`) | ja | Hex, `rgb()`, `rgba()` mit festen Zahlen |
| Grafana (`grafana/*.json`) | ja | `color`, `fixedColor`, `iconColor`, Heatmap-`fill`; Grafana-Farbnamen außer `text` und `transparent` sind nicht erlaubt |
| Entwurfsseiten (`entwuerfe/*.html`) | nein | Mockups, keine Karten |
| Dashboards in der Instanz | nein | werden in der HA-Oberfläche bearbeitet; die CI sieht sie nicht |

Nicht prüfbar sind Farben, die erst zur Laufzeit entstehen
(`rgba(${r},${g},${b},…)`, `accent + '29'`), benannte CSS-Farben und die
*Bedeutung* einer Farbe. Ob Grün wirklich „OK“ heißt, bleibt Sache des Reviews.

## Grundprinzip

- Dunkler Navy-Grund (Farbton ~220°, Helligkeit 13–15 %).
- Akzente in einem Pastellband: Helligkeit 63–76 %, Kontrast auf dem Grund
  mindestens 5,5:1.
- Kühle Grautöne (Farbton 210–217°).
- Zustände färben Icon, Wert und Kachel, nie die ganze Karte.

## Bausteine

**Kartenhülle** – jede Karte, auch Spezialkarten (Kamera, Sankey, Power-Flow):

```css
background: linear-gradient(180deg, #1b2231 0%, #171d29 55%);
border: 1px solid rgba(255,255,255,0.05);
border-radius: 22px;
box-shadow: 0 18px 44px -22px rgba(0,0,0,0.7);
```

**Unterkachel** – Gruppen innerhalb der Hülle:

```css
background: rgba(255,255,255,0.028);
border: 1px solid rgba(255,255,255,0.06);
border-radius: 16px;   /* kleine Kacheln 13px */
```

**Icon-Kachel** – rundlich-quadratisch, 42–46 px, Radius 13–14 px. Grund und
Rand aus der Zustandsfarbe: `accent + '29'` (16 %) und `accent + '3d'` (24 %),
Icon in der vollen Farbe.

**Gefüllte Kachel** – für „an/läuft“, wie die Lichtkachel: Verlauf von der
aufgehellten zur vollen Farbe, Schrift und Icon in der passenden dunklen Farbe
(`schrift_auf_fuellung` in der Palette), Rand und Leuchten
(`0 0 14px -3px`) in der Farbe mit 0,5 Deckkraft. Dieselbe Füllung markiert
auch einen kritischen Messwert, etwa eine Raumtemperatur über 30 °C (siehe
„Temperaturstufen“). Rot hat in der Palette keine aufgehellte Stufe und bleibt
deshalb ohne Verlauf.

| Füllung | Schrift | Kontrast |
|---|---|---|
| Amber `#e6b566` (Verlauf ab `#f2cf93`) | `#3a2c12` | 7,2:1 |
| Grün `#a6d49e` | `#1d3320` | 8,1:1 |
| Blau `#7fb3d5` | `#132a3c` | 6,5:1 |
| Rot `#f0736a` | `#3d1512` | 5,6:1 |
| Violett `#b399d4` | `#2a1b3d` | 6,4:1 |
| Türkis `#7fd0d5` | `#103436` | 7,6:1 |

## Bildschirmbreiten

Das Dashboard läuft auf zwei Handys. Gemessen in der Home-Assistant-App
(browser_mod-Sensoren) und im Frontend, Stand 25.10.2026:

| | Galaxy S25 | iPhone 17 Pro |
|---|---|---|
| Bildschirm (CSS-Pixel) | 360 × 697 | 402 × 874 |
| Karte in der Spalte (Sections-View) | 344 px | 386 px |
| Inhalt in der Kartenhülle (18 px Innenabstand, 1 px Rand) | 306 px | 348 px |
| Kachel in halber Breite der Hülle | ca. 149 px | ca. 170 px |
| Popup: Höhe unter dem Dialogkopf | 629 px (Kopf 68 px) | nicht gemessen, größer |

**Gebaut wird für 360 px, geprüft bei beiden Breiten** (Prüfschritte in
[`CONTRIBUTING.md`](CONTRIBUTING.md)). Die 42 px Unterschied landen in jeder
Zeile aus festen Pixelwerten vollständig beim einzigen flexiblen Element, meist
beim Namen: In der früheren einzeiligen Temperaturliste blieben aus 62 px
Platz 20 px. Sie stellt den Verlauf deshalb unter den Namen, statt ihn auf
dem schmalen Handy auszublenden.

### Text

- Untertitel, Labels und Namen brechen in bis zu zwei Zeilen um, statt
  abgeschnitten zu werden:
  `overflow:hidden; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; text-wrap:balance;`.
  Einzeilig mit „…“ bleiben nur Werte, Zahlen und Uhrzeiten.
- Lange Einzelwörter bekommen eine weiche Trennstelle (`Luft&shy;feuchtigkeit`);
  ein Umbruch allein hilft bei einem Wort nicht.
- Texte, deren Länge vom Zustand abhängt (Wetter, Wind, Warnungen), mit der
  längsten Form prüfen und für schmale Kacheln eine Kurzform vorsehen
  (Windrichtung „SSW“ statt „Süd-Südwest“).
- Laufweiten mit Roboto rechnen: Android zeigt den Schriftstapel
  `-apple-system, …, system-ui` in Roboto.

### Nach Platz anpassen, nicht nach Gerät

- Container Query auf die Kachel: `:host { container-type: inline-size; }` in
  `extra_styles`, dann `@container (max-width: …px)`. Eine eigene Fassung je
  Gerät gibt es nicht.
- Die Schwelle liegt zwischen den gemessenen Breiten beider Geräte, mit
  mindestens 5 px Abstand zu jeder. Beide Werte stehen im Kommentar direkt
  davor. Gemessen wird der Container: bei `:host` die button-card, bei einem
  Element mit Innenabstand dessen Inhalt.
- Media Queries nur für Bildschirmmerkmale: die Höhe (`max-height: 760px` für
  Menüs) oder ein ganzes Raster (`max-width: 380px`, zwei Spalten zu einer).
- Popups und Menüs passen in 629 px Höhe.

| Container | S25 | iPhone | Schwelle | Datei |
|---|---|---|---|---|
| Kennzahl-Kachel Auto | 149 px | 170 px | 155 px | `autos-karte-v4.yaml` |
| Licht-Chip | 133 px | 154 px | 145 px | `lichter-raum-karte.yaml` |
| Wetter-Kachel (Inhalt) | 122 px | 143 px | 130 px | `wetter-karte-v2.yaml` |
| Kartenkopf Docker | 306 px | 348 px | 327 px | `docker-templates.yaml` |
| Messwert-Kachel Docker (Dreierreihe) | 96,7 px | 110,7 px | 103 px | `docker-templates.yaml` |
| Kennzahl-Kachel Docker (Viererreihe) | 70,5 px | 81 px | 76 px | `docker-templates.yaml` |

### Icons

- `--ha-icon-display: block` in `styles.icon` jeder button-card. Ohne steht
  das Icon in einer Textzeile und sitzt 1 bis 1,3 px zu tief.
- Die Icon-Zelle hat eine feste Höhe.
- Liegt die Mitte einer Glyphe im 24er-Raster mehr als 0,4 Einheiten neben
  (12, 12), wird sie per `variables.glyph` und `transform` ausgeglichen
  (Muster: More-Menü in `navigation-templates.yaml`).

### Bekannte Fallen

- plotly-graph: `layout.dragmode: false`, `config.scrollZoom: false` und
  `config.displayModeBar: false`. Die Vorgaben der Karte (`pan`, Zoom per
  Wischen, Werkzeugleiste) fangen auf dem Handy das Scrollen ab bzw. legen
  sich über das Diagramm.
- plotly-graph: Mit `dragmode: false` schließt Plotly den Tooltip auf dem
  Handy direkt nach dem Tipp wieder (die Maus-Ersatzereignisse des Browsers
  enden mit einem `mouseout` von der Plotfläche). Die Ressource
  `dashboard/allgemein/plotly-tipp.js` unterdrückt sie bei einem Tipp, Wischen
  und Scrollen bleiben unberührt. Nicht `dragmode: pan` als Abhilfe nehmen:
  Dann scrollt ein Wischen über das Diagramm die Seite nicht mehr (gemessen
  0 px statt 106 px).
- plotly-graph: Die oberste Achsenbeschriftung blendet Plotly aus, wenn sie
  über den Rand ragt (bei `margin.t: 6` etwa „12“ auf der festen 0–12-Achse);
  bei fester Achse `margin.t` mindestens 10.
- plotly-graph: Legende mit vier Einträgen bei 360 px in einer Zeile:
  `legend.entrywidthmode: fraction`, `entrywidth: 0.25`. Monatsnamen
  waagrecht in 10 px (`tickangle: 0`, `tickfont.size: 10`).
- Unten fest stehende Leisten: auf Android um den Sicherheitsabstand anheben,
  auf dem iPhone bündig lassen:
  `@supports not (-webkit-touch-callout: none) { … bottom: var(--safe-area-inset-bottom, 0px) !important; }`.

**Geprüft** werden in der CI (`ci/check_mobil.py`): Icons ohne
`--ha-icon-display: block` (für Karten von vor der Regel gilt der Bestand im
Skript, er darf nur sinken), plotly-graph ohne die drei Touch-Angaben und Container
Queries ohne Breitenkommentar. Ob ein Text umbrechen sollte, wo eine Schwelle
liegt und wie die Karte aussieht, prüft nur der Blick auf beide Breiten.

## Farbrollen

### Flächen

| Farbe | Rolle |
|---|---|
| `#1b2231` → `#171d29` | Kartenhülle (Verlauf) |
| `#222b3c` | erhöhte Fläche: Popups, Dropdowns, Hover |
| `#10151d` | vertiefte Fläche: Diagramme, Kamerarahmen, Log-Ausgaben |
| `#3a4453` | Zustand „aus“: Bogen, Rand im Leerlauf, neutrale Icon-Kachel |
| `#000000` | nur Schrift-Schatten und Video-Hintergrund |

Popups bekommen `#222b3c`, nicht den Kartengrund – sonst verschwimmen sie mit
der Karte darunter.

### Text

| Farbe | Kontrast | Rolle |
|---|---|---|
| `#f2f5f8` | 14,5:1 | Primärtext, Messwerte |
| `#e7ecf3` | 13,4:1 | Titel, Kopfzeilen |
| `#b4c0cf` | 8,6:1 | helle Labels, Hinweistext, Kartenbeschriftung |
| `#8794a5` | 5,2:1 | Sekundärtext und **jede kleine Schrift**, auch inaktive Zustände |
| `#6e7988` | 3,6:1 | **nie für Text** – nur Icons, inaktive Symbole, Dekoration |

`#6e7988` erreicht für normale Schrift nicht die 4,5:1 aus WCAG AA. Text, auch
grauer Text für „aus“ oder „keine Daten“, steht deshalb immer in `#8794a5`.
Färbt eine Variable Text und Icon zugleich, bekommt sie `#8794a5`.
Auf einer getönten Fläche (Tönung 0,12) hält `#8794a5` dunkel keine 4,5:1
mehr (3,94–4,36:1 über allen Akzenten); kleine Schrift steht dort in
`#b4c0cf` (`nachtblau-label`), etwa Datum und „Tage“ im Hero der Müllkarte
(dunkel mindestens 6,58:1, hell 7,57:1).

Weiß kommt nur mit Deckkraft vor (`rgba(255,255,255,…)`); deckend ist das
Text-Weiß `#f2f5f8`. Einzige Ausnahme: Schrift auf Vereinsrot `#e30613` ist
deckend `#ffffff` (4,88:1; `#f2f5f8` hielte dort nur 4,46:1). Die Palette
führt das unter `deckend_auf`, `ci/check_palette.py` erlaubt deckendes Weiß
nur in einer Zeile, in der auch Vereinsrot steht.

### Status

| Farbe | Bedeutung |
|---|---|
| `#a6d49e` Grün | OK, geschlossen, Akku gut, positive Werte |
| `#e6b566` Amber | Hinweis, Warnung, offen (unkritisch) |
| `#e7936e` Koralle-Orange | erhöht – Stufe zwischen Amber und Rot |
| `#f0736a` Rot | kritisch, Alarm, Netzbezug, Akku leer |
| `#3a4453` / `#6e7988` | aus, inaktiv, keine Daten (Fläche, Icon) – als Text `#8794a5` |

Koralle-Orange liegt nah an Amber und Rot. Wer sie verwendet, schreibt die Stufe
immer auch als Text dazu.

### Temperaturstufen

Raumtemperaturen bekommen Statusfarben nach einem grünen Bereich je Raum, keinen
Farbverlauf (`temperaturen-karte-v2.yaml`, Variablen `t_min`/`t_max`):

| Stufe | Farbe | Darstellung |
|---|---|---|
| unter dem Bereich | Blau `#7fb3d5` | getönte Pille (0,12 / 0,24) |
| im Bereich | Grün `#a6d49e` | getönte Pille |
| über dem Bereich bis 30 °C | Amber `#e6b566` | getönte Pille |
| über 30 °C | Rot `#f0736a` | gefüllte Pille, Schrift `#3d1512` (5,6:1) |
| Nebenraum ohne Bereich | Hellgrau `#b4c0cf` | getönte Pille, keine Bewertung |
| außen unter 0 °C (Frost) | Blau `#7fb3d5` | getönt |
| außen 0 bis unter 25 °C | Wolkengrau `#cdd6e0` | getönt |
| außen ab 25 °C (Sommertag) | Amber `#e6b566` | getönt |
| außen ab 30 °C (heißer Tag) | Rot `#f0736a` | Pille gefüllt, Kachel getönt |
| keine Daten | `#8794a5` | ohne Tönung, Rand Weiß 0,06 |

Die Bereiche folgen den Richtwerten des Umweltbundesamts (Wohnen 20 °C,
Schlafen 17–20 °C, Küche 18–20 °C, Bad 20–23 °C) mit dem WHO-Mindestwert
18 °C als Untergrenze für Kinderzimmer. Rot beginnt bei 30 °C, weil die ASR A3.5
dort Maßnahmen verlangt; die 26-°C-Empfehlung der ASR deckt Amber ab.
Die Außentemperatur folgt den klimatologischen Kenntagen des Deutschen
Wetterdienstes (Frosttag, Sommertag, heißer Tag), bewertet wird der aktuelle,
auf eine Nachkommastelle gerundete Messwert. In der Wetter-Karte steht der Wert
immer in `#f2f5f8`, Rot tönt dort nur Kachel und Icon; in der Pille ist Rot
gefüllt. Die Luftfeuchte außen ist ein Info-Wert in Blau ohne Bewertung, weil
der Komfortbereich von etwa 30–65 % für Innenräume gilt.
Koralle-Orange entfällt hier, weil in der Pille kein Platz für die Stufe als
Text ist. Rote Schrift auf roter Tönung erreicht als 13,5-px-Schrift nur
4,37:1 auf `#1b2231`, deshalb ist die kritische Stufe gefüllt.

### Akzente und Bereiche

| Farbe | Bereich |
|---|---|
| `#7fb3d5` Blau | Home, Standard-Akzent, Info-Werte |
| `#e6b566` Amber | Lichter |
| `#77d4d0` / `#7fd0d5` Türkis | Verbrauch, Hausgeräte |
| `#79b8c9` Petrol | Heizung |
| `#b399d4` Violett | Geräte, Netzwerk, Homematic |
| `#f0736a` Rot | Kamera |
| `#bdd27f` Limette | Garten |
| `#a6d49e` Grün | Pflanzen |
| `#cdd6e0` Wolkengrau | Wetter |
| `#8794a5` Grau | Auto |
| `#e6c15a` Sonnengelb | PV und Solar |
| `#89d2b0` Mint | Einspeisung, Autarkie, Eigenverbrauch |
| `#8ea2e6` Indigo | Nacht, Schlaf, Abwesenheits- und Urlaubsmodus (auch Wachmodus der Sicherheits-View), Szenen |
| `#e6a0c4` Rosé | Personen und Gesundheit |

Einspeisung bekommt in neuen Karten Mint statt Grün, damit „Energie fließt
raus“ nicht wie „Zustand in Ordnung“ aussieht.

Das More-Menü der Navigationsleiste färbt seine Kacheln je Bereich, nicht je
Ziel: Zuhause Blau, Draußen Limette, Freizeit Rosé, Technik Violett, Verwaltung
neutral (Label-Grau auf `nachtblau-neutral-kachel`). Für Fußball und Flüge gibt es
keine eigene Bereichsfarbe; Rosé steht dort für den ganzen Bereich Freizeit
(auch für Gaming). Kamera, Pflanzen und Wetter sehen im Menü deshalb anders
aus als in der oberen Navigation. Die Farbe setzt jede Kachel über
`variables.farbe`. Neustart ist keine Kachel: Er öffnet keinen Bereich,
sondern löst eine kritische Aktion aus, und steht deshalb als Textknopf am
Ende, abgesetzt durch eine Linie, mit roter Schrift und rotem Rand (0,24)
ohne rote Fläche. Die aktuelle Ansicht trägt einen grünen Punkt, wie die
aktive Ansicht in der Leiste.

### Tönungen

Getönte Akzentfarben nutzen nur diese Deckkraft-Stufen:

| Stufe | Deckkraft | Hex-Suffix | Einsatz |
|---|---|---|---|
| Fläche | 0,12 | `1f` | getönter Kachel- und Pillengrund |
| Icon-Kachel | 0,16 | `29` | Grund der Icon-Kachel, hebt sie von einer getönten Fläche ab |
| Schein | 0,18 | `2e` | weicher Farbschatten, Ring um Statuspunkte |
| Rand | 0,24 | `3d` | Rand getönter Kacheln und Pillen |
| Leuchten | 0,5 | `80` | Glow, Rand aktiver (gefüllter) Kacheln |

Ausgenommen sind Füllungen ab 0,65 (z. B. das rote Live-Badge), Weiß und Schwarz
mit Deckkraft sowie Textfarben mit Deckkraft.

### Grafana

Gleiche Rollen wie in den Karten, als Hex-Wert statt Grafana-Farbname. Grafana
kennt keine Theme-Variablen und gibt Hex-Werte im hellen und im dunklen Theme
unverändert aus (`getColorByName` in `createVisualizationColors.ts`). Die
Pastelltöne der Karten hielten auf dem hellen Panelgrund `#ffffff` nur
1,68–2,85:1. Deshalb nimmt Grafana einen **Mittelton** je Rolle: OKLCH-Farbton
des dunklen Werts, Chroma ×1,3 (höchstens 0,15), Helligkeit so, dass er auf
`#ffffff` und auf dem dunklen Panelgrund `#181b1f` gleich viel Kontrast hat.
Mehr als etwa 4,15:1 in beiden Themes geht mit einem Wert nicht; das reicht
für Linien, Balken, Gauges und die großen Stat-Werte (3:1), nicht für kleine
Schrift (4,5:1).

| Verwendung | Farbe | Kontrast hell / dunkel |
|---|---|---|
| Schwellwerte ok / Hinweis / erhöht / kritisch | `#508a47` / `#a57301` / `#c75e2a` / `#cc5750` | mindestens 4,14 / 4,15:1 |
| Autarkie ab 85 % (oberste Stufe) | `#1e8d65` Mint | 4,16 / 4,16:1 |
| Netzbezug, Netzbezugsleistung, Grenzlinien, Verteilung und Lastprofil der Netzleistung | `#cc5750` | 4,16 / 4,15:1 |
| PV | `#997801` | 4,17 / 4,15:1 |
| Hausverbrauch, Verbrauch je Gerät, Annotationen | `#3d83ad` | 4,16 / 4,15:1 |
| Gas, Gasverbrauch je Tag | `#a57301` | 4,16 / 4,16:1 |
| Kosten, Exemplare der Heatmap | `#8f6db7` | 4,17 / 4,15:1 |
| Zählerstände | `text` (Theme-Textfarbe) | – |

- **Kleine Schrift nie in Statusfarbe.** Statusspalten in Tabellen stehen als
  Zellgrund (`color-background`, Modus `basic`) in `#a6d49e` / `#e6b566` /
  `#ffa198`; Grafana setzt darauf ab YIQ-Helligkeit 180 dunkle Schrift
  `rgb(32,34,38)` (`getTextColorForAlphaBackground`), in beiden Themes
  mindestens 8,20:1. Neutrale Zustände („stopped“, „läuft“) nehmen
  `transparent`, dann gilt die Theme-Schrift. Gauge-Zellen und
  Balken-Gauges zeigen den Wert in Textfarbe (`valueDisplayMode` bzw.
  `valueMode` = `text`), der Balken trägt die Farbe.
- Die Stufen unterscheiden sich im Mittelton nur im Farbton (ΔE OKLab
  ok/Hinweis 12,5, Hinweis/erhöht 8,4, erhöht/kritisch 4,8); deshalb stehen
  sie nie allein, daneben immer Wert oder Statuswort.
- Keine Grafana-Verläufe als Zellgrund: Grafana wählt die Schrift nach
  YIQ-Helligkeit, nahe der Grenze 180 reicht das nicht (geschätzt 1,7:1). Die
  Spalte „Verbrauch“ der Energie-Detailtabelle steht deshalb ohne Farbe; die
  Größe zeigt der Balken in „Anteil“.
- **Keine Grafana-Verläufe** (`continuous-GrYlRd`, `continuous-YlRd`,
  `Turbo`): Ihr Gelb hält hell auf `#ffffff` nur 1,57:1. Histogramm und
  Balken stehen in einer festen Rollenfarbe, die Heatmap im Modus `opacity`
  mit `fill` in der Rollenfarbe (das stärkste Feld 4,15:1, schwächere Felder
  heller; den Wert zeigt Legende und Tooltip).
- Balken und Flächen mit Deckkraft unter 1 (`fillOpacity`) haben immer eine
  Linie in voller Farbe (`lineWidth` ab 1); sie trägt den Kontrast.
- **Reihenfarben:** Reihen mit festem Namen bekommen ihre Rolle als Mittelton
  per Override: Hauptgröße (CPU, belegter RAM, Lesen, Empfang, Load 1 min)
  `#3d83ad`, Warten auf IO und Schreiben `#a57301`, Cache, Senden und
  Load 5 min `#8f6db7`, freier RAM und Load 15 min `#508a47`, Grenzen
  gestrichelt `#cc5750`. Kleinster Abstand zweier Reihen im selben Panel
  ΔE 11,7 (Blau/Violett). Reihen, die erst aus den Daten entstehen (je Gast,
  je Datastore, je Gerät), nehmen `palette-colorblind` statt
  `palette-classic`: Grafana (ab 13.0) behält davon je Theme nur Farben mit
  mindestens 3:1 zum Panelgrund, hell 5 (ab 3,06:1, darunter Schwarz),
  dunkel 8 (ab 3,33:1, darunter Weiß); `palette-classic` fiel hell bis
  1,96:1. Grafana vor 13.0 kennt den Modus nicht und zeigt dann alle Reihen
  in der Schwellwertfarbe.

Die Proxmox-Dashboards entstehen aus `grafana/proxmox_dashboards.py`; Farben
dort über die Konstanten `GREEN`, `YELLOW`, `ORANGE`, `RED`, `BLUE` und
`CELL_GREEN`, `CELL_YELLOW`, `CELL_RED` setzen und das JSON neu erzeugen.

### Sonderfarben

An einen Zweck gebunden, nur dort verwenden (Status `sonder` in der Palette):

- **Owlet-Identität:** Dragonfruit `#ff4696` auf Night Violet (`#1e1033`,
  `#241542`, `#3a1f5c`, Rand `#4b2e7a`). Keine Statusfarbe.
- **Personen:** Avatar-Platzhalter `#4a5a74`→`#33404f` (neutral) und
  `#6d5480`→`#4a3a5c` (zweite Person).
- **Fußball:** Vereinsrot `#e30613`, Tor `#ff8a80`, Vereinshülle
  `#2a1418`→`#1f1013`.
- **Flugradar:** Hervorhebung `#f2c94c`.
- **Wetterwarnungen:** die DWD-Farben laut CAP-DWD-Profil 2.1.13, Kap. 3.5,
  so wie die Integration sie in `warning_N_color` liefert: Vorabinformation
  `#ff8080`, Stufe 1 `#ffeb3b`, Stufe 2 `#fb8c00`, Stufe 3 `#e53935`,
  Stufe 4 `#880e4f`, dazu die Sonderfarben Starke Hitze `#cc99ff`, Extreme
  Hitze `#9e46f8` und UV `#fe68fe`. Nicht anpassen, nur für DWD-Warnungen
  (Icon-Kachel, Stufen-Pille, Rand des Popup-Blocks). Die Karten übernehmen
  die gelieferte Farbe und nutzen dieselben Werte als Rückfall, wenn keine
  kommt (Hitze und UV nach Ereigniscode). Bis 14.11.2026 standen hier
  abweichende Werte (`#7c8ba1`, `#f2c500`, `#fb9a12`, `#e6480e`,
  `#c0392b`) als „offizielle Stufenfarben“; sie entsprachen nicht dem
  CAP-Profil und sind entfernt. Dazu `#4ade80` für „aktiv“.
- **World of Warcraft:** offizielle Qualitätsfarben der Items, nur in der
  WoW-Karte (`wow-arsenal-karte.yaml`, `wow-templates.yaml`): Schlecht `#9d9d9d`, Ungewöhnlich `#1eff00`,
  Selten `#0070dd`, Episch `#a335ee`, Legendär `#ff8000`, Artefakt
  `#e6cc80`, Erbstück `#00ccff`; Gewöhnlich (im Spiel Weiß) nimmt
  `#f2f5f8`. Nicht anpassen: Spieler erkennen die Qualität an genau diesen
  Farben. Selten und Episch halten auf der Hülle nur 3,06:1 bzw. 3,02:1
  (Unterkachel eingerechnet). Das reicht für Grafiken (3:1), nicht für Text;
  die Farben stehen deshalb nur als 2-px-Rand am Item-Symbol, nie als
  Schrift, auch im Item-Tooltip nicht (dort Rand an Symbol und
  Qualitäts-Pille). Quelle der Werte: Warcraft Wiki, `GetItemQualityColor`.
- **World of Warcraft, Lebensbalken und Klassen:** in der Werte-Karte
  (`wow-werte-karte.yaml`), dort als gefüllte Kachel: Leben im Grün des
  Lebensbalkens `#00ff00` (die Spieloberfläche setzt ihn mit
  `SetStatusBarColor(0.0, 1.0, 0.0)`), der Primärwert in der Klassenfarbe des
  Charakters: Todesritter `#c41e3a`, Dämonenjäger `#a330c9`, Druide
  `#ff7c0a`, Rufer `#33937f`, Jäger `#aad372`, Magier `#3fc7eb`, Mönch
  `#00ff98`, Paladin `#f48cba`, Schurke `#fff468`, Schamane `#0070dd` (wie
  Selten), Hexenmeister `#8788ee`, Krieger `#c69b6d`; Priester (im Spiel
  Weiß) nimmt `#f2f5f8`. Nicht anpassen. Die Schrift ist `#10151d`, auf
  Todesritter, Dämonenjäger und Schamane `#f2f5f8`. Der Verlauf läuft mit
  dunkler Schrift von der aufgehellten (75 % Farbe, 25 % `#f2f5f8`) zur
  vollen Farbe, mit heller Schrift von 88 % zu 72 % Farbe auf `#10151d`; so
  hält die Schrift überall mindestens 4,90:1 (Rufer). Füllung und Schrift
  bleiben im hellen Modus gleich; der Rand mischt die Farbe halb mit
  `nachtblau-text` und hebt die Kachel so in beiden Modi ab (dunkel ab
  6,12:1, hell ab 3,22:1, Priester). Die Füllung allein liegt teils nah an
  der Hülle (Priester hell 1,00:1, Todesritter dunkel 2,72:1). Quelle der
  Klassenfarben: Warcraft Wiki, „Class colors“ (`RAID_CLASS_COLORS`).
  Die Klassenfarben stehen außerdem als 8-px-Klassenpunkt in der
  Gilden-Karte (`wow-gilde-karte.yaml`), vor jedem Mitglied und in der
  Klassenübersicht. Der Punkt ist nur Zusatz: Der Klassenname steht immer
  als Text daneben, deshalb gilt die 3:1-Grenze für Grafiken nicht. Den
  Rand mischt die Karte wie bei der Kachel halb mit `nachtblau-text`, damit
  auch der Priester-Punkt auf heller Hülle sichtbar bleibt.

## Heller Modus

Jede Rolle der Palette hat einen Wert für den hellen Modus. Die Werte stehen
in `design/palette.yaml` unter `hell_farben` (neue Werte mit Name und Zweck)
und `theme` (jede Variable mit ihrem dunklen und hellen Wert). Daraus erzeugt
`python ci/gen_theme.py` das Theme
[`nachtblau-theme-konfig.yaml`](dashboard/allgemein/nachtblau-theme-konfig.yaml) mit
`modes: dark` und `modes: light`. Welcher Modus gilt, wählt jeder Benutzer im
Profil oder im More-Menü (System, Hell, Dunkel).

**Stand:** Palette und Theme stehen. Umgestellt sind die schwebende
Navigationsleiste und ihr More-Menü (`navigation-templates.yaml` und
`navbar-karte.yaml`), die obere Navigation (Template `top_navigation` und
`top-navigation-karte.yaml`) sowie von der Home-View
`haustuer-ereignis-karte.yaml`, `person-presence-karte.yaml`,
`fenster-lichter-karte.yaml`, `haustuer-lock-karte.yaml`,
`pollenflug-karte-v2.yaml`, `wlan-karte-v2.yaml`, `muellabfuhr-karte-v2.yaml`,
`meteoalarm-karte.yaml`, `rauchalarm-karte.yaml` (seit 18.11.2026) und
`welcome-banner-karte.yaml` samt Wetteranimation
(siehe „Animierte Hintergründe“), dazu die Wetter-View (`wetter-view.yaml`,
`wetter-karte-v2.yaml`, Popups in `warnlage-templates.yaml`)
und die Lichter-View („Licht & Fenster“) mit `fenster-karte.yaml`,
`lichter-reiter-karte.yaml` (seit 10.11.2026 im View) und dem Licht-Panel
(`hue-panel-karte.yaml`, `hue-panel-templates.yaml`), dazu die Variante
`lichter-raum-karte.yaml` (erste gefüllte Kachel mit `nachtblau-fuellung-rand-amber` und
`nachtblau-leuchten-amber`), von der Energie-View die Templates
(`energie-templates.yaml`), `energie-verbraucher-karte.yaml`,
`energie-zaehler-karte.yaml`, `energie-solarbank-pv-karte.yaml` und
`energie-monatsbilanz-karte.yaml` (Diagrammfarben per card-mod-CSS, weil
Plotly bei einem Themewechsel nicht neu zeichnet; siehe deren
Kopfkommentar) und `energie-flow-karte.yaml` (SVG-Farben als `style`, nicht
als Attribut). Damit ist die Energie-View vollständig umgestellt. Von der
Heizung-View sind `heizung-templates.yaml` (Regler und Animation),
`thermostate-karte-v3.yaml` und `temperaturen-karte-v2.yaml` umgestellt;
damit ist auch die Heizung-View vollständig umgestellt. Von der
Hausgeräte-View sind `hausgeraete-templates.yaml` (Animation),
`waschmaschine-karte.yaml`, `trockner-karte.yaml` und
`geschirrspueler-karte.yaml` umgestellt, also die ganze View (die
Staubsauger-Karte ist archiviert). Ebenso umgestellt ist die Auto-View
(`autos-karte-v4.yaml` mit dem Template `nachtblau_auto_fx` in
`autos-templates.yaml`, dazu seit 19.10.2026 die Spritpreise in
`tanken-karte.yaml` und `tanken-templates.yaml`: Grün für den günstigsten
Preis, Amber für das Tank-Symbol wie in der Tank-Kachel, Diagrammserien
Blau, Violett, Türkis und Limette per card-mod-CSS; gerendert mit den
Theme-Werten liegt der kleinste Textkontrast hell bei 4,81:1, dunkel bei
4,85:1), die Garten-View (`garten-karte.yaml`) und die
Pflanzen-View (`pflanzen-view.yaml` mit dem Template `nachtblau_pflanze` in
`pflanzen-templates.yaml`; das Popup-Diagramm färbt wie die Monatsbilanz
per card-mod-CSS) und die neu gebaute Kamera-View (`kameras-view.yaml` mit
dem Template `nachtblau_kamera_kachel` in `kameras-templates.yaml`) und
Homematic-IP-View (`homematic-view.yaml`), dazu die Netzwerk-View mit den
sechs UniFi-Karten und der Ressource `unifi-netzplan-card.js` (Diagramm- und
uptime-Balkenfarben per card-mod-CSS, siehe Kopfkommentare). Ebenso die
System-View (`system-karte.yaml`) und
Gesundheit-View (`gesundheit-view.yaml`) sowie die Flüge-View
(`flugradar-view.yaml` mit `flugradar-templates.yaml`); deren
Kartenausschnitt mit Legende bleibt mit Flugradar-Gelb in beiden Modi dunkel.
Ebenso die Fußball-View (`fussball-view.yaml` mit `fussball-templates.yaml`);
ihre Vereinskarte setzt in der Hülle die Nachtblau-Variablen auf die dunklen
Werte und bleibt so wie die Owlet-Karte als Identitätshülle dunkel.

Damit ist das ganze Dashboard umgestellt. Geprüft am 19.10.2026 an der
Live-Konfiguration (alle 17 Views, Templates und die Ressource
`unifi-netzplan-card.js`): Jede feste Farbe ist dort dunkler Rückfall in
`var()`, ein Zweig über `nachtblau-dunkel-anteil` oder eine der Ausnahmen unten.
Feste dunkle Werte tragen nur noch Kartenvarianten, die das Dashboard nicht
verwendet: `lichter-glow-karte.yaml`, `lichter-mushroom-karte.yaml` und
`lichter-slider-karte.yaml` (Alternativen zur Lichter-View), dazu die seit
19.10.2026 archivierte `fenster-lichter-uebersicht-karte.yaml`. Sie bleiben
in beiden Modi dunkel.

### Karten umstellen

- Jede Farbe als Theme-Variable mit dem **dunklen Palettenwert als
  Rückfall**: `var(--nachtblau-gruen, #a6d49e)`. Ohne Theme `nachtblau` sieht die
  Karte so aus wie bisher.
- Tönungen über `color-mix`:
  `color-mix(in srgb, var(--nachtblau-gruen, #a6d49e) 12%, transparent)`.
- Weiß mit Deckkraft wird nach seiner Rolle zur Flächenvariable, Rückfall
  ist deren dunkler Wert. Abweichende Deckkräfte rücken auf die nächste Stufe
  (im Dunklen höchstens 0,02 Unterschied):

  | Weiß mit Deckkraft als | Deckkraft | Variable |
  |---|---|---|
  | Rand | bis 0,055 | `nachtblau-huelle-rand` (0,05) |
  | Rand, Trennlinie | darüber (0,06–0,08) | `nachtblau-unterkachel-rand` (0,06) |
  | Fläche | unter 0,04 | `nachtblau-unterkachel` (0,028) |
  | Fläche | ab 0,04 | `nachtblau-neutral-kachel` (0,05) |
  | Schrift (0,55–0,66) | – | dunkel unverändert, hell `nachtblau-text-sekundaer` über den Schalter (unten) |

  Schrift aus Navy mit Deckkraft hielte hell keine 4,5:1 (Navy 0,55 auf der
  Hülle 3,9:1), deshalb dort der Sekundärtext.
- **Schalter `nachtblau-dunkel-anteil`** (dunkel `100%`, hell `0%`, Abschnitt
  `theme.schalter` der Palette): `color-mix(in srgb, A var(--nachtblau-dunkel-anteil, 100%), B)`
  ist dunkel A und hell B. Für Farben, die nur dunkel als Ton taugen, etwa ein
  Ton als Schrift auf doppelter Tönung (Müll: „abends rausstellen“, sonst
  4,13:1) oder die DWD-Farben.
- Gleich bleibende Farben (Füllungen, Schrift auf Füllung, Sonderfarben,
  Schwarz für Abdunklung und Schatten) bleiben als Hex-Wert stehen.
- `color-mix` braucht einen aktuellen Browser (Chrome/WebView 111,
  Safari 16.2, Firefox 113).
- **Diagramme (plotly-graph):** Farben unter `entities` und `layout`
  bleiben die dunklen; card-mod-CSS mit `!important` färbt nach Modus, weil
  Plotly bei einem Themewechsel nicht neu zeichnet. Linien tragen ihre `uid`
  als Klasse (`.tracenb0 .js-line`, Punkte `.point`, Fläche `.js-fill`);
  Säulen haben keine und stehen nach Reihenfolge
  (`.barlayer .trace:nth-child(N) path`), ebenso Legende und Tooltip-Liste
  (`.legend .traces:nth-child(N)`). Einen Flächenverlauf (`fillgradient`)
  färbt `linearGradient[id$="scatterfill-<uid>"] stop`, die Deckkraft der
  Stopps bleibt. Der Tooltip steht wie Popups auf `nachtblau-flaeche-erhoeht`
  mit `nachtblau-text` und Rand `nachtblau-unterkachel-rand`, die Linie unter
  dem Finger (`.spikeline`) dünn gestrichelt in `nachtblau-text-sekundaer`.
  Zahlen mit Dezimalkomma: `layout.separators: ',.'` (das deutsche
  Sprachpaket von Plotly setzt keine Trennzeichen). Gestapelte Säulen:
  `legend.traceorder: normal`, sonst dreht Plotly die Legende um und die
  CSS-Zuordnung nach Reihenfolge stimmt nicht mehr. Ohne `line.shape` zeichnet
  die Karte Stufen (`hv`); gleitende Linien brauchen `shape: spline`.

### Grundprinzip

- Heller, kühler Grund: Seite `#e6eaf0`, Kartenhülle als Verlauf
  `#fafbfd` → `#f3f5f8`. Die Grautöne haben den Farbton der dunklen
  (OKLCH etwa 255°).
- Akzente im **Tiefband**: Jeder Akzent behält den OKLCH-Farbton seines
  dunklen Gegenstücks, die Sättigung steigt um den Faktor 1,3 (höchstens
  Chroma 0,15), die Helligkeit sinkt, bis Schrift auf der eigenen Tönung 0,12
  mindestens 4,6:1 hält. Ergebnis: OKLCH-Helligkeit 0,49–0,52, auf der Hülle
  5,41–5,53:1.
- Den Farbton höchstens um 5° verschieben, und nur, wenn ein Farbpaar sonst
  schlechter unterscheidbar wäre als im dunklen Modus: Blau +3,2°,
  Petrol +4,7°, Sonnengelb +4,6°.
- **Navy statt Weiß:** Ränder, Innenflächen und Schatten entstehen aus
  `#171d29` mit Deckkraft, so wie dunkel aus Weiß mit Deckkraft. Weiß ist nur
  als erhöhte Fläche (Popups) und als Schrift auf Vereinsrot deckend erlaubt.
- Zustände färben Icon, Wert und Kachel, nie die ganze Karte.
- **Identitätshüllen bleiben dunkel:** Owlet-Karte (Night Violet) und
  Vereinshülle im Fußball-View behalten in beiden Modi Hülle und Farben.
  Ebenso die WoW-Karte (`wow-arsenal-karte.yaml`) mit der normalen dunklen
  Hülle: Ihre Qualitätsfarben stammen aus dem Spiel und sind nur auf dunklem
  Grund lesbar (Ungewöhnlich `#1eff00` auf der hellen Hülle 1,25:1).
  Die übrigen WoW-Karten (`wow-charaktere-karte.yaml`,
  `wow-spielwelt-karte.yaml`, `wow-raid-karte.yaml`, `wow-mythic-karte.yaml`,
  `wow-berufe-karte.yaml`, `wow-ruf-karte.yaml`, `wow-sammlung-karte.yaml`,
  `wow-garderobe-karte.yaml`, `wow-werte-karte.yaml`) folgen dem Modus mit den Theme-Variablen; Akzent
  ist Rosé (Bereich Freizeit). Ausnahmen in `wow-werte-karte.yaml`: die
  Item-Symbole aus `wow_platz` behalten ihren Qualitätsrand, und Leben und
  Primärwert sind gefüllte Kacheln in Lebensbalken- und Klassenfarbe
  (Sonderfarben).

**Gemessen** wird nach WCAG 2.x im ungünstigsten Fall aus Hülle oben, Hülle
unten, Unterkachel (Navy 0,03 über der Hülle = `#eceff2`) und Popup
`#ffffff`; Akzente zusätzlich gegen ihre eigene Tönung 0,12. Maßgeblich ist
fast immer die Unterkachel. Die dunklen Werte sind wie oben auf `#1b2231`
gemessen.

### Flächen und Text

| Rolle | Dunkel | Hell | Hell, Kontrast | Variable |
|---|---|---|---|---|
| Seitengrund | `#171d29` | `#e6eaf0` | – | `nachtblau-seite` |
| Kartenhülle oben / unten | `#1b2231` / `#171d29` | `#fafbfd` / `#f3f5f8` | – | `nachtblau-huelle-oben`, `-unten` |
| Rand der Hülle | Weiß 0,05 | Navy 0,06 | – | `nachtblau-huelle-rand` |
| Schatten | Schwarz 0,7 | Navy 0,30 | – | `nachtblau-schatten` |
| Unterkachel / Rand | Weiß 0,028 / 0,06 | Navy 0,03 / 0,07 | – | `nachtblau-unterkachel`, `-rand` |
| Neutrale Icon-Kachel | Weiß 0,05 | Navy 0,05 | – | `nachtblau-neutral-kachel` |
| Erhöhte Fläche | `#222b3c` | `#ffffff` | – | `nachtblau-flaeche-erhoeht` |
| Vertiefte Fläche | `#10151d` | `#e9edf2` | – | `nachtblau-flaeche-vertieft` |
| Zustand aus | `#3a4453` | `#b4c0cf` | 1,69:1 (dunkel 1,62:1) | `nachtblau-aus` |
| Primärtext | `#f2f5f8` | `#171d29` | 14,62:1 | `nachtblau-text` |
| Titel | `#e7ecf3` | `#1b2231` | 13,79:1 | `nachtblau-titel` |
| Labels | `#b4c0cf` | `#3a4453` | 8,54:1 | `nachtblau-label` |
| Sekundärtext, jede kleine Schrift | `#8794a5` | `#586475` | 5,21:1 | `nachtblau-text-sekundaer` |
| Muted, **nie Text** | `#6e7988` | `#6e7988` | 3,83:1 | `nachtblau-muted` |

Primärtext, Titel, Labels, Zustand aus und Muted sind vorhandene
Palettenwerte; neu sind nur die Flächen und der Sekundärtext. Auf dem
Seitengrund hält der Sekundärtext 4,98:1.

### Status und Akzente

| Farbe | Dunkel | Hell | Auf Tönung 0,12 | Auf Hülle | Icon auf Icon-Kachel |
|---|---|---|---|---|---|
| Grün | `#a6d49e` | `#38702e` | 4,64:1 | 5,45:1 | 4,39:1 |
| Amber | `#e6b566` | `#855c04` | 4,64:1 | 5,45:1 | 4,38:1 |
| Koralle-Orange | `#e7936e` | `#a94302` | 4,63:1 | 5,51:1 | 4,37:1 |
| Rot | `#f0736a` | `#ae3c38` | 4,62:1 | 5,49:1 | 4,33:1 |
| Blau | `#7fb3d5` | `#266994` | 4,61:1 | 5,45:1 | 4,38:1 |
| Türkis | `#7fd0d5` | `#016f74` | 4,60:1 | 5,45:1 | 4,35:1 |
| Türkis hell | `#77d4d0` | `#016f74` | 4,60:1 | 5,45:1 | 4,35:1 |
| Petrol | `#79b8c9` | `#066d86` | 4,60:1 | 5,43:1 | 4,32:1 |
| Violett | `#b399d4` | `#76559c` | 4,62:1 | 5,42:1 | 4,35:1 |
| Limette | `#bdd27f` | `#5a6b04` | 4,61:1 | 5,43:1 | 4,38:1 |
| Mint | `#89d2b0` | `#00714f` | 4,66:1 | 5,53:1 | 4,40:1 |
| Indigo | `#8ea2e6` | `#4b5eb1` | 4,63:1 | 5,44:1 | 4,38:1 |
| Rosé | `#e6a0c4` | `#994776` | 4,62:1 | 5,47:1 | 4,37:1 |
| Wolkengrau | `#cdd6e0` | `#5b6571` | 4,64:1 | 5,42:1 | 4,39:1 |
| Eis | `#cfe3f2` | `#506778` | 4,62:1 | 5,41:1 | 4,37:1 |
| Nachtgrau | `#9aa7bd` | `#35435c` | 7,51:1 | 9,12:1 | 7,03:1 |
| Sonnengelb | `#e6c15a` | `#776202` | 4,61:1 | 5,44:1 | 4,36:1 |

Die Variablen heißen wie die Farbe: `nachtblau-gruen`, `nachtblau-amber`,
`nachtblau-koralle`, `nachtblau-rot`, `nachtblau-blau` usw. Alle Tieftöne dürfen Text
färben.

- **Sonnengelb in Grafiken** (`nachtblau-sonnengelb-grafik`, hell `#a47800`):
  Der Tiefton `#776202` ist genau so hell wie Rot `#ae3c38` (1,01:1). Wo PV
  und Netz nebeneinander stehen (Energiefluss, Monatsbilanz), waren sie im
  hellen Modus kaum zu trennen, bei Rot-Grün-Schwäche ΔE 14,9. `#a47800`
  liegt im selben Farbton (43,9° statt 44°), 1,50:1 heller als Rot, ΔE bei
  Deuteranopie 27,1 (dunkel Pastell: 26,4). Es hält 3:1 für Grafiken
  (Hülle 3,65:1, Balkenspur 3,13:1, Sonnen-Icon auf Tönung 3,36:1), aber
  nicht 4,5:1: nur für Leitungen, Ringe, Balken, Säulen und Icons, Text in
  Sonnengelb bleibt `nachtblau-sonnengelb`. Dunkel ist es Sonnengelb `#e6c15a`.
  Für Flächen direkt neben Rot reicht 1,50:1 nicht (im Gerät geprüft):
  PV-Säulen der Monatsbilanz sowie PV im Hausring und im Tagesbalken des
  Energieflusses sind in beiden Modi hellgelb `#e6c15a` gefüllt und haben
  einen Rand in `nachtblau-sonnengelb-grafik`. Hell sind Fläche und Rot dann
  3,47:1 auseinander (ΔE 64,5, bei Deuteranopie 41,9); die Kante zur Hülle
  trägt der Rand mit 3,65:1, die Fläche allein hätte 1,58:1. Dunkel sind
  Fläche und Rand gleichfarbig. Linien bleiben im Grafik-Ton, eine
  hellgelbe Linie verschwände auf heller Hülle.

- **Licht an** (`#f0c274`) hat keinen eigenen hellen Wert: `nachtblau-licht-an`
  ist hell Amber `#855c04`. Schon dunkel liegen beide nur ΔE00 3,2
  auseinander.
- **Türkis hell** hat keinen eigenen hellen Wert: `nachtblau-tuerkis-hell` ist
  hell `#016f74` wie Türkis. Getrennt lägen beide nur ΔE00 3,2 auseinander
  (dunkel 4,0).
- **Nachtgrau** ist bewusst tiefer gesetzt. Im Tiefband allein läge es nur
  ΔE00 5,8 neben Wolkengrau (dunkel 13,3); jetzt sind es 13,2.
- **Unterscheidbarkeit** der engsten Paare, ΔE00 dunkel → hell: Amber/
  Sonnengelb 6,4 → 7,2, Türkis/Petrol 8,3 → 8,8, Blau/Petrol 7,4 → 8,3,
  Blau/Indigo 10,7 → 10,9, Violett/Indigo 13,0 → 12,5, Eis/Wolkengrau
  4,6 → 4,4.

### Tönungen und gefüllte Kachel

Die Deckkraft-Stufen gelten unverändert (Fläche 0,12, Icon-Kachel 0,16,
Schein 0,18, Rand 0,24, Leuchten 0,5), angewendet auf den Tiefton. Mit
Variablen entsteht die Tönung über `color-mix`:
`color-mix(in srgb, var(--nachtblau-gruen) 12%, transparent)`.

Gefüllte Kacheln behalten Füllung und Schrift auf Füllung, damit auch deren
Kontrast (5,6–8,1:1). Anders sind nur Rand und Leuchten:

| | Dunkel | Hell | Variable |
|---|---|---|---|
| Rand | Pastell 0,5 | Tiefton deckend | `nachtblau-fuellung-rand-<farbe>` |
| Leuchten (`0 0 14px -3px`) | Pastell 0,5 | Tiefton 0,5 | `nachtblau-leuchten-<farbe>` |

Der dunkle Rand erreicht auf heller Hülle nur 2,10–2,23:1, der deckende
Tiefton 5,42–5,49:1. Die Füllung allein hebt sich nur mit 1,53–2,61:1 von
der Hülle ab; die Kante trägt also der Rand. Varianten gibt es für Amber
(Lichtkachel), Grün, Blau, Rot, Violett und Türkis.

### Sonderfarben im hellen Modus

| Farbe | Regel | Messwert hell |
|---|---|---|
| Owlet-Identität, Vereinshülle | Hülle bleibt dunkel, Inhalt nutzt die dunkle Palette; Tor `#ff8a80` nur dort | Tor auf heller Hülle 2,09:1 |
| Dragonfruit `#ff4696` | bleibt unverändert, auch als Abwesend-Rand der Personenkarte; dort nur Zusatzsignal, der Zustand steht immer auch als Text, Icon und Badge da (WCAG 1.4.11 verlangt 3:1 nur für Grafiken, die allein den Zustand zeigen) | 2,93–3,09:1 auf der Hülle, 2,65:1 zum Seitengrund |
| Avatar-Platzhalter | unverändert, eigene Fläche | – |
| Vereinsrot `#e30613` | nur als Fläche mit weißer Schrift | Weiß darauf 4,88:1, als Schrift 4,47:1 |
| Flugradar-Gelb `#f2c94c` | nur auf dunklem Kartengrund | 1,45:1 |
| DWD-Stufen 0–4 (CAP) | nur als Fläche; Schrift Navy (Stufe 0–3) bzw. Hell (Stufe 4), gewählt nach Kontrast; Stufe 3 nur große, fette Schrift ab 18,66 px | Navy 6,95 · 13,82 · 7,12 · 3,99; Hell Stufe 4 8,64 (gerechnet) |
| Warnung aktiv `#4ade80` | nur als Punkt mit Text daneben | 1,60:1 |
| WoW-Qualitätsfarben | nur in der WoW-Karte, die in beiden Modi dunkel bleibt; in der Werte-Karte als Rand der Item-Symbole auch auf heller Hülle (Symbol trägt die Information) | Ungewöhnlich auf heller Hülle 1,25:1 |
| WoW-Lebensbalken und -Klassenfarben | als gefüllte Kachel der Werte-Karte und als Klassenpunkt der Gilden-Karte (mit Klassenname als Text), Füllung und Schrift in beiden Modi gleich; Rand halb Farbe, halb `nachtblau-text` | Schrift ab 4,90:1; Rand zur hellen Hülle ab 3,22:1 |
| Gelbe und rote Karte (Fußball-Popup) | Symbol in beiden Modi im Pastellton gefüllt (`#e6b566` bzw. `#f0736a`), Rand in `nachtblau-amber` bzw. `nachtblau-rot`; die Tieftöne allein wären gleich hell und die gelbe Karte wirkte rot | Füllungen 1,52:1 auseinander (Tieftöne 1,01:1); Rand auf Füllung 3,16:1 bzw. 2,10:1 |
| Trikotkreise auf dem Spielfeld (Fußball-Popup) | in beiden Modi gleich: Füllung `#3a4453`, beim Lieblingsverein Vereinsrot `#e30613`, Nummer in `#f2f5f8`, auf Vereinsrot in Weiß `#ffffff`, Rand Weiß 0,24 | Nummer auf `#3a4453` 9,00:1, auf Vereinsrot 4,88:1 (mit `#f2f5f8` wären es 4,46:1) |

**DWD-Karte** (`meteoalarm-karte.yaml`): Die Integration liefert eigene
Farben, nicht die Palettenwerte (Stufe 1 beobachtet als `#ffeb3b`). Deshalb
gilt hell über den Schalter:

- Icon-Kachel deckend in der DWD-Farbe, Icon in Navy `#171d29` oder Hell
  `#f2f5f8`, je nachdem was gegen die Farbe mehr Kontrast hat (gerechnet in
  der Karte).
- Stufen- und „aktiv“-Pille: Tönung 0,12 und Rand 0,24 der DWD-Farbe,
  Schrift `nachtblau-text`.
- Gerechnet (WCAG-Formel, CAP-Farben `#ff8080`, `#ffeb3b`, `#fb8c00`,
  `#e53935`, `#880e4f`): Icon 6,95 · 13,82 · 7,12 · 3,99 · 8,64:1,
  Pillenschrift 12,41–15,17:1, bei Stufe 4 (gefüllt) 8,64:1. Bis 14.11.2026
  standen hier in Chromium gemessene Werte für die alten, vom CAP-Profil
  abweichenden Rückfallfarben.
- Dunkel stehen Icon und Schrift im DWD-Ton auf seiner Tönung, solange er
  dort 3:1 (Icon) bzw. 4,5:1 (Schrift) hält; sonst in Hell `#f2f5f8`. Die
  Karte rechnet das aus der gelieferten Farbe (Funktion `lesbar`), die
  Fläche bleibt immer im DWD-Ton. Gerechnet mit den CAP-Farben:
  Vorabinformation, Stufe 1 und 2 bleiben im Ton (Pille ab 5,41:1, Icon ab
  5,02:1); Stufe 3 `#e53935`: Pillenschrift 3,43 → 13,25:1 in Hell, Icon
  bleibt im Ton (3,30:1); Stufe 4 ist gefüllt (8,64:1, siehe unten).
- Kleine Schrift auf Chips im Popup in Label-Grau (dunkel 3,95 → 6,60:1).
- **Stufe 4** (extremes Unwetter) ist in beiden Modi gefüllt: Kachel und
  Pille deckend in der DWD-Farbe, Icon und Schrift nach Kontrast (bei der
  CAP-Farbe Dunkelrot `136, 14, 79` Hell, 8,64:1), Rand und Leuchten in
  `nachtblau-fuellung-rand-rot` und `nachtblau-leuchten-rot`. Getönt hob
  sich die Kachel dunkel nur mit 1,03:1 von der Hülle ab, und Icon und
  Schrift fielen auf Hell zurück; Stufe 4 wirkte dadurch neutraler als
  Stufe 3. Gefüllt statt getönt folgt dem Muster für kritische Werte
  (siehe „Bausteine“). Gerechnet: Fläche zur Hülle dunkel 1,68:1, hell
  8,65:1; Rand dunkel 2,35:1, hell 5,49:1. Dunkel bleibt der Rand damit
  unter 3:1, die Stufe steht aber immer auch als Text in der Pille und
  im Icon (8,64:1). Ein heller Purpur als neue Palettenfarbe war die
  Alternative; er läge nur ΔE₀₀ 9,2 neben Rosé und 8,8 neben Dragonfruit
  (Entwurf `warnung-animiert.html`).

**Pollenflug** (bis 14.11.2026 `pollenflug-karte.yaml`, jetzt im Archiv;
Popup `nachtblau_pollen_popup` in `warnlage-templates.yaml`): in Chromium mit allen Stufen (gering, mittel,
hoch, keine, keine Daten) gemessen, 49 Elemente je Modus. Schrift in der
Stufenfarbe auf ihrer Tönung 0,12 mindestens 4,57:1 hell und 4,63:1 dunkel
(„hoch“ im Popup, Chip im hellsten Teil des Blockverlaufs bei langer
DWD-Beschreibung), Icons mindestens 4,61:1. „keine“ und „keine Daten“ im
Popup stehen auf der neutralen Kachel in Label-Grau; in Sekundär-Grau fielen
sie dort dunkel auf 4,35:1 (jetzt 7,28:1, hell 8,49:1).

Seit 14.11.2026 zählen halbe Stufen zur höheren Farbe (`stufe()` in
`nachtblau_pollen_fx`, Entwurf `pollen-kachel.html`): 0,5 und 1 Grün, 1,5
und 2 Amber, 2,5 Koralle, 3 Rot. Bis dahin rundete `parseInt` ab, „gering
bis mittel“ stand grün da. Koralle passt zu seiner Rolle („zwischen Amber und
Rot, immer mit Text“); die Stufe steht immer als Text daneben, wie der DWD
sie nennt („Mittel bis hoch“). Koralle auf seiner Tönung 0,12 dunkel 5,44:1,
hell 4,62:1, also über Rot (4,72:1 und 4,61:1). In der Pollenkachel der
Wetter-View steht die Pille in einer Kachel, die selbst getönt ist (zweimal
0,12): Dort bleibt die Schrift dunkel nur in Grün und Amber farbig (5,18:1),
Koralle (4,42:1) und Rot (3,95:1) nehmen Primärtext, hell alle (unter
4,2:1). In der Detailkarte bricht der Stufentext zweizeilig um, neben dem
Icon bleiben bei 306 px rund 87 px.

## Animierte Hintergründe

Wetter-Karte, Wind-Karte und Begrüßungs-Banner haben eine animierte Ebene
hinter dem Inhalt (Template `nachtblau_wetter_fx` in
`wetter-templates.yaml`, Entwurf und Rechnung in
`wetter-animiert.html`). Die Hausgeräte-Karten haben sie nur,
solange ein Programm läuft, pausiert (eingefroren) oder gerade fertig ist
(Template `nachtblau_geraete_fx` in `hausgeraete-templates.yaml`,
Entwurf in `hausgeraete.html`): Wasser in Blau, Luft in Weiß mit
Deckkraft, „Fertig“ in Türkis; die Wasserwelle der Waschmaschine bleibt im
unteren Innenabstand und liegt damit nie hinter Text. Die Thermostat-Kacheln
der Heizung (Template `nachtblau_heizung_fx` in
`heizung-templates.yaml`, genutzt von
`thermostate-karte-v3.yaml`) bewegen sich nur in der Lücke unten im
Bogen (50 × 32 px), also nie hinter Text: Wärmewellen in Amber, solange der
Raum heizt, in drei Stufen nach Ventilöffnung; bei offenem Fenster ein
Luftzug in Wolkengrau, der dreimal durchläuft und dann steht. „Fenster offen“
steht als Zustand in Blau (6,54:1 auf der Kachel). Eine Ebene hinter der
ganzen Karte gibt es dort bewusst nicht: 8 Kacheln mit je drei Textzeilen
würden überladen. Die Auto-Karte (Template `nachtblau_auto_fx` in
`autos-templates.yaml`, genutzt von
`autos-karte-v4.yaml`, Entwurf und Datenlage in
`autos-animation.html`) bewegt aus demselben Grund nur
Icon-Kacheln, Ringe außen herum und das Fahrzeugbild: Die Tank-Kachel füllt
sich mit leichter Welle bis zum Tankstand, die Füllung in der Stufe „Rand“
(0,24), damit das Symbol darauf 3:1 hält; knappe oder fällige Werte und ein
offenes Schloss zeigen zwei Ringe, die dreimal laufen und dann als Schein
stehen bleiben; unter 4 °C funkeln Eiskristalle in Weiß mit Deckkraft am
Bildrand. Die Rauchalarm-Karte (`rauchalarm-karte.yaml`) zeigt im Alarm zwei
Ringe um das Symbol der gefüllten Kachel nach demselben Muster, dreimal ab
dem ersten Zeichnen der Karte, danach steht der Schein; die Phase hängt an
diesem Zeitpunkt, damit das minütliche Neuzeichnen sie nicht neu startet.
Das Energiefluss-Diagramm (`energie-flow-karte.yaml`, seit 29.11.2026 im Archiv; Entwurf und Messwerte in `energiefluss.html`) bewegt nur die Leitungen:
Lichtstriche in der Farbe der Quelle bzw. des Verbrauchers auf einer Spur in
der Stufe „Fläche“ (0,12), Breite und Tempo logarithmisch nach Leistung in
sechs Stufen. Weil die Karte bei jedem Sensor-Update neu zeichnet (gemessen
etwa alle 2 s), hängt die Phase an der Uhrzeit (negativer
`animation-delay`); sonst begänne der Fluss jedes Mal von vorn. Nur die
Quelle mit dem größten Anteil sendet einen Puls-Ring aus. Inaktive Leitungen
sind gestrichelt in Weiß mit Deckkraft und stehen still. Die DWD-Warnungen
(Template `nachtblau_warn_fx` in `warnlage-templates.yaml`, genutzt von
`meteoalarm-karte.yaml` und dem Popup `nachtblau_dwd_popup`; Entwurf,
Varianten und Zuordnung aller Ereigniscodes in `warnung-animiert.html`)
haben je Ereignis eine Szene rechts neben dem Text, gewählt nach dem
Ereigniscode `warning_N_type` (DWD-ii-Code aus dem CAP-DWD-Profil 2.1.13;
in der Instanz geprüft: FROST liefert 22). Die Szene ist das letzte
Flex-Kind der Zeile und beginnt so genau am Ende der Textspalte, ohne
Messung; die Spalte lässt ihr mindestens 64 px (Popup 72 px), lange Namen
brechen zweizeilig um, kombinierte Gewitter-Namen stehen in der Karte
gekürzt da („SCHWERES GEWITTER“, darunter „mit ORKANBÖEN, …“). Gerendert
mit dem echten Template-Code bei 360 und 402 px, hell und dunkel: Abstand
Text zu Szene mindestens 12 px, kein Text abgeschnitten. Bei Gewittern
bestimmt der Code auch Regen, Hagel und Böen (Gruppen RAIN, HAIL, WIND,
nur die Pflicht-Mitglieder). Die Stufe skaliert Dichte und Tempo; ab
Stufe 3 kommen ein roter Schein und eine leuchtende Icon-Kachel dazu, Stufe
4 hat gefüllte Kachel und Pille (siehe „Sonderfarben im hellen Modus“,
DWD-Karte). Die Icons bewegen sich mit (Blitz synchron zum Doppelblitz,
Quecksilber sinkt bei Frost), Tauwetter und Leiterseilschwingungen haben
eigene Icons. Hitze zeigt aufsteigende Wärme ohne Sonne, damit sie sich von
UV (Sonne mit Strahlen) unterscheidet. Die Warnungskachel in „Warnlage &
Pollen“ der Wetter-View (Entwurf `warnlage-kachel.html`) fasst alle
Warnungen beider DWD-Sensoren zusammen: höchste Stufe als Pille, alle
Ereignisse, eine Zeitleiste der nächsten 24 Stunden (je Warnung eine Spur,
Vorabinformationen schraffiert wie beim DWD) und die Szenen im Wechsel
(`wechsel()` in `nachtblau_warn_fx`, je 5 s, höchstens vier; das gezeigte
Ereignis leuchtet im Text in `nachtblau-text` auf, die übrigen stehen in
`nachtblau-text-sekundaer`). Gelbe Spuren bekommen im hellen Modus eine
Kante in Navy 0,24, weil Gelb auf der hellen Kachel kaum absetzt. Die
Zeitleiste beginnt immer bei „jetzt“: `sensor.date_time` (Integration
„Uhrzeit & Datum“) zeichnet die Kachel jede Minute neu. Sie steht deshalb in
einem eigenen Feld `zeit`; das Feld `body` mit Icon, Text und Szene bleibt
dabei unverändert, button-card ersetzt es nicht und die Szene läuft weiter.
Neu gezeichnet wird `body` nur, wenn sich die Warnungen ändern oder um
Mitternacht „Heute“ zu „Gestern“ wird. Die Warnkarte steht nur noch auf Home.
Die Warnkarte auf Home (`meteoalarm-karte.yaml`) sortiert seit 14.11.2026
genauso: aktuelle Warnungen nach Stufe, dann Beginn, danach die
Vorabinformationen (Entwurf `warn-weitere.html`). Die oberste Warnung trägt
Szene, Pille und Zeitraum wie bisher; jede weitere steht darunter als Zeile
mit Icon-Kachel 30 px in ihrer Farbe (Tönung 0,16, Rand 0,24, Stufe 4
gefüllt), Name, Pille und Zeitraum, höchstens drei, danach „+N weitere“.
Vorabinformationen nehmen die CAP-Vorabfarbe, die Pille „Vorabinformation“
und, oben, die abgeschwächte Szene ohne Alarmleuchten. Bis dahin zeigte die
Karte `warning_1` in der Reihenfolge des DWD-Servers und den Rest als
„+N weitere“; eine Unwetterwarnung konnte so hinter einer Stufe-1-Warnung
verschwinden. Mit Liste endet die Szene über der Trennlinie und blendet nach
unten aus (18 px, dieselbe Maske wie im Popup und in der Warnlage-Kachel),
statt dort hart abzubrechen.
Warnnamen stehen auf Home, in der Warnlage-Kachel und im Popup in
Normalschreibung (`wfx.schreib`): „Schweres Gewitter“, darunter „mit
Orkanböen, heftigem Starkregen und Hagel“, „UV-Index“. Der DWD liefert sie
groß. Klein werden nur die Adjektive aus den Ereignislisten des
CAP-DWD-Profils 2.1.13 (Kap. 3.1), mit allen Endungen, weil die
Überschriften im Popup sie beugen („Amtliche Warnung vor starkem
Schneefall“). Alle übrigen Wörter gelten als Substantiv. Bis 14.11.2026
stand der Titel der Home-Karte groß („FROST“), während die Liste darunter
schon „Windböen“ schrieb; das Popup zeigte Namen und Überschrift groß.
Beide Kacheln lassen sich wischen (Template `nachtblau_wisch`, seit
14.11.2026): nach links zur nächsten Szene, nach rechts zur vorigen; der
Wechsel läuft von dort im selben Takt weiter. Ein Wischer verschiebt alle
`wl-*`-Animationen der Kachel um dieselbe Zeit, Szene, Punkte, Name und Spur
bleiben gleichauf. Tippen öffnet weiter das Popup, ein Wischer nicht. Bei
„Bewegung reduzieren“ schaltet ein Wischer das Standbild um.
Die Pollenkachel daneben folgt demselben Muster (Entwurf
`pollen-kachel.html`, Bibliothek `nachtblau_pollen_fx`): höchste Stufe von
heute als Pille, alle belasteten Arten, Szenen im Wechsel und statt der
Zeitleiste der Verlauf über die drei Tage, die der DWD vorhersagt (je Art
eine Spur, ohne Angabe schraffiert in Wolkengrau 0,4). Die Szenen zeigen die
Pflanze: Baum mit Kätzchen oder Blütenbüscheln (Hasel, Erle, Birke, Esche),
Gras mit Ähre (Gräser, Roggen mit Grannen), Kraut (Beifuß, Ambrosia).
Zweige und Stängel stehen in `nachtblau-label` 0,3 bis 0,45, Blüten und
Pollenkörner in der Stufenfarbe, Schein 0,18, Wind Wolkengrau 0,16; je
Stufe fliegen mehr und schnellere Körner (3 bis 15). Die Kachel ist das
Template `nachtblau_pollen_kachel`; auf Home steht sie mit eigenem Kopf in
eigener Hülle (`pollenflug-karte-v2.yaml`, Entwurf `home-pollen.html`) und
blendet sich aus, solange weder heute noch morgen eine Art belastet ist. Die
frühere Detailkarte (`pollenflug-karte.yaml`) liegt seit 14.11.2026 im
Archiv. Für alle Animationen gilt zusätzlich:

- Nur Palettenfarben mit den Deckkraft-Stufen oben; Wolken, Nebel und Wind in
  Wolkengrau (Wind in der Wind-Karte in Türkis), Regen in Blau, Sonne in
  Sonnengelb, Nacht in Indigo, Unwetter in Rot, Sterne, Schnee und Blitz in
  Weiß mit Deckkraft. Bei den Warnungen außerdem Frostschein in Blau
  (Frost ist Blau, siehe „Temperaturstufen“), Eis und Kristalle in Weiß mit
  Deckkraft, Hitze in Koralle (Stufe 1) und Rot (ab Stufe 3), UV in
  Sonnengelb.
- Die Kachel „Bedingung“ der Wetter-Karte zeigt die Farbe ihrer Szene, damit
  Kachel und Hintergrund übereinstimmen. Ausnahmen: Gewitter in Amber (Warnung)
  sowie Schnee, Schneeregen und Hagel in Türkis. Weiß mit Deckkraft trägt als
  Kachelfarbe nicht, und Eis `#cfe3f2` wäre neben Wolkengrau kaum zu
  unterscheiden (ΔE 5,9).
- Kleine Schrift auf animiertem Grund steht in `#b4c0cf` statt `#8794a5`.
- Kleine Schrift muss im schlechtesten Fall (alle Flächen einer Szene
  übereinander) 4,5:1 halten. Wo das nicht reicht, wird die Animation hinter
  der Schrift gedämpft: im Banner die ganze Wetterspalte rechts (Icon,
  Temperatur, Datum) auf 45 %, in den Kacheln der Wetter-Karte über einen
  Schutzgrund in Hüllenfarbe (`nachtblau-huelle-unten`), 0,70 in beiden Modi,
  in der Icon-Kachel zusätzlich 0,50 (Animation in der Kachel zu 30 %, in
  der Icon-Kachel zu 15 % sichtbar). Gerechnet in jeder Kombination aus
  Szene und Kachelfarbe, Blitz und Unwetter-Schein in voller Stärke: Icon
  mindestens 3,42:1 dunkel und 3,66:1 hell (vorher mit 0,62 dunkel und ohne
  Schutzgrund in der Icon-Kachel 2,49:1, Sekundär-Grau bei Unwetter),
  Beschriftung 4,88:1 bzw. 6,14:1 (vorher dunkel 4,45:1). In Chromium
  nachgemessen.
- Icon und große Schrift auf animiertem Grund halten 3:1. Im Banner standen
  sie bis zur Ruhezone rechts auf der vollen Szene und fielen dunkel in
  6 von 16 Szenen darunter (Unwetter 1,72:1); mit Ruhezone mindestens
  3,10:1 dunkel und 3,74:1 hell.
- Text links im Banner bleibt ohne Animation; die Ebene beginnt erst rechts
  neben dem gemessenen Text.
- Blitze höchstens 3 pro Sekunde (WCAG 2.3.1); verwendet wird ein Doppelblitz
  alle 8 s.
- „Bewegung reduzieren“ am Gerät zeigt ein Standbild derselben Szene.

### Wetteranimation im hellen Modus

Entwurf, Vorschau und Rechnung: `banner-hell.html`. Jedes Element nimmt hell
den Tiefton seiner Rolle; die Deckkraft wird mit einem festen Faktor so
erhöht, dass es sich so stark von der Hülle abhebt wie dunkel (Kontrast
Element zu Hülle, dunkel auf `#1b2231`, hell auf `#fafbfd`).

| Element | Dunkel | Hell | Faktor |
|---|---|---|---|
| Wolke, Nebel | Wolkengrau | Wolkengrau hell | × 1,8 |
| Regenwolke | Muted | Muted | × 1 |
| Sonne, Strahlen | Sonnengelb | Sonnengelb (Mitte 0,6, Strahlen 0,5) | × 2,5 / × 4,2 |
| Nachtschein | Indigo | Indigo hell | × 1,28 |
| Sterne | Weiß 0,5 | Nachtgrau hell | × 1,54 |
| Regentropfen | Blau | Blau hell | × 1,33 |
| Schneeflocken | Weiß 0,5 | Eis hell | × 1,88 |
| Hagel | Wolkengrau 0,5 | Wolkengrau hell | × 1,62 |
| Blitz | Weiß 0,18 | Sonnengelb 0,72 | × 4 |
| Unwetterschein | Rot | Rot hell | × 1 |
| Windschlieren | Türkis / Wolkengrau | Türkis hell / Wolkengrau hell | × 1,48 / × 1,7 |

- **Ausnahmen:** Sonne und Blitz bleiben Sonnengelb statt Tiefton (der wirkt
  oliv, ein abgedunkelter Blitz wie ein Schatten). Sie erreichen hell nicht
  die dunkle Abhebung: Sonnenmitte 1,36:1 statt 1,74:1, Blitz 1,44:1 statt
  1,78:1; deckend wären höchstens 1,68:1 möglich.
- **Umschalten nur mit Opt-in:** Das Template liest `--wx-dunkel`
  (Rückfall 100 %). Eine Karte schaltet die hellen Regeln ein, indem sie in
  `styles.card` `--wx-dunkel: var(--nachtblau-dunkel-anteil, 100%)` setzt. Ohne
  den Eintrag bleibt die Animation in beiden Modi dunkel (geprüft: 0 von
  931 Elementen weichen ab).
- **Deckkraft per Faktor:** `opacity: calc(var(--o) * (180% - 0.8 * var(--wx-d)))`
  ist dunkel `--o`, hell `--o × 1,8`; Farben wählt `color-mix` mit
  `var(--wx-d)`.

### Weitere Animationen im hellen Modus

Neben der Wetteranimation sind diese Animationen umgestellt, jeweils
umgeschaltet über `nachtblau-dunkel-anteil`; dunkel bleibt alles wie bisher.

- **Energiefluss:** Leitungen in den Knotenfarben, inaktive Leitungen in
  `nachtblau-unterkachel-rand`.
- **Pollenflug** (`nachtblau_pollen_fx`): ohne Opt-in. Alle Farben sind
  Theme-Variablen (`nachtblau-label`, die Stufenfarben, `nachtblau-wolkengrau`)
  mit fester Deckkraft; im hellen Modus gelten ihre hellen Werte aus dem
  Theme. Nicht einzeln gemessen; Text steht nie auf der Szene.
- **DWD-Warnungen** (`nachtblau_warn_fx`): ohne Opt-in, die Karte ist
  ohnehin für beide Modi gebaut. Jede Rolle nimmt hell ihren Tiefton mit dem
  Faktor aus der Tabelle oben (Wolke × 1,8, Regen × 1,33, Weiß → Eis hell
  × 1,88, Blitz → Sonnengelb 0,72, Schein × 1); Koralle und Rot behalten
  ihre Deckkraft. Die Faktoren sind übernommen, nicht für jede Warnszene
  einzeln gemessen. Text steht nie auf der Szene, deshalb hängt die
  Lesbarkeit nicht von ihnen ab.
- **Heizung** (`heizung-templates.yaml`): Wellen und Luftzug hell mit
  höherer Deckkraft, gleicher Kontrast zur Kachel wie dunkel.
- **Hausgeräte** (`hausgeraete-templates.yaml`): Welle und Glanz hell mit
  gleichem Kontrast zur Hülle wie dunkel; Blasen, Tropfen und Luft laufen
  auch hinter dem grünen Programmnamen und decken hell deshalb nur 0,14
  (Schrift mindestens 4,50:1, Abhebung 1,20–1,22:1 statt dunkel
  1,45–1,61:1).
- **Auto** (`autos-karte-v4.yaml`, `autos-templates.yaml`): Eiskristalle
  und Innenschein hell in Eis statt Weiß (0,95 statt 0,5 bzw. 0,28 statt
  0,12, gleicher Kontrast zum Grund wie dunkel, wie Schnee in der
  Wetteranimation); die Pille „Glättegefahr“ auf `nachtblau-flaeche-erhoeht`.
  Das Tank-Symbol hält auf der Füllung hell mindestens 3,13:1. Die
  Schloss-Ringe (Amber 0,5, Stufe „Leuchten“) heben sich hell nur mit
  2,11:1 ab (dunkel 3,04:1); sie sind Zusatzsignal neben Text und Icon.
- **Garten** (`garten-karte.yaml`): Wasserringe (Blau 0,5) und Glühen der
  Brunnenpumpe (Grün 0,5) in der Stufe „Leuchten“, hell im Tiefton; die
  Ringe heben sich hell mit 2,1:1 ab, Zusatzsignal neben Text und Icon. Der
  Schalter „Meldung am Ende“ ist an hell voll im Limette-Tiefton (Knopf
  5,42:1; mit 0,5 wären es 2,11:1). Der Schalter „Frostschutz“ folgt
  demselben Muster in Blau, weil Frost Blau ist (siehe „Temperaturstufen“):
  Knopf hell auf vollem Blau-Tiefton 5,44:1 (mit 0,5 wären es 2,12:1),
  dunkel auf Blau 0,5 4,92:1. Bei Frostschutz stehen Schloss und Text der
  gesperrten Kacheln in Blau (dunkel 6,53:1, hell 5,42:1 auf der
  Unterkachel), ein zu kaltes Ventillager (ab 2 °C abwärts) und eine
  laufende Pumpe in Amber (7,83:1 bzw. 5,42:1). Der Hinweis wird Amber, wenn
  die Sperre-Automation aus ist (Text in Label-Farbe auf Amber 0,12: dunkel
  6,23:1, hell 7,63:1).

## Eine neue Farbe aufnehmen

1. Prüfen, ob eine vorhandene Farbe die Rolle schon abdeckt. Die Meldung von
   `ci/check_palette.py` nennt den nächsten Palettenwert.
2. Neue Akzente bleiben im Pastellband (Helligkeit 63–76 %) und erreichen auf
   `#1b2231` mindestens 4,5:1, wenn sie Text färben.
3. Eintrag in `design/palette.yaml` mit `hex`, `name`, `status` und `zweck`.
4. Hellen Wert festlegen (Abschnitt „Heller Modus“): Tiefband-Wert unter
   `hell_farben` aufnehmen und die Rolle unter `theme.variablen` mit
   `dunkel` und `hell` eintragen, dann `python ci/gen_theme.py`. Bleibt die
   Farbe in beiden Modi gleich (Füllung, Sonderfarbe), entfällt das.
5. Rolle hier in `DESIGN.md` ergänzen.
