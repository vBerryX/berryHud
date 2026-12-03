import { HudState, savePrefs, resetPrefs, applyPrefsToCss, nuiPost } from './state.js';

const dom = {};
let onChange = () => {};

// rows that disappear from the editor when the feature is off in config.lua
const GATED_ROWS = {
    EnableCash: ['row-toggle-cash', 'row-color-cash', 'block-pos-money'],
    EnableBank: ['row-toggle-bank', 'row-color-bank', 'block-pos-bank'],
    EnableFuel: ['row-toggle-fuel'],
    EnableStamina: ['row-toggle-stamina', 'row-color-stamina'],
    EnableOxygen: ['row-toggle-oxygen', 'row-color-oxygen'],
    EnableSpeedo: ['row-toggle-speedo'],
    EnableNotifications: ['row-toggle-notifications']
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const $ = (id) => document.getElementById(id);

const isMenuOpen = () => dom.menu.classList.contains('is-open');
const isDialogOpen = () => !dom.dialog.classList.contains('hidden');

function apply() {
    applyPrefsToCss(HudState.prefs);
    savePrefs();
}

// the filled part of a slider is drawn with scaleX, see .b-slider-fill
function paintSlider(input) {
    const wrap = input.parentElement;
    if (!wrap || !wrap.classList.contains('b-slider')) return;
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    wrap.style.setProperty('--p', clamp((parseFloat(input.value) - min) / (max - min), 0, 1));
}

function forEachAxis(fn) {
    for (const key in HudState.prefs.positions) {
        for (const axis of ['x', 'y']) {
            const slider = $(`${key}-${axis}`);
            if (slider) fn(key, axis, slider, $(`${key}-${axis}-val`));
        }
    }
}

function syncInputs() {
    const prefs = HudState.prefs;

    dom.scale.value = prefs.scale;
    dom.scaleField.value = Math.round(prefs.scale * 100);
    paintSlider(dom.scale);

    forEachAxis((key, axis, slider, field) => {
        slider.value = prefs.positions[key][axis];
        if (field) field.value = prefs.positions[key][axis];
        paintSlider(slider);
    });

    for (const key in prefs.colors) {
        const input = $(`color-${key}`);
        if (input) input.value = prefs.colors[key];
        const hex = $(`hex-${key}`);
        if (hex) hex.textContent = prefs.colors[key].toUpperCase();
    }

    for (const key in prefs.visibility) {
        const input = $(`toggle-${key}`);
        if (input) input.checked = prefs.visibility[key];
    }
}

function openTab(btn) {
    dom.tabs.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.toggle('active', t.id === btn.dataset.tab));
    dom.body.scrollTop = 0;
}

function setScale(value, from) {
    const v = clamp(Math.round(value * 20) / 20, 0.5, 1.5);
    HudState.prefs.scale = v;
    if (from !== 'slider') dom.scale.value = v;
    if (from !== 'field') dom.scaleField.value = Math.round(v * 100);
    paintSlider(dom.scale);
    apply();
}

function bindInputs() {
    dom.tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (btn) openTab(btn);
    });

    dom.scale.addEventListener('input', () => setScale(parseFloat(dom.scale.value), 'slider'));
    dom.scaleField.addEventListener('input', () => {
        const pct = parseFloat(dom.scaleField.value);
        if (pct >= 50 && pct <= 150) setScale(pct / 100, 'field');
    });
    dom.scaleField.addEventListener('change', () => {
        dom.scaleField.value = Math.round(HudState.prefs.scale * 100);
    });

    forEachAxis((key, axis, slider, field) => {
        const set = (value, from) => {
            const v = clamp(Math.round(value), 0, 100);
            HudState.prefs.positions[key][axis] = v;
            if (from !== 'slider') slider.value = v;
            if (field && from !== 'field') field.value = v;
            paintSlider(slider);
            apply();
        };

        slider.addEventListener('input', () => set(parseFloat(slider.value), 'slider'));
        if (!field) return;
        field.addEventListener('input', () => {
            const v = parseFloat(field.value);
            if (v >= 0 && v <= 100) set(v, 'field');
        });
        field.addEventListener('change', () => {
            field.value = HudState.prefs.positions[key][axis];
        });
    });

    for (const key in HudState.prefs.colors) {
        const input = $(`color-${key}`);
        if (!input) continue;
        input.addEventListener('input', () => {
            HudState.prefs.colors[key] = input.value;
            $(`hex-${key}`).textContent = input.value.toUpperCase();
            apply();
        });
    }

    for (const key in HudState.prefs.visibility) {
        const input = $(`toggle-${key}`);
        if (!input) continue;
        input.addEventListener('change', () => {
            HudState.prefs.visibility[key] = input.checked;
            savePrefs();
            onChange();
        });
    }
}

function openDialog() {
    dom.dialog.classList.remove('hidden');
    dom.dialogCancel.focus();
}

function closeDialog() {
    dom.dialog.classList.add('hidden');
}

function closeEditor() {
    closeDialog();
    dom.menu.classList.remove('is-open');
    nuiPost('closeConfig');
}

function bindButtons() {
    // everything is saved while you change it, the button only closes the editor
    dom.closeBtn.addEventListener('click', closeEditor);

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (isDialogOpen()) {
            e.preventDefault();
            closeDialog();
        } else if (isMenuOpen()) {
            e.preventDefault();
            closeEditor();
        }
    });

    // no location.reload() here, it breaks GetParentResourceName in the NUI frame
    dom.resetBtn.addEventListener('click', openDialog);
    dom.dialogCancel.addEventListener('click', closeDialog);
    dom.dialog.addEventListener('click', (e) => {
        if (e.target === dom.dialog) closeDialog();
    });
    dom.dialogConfirm.addEventListener('click', () => {
        resetPrefs();
        applyPrefsToCss(HudState.prefs);
        syncInputs();
        closeDialog();
        onChange();
    });
}

export function initSettingsUI(changeCallback) {
    onChange = changeCallback;

    dom.menu = $('config-menu');
    dom.body = dom.menu.querySelector('.b-body');
    dom.tabs = dom.menu.querySelector('.tab-wrapper');
    dom.scale = $('hud-scale');
    dom.scaleField = $('hud-scale-val');
    dom.closeBtn = $('close-btn');
    dom.resetBtn = $('reset-btn');
    dom.dialog = $('reset-dialog');
    dom.dialogCancel = $('reset-cancel');
    dom.dialogConfirm = $('reset-confirm');

    syncInputs();
    bindInputs();
    bindButtons();
}

export function applyConfig(cfg, locale) {
    document.documentElement.lang = cfg.Locale || 'en';
    document.querySelectorAll('[data-trans]').forEach(node => {
        const text = locale[node.dataset.trans];
        if (text) node.textContent = text;
    });

    for (const flag in GATED_ROWS) {
        if (cfg[flag] !== false) continue;
        for (const id of GATED_ROWS[flag]) {
            const row = $(id);
            if (row) row.style.display = 'none';
        }
    }

    syncInputs();
}

export function openConfigMenu() {
    syncInputs();
    dom.menu.classList.add('is-open');
}

// closed from Lua (forceClose), focus is already released there
export function closeConfigMenu() {
    closeDialog();
    dom.menu.classList.remove('is-open');
}
