import { ICONS } from './icons.js';

const CATEGORY_ICON = {
    info: 'bell', success: 'check', warning: 'alertTriangle', error: 'xCircle'
};
const MAX_TOASTS = 4;

let stack = null;
let enabled = true;

export function setNotificationsEnabled(value) {
    enabled = value;
}

function ensureStack() {
    if (!stack) stack = document.getElementById('notify-stack');
    return stack;
}

export function pushToast({ title, message, category = 'info', duration = 4000 }) {
    if (!enabled) return;
    const el = ensureStack();
    if (!el) return;
    if (!CATEGORY_ICON[category]) category = 'info';
    const ms = Math.max(1000, Number(duration) || 4000);

    const toast = document.createElement('div');
    toast.className = `toast toast-${category}`;

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.innerHTML = ICONS[CATEGORY_ICON[category]];
    toast.appendChild(icon);

    const body = document.createElement('div');
    body.className = 'toast-body';
    if (title) {
        const t = document.createElement('div');
        t.className = 'toast-title';
        t.textContent = title;
        body.appendChild(t);
    }
    if (message) {
        const m = document.createElement('div');
        m.className = 'toast-message';
        m.textContent = message;
        body.appendChild(m);
    }
    toast.appendChild(body);

    const timer = document.createElement('div');
    timer.className = 'toast-timer';
    timer.style.animationDuration = ms + 'ms';
    toast.appendChild(timer);

    el.appendChild(toast);
    while (el.children.length > MAX_TOASTS) el.removeChild(el.firstChild);
    requestAnimationFrame(() => toast.classList.add('toast-in'));

    let gone = false;
    const remove = () => {
        if (gone) return;
        gone = true;
        toast.classList.remove('toast-in');
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 400);
    };
    toast.addEventListener('click', remove);
    setTimeout(remove, ms);
}
