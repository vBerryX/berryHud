fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'berryHud'
author 'vBerryX'
description 'Clean ESX HUD with a status bar, speedometer, notifications and an in-game editor'
version '4.1.0'

dependency 'es_extended'

shared_scripts {
    'config.lua',
    'locales/*.lua'
}

client_scripts {
    'client/main.lua',
    'client/hud.lua',
    'client/nativehud.lua'
}

server_script 'server/versioncheck.lua'

ui_page 'html/ui.html'

files {
    'html/ui.html',
    'html/css/*.css',
    'html/js/*.js'
}
