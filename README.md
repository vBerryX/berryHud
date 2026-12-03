# berryHud

A clean HUD for ESX servers. Free and open source.

One bar at the bottom of the screen shows health, armor, hunger and thirst. Stamina and oxygen only show up when
you need them. In a vehicle a speedometer with gear and fuel slides in next to it. Every player can move, scale and
recolor the HUD with `/hud`, and the settings are saved on their own PC.

![berryHud](store/media/cover.png)

**Deutsch:** [weiter unten](#deutsch)

## Features

- Status bar with health, armor, hunger, thirst, stamina and oxygen
- Speedometer with gear and fuel, km/h or mph
- Values turn red when they get low, the screen edge darkens at low health
- Cash and bank, player ID and a voice indicator
- Small icon for time of day and weather (works with any weather script)
- Notifications other resources can use
- In-game editor (`/hud`): position, scale, colors, show/hide each part
- Hides the GTA health/armor bars, money and street names
- No external files, no CDN. Works on servers without internet access

## Requirements

- [es_extended](https://github.com/esx-framework/esx_core) (ESX Legacy)
- `esx_status` for hunger and thirst

Fuel is read from the game itself, so ox_fuel, LegacyFuel and most other fuel scripts work out of the box.

## Installation

1. Download the latest release and put the `berryHud` folder into your `resources`.
2. Add it to your `server.cfg` after ESX:
   ```
   ensure berryHud
   ```
3. Set the language and the parts you want in `config.lua`.
4. Restart the server. Players open the editor with `/hud`.

## Config

Everything is in `config.lua` and commented. The ones you'll most likely touch:

| Option | Default | |
|---|---|---|
| `Config.Locale` | `'en'` | `'en'` or `'de'` |
| `Config.Command` | `'hud'` | command for the editor |
| `Config.Enable...` | `true` | turn off cash, bank, speedo, fuel, stamina, oxygen, notifications or the weather icon |
| `Config.CriticalHealth` | `25` | health % where the HUD turns red |
| `Config.SpeedMultiplier` | `3.6` | `3.6` = km/h, `2.236936` = mph |
| `Config.Currency` | `nil` | `nil` = by language ($ for en, € for de), or `'USD'`, `'EUR'`, `'GBP'`, ... |
| `Config.Colors` | grey / white | default colors, players can change their own |
| `Config.NativeHud` | | which GTA HUD parts get hidden, wanted level on/off |

## For developers

Show a notification from the client:

```lua
exports.berryHud:Notify('Garage', 'Your car is parked.', 'success', 5000)
```

From the server:

```lua
TriggerClientEvent('berryHud:notify', source, 'Bank', 'Payment received', 'info')
```

Categories are `info`, `success`, `warning` and `error`. Duration is optional.

Hide the HUD, for example during a cutscene:

```lua
exports.berryHud:SetHidden(true)
-- ...
exports.berryHud:SetHidden(false)
```

## Support

Questions, bugs or ideas: [Discord](https://discord.gg/vTkDFfwHdh)

More scripts: [vberryx.tebex.io](https://vberryx.tebex.io)

## License

MIT, see [LICENSE](LICENSE). Use it, change it, run it on your server.

---

## Deutsch

Ein schlichtes HUD für ESX-Server, kostenlos und Open Source.

**Installation:** Ordner `berryHud` in `resources` legen, `ensure berryHud` nach ESX in die `server.cfg` schreiben,
in der `config.lua` `Config.Locale = 'de'` setzen und den Server neu starten. Geld wird dann in Euro angezeigt,
mit `Config.Currency = 'USD'` bleibt es bei Dollar. Mit `/hud` passt jeder Spieler Position,
Größe und Farben selbst an.

**Benötigt:** ESX Legacy und `esx_status` (Hunger und Durst).

Benachrichtigungen aus anderen Scripts: `exports.berryHud:Notify(titel, text, 'info', 5000)` auf dem Client oder
`TriggerClientEvent('berryHud:notify', source, titel, text, 'success')` vom Server.
