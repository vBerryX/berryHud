const STORAGE_KEY = 'berryhud-prefs';

const BASE = {
    scale: 1.0,
    positions: {
        id:    { x: 2,  y: 3 },
        bar:   { x: 50, y: 97 },
        money: { x: 97, y: 4 },
        bank:  { x: 97, y: 10 }
    },
    colors: {
        health: '#f2f1f4', armor: '#f2f1f4', hunger: '#f2f1f4', thirst: '#f2f1f4',
        stamina: '#f2f1f4', oxygen: '#f2f1f4', cash: '#a7a3ad', bank: '#a7a3ad'
    },
    visibility: {
        cash: true, bank: true, fuel: true, stamina: true, oxygen: true, speedo: true, notifications: true
    }
};

export const HudState = {
    prefs: null,
    serverConfig: {},
    live: {
        status: { id: 0, health: 100, armor: 0, hunger: 100, thirst: 100, stamina: 100, isUnderwater: false, oxygen: 100 },
        money: { cash: 0, bank: 0 },
        speedo: { show: false, speed: 0, fuel: 100, gear: 0 }
    }
};

const clone = (obj) => JSON.parse(JSON.stringify(obj));

// BASE with the server's Config.Colors and Config.DefaultScale on top
function defaults() {
    const prefs = clone(BASE);
    const cfg = HudState.serverConfig;
    const colors = cfg.Colors || {};
    for (const key in colors) {
        if (key in prefs.colors) prefs.colors[key] = colors[key];
    }
    if (cfg.DefaultScale) prefs.scale = cfg.DefaultScale;
    return prefs;
}

// only takes keys that exist in base, so old or broken saves can't add junk
function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    for (const key in base) {
        if (!(key in saved)) continue;
        const value = saved[key];
        base[key] = (value && typeof value === 'object' && !Array.isArray(value))
            ? merge(base[key], value)
            : value;
    }
    return base;
}

export function loadPrefs() {
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {}
    HudState.prefs = merge(defaults(), saved);
}

export function savePrefs() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(HudState.prefs));
    } catch (e) {}
}

export function resetPrefs() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    HudState.prefs = defaults();
}

export function applyPrefsToCss(prefs) {
    const root = document.documentElement.style;
    root.setProperty('--hud-scale', prefs.scale);

    for (const key in prefs.positions) {
        root.setProperty(`--${key}-x`, prefs.positions[key].x + 'vw');
        root.setProperty(`--${key}-y`, prefs.positions[key].y + 'vh');
    }
    for (const key in prefs.colors) {
        root.setProperty(`--${key}-col`, prefs.colors[key]);
    }
}

export function nuiPost(name, data = {}) {
    // GetParentResourceName only exists inside the game
    const res = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'berryHud';
    return fetch(`https://${res}/${name}`, { method: 'POST', body: JSON.stringify(data) }).catch(() => {});
}
