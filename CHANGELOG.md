# Changelog – berryHud

## 4.1.0 – Währung passend zur Sprache

Keine Datenbank. Neu in der `config.lua` ist `Config.Currency`. Wer sie nicht einträgt, bekommt automatisch die Währung zur Sprache.

### Neu
- Bargeld und Bank zeigen die Währung passend zur Sprache: bei `'de'` zum Beispiel `3.000 €`, bei `'en'` `$3,000`.
- `Config.Currency` legt die Währung fest, falls dein Server eine andere nutzt, zum Beispiel `'USD'` für Dollar auf einem deutschen Server oder `'GBP'`.
- Cent-Beträge werden immer mit zwei Stellen angezeigt (`125.000,50 €`), ganze Beträge ohne.

## 4.0.0 – Kostenlos und Open Source

Die `config.lua` muss neu übernommen werden, weil einige Einstellungen umbenannt wurden (siehe unten). Keine Datenbank.

### Neu
- berryHud ist ab jetzt kostenlos und Open Source (MIT-Lizenz).
- Export `SetHidden(true/false)`, damit andere Scripts das HUD ausblenden können, z. B. in Zwischensequenzen.
- Englisch ist die Standardsprache. Für Deutsch `Config.Locale = 'de'` setzen.
- Geldbeträge werden passend zur Sprache formatiert ($3,000 bzw. $3.000).

### Geändert
- Umbenannte Config-Werte: `Config.GlitchThreshold` → `Config.CriticalHealth`, `Config.NotifyDefaultDuration` → `Config.NotifyDuration`,
  `Config.CheckUpdates` → `Config.VersionCheck`, `Config.Intervals.NativeHudRefresh` → `Config.Intervals.NativeHud`,
  `Config.NativeHud.DisableWantedLevel` → `Config.NativeHud.DisableWanted`, die Werte in `Config.Context` heißen jetzt `Dawn`, `Day`, `Dusk`, `Night`, `Rain`, `Snow`.
- Code komplett aufgeräumt und auf Englisch kommentiert.
- Das serverseitige Event `berryHud:notify` entfällt. Vom Server aus direkt `TriggerClientEvent('berryHud:notify', source, …)` verwenden.

### Behoben
- Leben wird auch bei Ped-Modellen mit anderem Maximalwert richtig in Prozent angezeigt.
- „Standardwerte wiederherstellen“ setzt die Farben jetzt auf die Werte aus `Config.Colors` zurück statt auf fest eingebaute.

## 3.2.0 – Überarbeitetes Design

Keine Datenbank. In der `config.lua` sind die Standardfarben in `Config.Colors` jetzt neutral. Wer seine `config.lua` behält, bekommt trotzdem das neue Aussehen: Die alten bunten Standardwerte erkennt das HUD und ersetzt sie. Neue Texte stehen am Ende von `locales/de.lua` und `locales/en.lua`.

### Neu
- HUD und Editor im neuen, ruhigeren Berry-Design.
- Der Tacho im Fahrzeug hat einen Bogen mit Skalenstrichen, Nadel und Ganganzeige.
- Er zeigt die Einheit passend zu `Config.SpeedMultiplier` (km/h oder mph).
- Statuswerte, Bargeld und Bank sind standardmäßig neutral.
- Kritische Werte werden immer rot: Leben ab `Config.GlitchThreshold`, Hunger, Durst und Tank ab 20 %, Sauerstoff ab 25 %. Im Fahrzeug bleiben Hunger und Durst sichtbar, wenn sie kritisch sind.
- Bei kritischem Leben dunkelt der Bildschirmrand ruhig rot ab. Flackern und Pulsieren entfallen.
- Tageszeit und Wetter zeigt das HUD als Symbol, ohne Farbwechsel.
- Beim Sprechen erscheint ein grüner Punkt am Mikrofon.
- Benachrichtigungen erscheinen oben rechts unter Geld und Bank, mit Ablaufbalken. Ein Klick schließt sie, höchstens 4 sind gleichzeitig zu sehen.
- Editor:
  - „Standardwerte wiederherstellen“ fragt nach.
  - Neben jedem Regler steht ein Zahlenfeld.
  - Der Farben-Tab zeigt die Hex-Werte.
- Geld wird als „$4.850“ angezeigt.
- Die mitgelieferten Schriftdateien entfallen, das HUD nutzt die Systemschrift.

### Behoben
- „Standardwerte wiederherstellen“ wirkte bei Spielern ohne gespeicherte Einstellungen erst nach dem nächsten Laden.
- Mit `Config.EnableDynamicContext = false` stand trotzdem immer eine Sonne in der Leiste.

## 3.1.0 – 2026-11-29

### Performance
- Natives HUD: Die Minimap-Scaleform `SETUP_HEALTH_ARMOUR` wird nur noch alle `Config.Intervals.NativeHudRefresh` ms gesetzt (Standard 1000), nicht mehr jeden Frame. Pro Frame laufen nur noch die `HideHudComponentThisFrame`-Aufrufe.
- Fahndungssterne werden standardmäßig per `SetMaxWantedLevel(0)` deaktiviert, statt sie jeden Frame auszublenden (`Config.NativeHud.DisableWantedLevel`, `false` = altes Verhalten).
- ESC-Notausgang: Der Frame-Thread läuft nur noch, solange der eigene Editor (`/hud`) offen ist. Bisher lief er bei jedem fokussierten NUI-Fenster (`IsNuiFocused()`), z. B. Inventar oder Handy.

### Konfiguration
- Neu: `Config.Command`, `Config.CloseControls`, `Config.NotifyDefaultDuration`, `Config.SpeedMultiplier`, `Config.Intervals`, `Config.NativeHud`, `Config.Context`. Alle Standardwerte entsprechen dem bisherigen Verhalten.

### Sicherheit
- Geprüft: Das einzige Server-Event `berryHud:notify` antwortet nur dem auslösenden Spieler. Es gibt keinen Handlungsbedarf.

## 3.0.1
- Dunkler Hintergrund und Rahmen hinter den Bargeld- und Bank-Badges entfernt.
