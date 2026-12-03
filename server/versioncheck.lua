-- ===================================================================
--  berryHud - Update-Hinweis in der Server-Konsole
--  Prueft beim Start (und alle 12 Stunden) die oeffentliche Versionsliste
--  von vBerryX. Gibt es eine neuere Version, steht ein Hinweis in der
--  Konsole (und in BerryLogs, falls installiert).
--  Abschalten in der config.lua: Config.VersionCheck = false
--  Es werden keine Daten von deinem Server gesendet.
-- ===================================================================

local SCRIPT = 'berryHud'
local URL = 'https://raw.githubusercontent.com/vBerryX/BerryScriptsVersions/main/versions.json'
local DOWNLOAD = 'https://portal.cfx.re/assets/granted-assets'
local RECHECK_MS = 12 * 60 * 60 * 1000

local function enabled()
    if type(Config) ~= 'table' then return true end
    local v = Config.VersionCheck
    if v == false or Config.CheckUpdates == false or Config.EnableVersionCheck == false then return false end
    if type(v) == 'table' and v.Enabled == false then return false end
    return true
end

local function isGerman()
    return type(Config) ~= 'table' or Config.Locale == nil or tostring(Config.Locale):sub(1, 2) == 'de'
end

local function parse(v)
    local parts = {}
    for n in tostring(v or ''):gmatch('%d+') do parts[#parts + 1] = tonumber(n) end
    return parts
end

-- 1 = a neuer, -1 = b neuer, 0 = gleich (1.10.0 > 1.9.3)
local function compare(a, b)
    local x, y = parse(a), parse(b)
    for i = 1, math.max(#x, #y) do
        local p, q = x[i] or 0, y[i] or 0
        if p ~= q then return p > q and 1 or -1 end
    end
    return 0
end

local resource = GetCurrentResourceName()
local current = (GetResourceMetadata(resource, 'version', 0) or '0.0.0'):gsub('%s+', '')
local warnedFor = nil

local function line(text) print(('^5[%s]^7 %s'):format(resource, text)) end

local function check(isStartup)
    PerformHttpRequest(URL .. '?t=' .. os.time(), function(status, body)
        if tonumber(status) ~= 200 or type(body) ~= 'string' then
            if isStartup then
                line(isGerman() and ('^3Update-Server nicht erreichbar (HTTP %s), Pruefung uebersprungen.^7'):format(tostring(status))
                    or ('^3Update server unreachable (HTTP %s), check skipped.^7'):format(tostring(status)))
            end
            return
        end
        local ok, data = pcall(json.decode, body)
        local scripts = ok and type(data) == 'table' and type(data.scripts) == 'table' and data.scripts or nil
        local info = scripts and (scripts[SCRIPT] or scripts[SCRIPT:lower()])
        if type(info) ~= 'table' or not info.version then return end

        local latest = tostring(info.version)
        local diff = compare(latest, current)
        local de = isGerman()

        if diff > 0 then
            if not isStartup and warnedFor == latest then return end
            warnedFor = latest
            print('^3-------------------------------------------------------------------^7')
            line(de and ('^1UPDATE VERFUEGBAR^7  installiert ^1%s^7 -> neu ^2%s^7'):format(current, latest)
                or ('^1UPDATE AVAILABLE^7  installed ^1%s^7 -> latest ^2%s^7'):format(current, latest))
            if info.notes and info.notes ~= '' then line('^6' .. tostring(info.notes) .. '^7') end
            line('Download: ' .. (info.download or DOWNLOAD))
            if info.changelog then line('Changelog: ' .. tostring(info.changelog)) end
            print('^3-------------------------------------------------------------------^7')

            if GetResourceState('BerryLogs') == 'started' then
                pcall(function()
                    exports.BerryLogs:Log('general',
                        de and ('Update verfuegbar: %s %s'):format(SCRIPT, latest) or ('Update available: %s %s'):format(SCRIPT, latest),
                        tostring(info.notes or ''),
                        { { name = de and 'Installiert' or 'Installed', value = current, inline = true },
                          { name = de and 'Neu' or 'Latest', value = latest, inline = true } })
                end)
            end
        elseif isStartup then
            if diff == 0 then
                line(de and ('Version ^2%s^7 ist aktuell.'):format(current) or ('Version ^2%s^7 is up to date.'):format(current))
            else
                line(de and ('Version ^5%s^7 (neuer als die veroeffentlichte %s).'):format(current, latest)
                    or ('Version ^5%s^7 (newer than released %s).'):format(current, latest))
            end
        end
    end, 'GET', '', { ['User-Agent'] = 'vBerryX-VersionCheck' })
end

CreateThread(function()
    Wait(5000)
    if not enabled() then return end
    check(true)
    while true do
        Wait(RECHECK_MS)
        check(false)
    end
end)
