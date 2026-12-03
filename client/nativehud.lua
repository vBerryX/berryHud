-- Hides the parts of the GTA HUD that berryHud replaces

local cfg = Config.NativeHud
if not cfg.Enabled then return end

CreateThread(function()
    local minimap = RequestScaleformMovie('minimap')
    while not HasScaleformMovieLoaded(minimap) do
        Wait(0)
    end

    SetRadarBigmapEnabled(false, false)

    local components = {}
    for i, id in ipairs(cfg.HideComponents) do
        components[i] = id
    end
    if not cfg.DisableWanted then
        components[#components + 1] = 1 -- wanted stars
    end

    local refresh = Config.Intervals.NativeHud
    local nextRefresh = 0

    while true do
        -- these only have to be re-applied once in a while, in case something resets them
        local now = GetGameTimer()
        if now >= nextRefresh then
            nextRefresh = now + refresh

            if cfg.HideHealthArmour then
                BeginScaleformMovieMethod(minimap, 'SETUP_HEALTH_ARMOUR')
                ScaleformMovieMethodAddParamInt(3)
                EndScaleformMovieMethod()
            end

            if cfg.DisableWanted then
                SetMaxWantedLevel(0)
            end
        end

        for i = 1, #components do
            HideHudComponentThisFrame(components[i])
        end

        Wait(0)
    end
end)
