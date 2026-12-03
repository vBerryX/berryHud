// 24px line icons, drawn in currentColor
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
    heart: svg('<path d="M12 20s-7-4.6-9.2-9C1.4 8 2.8 4.6 6.2 4c2.1-.4 3.8.6 5.8 2.8C14 4.6 15.7 3.6 17.8 4c3.4.6 4.8 4 3.4 7-2.2 4.4-9.2 9-9.2 9z"/>'),
    shield: svg('<path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z"/>'),
    utensils: svg('<path d="M6 3v7M4 3v5a2 2 0 004 0V3M6 10v11M18 3c-2 1-3 3-3 6s1 4 3 4v8"/>'),
    droplet: svg('<path d="M12 3s6.5 7.6 6.5 12a6.5 6.5 0 11-13 0C5.5 10.6 12 3 12 3z"/>'),
    running: svg('<circle cx="15.5" cy="4.5" r="1.8"/><path d="M9 21l2-5 2.5 1.5L15 21M6 15l3-3 2 1 3.5-4M4 21l4-4"/>'),
    lungs: svg('<path d="M12 3v7M12 10c-1 0-2 1-2.5 2.5L8 18a2.5 2.5 0 01-5 0v-4c0-3 2-5 4-5.5M12 10c1 0 2 1 2.5 2.5L16 18a2.5 2.5 0 005 0v-4c0-3-2-5-4-5.5"/>'),
    wallet: svg('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M15 14.5h3"/>'),
    card: svg('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>'),
    fuel: svg('<path d="M4 21V6a2 2 0 012-2h6a2 2 0 012 2v15M3 21h12M14 9h1.5a1.5 1.5 0 011.5 1.5V16a1.5 1.5 0 003 0V8.5L17 6"/><path d="M4 11h10"/>'),
    gauge: svg('<path d="M4.5 17a8.5 8.5 0 1115 0"/><path d="M12 13l3.5-3.5"/><circle cx="12" cy="13" r="1"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    moon: svg('<path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z"/>'),
    sunrise: svg('<path d="M12 3v5M9.5 5.5L12 3l2.5 2.5M4.5 12.5l1.4 1.4M19.5 12.5l-1.4 1.4M2.5 19h19M6.5 19a5.5 5.5 0 0111 0"/>'),
    cloudRain: svg('<path d="M7 15.5a4 4 0 01-.6-7.95A5.5 5.5 0 0117 9a3.5 3.5 0 01.5 6.5H7z"/><path d="M8.5 18.5l-1 2M12.5 18.5l-1 2M16.5 18.5l-1 2"/>'),
    snowflake: svg('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>'),
    bell: svg('<path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 004 0"/>'),
    check: svg('<path d="M4.5 12.5l4.5 4.5L19.5 6.5"/>'),
    alertTriangle: svg('<path d="M12 3.5l9.5 16.5H2.5z"/><path d="M12 9.5v4.5M12 17v.01"/>'),
    xCircle: svg('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>')
};

export function fillIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach(el => {
        const icon = ICONS[el.getAttribute('data-icon')];
        if (icon) el.innerHTML = icon;
    });
}
