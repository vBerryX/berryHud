Config = {}

Config.Locale = 'en'          -- 'en' or 'de' (see locales/)
Config.Command = 'hud'        -- opens the editor
Config.VersionCheck = true    -- console note when a new version is out

-- Turning something off here also removes it from the editor
Config.EnableCash = true
Config.EnableBank = true
Config.EnableSpeedo = true
Config.EnableFuel = true
Config.EnableStamina = true
Config.EnableOxygen = true
Config.EnableNotifications = true
Config.EnableDynamicContext = true  -- time of day / weather icon in the bar

Config.DefaultScale = 1.0
Config.CriticalHealth = 25    -- % health where the bar turns red and the screen edge darkens
Config.SpeedMultiplier = 3.6  -- 3.6 = km/h, 2.236936 = mph
Config.NotifyDuration = 4000  -- ms, if the calling script doesn't pass one
Config.Currency = nil         -- nil = by language ($ for en, € for de), or a code like 'USD', 'EUR', 'GBP'

-- Default colors. Players can pick their own with /hud, critical values are always red.
Config.Colors = {
    health  = '#f2f1f4',
    armor   = '#f2f1f4',
    hunger  = '#f2f1f4',
    thirst  = '#f2f1f4',
    stamina = '#f2f1f4',
    oxygen  = '#f2f1f4',
    cash    = '#a7a3ad',
    bank    = '#a7a3ad',
}

-- Keys that close the editor in case the page stops reacting (322 = ESC, 202 = Backspace)
Config.CloseControls = { 322, 202 }

-- Update rates in ms. Lower = smoother, but more work per frame.
Config.Intervals = {
    Visibility    = 200,
    Status        = 500,
    SpeedoVehicle = 50,
    SpeedoIdle    = 500,
    Context       = 4000,
    Voice         = 150,
    NativeHud     = 1000,
}

Config.NativeHud = {
    Enabled = true,
    HideHealthArmour = true,  -- the two bars under the minimap
    DisableWanted = true,     -- no wanted level at all. false = only hide the stars
    -- 3 cash, 4 mp cash, 7 area name, 9 street name, 13 cash change
    HideComponents = { 3, 4, 7, 9, 13 },
}

-- Hours where the bar icon switches, and how much rain/snow (0.0 - 1.0) counts as bad weather
Config.Context = {
    Dawn = 6,
    Day = 10,
    Dusk = 18,
    Night = 21,
    Rain = 0.1,
    Snow = 0.1,
}
