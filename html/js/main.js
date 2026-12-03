import { HudState, loadPrefs, applyPrefsToCss, nuiPost } from './state.js';
import { fillIcons } from './icons.js';
import * as bar from './dynamicbar.js';
import { pushToast, setNotificationsEnabled } from './notify.js';
import { initSettingsUI, applyConfig, openConfigMenu, closeConfigMenu } from './settings.js';

const el = {};
let lastId = null;
let critical = false;
let moneyFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

// on in config.lua and not switched off by the player
const shown = (flag, pref) => HudState.serverConfig[flag] !== false && HudState.prefs.visibility[pref];
const criticalHealth = () => HudState.serverConfig.CriticalHealth || 25;

function renderStatus(s) {
    if (s.id !== lastId) {
        lastId = s.id;
        el.playerId.textContent = s.id;
    }

    bar.setStatValue('health', s.health);
    bar.setStatValue('armor', s.armor);
    bar.setStatValue('hunger', s.hunger);
    bar.setStatValue('thirst', s.thirst);

    const isCritical = s.health <= criticalHealth();
    if (isCritical !== critical) {
        critical = isCritical;
        document.body.classList.toggle('critical-health', critical);
    }

    // stamina only shows up while it's not full, oxygen only under water
    const stamina = shown('EnableStamina', 'stamina') && s.stamina < 100;
    bar.setStatVisible('stamina', stamina);
    if (stamina) bar.setStatValue('stamina', s.stamina);

    const oxygen = shown('EnableOxygen', 'oxygen') && s.isUnderwater;
    bar.setStatVisible('oxygen', oxygen);
    if (oxygen) bar.setStatValue('oxygen', s.oxygen);
}

function renderMoney(m) {
    el.cash.textContent = '$' + moneyFormat.format(m.cash || 0);
    el.bank.textContent = '$' + moneyFormat.format(m.bank || 0);
}

function renderSpeedo(v) {
    const show = v.show && shown('EnableSpeedo', 'speedo');
    bar.setVehicleMode(show);
    if (!show) return;

    bar.setSpeed(v.speed);
    bar.setGear(v.gear);

    const fuel = shown('EnableFuel', 'fuel');
    bar.setStatVisible('fuel', fuel);
    el.vstats.classList.toggle('hidden', !fuel);
    if (fuel) bar.setStatValue('fuel', v.fuel);
}

function refreshAll() {
    el.cashBox.style.display = shown('EnableCash', 'cash') ? 'flex' : 'none';
    el.bankBox.style.display = shown('EnableBank', 'bank') ? 'flex' : 'none';
    setNotificationsEnabled(shown('EnableNotifications', 'notifications'));

    renderStatus(HudState.live.status);
    renderMoney(HudState.live.money);
    renderSpeedo(HudState.live.speedo);
}

const handlers = {
    setupConfig(data) {
        const cfg = HudState.serverConfig = data.config || {};
        moneyFormat = new Intl.NumberFormat(cfg.Locale === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 });

        loadPrefs();
        applyPrefsToCss(HudState.prefs);
        applyConfig(cfg, data.locale || {});

        bar.setThreshold('health', criticalHealth());
        bar.setSpeedUnit(cfg.SpeedMultiplier);
        bar.setContextEnabled(cfg.EnableDynamicContext !== false);
        refreshAll();
    },
    toggleHUD(data) {
        document.body.classList.toggle('hud-visible', data.show);
    },
    updateStatus(data) {
        HudState.live.status = data;
        renderStatus(data);
    },
    updateMoney(data) {
        HudState.live.money = data;
        renderMoney(data);
    },
    updateSpeedo(data) {
        HudState.live.speedo = data;
        renderSpeedo(data);
    },
    updateVoice(data) {
        el.voice.classList.toggle('active', data.talking);
    },
    updateContext(data) {
        bar.setContext(data.period, data.weather);
    },
    notify: pushToast,
    openConfig: openConfigMenu,
    forceClose: closeConfigMenu
};

window.addEventListener('DOMContentLoaded', () => {
    el.playerId = document.getElementById('player-id');
    el.voice = document.getElementById('voice-icon');
    el.cash = document.getElementById('cash-amount');
    el.bank = document.getElementById('bank-amount');
    el.cashBox = document.getElementById('money-container');
    el.bankBox = document.getElementById('bank-container');
    el.vstats = document.getElementById('dbar-vstats');

    loadPrefs();
    fillIcons();
    applyPrefsToCss(HudState.prefs);
    bar.buildDynamicBar();
    initSettingsUI(refreshAll);

    window.addEventListener('message', (e) => {
        const data = e.data;
        if (data && handlers[data.type]) handlers[data.type](data);
    });

    nuiPost('uiReady');
});
