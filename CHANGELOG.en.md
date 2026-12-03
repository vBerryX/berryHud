# Changelog – berryHud

## 4.1.0 – Currency based on language

No database changes. `config.lua` has a new option `Config.Currency`. If you don't add it, the currency follows the language.

### New
- Cash and bank show the currency that fits the language: `$3,000` for `'en'`, `3.000 €` for `'de'`.
- `Config.Currency` sets the currency if your server uses a different one, e.g. `'USD'` to keep dollars on a German server, or `'GBP'`.
- Amounts with cents always show two decimals (`$125,000.50`), whole amounts none.

## 4.0.0 – Free and open source

Take over the new `config.lua`, some settings were renamed (see below). No database changes.

### New
- berryHud is now free and open source (MIT license).
- `SetHidden(true/false)` export so other scripts can hide the HUD, e.g. during cutscenes.
- English is the default language. Set `Config.Locale = 'de'` for German.
- Money is formatted for the chosen language ($3,000 or $3.000).

### Changed
- Renamed config values: `Config.GlitchThreshold` → `Config.CriticalHealth`, `Config.NotifyDefaultDuration` → `Config.NotifyDuration`,
  `Config.CheckUpdates` → `Config.VersionCheck`, `Config.Intervals.NativeHudRefresh` → `Config.Intervals.NativeHud`,
  `Config.NativeHud.DisableWantedLevel` → `Config.NativeHud.DisableWanted`, the values in `Config.Context` are now `Dawn`, `Day`, `Dusk`, `Night`, `Rain`, `Snow`.
- Cleaned up the whole codebase.
- The server-side `berryHud:notify` event is gone. From the server, use `TriggerClientEvent('berryHud:notify', source, …)` directly.

### Fixed
- Health is shown correctly in percent for ped models with a different max health.
- "Restore Default Settings" now resets colors to `Config.Colors` instead of built-in values.

## 3.2.0 – Redesigned interface

No database changes. The default colors in `Config.Colors` in `config.lua` are now neutral. If you keep your `config.lua`, you still get the new look: the HUD detects the old colorful defaults and replaces them. New texts are at the end of `locales/de.lua` and `locales/en.lua`.

### New
- HUD and editor in the new, calmer Berry design.
- The speedometer in vehicles has an arc with scale marks, a needle and the gear display.
- It shows the unit that matches `Config.SpeedMultiplier` (km/h or mph).
- Status values, cash and bank are neutral by default.
- Critical values always turn red: health from `Config.GlitchThreshold`, hunger, thirst and fuel from 20 %, oxygen from 25 %. In vehicles, hunger and thirst stay visible while critical.
- At critical health the screen edge darkens calmly in red. Flickering and pulsing are gone.
- Time of day and weather are shown as an icon, without color changes.
- A green dot appears at the microphone while talking.
- Notifications appear top right below cash and bank, with a countdown bar. A click closes them, at most 4 are shown at once.
- Editor:
  - "Restore default settings" asks for confirmation.
  - Every slider has a number field next to it.
  - The colors tab shows the hex values.
- Money is shown as "$4.850".
- The bundled font files were removed, the HUD uses the system font.

### Fixed
- "Restore default settings" only took effect after the next reload for players without saved settings.
- With `Config.EnableDynamicContext = false` a sun icon was still shown in the bar.

## 3.1.0 – 2026-11-29

### Performance
- Native HUD: the minimap scaleform `SETUP_HEALTH_ARMOUR` is now only set every `Config.Intervals.NativeHudRefresh` ms (default 1000) instead of every frame. Only the `HideHudComponentThisFrame` calls run per frame.
- Wanted stars are now disabled by default via `SetMaxWantedLevel(0)` instead of being hidden every frame (`Config.NativeHud.DisableWantedLevel`, `false` = old behavior).
- ESC emergency exit: the frame thread now only runs while the built-in editor (`/hud`) is open. Previously it ran for every focused NUI window (`IsNuiFocused()`), e.g. inventory or phone.

### Configuration
- New: `Config.Command`, `Config.CloseControls`, `Config.NotifyDefaultDuration`, `Config.SpeedMultiplier`, `Config.Intervals`, `Config.NativeHud`, `Config.Context`. All defaults match the previous behavior.

### Security
- Reviewed: the only server event, `berryHud:notify`, replies only to the triggering player. No action needed.

## 3.0.1
- Removed the dark background and border behind the cash and bank badges.
