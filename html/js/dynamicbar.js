import { ICONS } from './icons.js';

const CONTEXT_ICONS = {
    day: 'sun', night: 'moon', dawn: 'sunrise', dusk: 'sunrise',
    rain: 'cloudRain', snow: 'snowflake'
};

const STAT_DEFS = [
    { id: 'health',  icon: 'heart',    colorVar: '--health-col' },
    { id: 'armor',   icon: 'shield',   colorVar: '--armor-col' },
    { id: 'hunger',  icon: 'utensils', colorVar: '--hunger-col', foot: true },
    { id: 'thirst',  icon: 'droplet',  colorVar: '--thirst-col', foot: true },
    { id: 'stamina', icon: 'running',  colorVar: '--stamina-col', foot: true, conditional: true },
    { id: 'oxygen',  icon: 'lungs',    colorVar: '--oxygen-col',  foot: true, conditional: true }
];

// at or below this % a value turns red. health is overwritten by Config.CriticalHealth
const thresholds = { health: 25, hunger: 20, thirst: 20, oxygen: 25, fuel: 20 };

// speedometer: 270° arc starting bottom left, r = 42 in a 100x100 viewBox
const GAUGE_R = 42;
const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;
const GAUGE_ARC = GAUGE_CIRC * 0.75;
const GAUGE_START = 135;
const GAUGE_SWEEP = 270;

const lastPct = {};
const dom = {};
const gauge = { max: 240, ticks: [], passed: -1, unit: 'km/h', gear: null };

function buildStatSegment(def) {
    const seg = document.createElement('div');
    seg.className = 'dstat';
    seg.id = `dstat-${def.id}`;
    seg.style.setProperty('--stat-col', `var(${def.colorVar})`);
    if (def.conditional) seg.classList.add('dstat-conditional');
    if (def.foot) seg.classList.add('dstat-foot');

    const icon = document.createElement('span');
    icon.className = 'dstat-icon';
    icon.innerHTML = ICONS[def.icon];
    seg.appendChild(icon);

    const track = document.createElement('div');
    track.className = 'dstat-track';
    const fill = document.createElement('div');
    fill.className = 'dstat-fill';
    track.appendChild(fill);
    seg.appendChild(track);

    seg._fill = fill;
    return seg;
}

function polar(r, deg) {
    const a = deg * Math.PI / 180;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
}

function buildTicks(max, step, majorEvery) {
    const group = dom.ticks;
    if (!group) return;
    group.textContent = '';
    gauge.ticks = [];
    const ns = 'http://www.w3.org/2000/svg';
    for (let v = 0; v <= max; v += step) {
        const major = v % majorEvery === 0;
        const deg = GAUGE_START + GAUGE_SWEEP * (v / max);
        const [x1, y1] = polar(major ? 30 : 32, deg);
        const [x2, y2] = polar(35, deg);
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', x1.toFixed(2));
        line.setAttribute('y1', y1.toFixed(2));
        line.setAttribute('x2', x2.toFixed(2));
        line.setAttribute('y2', y2.toFixed(2));
        line.setAttribute('class', major ? 'dspeed-tick dspeed-tick--major' : 'dspeed-tick');
        group.appendChild(line);
        gauge.ticks.push({ v, el: line });
    }
    gauge.passed = -1;
}

export function buildDynamicBar() {
    dom.bar = document.getElementById('dynamicbar');
    dom.contextIcon = document.getElementById('context-icon');
    dom.stats = document.getElementById('dbar-stats');
    dom.vehicle = document.getElementById('dbar-vehicle');
    dom.vstats = document.getElementById('dbar-vstats');
    dom.speedValue = document.getElementById('speed-value');
    dom.speedUnit = document.getElementById('speed-unit');
    dom.speedArcBg = document.getElementById('dspeed-arc-bg');
    dom.speedArc = document.getElementById('dspeed-arc-fg');
    dom.speedTip = document.getElementById('dspeed-tip');
    dom.ticks = document.getElementById('dspeed-ticks');
    dom.gear = document.getElementById('dgear');

    STAT_DEFS.forEach(def => dom.stats.appendChild(buildStatSegment(def)));

    const fuelSeg = buildStatSegment({ id: 'fuel', icon: 'fuel', colorVar: '--fuel-col' });
    dom.vstats.appendChild(fuelSeg);

    if (dom.speedArcBg) dom.speedArcBg.style.strokeDasharray = `${GAUGE_ARC} ${GAUGE_CIRC}`;
    setSpeedUnit(3.6);
    setSpeed(0);

    dom.contextIcon.innerHTML = ICONS.sun;
}

// anything below 3 is treated as mph
export function setSpeedUnit(multiplier) {
    const mph = Number(multiplier) > 0 && Number(multiplier) < 3;
    gauge.unit = mph ? 'mph' : 'km/h';
    gauge.max = mph ? 160 : 240;
    if (dom.speedUnit) dom.speedUnit.textContent = gauge.unit;
    buildTicks(gauge.max, mph ? 10 : 20, mph ? 20 : 40);
}

export function setThreshold(id, value) {
    const n = Number(value);
    if (!Number.isNaN(n)) thresholds[id] = n;
    delete lastPct[id];
}

export function setStatValue(id, percent) {
    const pct = Math.max(0, Math.min(100, Number(percent) || 0));
    if (lastPct[id] === pct) return;
    lastPct[id] = pct;

    const seg = document.getElementById(`dstat-${id}`);
    if (!seg || !seg._fill) return;
    seg._fill.style.transform = `scaleX(${pct / 100})`;
    seg.classList.toggle('is-critical', thresholds[id] !== undefined && pct <= thresholds[id]);
}

export function setStatVisible(id, visible) {
    const seg = document.getElementById(`dstat-${id}`);
    if (seg) seg.classList.toggle('dstat-hidden', !visible);
}

export function setVehicleMode(active) {
    if (!dom.bar) return;
    dom.bar.classList.toggle('dbar-vehicle-mode', active);
}

export function setContextEnabled(enabled) {
    if (dom.bar) dom.bar.classList.toggle('no-context', !enabled);
}

export function setSpeed(speed) {
    const value = Math.max(0, Math.round(Number(speed) || 0));
    if (dom.speedValue) dom.speedValue.textContent = String(value);

    const pct = Math.max(0, Math.min(1, value / gauge.max));
    if (dom.speedArc) dom.speedArc.style.strokeDasharray = `${(GAUGE_ARC * pct).toFixed(2)} ${GAUGE_CIRC}`;
    if (dom.speedTip) dom.speedTip.style.transform = `rotate(${(GAUGE_START + GAUGE_SWEEP * pct).toFixed(2)}deg)`;

    // light up the ticks we've passed, but only touch the DOM when that changes
    let passed = -1;
    for (let i = 0; i < gauge.ticks.length; i++) {
        if (gauge.ticks[i].v <= value && value > 0) passed = i;
    }
    if (passed !== gauge.passed) {
        gauge.ticks.forEach((t, i) => t.el.classList.toggle('is-passed', i <= passed));
        gauge.passed = passed;
    }
}

export function setGear(gear) {
    if (gear === gauge.gear || !dom.gear) return;
    gauge.gear = gear;
    dom.gear.textContent = gear === 0 ? 'N' : String(gear);
}

export function setContext(period, weather) {
    if (!dom.bar) return;
    dom.bar.dataset.period = period;
    dom.bar.dataset.weather = weather;

    const iconKey = (weather === 'rain' || weather === 'snow') ? CONTEXT_ICONS[weather] : CONTEXT_ICONS[period];
    if (iconKey && dom.contextIcon) dom.contextIcon.innerHTML = ICONS[iconKey];
}
