local Intervals = Config.Intervals

-- true if any field in `new` differs from `old`
local function changed(new, old)
    for k, v in pairs(new) do
        if old[k] ~= v then return true end
    end
    return false
end

local function getMoney()
    local cash, bank = 0, 0
    local data = ESX.GetPlayerData()
    for _, account in pairs(data and data.accounts or {}) do
        if account.name == 'money' then
            cash = account.money
        elseif account.name == 'bank' then
            bank = account.money
        end
    end
    return cash, bank
end

-- esx_status answers synchronously, so the value is set before we return
local function getStatus(name)
    local value = 0
    TriggerEvent('esx_status:getStatus', name, function(status)
        if status then value = status.getPercent() end
    end)
    return math.floor(value)
end

local function getHealth(ped)
    -- peds die at 100, max is 200 for most models but not all
    local max = GetEntityMaxHealth(ped) - 100
    if max <= 0 then return 0 end
    return math.max(0, math.floor((GetEntityHealth(ped) - 100) / max * 100))
end

CreateThread(function()
    local last, lastCash, lastBank = {}, nil, nil

    while true do
        local ped, player = PlayerPedId(), PlayerId()
        local underwater = IsPedSwimmingUnderWater(ped)

        local status = {
            id = GetPlayerServerId(player),
            health = getHealth(ped),
            armor = GetPedArmour(ped),
            hunger = getStatus('hunger'),
            thirst = getStatus('thirst'),
            stamina = math.floor(GetPlayerSprintStaminaRemaining(player)),
            isUnderwater = underwater,
            oxygen = underwater and math.floor(GetPlayerUnderwaterTimeRemaining(player) * 10) or 100,
        }

        if changed(status, last) then
            last = status
            status.type = 'updateStatus'
            SendNUIMessage(status)
        end

        local cash, bank = getMoney()
        if cash ~= lastCash or bank ~= lastBank then
            lastCash, lastBank = cash, bank
            SendNUIMessage({ type = 'updateMoney', cash = cash, bank = bank })
        end

        Wait(Intervals.Status)
    end
end)

CreateThread(function()
    local last = {}

    while true do
        local ped = PlayerPedId()
        local speedo
        local sleep = Intervals.SpeedoIdle

        if Config.EnableSpeedo and IsPedInAnyVehicle(ped, false) and not IsPauseMenuActive() then
            local veh = GetVehiclePedIsIn(ped, false)
            sleep = Intervals.SpeedoVehicle
            speedo = {
                show = true,
                speed = math.floor(GetEntitySpeed(veh) * Config.SpeedMultiplier),
                fuel = Config.EnableFuel and math.floor(GetVehicleFuelLevel(veh)) or 100,
                gear = GetVehicleCurrentGear(veh),
            }
        else
            speedo = { show = false, speed = 0, fuel = 0, gear = 0 }
        end

        if changed(speedo, last) then
            last = speedo
            speedo.type = 'updateSpeedo'
            SendNUIMessage(speedo)
        end

        Wait(sleep)
    end
end)

-- Time of day and weather for the icon in the bar. Read straight from the game,
-- so it works with any weather sync resource.
local Context = Config.Context

local function getPeriod()
    local hour = GetClockHours()
    if hour >= Context.Dawn and hour < Context.Day then return 'dawn' end
    if hour >= Context.Day and hour < Context.Dusk then return 'day' end
    if hour >= Context.Dusk and hour < Context.Night then return 'dusk' end
    return 'night'
end

local function getWeather()
    if GetSnowLevel() > Context.Snow then return 'snow' end
    if GetRainLevel() > Context.Rain then return 'rain' end
    return 'clear'
end

CreateThread(function()
    if not Config.EnableDynamicContext then return end
    local lastPeriod, lastWeather

    while true do
        local period, weather = getPeriod(), getWeather()
        if period ~= lastPeriod or weather ~= lastWeather then
            lastPeriod, lastWeather = period, weather
            SendNUIMessage({ type = 'updateContext', period = period, weather = weather })
        end
        Wait(Intervals.Context)
    end
end)

CreateThread(function()
    local lastTalking

    while true do
        local talking = NetworkIsPlayerTalking(PlayerId())
        if talking ~= lastTalking then
            lastTalking = talking
            SendNUIMessage({ type = 'updateVoice', talking = talking })
        end
        Wait(Intervals.Voice)
    end
end)
