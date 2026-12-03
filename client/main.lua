ESX = exports.es_extended:getSharedObject()

local loaded = false
local visible = false
local hidden = false
local editorOpen = false

RegisterNUICallback('uiReady', function(_, cb)
    SendNUIMessage({ type = 'setupConfig', config = Config, locale = Locales[Config.Locale] or {} })
    -- the page may have been reloaded while the HUD was already showing
    SendNUIMessage({ type = 'toggleHUD', show = visible })
    cb('ok')
end)

RegisterNetEvent('esx:playerLoaded', function()
    loaded = true
end)

RegisterNetEvent('esx:onPlayerLogout', function()
    loaded = false
end)

-- resource restarted while already in game
CreateThread(function()
    Wait(1000)
    if ESX.GetPlayerData().job then
        loaded = true
    end
end)

-- lets other resources hide the HUD for cutscenes, menus etc.
exports('SetHidden', function(state)
    hidden = state == true
end)

AddEventHandler('BerrySpawn:client:busy', function(state)
    hidden = state == true
end)

CreateThread(function()
    while true do
        local show = loaded and not hidden and not IsPauseMenuActive()
        if show ~= visible then
            visible = show
            SendNUIMessage({ type = 'toggleHUD', show = show })
        end
        Wait(Config.Intervals.Visibility)
    end
end)

local function closeEditor()
    editorOpen = false
    SetNuiFocus(false, false)
end

RegisterCommand(Config.Command, function()
    if not loaded or editorOpen then return end
    editorOpen = true
    SetNuiFocus(true, true)
    SendNUIMessage({ type = 'openConfig' })
end)

RegisterNUICallback('closeConfig', function(_, cb)
    closeEditor()
    cb('ok')
end)

-- fallback if the page hangs while it has focus
CreateThread(function()
    while true do
        if editorOpen then
            for _, control in ipairs(Config.CloseControls) do
                if IsControlJustReleased(0, control) then
                    closeEditor()
                    SendNUIMessage({ type = 'forceClose' })
                    break
                end
            end
            Wait(0)
        else
            Wait(500)
        end
    end
end)

local function notify(title, message, category, duration)
    if not Config.EnableNotifications then return end
    SendNUIMessage({
        type = 'notify',
        title = title,
        message = message,
        category = category or 'info',
        duration = duration or Config.NotifyDuration,
    })
end

exports('Notify', notify)
RegisterNetEvent('berryHud:notify', notify)
