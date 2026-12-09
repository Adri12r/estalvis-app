/* =========================================================
   MOTOR FINTECH V5.5 PRO - GESTIÓ DE COSTOS I ESTALVIS (app.js)
   Eix Cronològic · Esborrat en 2 Passos · Mini-Calculadora · Cicles Dia X
   ========================================================= */

const STORAGE_KEY = 'estalvis_app_v5_state';
const CURRENT_SCHEMA_VERSION = '5.5';
const APP_IDENTIFIER = 'estalvis_fintech_pwa';

/* --- 0. DETECCIÓ DE PLATAFORMA (iOS / ANDROID / DESKTOP) I MODE STANDALONE --- */
function detectPlatformOS() {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    const platform = (typeof navigator !== 'undefined' && navigator.platform) || '';
    const maxTouch = (typeof navigator !== 'undefined' && Number(navigator.maxTouchPoints || 0)) || 0;
    if (/iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouch > 1)) {
        return 'ios';
    }
    if (/Android/i.test(ua)) {
        return 'android';
    }
    return 'desktop';
}

function applyPlatformAttributes() {
    if (typeof document === 'undefined' || !document.documentElement) return { os: 'desktop', isStandalone: false };
    const os = detectPlatformOS();
    const isStandalone = Boolean(
        (typeof window !== 'undefined' && window.navigator && window.navigator.standalone) ||
        (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches)
    );
    document.documentElement.setAttribute('data-os', os);
    document.documentElement.setAttribute('data-standalone', isStandalone ? 'true' : 'false');
    return { os, isStandalone };
}
applyPlatformAttributes();

function getFormattedDeviceViewport() {
    const os = detectPlatformOS();
    const osLabel = os === 'ios' ? 'iOS' : (os === 'android' ? 'Android' : 'Desktop');
    const isStandalone = Boolean(
        (typeof window !== 'undefined' && window.navigator && window.navigator.standalone) ||
        (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches)
    );
    const modeLabel = os === 'desktop'
        ? (isStandalone ? ' PWA' : '')
        : (isStandalone ? ' PWA' : ' Web');
    const w = typeof window !== 'undefined' ? window.innerWidth : 0;
    const h = typeof window !== 'undefined' ? window.innerHeight : 0;
    return `${osLabel}${modeLabel} · ${w}x${h}`;
}

function isBrowserNotifGranted() {
    try {
        return typeof Notification !== 'undefined' && Notification.permission === 'granted';
    } catch (_) {
        return false;
    }
}

/* --- 1. ICONOGRAFIA VECTORIAL UNIFICADA (LUCIDE SVG) --- */
const SVG_ICONS = {
    eyeOpen: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    eyeOff: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    drag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    gift: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`,
    bell: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    sparkles: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>`,
    alert: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    check: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    thumbsUp: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
    thumbsDown: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>`,
    info: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    bulb: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>`,
    repeat: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    award: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    banknote: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`,
    palette: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    shoppingBag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    calendarClock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>`,
    zap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    target: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    arrowLeft: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    refreshCw: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    theme_winter: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
    theme_bees: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><circle cx="12" cy="12" r="3"/></svg>`,
    theme_spring: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/></svg>`,
    theme_roses: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-9"/><path d="M12 13c-3.5 0-6-2.5-6-6 0-2.5 2-4.5 4.5-4.5 1.5 0 2.5 1 2.5 2.5S12 8 10.5 8"/><path d="M12 13c3.5 0 6-2.5 6-6 0-2.5-2-4.5-4.5-4.5"/><path d="M7 18c2-1 3.5-.5 5 1"/></svg>`,
    theme_summer: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    theme_autumn: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    theme_galaxy: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/><path d="M19 5v2"/><path d="M18 6h2"/></svg>`,
    theme_ink_light: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
    theme_ink_dark: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`
};

function svgIcon(name, cls = '') {
    const raw = SVG_ICONS[name] || SVG_ICONS.info;
    if (!cls) return raw;
    return raw.replace('<svg ', `<svg class="${cls}" `);
}

const HARMONIC_PALETTES = ["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B", "#EC4899", "#14B8A6", "#6366F1", "#F97316"];
const PRESET_EMOJIS = ["🍔", "🚌", "🎉", "📅", "👕", "🏠", "🛒", "💊", "📚", "✈️", "🎮", "🏋️", "🐾", "☕", "💡", "🎁", "💰", "🎯"];

const CATEGORY_ICON_CATALOG = {
    shopping_basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8c.9 0 1.8-.7 2-1.6l1.7-7.4"/><path d="m9 11 1 9"/><path d="m4.5 15.5h15"/><path d="m15 11-1 9"/></svg>`,
    utensils: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    bus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>`,
    car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    pill: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
    dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
    plane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
    ticket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>`,
    shirt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`,
    laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>`,
    paw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`,
    repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    gamepad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`,
    briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    piggy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`,
    graduation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`
};
const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICON_CATALOG);

function isCategoryIconToken(val) {
    if (typeof val !== 'string' || !val.startsWith('icon:')) return false;
    return Boolean(CATEGORY_ICON_CATALOG[val.slice(5)]);
}

function normalizeCategoryGlyph(raw, fallback = '🎯') {
    const s = String(raw || '').trim();
    if (isCategoryIconToken(s)) return s;
    const em = extractSingleValidEmoji(s);
    return em || fallback;
}

function isValidCategoryGlyph(raw) {
    const s = String(raw || '').trim();
    return isCategoryIconToken(s) || isSingleValidEmoji(s);
}

function renderCategoryGlyph(val, cls = 'cat-svg-glyph glyph-svg-icon') {
    const s = String(val || '').trim();
    if (isCategoryIconToken(s)) {
        const rawSvg = CATEGORY_ICON_CATALOG[s.slice(5)];
        return rawSvg.replace('<svg ', `<svg class="${cls}" width="18" height="18" aria-hidden="true" `);
    }
    return escapeHtml(s || '🎯');
}

function formatCategoryGlyphText(val) {
    const s = String(val || '').trim();
    if (isCategoryIconToken(s)) return '';
    return s;
}

/* --- 2. DICCIONARI MULTI-IDIOMA I AJUDA CONTEXTUAL (?) --- */
const I18N = {
    ca: {
        app_title: "Finances & Estalvis",
        aria_help: "Ajuda",
        aria_menu_settings: "Menú i Ajustos",
        aria_specials: "Especials",
        aria_privacy: "Privacitat",
        aria_add_movement: "Afegir moviment",
        aria_close: "Tancar",
        title_month_selector: "Canviar o consultar mes",
        title_specials_btn: "Especials: Bossa de Regals i Costos No Regulars / Imprevistos",
        title_privacy_mode: "Mode Privacitat",
        title_layout_list: "Vista Llista",
        title_layout_mosaic: "Vista Mosaic (2 per fila amb contorn de progrés)",
        title_delete_movement: "Esborrar aquest moviment",
        default_user_name: "Usuari",
        onb_step1_title: "Benvingut/da",
        onb_step1_desc: "Selecciona l'idioma i l'estètica visual de la teva aplicació.",
        label_language: "Idioma",
        label_theme_mode: "Estil visual",
        theme_winter_short: "Hivern Polar",
        theme_bees_short: "Rusc Abelles",
        theme_spring_short: "Primavera",
        theme_roses_short: "Camp de Roses",
        theme_summer_short: "Estiu Marí",
        theme_autumn_short: "Tardor Bosc",
        theme_galaxy_short: "Galàxia",
        theme_ink_light_short: "Tinta Blanca",
        theme_ink_dark_short: "Tinta Negra",
        theme_winter_name: "Hivern Polar",
        theme_winter_desc: "Glacier Liquid amb vidre translúcid, blau glacial profund i reflexos d'aigua",
        theme_bees_name: "Rusc d'Abelles",
        theme_bees_desc: "Nèctar daurat càlid amb vidre de mel, àmbar lluminós i pol·len suau",
        theme_spring_name: "Primavera",
        theme_spring_desc: "Maragda botànica, menta fresca i sakura rosat amb vidre translúcid",
        theme_roses_name: "Camp de Roses",
        theme_roses_desc: "Pètals robí i rosa vellutat amb targetes translúcides i llum suau",
        theme_summer_name: "Estiu Marí",
        theme_summer_desc: "Turquesa mediterrani, or solar càlid i sorra lluminosa amb vidre translúcid",
        theme_autumn_name: "Tardor",
        theme_autumn_desc: "Borgonya crepuscular, coure polit i or càlid sobre pergamí lluminós",
        theme_galaxy_name: "Galàxia",
        theme_galaxy_desc: "Nit còsmica profunda amb vidre fumat i reflexos estel·lars cian",
        theme_ink_light_name: "Tinta Blanca (Editorial B&N)",
        theme_ink_light_desc: "Contrast pur en negre sobre blanc sense transparències ni grisos",
        theme_ink_dark_name: "Tinta Negra (Editorial B&N)",
        theme_ink_dark_desc: "Contrast invertit pur en blanc sobre negre sense transparències ni grisos",
        onb_backup_title: "Ja tens una còpia de seguretat?",
        onb_backup_desc: "Carrega la teva còpia per deixar l'aplicació configurada a l'instant.",
        btn_import_backup: "Importar còpia de seguretat",
        btn_export_backup: "Exportar còpia de seguretat",
        onb_step2_title: "El teu perfil",
        onb_step2_desc: "Personalitzem la teva experiència. Aquestes dades són obligatòries.",
        label_firstname: "Nom",
        label_lastname: "Cognoms",
        ph_firstname: "Introdueix el teu nom",
        ph_lastname: "Introdueix els teus cognoms",
        err_profile_required: "Cal que introdueixis el teu nom, els teus cognoms i una data de naixement vàlida per continuar.",
        label_birthdate: "Data de naixement",
        onb_birthdate_hint: "El dia del teu aniversari et suggerirem desar els regals a la teva guardiola independent.",
        onb_step3_title: "Pressupost Mensual Base",
        onb_step3_desc: "Quin import tens previst ingressar o destinar cada mes de forma estàndard?",
        label_cycle_start_day: "Dia inici cicle (1-28)",
        label_initial_savings: "Estalvi inicial (€)",
        label_initial_gifts: "Saldo inicial a la Bossa de Regals (Opcional)",
        onb_step4_title: "Categories Mensuals",
        onb_step4_desc: "Arrossega per ordenar o ajusta el límit de cada categoria. Els Costos Periòdics se situen sempre al final i els podràs afegir quan vulguis.",
        label_unallocated: "Estalvi previst del mes (no assignat):",
        btn_add_category: "+ Nova Categoria",
        btn_add_periodic: "+ Afegir Cost Periòdic",
        onb_step5_title: "Tot a punt",
        onb_step5_desc: "Activa els recordatoris intel·ligents i instal·la l'app a la pantalla d'inici.",
        notif_monthly_title: "Resum mensual Wrapped",
        notif_monthly_desc: "Animació de tancament de mes amb l'estalvi aconseguit.",
        notif_inactivity_title: "Recordatori per inactivitat",
        notif_inactivity_desc: "Avís suau si portes dies sense registrar moviments.",
        notif_budget_alerts_title: "Alertes de límit de categoria",
        notif_budget_alerts_desc: "Avisos en assolir el 90% o el 100% del pressupost d'un àmbit.",
        btn_activate_device_notif: "Activar notificacions del dispositiu",
        install_tip_title: "Instal·lació Pantalla Completa:",
        install_tip_desc: "A Android (Chrome) prem 'Instal·lar aplicació'. A iPhone (Safari) prem Compartir i 'Afegir a la pantalla d'inici'.",
        btn_install_pwa: "Instal·lar aplicació al dispositiu",
        install_ready_desc: "L'aplicació està llesta per instal·lar-se directament al teu dispositiu.",
        install_ios_desc: "A iPhone o iPad (Safari), prem el botó Compartir i selecciona 'Afegir a la pantalla d'inici'.",
        install_already_installed: "L'aplicació ja s'està executant en mode instal·lat (pantalla completa).",
        notif_perm_granted_title: "Notificacions actives",
        notif_perm_granted_msg: "Rebràs els recordatoris d'estalvi i activitat al dispositiu.",
        notif_perm_saved_title: "Preferència desada",
        notif_perm_saved_msg: "Pots gestionar els permisos des de la configuració quan vulguis.",
        notif_unsupported_title: "Notificacions dins de l'app",
        notif_unsupported_msg: "Aquest navegador no admet notificacions externes del sistema; rebràs tots els avisos dins de l'aplicació.",
        notif_perm_status_label: "Notificacions del dispositiu",
        notif_perm_granted_badge: "Actives",
        notif_perm_denied_badge: "Bloquejades",
        notif_perm_default_badge: "Pendents",
        notif_perm_unsupported_badge: "Només dins l'app",
        btn_back: "Enrere",
        btn_next: "Següent",
        btn_finish: "Començar",
        past_month_banner_default: "Consultant un cicle històric",
        past_month_viewing: "Consultant històric: {month} ({range})",
        btn_return_current_month: "Tornar al cicle actual",
        hero_available_month: "DISPONIBLE AQUEST MES",
        hero_total_saved_mode: "ESTALVI ACUMULAT TOTAL",
        hero_tap_switch: "Toca per girar (Estalvis) ↻",
        hero_tap_to_cats: "Categories ↻",
        hero_tap_to_savings: "Estalvis ↻",
        hero_cycle_custom: "Cicle personalitzat (Dia {day}): {range}",
        hero_cycle_monthly: "Cicle mensual: {range}",
        hero_expected_costs: "Costos totals esperats aquest mes:",
        hero_status_month: "Consum del pressupost",
        hero_status_goals: "Estalvi assignat a metes",
        hero_free_vs_goals: "Estalvi lliure / En metes:",
        hero_projected_month: "Previst per estalviar aquest mes:",
        hero_gift_pill: "Diners de regals:",
        btn_extra_income_month: "Ingrés puntual",
        btn_close_month: "Tancar mes (Prova)",
        title_categories_status: "Categories del Mes",
        btn_reorder_edit: "Personalitzar",
        btn_create_goal: "Nova Meta d'Estalvi",
        btn_view_month_cats: "Veure Categories del Mes",
        title_savings_goals: "Metes i Sub-guardioles d'Estalvi",
        goals_auto_pct_badge: "{pct}% auto a final de mes",
        tl_mode_list: "Llista",
        tl_mode_calendar: "Calendari",
        tl_count_one: "{count} moviment",
        tl_count_many: "{count} moviments",
        tl_sum_expenses: "Despeses (selecció)",
        tl_sum_income: "Entrades / Ingressos",
        ph_timeline_search: "Cerca al cronograma per concepte, categoria o import...",
        btn_filters_label: "Filtres",
        btn_reset_tl_filters: "Netejar filtres",
        tl_date_cycle: "Aquest cicle",
        tl_date_all: "Sempre (Tot)",
        tl_date_since: "Des del mes...",
        tl_date_exact: "Mes concret",
        tl_flag_shared: "Bizum pendent",
        tl_flag_specials: "No regulars i Imprevistos",
        tl_flag_gifts: "Bossa de Regals",
        tl_flag_goals: "Pagat amb Metes",
        tl_flag_periodic: "Costos Periòdics",
        tl_flag_pending: "Pendents d'executar",
        tl_flag_high: "Import ≥ 50 €",
        cal_in_cycle: "Dins del cicle",
        cal_out_cycle: "Fora del cicle",
        wd_mon: "Dl",
        wd_tue: "Dt",
        wd_wed: "Dc",
        wd_thu: "Dj",
        wd_fri: "Dv",
        wd_sat: "Ds",
        wd_sun: "Dg",
        filter_group_date: "1. Data i Període",
        filter_group_cats: "2. Categories (pots marcar-ne vàries)",
        filter_group_more: "3. Més (Estat, Especials i #Etiquetes)",
        btn_back_home: "← Tornar a l'inici",
        tag_never_resets: "Guardiola persistent · No es reinicia",
        gift_wallet_title: "Diners de Regals",
        gift_wallet_desc: "Fons independent per a regals rebuts. Gastar d'aquí no resta del teu pressupost mensual.",
        btn_gift_in: "+ Sumar Regal",
        btn_gift_out: "- Gastar Regal",
        btn_gift_show_more: "Veure tots els moviments",
        btn_gift_show_more_count: "Veure tots els moviments ({count})",
        btn_gift_show_less: "Mostrar menys",
        irr_cycle_badge_default: "Cicle actual + Pendents d'executar",
        irr_cycle_badge: "Cicle {month} + Pendents d'executar",
        irregular_section_title: "Costos No Regulars i Imprevistos",
        irregular_section_desc: "Despeses puntuals previstes (es poden deixar anotades com a pendents a principi de mes) o emergències sobtades.",
        btn_add_planned: "+ No Regular Previst",
        btn_add_unexpected: "+ Imprevist",
        title_analytics: "Anàlisi",
        kpi_total_accumulated: "Estalvi Acumulat",
        kpi_month_spent: "Gastat Aquest Mes",
        chart_donut_title: "Distribució dels costos d'aquest mes",
        chart_tap_slice_hint: "Toca un color",
        donut_mode_month: "Pressupost del Mes",
        donut_mode_all: "Despesa Total (+Metes/Regals)",
        chart_bars_title: "Execució i Ritme per Categoria",
        pace_day_default: "Dia 1",
        pace_day_badge: "Dia {elapsed}/{total} del cicle ({pct}%)",
        chart_bars_subtitle: "Compara el gastat amb el límit de cada categoria. La marca vertical indica el punt teòric d'avui dins del teu cicle mensual.",
        chart_history_title: "Costos Mensuals (6 Mesos)",
        chart_tap_bar_hint: "Toca un mes",
        title_advisor_tab: "Consells i Diagnòstic Financer",
        nav_home: "Categories",
        nav_timeline: "Moviments",
        nav_specials: "Especials: Regals i Imprevistos",
        nav_analytics: "Gràfiques",
        nav_advisor: "Consells",
        drawer_language: "Idioma de l'aplicació",
        drawer_config_title: "Configuració i Gestió",
        cfg_personalization: "Personalització i Universos Temàtics",
        cfg_personalization_sub: "Hivern, Roses, Abelles, Primavera, Estiu, Tardor, Galàxia i Tinta B&N",
        hero_back_title: "FONS D'ESTALVI I METES",
        hero_back_total_accum: "Total acumulat: {amount}",
        hero_back_return: "Tornar",
        hero_back_goals_active_one: "{count} Meta Activa",
        hero_back_goals_active_many: "{count} Metes Actives",
        hero_back_empty_goals: "Crea la teva primera meta d'estalvi per fer seguiment dels teus objectius.",
        hero_back_monthly_proj: "{amount} previst aquest mes",
        hero_back_new_goal: "Nova Meta",
        cats_active_one: "{count} Activa",
        cats_active_many: "{count} Actives",
        analytics_filter_all: "Global",
        analytics_filter_fixed: "Fixes",
        analytics_filter_variable: "Variables",
        analytics_filter_other: "Altres",
        af_all: "Global",
        af_fixed: "Fixes",
        af_variable: "Variables",
        af_other: "Altres",
        btn_back_short: "Tornar",
        btn_new_goal_short: "Nova Meta",
        btn_view_details: "Veure detalls",
        chart_modal_title: "Detall de Gràfica",
        kpi_daily_avg: "Mitjana Diària",
        kpi_accum_sub: "+{amount} aquest mes",
        kpi_accum_sub_neg: "{amount} aquest mes",
        kpi_spent_prefix: "Gastat: {amount}",
        donut_total_badge: "Total: {amount}",
        donut_leader_label: "LÍDER",
        chart_history_6m_title: "Costos Mensuals (6 Mesos)",
        history_avg_badge: "Mitj: {amount}",
        history_current_pill: "Actual",
        history_trend_down: "Has reduït la despesa un {pct}% respecte al mes anterior",
        history_trend_up: "Despesa un {pct}% superior respecte al mes anterior",
        history_trend_flat: "Despesa estable respecte al mes anterior",
        history_trend_single: "Tanca més mesos per comparar la tendència de 6 mesos",
        history_view_details: "Veure detalls",
        analytics_insight_title: "CONSELL D'ESTALVI",
        analytics_insight_positive: "Al ritme actual de {daily}/dia, acabaries el cicle estalviant aproximadament {proj} (queden {days} dies).",
        analytics_insight_warn: "Atenció: amb una mitjana de {daily}/dia, la projecció supera el pressupost en {over} ({days} dies restants).",
        analytics_insight_empty: "Registra les teves despeses del cicle per calcular la projecció diària d'estalvi.",
        chart_modal_donut_title: "Distribució Detallada de Despeses",
        chart_modal_donut_sub: "Toca qualsevol sector o fila per destacar la categoria · {month}",
        chart_modal_history_title: "Històric Apilat i Estalvi (6 Mesos)",
        chart_modal_history_sub: "Toca una columna o un mes per consultar el desglossament complet",
        chart_modal_savings_title: "Evolució de l'Estalvi",
        chart_modal_savings_sub: "Consulta el creixement acumulat o l'estalvi aconseguit cada mes",
        sav_mode_accumulated: "Acumulat",
        sav_mode_monthly: "Mensual",
        sav_stat_total: "Total acumulat",
        sav_stat_avg: "Mitjana mensual",
        sav_stat_projected: "Previst mes actual",
        sav_stat_best: "Millor mes",
        history_hide_details: "Amagar detalls",
        drawer_cycle_day_fmt: "Dia {day}",
        drawer_sec_appearance: "APARENÇA",
        drawer_sec_budget: "PRESSUPOST",
        drawer_sec_system: "DADES I SISTEMA",
        drawer_group_appearance: "APARENÇA",
        drawer_group_budget: "PRESSUPOST",
        drawer_group_system: "DADES I SISTEMA",
        drawer_theme_visual: "Tema visual",
        drawer_budget_cycle: "Pressupost i cicle",
        drawer_cats_limits: "Categories i límits",
        drawer_export_backup: "Exportar dades / Còpia",
        drawer_security_note: "Les teves dades es guarden 100% en local al teu dispositiu.",
        kpi_savings_tap_hint: "Toca per veure l'evolució de l'estalvi",
        advisor_kicker: "CONSELLS INTEL·LIGENTS",
        advisor_subtitle: "Recomanacions estadístiques basades en el teu historial real",
        drawer_row_theme: "Tema visual",
        drawer_row_lang: "Idioma",
        drawer_row_privacy: "Mode privacitat",
        drawer_row_budget: "Pressupost i cicle",
        drawer_row_cats: "Categories i límits",
        drawer_row_profile: "Perfil d'usuari",
        drawer_row_notifs: "Notificacions i alertes",
        drawer_row_backup: "Exportar dades / Còpia",
        drawer_menu_style: "Estil de menús",
        drawer_menu_tone: "Estil de menús",
        menu_tone_dark: "Fosc",
        menu_tone_light: "Clar",
        menu_tone_auto: "Auto",
        glyph_tab_icons: "Icones",
        glyph_tab_emojis: "Emojis",
        drawer_bug_report: "Errors i idees",
        bug_report_title: "Errors i idees",
        bug_report_subtitle: "Explica'ns qualsevol error o idea de millora per fer l'app encara millor.",
        bug_type_label: "Què vols enviar?",
        bug_type_idea: "Idea / Millora",
        bug_type_visual: "Visual / Disseny",
        bug_type_calc: "Càlculs",
        bug_type_action: "Botó / Acció",
        bug_type_other: "Altre",
        bug_desc_label: "Detalls (breu)",
        bug_desc_ph: "Descriu breument l'error o la pantalla on ha aparegut...",
        bug_desc_idea_ph: "Explica'ns breument la teva idea o millora...",
        bug_tech_label: "Incloure dades tècniques (tema, idioma, versió — cap dada financera)",
        bug_send_btn: "Enviar avís",
        bug_sending_btn: "Enviant...",
        bug_sent_title: "Gràcies! Avís enviat.",
        bug_sent_desc: "Hem rebut el teu missatge correctament. Moltes gràcies per ajudar a millorar l'app!",
        bug_offline_msg: "No s'ha pogut enviar directament ara mateix. Pots enviar-lo en un toc o copiar l'avís:",
        bug_activation_msg: "L'enviament automàtic requereix activació o connexió web. Usa una de les opcions ràpides de sota:",
        bug_local_mode_msg: "Estàs obrint l'app en mode arxiu local. Envia l'informe en un toc o copia'l al porta-retalls:",
        bug_fallback_mailto: "Obrir correu pre-emplenat",
        bug_fallback_copy: "Copiar informe",
        bug_copied_toast: "Informe copiat al porta-retalls!",
        wrapped_total_spent: "Total Gastat",
        wrapped_savings_rate: "Taxa d'Estalvi",
        wrapped_total_spent_label: "Total Gastat",
        wrapped_savings_rate_label: "Taxa d'Estalvi",
        drawer_news: "Novetats i avisos",
        news_modal_title: "Novetats i avisos",
        news_btn_refresh: "Comprovar",
        news_btn_close: "Entesos",
        news_empty: "Ara mateix no hi ha cap avís nou. Quan hi hagi actualitzacions o nous temes, els veuràs aquí.",
        news_checking: "Comprovant novetats...",
        news_offline: "Sense connexió. Es mostren els darrers avisos desats.",
        news_type_actualitzacio: "Actualització",
        news_type_tema: "Nou Tema",
        news_type_avis: "Avís",
        news_type_novetat: "Novetat",
        sw_update_title: "Nova versió disponible",
        sw_update_desc: "Desa una còpia per seguretat abans d'aplicar les millores.",
        sw_update_btn: "Actualitzar",
        sw_update_backup_btn: "Còpia",
        notif_consent_title: "Activar notificacions?",
        notif_consent_desc: "T'avisarem dels resums mensuals, límits de categoria i recordatoris d'activitat. Pots canviar-ho sempre que vulguis a Configuració.",
        notif_consent_allow: "Permetre notificacions",
        notif_consent_deny: "No permetre",
        onb_notif_choice_title: "Permís de notificacions",
        onb_notif_choice_desc: "Tria si vols rebre avisos intel·ligents al dispositiu. Ho podràs canviar sempre a Configuració.",
        onb_notif_choice_error: "Tria si vols permetre o no les notificacions per continuar.",
        cat_uncategorized_name: "Sense categoria",
        cat_uncategorized_pill: "Sense categoria (puntual)",
        cfg_backup_reminder_toggle: "Avís automàtic de còpia de seguretat (cada 30 dies)",
        backup_rem_title: "Recordatori de còpia de seguretat",
        backup_rem_msg: "Fa {days} dies de la teva última còpia de seguretat. Desa un arxiu JSON per mantenir totes les teves dades sempre protegides.",
        backup_rem_btn: "Desar còpia ara",
        adv_date_tip: "Consell: registra cada despesa en la seva data real perquè els patrons i diagnòstics siguin el màxim de precisos.",
        adv_patterns_title: "Els teus Patrons",
        adv_pat_badge_alert: "Atenció",
        adv_pat_badge_info: "Informatiu",
        adv_pat_badge_positive: "Bona ratxa",
        adv_pat_ant_title: "Costos formiga detectats",
        adv_pat_ant_desc: "Has acumulat {count} petites despeses (≤ 10 €) que sumen {total}. Reduir-ne un parell per setmana et donaria marge extra.",
        adv_pat_seasonal_title: "Despesa irregular o per temporades ({cat})",
        adv_pat_seasonal_desc: "Aquesta categoria alterna mesos alts ({max}) i mesos baixos ({min}). És un comportament normal per temporades: valora-la millor amb la mitjana de 3 mesos ({mean}) sense alarmar-te.",
        adv_pat_weekend_title: "Patró de cap de setmana",
        adv_pat_weekend_desc: "El {pct}% de les teves despeses habituals es concentren entre divendres i diumenge. Dada purament informativa sobre el teu ritme setmanal.",
        adv_pat_early_title: "Concentració a l'inici del cicle",
        adv_pat_early_desc: "El {pct}% de la despesa mensual es concentra en els primers 10 dies del cicle. Reservar marge per a la segona quinzena ajuda a mantenir estabilitat.",
        adv_pat_fixed_title: "Pes dels costos fixos / periòdics",
        adv_pat_fixed_desc: "Les teves quotes i subscripcions periòdiques representen el {pct}% ({amount}) del teu pressupost base mensual.",
        adv_pat_streak_title: "Ratxa d'estalvi positiu",
        adv_pat_streak_desc: "Portes {months} mesos tancats consecutius estalviant en positiu. Gran constància financera!",
        adv_goal_proj_title: "Projecció de Meta",
        adv_goal_proj_text: "Si estalvies {extra} més els pròxims 3 mesos, t'acostaràs a «{goal}» aproximadament {months} mes(os) abans.",
        adv_fb_title: "T'ha estat útil aquest diagnòstic?",
        adv_fb_useful: "Útil",
        adv_fb_inaccurate: "Poc acurat",
        adv_fb_note_ph: "Comentari breu opcional...",
        adv_fb_send: "Enviar",
        adv_fb_thanks: "Gràcies! La teva opinió ens ajuda a millorar els consells.",
        adv_card_fb_q: "T'ha estat útil?",
        adv_card_fb_thanks_short: "Gràcies per la valoració ✓",
        adv_pat_window_pill: "Base de {n} mesos",
        adv_pat_drift_title: "Tendència a l'alça: {cat}",
        adv_pat_drift_desc: "Aquesta categoria ha pujat {months} mesos seguits (de {first} a {last}). Convé revisar si el nou ritme encaixa.",
        adv_pat_outlier_title: "Compra puntual destacada ({cat})",
        adv_pat_outlier_desc: "Una sola despesa de {amount} representa el {pct}% del mes en {cat}; és un pic puntual, no un mal hàbit diari.",
        home_uncat_title: "Sense categoria (Puntuals)",
        home_uncat_sub: "{count} moviments puntuals aquest mes",
        home_uncat_tap_hint: "Veure a Moviments →",
        annual_btn_title: "Resum Anual (Wrapped)",
        annual_btn_sub: "Màxims, mínims, gràfiques i comparació d'anys",
        annual_modal_title: "Resum Anual",
        annual_yoy_title: "Comparació respecte al {prevYear}",
        annual_yoy_none: "Quan tinguis dades de més d'un any, aquí veuràs la comparació any contra any.",
        annual_kpi_income: "Total Ingressat",
        annual_kpi_spent: "Total Gastat",
        annual_kpi_saved: "Total Estalviat",
        annual_kpi_rate: "Taxa d'Estalvi",
        annual_kpi_max: "Mes Màxim",
        annual_kpi_min: "Mes Mínim",
        annual_chart_title: "Evolució dels 12 Mesos",
        annual_chart_avg: "Mitjana: {avg}/mes",
        annual_cats_title: "Rànquing Anual de Categories",
        annual_cats_empty: "Encara no hi ha despeses registrades aquest any.",
        annual_hl_title: "Fites i Patrons de l'Any",
        annual_hl_streak: "Millor ratxa positiva",
        annual_hl_txs: "Moviments registrats",
        annual_hl_goals: "Metes completades",
        annual_hl_ants: "Costos formiga (≤ 10 €)",
        btn_send_to_month: "Enviar al mes",
        s2m_title: "Enviar estalvis al mes",
        s2m_avail: "Estalvi lliure disponible per transferir: {avail}",
        s2m_amount_label: "Import a transferir (€)",
        s2m_confirm_btn: "Transferir al mes",
        s2m_err_invalid: "Introdueix un import vàlid superior a 0 €.",
        s2m_err_over: "No tens prou estalvi lliure (disponible: {avail}).",
        s2m_done_title: "Transferència completada",
        s2m_done_msg: "S'han enviat {amount} dels estalvis lliures al pressupost disponible d'aquest mes.",
        btn_close: "Tancar",
        drawer_tutorial: "Tutorial interactiu",
        tut_btn_skip: "Ometre",
        tut_btn_prev: "Enrere",
        tut_btn_next: "Següent →",
        tut_btn_start: "Començar!",
        tut_closed_reminder: "Pots tornar a veure el tutorial sempre que vulguis a Configuració → Tutorial interactiu.",
        tut_s1_title: "Inici, Barra Superior i Targeta Principal",
        tut_s1_desc: "Controla tot el teu mes d'un sol cop d'ull des de la pantalla principal.",
        tut_s1_b1: "La targeta principal mostra el disponible del mes, el % consumit i els costos previstos.",
        tut_s1_b2: "Prem «+ Ingrés puntual» per sumar diners extra, o l'ull 👁 per ocultar xifres.",
        tut_s1_b3: "Des de la barra superior canvies de mes, obres Especials (🎁/⚡) o el menú.",
        tut_s2_title: "Afegir cost (+): Import i Calculadora",
        tut_s2_desc: "El botó central + integra calculadora i dreceres per apuntar en segons.",
        tut_s2_b1: "Calculadora integrada: escriu operacions com 12,5+4 directament a l'import.",
        tut_s2_b2: "Usa els xips ràpids per omplir el concepte en un toc.",
        tut_s2_b3: "Ajusta la data real de la compra per tenir gràfiques i consells precisos.",
        tut_s3_title: "Afegir cost (+): Categories o Sense categoria",
        tut_s3_desc: "Classifica cada despesa o apunta un pagament puntual sense complicacions.",
        tut_s3_b1: "Tria qualsevol categoria del teu pressupost mensual amb un toc.",
        tut_s3_b2: "Si és un cost puntual que no encaixa enlloc, tria «Sense categoria (puntual)».",
        tut_s3_b3: "També pots vincular una compra directament a una Meta d'Estalvi.",
        tut_s4_title: "Afegir cost (+): Compartit / Bizum",
        tut_s4_desc: "Avances diners d'un sopar o compra compartida? No distorsionis el teu pressupost.",
        tut_s4_b1: "Activa l'opció Compartit / Bizum en crear la despesa.",
        tut_s4_b2: "L'app marca el moviment com a pendent de cobrament.",
        tut_s4_b3: "Quan et facin el Bizum, liquida l'import tornat i el teu pressupost es reajusta sol.",
        tut_s5_title: "Categories del Mes i Personalització",
        tut_s5_desc: "Cada categoria et calcula quant pots gastar cada dia fins a final de cicle.",
        tut_s5_b1: "Consulta el marge diari (€/dia) i alterna entre vista Llista o Graella.",
        tut_s5_b2: "Toca qualsevol categoria per veure'n els moviments i afegir-hi despeses.",
        tut_s5_b3: "Prem «Personalitzar» per crear categories, triar icones/emojis i ajustar límits.",
        tut_s6_title: "Estalvis Acumulats (Cara Posterior)",
        tut_s6_desc: "Has girat la targeta en 3D! Aquí veus tot el teu estalvi acumulat.",
        tut_s6_b1: "Consulta el saldo total estalviat i quant queda lliure sense assignar.",
        tut_s6_b2: "Revisa l'estalvi previst per al tancament del mes actual.",
        tut_s6_b3: "Torna a tocar la targeta quan vulguis per tornar al pressupost mensual.",
        tut_s7_title: "Metes i Sub-guardioles d'Estalvi",
        tut_s7_desc: "Separa els teus estalvis per objectius reals i segueix-ne el progrés.",
        tut_s7_b1: "Crea metes (viatges, fons d'emergència, cotxe...) amb icona i color propis.",
        tut_s7_b2: "Usa «+ Aportar» per moure diners entre l'estalvi lliure i cada meta.",
        tut_s7_b3: "Configura un % automàtic perquè s'omplin soles a final de mes.",
        tut_s8_title: "Moviments: Editar, Repetir i Bizums",
        tut_s8_desc: "Modifica o repeteix qualsevol pagament en segons des de l'historial.",
        tut_s8_b1: "Toca qualsevol fila per editar l'import, la categoria o eliminar-la.",
        tut_s8_b2: "Prem «Repetir» per duplicar una compra habitual amb la data d'avui en 1 toc.",
        tut_s8_b3: "Liquida els Bizums pendents directament des de la llista.",
        tut_s9_title: "Moviments: Cerca, Filtres i Calendari",
        tut_s9_desc: "Troba qualsevol despesa i visualitza el teu ritme dia a dia.",
        tut_s9_b1: "Filtra per text, tipus de moviment, categories, etiquetes o període.",
        tut_s9_b2: "Canvia a la vista Calendari per veure en quins dies gastes més.",
        tut_s9_b3: "Anota les compres en la seva data real per aprofitar al màxim el calendari.",
        tut_s10_title: "Gràfiques: Filtres i Estalvi Acumulat",
        tut_s10_desc: "Analitza el teu progrés amb filtres en temps real i gràfiques ampliables.",
        tut_s10_b1: "Filtra tota la pantalla per Global, Fixos, Variables o Altres.",
        tut_s10_b2: "Toca la targeta d'Estalvi Acumulat per obrir la gràfica flotant detallada.",
        tut_s10_b3: "Consulta la mitjana diària real i la projecció de final de mes.",
        tut_s11_title: "Gràfiques: Donut, Ritme i Evolució 6M",
        tut_s11_desc: "Descobreix on van els diners i compara els darrers 6 mesos.",
        tut_s11_b1: "Toca el Donut per veure el detall complet per categoria i percentatges.",
        tut_s11_b2: "La barra de ritme compara el teu consum amb el dia actual del cicle.",
        tut_s11_b3: "Toca les barres de 6 mesos per comparar mes a mes i tendència.",
        tut_s12_title: "Especials: Guardiola de Regals",
        tut_s12_desc: "Un espai separat per als diners que et regalen en aniversaris o festes.",
        tut_s12_b1: "Aquest saldo és persistent: no es reinicia mai quan tanca el mes.",
        tut_s12_b2: "Gastar des de la Bossa de Regals no resta del teu pressupost mensual.",
        tut_s13_title: "Especials: No Regulars i Sense Categoria",
        tut_s13_desc: "Anota despeses extraordinàries sense distorsionar el teu mes habitual.",
        tut_s13_b1: "Registra «No Regulars Previstos» (fins i tot com a pendents) o «Imprevistos».",
        tut_s13_b2: "Pots deixar-los «Sense categoria (puntual)» i decidir si resten del mes o d'estalvis.",
        tut_s14_title: "Consells: Els teus Patrons i Metes",
        tut_s14_desc: "Diagnòstic intel·ligent basat en el teu historial real de despeses.",
        tut_s14_b1: "Detecta costos formiga, pics de temporada (sense alarmar) i patrons de cap de setmana.",
        tut_s14_b2: "Inclou projeccions suaus per acostar-te abans a les teves Metes d'Estalvi.",
        tut_s15_title: "Consells: Opinió i Dates Reals",
        tut_s15_desc: "Ajuda'ns a afinar els consells i mantén les dades sempre fiables.",
        tut_s15_b1: "Valora cada consell o patró com a Útil o Poc acurat i afegeix un comentari breu si cal.",
        tut_s15_b2: "Recorda apuntar cada despesa en el seu dia real per obtenir patrons exactes.",
        tut_clip_uncat: "Sense categoria (puntual)",
        tut_clip_friend_owes: "Pendent Bizum · 18,00 €",
        tut_clip_ant: "Costos formiga",
        tut_clip_weekend: "Cap de setmana",
        tut_clip_alert: "Atenció",
        tut_clip_info: "Info",
        tut_clip_fb_note: "Comentari opcional...",
        tut_clip_expense: "Despesa",
        tut_clip_bizum: "Bizum / Compartit",
        tut_clip_goal_trip: "Viatge",
        tut_clip_add_goal: "+ Aportar",
        tut_clip_gifts: "Guardiola Regals",
        tut_clip_unexpected: "Imprevistos",
        tut_clip_apply_limit: "Aplicar límit →",
        tut_clip_potential: "Estalvi potencial",
        tut_clip_budget: "Pressupost",
        tut_clip_goals: "Metes",
        tut_clip_new_tx: "Nou Moviment",
        tut_clip_savings: "Estalvi Acumulat",
        tut_clip_themes: "9 Temes",
        tut_clip_daily: "18,50 €/dia",
        tut_clip_custom: "Personalitzar",
        tut_clip_list: "Llista",
        tut_clip_grid: "Graella",
        tut_clip_privacy: "Mode Privacitat",
        tut_clip_auto_month: "Automàtic cada mes",
        tut_clip_rent: "Lloguer",
        tut_clip_gym: "Gimnàs",
        tut_clip_stream: "Streaming",
        tut_clip_backup: "Còpia JSON",
        tut_clip_news: "Novetats",
        tut_clip_ideas: "Idees",
        bug_empty_err: "Escriu una breu descripció abans d'enviar l'avís.",
        onb_periodic_title: "Costos Periòdics / Subscripcions fixes",
        onb_periodic_desc: "Opcional: afegeix quotes o subscripcions mensuals (gimnàs, plataformes, lloguer...) i es restaran automàticament.",
        onb_periodic_empty: "Encara no has afegit cap cost periòdic. Pots afegir-ne ara o més endavant.",
        btn_onb_add_periodic: "+ Afegir Cost Periòdic",
        cfg_ambient_section_title: "2. Efectes Ambientals",
        btn_close_month_dev: "Tancar mes",
        btn_repeat: "Repetir",
        btn_repeat_movement: "Repetir",
        modal_repeat_expense_title: "Repetir Moviment",
        repeat_closed_month_notice: "Còpia d'un mes tancat ({oldMonth}): s'ha assignat la data {newDate}. Revisa-ho i desa quan vulguis.",
        repeat_draft_notice: "Còpia preparada amb data {newDate}. Revisa els detalls i prem Desar.",
        tl_src_budget: "Pressupost",
        tl_src_gifts: "Regals",
        tl_src_savings: "Estalvis",
        tl_src_goal: "Meta",
        cat_preview_label: "Previsualització",
        cat_preview_placeholder: "Nova categoria",
        drawer_trust_title: "Dades 100% locals i privades",
        drawer_trust_desc: "Tot es guarda exclusivament al teu dispositiu sense servidors externs.",
        tl_title: "Moviments",
        tl_subtitle: "Registre complet d'activitat",
        tl_type_all: "Tots",
        tl_type_expense: "Despeses",
        tl_type_income: "Ingressos",
        tl_today_label: "AVUI",
        tl_yesterday_label: "AHIR",
        adv_kicker: "CONSELLS INTEL·LIGENTS",
        adv_title_short: "Consells Financers",
        adv_subtitle: "Recomanacions estadístiques basades en el teu historial real",
        adv_pill_red: "Crític",
        adv_pill_amber: "Atenció",
        adv_pill_green: "Òptim",
        adv_potential_short: "Potencial d'estalvi",
        adv_months_pill: "{n} mesos",
        adv_footer_note: "Diagnòstic calculat localment a partir dels teus cicles mensuals tancats.",
        exp_amount_kicker: "IMPORT DEL REGISTRE",
        label_amount_register: "IMPORT DEL REGISTRE",
        adv_potential_title: "POTENCIAL D'ESTALVI MENSUAL",
        adv_potential_desc: "Basat en els últims {n} mesos tancats · Ajusta els límits recomanats en un toc",
        adv_potential_optimal: "Equilibrat",
        adv_sem_label_red: "ALERTA DE LÍMIT",
        adv_sem_label_amber: "OPORTUNITAT D'AJUST",
        adv_sem_label_green: "ESTAT SALUDABLE",
        cfg_manage_categories: "Categories i Costos Periòdics",
        cfg_manage_categories_sub: "Ordena àmbits, colors i subscripcions fixes",
        cfg_monthly_params: "Pressupost, Cicle i Estalvis",
        cfg_monthly_params_sub: "Ingrés base, dia de cobrament i mode prova",
        cfg_notifications: "Notificacions i Recordatoris",
        cfg_notifications_sub: "Alertes de pressupost, inactivitat i horaris",
        cfg_user_only: "Perfil d'Usuari",
        cfg_user_only_sub: "Nom, cognoms i data de naixement",
        cfg_backup_only: "Còpies de Seguretat i Dades",
        cfg_backup_only_sub: "Exportar o importar còpia, Excel i reinici",
        modal_add_expense_title: "Registrar Moviment",
        ph_expense_amount: "0.00 o 12+5",
        ph_expense_note: "Toca un suggeriment o escriu...",
        ph_expense_tag: "#ViatgeNadal, #Aniversari...",
        ph_detail_tx_search: "Cerca per concepte, #etiqueta o import...",
        label_payment_source: "D'on surten aquests diners?",
        label_select_category: "Categoria",
        label_deduct_from: "Origen del descompte",
        deduct_from_month: "Del marge disponible d'aquest mes",
        deduct_from_savings: "Dels Estalvis Acumulats",
        label_planned_pending: "Anotar com a Pendent d'executar aquest mes",
        label_concept: "Concepte",
        label_event_tag: "Etiqueta d'esdeveniment (Opcional, ex: #ViatgeNadal)",
        label_date: "Data",
        label_time: "Hora",
        label_shared_expense: "Cost compartit / Bizum pendent",
        btn_delete: "Esborrar",
        btn_save_movement: "Desar Moviment",
        detail_periodic_default_info: "La barra avança segons els dies programats de cada subscripció dins del cicle.",
        periodic_scheduled_list: "Subscripcions i Costos Periòdics Mensuals:",
        category_movements_month: "Moviments registrats en aquest cicle:",
        btn_add_cost_here: "+ Afegir despesa aquí",
        modal_extra_income_title: "Ingrés Puntual del Mes",
        modal_extra_income_desc: "Incrementa el pressupost només per a aquest mes, reparteix-lo proporcionalment o envia'l directe als estalvis.",
        label_extra_destination: "Destinació de l'ingrés",
        btn_apply_this_month: "Aplicar",
        settings_title: "Configuració",
        smart_alert_default_title: "Informació",
        btn_ok: "Entesos",
        wrapped_badge: "RESUM MENSUAL WRAPPED",
        wrapped_month_badge_fmt: "RESUM MENSUAL WRAPPED · {month}",
        wrapped_title: "Mes Completat!",
        wrapped_subtitle: "Total sumat a la teva guardiola d'Estalvis Acumulats:",
        btn_close_wrapped: "Començar el nou mes",
        wrapped_goals_dist_title: "REPARTIMENT AUTOMÀTIC A METES",
        remaining_label: "Queden",
        of_label: "de",
        spent_label: "Gastat",
        empty_cat_title: "Pressupost intacte",
        empty_cat_desc: "Encara no has registrat cap despesa en aquesta categoria en aquest cicle.",
        shared_badge: "Bizum pendent",
        btn_settle_shared: "Liquidar",
        pending_badge: "Pendent",
        btn_execute_pending: "Executar",
        wrapped_best_cat_label: "CATEGORIA MÉS EFICIENT DEL MES",
        err_only_emoji: "Cal introduir una única emoticona (cap lletra ni número).",
        backup_import_success_title: "Còpia de seguretat restaurada",
        backup_import_success_msg: "S'han importat totes les teves dades, categories i metes correctament.",
        backup_import_error_title: "Còpia no vàlida",
        backup_import_error_msg: "El fitxer seleccionat no correspon a una còpia de seguretat compatible.",
        backup_filename_prefix: "copia_seguretat_finances",
        csv_filename_prefix: "moviments_finances",
        cat_food_name: "Menjar",
        cat_trans_name: "Transport",
        cat_leis_name: "Oci",
        cat_cloth_name: "Roba i Personal",
        cat_per_name: "Costos Periòdics",
        default_cat_fallback: "Categoria",
        default_periodic_fallback: "Cost periòdic",
        bday_alert_title: "Per molts anys, {name}!",
        bday_alert_msg: "Si avui reps diners d'aniversari, els pots desar directament a la teva Bossa de Regals independent.",
        bday_quick_gift_btn: "+ Afegir Diners de Regal",
        inact_alert_title: "Recordatori d'activitat",
        inact_alert_msg: "Fa {days} dies que no registres cap moviment. No has tingut cap despesa o tens algun pagament pendent d'anotar?",
        per_empty_title: "Cap cost periòdic programat",
        per_empty_desc: "Afegeix aquí les teves subscripcions o pagaments fixos mensuals (gimnàs, plataformes, quotes) indicant quin dia del mes es cobren.",
        per_badge_charged: "Cobrat",
        per_badge_scheduled: "Programat",
        per_day_label: "Dia {day} ({occ}) · {status}",
        per_repeats_each_cycle: "Es repeteix cada cicle el dia {day}",
        btn_edit_title: "Editar",
        btn_delete_title: "Esborrar",
        drag_to_sort_title: "Arrossega per ordenar",
        drag_title: "Arrossega",
        month_sel_title: "Seleccionar Cicle Mensual",
        month_sel_desc: "Toca qualsevol mes per consultar-ne els moviments, el cronograma i les gràfiques:",
        month_badge_current: "Actual",
        month_badge_closed: "Tancat",
        month_cycle_prefix: "Cicle: {range}",
        month_spent_label: "Gastat:",
        month_saved_label: "Estalvi:",
        del_cat_step2_title: "Estàs segur? Confirmació final",
        del_cat_explain_empty: "Estàs a punt d'eliminar definitivament la categoria <strong>{cat}</strong>. Actualment no té cap despesa registrada, de manera que cap moviment es veurà afectat.",
        del_cat_explain_move: "Estàs a punt d'eliminar la categoria <strong>{cat}</strong>.<br/><br/>Els seus <strong>{count} moviment(s)</strong> (per un valor total de <strong>{amount}</strong>) es traspassaran automàticament a la categoria <strong>{target}</strong>.",
        del_cat_explain_wipe: "Estàs a punt d'eliminar la categoria <strong>{cat}</strong> i d'<strong>esborrar definitivament els seus {count} moviment(s)</strong> ({amount}).",
        del_cat_cancel_hint: "Si tanques aquesta finestra o prems Cancel·lar, no es farà cap canvi.",
        btn_cancel: "Cancel·lar",
        btn_confirm_delete: "Sí, esborrar",
        del_cat_step1_title: "Esborrar {cat} (Pas 1 de 2)",
        del_cat_step1_desc: "Aquesta categoria conté <strong>{count} moviment(s)</strong> per un total de <strong>{amount}</strong>. Selecciona què vols fer abans de confirmar:",
        del_cat_reassign_label: "Traspassar les despeses a la categoria:",
        btn_del_cat_move: "Continuar amb el traspàs →",
        btn_del_cat_wipe: "Esborrar també els {count} moviments →",
        btn_del_cat_keep: "Cancel·lar i mantenir la categoria",
        goals_empty_title: "Encara no tens cap Meta d'Estalvi",
        goals_empty_desc: "Crea sub-guardioles per als teus objectius (ex: Viatge Nadal 300 €, Fons d'Emergència, Cotxe...) i personalitza'n el color o sincronitza-les amb el teu tema.",
        btn_create_first_goal: "+ Crear la primera Meta",
        goal_reached_100: "Objectiu assolit al 100%!",
        goal_eta_auto: "Ritme auto ({pct}%): +{monthly}/mes · ~{months} mes(os)",
        goal_auto_contrib: "Aportació automàtica: {pct}% a final de mes",
        goal_manual_remaining: "Aportació manual · Falten {remaining}",
        goal_emergency_badge: "Emergència",
        goal_accumulated_label: "Acumulat:",
        goal_auto_month_label: "Auto mes:",
        btn_goal_move: "+ Moure €",
        btn_goal_spend: "Gastar d'aquí",
        btn_goal_manage: "Editar / Detall",
        goal_modal_edit_title: "Editar Meta d'Estalvi",
        goal_modal_new_title: "Nova Meta d'Estalvi",
        label_emoji: "Emoji",
        label_goal_name: "Nom de la meta / guardiola",
        ph_goal_name: "Ex: Viatge Nadal, Cotxe...",
        label_goal_target: "Objectiu total (€)",
        label_goal_autopct: "% Auto final mes (Màx {max}%)",
        label_goal_initial_alloc: "Assignar ara des del teu Estalvi Lliure (Disp: {free})",
        label_goal_auto_tag: "Etiqueta automàtica per a les compres d'aquesta meta",
        ph_goal_tag: "#ViatgeNadal",
        label_goal_emergency: "Marcar com a Fons d'Emergència (per a Imprevistos)",
        label_goal_color: "Color de la guardiola (Paleta del tema actiu o color lliure)",
        btn_more_colors: "+ Més colors",
        btn_save_goal: "Desar Meta d'Estalvi",
        goal_transfer_title: "Moure diners: {goal}",
        goal_transfer_free: "Estalvi Lliure disponible:",
        goal_transfer_current: "Saldo actual a la meta:",
        label_operation: "Operació",
        op_goal_in: "Posar diners de l'Estalvi Lliure a la Meta",
        op_goal_out: "Retornar diners de la Meta a l'Estalvi Lliure",
        label_amount_eur: "Import (€)",
        btn_apply_transfer: "Aplicar Traspàs",
        goal_detail_avail_spent: "Disponible: {avail} · Gastat històric: {spent}",
        btn_goal_edit_color: "Editar color i meta",
        btn_goal_finish: "Finalitzar i Liquidar",
        goal_detail_tx_list_title: "Despeses pagades amb aquesta meta ({tag}):",
        goal_detail_empty: "Encara no has pagat cap despesa amb aquesta meta.",
        btn_goal_add_expense: "+ Anotar despesa pagada amb {name}",
        goal_finished_title: "Meta finalitzada",
        goal_finished_msg: "El saldo sobrant ({amount}) ha quedat disponible al teu Estalvi Lliure.",
        tx_repeat_title: "Moviment repetit",
        tx_repeat_msg: "S'ha tornat a registrar \"{note}\" ({amount}) al cicle actual.",
        tx_fallback_name: "Moviment",
        tl_empty_title: "Cap moviment compleix aquests filtres",
        tl_empty_desc: "Prova de netejar els filtres acumulables o registra una nova despesa.",
        tx_type_gift_in: "Regal rebut",
        tx_type_gift_out: "Compra amb regals",
        tx_type_planned: "No regular previst",
        tx_type_unexpected: "Imprevist",
        tx_sub_gifts: "Bossa de Regals",
        tx_sub_specials: "No regular / Imprevist",
        goal_badge_prefix: "Meta: {name}",
        settled_badge_prefix: "Liquidat: -{amount}",
        btn_repeat_tx_title: "Repetir aquest moviment avui",
        cal_day_header: "Moviments del {dayMonth} ({weekday})",
        cal_day_empty: "Cap despesa ni ingrés registrat en aquest dia.",
        tx_special_label: "Especial",
        cat_mosaic_pending: "Pendent:",
        per_card_empty_sub: "Toca per afegir les teves subscripcions mensuals",
        per_card_due_sub: "{due} de {total} subscripcions assolides",
        cat_periodic_pending_cycle: "Pendent cicle:",
        cat_periodic_charged: "Cobrat:",
        cat_goal_spent_badge: "+{amount} meta",
        cat_daily_allowance: "Disponible per dia:",
        cat_per_day_suffix: "/dia",
        cat_days_left_suffix: "({days}d restants)",
        cat_mosaic_spent: "Gastat:",
        irr_card_title: "Costos No Regulars i Imprevistos del Mes",
        irr_card_sub: "{count} moviment(s) en aquest cicle · Toca per gestionar",
        irr_card_deducted_month: "Descomptat del mes:",
        irr_card_pending: "Pendent: {amount}",
        irr_card_from_savings: "D'estalvis: {amount}",
        goals_card_title: "Pagat amb Metes i Regals Aquest Mes",
        goals_card_sub: "No resta del disponible ordinari del mes · Toca per veure Metes",
        goals_card_from_goals: "De Metes d'Estalvi:",
        goals_card_from_gifts: "De Bossa de Regals:",
        gift_empty_list: "Encara no hi ha moviments a la Bossa de Regals.",
        irr_empty_list: "Cap cost no regular ni imprevist en aquest cicle ({month}).",
        irr_source_goal: "Meta {name}",
        irr_source_savings: "Estalvis",
        irr_source_month: "Mes actual",
        irr_origin_label: "Origen:",
        donut_seg_irr: "No regulars / Imprevistos",
        donut_seg_goals: "Pagat amb Metes",
        donut_seg_savings: "Pagat amb Estalvis",
        donut_seg_gifts: "Pagat amb Regals",
        donut_represents: "representa el",
        donut_center_all: "DESPESA REAL",
        donut_center_month: "TOTAL MES",
        pace_periodic_status: "Cobraments automàtics assolits en el cicle: {amount}",
        pace_over_limit: "Has superat el límit en +{amount}",
        pace_healthy_margin: "Ritme saludable · Marge disponible: {amount}",
        pace_above_pace: "Vas +{amount} per sobre del ritme teòric d'avui",
        pace_theoretical_point_title: "Punt teòric del cicle ({pct}%)",
        pace_remaining_label: "Restant:",
        history_spent_label: "Gastat:",
        history_goals_short: "metes",
        history_saved_label: "Estalvi:",
        history_breakdown_title: "Desglossament de {month}",
        history_empty_month: "Sense despeses registrades en aquest mes.",
        history_goals_row: "Pagat amb Metes d'Estalvi",
        exp_from_ordinary_month: "Del pressupost ordinari d'aquest mes",
        exp_goal_option: "Meta: {name} (Disp: {amount})",
        exp_edit_title: "Editar Moviment",
        exp_cover_with_goal: "Cobrir amb Meta: {name} ({amount})",
        exp_calc_result: "Resultat calculat: {amount}",
        exp_invalid_amount_title: "Import no vàlid",
        exp_invalid_amount_msg: "Introdueix un número positiu o una operació vàlida (per exemple: 14.50 + 3.20).",
        err_invalid_nonneg_expr: "Introdueix un import igual o superior a 0 o una operació vàlida (per exemple: 10+5).",
        exp_limit_exceeded_title: "Límit superat a {cat}",
        exp_limit_exceeded_msg: "Amb aquest moviment has assolit el {pct}% del pressupost mensual assignat a aquesta categoria.",
        exp_limit_warn_title: "Avís del {pct}% a {cat}",
        exp_limit_warn_msg: "Estàs a prop d'esgotar el pressupost mensual d'aquesta categoria. Queden {remaining}.",
        extra_opt_general: "Marge disponible general d'aquest mes",
        extra_opt_proportional: "Repartir proporcionalment entre les categories del mes",
        extra_opt_savings: "Enviar directament a Estalvis Acumulats Lliures",
        extra_opt_cat: "Assignar a {name}",
        detail_periodic_sub: "{due} cobrats avui {of} {total} ({pct}%)",
        detail_periodic_empty_info: "No cal configurar-ho a l'inici: afegeix, edita o elimina les teves subscripcions mensuals quan vulguis.",
        detail_periodic_active_info: "Dins del cicle actual ({range}): s'han assolit {due} de {total} subscripcions programades ({pct}% de la barra).",
        detail_spent_month_word: "del mes",
        detail_goal_spent_banner: "A més, has pagat <strong>{amount}</strong> en aquesta categoria amb <strong>Metes d'Estalvi</strong> (no descomptats del límit del mes).",
        detail_savings_spent_banner: "A més, has pagat <strong>{amount}</strong> en aquesta categoria des dels teus <strong>Estalvis Acumulats Lliures</strong> (no descomptats del límit del mes).",
        err_delete_savings_below_goals_msg: "No pots esborrar aquest ingrés d'estalvis perquè ja tens {goalsTotal} assignats a Metes d'Estalvi. Retira primer fons d'alguna meta.",
        extra_income_detail_msg: "Ingrés registrat de {amount} el {date} ({time}). Si vols corregir-lo, pots esborrar-lo i tornar-lo a registrar.",
        detail_search_empty_title: "Cap resultat per a la cerca",
        detail_search_empty_desc: "Prova amb una altra paraula o import.",
        cfg_sync_palette_title: "Canviar colors automàticament amb el tema",
        cfg_sync_palette_desc: "Si està actiu, en canviar de tema s'actualitzen els colors de les Categories i Guardioles.",
        cfg_themes_section_title: "1. Universos Temàtics",
        cfg_shapes_section_title: "2. Forma dels Botons i Partícules",
        cfg_btn_shape_label: "Forma dels botons",
        shape_squircle: "Squircle Modern",
        shape_pill: "Píndola Total",
        shape_sharp: "Tall Tècnic",
        cfg_card_style_label: "Relleu de les targetes",
        cstyle_glass: "Cristall (Glass)",
        cstyle_soft: "Relleu 3D",
        cstyle_bordered: "Vora Marcada",
        cfg_ambient_title: "Partícules ambientals en moviment",
        cfg_ambient_desc: "Neu, abelles, pètals, espurnes i estrelles.",
        cfg_cats_banner: "Arrossega les categories des dels punts per canviar-ne l'ordre. <strong>Costos Periòdics</strong> es manté sempre en l'última posició fixa.",
        cfg_periodic_sub_title: "Subscripcions dins de Costos Periòdics",
        btn_add_short: "+ Afegir",
        cfg_cat_fixed_badge: "Fix",
        cfg_cat_periodic_sub: "Sempre al final · Suma: {amount}",
        cfg_cat_per_month: "{amount} / mes",
        cfg_base_income_label: "Ingrés mensual base predeterminat (€)",
        cfg_acc_savings_label: "Estalvi Acumulat (€)",
        cfg_advisor_window_title: "Finestra d'anàlisi per a la pestanya Consells",
        cfg_advisor_window_desc: "Nombre de mesos tancats (mínim 3) per calcular la mitjana i la dispersió de cada categoria:",
        cfg_test_mode_title: "Mode Prova: Mostrar botó \"Tancar mes\"",
        cfg_test_mode_desc: "El tancament real és automàtic cada dia d'inici de cicle. Desactiva-ho quan no vulguis veure el botó de prova.",
        btn_save_params: "Desar Paràmetres",
        cfg_notif_monthly_title: "Resum mensual Wrapped d'estalvis",
        cfg_notif_monthly_desc: "Animació a final de cicle amb l'estalvi aconseguit.",
        cfg_notif_inact_title: "Recordatori per dies d'inactivitat",
        cfg_notif_inact_desc: "Avís si portes dies sense anotar moviments.",
        cfg_notif_budget_title: "Alertes en assolir el 90% o 100% d'una categoria",
        cfg_notif_budget_desc: "Avís immediat en registrar una despesa que esgota l'àmbit.",
        cfg_notif_days_label: "Dies inactiu per avís",
        cfg_notif_hour_label: "Hora preferida d'avís",
        btn_save_notifs: "Desar Notificacions",
        btn_save_profile: "Desar Informació del Perfil",
        cfg_backup_full_title: "Còpies de Seguretat Completes",
        cfg_backup_full_desc: "Desa una còpia de seguretat al teu dispositiu o carrega'n una d'existent. Compatible amb versions futures de l'aplicació.",
        cfg_export_reset_title: "Exportació Excel i Reinici",
        cfg_export_reset_desc: "Descarrega tots els moviments en format taula (.CSV) per obrir-los a Excel, o reinicia l'aplicació des de zero.",
        btn_export_csv: "Exportar Excel (.CSV)",
        btn_reset_data: "Reiniciar dades",
        reset_confirm_title: "Reiniciar totes les dades?",
        reset_confirm_msg: "Aquesta acció esborrarà les dades actuals del dispositiu i tornarà a l'assistent inicial.",
        btn_confirm_reset: "Sí, esborrar i reiniciar",
        csv_headers: "Data;Hora;Mes;Tipus;Categoria;Meta_Estalvi;Etiqueta;Concepte;Import_EUR;Estat",
        csv_status_pending: "Pendent",
        csv_status_shared: "Bizum Pendent",
        csv_status_done: "Completat",
        cat_modal_edit_title: "Editar Categoria",
        cat_modal_new_title: "Nova Categoria",
        label_cat_name: "Nom de la categoria",
        ph_cat_name: "Ex: Esport, Mascotes...",
        label_cat_limit: "Límit mensual assignat (€)",
        label_theme_palette: "Paleta de colors del tema actual",
        btn_save_cat: "Desar Categoria",
        per_modal_edit_title: "Editar Subscripció / Cost Periòdic",
        per_modal_new_title: "Nou Cost Periòdic Mensual",
        per_modal_desc: "Indica l'import i el dia del mes en què es cobra. La barra de Costos Periòdics s'omplirà automàticament quan arribi aquest dia dins del teu cicle.",
        label_per_name: "Nom de la subscripció o cost fix",
        ph_per_name: "Ex: Spotify, Gimnàs, Quota...",
        label_per_amount: "Import mensual (€)",
        label_per_day: "Dia del mes (1-31)",
        btn_save_per: "Desar Cost Periòdic",
        settle_modal_title: "Liquidar Cost Compartit / Bizum",
        settle_movement_label: "Moviment:",
        settle_pending_label: "Import pendent actual:",
        settle_already_label: "Ja liquidat anteriorment:",
        settle_initial_label: "Import inicial:",
        settle_returned_label: "Import retornat ara per Bizum / efectiu (€)",
        settle_keep_pending_label: "Queda encara algun altre Bizum pendent en aquesta compra?",
        btn_confirm_settle: "Confirmar Liquidació",
        adv_badge_over: "Prioritat Alta · Excés Recurrent",
        adv_reason_over_consec: "{count} mesos consecutius",
        adv_reason_over_total: "{count} dels últims {n} mesos",
        adv_reason_over: "T'has passat del pressupost de {budget} durant {when} (despeses: {history}; mitjana: {mean}). Et recomanem ajustar el límit a la teva despesa real o revisar quins pagaments disparen aquesta categoria.",
        adv_action_up: "Pujar límit a {limit}",
        adv_badge_irregular: "Prioritat Alta · Despesa Molt Irregular",
        adv_reason_irregular: "Tot i que la teva mitjana és de {mean} (pressupost: {budget}), hi ha molta diferència entre mesos ({history}, amb una oscil·lació de {range}). No és aconsellable baixar el pressupost a la mitjana perquè els mesos alts et quedaries curt: revisa aquests pics puntuals o anota les compres extraordinàries a l'apartat de 'No Regulars Previstos' per estabilitzar el mes.",
        adv_badge_down: "Optimització · Pots Baixar el Pressupost",
        adv_reason_down: "Els teus costos dels últims {n} mesos són molt regulars ({history}) i la teva mitjana real és de {mean}, força per sota dels {budget} assignats. Com que la despesa és estable, pots baixar el límit a {limit} i sumar +{save}/mes al teu estalvi previst.",
        adv_action_down: "Baixar límit a {limit}",
        adv_badge_ok: "Correcte · Pressupost Ben Ajustat",
        adv_reason_ok: "Bon control mensual: la teva mitjana dels últims {n} mesos és de {mean} ({history}), mantinguda de forma estable i ben alineada amb el teu pressupost actual de {budget}. No cal fer cap canvi.",
        adv_locked_badge: "Assistent Estadístic Financer",
        adv_locked_title: "Disponible a partir dels 3 mesos d'històric",
        adv_locked_desc: "Aquest apartat analitzarà els teus hàbits reals quan hagis completat un mínim de <strong>3 mesos</strong> per oferir-te consells fiables sense distorsions puntuals.",
        adv_locked_progress: "Progrés actual: {done} de 3 mesos tancats",
        adv_locked_how_title: "Com t'ajudarà aquest assistent?",
        adv_locked_li1: "<strong>Càlcul de mitjana i dispersió:</strong> Si gastes menys del pressupost de forma regular, t'aconsellarà baixar el límit a la mitjana per estalviar més.",
        adv_locked_li2: "<strong>Detecció d'irregularitats:</strong> Si tens mesos amb molta diferència, detectarà la volatilitat i t'avisarà per repartir millor els costos.",
        adv_locked_li3: "<strong>Prioritat per semàfor:</strong> Ordenarà les categories en Vermell (crítiques o irregulars), Taronja (optimitzables) i Verd (ben ajustades).",
        adv_active_badge: "Anàlisi activa · Últims {n} mesos tancats",
        adv_active_desc: "Diagnòstic ordenat per prioritat segons la mitjana i l'estabilitat mensual de cada categoria:",
        adv_current_limit: "Límit actual:",
        adv_mean_label: "Mitjana:",
        adv_minmax_label: "Mín/Màx:",
        adv_updated_title: "Paràmetre actualitzat",
        adv_updated_msg: "S'ha ajustat el límit mensual de {cat} a {limit}.",
        help_backup_title: "Còpia de Seguretat Compatible",
        help_backup_body: "Et permet exportar totes les teves dades i configuració a una còpia de seguretat i importar-la en qualsevol moment o en futures versions de l'app.",
        help_profile_title: "El teu Perfil i Aniversari",
        help_profile_body: "El teu nom personalitza l'aplicació i la teva data de naixement permet recordar-te el dia del teu aniversari que pots desar els regals a la Bossa de Regals.",
        help_base_income_title: "Pressupost Mensual Base",
        help_base_income_body: "És la quantitat de diners que tens disponible cada mes de manera fixa. La diferència entre aquest ingrés i els costos totals esperats del mes determina el teu Estalvi Previst.",
        help_cycle_day_title: "Cicle Personalitzat (Dia X a X-1)",
        help_cycle_day_body: "Si cobres un dia diferent de l'1 (ex. el dia 25), el teu cicle financer anirà exactament del dia 25 d'un mes al dia 24 del mes següent. El tancament automàtic i les barres s'adapten al teu cicle real.",
        help_initial_savings_title: "Estalvis acumulats inicials",
        help_initial_savings_body: "Si ja tens diners estalviats abans de començar a usar l'aplicació, indica'ls aquí perquè el teu comptador parteixi del teu estalvi real.",
        help_gift_wallet_title: "Bossa de Diners de Regals",
        help_gift_wallet_body: "És una guardiola independent per als diners que et regalen en aniversaris o Nadal. Aquest saldo MAI es reinicia a final de mes i gastar d'aquí no resta del teu pressupost mensual.",
        help_categories_onb_title: "Categories i Costos Periòdics",
        help_categories_onb_body: "Pots ordenar i ajustar els límits de les teves categories habituals. La categoria 'Costos Periòdics' se situa sempre al final i hi podràs anar afegint subscripcions quan ho necessitis.",
        help_notifications_title: "Notificacions i Instal·lació PWA",
        help_notifications_body: "Activa els avisos per rebre recordatoris d'activitat, alertes de pressupost i el resum Wrapped. També pots instal·lar l'app per fer-la servir offline a pantalla completa.",
        help_periodic_costs_title: "Funcionament de Costos Periòdics",
        help_periodic_costs_body: "Són pagaments fixos programats per a un dia concret del mes (gimnàs, plataformes, quotes). La barra d'aquesta targeta s'omple automàticament a mesura que passen els dies del teu cicle en què estan programades les subscripcions.",
        help_irregular_costs_title: "Costos No Regulars i Imprevistos",
        help_irregular_costs_body: "Serveix per anotar pagaments fora de la rutina: 'No Regulars Previstos' (matrícula, viatge, ITV, que pots deixar com a pendents a principi de mes) o 'Imprevistos' (avaries, urgències).",
        help_shared_cost_title: "Cost Compartit / Bizum Pendent",
        help_shared_cost_body: "Activa-ho quan avancis diners d'un sopar o compra compartida. Quan et facin el Bizum podràs prémer 'Liquidar' per descomptar la part que t'han tornat.",
        help_advisor_title: "Assistent Estadístic de Consells (Mínim 3 Mesos)",
        help_advisor_body: "Un cop tens almenys 3 mesos d'històric, analitza la mitjana i la dispersió de les teves despeses. Si gastes menys de manera estable t'aconsella baixar el límit; si tens mesos molt irregulars t'avisa per repartir millor les despeses, ordenat pel sistema del semàfor.",
        help_savings_goals_title: "Metes i Sub-guardioles d'Estalvi",
        help_savings_goals_body: "Et permet repartir el teu Estalvi Acumulat en objectius concrets (ex. Viatge Nadal: 300 €). Pots canviar el color de cada guardiola o sincronitzar-la amb el tema actiu, i gastar-ne diners sense restar del teu pressupost mensual.",
        confirm_delete_tx_title: "Esborrar moviment?",
        confirm_delete_tx_msg: "Aquest moviment s'eliminarà i s'actualitzaran els saldos del cicle.",
        confirm_delete_per_title: "Eliminar cost periòdic?",
        confirm_delete_per_msg: "S'eliminarà la subscripció periòdica i el seu càrrec del cicle actual.",
        confirm_finish_goal_title: "Finalitzar aquesta meta?",
        confirm_finish_goal_msg: "La meta '{name}' s'eliminarà i els {amount} assignats tornaran als teus estalvis lliures.",
        btn_confirm_finish: "Sí, finalitzar",
        closed_cycle_guard_title: "Cicle ja tancat",
        closed_cycle_guard_msg: "Aquest mes ja està tancat i consolidat als estalvis acumulats. Només es pot consultar en mode històric.",
        cfg_savings_below_goals_title: "Estalvi inferior a les metes",
        cfg_savings_below_goals_msg: "Els Estalvis Acumulats Totals no poden ser inferiors al total assignat a les teves metes ({goalsTotal}).",
        err_overdraft_title: "Saldo insuficient",
        err_gift_overdraft_msg: "No pots gastar més del saldo disponible a la Bossa de Regals ({avail}).",
        err_goal_overdraft_msg: "L'import supera el saldo disponible a la guardiola seleccionada ({avail}).",
        err_savings_overdraft_msg: "L'import supera els teus Estalvis Acumulats lliures ({avail}).",
        donut_empty_label: "Sense despeses"
    },
    es: {
        app_title: "Finanzas y Ahorros",
        aria_help: "Ayuda",
        aria_menu_settings: "Menú y Ajustes",
        aria_specials: "Especiales",
        aria_privacy: "Privacidad",
        aria_add_movement: "Añadir movimiento",
        aria_close: "Cerrar",
        title_month_selector: "Cambiar o consultar mes",
        title_specials_btn: "Especiales: Bolsa de Regalos y Costes No Regulares / Imprevistos",
        title_privacy_mode: "Modo Privacidad",
        title_layout_list: "Vista Lista",
        title_layout_mosaic: "Vista Mosaico (2 por fila con contorno de progreso)",
        title_delete_movement: "Eliminar este movimiento",
        default_user_name: "Usuario",
        onb_step1_title: "Bienvenido/a",
        onb_step1_desc: "Selecciona el idioma y la estética visual de tu aplicación.",
        label_language: "Idioma",
        label_theme_mode: "Estilo visual",
        theme_winter_short: "Invierno Polar",
        theme_bees_short: "Colmena",
        theme_spring_short: "Primavera",
        theme_roses_short: "Campo de Rosas",
        theme_summer_short: "Verano Mar",
        theme_autumn_short: "Otoño Bosque",
        theme_galaxy_short: "Galaxia",
        theme_ink_light_short: "Tinta Blanca",
        theme_ink_dark_short: "Tinta Negra",
        theme_winter_name: "Invierno Polar",
        theme_winter_desc: "Glacier Liquid con cristal translúcido, azul glacial profundo y reflejos de agua",
        theme_bees_name: "Colmena de Abejas",
        theme_bees_desc: "Néctar dorado cálido con cristal de miel, ámbar luminoso y polen suave",
        theme_spring_name: "Primavera",
        theme_spring_desc: "Esmeralda botánica, menta fresca y sakura rosado con cristal translúcido",
        theme_roses_name: "Campo de Rosas",
        theme_roses_desc: "Pétalos rubí y rosa aterciopelado con tarjetas translúcidas y luz suave",
        theme_summer_name: "Verano Marino",
        theme_summer_desc: "Turquesa mediterráneo, oro solar cálido y arena luminosa con cristal translúcido",
        theme_autumn_name: "Otoño",
        theme_autumn_desc: "Borgoña crepuscular, cobre bruñido y oro cálido sobre pergamino luminoso",
        theme_galaxy_name: "Galaxia",
        theme_galaxy_desc: "Noche cósmica profunda con cristal ahumado y reflejos estelares cian",
        theme_ink_light_name: "Tinta Blanca (Editorial B&N)",
        theme_ink_light_desc: "Contraste puro en negro sobre blanco sin transparencias ni grises",
        theme_ink_dark_name: "Tinta Negra (Editorial B&N)",
        theme_ink_dark_desc: "Contraste invertido puro en blanco sobre negro sin transparencias ni grises",
        onb_backup_title: "¿Ya tienes una copia de seguridad?",
        onb_backup_desc: "Carga tu copia para dejar la aplicación configurada al instante.",
        btn_import_backup: "Importar copia de seguridad",
        btn_export_backup: "Exportar copia de seguridad",
        onb_step2_title: "Tu perfil",
        onb_step2_desc: "Personalizamos tu experiencia. Estos datos son obligatorios.",
        label_firstname: "Nombre",
        label_lastname: "Apellidos",
        ph_firstname: "Introduce tu nombre",
        ph_lastname: "Introduce tus apellidos",
        err_profile_required: "Debes introducir tu nombre, tus apellidos y una fecha de nacimiento válida para continuar.",
        label_birthdate: "Fecha de nacimiento",
        onb_birthdate_hint: "En tu cumpleaños te sugeriremos guardar tus regalos en tu hucha independiente.",
        onb_step3_title: "Presupuesto Mensual Base",
        onb_step3_desc: "¿Qué importe tienes previsto ingresar o destinar cada mes habitualmente?",
        label_cycle_start_day: "Día inicio ciclo (1-28)",
        label_initial_savings: "Ahorro inicial (€)",
        label_initial_gifts: "Saldo inicial en Bolsa de Regalos (Opcional)",
        onb_step4_title: "Categorías Mensuales",
        onb_step4_desc: "Arrastra para ordenar o ajusta el límite de cada categoría. Los Costes Periódicos se sitúan siempre al final y podrás añadirlos cuando quieras.",
        label_unallocated: "Ahorro previsto del mes (no asignado):",
        btn_add_category: "+ Nueva Categoría",
        btn_add_periodic: "+ Añadir Coste Periódico",
        onb_step5_title: "Todo listo",
        onb_step5_desc: "Activa los recordatorios inteligentes e instala la app en tu pantalla de inicio.",
        notif_monthly_title: "Resumen mensual Wrapped",
        notif_monthly_desc: "Animación a final de mes con el ahorro conseguido.",
        notif_inactivity_title: "Recordatorio por inactividad",
        notif_inactivity_desc: "Aviso suave si llevas días sin registrar movimientos.",
        notif_budget_alerts_title: "Alertas de límite de categoría",
        notif_budget_alerts_desc: "Avisos al alcanzar el 90% o el 100% del presupuesto de un ámbito.",
        btn_activate_device_notif: "Activar notificaciones del dispositivo",
        install_tip_title: "Instalación Pantalla Completa:",
        install_tip_desc: "En Android (Chrome) pulsa 'Instalar aplicación'. En iPhone (Safari) pulsa Compartir y 'Añadir a pantalla de inicio'.",
        btn_install_pwa: "Instalar aplicación en el dispositivo",
        install_ready_desc: "La aplicación está lista para instalarse directamente en tu dispositivo.",
        install_ios_desc: "En iPhone o iPad (Safari), pulsa el botón Compartir y selecciona 'Añadir a la pantalla de inicio'.",
        install_already_installed: "La aplicación ya se está ejecutando en modo instalado (pantalla completa).",
        notif_perm_granted_title: "Notificaciones activas",
        notif_perm_granted_msg: "Recibirás los recordatorios de ahorro y actividad en tu dispositivo.",
        notif_perm_saved_title: "Preferencia guardada",
        notif_perm_saved_msg: "Puedes gestionar los permisos desde la configuración cuando quieras.",
        notif_unsupported_title: "Notificaciones dentro de la app",
        notif_unsupported_msg: "Este navegador no admite notificaciones externas del sistema; recibirás todos los avisos dentro de la aplicación.",
        notif_perm_status_label: "Notificaciones del dispositivo",
        notif_perm_granted_badge: "Activas",
        notif_perm_denied_badge: "Bloqueadas",
        notif_perm_default_badge: "Pendientes",
        notif_perm_unsupported_badge: "Solo en la app",
        btn_back: "Atrás",
        btn_next: "Siguiente",
        btn_finish: "Empezar",
        past_month_banner_default: "Consultando un ciclo histórico",
        past_month_viewing: "Consultando histórico: {month} ({range})",
        btn_return_current_month: "Volver al ciclo actual",
        hero_available_month: "DISPONIBLE ESTE MES",
        hero_total_saved_mode: "AHORRO ACUMULADO TOTAL",
        hero_tap_switch: "Toca para cambiar vista",
        hero_tap_to_cats: "Categorías ↻",
        hero_tap_to_savings: "Ahorros ↻",
        hero_cycle_custom: "Ciclo personalizado (Día {day}): {range}",
        hero_cycle_monthly: "Ciclo mensual: {range}",
        hero_expected_costs: "Costes totales esperados este mes:",
        hero_status_month: "Consumo del presupuesto",
        hero_status_goals: "Ahorro asignado a metas",
        hero_free_vs_goals: "Ahorro libre / En metas:",
        hero_projected_month: "Previsto para ahorrar este mes:",
        hero_gift_pill: "Dinero de regalos:",
        btn_extra_income_month: "Ingreso puntual",
        btn_close_month: "Cerrar mes (Prueba)",
        title_categories_status: "Categorías del Mes",
        btn_reorder_edit: "Personalizar",
        btn_create_goal: "Nueva Meta de Ahorro",
        btn_view_month_cats: "Ver Categorías del Mes",
        title_savings_goals: "Metas y Sub-huchas de Ahorro",
        goals_auto_pct_badge: "{pct}% auto a fin de mes",
        tl_mode_list: "Lista",
        tl_mode_calendar: "Calendario",
        tl_count_one: "{count} movimiento",
        tl_count_many: "{count} movimientos",
        tl_sum_expenses: "Gastos del ciclo",
        tl_sum_income: "Ingresos del ciclo",
        ph_timeline_search: "Busca en el cronograma por concepto, categoría o importe...",
        btn_filters_label: "Filtros",
        btn_reset_tl_filters: "Limpiar filtros",
        tl_date_cycle: "Este ciclo",
        tl_date_all: "Siempre (Todo)",
        tl_date_since: "Desde el mes...",
        tl_date_exact: "Mes concreto",
        tl_flag_shared: "Bizum pendiente",
        tl_flag_specials: "No regulares e Imprevistos",
        tl_flag_gifts: "Bolsa de Regalos",
        tl_flag_goals: "Pagado con Metas",
        tl_flag_periodic: "Costes Periódicos",
        tl_flag_pending: "Pendientes de ejecutar",
        tl_flag_high: "Importe ≥ 50 €",
        cal_in_cycle: "Dentro del ciclo",
        cal_out_cycle: "Fuera del ciclo",
        wd_mon: "Lu",
        wd_tue: "Ma",
        wd_wed: "Mi",
        wd_thu: "Ju",
        wd_fri: "Vi",
        wd_sat: "Sá",
        wd_sun: "Do",
        filter_group_date: "1. Fecha y Período",
        filter_group_cats: "2. Categorías (puedes marcar varias)",
        filter_group_more: "3. Más (Estado, Especiales y #Etiquetas)",
        btn_back_home: "← Volver al inicio",
        tag_never_resets: "Hucha persistente · No se reinicia",
        gift_wallet_title: "Dinero de Regalos",
        gift_wallet_desc: "Fondo independiente para regalos recibidos. Gastar de aquí no resta de tu presupuesto mensual.",
        btn_gift_in: "+ Sumar Regalo",
        btn_gift_out: "- Gastar Regalo",
        btn_gift_show_more: "Ver todos los movimientos",
        btn_gift_show_more_count: "Ver todos los movimientos ({count})",
        btn_gift_show_less: "Mostrar menos",
        irr_cycle_badge_default: "Ciclo actual + Pendientes de ejecutar",
        irr_cycle_badge: "Ciclo {month} + Pendientes de ejecutar",
        irregular_section_title: "Costes No Regulares e Imprevistos",
        irregular_section_desc: "Gastos puntuales previstos (pueden anotarse como pendientes a principio de mes) o emergencias imprevistas.",
        btn_add_planned: "+ No Regular Previsto",
        btn_add_unexpected: "+ Imprevisto",
        title_analytics: "Analítica",
        kpi_total_accumulated: "Ahorro Acumulado",
        kpi_month_spent: "Gastado Este Mes",
        chart_donut_title: "Distribución de los costes de este mes",
        chart_tap_slice_hint: "Toca un color",
        donut_mode_month: "Presupuesto del Mes",
        donut_mode_all: "Gasto Total (+Metas/Regalos)",
        chart_bars_title: "Ejecución y Ritmo por Categoría",
        pace_day_default: "Día 1",
        pace_day_badge: "Día {elapsed}/{total} del ciclo ({pct}%)",
        chart_bars_subtitle: "Compara lo gastado con el límite de cada categoría. La marca vertical indica el punto teórico de hoy dentro de tu ciclo.",
        chart_history_title: "Costes Mensuales (6 Meses)",
        chart_tap_bar_hint: "Toca un mes",
        title_advisor_tab: "Consejos y Diagnóstico Financiero",
        nav_home: "Categorías",
        nav_timeline: "Movimientos",
        nav_specials: "Especiales: Regalos e Imprevistos",
        nav_analytics: "Gráficas",
        nav_advisor: "Consejos",
        drawer_language: "Idioma de la aplicación",
        drawer_config_title: "Configuración y Gestión",
        cfg_personalization: "Personalización y Universos Temáticos",
        cfg_personalization_sub: "Invierno, Rosas, Abejas, Primavera, Verano, Otoño, Galaxia y Tinta B&N",
        hero_back_title: "FONDO DE AHORRO Y METAS",
        hero_back_total_accum: "Total acumulado: {amount}",
        hero_back_return: "Volver",
        hero_back_goals_active_one: "{count} Meta Activa",
        hero_back_goals_active_many: "{count} Metas Activas",
        hero_back_empty_goals: "Crea tu primera meta de ahorro para hacer seguimiento de tus objetivos.",
        hero_back_monthly_proj: "{amount} previsto este mes",
        hero_back_new_goal: "Nueva Meta",
        cats_active_one: "{count} Activa",
        cats_active_many: "{count} Activas",
        analytics_filter_all: "Global",
        analytics_filter_fixed: "Fijos",
        analytics_filter_variable: "Variables",
        analytics_filter_other: "Otros",
        af_all: "Global",
        af_fixed: "Fijos",
        af_variable: "Variables",
        af_other: "Otros",
        btn_back_short: "Volver",
        btn_new_goal_short: "Nueva Meta",
        btn_view_details: "Ver detalles",
        chart_modal_title: "Detalle de Gráfica",
        kpi_daily_avg: "Media Diaria",
        kpi_accum_sub: "+{amount} este mes",
        kpi_accum_sub_neg: "{amount} este mes",
        kpi_spent_prefix: "Gastado: {amount}",
        donut_total_badge: "Total: {amount}",
        donut_leader_label: "LÍDER",
        chart_history_6m_title: "Costes Mensuales (6 Meses)",
        history_avg_badge: "Media: {amount}",
        history_current_pill: "Actual",
        history_trend_down: "Has reducido el gasto un {pct}% respecto al mes anterior",
        history_trend_up: "Gasto un {pct}% superior respecto al mes anterior",
        history_trend_flat: "Gasto estable respecto al mes anterior",
        history_trend_single: "Cierra más meses para comparar la tendencia de 6 meses",
        history_view_details: "Ver detalles",
        analytics_insight_title: "CONSEJO DE AHORRO",
        analytics_insight_positive: "Al ritmo actual de {daily}/día, terminarías el ciclo ahorrando aproximadamente {proj} (quedan {days} días).",
        analytics_insight_warn: "Atención: con una media de {daily}/día, la proyección supera el presupuesto en {over} ({days} días restantes).",
        analytics_insight_empty: "Registra tus gastos del ciclo para calcular la proyección diaria de ahorro.",
        chart_modal_donut_title: "Distribución Detallada de Gastos",
        chart_modal_donut_sub: "Toca cualquier sector o fila para destacar la categoría · {month}",
        chart_modal_history_title: "Histórico Apilado y Ahorro (6 Meses)",
        chart_modal_history_sub: "Toca una columna o un mes para consultar el desglose completo",
        chart_modal_savings_title: "Evolución del Ahorro",
        chart_modal_savings_sub: "Consulta el crecimiento acumulado o el ahorro logrado cada mes",
        sav_mode_accumulated: "Acumulado",
        sav_mode_monthly: "Mensual",
        sav_stat_total: "Total acumulado",
        sav_stat_avg: "Media mensual",
        sav_stat_projected: "Previsto mes actual",
        sav_stat_best: "Mejor mes",
        history_hide_details: "Ocultar detalles",
        drawer_cycle_day_fmt: "Día {day}",
        drawer_sec_appearance: "APARIENCIA",
        drawer_sec_budget: "PRESUPUESTO",
        drawer_sec_system: "DATOS Y SISTEMA",
        drawer_group_appearance: "APARIENCIA",
        drawer_group_budget: "PRESUPUESTO",
        drawer_group_system: "DATOS Y SISTEMA",
        drawer_theme_visual: "Tema visual",
        drawer_budget_cycle: "Presupuesto y ciclo",
        drawer_cats_limits: "Categorías y límites",
        drawer_export_backup: "Exportar datos / Copia",
        drawer_security_note: "Tus datos se guardan 100% en local en tu dispositivo.",
        kpi_savings_tap_hint: "Toca para ver la evolución del ahorro",
        advisor_kicker: "CONSEJOS INTELIGENTES",
        advisor_subtitle: "Recomendaciones estadísticas basadas en tu historial real",
        drawer_row_theme: "Tema visual",
        drawer_row_lang: "Idioma",
        drawer_row_privacy: "Modo privacidad",
        drawer_row_budget: "Presupuesto y ciclo",
        drawer_row_cats: "Categorías y límites",
        drawer_row_profile: "Perfil de usuario",
        drawer_row_notifs: "Notificaciones y alertas",
        drawer_row_backup: "Exportar datos / Copia",
        drawer_menu_style: "Estilo de menús",
        drawer_menu_tone: "Estilo de menús",
        menu_tone_dark: "Oscuro",
        menu_tone_light: "Claro",
        menu_tone_auto: "Auto",
        glyph_tab_icons: "Iconos",
        glyph_tab_emojis: "Emojis",
        drawer_bug_report: "Errores e ideas",
        bug_report_title: "Errores e ideas",
        bug_report_subtitle: "Cuéntanos cualquier error o idea de mejora para hacer la app aún mejor.",
        bug_type_label: "¿Qué quieres enviar?",
        bug_type_idea: "Idea / Mejora",
        bug_type_visual: "Visual / Diseño",
        bug_type_calc: "Cálculos",
        bug_type_action: "Botón / Acción",
        bug_type_other: "Otro",
        bug_desc_label: "Detalles (breve)",
        bug_desc_ph: "Describe brevemente el error o la pantalla donde apareció...",
        bug_desc_idea_ph: "Cuéntanos brevemente tu idea o mejora...",
        bug_tech_label: "Incluir datos técnicos (tema, idioma, versión — ningún dato financiero)",
        bug_send_btn: "Enviar aviso",
        bug_sending_btn: "Enviando...",
        bug_sent_title: "¡Gracias! Aviso enviado.",
        bug_sent_desc: "Hemos recibido tu mensaje correctamente. ¡Muchas gracias por ayudar a mejorar la app!",
        bug_offline_msg: "No se ha podido enviar directamente ahora mismo. Puedes enviarlo en un toque o copiar el aviso:",
        bug_activation_msg: "El envío automático requiere activación o conexión web. Usa una de las opciones rápidas de abajo:",
        bug_local_mode_msg: "Estás abriendo la app en modo archivo local. Envía el informe en un toque o cópialo al portapapeles:",
        bug_fallback_mailto: "Abrir correo pre-rellenado",
        bug_fallback_copy: "Copiar informe",
        bug_copied_toast: "¡Informe copiado al portapapeles!",
        wrapped_total_spent: "Total Gastado",
        wrapped_savings_rate: "Tasa de Ahorro",
        wrapped_total_spent_label: "Total Gastado",
        wrapped_savings_rate_label: "Tasa de Ahorro",
        drawer_news: "Novedades y avisos",
        news_modal_title: "Novedades y avisos",
        news_btn_refresh: "Comprobar",
        news_btn_close: "Entendido",
        news_empty: "Ahora mismo no hay ningún aviso nuevo. Cuando haya actualizaciones o nuevos temas, aparecerán aquí.",
        news_checking: "Comprobando novedades...",
        news_offline: "Sin conexión. Se muestran los últimos avisos guardados.",
        news_type_actualitzacio: "Actualización",
        news_type_tema: "Nuevo Tema",
        news_type_avis: "Aviso",
        news_type_novetat: "Novedad",
        sw_update_title: "Nueva versión disponible",
        sw_update_desc: "Guarda una copia de seguridad antes de aplicar las mejoras.",
        sw_update_btn: "Actualizar",
        sw_update_backup_btn: "Copia",
        notif_consent_title: "¿Activar notificaciones?",
        notif_consent_desc: "Te avisaremos de los resúmenes mensuales, límites de categoría y recordatorios de actividad. Puedes cambiarlo siempre que quieras en Configuración.",
        notif_consent_allow: "Permitir notificaciones",
        notif_consent_deny: "No permitir",
        onb_notif_choice_title: "Permiso de notificaciones",
        onb_notif_choice_desc: "Elige si quieres recibir avisos inteligentes en tu dispositivo. Podrás cambiarlo siempre en Configuración.",
        onb_notif_choice_error: "Elige si quieres permitir o no las notificaciones para continuar.",
        cat_uncategorized_name: "Sin categoría",
        cat_uncategorized_pill: "Sin categoría (puntual)",
        cfg_backup_reminder_toggle: "Aviso automático de copia de seguridad (cada 30 días)",
        backup_rem_title: "Recordatorio de copia de seguridad",
        backup_rem_msg: "Han pasado {days} días desde tu última copia de seguridad. Guarda un archivo JSON para mantener todos tus datos protegidos.",
        backup_rem_btn: "Guardar copia ahora",
        adv_date_tip: "Consejo: registra cada gasto en su fecha real para que los patrones y diagnósticos sean lo más precisos posible.",
        adv_patterns_title: "Tus Patrones",
        adv_pat_badge_alert: "Atención",
        adv_pat_badge_info: "Informativo",
        adv_pat_badge_positive: "Buena racha",
        adv_pat_ant_title: "Gastos hormiga detectados",
        adv_pat_ant_desc: "Has acumulado {count} pequeños gastos (≤ 10 €) que suman {total}. Reducir un par por semana te daría margen extra.",
        adv_pat_seasonal_title: "Gasto irregular o por temporadas ({cat})",
        adv_pat_seasonal_desc: "Esta categoría alterna meses altos ({max}) y meses bajos ({min}). Es algo normal por temporadas: valórala con la media de 3 meses ({mean}) sin alarmarte.",
        adv_pat_weekend_title: "Patrón de fin de semana",
        adv_pat_weekend_desc: "El {pct}% de tus gastos habituales se concentran entre viernes y domingo. Dato puramente informativo sobre tu ritmo semanal.",
        adv_pat_early_title: "Concentración al inicio del ciclo",
        adv_pat_early_desc: "El {pct}% del gasto mensual se concentra en los primeros 10 días del ciclo. Reservar margen para la segunda quincena ayuda a mantener estabilidad.",
        adv_pat_fixed_title: "Peso de los costes fijos / periódicos",
        adv_pat_fixed_desc: "Tus cuotas y suscripciones periódicas representan el {pct}% ({amount}) de tu presupuesto base mensual.",
        adv_pat_streak_title: "Racha de ahorro positivo",
        adv_pat_streak_desc: "Llevas {months} meses cerrados consecutivos ahorrando en positivo. ¡Gran constancia financiera!",
        adv_goal_proj_title: "Proyección de Meta",
        adv_goal_proj_text: "Si ahorras {extra} más los próximos 3 meses, te acercarás a «{goal}» aproximadamente {months} mes(es) antes.",
        adv_fb_title: "¿Te ha resultado útil este diagnóstico?",
        adv_fb_useful: "Útil",
        adv_fb_inaccurate: "Poco preciso",
        adv_fb_note_ph: "Comentario breve opcional...",
        adv_fb_send: "Enviar",
        adv_fb_thanks: "¡Gracias! Tu opinión nos ayuda a mejorar los consejos.",
        adv_card_fb_q: "¿Te ha sido útil?",
        adv_card_fb_thanks_short: "Gracias por valorar ✓",
        adv_pat_window_pill: "Base de {n} meses",
        adv_pat_drift_title: "Tendencia al alza: {cat}",
        adv_pat_drift_desc: "Esta categoría ha subido {months} meses seguidos (de {first} a {last}). Conviene revisar si el nuevo ritmo encaja.",
        adv_pat_outlier_title: "Compra puntual destacada ({cat})",
        adv_pat_outlier_desc: "Un solo gasto de {amount} representa el {pct}% del mes en {cat}; es un pico puntual, no un mal hábito diario.",
        home_uncat_title: "Sin categoría (Puntuales)",
        home_uncat_sub: "{count} movimientos puntuales este mes",
        home_uncat_tap_hint: "Ver en Movimientos →",
        annual_btn_title: "Resumen Anual (Wrapped)",
        annual_btn_sub: "Máximos, mínimos, gráficas y comparación de años",
        annual_modal_title: "Resumen Anual",
        annual_yoy_title: "Comparación respecto a {prevYear}",
        annual_yoy_none: "Cuando tengas datos de más de un año, aquí verás la comparación año contra año.",
        annual_kpi_income: "Total Ingresado",
        annual_kpi_spent: "Total Gastado",
        annual_kpi_saved: "Total Ahorrado",
        annual_kpi_rate: "Tasa de Ahorro",
        annual_kpi_max: "Mes Máximo",
        annual_kpi_min: "Mes Mínimo",
        annual_chart_title: "Evolución de los 12 Meses",
        annual_chart_avg: "Media: {avg}/mes",
        annual_cats_title: "Ranking Anual de Categorías",
        annual_cats_empty: "Aún no hay gastos registrados este año.",
        annual_hl_title: "Hitos y Patrones del Año",
        annual_hl_streak: "Mejor racha positiva",
        annual_hl_txs: "Movimientos registrados",
        annual_hl_goals: "Metas completadas",
        annual_hl_ants: "Gastos hormiga (≤ 10 €)",
        btn_send_to_month: "Enviar al mes",
        s2m_title: "Enviar ahorros al mes",
        s2m_avail: "Ahorro libre disponible para transferir: {avail}",
        s2m_amount_label: "Importe a transferir (€)",
        s2m_confirm_btn: "Transferir al mes",
        s2m_err_invalid: "Introduce un importe válido superior a 0 €.",
        s2m_err_over: "No tienes suficiente ahorro libre (disponible: {avail}).",
        s2m_done_title: "Transferencia completada",
        s2m_done_msg: "Se han enviado {amount} de tus ahorros libres al presupuesto disponible de este mes.",
        btn_close: "Cerrar",
        drawer_tutorial: "Tutorial interactivo",
        tut_btn_skip: "Omitir",
        tut_btn_prev: "Atrás",
        tut_btn_next: "Siguiente →",
        tut_btn_start: "¡Empezar!",
        tut_closed_reminder: "Puedes volver a ver el tutorial siempre que quieras en Configuración → Tutorial interactivo.",
        tut_s1_title: "Inicio, Barra Superior y Tarjeta Principal",
        tut_s1_desc: "Controla todo tu mes de un vistazo desde la pantalla principal.",
        tut_s1_b1: "La tarjeta principal muestra el disponible del mes, el % consumido y costes previstos.",
        tut_s1_b2: "Pulsa «+ Ingreso puntual» para sumar dinero extra, o el ojo 👁 para modo privacidad.",
        tut_s1_b3: "Desde la barra superior cambias de mes, abres Especiales (🎁/⚡) o el menú.",
        tut_s2_title: "Añadir gasto (+): Importe y Calculadora",
        tut_s2_desc: "El botón central + incluye calculadora y accesos rápidos para apuntar al instante.",
        tut_s2_b1: "Calculadora integrada: escribe operaciones como 12,5+4 directamente en el importe.",
        tut_s2_b2: "Usa los chips rápidos para rellenar el concepto en un toque.",
        tut_s2_b3: "Ajusta la fecha real de la compra para tener gráficas y consejos precisos.",
        tut_s3_title: "Añadir gasto (+): Categorías o Sin categoría",
        tut_s3_desc: "Clasifica cada gasto o anota un pago puntual sin crear categorías extra.",
        tut_s3_b1: "Elige cualquier categoría de tu presupuesto mensual con un toque.",
        tut_s3_b2: "Para un gasto puntual que no encaje, elige «Sin categoría (puntual)».",
        tut_s3_b3: "También puedes vincular una compra directamente a una Meta de Ahorro.",
        tut_s4_title: "Añadir gasto (+): Compartido / Bizum",
        tut_s4_desc: "¿Adelantas dinero de una cena o compra compartida? No distorsiones tu presupuesto.",
        tut_s4_b1: "Activa la opción Compartido / Bizum al crear el gasto.",
        tut_s4_b2: "La app marca el movimiento como pendiente de cobro.",
        tut_s4_b3: "Al recibir el Bizum, liquida el importe devuelto y tu presupuesto se reajusta solo.",
        tut_s5_title: "Categorías del Mes y Personalización",
        tut_s5_desc: "Cada categoría calcula cuánto puedes gastar cada día hasta final de ciclo.",
        tut_s5_b1: "Consulta el margen diario (€/día) y alterna entre vista Lista o Cuadrícula.",
        tut_s5_b2: "Toca cualquier categoría para ver sus movimientos y añadir gastos.",
        tut_s5_b3: "Pulsa «Personalizar» para crear categorías, elegir iconos/emojis y ajustar límites.",
        tut_s6_title: "Ahorros Acumulados (Cara Posterior)",
        tut_s6_desc: "¡Has girado la tarjeta en 3D! Aquí ves todo tu ahorro acumulado.",
        tut_s6_b1: "Consulta el saldo total ahorrado y cuánto queda libre sin asignar.",
        tut_s6_b2: "Revisa el ahorro previsto al cierre del mes actual.",
        tut_s6_b3: "Vuelve a tocar la tarjeta cuando quieras para regresar al presupuesto mensual.",
        tut_s7_title: "Metas y Sub-huchas de Ahorro",
        tut_s7_desc: "Separa tus ahorros por objetivos reales y sigue su progreso.",
        tut_s7_b1: "Crea metas (viajes, fondo de emergencia, coche...) con icono y color propios.",
        tut_s7_b2: "Usa «+ Aportar» para mover dinero entre el ahorro libre y cada meta.",
        tut_s7_b3: "Configura un % automático para que crezcan solas a fin de mes.",
        tut_s8_title: "Movimientos: Editar, Repetir y Bizums",
        tut_s8_desc: "Modifica o repite cualquier pago en segundos desde el historial.",
        tut_s8_b1: "Toca cualquier fila para editar el importe, la categoría o eliminarla.",
        tut_s8_b2: "Pulsa «Repetir» para duplicar una compra habitual con fecha de hoy en 1 toque.",
        tut_s8_b3: "Liquida los Bizums pendientes directamente desde la lista.",
        tut_s9_title: "Movimientos: Búsqueda, Filtros y Calendario",
        tut_s9_desc: "Encuentra cualquier gasto y visualiza tu ritmo día a día.",
        tut_s9_b1: "Filtra por texto, tipo de movimiento, categorías, etiquetas o periodo.",
        tut_s9_b2: "Cambia a la vista Calendario para ver en qué días gastas más.",
        tut_s9_b3: "Anota las compras en su fecha real para aprovechar al máximo el calendario.",
        tut_s10_title: "Gráficas: Filtros y Ahorro Acumulado",
        tut_s10_desc: "Analiza tu progreso con filtros en tiempo real y gráficas ampliables.",
        tut_s10_b1: "Filtra toda la pantalla por Global, Fijos, Variables u Otros.",
        tut_s10_b2: "Toca la tarjeta de Ahorro Acumulado para abrir la gráfica flotante detallada.",
        tut_s10_b3: "Consulta la media diaria real y la proyección de final de mes.",
        tut_s11_title: "Gráficas: Donut, Ritmo y Evolución 6M",
        tut_s11_desc: "Descubre adónde va el dinero y compara los últimos 6 meses.",
        tut_s11_b1: "Toca el Donut para ver el desglose completo por categoría y porcentajes.",
        tut_s11_b2: "La barra de ritmo compara tu consumo con el día actual del ciclo.",
        tut_s11_b3: "Toca las barras de 6 meses para comparar mes a mes y tendencia.",
        tut_s12_title: "Especiales: Hucha de Regalos",
        tut_s12_desc: "Un espacio separado para el dinero recibido en cumpleaños o fiestas.",
        tut_s12_b1: "Este saldo es persistente: nunca se reinicia al cerrar el mes.",
        tut_s12_b2: "Gastar desde la Bolsa de Regalos no resta de tu presupuesto mensual.",
        tut_s13_title: "Especiales: No Regulares y Sin Categoría",
        tut_s13_desc: "Anota gastos extraordinarios sin distorsionar tu mes habitual.",
        tut_s13_b1: "Registra «No Regulares Previstos» (incluso pendientes) o «Imprevistos».",
        tut_s13_b2: "Puedes dejarlos «Sin categoría (puntual)» y elegir si restan del mes o de ahorros.",
        tut_s14_title: "Consejos: Tus Patrones y Metas",
        tut_s14_desc: "Diagnóstico inteligente basado en tu historial real de gastos.",
        tut_s14_b1: "Detecta gastos hormiga, picos por temporadas (sin alarmar) y patrón de fin de semana.",
        tut_s14_b2: "Incluye proyecciones ligeras para acercarte antes a tus Metas de Ahorro.",
        tut_s15_title: "Consejos: Opinión y Fechas Reales",
        tut_s15_desc: "Ayúdanos a afinar los consejos y mantén tus datos siempre fiables.",
        tut_s15_b1: "Valora cada consejo o patrón como Útil o Poco preciso y añade un comentario breve si hace falta.",
        tut_s15_b2: "Recuerda anotar cada gasto en su día real para obtener patrones exactos.",
        tut_clip_uncat: "Sin categoría (puntual)",
        tut_clip_friend_owes: "Bizum pendiente · 18,00 €",
        tut_clip_ant: "Gastos hormiga",
        tut_clip_weekend: "Fin de semana",
        tut_clip_alert: "Atención",
        tut_clip_info: "Info",
        tut_clip_fb_note: "Comentario opcional...",
        tut_clip_expense: "Gasto",
        tut_clip_bizum: "Bizum / Compartido",
        tut_clip_goal_trip: "Viaje",
        tut_clip_add_goal: "+ Aportar",
        tut_clip_gifts: "Hucha Regalos",
        tut_clip_unexpected: "Imprevistos",
        tut_clip_apply_limit: "Aplicar límite →",
        tut_clip_potential: "Ahorro potencial",
        tut_clip_budget: "Presupuesto",
        tut_clip_goals: "Metas",
        tut_clip_new_tx: "Nuevo Movimiento",
        tut_clip_savings: "Ahorro Acumulado",
        tut_clip_themes: "9 Temas",
        tut_clip_daily: "18,50 €/día",
        tut_clip_custom: "Personalizar",
        tut_clip_list: "Lista",
        tut_clip_grid: "Cuadrícula",
        tut_clip_privacy: "Modo Privacidad",
        tut_clip_auto_month: "Automático cada mes",
        tut_clip_rent: "Alquiler",
        tut_clip_gym: "Gimnasio",
        tut_clip_stream: "Streaming",
        tut_clip_backup: "Copia JSON",
        tut_clip_news: "Novedades",
        tut_clip_ideas: "Ideas",
        bug_empty_err: "Escribe una breve descripción antes de enviar el aviso.",
        onb_periodic_title: "Costes Periódicos / Suscripciones fijas",
        onb_periodic_desc: "Opcional: añade cuotas o suscripciones mensuales (gimnasio, plataformas, alquiler...) y se descontarán automáticamente.",
        onb_periodic_empty: "Aún no has añadido ningún coste periódico. Puedes añadirlos ahora o más adelante.",
        btn_onb_add_periodic: "+ Añadir Coste Periódico",
        cfg_ambient_section_title: "2. Efectos Ambientales",
        btn_close_month_dev: "Cerrar mes",
        btn_repeat: "Repetir",
        btn_repeat_movement: "Repetir",
        modal_repeat_expense_title: "Repetir Movimiento",
        repeat_closed_month_notice: "Copia de un mes cerrado ({oldMonth}): se ha asignado la fecha {newDate}. Revísalo y guarda cuando quieras.",
        repeat_draft_notice: "Copia preparada con fecha {newDate}. Revisa los detalles y pulsa Guardar.",
        tl_src_budget: "Presupuesto",
        tl_src_gifts: "Regalos",
        tl_src_savings: "Ahorros",
        tl_src_goal: "Meta",
        cat_preview_label: "Vista previa",
        cat_preview_placeholder: "Nueva categoría",
        drawer_trust_title: "Datos 100% locales y privados",
        drawer_trust_desc: "Todo se guarda exclusivamente en tu dispositivo sin servidores externos.",
        tl_title: "Movimientos",
        tl_subtitle: "Registro completo de actividad",
        tl_type_all: "Todos",
        tl_type_expense: "Gastos",
        tl_type_income: "Ingresos",
        tl_today_label: "HOY",
        tl_yesterday_label: "AYER",
        adv_kicker: "CONSEJOS INTELIGENTES",
        adv_title_short: "Consejos Financieros",
        adv_subtitle: "Recomendaciones estadísticas basadas en tu historial real",
        adv_pill_red: "Crítico",
        adv_pill_amber: "Atención",
        adv_pill_green: "Óptimo",
        adv_potential_short: "Potencial de ahorro",
        adv_months_pill: "{n} meses",
        adv_footer_note: "Diagnóstico calculado localmente a partir de tus ciclos mensuales cerrados.",
        exp_amount_kicker: "IMPORTE DEL REGISTRO",
        label_amount_register: "IMPORTE DEL REGISTRO",
        adv_potential_title: "POTENCIAL DE AHORRO MENSUAL",
        adv_potential_desc: "Basado en los últimos {n} meses cerrados · Ajusta los límites recomendados en un toque",
        adv_potential_optimal: "Equilibrado",
        adv_sem_label_red: "ALERTA DE LÍMITE",
        adv_sem_label_amber: "OPORTUNIDAD DE AJUSTE",
        adv_sem_label_green: "ESTADO SALUDABLE",
        cfg_manage_categories: "Categorías y Costes Periódicos",
        cfg_manage_categories_sub: "Ordena ámbitos, colores y suscripciones fijas",
        cfg_monthly_params: "Presupuesto, Ciclo y Ahorros",
        cfg_monthly_params_sub: "Ingreso base, día de cobro y modo prueba",
        cfg_notifications: "Notificaciones y Recordatorios",
        cfg_notifications_sub: "Alertas de presupuesto, inactividad y horarios",
        cfg_user_only: "Perfil de Usuario",
        cfg_user_only_sub: "Nombre, apellidos y fecha de nacimiento",
        cfg_backup_only: "Copias de Seguridad y Datos",
        cfg_backup_only_sub: "Exportar o importar copia, Excel y reinicio",
        modal_add_expense_title: "Registrar Movimiento",
        ph_expense_amount: "0.00 o 12+5",
        ph_expense_note: "Toca una sugerencia o escribe...",
        ph_expense_tag: "#ViajeNavidad, #Cumpleaños...",
        ph_detail_tx_search: "Busca por concepto, #etiqueta o importe...",
        label_payment_source: "¿De dónde sale este dinero?",
        label_select_category: "Categoría",
        label_deduct_from: "Origen del descuento",
        deduct_from_month: "Del margen disponible de este mes",
        deduct_from_savings: "De los Ahorros Acumulados",
        label_planned_pending: "Anotar como Pendiente de ejecutar este mes",
        label_concept: "Concepto",
        label_event_tag: "Etiqueta de evento (Opcional, ej: #ViajeNavidad)",
        label_date: "Fecha",
        label_time: "Hora",
        label_shared_expense: "Gasto compartido / Bizum pendiente",
        btn_delete: "Eliminar",
        btn_save_movement: "Guardar Movimiento",
        detail_periodic_default_info: "La barra avanza según los días programados de cada suscripción dentro del ciclo.",
        periodic_scheduled_list: "Suscripciones y Costes Periódicos Mensuales:",
        category_movements_month: "Movimientos registrados en este ciclo:",
        btn_add_cost_here: "+ Añadir gasto aquí",
        modal_extra_income_title: "Ingreso Puntual del Mes",
        modal_extra_income_desc: "Incrementa el presupuesto solo para este mes, repártelo proporcionalmente o envíalo directo al ahorro.",
        label_extra_destination: "Destino del ingreso",
        btn_apply_this_month: "Aplicar",
        settings_title: "Configuración",
        smart_alert_default_title: "Información",
        btn_ok: "Entendido",
        wrapped_badge: "RESUMEN MENSUAL WRAPPED",
        wrapped_month_badge_fmt: "RESUMEN MENSUAL WRAPPED · {month}",
        wrapped_title: "¡Mes Completado!",
        wrapped_subtitle: "Total sumado a tu hucha de Ahorros Acumulados:",
        btn_close_wrapped: "Empezar el nuevo mes",
        wrapped_goals_dist_title: "REPARTO AUTOMÁTICO A METAS",
        remaining_label: "Quedan",
        of_label: "de",
        spent_label: "Gastado",
        empty_cat_title: "Presupuesto intacto",
        empty_cat_desc: "Todavía no has registrado ningún gasto en esta categoría en este ciclo.",
        shared_badge: "Bizum pendiente",
        btn_settle_shared: "Liquidar",
        pending_badge: "Pendiente",
        btn_execute_pending: "Ejecutar",
        wrapped_best_cat_label: "CATEGORÍA MÁS EFICIENTE DEL MES",
        err_only_emoji: "Introduce un único emoticono (sin letras ni números).",
        backup_import_success_title: "Copia de seguridad restaurada",
        backup_import_success_msg: "Se han importado todos tus datos, categorías y metas correctamente.",
        backup_import_error_title: "Copia no válida",
        backup_import_error_msg: "El archivo seleccionado no corresponde a una copia de seguridad compatible.",
        backup_filename_prefix: "copia_seguridad_finanzas",
        csv_filename_prefix: "movimientos_finanzas",
        cat_food_name: "Comida",
        cat_trans_name: "Transporte",
        cat_leis_name: "Ocio",
        cat_cloth_name: "Ropa y Personal",
        cat_per_name: "Costes Periódicos",
        default_cat_fallback: "Categoría",
        default_periodic_fallback: "Coste periódico",
        bday_alert_title: "¡Feliz cumpleaños, {name}!",
        bday_alert_msg: "Si hoy recibes dinero de cumpleaños, puedes guardarlo directamente en tu Bolsa de Regalos independiente.",
        bday_quick_gift_btn: "+ Añadir Dinero de Regalo",
        inact_alert_title: "Recordatorio de actividad",
        inact_alert_msg: "Llevas {days} días sin registrar ningún movimiento. ¿No has tenido ningún gasto o tienes algún pago pendiente por anotar?",
        per_empty_title: "Ningún coste periódico programado",
        per_empty_desc: "Añade aquí tus suscripciones o pagos fijos mensuales (gimnasio, plataformas, cuotas) indicando qué día del mes se cobran.",
        per_badge_charged: "Cobrado",
        per_badge_scheduled: "Programado",
        per_day_label: "Día {day} ({occ}) · {status}",
        per_repeats_each_cycle: "Se repite cada ciclo el día {day}",
        btn_edit_title: "Editar",
        btn_delete_title: "Eliminar",
        drag_to_sort_title: "Arrastra para ordenar",
        drag_title: "Arrastra",
        month_sel_title: "Seleccionar Ciclo Mensual",
        month_sel_desc: "Toca cualquier mes para consultar sus movimientos, cronograma y gráficas:",
        month_badge_current: "Actual",
        month_badge_closed: "Cerrado",
        month_cycle_prefix: "Ciclo: {range}",
        month_spent_label: "Gastado:",
        month_saved_label: "Ahorro:",
        del_cat_step2_title: "¿Estás seguro? Confirmación final",
        del_cat_explain_empty: "Estás a punto de eliminar definitivamente la categoría <strong>{cat}</strong>. Actualmente no tiene gastos registrados, por lo que ningún movimiento se verá afectado.",
        del_cat_explain_move: "Estás a punto de eliminar la categoría <strong>{cat}</strong>.<br/><br/>Sus <strong>{count} movimiento(s)</strong> (por un valor total de <strong>{amount}</strong>) se traspasarán automáticamente a la categoría <strong>{target}</strong>.",
        del_cat_explain_wipe: "Estás a punto de eliminar la categoría <strong>{cat}</strong> y de <strong>borrar definitivamente sus {count} movimiento(s)</strong> ({amount}).",
        del_cat_cancel_hint: "Si cierras esta ventana o pulsas Cancelar, no se hará ningún cambio.",
        btn_cancel: "Cancelar",
        btn_confirm_delete: "Sí, eliminar",
        del_cat_step1_title: "Eliminar {cat} (Paso 1 de 2)",
        del_cat_step1_desc: "Esta categoría contiene <strong>{count} movimiento(s)</strong> por un total de <strong>{amount}</strong>. Selecciona qué quieres hacer antes de confirmar:",
        del_cat_reassign_label: "Traspasar los gastos a la categoría:",
        btn_del_cat_move: "Continuar con el traspaso →",
        btn_del_cat_wipe: "Eliminar también los {count} movimientos →",
        btn_del_cat_keep: "Cancelar y mantener la categoría",
        goals_empty_title: "Todavía no tienes ninguna Meta de Ahorro",
        goals_empty_desc: "Crea sub-huchas para tus objetivos (ej: Viaje Navidad 300 €, Fondo de Emergencia, Coche...) y personaliza su color o sincronízalas con tu tema.",
        btn_create_first_goal: "+ Crear la primera Meta",
        goal_reached_100: "¡Objetivo alcanzado al 100%!",
        goal_eta_auto: "Ritmo auto ({pct}%): +{monthly}/mes · ~{months} mes(es)",
        goal_auto_contrib: "Aportación automática: {pct}% a fin de mes",
        goal_manual_remaining: "Aportación manual · Faltan {remaining}",
        goal_emergency_badge: "Emergencia",
        goal_accumulated_label: "Acumulado:",
        goal_auto_month_label: "Auto mes:",
        btn_goal_move: "+ Mover €",
        btn_goal_spend: "Gastar de aquí",
        btn_goal_manage: "Editar / Detalle",
        goal_modal_edit_title: "Editar Meta de Ahorro",
        goal_modal_new_title: "Nueva Meta de Ahorro",
        label_emoji: "Emoji",
        label_goal_name: "Nombre de la meta / hucha",
        ph_goal_name: "Ej: Viaje Navidad, Coche...",
        label_goal_target: "Objetivo total (€)",
        label_goal_autopct: "% Auto fin de mes (Máx {max}%)",
        label_goal_initial_alloc: "Asignar ahora desde tu Ahorro Libre (Disp: {free})",
        label_goal_auto_tag: "Etiqueta automática para compras de esta meta",
        ph_goal_tag: "#ViajeNavidad",
        label_goal_emergency: "Marcar como Fondo de Emergencia (para Imprevistos)",
        label_goal_color: "Color de la hucha (Paleta del tema activo o color libre)",
        btn_more_colors: "+ Más colores",
        btn_save_goal: "Guardar Meta de Ahorro",
        goal_transfer_title: "Mover dinero: {goal}",
        goal_transfer_free: "Ahorro Libre disponible:",
        goal_transfer_current: "Saldo actual en la meta:",
        label_operation: "Operación",
        op_goal_in: "Poner dinero del Ahorro Libre en la Meta",
        op_goal_out: "Devolver dinero de la Meta al Ahorro Libre",
        label_amount_eur: "Importe (€)",
        btn_apply_transfer: "Aplicar Traspaso",
        goal_detail_avail_spent: "Disponible: {avail} · Gastado histórico: {spent}",
        btn_goal_edit_color: "Editar color y meta",
        btn_goal_finish: "Finalizar y Liquidar",
        goal_detail_tx_list_title: "Gastos pagados con esta meta ({tag}):",
        goal_detail_empty: "Todavía no has pagado ningún gasto con esta meta.",
        btn_goal_add_expense: "+ Anotar gasto pagado con {name}",
        goal_finished_title: "Meta finalizada",
        goal_finished_msg: "El saldo sobrante ({amount}) ha quedado disponible en tu Ahorro Libre.",
        tx_repeat_title: "Movimiento repetido",
        tx_repeat_msg: "Se ha vuelto a registrar \"{note}\" ({amount}) en el ciclo actual.",
        tx_fallback_name: "Movimiento",
        tl_empty_title: "Ningún movimiento cumple estos filtros",
        tl_empty_desc: "Prueba a limpiar los filtros acumulables o registra un nuevo gasto.",
        tx_type_gift_in: "Regalo recibido",
        tx_type_gift_out: "Compra con regalos",
        tx_type_planned: "No regular previsto",
        tx_type_unexpected: "Imprevisto",
        tx_sub_gifts: "Bolsa de Regalos",
        tx_sub_specials: "No regular / Imprevisto",
        goal_badge_prefix: "Meta: {name}",
        settled_badge_prefix: "Liquidado: -{amount}",
        btn_repeat_tx_title: "Repetir este movimiento hoy",
        cal_day_header: "Movimientos del {dayMonth} ({weekday})",
        cal_day_empty: "Ningún gasto ni ingreso registrado este día.",
        tx_special_label: "Especial",
        cat_mosaic_pending: "Pendiente:",
        per_card_empty_sub: "Toca para añadir tus suscripciones mensuales",
        per_card_due_sub: "{due} de {total} suscripciones alcanzadas",
        cat_periodic_pending_cycle: "Pendiente ciclo:",
        cat_periodic_charged: "Cobrado:",
        cat_goal_spent_badge: "+{amount} meta",
        cat_daily_allowance: "Disponible por día:",
        cat_per_day_suffix: "/día",
        cat_days_left_suffix: "({days}d restantes)",
        cat_mosaic_spent: "Gastado:",
        irr_card_title: "Costes No Regulares e Imprevistos del Mes",
        irr_card_sub: "{count} movimiento(s) en este ciclo · Toca para gestionar",
        irr_card_deducted_month: "Descontado del mes:",
        irr_card_pending: "Pendiente: {amount}",
        irr_card_from_savings: "De ahorros: {amount}",
        goals_card_title: "Pagado con Metas y Regalos Este Mes",
        goals_card_sub: "No resta del disponible ordinario del mes · Toca para ver Metas",
        goals_card_from_goals: "De Metas de Ahorro:",
        goals_card_from_gifts: "De Bolsa de Regalos:",
        gift_empty_list: "Todavía no hay movimientos en la Bolsa de Regalos.",
        irr_empty_list: "Ningún coste no regular ni imprevisto en este ciclo ({month}).",
        irr_source_goal: "Meta {name}",
        irr_source_savings: "Ahorros",
        irr_source_month: "Mes actual",
        irr_origin_label: "Origen:",
        donut_seg_irr: "No regulares / Imprevistos",
        donut_seg_goals: "Pagado con Metas",
        donut_seg_savings: "Pagado con Ahorros",
        donut_seg_gifts: "Pagado con Regalos",
        donut_represents: "representa el",
        donut_center_all: "GASTO REAL",
        donut_center_month: "TOTAL MES",
        pace_periodic_status: "Cobros automáticos alcanzados en el ciclo: {amount}",
        pace_over_limit: "Has superado el límite en +{amount}",
        pace_healthy_margin: "Ritmo saludable · Margen disponible: {amount}",
        pace_above_pace: "Vas +{amount} por encima del ritmo teórico de hoy",
        pace_theoretical_point_title: "Punto teórico del ciclo ({pct}%)",
        pace_remaining_label: "Restante:",
        history_spent_label: "Gastado:",
        history_goals_short: "metas",
        history_saved_label: "Ahorro:",
        history_breakdown_title: "Desglose de {month}",
        history_empty_month: "Sin gastos registrados en este mes.",
        history_goals_row: "Pagado con Metas de Ahorro",
        exp_from_ordinary_month: "Del presupuesto ordinario de este mes",
        exp_goal_option: "Meta: {name} (Disp: {amount})",
        exp_edit_title: "Editar Movimiento",
        exp_cover_with_goal: "Cubrir con Meta: {name} ({amount})",
        exp_calc_result: "Resultado calculado: {amount}",
        exp_invalid_amount_title: "Importe no válido",
        exp_invalid_amount_msg: "Introduce un número positivo o una operación válida (por ejemplo: 14.50 + 3.20).",
        err_invalid_nonneg_expr: "Introduce un importe igual o superior a 0 o una operación válida (por ejemplo: 10+5).",
        exp_limit_exceeded_title: "Límite superado en {cat}",
        exp_limit_exceeded_msg: "Con este movimiento has alcanzado el {pct}% del presupuesto mensual asignado a esta categoría.",
        exp_limit_warn_title: "Aviso del {pct}% en {cat}",
        exp_limit_warn_msg: "Estás cerca de agotar el presupuesto mensual de esta categoría. Quedan {remaining}.",
        extra_opt_general: "Margen disponible general de este mes",
        extra_opt_proportional: "Repartir proporcionalmente entre las categorías del mes",
        extra_opt_savings: "Enviar directamente a Ahorros Acumulados Libres",
        extra_opt_cat: "Asignar a {name}",
        detail_periodic_sub: "{due} cobrados hoy {of} {total} ({pct}%)",
        detail_periodic_empty_info: "No hace falta configurarlo al inicio: añade, edita o elimina tus suscripciones mensuales cuando quieras.",
        detail_periodic_active_info: "Dentro del ciclo actual ({range}): se han alcanzado {due} de {total} suscripciones programadas ({pct}% de la barra).",
        detail_spent_month_word: "del mes",
        detail_goal_spent_banner: "Además, has pagado <strong>{amount}</strong> en esta categoría con <strong>Metas de Ahorro</strong> (no descontados del límite del mes).",
        detail_savings_spent_banner: "Además, has pagado <strong>{amount}</strong> en esta categoría desde tus <strong>Ahorros Acumulados Libres</strong> (no descontados del límite del mes).",
        err_delete_savings_below_goals_msg: "No puedes borrar este ingreso de ahorros porque ya tienes {goalsTotal} asignados a Metas de Ahorro. Retira primero fondos de alguna meta.",
        extra_income_detail_msg: "Ingreso registrado de {amount} el {date} ({time}). Si quieres corregirlo, puedes borrarlo y volver a registrarlo.",
        detail_search_empty_title: "Sin resultados para la búsqueda",
        detail_search_empty_desc: "Prueba con otra palabra o importe.",
        cfg_sync_palette_title: "Cambiar colores automáticamente con el tema",
        cfg_sync_palette_desc: "Si está activo, al cambiar de tema se actualizan los colores de las Categorías y Huchas.",
        cfg_themes_section_title: "1. Universos Temáticos",
        cfg_shapes_section_title: "2. Forma de los Botones y Partículas",
        cfg_btn_shape_label: "Forma de los botones",
        shape_squircle: "Squircle Moderno",
        shape_pill: "Píldora Total",
        shape_sharp: "Corte Técnico",
        cfg_card_style_label: "Relieve de las tarjetas",
        cstyle_glass: "Cristal (Glass)",
        cstyle_soft: "Relieve 3D",
        cstyle_bordered: "Borde Marcado",
        cfg_ambient_title: "Partículas ambientales en movimiento",
        cfg_ambient_desc: "Nieve, abejas, pétalos, chispas y estrellas.",
        cfg_cats_banner: "Arrastra las categorías desde los puntos para cambiar su orden. <strong>Costes Periódicos</strong> se mantiene siempre en la última posición fija.",
        cfg_periodic_sub_title: "Suscripciones dentro de Costes Periódicos",
        btn_add_short: "+ Añadir",
        cfg_cat_fixed_badge: "Fijo",
        cfg_cat_periodic_sub: "Siempre al final · Suma: {amount}",
        cfg_cat_per_month: "{amount} / mes",
        cfg_base_income_label: "Ingreso mensual base predeterminado (€)",
        cfg_acc_savings_label: "Ahorro Acumulado (€)",
        cfg_advisor_window_title: "Ventana de análisis para la pestaña Consejos",
        cfg_advisor_window_desc: "Número de meses cerrados (mínimo 3) para calcular la media y la dispersión de cada categoría:",
        cfg_test_mode_title: "Modo Prueba: Mostrar botón \"Cerrar mes\"",
        cfg_test_mode_desc: "El cierre real es automático cada día de inicio de ciclo. Desactívalo cuando no quieras ver el botón de prueba.",
        btn_save_params: "Guardar Parámetros",
        cfg_notif_monthly_title: "Resumen mensual Wrapped de ahorros",
        cfg_notif_monthly_desc: "Animación al final del ciclo con el ahorro conseguido.",
        cfg_notif_inact_title: "Recordatorio por días de inactividad",
        cfg_notif_inact_desc: "Aviso si llevas días sin anotar movimientos.",
        cfg_notif_budget_title: "Alertas al alcanzar el 90% o 100% de una categoría",
        cfg_notif_budget_desc: "Aviso inmediato al registrar un gasto que agota el ámbito.",
        cfg_notif_days_label: "Días inactivo para aviso",
        cfg_notif_hour_label: "Hora preferida de aviso",
        btn_save_notifs: "Guardar Notificaciones",
        btn_save_profile: "Guardar Información del Perfil",
        cfg_backup_full_title: "Copias de Seguridad Completas",
        cfg_backup_full_desc: "Guarda una copia de seguridad en tu dispositivo o carga una existente. Compatible con versiones futuras de la aplicación.",
        cfg_export_reset_title: "Exportación Excel y Reinicio",
        cfg_export_reset_desc: "Descarga todos los movimientos en formato tabla (.CSV) para abrirlos en Excel, o reinicia la aplicación desde cero.",
        btn_export_csv: "Exportar Excel (.CSV)",
        btn_reset_data: "Reiniciar datos",
        reset_confirm_title: "¿Reiniciar todos los datos?",
        reset_confirm_msg: "Esta acción borrará los datos actuales del dispositivo y volverá al asistente inicial.",
        btn_confirm_reset: "Sí, borrar y reiniciar",
        csv_headers: "Fecha;Hora;Mes;Tipo;Categoría;Meta_Ahorro;Etiqueta;Concepto;Importe_EUR;Estado",
        csv_status_pending: "Pendiente",
        csv_status_shared: "Bizum Pendiente",
        csv_status_done: "Completado",
        cat_modal_edit_title: "Editar Categoría",
        cat_modal_new_title: "Nueva Categoría",
        label_cat_name: "Nombre de la categoría",
        ph_cat_name: "Ej: Deporte, Mascotas...",
        label_cat_limit: "Límite mensual asignado (€)",
        label_theme_palette: "Paleta de colores del tema actual",
        btn_save_cat: "Guardar Categoría",
        per_modal_edit_title: "Editar Suscripción / Coste Periódico",
        per_modal_new_title: "Nuevo Coste Periódico Mensual",
        per_modal_desc: "Indica el importe y el día del mes en que se cobra. La barra de Costes Periódicos se llenará automáticamente cuando llegue ese día dentro de tu ciclo.",
        label_per_name: "Nombre de la suscripción o coste fijo",
        ph_per_name: "Ej: Spotify, Gimnasio, Cuota...",
        label_per_amount: "Importe mensual (€)",
        label_per_day: "Día del mes (1-31)",
        btn_save_per: "Guardar Coste Periódico",
        settle_modal_title: "Liquidar Coste Compartido / Bizum",
        settle_movement_label: "Movimiento:",
        settle_pending_label: "Importe pendiente actual:",
        settle_already_label: "Ya liquidado anteriormente:",
        settle_initial_label: "Importe inicial:",
        settle_returned_label: "Importe devuelto ahora por Bizum / efectivo (€)",
        settle_keep_pending_label: "¿Queda todavía algún otro Bizum pendiente en esta compra?",
        btn_confirm_settle: "Confirmar Liquidación",
        adv_badge_over: "Prioridad Alta · Exceso Recurrente",
        adv_reason_over_consec: "{count} meses consecutivos",
        adv_reason_over_total: "{count} de los últimos {n} meses",
        adv_reason_over: "Te has pasado del presupuesto de {budget} durante {when} (gastos: {history}; media: {mean}). Te recomendamos ajustar el límite a tu gasto real o revisar qué pagos disparan esta categoría.",
        adv_action_up: "Subir límite a {limit}",
        adv_badge_irregular: "Prioridad Alta · Gasto Muy Irregular",
        adv_reason_irregular: "Aunque tu media es de {mean} (presupuesto: {budget}), hay mucha diferencia entre meses ({history}, con una oscilación de {range}). No es aconsejable bajar el presupuesto a la media porque los meses altos te quedarías corto: revisa estos picos puntuales o anota las compras extraordinarias en 'No Regulares Previstos'.",
        adv_badge_down: "Optimización · Puedes Bajar el Presupuesto",
        adv_reason_down: "Tus costes de los últimos {n} meses son muy regulares ({history}) y tu media real es de {mean}, bastante por debajo de los {budget} asignados. Como el gasto es estable, puedes bajar el límite a {limit} y sumar +{save}/mes a tu ahorro previsto.",
        adv_action_down: "Bajar límite a {limit}",
        adv_badge_ok: "Correcto · Presupuesto Bien Ajustado",
        adv_reason_ok: "Buen control mensual: tu media de los últimos {n} meses es de {mean} ({history}), mantenida de forma estable y bien alineada con tu presupuesto actual de {budget}. No hace falta hacer cambios.",
        adv_locked_badge: "Asistente Estadístico Financiero",
        adv_locked_title: "Disponible a partir de los 3 meses de historial",
        adv_locked_desc: "Este apartado analizará tus hábitos reales cuando hayas completado un mínimo de <strong>3 meses</strong> para ofrecerte consejos fiables sin distorsiones puntuales.",
        adv_locked_progress: "Progreso actual: {done} de 3 meses cerrados",
        adv_locked_how_title: "¿Cómo te ayudará este asistente?",
        adv_locked_li1: "<strong>Cálculo de media y dispersión:</strong> Si gastas menos del presupuesto de forma regular, te aconsejará bajar el límite a la media para ahorrar más.",
        adv_locked_li2: "<strong>Detección de irregularidades:</strong> Si tienes meses con mucha diferencia, detectará la volatilidad y te avisará para repartir mejor los costes.",
        adv_locked_li3: "<strong>Prioridad por semáforo:</strong> Ordenará las categorías en Rojo (críticas o irregulares), Naranja (optimizables) y Verde (bien ajustadas).",
        adv_active_badge: "Análisis activo · Últimos {n} meses cerrados",
        adv_active_desc: "Diagnóstico ordenado por prioridad según la media y la estabilidad mensual de cada categoría:",
        adv_current_limit: "Límite actual:",
        adv_mean_label: "Media:",
        adv_minmax_label: "Mín/Máx:",
        adv_updated_title: "Parámetro actualizado",
        adv_updated_msg: "Se ha ajustado el límite mensual de {cat} a {limit}.",
        help_backup_title: "Copia de Seguridad Compatible",
        help_backup_body: "Permite exportar todos tus datos a una copia de seguridad e importarla en cualquier momento o en futuras versiones de la app.",
        help_profile_title: "Tu Perfil y Cumpleaños",
        help_profile_body: "Tu nombre personaliza la aplicación y tu fecha de nacimiento permite recordarte el día de tu cumpleaños que puedes guardar tus regalos en la Bolsa de Regalos.",
        help_base_income_title: "Presupuesto Mensual Base",
        help_base_income_body: "Es la cantidad de dinero que tienes disponible cada mes de forma fija. La diferencia entre este ingreso y los costes totales esperados determina tu Ahorro Previsto.",
        help_cycle_day_title: "Ciclo Personalizado (Día X a X-1)",
        help_cycle_day_body: "Si cobras un día distinto al 1 (ej. el día 25), tu ciclo financiero irá exactamente del día 25 de un mes al 24 del mes siguiente.",
        help_initial_savings_title: "Ahorros acumulados iniciales",
        help_initial_savings_body: "Si ya tienes dinero ahorrado antes de usar la app, indícalo aquí para partir de tu cifra real.",
        help_gift_wallet_title: "Bolsa de Dinero de Regalos",
        help_gift_wallet_body: "Es una hucha independiente para regalos recibidos. Este saldo NUNCA se reinicia a final de mes y gastar de aquí no resta de tu presupuesto mensual.",
        help_categories_onb_title: "Categorías y Costes Periódicos",
        help_categories_onb_body: "Puedes ordenar y ajustar tus categorías habituales. 'Costes Periódicos' se sitúa siempre al final y podrás añadir suscripciones cuando quieras.",
        help_notifications_title: "Notificaciones e Instalación PWA",
        help_notifications_body: "Activa los avisos para recibir recordatorios de actividad, alertas de presupuesto y el resumen Wrapped. También puedes instalar la app para usarla offline a pantalla completa.",
        help_periodic_costs_title: "Funcionamiento de Costes Periódicos",
        help_periodic_costs_body: "Son pagos fijos programados para un día concreto del mes. La barra se llena automáticamente a medida que llegan los días programados dentro de tu ciclo.",
        help_irregular_costs_title: "Costes No Regulares e Imprevistos",
        help_irregular_costs_body: "Sirve para pagos fuera de la rutina mensual: 'No Regulares Previstos' o 'Imprevistos'.",
        help_shared_cost_title: "Gasto Compartido / Bizum Pendiente",
        help_shared_cost_body: "Actívalo cuando adelantes dinero de una compra compartida. Al recibir el Bizum podrás pulsar 'Liquidar' para descontar la parte devuelta.",
        help_advisor_title: "Asistente Estadístico de Consejos (Mínimo 3 Meses)",
        help_advisor_body: "Cuando tienes al menos 3 meses de historial, analiza la media y la dispersión de tus gastos, ordenando los consejos con el semáforo de prioridad.",
        help_savings_goals_title: "Metas y Sub-huchas de Ahorro",
        help_savings_goals_body: "Te permite repartir tu Ahorro Acumulado en objetivos concretos (ej. Viaje Navidad: 300 €). Puedes cambiar el color de cada hucha o sincronizarla con el tema activo, y gastar dinero de ella sin restar de tu presupuesto mensual.",
        confirm_delete_tx_title: "¿Eliminar movimiento?",
        confirm_delete_tx_msg: "Este movimiento se eliminará y se actualizarán los saldos del ciclo.",
        confirm_delete_per_title: "¿Eliminar coste periódico?",
        confirm_delete_per_msg: "Se eliminará la suscripción periódica y su cargo del ciclo actual.",
        confirm_finish_goal_title: "¿Finalizar esta meta?",
        confirm_finish_goal_msg: "La meta '{name}' se eliminará y los {amount} asignados volverán a tus ahorros libres.",
        btn_confirm_finish: "Sí, finalizar",
        closed_cycle_guard_title: "Ciclo ya cerrado",
        closed_cycle_guard_msg: "Este mes ya está cerrado y consolidado en los ahorros acumulados. Solo se puede consultar en modo histórico.",
        cfg_savings_below_goals_title: "Ahorro inferior a las metas",
        cfg_savings_below_goals_msg: "Los Ahorros Acumulados Totales no pueden ser inferiores al total asignado a tus metas ({goalsTotal}).",
        err_overdraft_title: "Saldo insuficiente",
        err_gift_overdraft_msg: "No puedes gastar más del saldo disponible en la Bolsa de Regalos ({avail}).",
        err_goal_overdraft_msg: "El importe supera el saldo disponible en la hucha seleccionada ({avail}).",
        err_savings_overdraft_msg: "El importe supera tus Ahorros Acumulados libres ({avail}).",
        donut_empty_label: "Sin gastos"
    },
    en: {
        app_title: "Finance & Savings",
        aria_help: "Help",
        aria_menu_settings: "Menu & Settings",
        aria_specials: "Specials",
        aria_privacy: "Privacy",
        aria_add_movement: "Add movement",
        aria_close: "Close",
        title_month_selector: "Switch or view month",
        title_specials_btn: "Specials: Gift Wallet & Irregular / Unexpected Costs",
        title_privacy_mode: "Privacy Mode",
        title_layout_list: "List View",
        title_layout_mosaic: "Mosaic View (2-column with progress outline)",
        title_delete_movement: "Delete this movement",
        default_user_name: "User",
        onb_step1_title: "Welcome",
        onb_step1_desc: "Select your language and visual aesthetic.",
        label_language: "Language",
        label_theme_mode: "Visual style",
        theme_winter_short: "Polar Winter",
        theme_bees_short: "Beehive",
        theme_spring_short: "Spring",
        theme_roses_short: "Rose Field",
        theme_summer_short: "Coastal Summer",
        theme_autumn_short: "Forest Autumn",
        theme_galaxy_short: "Galaxy",
        theme_ink_light_short: "White Ink",
        theme_ink_dark_short: "Black Ink",
        theme_winter_name: "Polar Winter",
        theme_winter_desc: "Glacier Liquid with translucent glass, deep polar blue and caustic sheen",
        theme_bees_name: "Beehive",
        theme_bees_desc: "Warm golden nectar with honeyed glass, luminous amber and soft pollen",
        theme_spring_name: "Spring",
        theme_spring_desc: "Botanical emerald, fresh mint and sakura blush with liquid frosted glass",
        theme_roses_name: "Rose Field",
        theme_roses_desc: "Velvety ruby rose petals with airy translucent cards and soft daylight",
        theme_summer_name: "Coastal Summer",
        theme_summer_desc: "Mediterranean turquoise, sunlit gold and warm coastal sand liquid glass",
        theme_autumn_name: "Forest Autumn",
        theme_autumn_desc: "Twilight burgundy, burnished copper and warm gold over luminous parchment",
        theme_galaxy_name: "Galaxy",
        theme_galaxy_desc: "Deep cosmic night with smoked glass cards and cyan starlight rims",
        theme_ink_light_name: "White Ink (Editorial B&W)",
        theme_ink_light_desc: "Pure high-contrast black on white with zero transparency or gray",
        theme_ink_dark_name: "Black Ink (Editorial B&W)",
        theme_ink_dark_desc: "Pure inverted white on black with zero transparency or gray",
        onb_backup_title: "Already have a backup?",
        onb_backup_desc: "Load your backup to configure the application instantly.",
        btn_import_backup: "Import backup copy",
        btn_export_backup: "Export backup copy",
        onb_step2_title: "Your Profile",
        onb_step2_desc: "Personalize your experience. These fields are required.",
        label_firstname: "First name",
        label_lastname: "Last name",
        ph_firstname: "Enter your first name",
        ph_lastname: "Enter your last name",
        err_profile_required: "Please enter your first name, last name, and a valid birth date to continue.",
        label_birthdate: "Date of birth",
        onb_birthdate_hint: "On your birthday we'll suggest adding gifts to your independent wallet.",
        onb_step3_title: "Base Monthly Budget",
        onb_step3_desc: "How much money do you plan to earn or allocate each month by default?",
        label_cycle_start_day: "Cycle start day (1-28)",
        label_initial_savings: "Initial savings (€)",
        label_initial_gifts: "Initial Gift Wallet balance (Optional)",
        onb_step4_title: "Monthly Categories",
        onb_step4_desc: "Drag to reorder or adjust each category limit. Periodic Costs are always placed at the end and can be added anytime.",
        label_unallocated: "Projected monthly savings (unallocated):",
        btn_add_category: "+ New Category",
        btn_add_periodic: "+ Add Periodic Cost",
        onb_step5_title: "All Set",
        onb_step5_desc: "Enable smart reminders and install the app to your home screen.",
        notif_monthly_title: "Monthly Wrapped summary",
        notif_monthly_desc: "End-of-month celebration with your total savings.",
        notif_inactivity_title: "Inactivity reminder",
        notif_inactivity_desc: "Gentle nudge if you haven't logged expenses for days.",
        notif_budget_alerts_title: "Category limit alerts",
        notif_budget_alerts_desc: "Alerts when reaching 90% or 100% of a category's budget.",
        btn_activate_device_notif: "Enable device notifications",
        install_tip_title: "Full-Screen Installation:",
        install_tip_desc: "On Android (Chrome) tap 'Install app'. On iPhone (Safari) tap Share and 'Add to Home Screen'.",
        btn_install_pwa: "Install app on device",
        install_ready_desc: "This app is ready to install directly onto your device.",
        install_ios_desc: "On iPhone or iPad (Safari), tap Share and choose 'Add to Home Screen'.",
        install_already_installed: "The app is already running in installed (standalone) mode.",
        notif_perm_granted_title: "Notifications enabled",
        notif_perm_granted_msg: "You will receive savings and activity reminders on your device.",
        notif_perm_saved_title: "Preference saved",
        notif_perm_saved_msg: "You can manage notification permissions in Settings anytime.",
        notif_unsupported_title: "In-app notifications",
        notif_unsupported_msg: "This browser does not support external system notifications; all alerts will appear inside the app.",
        notif_perm_status_label: "Device notifications",
        notif_perm_granted_badge: "Enabled",
        notif_perm_denied_badge: "Blocked",
        notif_perm_default_badge: "Not set",
        notif_perm_unsupported_badge: "In-app only",
        btn_back: "Back",
        btn_next: "Next",
        btn_finish: "Get Started",
        past_month_banner_default: "Viewing a historical cycle",
        past_month_viewing: "Viewing history: {month} ({range})",
        btn_return_current_month: "Return to current cycle",
        hero_available_month: "AVAILABLE THIS MONTH",
        hero_total_saved_mode: "TOTAL ACCUMULATED SAVINGS",
        hero_tap_switch: "Tap to switch view",
        hero_tap_to_cats: "Categories ↻",
        hero_tap_to_savings: "Savings ↻",
        hero_cycle_custom: "Custom cycle (Day {day}): {range}",
        hero_cycle_monthly: "Monthly cycle: {range}",
        hero_expected_costs: "Total expected costs this month:",
        hero_status_month: "Budget usage",
        hero_status_goals: "Savings assigned to goals",
        hero_free_vs_goals: "Free savings / In goals:",
        hero_projected_month: "Projected to save this month:",
        hero_gift_pill: "Gift money:",
        btn_extra_income_month: "Extra income",
        btn_close_month: "Close month (Test)",
        title_categories_status: "Monthly Categories",
        btn_reorder_edit: "Customize",
        btn_create_goal: "New Savings Goal",
        btn_view_month_cats: "View Monthly Categories",
        title_savings_goals: "Savings Goals & Sub-wallets",
        goals_auto_pct_badge: "{pct}% auto at month end",
        tl_mode_list: "List",
        tl_mode_calendar: "Calendar",
        tl_count_one: "{count} movement",
        tl_count_many: "{count} movements",
        tl_sum_expenses: "Cycle expenses",
        tl_sum_income: "Cycle income",
        ph_timeline_search: "Search timeline by concept, category or amount...",
        btn_filters_label: "Filters",
        btn_reset_tl_filters: "Clear filters",
        tl_date_cycle: "This cycle",
        tl_date_all: "Always (All)",
        tl_date_since: "Since month...",
        tl_date_exact: "Specific month",
        tl_flag_shared: "Pending split",
        tl_flag_specials: "Irregular & Unexpected",
        tl_flag_gifts: "Gift Wallet",
        tl_flag_goals: "Paid via Goals",
        tl_flag_periodic: "Periodic Costs",
        tl_flag_pending: "Pending execution",
        tl_flag_high: "Amount ≥ €50",
        cal_in_cycle: "Inside cycle",
        cal_out_cycle: "Outside cycle",
        wd_mon: "Mo",
        wd_tue: "Tu",
        wd_wed: "We",
        wd_thu: "Th",
        wd_fri: "Fr",
        wd_sat: "Sa",
        wd_sun: "Su",
        filter_group_date: "1. Date & Period",
        filter_group_cats: "2. Categories (select multiple)",
        filter_group_more: "3. More (Status, Specials & #Tags)",
        btn_back_home: "← Back to home",
        tag_never_resets: "Persistent wallet · Never resets",
        gift_wallet_title: "Gift Money Wallet",
        gift_wallet_desc: "Independent fund for gifts. Spending from here never deducts from your monthly budget.",
        btn_gift_in: "+ Add Gift",
        btn_gift_out: "- Spend Gift",
        btn_gift_show_more: "View all movements",
        btn_gift_show_more_count: "View all movements ({count})",
        btn_gift_show_less: "Show less",
        irr_cycle_badge_default: "Current cycle + Pending execution",
        irr_cycle_badge: "Cycle {month} + Pending execution",
        irregular_section_title: "Irregular & Unexpected Costs",
        irregular_section_desc: "Planned non-regular payments (can be marked as pending at month start) or unexpected emergencies.",
        btn_add_planned: "+ Planned Irregular",
        btn_add_unexpected: "+ Unexpected",
        title_analytics: "Analytics",
        kpi_total_accumulated: "Accumulated Savings",
        kpi_month_spent: "Spent This Month",
        chart_donut_title: "Distribution of this month's costs",
        chart_tap_slice_hint: "Tap a color",
        donut_mode_month: "Monthly Budget",
        donut_mode_all: "Total Spending (+Goals/Gifts)",
        chart_bars_title: "Execution & Pace by Category",
        pace_day_default: "Day 1",
        pace_day_badge: "Day {elapsed}/{total} of cycle ({pct}%)",
        chart_bars_subtitle: "Compares actual spending vs. limit. The vertical marker shows today's theoretical point in your cycle.",
        chart_history_title: "Monthly Costs (6 Months)",
        chart_tap_bar_hint: "Tap a month",
        title_advisor_tab: "Financial Advice & Diagnostics",
        nav_home: "Categories",
        nav_timeline: "Activity",
        nav_specials: "Specials: Gifts & Irregulars",
        nav_analytics: "Analytics",
        nav_advisor: "Advice",
        drawer_language: "App language",
        drawer_config_title: "Configuration & Management",
        cfg_personalization: "Personalization & Theme Studio",
        cfg_personalization_sub: "Winter, Roses, Bees, Spring, Summer, Autumn, Galaxy & B&W Ink",
        hero_back_title: "SAVINGS FUND & GOALS",
        hero_back_total_accum: "Total accumulated: {amount}",
        hero_back_return: "Back",
        hero_back_goals_active_one: "{count} Active Goal",
        hero_back_goals_active_many: "{count} Active Goals",
        hero_back_empty_goals: "Create your first savings goal to track your targets.",
        hero_back_monthly_proj: "{amount} projected this month",
        hero_back_new_goal: "New Goal",
        cats_active_one: "{count} Active",
        cats_active_many: "{count} Active",
        analytics_filter_all: "All",
        analytics_filter_fixed: "Fixed",
        analytics_filter_variable: "Variable",
        analytics_filter_other: "Other",
        af_all: "All",
        af_fixed: "Fixed",
        af_variable: "Variable",
        af_other: "Other",
        btn_back_short: "Back",
        btn_new_goal_short: "New Goal",
        btn_view_details: "View details",
        chart_modal_title: "Chart Details",
        kpi_daily_avg: "Daily Average",
        kpi_accum_sub: "+{amount} this month",
        kpi_accum_sub_neg: "{amount} this month",
        kpi_spent_prefix: "Spent: {amount}",
        donut_total_badge: "Total: {amount}",
        donut_leader_label: "TOP",
        chart_history_6m_title: "Monthly Costs (6 Months)",
        history_avg_badge: "Avg: {amount}",
        history_current_pill: "Current",
        history_trend_down: "Spending is down {pct}% vs last month",
        history_trend_up: "Spending is up {pct}% vs last month",
        history_trend_flat: "Spending is steady vs last month",
        history_trend_single: "Close more months to compare the 6-month trend",
        history_view_details: "View details",
        analytics_insight_title: "SAVINGS INSIGHT",
        analytics_insight_positive: "At your current pace of {daily}/day, you are on track to save ~{proj} this cycle ({days} days left).",
        analytics_insight_warn: "Watch out: at {daily}/day, projected spending exceeds budget by {over} ({days} days left).",
        analytics_insight_empty: "Log expenses in this cycle to calculate your daily savings projection.",
        chart_modal_donut_title: "Detailed Expense Breakdown",
        chart_modal_donut_sub: "Tap any slice or row to highlight a category · {month}",
        chart_modal_history_title: "Stacked History & Savings (6 Months)",
        chart_modal_history_sub: "Tap a bar or month to inspect its full breakdown",
        chart_modal_savings_title: "Savings Evolution",
        chart_modal_savings_sub: "Explore cumulative balance growth or monthly savings achieved",
        sav_mode_accumulated: "Accumulated",
        sav_mode_monthly: "Monthly",
        sav_stat_total: "Total accumulated",
        sav_stat_avg: "Monthly average",
        sav_stat_projected: "Current projection",
        sav_stat_best: "Best month",
        history_hide_details: "Hide details",
        drawer_cycle_day_fmt: "Day {day}",
        drawer_sec_appearance: "APPEARANCE",
        drawer_sec_budget: "BUDGET",
        drawer_sec_system: "DATA & SYSTEM",
        drawer_group_appearance: "APPEARANCE",
        drawer_group_budget: "BUDGET",
        drawer_group_system: "DATA & SYSTEM",
        drawer_theme_visual: "Visual theme",
        drawer_budget_cycle: "Budget & cycle",
        drawer_cats_limits: "Categories & limits",
        drawer_export_backup: "Export data / Backup",
        drawer_security_note: "Your data stays 100% locally on your device.",
        kpi_savings_tap_hint: "Tap to view savings evolution",
        advisor_kicker: "SMART INSIGHTS",
        advisor_subtitle: "Statistical recommendations based on your real history",
        drawer_row_theme: "Visual theme",
        drawer_row_lang: "Language",
        drawer_row_privacy: "Privacy mode",
        drawer_row_budget: "Budget & cycle",
        drawer_row_cats: "Categories & limits",
        drawer_row_profile: "User profile",
        drawer_row_notifs: "Notifications & alerts",
        drawer_row_backup: "Export data / Backup",
        drawer_menu_style: "Menu style",
        drawer_menu_tone: "Menu style",
        menu_tone_dark: "Dark",
        menu_tone_light: "Light",
        menu_tone_auto: "Auto",
        glyph_tab_icons: "Icons",
        glyph_tab_emojis: "Emojis",
        drawer_bug_report: "Bugs & ideas",
        bug_report_title: "Bugs & ideas",
        bug_report_subtitle: "Share any bug or feature idea to help us make the app even better.",
        bug_type_label: "What would you like to send?",
        bug_type_idea: "Idea / Feature",
        bug_type_visual: "Visual / Design",
        bug_type_calc: "Calculations",
        bug_type_action: "Button / Action",
        bug_type_other: "Other",
        bug_desc_label: "Details (brief)",
        bug_desc_ph: "Briefly describe the issue or screen where it occurred...",
        bug_desc_idea_ph: "Briefly share your idea or improvement...",
        bug_tech_label: "Include technical details (theme, language, version — no financial data)",
        bug_send_btn: "Send report",
        bug_sending_btn: "Sending...",
        bug_sent_title: "Thanks! Report sent.",
        bug_sent_desc: "We received your message. Thank you for helping improve the app!",
        bug_offline_msg: "Could not send directly right now. Use a quick option below to send or copy the report:",
        bug_activation_msg: "Automatic delivery requires web activation or network access. Use one of the quick options below:",
        bug_local_mode_msg: "You are running the app in local file mode. Send the report in one tap or copy it to the clipboard:",
        bug_fallback_mailto: "Open pre-filled email",
        bug_fallback_copy: "Copy report",
        bug_copied_toast: "Report copied to clipboard!",
        wrapped_total_spent: "Total Spent",
        wrapped_savings_rate: "Savings Rate",
        wrapped_total_spent_label: "Total Spent",
        wrapped_savings_rate_label: "Savings Rate",
        drawer_news: "News & announcements",
        news_modal_title: "News & announcements",
        news_btn_refresh: "Check",
        news_btn_close: "Got it",
        news_empty: "No new announcements right now. Updates and new themes will appear here.",
        news_checking: "Checking for news...",
        news_offline: "Offline. Showing cached announcements.",
        news_type_actualitzacio: "Update",
        news_type_tema: "New Theme",
        news_type_avis: "Notice",
        news_type_novetat: "News",
        sw_update_title: "New version available",
        sw_update_desc: "Save a backup copy just in case before applying the update.",
        sw_update_btn: "Update",
        sw_update_backup_btn: "Backup",
        notif_consent_title: "Enable notifications?",
        notif_consent_desc: "We'll notify you about monthly summaries, category budget limits, and activity reminders. You can change this anytime in Settings.",
        notif_consent_allow: "Allow notifications",
        notif_consent_deny: "Don't allow",
        onb_notif_choice_title: "Notification permission",
        onb_notif_choice_desc: "Choose whether to receive smart reminders on your device. You can change this anytime in Settings.",
        onb_notif_choice_error: "Please choose whether to allow or deny notifications to continue.",
        cat_uncategorized_name: "Uncategorized",
        cat_uncategorized_pill: "Uncategorized (one-off)",
        cfg_backup_reminder_toggle: "Automatic backup reminder (every 30 days)",
        backup_rem_title: "Backup reminder",
        backup_rem_msg: "It has been {days} days since your last backup. Save a JSON file to keep all your data safely protected.",
        backup_rem_btn: "Save backup now",
        adv_date_tip: "Tip: log each expense on its real date so spending patterns and advice stay accurate.",
        adv_patterns_title: "Your Patterns",
        adv_pat_badge_alert: "Heads up",
        adv_pat_badge_info: "Info",
        adv_pat_badge_positive: "Great streak",
        adv_pat_ant_title: "Small frequent expenses detected",
        adv_pat_ant_desc: "You logged {count} small purchases (≤ €10) totaling {total}. Trimming a couple per week frees extra room.",
        adv_pat_seasonal_title: "Seasonal / lumpy spending ({cat})",
        adv_pat_seasonal_desc: "This category alternates high months ({max}) and quiet months ({min}). That's normal seasonal spending — judge it calmly by its 3-month average ({mean}).",
        adv_pat_weekend_title: "Weekend pattern",
        adv_pat_weekend_desc: "{pct}% of your regular spending happens between Friday and Sunday. Purely informative insight on your weekly rhythm.",
        adv_pat_early_title: "Early-cycle concentration",
        adv_pat_early_desc: "{pct}% of monthly spending occurs in the first 10 days of the cycle. Keeping buffer for the second half helps steady pacing.",
        adv_pat_fixed_title: "Fixed / periodic cost weight",
        adv_pat_fixed_desc: "Your recurring subscriptions and bills represent {pct}% ({amount}) of your base monthly budget.",
        adv_pat_streak_title: "Positive savings streak",
        adv_pat_streak_desc: "You have {months} consecutive closed months with positive savings. Great consistency!",
        adv_goal_proj_title: "Goal Projection",
        adv_goal_proj_text: "If you save {extra} more over the next 3 months, you'll get closer to «{goal}» roughly {months} month(s) sooner.",
        adv_fb_title: "Was this diagnosis helpful?",
        adv_fb_useful: "Useful",
        adv_fb_inaccurate: "Not accurate",
        adv_fb_note_ph: "Optional short comment...",
        adv_fb_send: "Send",
        adv_fb_thanks: "Thanks! Your feedback helps us improve advice.",
        adv_card_fb_q: "Was this helpful?",
        adv_card_fb_thanks_short: "Thanks for rating ✓",
        adv_pat_window_pill: "{n}-month baseline",
        adv_pat_drift_title: "Upward trend: {cat}",
        adv_pat_drift_desc: "This category rose for {months} straight months (from {first} to {last}). Worth checking if this pace fits.",
        adv_pat_outlier_title: "Single standout purchase ({cat})",
        adv_pat_outlier_desc: "One purchase of {amount} makes up {pct}% of {cat} this month — a one-off spike, not a daily habit.",
        home_uncat_title: "Uncategorized (One-off)",
        home_uncat_sub: "{count} one-off movements this month",
        home_uncat_tap_hint: "View in Movements →",
        annual_btn_title: "Annual Summary (Wrapped)",
        annual_btn_sub: "Max, min, 12-month charts & year-over-year comparison",
        annual_modal_title: "Annual Summary",
        annual_yoy_title: "Comparison vs {prevYear}",
        annual_yoy_none: "Once you have data from more than one year, year-over-year comparison will appear here.",
        annual_kpi_income: "Total Income",
        annual_kpi_spent: "Total Spent",
        annual_kpi_saved: "Total Saved",
        annual_kpi_rate: "Savings Rate",
        annual_kpi_max: "Peak Month",
        annual_kpi_min: "Lowest Month",
        annual_chart_title: "12-Month Breakdown",
        annual_chart_avg: "Avg: {avg}/mo",
        annual_cats_title: "Annual Category Ranking",
        annual_cats_empty: "No expenses logged for this year yet.",
        annual_hl_title: "Year Highlights & Patterns",
        annual_hl_streak: "Best positive streak",
        annual_hl_txs: "Logged movements",
        annual_hl_goals: "Goals completed",
        annual_hl_ants: "Small leaks (≤ 10 €)",
        btn_send_to_month: "Send to month",
        s2m_title: "Send savings to month",
        s2m_avail: "Free savings available to transfer: {avail}",
        s2m_amount_label: "Amount to transfer (€)",
        s2m_confirm_btn: "Transfer to month",
        s2m_err_invalid: "Enter a valid amount greater than 0 €.",
        s2m_err_over: "Not enough free savings (available: {avail}).",
        s2m_done_title: "Transfer complete",
        s2m_done_msg: "{amount} transferred from free savings into this month's available budget.",
        btn_close: "Close",
        drawer_tutorial: "Interactive tutorial",
        tut_btn_skip: "Skip",
        tut_btn_prev: "Back",
        tut_btn_next: "Next →",
        tut_btn_start: "Get started!",
        tut_closed_reminder: "You can replay this tutorial anytime in Settings → Interactive tutorial.",
        tut_s1_title: "Home, Top Bar & Main Hero Card",
        tut_s1_desc: "Track your entire month at a glance from the Home screen.",
        tut_s1_b1: "The Hero card shows available balance, % used, and expected monthly costs.",
        tut_s1_b2: "Tap «+ Extra income» for one-off funds, or the eye 👁 to hide figures.",
        tut_s1_b3: "Use the top bar to switch months, open Specials (🎁/⚡), or open Settings.",
        tut_s2_title: "Add Cost (+): Amount & Calculator",
        tut_s2_desc: "The center + button includes a live calculator and quick note chips.",
        tut_s2_b1: "Built-in calculator: type expressions like 12.5+4 right into the amount box.",
        tut_s2_b2: "Tap quick chips to fill common notes in one tap.",
        tut_s2_b3: "Set the real purchase date so charts and advisor patterns stay accurate.",
        tut_s3_title: "Add Cost (+): Categories or Uncategorized",
        tut_s3_desc: "Classify regular expenses or log a one-off purchase without extra categories.",
        tut_s3_b1: "Pick any monthly budget category in a single tap.",
        tut_s3_b2: "For a one-off purchase that doesn't fit, choose «Uncategorized (one-off)».",
        tut_s3_b3: "You can also fund a purchase directly from a Savings Goal.",
        tut_s4_title: "Add Cost (+): Shared / Split",
        tut_s4_desc: "Fronted money for a shared meal or trip? Keep your budget accurate.",
        tut_s4_b1: "Enable Shared / Split mode when logging the expense.",
        tut_s4_b2: "The app flags the transaction as awaiting repayment.",
        tut_s4_b3: "Once paid back, tap Settle to recover the amount automatically.",
        tut_s5_title: "Monthly Categories & Customization",
        tut_s5_desc: "Each category calculates your daily allowance until cycle end.",
        tut_s5_b1: "Check daily allowance (€/day) and toggle between List or Grid view.",
        tut_s5_b2: "Tap any category to inspect its history or add expenses.",
        tut_s5_b3: "Tap «Customize» to create categories, pick icons/emojis, and set limits.",
        tut_s6_title: "Accumulated Savings (Back Side)",
        tut_s6_desc: "You flipped the card in 3D! View all your accumulated savings here.",
        tut_s6_b1: "See total saved funds and how much remains unallocated.",
        tut_s6_b2: "Check projected savings for the current monthly cycle.",
        tut_s6_b3: "Tap the card again anytime to flip back to your monthly budget.",
        tut_s7_title: "Savings Goals & Sub-Wallets",
        tut_s7_desc: "Organize your savings into concrete goals and track progress.",
        tut_s7_b1: "Create goals (trips, emergency fund, car...) with custom icons and colors.",
        tut_s7_b2: "Use «+ Deposit» to move funds between free savings and any goal.",
        tut_s7_b3: "Set an auto % to fill goals automatically at month end.",
        tut_s8_title: "Movements: Edit, Repeat & Splits",
        tut_s8_desc: "Update or duplicate any transaction in seconds from your timeline.",
        tut_s8_b1: "Tap any row to edit amount, category, or delete it.",
        tut_s8_b2: "Tap «Repeat» to copy a frequent purchase with today's date in 1 tap.",
        tut_s8_b3: "Settle pending splits right from the list.",
        tut_s9_title: "Movements: Search, Filters & Calendar",
        tut_s9_desc: "Find any expense quickly and inspect spending day by day.",
        tut_s9_b1: "Filter by keyword, movement type, categories, tags, or date range.",
        tut_s9_b2: "Switch to Calendar view to spot which days you spend most.",
        tut_s9_b3: "Log real purchase dates so your calendar and patterns stay accurate.",
        tut_s10_title: "Analytics: Filters & Accumulated Savings",
        tut_s10_desc: "Inspect your finances with live filters and expandable charts.",
        tut_s10_b1: "Filter the whole view by Global, Fixed, Variable, or Other.",
        tut_s10_b2: "Tap the Accumulated Savings card to open the floating detail chart.",
        tut_s10_b3: "Check your real daily average and end-of-month projection.",
        tut_s11_title: "Analytics: Donut, Pacing & 6M Trend",
        tut_s11_desc: "See where money goes and compare the last 6 months.",
        tut_s11_b1: "Tap the Donut chart to inspect full category shares and amounts.",
        tut_s11_b2: "Pacing bars compare spending against today's point in your cycle.",
        tut_s11_b3: "Tap the 6-month bar chart to compare month-by-month trends.",
        tut_s12_title: "Specials: Gift Wallet",
        tut_s12_desc: "A dedicated piggy bank for birthday and holiday gift money.",
        tut_s12_b1: "This balance is persistent: it never resets when a month closes.",
        tut_s12_b2: "Spending from Gift Wallet never reduces your monthly budget.",
        tut_s13_title: "Specials: Irregular & Uncategorized Costs",
        tut_s13_desc: "Track extraordinary one-off expenses without distorting daily pacing.",
        tut_s13_b1: "Log «Planned Irregular» (even as pending) or «Unexpected» expenses.",
        tut_s13_b2: "Leave them «Uncategorized (one-off)» and deduct from month or savings.",
        tut_s14_title: "Advisor: Your Patterns & Goals",
        tut_s14_desc: "Smart diagnosis built from your real spending history.",
        tut_s14_b1: "Spots small frequent leaks, seasonal spikes (calmly), and weekend habits.",
        tut_s14_b2: "Includes lightweight projections to reach your Savings Goals sooner.",
        tut_s15_title: "Advisor: Feedback & Real Dates",
        tut_s15_desc: "Help us tune advice quality and keep insights reliable.",
        tut_s15_b1: "Rate each tip or pattern as Useful or Not accurate and add a short note if needed.",
        tut_s15_b2: "Remember to log each purchase on its real date for accurate patterns.",
        tut_clip_uncat: "Uncategorized (one-off)",
        tut_clip_friend_owes: "Split pending · €18.00",
        tut_clip_ant: "Small leaks",
        tut_clip_weekend: "Weekends",
        tut_clip_alert: "Heads up",
        tut_clip_info: "Info",
        tut_clip_fb_note: "Optional comment...",
        tut_clip_expense: "Expense",
        tut_clip_bizum: "Split / Bizum",
        tut_clip_goal_trip: "Trip",
        tut_clip_add_goal: "+ Deposit",
        tut_clip_gifts: "Gift Wallet",
        tut_clip_unexpected: "Unexpected",
        tut_clip_apply_limit: "Apply limit →",
        tut_clip_potential: "Savings potential",
        tut_clip_budget: "Budget",
        tut_clip_goals: "Goals",
        tut_clip_new_tx: "New Movement",
        tut_clip_savings: "Accumulated Savings",
        tut_clip_themes: "9 Themes",
        tut_clip_daily: "18.50 €/day",
        tut_clip_custom: "Customize",
        tut_clip_list: "List",
        tut_clip_grid: "Grid",
        tut_clip_privacy: "Privacy Mode",
        tut_clip_auto_month: "Auto every month",
        tut_clip_rent: "Rent",
        tut_clip_gym: "Gym",
        tut_clip_stream: "Streaming",
        tut_clip_backup: "JSON Backup",
        tut_clip_news: "News",
        tut_clip_ideas: "Ideas",
        bug_empty_err: "Please enter a brief description before sending.",
        onb_periodic_title: "Periodic Costs / Fixed Subscriptions",
        onb_periodic_desc: "Optional: add monthly subscriptions or recurring bills (gym, streaming, rent...) to auto-allocate them.",
        onb_periodic_empty: "No periodic costs added yet. You can add them now or anytime later.",
        btn_onb_add_periodic: "+ Add Periodic Cost",
        cfg_ambient_section_title: "2. Ambient Effects",
        btn_close_month_dev: "Close month",
        btn_repeat: "Repeat",
        btn_repeat_movement: "Repeat",
        modal_repeat_expense_title: "Repeat Movement",
        repeat_closed_month_notice: "Copied from closed month ({oldMonth}): date set to {newDate}. Review and save when ready.",
        repeat_draft_notice: "Copy pre-filled with date {newDate}. Review details and tap Save.",
        tl_src_budget: "Budget",
        tl_src_gifts: "Gifts",
        tl_src_savings: "Savings",
        tl_src_goal: "Goal",
        cat_preview_label: "Preview",
        cat_preview_placeholder: "New category",
        drawer_trust_title: "100% local & private data",
        drawer_trust_desc: "Everything stays exclusively on your device with zero external servers.",
        tl_title: "Movements",
        tl_subtitle: "Complete activity log",
        tl_type_all: "All",
        tl_type_expense: "Expenses",
        tl_type_income: "Income",
        tl_today_label: "TODAY",
        tl_yesterday_label: "YESTERDAY",
        adv_kicker: "SMART INSIGHTS",
        adv_title_short: "Financial Advice",
        adv_subtitle: "Statistical recommendations based on your real history",
        adv_pill_red: "Critical",
        adv_pill_amber: "Warning",
        adv_pill_green: "Optimal",
        adv_potential_short: "Savings potential",
        adv_months_pill: "{n} mos",
        adv_footer_note: "Diagnostics calculated locally from your closed monthly cycles.",
        exp_amount_kicker: "ENTRY AMOUNT",
        label_amount_register: "ENTRY AMOUNT",
        adv_potential_title: "MONTHLY SAVINGS POTENTIAL",
        adv_potential_desc: "Based on the last {n} closed months · Apply suggested limits in one tap",
        adv_potential_optimal: "Balanced",
        adv_sem_label_red: "LIMIT ALERT",
        adv_sem_label_amber: "ADJUSTMENT OPPORTUNITY",
        adv_sem_label_green: "HEALTHY STATUS",
        cfg_manage_categories: "Categories & Periodic Costs",
        cfg_manage_categories_sub: "Order categories, colors & fixed subscriptions",
        cfg_monthly_params: "Budget, Cycle & Savings",
        cfg_monthly_params_sub: "Base income, payday cycle & test mode",
        cfg_notifications: "Notifications & Reminders",
        cfg_notifications_sub: "Budget alerts, inactivity & schedule",
        cfg_user_only: "User Profile",
        cfg_user_only_sub: "First name, last name & birth date",
        cfg_backup_only: "Backups & Data",
        cfg_backup_only_sub: "Export or import backup copy, CSV & reset",
        modal_add_expense_title: "Log Movement",
        ph_expense_amount: "0.00 or 12+5",
        ph_expense_note: "Tap a suggestion or type...",
        ph_expense_tag: "#WinterTrip, #Birthday...",
        ph_detail_tx_search: "Search by concept, #tag or amount...",
        label_payment_source: "Where does this money come from?",
        label_select_category: "Category",
        label_deduct_from: "Deduct from",
        deduct_from_month: "This month's remaining balance",
        deduct_from_savings: "Accumulated Savings",
        label_planned_pending: "Log as Pending to execute this month",
        label_concept: "Concept",
        label_event_tag: "Event tag (Optional, e.g. #WinterTrip)",
        label_date: "Date",
        label_time: "Time",
        label_shared_expense: "Shared cost / Pending split",
        btn_delete: "Delete",
        btn_save_movement: "Save Movement",
        detail_periodic_default_info: "The bar advances according to each subscription's scheduled billing day within the cycle.",
        periodic_scheduled_list: "Monthly Subscriptions & Periodic Costs:",
        category_movements_month: "Logged movements in this cycle:",
        btn_add_cost_here: "+ Add expense here",
        modal_extra_income_title: "Extra Income This Month",
        modal_extra_income_desc: "Increase this month's budget, split proportionally across categories or send directly to savings.",
        label_extra_destination: "Allocation target",
        btn_apply_this_month: "Apply",
        settings_title: "Settings",
        smart_alert_default_title: "Information",
        btn_ok: "Got it",
        wrapped_badge: "MONTHLY WRAPPED SUMMARY",
        wrapped_month_badge_fmt: "MONTHLY WRAPPED SUMMARY · {month}",
        wrapped_title: "Month Completed!",
        wrapped_subtitle: "Total added to your Accumulated Savings:",
        btn_close_wrapped: "Start the new month",
        wrapped_goals_dist_title: "AUTOMATIC GOAL ALLOCATION",
        remaining_label: "Left",
        of_label: "of",
        spent_label: "Spent",
        empty_cat_title: "Budget intact",
        empty_cat_desc: "No expenses logged in this category in this cycle.",
        shared_badge: "Pending split",
        btn_settle_shared: "Settle",
        pending_badge: "Pending",
        btn_execute_pending: "Execute",
        wrapped_best_cat_label: "MOST EFFICIENT CATEGORY THIS MONTH",
        err_only_emoji: "Please enter a single emoji icon (no letters or numbers).",
        backup_import_success_title: "Backup restored",
        backup_import_success_msg: "All your data, categories, and goals were imported successfully.",
        backup_import_error_title: "Invalid backup",
        backup_import_error_msg: "The selected file is not a valid compatible backup.",
        backup_filename_prefix: "finance_backup",
        csv_filename_prefix: "finance_movements",
        cat_food_name: "Food",
        cat_trans_name: "Transport",
        cat_leis_name: "Leisure",
        cat_cloth_name: "Clothing & Personal",
        cat_per_name: "Periodic Costs",
        default_cat_fallback: "Category",
        default_periodic_fallback: "Periodic cost",
        bday_alert_title: "Happy birthday, {name}!",
        bday_alert_msg: "If you receive birthday money today, you can save it directly into your independent Gift Wallet.",
        bday_quick_gift_btn: "+ Add Gift Money",
        inact_alert_title: "Activity reminder",
        inact_alert_msg: "You haven't logged any movement for {days} days. Have you had any expense or pending payment to record?",
        per_empty_title: "No periodic costs scheduled",
        per_empty_desc: "Add your monthly subscriptions or fixed bills (gym, streaming, fees) indicating which day of the month they are charged.",
        per_badge_charged: "Charged",
        per_badge_scheduled: "Scheduled",
        per_day_label: "Day {day} ({occ}) · {status}",
        per_repeats_each_cycle: "Repeats every cycle on day {day}",
        btn_edit_title: "Edit",
        btn_delete_title: "Delete",
        drag_to_sort_title: "Drag to reorder",
        drag_title: "Drag",
        month_sel_title: "Select Monthly Cycle",
        month_sel_desc: "Tap any month to inspect its movements, timeline, and charts:",
        month_badge_current: "Current",
        month_badge_closed: "Closed",
        month_cycle_prefix: "Cycle: {range}",
        month_spent_label: "Spent:",
        month_saved_label: "Saved:",
        del_cat_step2_title: "Are you sure? Final confirmation",
        del_cat_explain_empty: "You are about to permanently delete the category <strong>{cat}</strong>. It has no logged expenses, so no movements will be affected.",
        del_cat_explain_move: "You are about to delete the category <strong>{cat}</strong>.<br/><br/>Its <strong>{count} movement(s)</strong> (totaling <strong>{amount}</strong>) will be moved automatically to <strong>{target}</strong>.",
        del_cat_explain_wipe: "You are about to delete the category <strong>{cat}</strong> and <strong>permanently delete its {count} movement(s)</strong> ({amount}).",
        del_cat_cancel_hint: "If you close this dialog or press Cancel, no changes will be made.",
        btn_cancel: "Cancel",
        btn_confirm_delete: "Yes, delete",
        del_cat_step1_title: "Delete {cat} (Step 1 of 2)",
        del_cat_step1_desc: "This category contains <strong>{count} movement(s)</strong> totaling <strong>{amount}</strong>. Choose what to do before confirming:",
        del_cat_reassign_label: "Move expenses to category:",
        btn_del_cat_move: "Continue with transfer →",
        btn_del_cat_wipe: "Also delete all {count} movements →",
        btn_del_cat_keep: "Cancel and keep category",
        goals_empty_title: "No Savings Goals yet",
        goals_empty_desc: "Create sub-wallets for your goals (e.g. Winter Trip €300, Emergency Fund, Car...) and customize their color or sync with your theme.",
        btn_create_first_goal: "+ Create your first Goal",
        goal_reached_100: "Goal 100% achieved!",
        goal_eta_auto: "Auto pace ({pct}%): +{monthly}/mo · ~{months} mo(s)",
        goal_auto_contrib: "Automatic contribution: {pct}% at month end",
        goal_manual_remaining: "Manual contribution · {remaining} left",
        goal_emergency_badge: "Emergency",
        goal_accumulated_label: "Saved:",
        goal_auto_month_label: "Auto/mo:",
        btn_goal_move: "+ Move €",
        btn_goal_spend: "Spend from here",
        btn_goal_manage: "Edit / Detail",
        goal_modal_edit_title: "Edit Savings Goal",
        goal_modal_new_title: "New Savings Goal",
        label_emoji: "Emoji",
        label_goal_name: "Goal / wallet name",
        ph_goal_name: "e.g. Winter Trip, Car...",
        label_goal_target: "Total target (€)",
        label_goal_autopct: "Auto % at month end (Max {max}%)",
        label_goal_initial_alloc: "Allocate now from Free Savings (Avail: {free})",
        label_goal_auto_tag: "Automatic tag for purchases from this goal",
        ph_goal_tag: "#WinterTrip",
        label_goal_emergency: "Mark as Emergency Fund (for Unexpected costs)",
        label_goal_color: "Wallet color (Active theme palette or custom color)",
        btn_more_colors: "+ More colors",
        btn_save_goal: "Save Savings Goal",
        goal_transfer_title: "Move money: {goal}",
        goal_transfer_free: "Available Free Savings:",
        goal_transfer_current: "Current goal balance:",
        label_operation: "Operation",
        op_goal_in: "Move money from Free Savings into Goal",
        op_goal_out: "Return money from Goal to Free Savings",
        label_amount_eur: "Amount (€)",
        btn_apply_transfer: "Apply Transfer",
        goal_detail_avail_spent: "Available: {avail} · Historical spent: {spent}",
        btn_goal_edit_color: "Edit color & goal",
        btn_goal_finish: "Finish & Close Goal",
        goal_detail_tx_list_title: "Expenses paid with this goal ({tag}):",
        goal_detail_empty: "You haven't paid any expense from this goal yet.",
        btn_goal_add_expense: "+ Log expense paid with {name}",
        goal_finished_title: "Goal closed",
        goal_finished_msg: "The remaining balance ({amount}) is now available in your Free Savings.",
        tx_repeat_title: "Movement repeated",
        tx_repeat_msg: "Re-logged \"{note}\" ({amount}) into the current cycle.",
        tx_fallback_name: "Movement",
        tl_empty_title: "No movements match these filters",
        tl_empty_desc: "Try clearing the cumulative filters or log a new expense.",
        tx_type_gift_in: "Gift received",
        tx_type_gift_out: "Gift purchase",
        tx_type_planned: "Planned irregular",
        tx_type_unexpected: "Unexpected",
        tx_sub_gifts: "Gift Wallet",
        tx_sub_specials: "Irregular / Unexpected",
        goal_badge_prefix: "Goal: {name}",
        settled_badge_prefix: "Settled: -{amount}",
        btn_repeat_tx_title: "Repeat this movement today",
        cal_day_header: "Movements on {dayMonth} ({weekday})",
        cal_day_empty: "No expenses or income logged on this day.",
        tx_special_label: "Special",
        cat_mosaic_pending: "Pending:",
        per_card_empty_sub: "Tap to add your monthly subscriptions",
        per_card_due_sub: "{due} of {total} subscriptions reached",
        cat_periodic_pending_cycle: "Cycle pending:",
        cat_periodic_charged: "Charged:",
        cat_goal_spent_badge: "+{amount} goal",
        cat_daily_allowance: "Daily allowance:",
        cat_per_day_suffix: "/day",
        cat_days_left_suffix: "({days}d left)",
        cat_mosaic_spent: "Spent:",
        irr_card_title: "Irregular & Unexpected Costs This Month",
        irr_card_sub: "{count} movement(s) in this cycle · Tap to manage",
        irr_card_deducted_month: "Deducted from month:",
        irr_card_pending: "Pending: {amount}",
        irr_card_from_savings: "From savings: {amount}",
        goals_card_title: "Paid via Goals & Gifts This Month",
        goals_card_sub: "Does not reduce monthly ordinary balance · Tap to view Goals",
        goals_card_from_goals: "From Savings Goals:",
        goals_card_from_gifts: "From Gift Wallet:",
        gift_empty_list: "No movements in the Gift Wallet yet.",
        irr_empty_list: "No irregular or unexpected costs in this cycle ({month}).",
        irr_source_goal: "Goal {name}",
        irr_source_savings: "Savings",
        irr_source_month: "Current month",
        irr_origin_label: "Source:",
        donut_seg_irr: "Irregular / Unexpected",
        donut_seg_goals: "Paid via Goals",
        donut_seg_savings: "Paid via Savings",
        donut_seg_gifts: "Paid via Gifts",
        donut_represents: "accounts for",
        donut_center_all: "ACTUAL SPEND",
        donut_center_month: "MONTH TOTAL",
        pace_periodic_status: "Automatic charges reached in cycle: {amount}",
        pace_over_limit: "You exceeded the limit by +{amount}",
        pace_healthy_margin: "Healthy pace · Available margin: {amount}",
        pace_above_pace: "You are +{amount} above today's theoretical pace",
        pace_theoretical_point_title: "Theoretical cycle point ({pct}%)",
        pace_remaining_label: "Remaining:",
        history_spent_label: "Spent:",
        history_goals_short: "goals",
        history_saved_label: "Saved:",
        history_breakdown_title: "Breakdown for {month}",
        history_empty_month: "No expenses recorded in this month.",
        history_goals_row: "Paid via Savings Goals",
        exp_from_ordinary_month: "From this month's ordinary budget",
        exp_goal_option: "Goal: {name} (Avail: {amount})",
        exp_edit_title: "Edit Movement",
        exp_cover_with_goal: "Cover with Goal: {name} ({amount})",
        exp_calc_result: "Calculated result: {amount}",
        exp_invalid_amount_title: "Invalid amount",
        exp_invalid_amount_msg: "Enter a positive number or valid expression (for example: 14.50 + 3.20).",
        err_invalid_nonneg_expr: "Enter an amount of 0 or more, or a valid expression (for example: 10+5).",
        exp_limit_exceeded_title: "Limit exceeded in {cat}",
        exp_limit_exceeded_msg: "With this movement you reached {pct}% of the monthly budget assigned to this category.",
        exp_limit_warn_title: "{pct}% alert in {cat}",
        exp_limit_warn_msg: "You are close to exhausting this category's monthly budget. {remaining} left.",
        extra_opt_general: "This month's general available margin",
        extra_opt_proportional: "Distribute proportionally across monthly categories",
        extra_opt_savings: "Send directly to Free Accumulated Savings",
        extra_opt_cat: "Assign to {name}",
        detail_periodic_sub: "{due} charged today {of} {total} ({pct}%)",
        detail_periodic_empty_info: "No upfront setup needed: add, edit, or remove your monthly subscriptions anytime.",
        detail_periodic_active_info: "In current cycle ({range}): {due} of {total} scheduled subscriptions reached ({pct}% of bar).",
        detail_spent_month_word: "this month",
        detail_goal_spent_banner: "Additionally, you paid <strong>{amount}</strong> in this category using <strong>Savings Goals</strong> (not deducted from monthly limit).",
        detail_savings_spent_banner: "Additionally, you paid <strong>{amount}</strong> in this category from your <strong>Free Accumulated Savings</strong> (not deducted from monthly limit).",
        err_delete_savings_below_goals_msg: "You cannot delete this savings deposit because {goalsTotal} are already allocated to Savings Goals. Withdraw funds from a goal first.",
        extra_income_detail_msg: "Recorded income of {amount} on {date} ({time}). To change it, delete it and record it again.",
        detail_search_empty_title: "No matching results",
        detail_search_empty_desc: "Try another keyword or amount.",
        cfg_sync_palette_title: "Automatically sync colors with theme",
        cfg_sync_palette_desc: "When enabled, switching themes updates Category and Goal colors automatically.",
        cfg_themes_section_title: "1. Theme Universes",
        cfg_shapes_section_title: "2. Button Shapes & Particles",
        cfg_btn_shape_label: "Button shape",
        shape_squircle: "Modern Squircle",
        shape_pill: "Full Pill",
        shape_sharp: "Technical Cut",
        cfg_card_style_label: "Card relief",
        cstyle_glass: "Glass",
        cstyle_soft: "3D Relief",
        cstyle_bordered: "Bold Border",
        cfg_ambient_title: "Moving ambient particles",
        cfg_ambient_desc: "Snow, bees, petals, sparks and stars.",
        cfg_cats_banner: "Drag categories by the dots to reorder them. <strong>Periodic Costs</strong> always stays in the fixed last position.",
        cfg_periodic_sub_title: "Subscriptions inside Periodic Costs",
        btn_add_short: "+ Add",
        cfg_cat_fixed_badge: "Fixed",
        cfg_cat_periodic_sub: "Always last · Total: {amount}",
        cfg_cat_per_month: "{amount} / mo",
        cfg_base_income_label: "Default base monthly income (€)",
        cfg_acc_savings_label: "Accumulated Savings (€)",
        cfg_advisor_window_title: "Analysis window for Advice tab",
        cfg_advisor_window_desc: "Number of closed months (min 3) used to calculate mean and dispersion per category:",
        cfg_test_mode_title: "Test Mode: Show \"Close month\" button",
        cfg_test_mode_desc: "Real closing happens automatically on cycle start day. Turn off when you don't need the test button.",
        btn_save_params: "Save Parameters",
        cfg_notif_monthly_title: "Monthly Wrapped savings summary",
        cfg_notif_monthly_desc: "End-of-cycle celebration showing your savings achieved.",
        cfg_notif_inact_title: "Inactivity reminder",
        cfg_notif_inact_desc: "Alert if you go days without logging movements.",
        cfg_notif_budget_title: "Alerts when reaching 90% or 100% of a category",
        cfg_notif_budget_desc: "Immediate alert when logging an expense that exhausts the category.",
        cfg_notif_days_label: "Inactive days before alert",
        cfg_notif_hour_label: "Preferred alert time",
        btn_save_notifs: "Save Notifications",
        btn_save_profile: "Save Profile Information",
        cfg_backup_full_title: "Full Backups",
        cfg_backup_full_desc: "Save a backup copy on your device or load an existing one. Compatible with future app versions.",
        cfg_export_reset_title: "Excel Export & Reset",
        cfg_export_reset_desc: "Download all movements as a spreadsheet (.CSV) for Excel, or reset the app from scratch.",
        btn_export_csv: "Export Excel (.CSV)",
        btn_reset_data: "Reset data",
        reset_confirm_title: "Reset all data?",
        reset_confirm_msg: "This will erase current device data and return to the initial setup wizard.",
        btn_confirm_reset: "Yes, erase and reset",
        csv_headers: "Date;Time;Month;Type;Category;Savings_Goal;Tag;Concept;Amount_EUR;Status",
        csv_status_pending: "Pending",
        csv_status_shared: "Pending Split",
        csv_status_done: "Completed",
        cat_modal_edit_title: "Edit Category",
        cat_modal_new_title: "New Category",
        label_cat_name: "Category name",
        ph_cat_name: "e.g. Sports, Pets...",
        label_cat_limit: "Assigned monthly limit (€)",
        label_theme_palette: "Current theme color palette",
        btn_save_cat: "Save Category",
        per_modal_edit_title: "Edit Subscription / Periodic Cost",
        per_modal_new_title: "New Monthly Periodic Cost",
        per_modal_desc: "Enter the amount and billing day of the month. The Periodic Costs bar will fill automatically when that day arrives in your cycle.",
        label_per_name: "Subscription or fixed cost name",
        ph_per_name: "e.g. Spotify, Gym, Fee...",
        label_per_amount: "Monthly amount (€)",
        label_per_day: "Day of month (1-31)",
        btn_save_per: "Save Periodic Cost",
        settle_modal_title: "Settle Shared Cost / Split",
        settle_movement_label: "Movement:",
        settle_pending_label: "Current pending amount:",
        settle_already_label: "Already settled previously:",
        settle_initial_label: "Initial amount:",
        settle_returned_label: "Amount returned now via transfer / cash (€)",
        settle_keep_pending_label: "Is there still another pending repayment on this purchase?",
        btn_confirm_settle: "Confirm Settlement",
        adv_badge_over: "High Priority · Recurring Overrun",
        adv_reason_over_consec: "{count} consecutive months",
        adv_reason_over_total: "{count} of the last {n} months",
        adv_reason_over: "You exceeded the {budget} budget for {when} (spending: {history}; average: {mean}). We recommend raising the limit to match actual spending or reviewing what drives this category.",
        adv_action_up: "Raise limit to {limit}",
        adv_badge_irregular: "High Priority · Highly Irregular Spending",
        adv_reason_irregular: "Although your average is {mean} (budget: {budget}), there is high month-to-month variance ({history}, swing of {range}). Lowering the budget to the average isn't advised: review one-off spikes or log extraordinary purchases as 'Planned Irregular'.",
        adv_badge_down: "Optimization · You Can Lower Budget",
        adv_reason_down: "Your spending over the last {n} months is very steady ({history}) with a real average of {mean}, well below the {budget} assigned. Since it's stable, you can lower the limit to {limit} and add +{save}/mo to projected savings.",
        adv_action_down: "Lower limit to {limit}",
        adv_badge_ok: "Good · Well-Adjusted Budget",
        adv_reason_ok: "Great monthly control: your average over the last {n} months is {mean} ({history}), kept steady and well aligned with your {budget} budget. No changes needed.",
        adv_locked_badge: "Statistical Financial Advisor",
        adv_locked_title: "Available after 3 months of history",
        adv_locked_desc: "This section analyzes your real habits once you have completed at least <strong>3 months</strong> to offer reliable advice without one-off distortions.",
        adv_locked_progress: "Current progress: {done} of 3 closed months",
        adv_locked_how_title: "How will this advisor help you?",
        adv_locked_li1: "<strong>Mean & dispersion analysis:</strong> If you consistently spend under budget, it suggests lowering the limit to save more.",
        adv_locked_li2: "<strong>Irregularity detection:</strong> If spending varies widely across months, it flags volatility so you can smooth out costs.",
        adv_locked_li3: "<strong>Semaphore priority:</strong> Sorts categories into Red (critical or irregular), Amber (optimizable), and Green (well tuned).",
        adv_active_badge: "Active analysis · Last {n} closed months",
        adv_active_desc: "Priority-sorted diagnostics based on each category's monthly mean and stability:",
        adv_current_limit: "Current limit:",
        adv_mean_label: "Average:",
        adv_minmax_label: "Min/Max:",
        adv_updated_title: "Parameter updated",
        adv_updated_msg: "Adjusted monthly limit for {cat} to {limit}.",
        help_backup_title: "Future-Proof Backup Copy",
        help_backup_body: "Export all your data to a backup copy and import it anytime on any device or future app version.",
        help_profile_title: "Your Profile & Birthday",
        help_profile_body: "Your name personalizes the app and your birth date lets us remind you on your birthday that you can save gift money in your Gift Wallet.",
        help_base_income_title: "Base Monthly Budget",
        help_base_income_body: "The standard amount of money you have available each month. The difference between this income and total expected costs determines your Projected Savings.",
        help_cycle_day_title: "Custom Payday Cycle (Day X to X-1)",
        help_cycle_day_body: "If you get paid on a day other than the 1st (e.g. the 25th), your financial cycle runs from the 25th of one month to the 24th of the next.",
        help_initial_savings_title: "Initial Accumulated Savings",
        help_initial_savings_body: "If you already have savings before starting to use the app, enter them here.",
        help_gift_wallet_title: "Gift Money Wallet",
        help_gift_wallet_body: "An independent wallet for gifted money. It NEVER resets at month end and spending from it doesn't affect your monthly budget.",
        help_categories_onb_title: "Categories & Periodic Costs",
        help_categories_onb_body: "Order and adjust your regular categories. 'Periodic Costs' is always placed at the end and you can add subscriptions anytime.",
        help_notifications_title: "Notifications & PWA Installation",
        help_notifications_body: "Enable alerts for inactivity reminders, category budget limits, and Wrapped summaries. You can also install the app for offline full-screen use.",
        help_periodic_costs_title: "How Periodic Costs Work",
        help_periodic_costs_body: "Fixed payments scheduled for a specific day of the month. The progress bar fills automatically as each subscription's scheduled billing day arrives within your cycle.",
        help_irregular_costs_title: "Irregular & Unexpected Costs",
        help_irregular_costs_body: "Log non-monthly payments: 'Planned Irregular' or 'Unexpected'.",
        help_shared_cost_title: "Shared Cost / Pending Split",
        help_shared_cost_body: "Enable this when you pay the full bill for a shared meal. Tap 'Settle' when paid back.",
        help_advisor_title: "Statistical Advice Engine (Min. 3 Months)",
        help_advisor_body: "Once you have at least 3 months of history, it analyzes both the average and dispersion of your spending, sorting tips by semaphore priority.",
        help_savings_goals_title: "Savings Goals & Sub-wallets",
        help_savings_goals_body: "Split your Accumulated Savings into dedicated goals (e.g. Winter Trip: €300). Customize each wallet's color or sync it with the active theme, and spend from it without reducing your monthly budget.",
        confirm_delete_tx_title: "Delete movement?",
        confirm_delete_tx_msg: "This movement will be deleted and your cycle balances will be updated.",
        confirm_delete_per_title: "Delete periodic cost?",
        confirm_delete_per_msg: "This periodic subscription and its current-cycle charge will be removed.",
        confirm_finish_goal_title: "Finish this goal?",
        confirm_finish_goal_msg: "Goal '{name}' will be removed and the {amount} allocated will return to your free savings.",
        btn_confirm_finish: "Yes, finish",
        closed_cycle_guard_title: "Cycle already closed",
        closed_cycle_guard_msg: "This month is already closed and consolidated into accumulated savings. It is read-only in history mode.",
        cfg_savings_below_goals_title: "Savings below goals",
        cfg_savings_below_goals_msg: "Total Accumulated Savings cannot be lower than the amount currently allocated to your goals ({goalsTotal}).",
        err_overdraft_title: "Insufficient balance",
        err_gift_overdraft_msg: "You cannot spend more than the available Gift Wallet balance ({avail}).",
        err_goal_overdraft_msg: "The amount exceeds the available balance in the selected savings goal ({avail}).",
        err_savings_overdraft_msg: "The amount exceeds your available free Accumulated Savings ({avail}).",
        donut_empty_label: "No expenses"
    }
};

const DEFAULT_CHIPS_BY_LANG = {
    ca: {
        cat_food: ["Supermercat", "Forn / Cafè", "Restaurant"],
        cat_trans: ["Benzina", "Transport públic", "Pàrquing"],
        cat_leis: ["Sopar amics", "Cinema / Oci", "Begudes"],
        cat_cloth: ["Roba", "Farmàcia", "Perruqueria"],
        _fallback: ["Compra", "Pagament", "Quota"]
    },
    es: {
        cat_food: ["Supermercado", "Panadería / Café", "Restaurante"],
        cat_trans: ["Gasolina", "Transporte público", "Parking"],
        cat_leis: ["Cena amigos", "Cine / Ocio", "Bebidas"],
        cat_cloth: ["Ropa", "Farmacia", "Peluquería"],
        _fallback: ["Compra", "Pago", "Cuota"]
    },
    en: {
        cat_food: ["Supermarket", "Bakery / Coffee", "Restaurant"],
        cat_trans: ["Fuel", "Public transit", "Parking"],
        cat_leis: ["Dinner out", "Cinema / Leisure", "Drinks"],
        cat_cloth: ["Clothing", "Pharmacy", "Hairdresser"],
        _fallback: ["Purchase", "Payment", "Fee"]
    }
};

function getDefaultChipsForCategory(catId) {
    const lang = (typeof state !== 'undefined' && state && state.user && state.user.language) || 'ca';
    const dict = DEFAULT_CHIPS_BY_LANG[lang] || DEFAULT_CHIPS_BY_LANG.ca;
    return dict[catId] || dict._fallback;
}

/* --- 3. VALIDADOR D'EMOTICONES, ESCAPE HTML, DATES LOCALS I MINI-CALCULADORA --- */
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatLocalIsoDate(dateObj = new Date()) {
    const d = dateObj instanceof Date
        ? dateObj
        : (typeof dateObj === 'string' ? (parseLocalIsoDate(dateObj) || new Date(dateObj)) : new Date(dateObj));
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseLocalIsoDate(str) {
    if (typeof str !== 'string') return null;
    const m = str.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const da = Number(m[3]);
    const dt = new Date(y, mo - 1, da, 0, 0, 0, 0);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;
    return dt;
}

function toFiniteNumber(val, fallback = 0) {
    if (val === null || val === undefined || val === '') return fallback;
    const normalized = typeof val === 'string' ? val.trim().replace(',', '.') : val;
    const n = Number(normalized);
    return Number.isFinite(n) ? n : fallback;
}

function toNonNegNumber(val, fallback = 0) {
    return Math.max(0, toFiniteNumber(val, fallback));
}

function parseClampedInt(val, min, max, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    const n = Math.trunc(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

function extractSingleValidEmoji(str) {
    if (!str) return "";
    const trimmed = str.trim();
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const seg = new Intl.Segmenter('ca', { granularity: 'grapheme' });
        for (const { segment } of seg.segment(trimmed)) {
            if (/\p{Extended_Pictographic}/u.test(segment)) return segment;
        }
        return "";
    }
    const match = trimmed.match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u);
    return match ? match[0] : "";
}

function isSingleValidEmoji(str) {
    if (!str || typeof str !== 'string') return false;
    const trimmed = str.trim();
    if (!trimmed) return false;
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const seg = new Intl.Segmenter('ca', { granularity: 'grapheme' });
        const segments = [...seg.segment(trimmed)].map(s => s.segment);
        return segments.length === 1 && /\p{Extended_Pictographic}/u.test(segments[0]);
    }
    return /^\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*$/u.test(trimmed);
}

function hexToRgba(hex, alpha = 0.14) {
    const clean = (hex || '#3B82F6').replace('#', '');
    if (clean.length !== 6) return `rgba(59, 130, 246, ${alpha})`;
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Mini-calculadora segura per al camp d'import (accepta ex: "14.50 + 3.20" o "40 / 2")
function evaluateMathExpression(rawInput) {
    if (rawInput === null || rawInput === undefined) return NaN;
    const normalized = String(rawInput).replace(/,/g, '.').replace(/\s+/g, '');
    if (!normalized) return NaN;
    if (!/^[0-9.+\-*/()]+$/.test(normalized)) return NaN;

    try {
        // Parser aritmètic segur basat en tokens (sense eval)
        const tokens = normalized.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
        if (!tokens) return NaN;

        let pos = 0;
        function parseExpression() {
            let val = parseTerm();
            while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
                const op = tokens[pos++];
                const right = parseTerm();
                val = op === '+' ? val + right : val - right;
            }
            return val;
        }
        function parseTerm() {
            let val = parseFactor();
            while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
                const op = tokens[pos++];
                const right = parseFactor();
                val = op === '*' ? val * right : (right !== 0 ? val / right : NaN);
            }
            return val;
        }
        function parseFactor() {
            if (tokens[pos] === '+') { pos++; return parseFactor(); }
            if (tokens[pos] === '-') { pos++; return -parseFactor(); }
            if (tokens[pos] === '(') {
                pos++;
                const val = parseExpression();
                if (tokens[pos] !== ')') return NaN;
                pos++;
                return val;
            }
            return parseFloat(tokens[pos++]);
        }

        const res = parseExpression();
        if (pos !== tokens.length || !isFinite(res)) return NaN;
        return Number(res.toFixed(2));
    } catch (_) {
        return NaN;
    }
}

function getCurrentTimeHHMM() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/* --- 4. ESTAT INICIAL I MIGRACIÓ DE CÒPIES DE SEGURETAT --- */
const DEFAULT_CAT_IDS = ['cat_food', 'cat_trans', 'cat_leis', 'cat_cloth', 'cat_per'];

function getDefaultCategoryName(catId, lang = 'ca') {
    const keyMap = {
        cat_food: 'cat_food_name',
        cat_trans: 'cat_trans_name',
        cat_leis: 'cat_leis_name',
        cat_cloth: 'cat_cloth_name',
        cat_per: 'cat_per_name'
    };
    const key = keyMap[catId];
    if (!key) return '';
    return (I18N[lang] && I18N[lang][key]) || I18N.ca[key];
}

function createDefaultState(lang = 'ca') {
    const safeLang = I18N[lang] ? lang : 'ca';
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        appIdentifier: APP_IDENTIFIER,
        user: {
            firstName: "",
            lastName: "",
            birthDate: "",
            onboardingCompleted: false,
            language: safeLang,
            themeMode: "winter",
            menuTone: "auto",
            buttonShape: "pill",
            cardStyle: "glass",
            categoriesLayout: "list",
            ambientEffects: true,
            syncPaletteWithTheme: true,
            privacyMode: false,
            baseMonthlyIncome: 1000,
            cycleStartDay: 1,
            advisorMonthsWindow: 3,
            showManualCloseBtn: true,
            totalAccumulatedSavings: 0,
            giftWalletBalance: 0,
            lastActivityDate: formatLocalIsoDate(now),
            lastBirthdayGreetYear: null,
            hasSeenTutorial: true,
            advisorSeenSignature: "",
            specialsSeenSignature: "",
            ratedAdvisorItems: {},
            notifDecisionMade: isBrowserNotifGranted(),
            notifDecisionChoice: isBrowserNotifGranted() ? 'allow' : null,
            lastBackupDate: formatLocalIsoDate(now)
        },
        notifications: {
            monthlySummary: true,
            inactivityReminder: true,
            inactivityDays: 3,
            preferredHour: "20:30",
            budgetAlerts: true,
            lastInactivityAlertDate: null,
            backupReminder: true,
            lastBackupReminderDate: null
        },
        categories: [
            { id: "cat_food", name: getDefaultCategoryName("cat_food", safeLang), emoji: "🍔", color: "#10B981", order: 1, defaultBudget: 250, isPeriodicGroup: false },
            { id: "cat_trans", name: getDefaultCategoryName("cat_trans", safeLang), emoji: "🚌", color: "#3B82F6", order: 2, defaultBudget: 100, isPeriodicGroup: false },
            { id: "cat_leis", name: getDefaultCategoryName("cat_leis", safeLang), emoji: "🎉", color: "#8B5CF6", order: 3, defaultBudget: 150, isPeriodicGroup: false },
            { id: "cat_per", name: getDefaultCategoryName("cat_per", safeLang), emoji: "📅", color: "#F59E0B", order: 999, defaultBudget: 0, isPeriodicGroup: true }
        ],
        periodicCosts: [],
        savingsGoals: [],
        currentYearMonth: ym,
        monthlyCycles: {},
        transactions: []
    };
}

function getSortedCategories() {
    const regular = state.categories
        .filter(c => !c.isPeriodicGroup)
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    const periodic = state.categories.filter(c => c.isPeriodicGroup);
    regular.forEach((c, idx) => { c.order = idx + 1; });
    periodic.forEach(c => { c.order = 999; });
    const sorted = [...regular, ...periodic];
    state.categories = sorted;
    return sorted;
}

const VALID_THEME_IDS = ['spring', 'summer', 'autumn', 'winter', 'roses', 'bees', 'galaxy', 'ink_light', 'ink_dark'];

function normalizeThemeId(rawTheme) {
    if (rawTheme === 'london') return 'galaxy';
    if (!rawTheme || rawTheme === 'library' || rawTheme === 'cyberpunk' || rawTheme === 'light' || rawTheme === 'nordic' || String(rawTheme).startsWith('custom_')) {
        return 'winter';
    }
    return VALID_THEME_IDS.includes(rawTheme) ? rawTheme : 'winter';
}

function migrateAndMergeBackup(rawObj, { isStorageLoad = false } = {}) {
    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
        throw new Error('Invalid backup root');
    }

    if (rawObj.appIdentifier !== undefined && rawObj.appIdentifier !== APP_IDENTIFIER) {
        throw new Error('Incompatible appIdentifier');
    }
    if (rawObj.schemaVersion !== undefined && typeof rawObj.schemaVersion !== 'string' && typeof rawObj.schemaVersion !== 'number') {
        throw new Error('Invalid schemaVersion');
    }
    if (rawObj.exportedAt !== undefined && (typeof rawObj.exportedAt !== 'string' || Number.isNaN(Date.parse(rawObj.exportedAt)))) {
        throw new Error('Invalid exportedAt');
    }

    const payload = (rawObj.data && typeof rawObj.data === 'object' && !Array.isArray(rawObj.data) && rawObj.data.user)
        ? rawObj.data
        : rawObj;

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new Error('Invalid backup payload');
    }
    if (payload.appIdentifier !== undefined && payload.appIdentifier !== APP_IDENTIFIER) {
        throw new Error('Incompatible payload appIdentifier');
    }
    if (!payload.user || typeof payload.user !== 'object' || Array.isArray(payload.user)) {
        throw new Error('Missing user object');
    }

    const arrayProps = ['categories', 'periodicCosts', 'transactions', 'savingsGoals'];
    for (const prop of arrayProps) {
        if (payload[prop] !== undefined && !Array.isArray(payload[prop])) {
            throw new Error(`Invalid ${prop} array`);
        }
    }
    if (payload.monthlyCycles !== undefined && payload.monthlyCycles !== null &&
        (typeof payload.monthlyCycles !== 'object' || Array.isArray(payload.monthlyCycles))) {
        throw new Error('Invalid monthlyCycles object');
    }

    if (!isStorageLoad && rawObj.appIdentifier === undefined && rawObj.schemaVersion === undefined) {
        if (!Array.isArray(payload.categories) && !Array.isArray(payload.transactions)) {
            throw new Error('Empty or unrecognized backup payload');
        }
    }

    const rawLang = payload.user.language;
    const safeLang = I18N[rawLang] ? rawLang : 'ca';
    const def = createDefaultState(safeLang);
    const u = payload.user;
    const n = (payload.notifications && typeof payload.notifications === 'object' && !Array.isArray(payload.notifications))
        ? payload.notifications
        : {};

    const validBirthDate = parseLocalIsoDate(String(u.birthDate || '')) ? String(u.birthDate).trim() : '';
    const validLastAct = parseLocalIsoDate(String(u.lastActivityDate || '')) ? String(u.lastActivityDate).trim() : def.user.lastActivityDate;
    const validYm = /^\d{4}-\d{2}$/.test(String(payload.currentYearMonth || '')) ? String(payload.currentYearMonth) : def.currentYearMonth;

    const merged = {
        ...def,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        appIdentifier: APP_IDENTIFIER,
        currentYearMonth: validYm,
        user: {
            ...def.user,
            firstName: String(u.firstName || '').trim(),
            lastName: String(u.lastName || '').trim(),
            birthDate: validBirthDate,
            language: safeLang,
            themeMode: normalizeThemeId(u.themeMode),
            menuTone: ['auto', 'dark', 'light'].includes(u.menuTone) ? u.menuTone : 'auto',
            buttonShape: 'pill',
            cardStyle: 'glass',
            categoriesLayout: ['list', 'mosaic'].includes(u.categoriesLayout) ? u.categoriesLayout : 'list',
            ambientEffects: u.ambientEffects !== undefined ? Boolean(u.ambientEffects) : true,
            syncPaletteWithTheme: u.syncPaletteWithTheme !== undefined ? Boolean(u.syncPaletteWithTheme) : true,
            privacyMode: Boolean(u.privacyMode),
            baseMonthlyIncome: toNonNegNumber(u.baseMonthlyIncome, 1000),
            cycleStartDay: parseClampedInt(u.cycleStartDay, 1, 28, 1),
            advisorMonthsWindow: parseClampedInt(u.advisorMonthsWindow, 3, 12, 3),
            showManualCloseBtn: u.showManualCloseBtn !== undefined ? Boolean(u.showManualCloseBtn) : true,
            totalAccumulatedSavings: toNonNegNumber(u.totalAccumulatedSavings, 0),
            giftWalletBalance: toNonNegNumber(u.giftWalletBalance, 0),
            lastActivityDate: validLastAct,
            lastBirthdayGreetYear: (u.lastBirthdayGreetYear !== null && u.lastBirthdayGreetYear !== undefined && Number.isFinite(Number(u.lastBirthdayGreetYear)))
                ? Math.trunc(Number(u.lastBirthdayGreetYear))
                : null,
            onboardingCompleted: isStorageLoad ? Boolean(u.onboardingCompleted) : true,
            hasSeenTutorial: u.hasSeenTutorial !== undefined ? Boolean(u.hasSeenTutorial) : true,
            advisorSeenSignature: typeof u.advisorSeenSignature === 'string' ? u.advisorSeenSignature : '',
            specialsSeenSignature: typeof u.specialsSeenSignature === 'string' ? u.specialsSeenSignature : '',
            ratedAdvisorItems: (u.ratedAdvisorItems && typeof u.ratedAdvisorItems === 'object' && !Array.isArray(u.ratedAdvisorItems))
                ? Object.fromEntries(Object.entries(u.ratedAdvisorItems).filter(([, v]) => v === 'useful' || v === 'not_accurate'))
                : {},
            notifDecisionMade: u.notifDecisionMade === true ? true : isBrowserNotifGranted(),
            notifDecisionChoice: (u.notifDecisionChoice === 'allow' || u.notifDecisionChoice === 'deny')
                ? u.notifDecisionChoice
                : (isBrowserNotifGranted() ? 'allow' : null),
            extraIncomeBackfilledV32: Boolean(u.extraIncomeBackfilledV32),
            lastBackupDate: parseLocalIsoDate(String(u.lastBackupDate || '')) ? String(u.lastBackupDate).trim() : def.user.lastBackupDate
        },
        notifications: {
            ...def.notifications,
            monthlySummary: n.monthlySummary !== undefined ? Boolean(n.monthlySummary) : true,
            inactivityReminder: n.inactivityReminder !== undefined ? Boolean(n.inactivityReminder) : true,
            inactivityDays: parseClampedInt(n.inactivityDays, 1, 30, 3),
            preferredHour: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(n.preferredHour || '')) ? String(n.preferredHour) : '20:30',
            budgetAlerts: n.budgetAlerts !== undefined ? Boolean(n.budgetAlerts) : true,
            lastInactivityAlertDate: parseLocalIsoDate(String(n.lastInactivityAlertDate || '')) ? String(n.lastInactivityAlertDate) : null,
            backupReminder: n.backupReminder !== undefined ? Boolean(n.backupReminder) : true,
            lastBackupReminderDate: parseLocalIsoDate(String(n.lastBackupReminderDate || '')) ? String(n.lastBackupReminderDate) : null
        }
    };

    const rawCats = Array.isArray(payload.categories) ? payload.categories.filter(c => c && typeof c === 'object') : [];
    if (rawCats.length > 0) {
        merged.categories = rawCats.map((c, idx) => {
            const isPer = Boolean(c.isPeriodicGroup ?? c.is_periodic_group);
            return {
                id: String(c.id || ('cat_' + idx)),
                name: String(c.name || I18N[safeLang].default_cat_fallback).trim() || I18N[safeLang].default_cat_fallback,
                emoji: normalizeCategoryGlyph(c.emoji || c.emoji_icon, '🎯'),
                color: /^#[0-9a-fA-F]{6}$/.test(String(c.color || c.custom_color_hex || ''))
                    ? String(c.color || c.custom_color_hex)
                    : HARMONIC_PALETTES[idx % HARMONIC_PALETTES.length],
                order: isPer ? 999 : toFiniteNumber(c.order ?? c.display_order, idx + 1),
                defaultBudget: toNonNegNumber(c.defaultBudget ?? c.default_monthly_budget, 0),
                isPeriodicGroup: isPer
            };
        });
    }

    if (!merged.categories.some(c => c.isPeriodicGroup)) {
        merged.categories.push({
            id: "cat_per",
            name: getDefaultCategoryName("cat_per", safeLang),
            emoji: "📅",
            color: "#F59E0B",
            order: 999,
            defaultBudget: 0,
            isPeriodicGroup: true
        });
    }

    // Normalize category ordering cleanly (regular 1..N, periodic pinned at 999)
    const regCats = merged.categories.filter(c => !c.isPeriodicGroup).sort((a, b) => a.order - b.order);
    const perCats = merged.categories.filter(c => c.isPeriodicGroup).slice(0, 1);
    regCats.forEach((c, i) => { c.order = i + 1; });
    perCats.forEach(c => { c.order = 999; });
    merged.categories = [...regCats, ...perCats];

    if (Array.isArray(payload.periodicCosts)) {
        merged.periodicCosts = payload.periodicCosts
            .filter(p => p && typeof p === 'object')
            .map((p, idx) => ({
                id: String(p.id || ('per_' + idx)),
                name: String(p.name || I18N[safeLang].default_periodic_fallback).trim() || I18N[safeLang].default_periodic_fallback,
                amount: toNonNegNumber(p.amount, 0),
                billingDay: parseClampedInt(p.billingDay ?? p.billing_day_of_month, 1, 31, 1),
                active: p.active !== undefined ? Boolean(p.active) : true
            }));
    }

    if (Array.isArray(payload.savingsGoals)) {
        let runningAutoPct = 0;
        merged.savingsGoals = payload.savingsGoals
            .filter(g => g && typeof g === 'object')
            .map((g, idx) => {
                const rawAuto = Math.min(100, toNonNegNumber(g.autoPct, 0));
                const allowedAuto = Math.max(0, Math.min(rawAuto, 100 - runningAutoPct));
                runningAutoPct += allowedAuto;
                return {
                    id: String(g.id || ('goal_' + idx)),
                    name: String(g.name || 'Meta').trim() || 'Meta',
                    emoji: normalizeCategoryGlyph(g.emoji, '🎯'),
                    color: /^#[0-9a-fA-F]{6}$/.test(String(g.color || ''))
                        ? String(g.color)
                        : HARMONIC_PALETTES[(idx + 2) % HARMONIC_PALETTES.length],
                    targetAmount: Math.max(1, toNonNegNumber(g.targetAmount, 300)),
                    savedAmount: toNonNegNumber(g.savedAmount, 0),
                    autoPct: allowedAuto,
                    defaultTag: g.defaultTag ? normalizeTagString(String(g.defaultTag)) : '',
                    isEmergencyFund: Boolean(g.isEmergencyFund)
                };
            });
    }

    const validTxTypes = ['regular', 'planned_irregular', 'unexpected', 'gift_in', 'gift_out', 'extra_income'];
    if (Array.isArray(payload.transactions)) {
        merged.transactions = payload.transactions
            .filter(tx => tx && typeof tx === 'object')
            .map((tx, idx) => {
                const txDate = parseLocalIsoDate(String(tx.date || '')) ? String(tx.date).trim() : validLastAct;
                const txYm = /^\d{4}-\d{2}$/.test(String(tx.ym || '')) ? String(tx.ym) : txDate.slice(0, 7);
                const cleanTx = {
                    id: String(tx.id || ('tx_' + idx)),
                    ym: txYm,
                    categoryId: tx.categoryId ? String(tx.categoryId) : null,
                    paidFromGoalId: tx.paidFromGoalId ? String(tx.paidFromGoalId) : null,
                    type: validTxTypes.includes(tx.type) ? tx.type : 'regular',
                    deductSource: tx.deductSource === 'savings' ? 'savings' : 'month',
                    amount: toNonNegNumber(tx.amount, 0),
                    settledAmount: toNonNegNumber(tx.settledAmount, 0),
                    originalAmount: (tx.originalAmount !== null && tx.originalAmount !== undefined && Number.isFinite(Number(tx.originalAmount)))
                        ? Math.max(0, Number(tx.originalAmount))
                        : null,
                    note: String(tx.note || ''),
                    tag: tx.tag ? normalizeTagString(String(tx.tag)) : '',
                    date: txDate,
                    time: /^\d{2}:\d{2}$/.test(String(tx.time || '')) ? String(tx.time) : '12:00',
                    isSharedPending: Boolean(tx.isSharedPending),
                    isPending: Boolean(tx.isPending)
                };
                if (tx.periodicCostId) cleanTx.periodicCostId = String(tx.periodicCostId);
                if (typeof tx.extraTarget === 'string' && tx.extraTarget.trim()) {
                    cleanTx.extraTarget = tx.extraTarget.trim();
                }
                if (tx.proportionalShares && typeof tx.proportionalShares === 'object' && !Array.isArray(tx.proportionalShares)) {
                    const cleanShares = {};
                    Object.entries(tx.proportionalShares).forEach(([cId, val]) => {
                        const n = toNonNegNumber(val, 0);
                        if (n > 0) cleanShares[String(cId)] = Number(n.toFixed(2));
                    });
                    if (Object.keys(cleanShares).length > 0) cleanTx.proportionalShares = cleanShares;
                }
                return cleanTx;
            });
    }

    merged.monthlyCycles = {};
    if (payload.monthlyCycles && typeof payload.monthlyCycles === 'object' && !Array.isArray(payload.monthlyCycles)) {
        Object.entries(payload.monthlyCycles).forEach(([ymKey, cy]) => {
            if (!/^\d{4}-\d{2}$/.test(ymKey) || !cy || typeof cy !== 'object' || Array.isArray(cy)) return;
            const allocs = {};
            if (cy.categoryAllocations && typeof cy.categoryAllocations === 'object' && !Array.isArray(cy.categoryAllocations)) {
                Object.entries(cy.categoryAllocations).forEach(([catId, val]) => {
                    allocs[String(catId)] = toNonNegNumber(val, 0);
                });
            }
            merged.categories.forEach(c => {
                if (allocs[c.id] === undefined) allocs[c.id] = c.defaultBudget;
            });
            const cleanCycle = {
                ym: ymKey,
                baseIncome: toNonNegNumber(cy.baseIncome, merged.user.baseMonthlyIncome),
                extraIncome: toNonNegNumber(cy.extraIncome, 0),
                categoryAllocations: allocs,
                executedPeriodicIds: Array.isArray(cy.executedPeriodicIds) ? cy.executedPeriodicIds.map(String) : [],
                isClosed: Boolean(cy.isClosed),
                finalSaved: toFiniteNumber(cy.finalSaved, 0),
                goalDistributions: Array.isArray(cy.goalDistributions)
                    ? cy.goalDistributions
                        .filter(d => d && typeof d === 'object' && !Array.isArray(d))
                        .map(d => ({
                            name: String(d.name || 'Meta').trim() || 'Meta',
                            emoji: normalizeCategoryGlyph(d.emoji, '🎯'),
                            added: toNonNegNumber(d.added, 0)
                        }))
                    : []
            };
            if (Array.isArray(cy.periodicSnapshot)) {
                cleanCycle.periodicSnapshot = cy.periodicSnapshot
                    .filter(p => p && typeof p === 'object' && !Array.isArray(p))
                    .map((p, idx) => ({
                        id: String(p.id || ('per_' + idx)),
                        name: String(p.name || I18N[safeLang].default_periodic_fallback).trim() || I18N[safeLang].default_periodic_fallback,
                        amount: toNonNegNumber(p.amount, 0),
                        billingDay: parseClampedInt(p.billingDay ?? p.billing_day_of_month, 1, 31, 1),
                        active: p.active !== undefined ? Boolean(p.active) : true,
                        occurrenceIso: parseLocalIsoDate(String(p.occurrenceIso || '')) ? String(p.occurrenceIso).trim() : '',
                        isChargedInCycle: p.isChargedInCycle !== false
                    }));
            }
            merged.monthlyCycles[ymKey] = cleanCycle;
        });
    }

    return merged;
}

let state = loadState();
let currentOnboardingStep = 1;
let heroShowAccumulated = false;
let selectedExpenseCategoryId = null;
let activeDetailCategoryId = null;

let viewingYearMonth = null;
let showAllGiftTxs = false;

let selectedDonutSliceIndex = null;
let donutSlicesGeometry = [];
let selectedHistoryYm = null;
let historyBarsGeometry = [];

let timelineViewMode = 'list';
let tlQuickTypeFilter = 'all';
let donutDisplayMode = 'month';
let analyticsFilterMode = 'all';
let historyDetailsExpanded = false;
let activeChartModalKind = null;
let savingsModalMode = 'accumulated';
let modalSavingsSelectedIdx = null;
let modalSavingsPointsGeom = [];
let modalDonutSelectedIdx = null;
let modalDonutSlicesGeometry = [];
let modalHistorySelectedYm = null;
let modalHistoryBarsGeometry = [];
let selectedCalendarDateStr = null;
let lastRenderedHeroValue = null;
let chartReloadProgress = 1;
let chartAnimFrameId = null;

let tlFilterState = {
    dateMode: 'cycle',
    selectedYm: null,
    categories: [],
    flags: [],
    tags: []
};

function getActiveViewYm() {
    return viewingYearMonth || state.currentYearMonth;
}

function loadState() {
    try {
        const v5Raw = localStorage.getItem(STORAGE_KEY);
        const v3Raw = !v5Raw ? localStorage.getItem('estalvis_app_v3_state') : null;
        const raw = v5Raw || v3Raw;
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const migrated = migrateAndMergeBackup(parsed, { isStorageLoad: true });
        if (v3Raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        }
        return migrated;
    } catch (_) {
        return createDefaultState();
    }
}

function saveState() {
    state.schemaVersion = CURRENT_SCHEMA_VERSION;
    state.appIdentifier = APP_IDENTIFIER;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function exportBackupJSON() {
    if (typeof state !== 'undefined' && state && state.user) {
        state.user.lastBackupDate = formatLocalIsoDate(new Date());
        try { saveState(); } catch (_) { }
    }
    const backupEnvelope = {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        appIdentifier: APP_IDENTIFIER,
        exportedAt: new Date().toISOString(),
        forwardCompatible: true,
        ...state
    };
    const blob = new Blob([JSON.stringify(backupEnvelope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('backup_filename_prefix')}_${state.currentYearMonth}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function triggerHaptic(ms = 12) {
    if (navigator.vibrate) {
        if (typeof navigator.userActivation !== 'undefined' && !navigator.userActivation.hasBeenActive) return;
        try { navigator.vibrate(ms); } catch (_) { }
    }
}

/* --- 5. UTILITATS D'IDIOMA, TEMA I AJUDA CONTEXTUAL (?) --- */
function t(key, vars = null) {
    const lang = (typeof state !== 'undefined' && state && state.user && state.user.language) || 'ca';
    let str = (I18N[lang] && I18N[lang][key] !== undefined)
        ? I18N[lang][key]
        : (I18N.ca && I18N.ca[key] !== undefined ? I18N.ca[key] : key);
    if (vars && typeof str === 'string') {
        Object.entries(vars).forEach(([k, v]) => {
            str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
        });
    }
    return str;
}

function formatMoney(val) {
    const num = Number(val) || 0;
    const lang = state.user.language || 'ca';
    const locale = lang === 'en' ? 'en-IE' : (lang === 'es' ? 'es-ES' : 'ca-ES');
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(num);
}

function formatMonthTitle(ym) {
    const [y, m] = ym.split('-').map(Number);
    const date = new Date(y, m - 1, 1);
    const lang = state.user.language || 'ca';
    const locale = lang === 'en' ? 'en-US' : (lang === 'es' ? 'es-ES' : 'ca-ES');
    const text = date.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatTimelineDayHeader(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const lang = state.user.language || 'ca';
    const locale = lang === 'en' ? 'en-US' : (lang === 'es' ? 'es-ES' : 'ca-ES');
    const dayMonth = dt.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
    const weekday = dt.toLocaleDateString(locale, { weekday: 'short' });
    return {
        dayMonth: dayMonth.charAt(0).toUpperCase() + dayMonth.slice(1),
        weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1)
    };
}

function openContextualHelp(helpKey) {
    const titleKey = `${helpKey}_title`;
    const bodyKey = `${helpKey}_body`;
    showSmartAlert("info", t(titleKey), t(bodyKey));
}

/* --- 6. MOTOR DE CICLES PERSONALITZATS (DIA X A DIA X-1) I COSTOS PERIÒDICS --- */
function incrementYearMonth(ym) {
    const [y, m] = String(ym || '').split('-').map(Number);
    if (!y || !m) return ym;
    let ny = y;
    let nm = m + 1;
    if (nm > 12) { nm = 1; ny += 1; }
    return `${ny}-${String(nm).padStart(2, '0')}`;
}

function isCycleClosed(ym) {
    return Boolean(ym && state.monthlyCycles && state.monthlyCycles[ym] && state.monthlyCycles[ym].isClosed);
}

function promptConfirmAction(title, message, onConfirm, confirmLabel = null) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    if (!modal || !sheet) return;

    sheet.innerHTML = `
      <div class="sheet-header">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
      </div>
      <div class="confirm-warning-box">${escapeHtml(message)}</div>
      <div class="two-col-grid" style="margin-top:14px;">
        <button type="button" id="btn-confirm-action-cancel" class="btn-secondary-soft">${escapeHtml(t('btn_cancel'))}</button>
        <button type="button" id="btn-confirm-action-exec" class="btn-danger-solid">${escapeHtml(confirmLabel || t('btn_confirm_delete'))}</button>
      </div>
    `;

    const closeFn = () => modal.classList.add('hidden');
    document.getElementById('close-custom-creator').onclick = closeFn;
    document.getElementById('btn-confirm-action-cancel').onclick = closeFn;
    document.getElementById('btn-confirm-action-exec').onclick = () => {
        modal.classList.add('hidden');
        if (typeof onConfirm === 'function') onConfirm();
    };
    modal.classList.remove('hidden');
}

function attachMathPreview(inputEl, previewEl) {
    if (!inputEl || !previewEl) return;
    inputEl.addEventListener('input', () => {
        const raw = inputEl.value;
        const hasOperator = /[+\-*/()]/.test(raw.replace(/^-/, ''));
        if (hasOperator) {
            const val = evaluateMathExpression(raw);
            if (!isNaN(val) && val > 0) {
                previewEl.classList.remove('hidden');
                previewEl.textContent = t('exp_calc_result', { amount: formatMoney(val) });
            } else {
                previewEl.classList.add('hidden');
            }
        } else {
            previewEl.classList.add('hidden');
        }
    });
}

function getEffectiveYearMonthForDate(dateObj) {
    const startDay = Math.min(28, Math.max(1, Number(state.user.cycleStartDay || 1)));
    let year = dateObj.getFullYear();
    let month = dateObj.getMonth() + 1;
    if (startDay > 1 && dateObj.getDate() >= startDay) {
        month += 1;
        if (month > 12) { month = 1; year += 1; }
    }
    return `${year}-${String(month).padStart(2, '0')}`;
}

function getCycleWindowForYm(ym) {
    const [y, m] = ym.split('-').map(Number);
    const startDay = Math.min(28, Math.max(1, Number(state.user.cycleStartDay || 1)));

    let startDate, endDate;
    if (startDay === 1) {
        startDate = new Date(y, m - 1, 1, 0, 0, 0);
        endDate = new Date(y, m, 0, 23, 59, 59);
    } else {
        startDate = new Date(y, m - 2, startDay, 0, 0, 0);
        endDate = new Date(y, m - 1, startDay - 1, 23, 59, 59);
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const startUtc = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const endUtc = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    const totalDays = Math.max(28, Math.round((endUtc - startUtc) / msPerDay) + 1);

    const now = new Date();
    const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    let elapsedDays;
    if (nowUtc < startUtc) {
        elapsedDays = 0;
    } else if (nowUtc > endUtc) {
        elapsedDays = totalDays;
    } else {
        elapsedDays = Math.min(totalDays, Math.max(1, Math.round((nowUtc - startUtc) / msPerDay) + 1));
    }

    const progressRatio = Math.min(1, Math.max(0.03, elapsedDays / totalDays));
    const fmtShort = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    return {
        startDate,
        endDate,
        startDay,
        totalDays,
        elapsedDays,
        progressRatio,
        progressPct: Math.round(progressRatio * 100),
        rangeLabel: `${fmtShort(startDate)} - ${fmtShort(endDate)}`
    };
}

function getBillingOccurrenceDateInCycle(ym, billingDay) {
    const win = getCycleWindowForYm(ym);
    const bDay = Math.min(31, Math.max(1, Number(billingDay || 1)));

    if (win.startDay === 1) {
        const [y, m] = ym.split('-').map(Number);
        const maxD = new Date(y, m, 0).getDate();
        return new Date(y, m - 1, Math.min(bDay, maxD), 0, 0, 0);
    }

    if (bDay >= win.startDay) {
        const y = win.startDate.getFullYear();
        const m = win.startDate.getMonth();
        const maxD = new Date(y, m + 1, 0).getDate();
        return new Date(y, m, Math.min(bDay, maxD), 0, 0, 0);
    } else {
        const y = win.endDate.getFullYear();
        const m = win.endDate.getMonth();
        const maxD = new Date(y, m + 1, 0).getDate();
        return new Date(y, m, Math.min(bDay, maxD), 0, 0, 0);
    }
}

function syncPeriodicGroupBudget() {
    const totalPeriodic = state.periodicCosts
        .filter(p => p.active)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const perCat = state.categories.find(c => c.isPeriodicGroup);
    if (perCat) {
        perCat.defaultBudget = totalPeriodic;
        perCat.order = 999;
        const curCycle = state.monthlyCycles[state.currentYearMonth];
        if (curCycle && !curCycle.isClosed && curCycle.categoryAllocations) {
            curCycle.categoryAllocations[perCat.id] = totalPeriodic;
        }
    }
}

function getPeriodicScheduleProgress(ym) {
    const now = new Date();
    const win = getCycleWindowForYm(ym);
    const cycle = state.monthlyCycles[ym];
    const useSnapshot = Boolean(cycle && cycle.isClosed && Array.isArray(cycle.periodicSnapshot));
    const sourceItems = useSnapshot ? cycle.periodicSnapshot : state.periodicCosts.filter(p => p.active);

    const activeItems = sourceItems
        .map(p => ({
            ...p,
            occurrenceDate: p.occurrenceIso
                ? (parseLocalIsoDate(p.occurrenceIso) || getBillingOccurrenceDateInCycle(ym, p.billingDay))
                : getBillingOccurrenceDateInCycle(ym, p.billingDay)
        }))
        .sort((a, b) => a.occurrenceDate - b.occurrenceDate);

    const totalScheduledAmount = activeItems.reduce((s, p) => s + Number(p.amount || 0), 0);
    let dueAmountToday = 0;
    let dueCountToday = 0;

    activeItems.forEach(p => {
        const isDue = useSnapshot
            ? (p.isChargedInCycle !== false)
            : (now > win.endDate ? true : (now < win.startDate ? false : now >= p.occurrenceDate));
        p.isChargedInCycle = isDue;
        if (isDue) {
            dueAmountToday += Number(p.amount || 0);
            dueCountToday += 1;
        }
    });

    const pctBySchedule = totalScheduledAmount > 0
        ? Math.min(100, Math.round((dueAmountToday / totalScheduledAmount) * 100))
        : 0;

    return {
        activeItems,
        totalScheduledAmount,
        dueAmountToday,
        dueCountToday,
        totalCount: activeItems.length,
        pctBySchedule,
        cycleWindow: win
    };
}

function ensureCurrentMonthCycle(ym) {
    syncPeriodicGroupBudget();
    if (!state.monthlyCycles[ym]) {
        const allocations = {};
        getSortedCategories().forEach(cat => {
            allocations[cat.id] = Number(cat.defaultBudget || 0);
        });
        state.monthlyCycles[ym] = {
            ym,
            baseIncome: Number(state.user.baseMonthlyIncome || 0),
            extraIncome: 0,
            categoryAllocations: allocations,
            executedPeriodicIds: [],
            isClosed: false,
            finalSaved: 0
        };
    }
    return state.monthlyCycles[ym];
}

let preferredHourTimerId = null;

function markUserActivityNow() {
    state.user.lastActivityDate = formatLocalIsoDate(new Date());
}

function hasReachedPreferredHour(now = new Date()) {
    const raw = String((state.notifications && state.notifications.preferredHour) || '20:30');
    const m = raw.match(/^(\d{2}):(\d{2})$/);
    const hh = m ? Math.min(23, Math.max(0, Number(m[1]))) : 20;
    const mm = m ? Math.min(59, Math.max(0, Number(m[2]))) : 30;
    return (now.getHours() * 60 + now.getMinutes()) >= (hh * 60 + mm);
}

function dispatchWebNotification(title, body, tag = 'estalvis-alert') {
    try {
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        if (Notification.permission !== 'granted') return;
        if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistration === 'function') {
            navigator.serviceWorker.getRegistration().then(reg => {
                if (reg && typeof reg.showNotification === 'function') {
                    Promise.resolve(reg.showNotification(title, { body, tag, icon: './icons/icon-192.png' })).catch(() => {
                        try { new Notification(title, { body, tag }); } catch (_) { }
                    });
                } else {
                    new Notification(title, { body, tag });
                }
            }).catch(() => {
                try { new Notification(title, { body, tag }); } catch (_) { }
            });
        } else {
            new Notification(title, { body, tag });
        }
    } catch (_) { }
}

function evaluateInactivityAlert(now = new Date()) {
    if (!state.user.onboardingCompleted) return false;
    if (!state.notifications.inactivityReminder || !state.user.lastActivityDate) return false;
    if (!hasReachedPreferredHour(now)) return false;

    const todayStr = formatLocalIsoDate(now);
    if (state.notifications.lastInactivityAlertDate === todayStr) return false;

    const last = parseLocalIsoDate(state.user.lastActivityDate) || new Date(state.user.lastActivityDate);
    if (!last || Number.isNaN(last.getTime())) return false;
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const lastMidnight = new Date(last.getFullYear(), last.getMonth(), last.getDate(), 0, 0, 0, 0);
    const diffDays = Math.floor((todayMidnight - lastMidnight) / (1000 * 60 * 60 * 24));
    const threshold = parseClampedInt(state.notifications.inactivityDays, 1, 30, 3);

    if (diffDays >= threshold) {
        state.notifications.lastInactivityAlertDate = todayStr;
        const alertTitle = t('inact_alert_title');
        const alertMsg = t('inact_alert_msg', { days: diffDays });
        showSmartAlert("bell", alertTitle, alertMsg);
        dispatchWebNotification(alertTitle, alertMsg, 'estalvis-inactivity');
        saveState();
        return true;
    }
    return false;
}

function schedulePreferredHourCheck() {
    if (preferredHourTimerId) {
        clearTimeout(preferredHourTimerId);
        preferredHourTimerId = null;
    }
    if (!state.user.onboardingCompleted || !state.notifications.inactivityReminder) return;
    const now = new Date();
    if (hasReachedPreferredHour(now)) return;

    const raw = String(state.notifications.preferredHour || '20:30');
    const m = raw.match(/^(\d{2}):(\d{2})$/);
    const hh = m ? Math.min(23, Math.max(0, Number(m[1]))) : 20;
    const mm = m ? Math.min(59, Math.max(0, Number(m[2]))) : 30;
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    const delayMs = target.getTime() - now.getTime();
    if (delayMs > 0 && delayMs <= 24 * 60 * 60 * 1000) {
        preferredHourTimerId = setTimeout(() => {
            evaluateInactivityAlert(new Date());
        }, delayMs + 250);
    }
}

function billDuePeriodicCostsForCycle(ym) {
    const cycle = state.monthlyCycles[ym];
    const perCat = state.categories.find(c => c.isPeriodicGroup);
    const sched = getPeriodicScheduleProgress(ym);

    if (perCat && cycle && !cycle.isClosed) {
        if (!Array.isArray(cycle.executedPeriodicIds)) cycle.executedPeriodicIds = [];
        sched.activeItems.forEach((p, idx) => {
            const alreadyTx = state.transactions.find(
                tx => tx.ym === ym && (tx.periodicCostId === p.id || String(tx.id).endsWith('_' + p.id))
            );
            const alreadyExecuted = cycle.executedPeriodicIds.includes(p.id);

            if (p.isChargedInCycle) {
                if (!alreadyTx && !alreadyExecuted) {
                    cycle.executedPeriodicIds.push(p.id);
                    state.transactions.unshift({
                        id: 'tx_per_' + ym + '_' + Date.now() + '_' + idx + '_' + p.id,
                        periodicCostId: p.id,
                        ym,
                        categoryId: perCat.id,
                        type: 'regular',
                        amount: Number(p.amount),
                        note: `${p.name} (${t('per_day_label', { day: p.billingDay, occ: formatLocalIsoDate(p.occurrenceDate).slice(5).split('-').reverse().join('/'), status: t('per_badge_charged') }).split(' · ')[0]})`,
                        date: formatLocalIsoDate(p.occurrenceDate),
                        time: '00:00',
                        isSharedPending: false,
                        isPending: false
                    });
                } else if (alreadyTx && !alreadyExecuted) {
                    cycle.executedPeriodicIds.push(p.id);
                }
            } else if (alreadyTx) {
                state.transactions = state.transactions.filter(tx => tx.id !== alreadyTx.id);
                cycle.executedPeriodicIds = cycle.executedPeriodicIds.filter(id => id !== p.id);
            }
        });
    }
}

function checkAutomaticEventsOnOpen() {
    const now = new Date();
    const effectiveYm = getEffectiveYearMonthForDate(now);

    let lastClosedYm = null;
    let lastSavedAmount = 0;
    let lastClosedStats = null;
    let guard = 0;

    while (state.currentYearMonth < effectiveYm && state.user.onboardingCompleted && guard < 120) {
        guard += 1;
        const closingYm = state.currentYearMonth;
        ensureCurrentMonthCycle(closingYm);
        billDuePeriodicCostsForCycle(closingYm);
        lastClosedStats = calculateMonthStats(closingYm);
        lastSavedAmount = closeMonthCycle(closingYm);
        lastClosedYm = closingYm;
        const nextYm = incrementYearMonth(closingYm);
        if (!nextYm || nextYm === closingYm) break;
        state.currentYearMonth = nextYm;
        ensureCurrentMonthCycle(nextYm);
    }

    if (lastClosedYm) {
        viewingYearMonth = state.currentYearMonth;
        saveState();
        if (state.notifications.monthlySummary && lastClosedStats) {
            launchMonthlyWrappedModal(lastClosedYm, lastSavedAmount, lastClosedStats);
            dispatchWebNotification(t('wrapped_title'), `${t('wrapped_subtitle')} +${formatMoney(lastSavedAmount)}`, 'estalvis-wrapped');
        }
    }

    ensureCurrentMonthCycle(state.currentYearMonth);
    if (!viewingYearMonth) viewingYearMonth = state.currentYearMonth;

    billDuePeriodicCostsForCycle(state.currentYearMonth);

    if (state.user.birthDate) {
        const [, bMonth, bDay] = state.user.birthDate.split('-').map(Number);
        if (now.getMonth() + 1 === bMonth && now.getDate() === bDay && state.user.lastBirthdayGreetYear !== now.getFullYear()) {
            state.user.lastBirthdayGreetYear = now.getFullYear();
            const bdayTitle = t('bday_alert_title', { name: state.user.firstName || '' });
            const bdayMsg = t('bday_alert_msg');
            showSmartAlert(
                "sparkles",
                bdayTitle,
                bdayMsg,
                `<button type="button" id="btn-bday-quick-gift" class="btn-secondary-soft full-width">${escapeHtml(t('bday_quick_gift_btn'))}</button>`,
                extraBox => {
                    const bdayBtn = extraBox && extraBox.querySelector('#btn-bday-quick-gift');
                    if (bdayBtn) {
                        bdayBtn.onclick = () => {
                            closeActiveSmartAlertAndFlush(false);
                            openExpenseModal('gift_in');
                        };
                    }
                }
            );
            dispatchWebNotification(bdayTitle, bdayMsg, 'estalvis-birthday');
        }
    }

    evaluateInactivityAlert(now);
    evaluateBackupReminder(now);
    schedulePreferredHourCheck();
    saveState();
}

function evaluateBackupReminder(now = new Date()) {
    if (!state.user.onboardingCompleted) return false;
    if (state.notifications.backupReminder === false) return false;
    const todayStr = formatLocalIsoDate(now);
    if (!state.user.lastBackupDate) {
        state.user.lastBackupDate = todayStr;
        return false;
    }
    if (state.notifications.lastBackupReminderDate === todayStr) return false;
    const last = parseLocalIsoDate(state.user.lastBackupDate);
    if (!last) return false;
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const lastMidnight = new Date(last.getFullYear(), last.getMonth(), last.getDate(), 0, 0, 0, 0);
    const diffDays = Math.floor((todayMidnight - lastMidnight) / (1000 * 60 * 60 * 24));
    if (diffDays >= 30) {
        state.notifications.lastBackupReminderDate = todayStr;
        showSmartAlert(
            "info",
            t('backup_rem_title'),
            t('backup_rem_msg', { days: diffDays }),
            `<button type="button" id="btn-backup-rem-export" class="btn-secondary-soft full-width">${escapeHtml(t('backup_rem_btn'))}</button>`,
            extraBox => {
                const btn = extraBox && extraBox.querySelector('#btn-backup-rem-export');
                if (btn) {
                    btn.onclick = () => {
                        exportBackupJSON();
                        closeActiveSmartAlertAndFlush(false);
                    };
                }
            }
        );
        saveState();
        return true;
    }
    return false;
}

function renderEditablePeriodicItemsList(container, onAfterChange) {
    if (!container) return;
    container.innerHTML = '';

    const activeYm = getActiveViewYm();
    const sched = getPeriodicScheduleProgress(activeYm);

    if (sched.activeItems.length === 0) {
        container.innerHTML = `
      <div class="empty-state-box">
        ${SVG_ICONS.sparkles}
        <strong>${escapeHtml(t('per_empty_title'))}</strong>
        <small>${escapeHtml(t('per_empty_desc'))}</small>
      </div>
    `;
        return;
    }

    sched.activeItems.forEach(p => {
        const isCharged = p.isChargedInCycle;
        const occStr = `${String(p.occurrenceDate.getDate()).padStart(2, '0')}/${String(p.occurrenceDate.getMonth() + 1).padStart(2, '0')}`;
        const statusTxt = isCharged ? t('per_badge_charged') : t('per_badge_scheduled');
        const row = document.createElement('div');
        row.className = 'history-item-row';
        row.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong>${escapeHtml(p.name)}</strong>
          <span class="${isCharged ? 'shared-pill-badge' : 'pending-pill-badge'}" style="${isCharged ? 'background:var(--sem-green-bg);color:var(--sem-green-txt);' : ''}">
            ${escapeHtml(t('per_day_label', { day: p.billingDay, occ: occStr, status: statusTxt }))}
          </span>
        </div>
        <div class="small-muted" style="font-size:0.74rem;">${escapeHtml(t('per_repeats_each_cycle', { day: p.billingDay }))}</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <strong class="privacy-sensitive">${formatMoney(p.amount)}</strong>
        <button type="button" class="action-icon-btn edit-per-item-btn" data-id="${escapeHtml(p.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>
        <button type="button" class="action-icon-btn del-per-item-btn" data-id="${escapeHtml(p.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
      </div>
    `;
        container.appendChild(row);
    });

    container.querySelectorAll('.edit-per-item-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const per = state.periodicCosts.find(x => x.id === btn.getAttribute('data-id'));
            if (per) {
                openCustomPeriodicCreatorModal(per, () => {
                    if (onAfterChange) onAfterChange();
                });
            }
        });
    });

    container.querySelectorAll('.del-per-item-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            if (isCycleClosed(activeYm)) {
                showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                return;
            }
            const id = btn.getAttribute('data-id');
            const executeDeletePeriodic = () => {
                state.periodicCosts = state.periodicCosts.filter(x => x.id !== id);
                state.transactions = state.transactions.filter(
                    tx => !(tx.ym === state.currentYearMonth && (tx.periodicCostId === id || String(tx.id).endsWith('_' + id)))
                );
                const cycle = ensureCurrentMonthCycle(state.currentYearMonth);
                if (cycle.executedPeriodicIds) {
                    cycle.executedPeriodicIds = cycle.executedPeriodicIds.filter(x => x !== id);
                }
                syncPeriodicGroupBudget();
                saveState();
                if (onAfterChange) onAfterChange();
                renderAll();
            };

            if (container.id === 'detail-periodic-items') {
                executeDeletePeriodic();
            } else {
                promptConfirmAction(t('confirm_delete_per_title'), t('confirm_delete_per_msg'), executeDeletePeriodic);
            }
        });
    });
}

/* --- 7. SELECTOR INTERACTIU D'HISTÒRIC DE MESOS A LA CAPÇALERA --- */
function openMonthSelectorModal() {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    ensureCurrentMonthCycle(state.currentYearMonth);

    const allKeys = Object.keys(state.monthlyCycles).sort().reverse();
    const activeYm = getActiveViewYm();

    sheet.innerHTML = `
    <div class="sheet-header">
      <h3>${escapeHtml(t('month_sel_title'))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <p class="small-muted" style="margin-bottom:12px;">
      ${escapeHtml(t('month_sel_desc'))}
    </p>
    <div class="mini-history-list" id="month-picker-list">
      ${allKeys.map(ym => {
        const st = calculateMonthStats(ym);
        const win = getCycleWindowForYm(ym);
        const isCurrent = ym === state.currentYearMonth;
        const isViewing = ym === activeYm;
        return `
          <div class="history-item-row month-pick-row" data-ym="${escapeHtml(ym)}" style="cursor:pointer;${isViewing ? 'border:1.5px solid var(--accent);background:var(--accent-soft);' : ''}">
            <div>
              <strong>${escapeHtml(formatMonthTitle(ym))}</strong>
              ${isCurrent ? `<span class="badge-tag" style="margin-left:6px;">${escapeHtml(t('month_badge_current'))}</span>` : `<span class="pending-pill-badge">${escapeHtml(t('month_badge_closed'))}</span>`}
              <div class="small-muted" style="font-size:0.73rem;">${escapeHtml(t('month_cycle_prefix', { range: win.rangeLabel }))}</div>
            </div>
            <div style="text-align:right;font-size:0.78rem;">
              <div>${escapeHtml(t('month_spent_label'))} <strong class="privacy-sensitive">${formatMoney(st.totalSpentMonth)}</strong></div>
              <div style="color:var(--sem-green-txt);">${escapeHtml(t('month_saved_label'))} <strong class="privacy-sensitive">${formatMoney(st.cycle.isClosed ? st.cycle.finalSaved : Math.max(0, st.projectedSavingsMonth))}</strong></div>
            </div>
          </div>
        `;
    }).join('')}
    </div>
  `;

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');

    sheet.querySelectorAll('.month-pick-row').forEach(row => {
        row.addEventListener('click', () => {
            viewingYearMonth = row.getAttribute('data-ym');
            triggerHaptic(10);
            modal.classList.add('hidden');
            renderAll();
        });
    });

    modal.classList.remove('hidden');
}

/* --- 8. ESBORRAT SEGUR DE CATEGORIES EN 2 PASSOS AMB CANCEL·LACIÓ ESTRICTA --- */
function promptSafeDeleteCategory(catId, onCompleted) {
    const cat = state.categories.find(c => c.id === catId);
    if (!cat || cat.isPeriodicGroup) return;

    const affectedTxs = state.transactions.filter(tx => tx.categoryId === catId);
    const totalAffectedAmount = affectedTxs.reduce((s, tx) => s + Number(tx.amount || 0), 0);
    const otherCats = getSortedCategories().filter(c => c.id !== catId && !c.isPeriodicGroup);

    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');

    // Funció per tancar immediatament sense fer cap canvi a l'estat
    const strictCancel = () => {
        modal.classList.add('hidden');
    };

    const safeCatLabel = `${escapeHtml(cat.emoji)} ${escapeHtml(cat.name)}`;

    // PAS 2: Pantalla de confirmació final ("Estàs segur?") explicant exactament què passarà
    const renderStep2FinalConfirmation = (mode, targetCatId = null) => {
        const targetCat = otherCats.find(c => c.id === targetCatId);
        let explanationHtml = '';

        if (affectedTxs.length === 0) {
            explanationHtml = t('del_cat_explain_empty', { cat: safeCatLabel });
        } else if (mode === 'move' && targetCat) {
            const safeTargetLabel = `${escapeHtml(targetCat.emoji)} ${escapeHtml(targetCat.name)}`;
            explanationHtml = t('del_cat_explain_move', {
                cat: safeCatLabel,
                count: affectedTxs.length,
                amount: `<span class="privacy-sensitive">${escapeHtml(formatMoney(totalAffectedAmount))}</span>`,
                target: safeTargetLabel
            });
        } else {
            explanationHtml = t('del_cat_explain_wipe', {
                cat: safeCatLabel,
                count: affectedTxs.length,
                amount: `<span class="privacy-sensitive">${escapeHtml(formatMoney(totalAffectedAmount))}</span>`
            });
        }

        sheet.innerHTML = `
      <div class="sheet-header">
        <h3>${escapeHtml(t('del_cat_step2_title'))}</h3>
        <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
      </div>
      <div class="confirm-warning-box">
        ${explanationHtml}
      </div>
      <p class="small-muted" style="margin-bottom:14px;">
        ${escapeHtml(t('del_cat_cancel_hint'))}
      </p>
      <div class="two-col-grid">
        <button type="button" id="btn-step2-cancel" class="btn-secondary-soft">${escapeHtml(t('btn_cancel'))}</button>
        <button type="button" id="btn-step2-confirm-exec" class="btn-danger-solid">${escapeHtml(t('btn_confirm_delete'))}</button>
      </div>
    `;

        document.getElementById('close-custom-creator').onclick = strictCancel;
        document.getElementById('btn-step2-cancel').onclick = strictCancel;

        document.getElementById('btn-step2-confirm-exec').onclick = () => {
            if (affectedTxs.length > 0) {
                if (mode === 'move' && targetCat) {
                    state.transactions.forEach(tx => {
                        if (tx.categoryId === catId) tx.categoryId = targetCat.id;
                    });
                } else {
                    state.transactions = state.transactions.filter(tx => tx.categoryId !== catId);
                }
            }
            state.categories = state.categories.filter(c => c.id !== catId);
            Object.values(state.monthlyCycles).forEach(cy => {
                if (cy && cy.categoryAllocations) {
                    delete cy.categoryAllocations[catId];
                }
            });
            getSortedCategories();
            saveState();
            triggerHaptic(20);
            modal.classList.add('hidden');
            if (onCompleted) onCompleted();
            renderAll();
        };
    };

    // Si la categoria no té cap despesa, anem directament al Pas 2 de confirmació final
    if (affectedTxs.length === 0) {
        renderStep2FinalConfirmation('empty', null);
        modal.classList.remove('hidden');
        return;
    }

    // PAS 1: Escollir destinació dels moviments abans de passar a la confirmació final
    sheet.innerHTML = `
    <div class="sheet-header">
      <h3>${t('del_cat_step1_title', { cat: safeCatLabel })}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <p class="small-muted" style="margin-bottom:12px;">
      ${t('del_cat_step1_desc', { count: affectedTxs.length, amount: `<span class="privacy-sensitive">${escapeHtml(formatMoney(totalAffectedAmount))}</span>` })}
    </p>
    ${otherCats.length > 0 ? `
      <div class="form-group">
        <label>${escapeHtml(t('del_cat_reassign_label'))}</label>
        <select id="reassign-cat-target" class="soft-input">
          ${otherCats.map(o => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.emoji)} ${escapeHtml(o.name)}</option>`).join('')}
        </select>
      </div>
      <button type="button" id="btn-step1-next-move" class="btn-primary-accent full-width" style="margin-top:14px;">
        ${escapeHtml(t('btn_del_cat_move'))}
      </button>
    ` : ''}
    <button type="button" id="btn-step1-next-wipe" class="btn-secondary-soft full-width" style="margin-top:8px;color:var(--sem-red-txt);">
      ${escapeHtml(t('btn_del_cat_wipe', { count: affectedTxs.length }))}
    </button>
    <button type="button" id="btn-step1-cancel" class="btn-ghost full-width" style="margin-top:6px;">
      ${escapeHtml(t('btn_del_cat_keep'))}
    </button>
  `;

    document.getElementById('close-custom-creator').onclick = strictCancel;
    document.getElementById('btn-step1-cancel').onclick = strictCancel;

    const nextMoveBtn = document.getElementById('btn-step1-next-move');
    if (nextMoveBtn) {
        nextMoveBtn.onclick = () => {
            const chosenTargetId = document.getElementById('reassign-cat-target').value;
            renderStep2FinalConfirmation('move', chosenTargetId);
        };
    }

    document.getElementById('btn-step1-next-wipe').onclick = () => {
        renderStep2FinalConfirmation('wipe', null);
    };

    modal.classList.remove('hidden');
}

/* =========================================================
   9. MOTOR VISUAL STITCH LIQUID-GLASS I FONS AMBIENTAL (V10)
   9 Temes (7 Cromàtics Liquid-Glass + 2 Editorial B&N Purs)
   ========================================================= */

const BUILTIN_THEMES = {
    spring: {
        id: "spring",
        nameKey: "theme_spring_name",
        descKey: "theme_spring_desc",
        svgIcon: "theme_spring",
        themeColor: "#064E3B",
        bg: "#FCE7F3",
        bannerBg: "linear-gradient(135deg, #053D2E, #10B981, #F9A8D4)",
        palette: ["#059669", "#EC4899", "#10B981", "#F472B6", "#0D9488", "#F43F5E", "#8B5CF6", "#34D399"]
    },
    summer: {
        id: "summer",
        nameKey: "theme_summer_name",
        descKey: "theme_summer_desc",
        svgIcon: "theme_summer",
        themeColor: "#0D5C63",
        bg: "#FEF3C7",
        bannerBg: "linear-gradient(135deg, #09444A, #14B8A6, #F59E0B)",
        palette: ["#0D9488", "#F59E0B", "#14B8A6", "#F97316", "#0F766E", "#EAB308", "#FB7185", "#06B6D4"]
    },
    autumn: {
        id: "autumn",
        nameKey: "theme_autumn_name",
        descKey: "theme_autumn_desc",
        svgIcon: "theme_autumn",
        themeColor: "#3B1219",
        bg: "#FEF3C7",
        bannerBg: "linear-gradient(135deg, #2E0D13, #9A3412, #FBBF24)",
        palette: ["#9A3412", "#D97706", "#881337", "#F59E0B", "#B45309", "#EA580C", "#65A30D", "#BE123C"]
    },
    winter: {
        id: "winter",
        nameKey: "theme_winter_name",
        descKey: "theme_winter_desc",
        svgIcon: "theme_winter",
        themeColor: "#0B1E32",
        bg: "#F4F8FC",
        bannerBg: "linear-gradient(135deg, #0A1C2E, #0284C7)",
        palette: ["#0284C7", "#0D9488", "#2563EB", "#0EA5E9", "#4F46E5", "#059669", "#6366F1", "#38BDF8"]
    },
    roses: {
        id: "roses",
        nameKey: "theme_roses_name",
        descKey: "theme_roses_desc",
        svgIcon: "theme_roses",
        themeColor: "#B5334C",
        bg: "#FDF1F3",
        bannerBg: "linear-gradient(135deg, #B5334C, #DC5C72)",
        palette: ["#E11D48", "#BE123C", "#DB2777", "#F43F5E", "#9F1239", "#EC4899", "#059669", "#881337"]
    },
    bees: {
        id: "bees",
        nameKey: "theme_bees_name",
        descKey: "theme_bees_desc",
        svgIcon: "theme_bees",
        themeColor: "#78350F",
        bg: "#FDE68A",
        bannerBg: "linear-gradient(135deg, #713F12, #D97706)",
        palette: ["#D97706", "#EAB308", "#B45309", "#CA8A04", "#92400E", "#F59E0B", "#65A30D", "#A16207"]
    },
    galaxy: {
        id: "galaxy",
        nameKey: "theme_galaxy_name",
        descKey: "theme_galaxy_desc",
        svgIcon: "theme_galaxy",
        themeColor: "#05060F",
        bg: "#05060F",
        bannerBg: "linear-gradient(135deg, #1E1B4B, #070B1E)",
        palette: ["#38BDF8", "#A855F7", "#EC4899", "#6366F1", "#14B8A6", "#F43F5E", "#8B5CF6", "#0EA5E9"]
    },
    ink_light: {
        id: "ink_light",
        nameKey: "theme_ink_light_name",
        descKey: "theme_ink_light_desc",
        svgIcon: "theme_ink_light",
        themeColor: "#FFFFFF",
        bg: "#FFFFFF",
        bannerBg: "#FFFFFF",
        palette: ["#000000", "#000000", "#000000", "#000000", "#000000", "#000000", "#000000", "#000000"]
    },
    ink_dark: {
        id: "ink_dark",
        nameKey: "theme_ink_dark_name",
        descKey: "theme_ink_dark_desc",
        svgIcon: "theme_ink_dark",
        themeColor: "#000000",
        bg: "#000000",
        bannerBg: "#000000",
        palette: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"]
    }
};

const HERO_WATERMARK_SVGS = {
    spring: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(94 86)"><g transform="rotate(0)"><path d="M0 -11C-16 -24 -25 -50 -10 -63C-4 -67 -1 -59 0 -53C1 -59 4 -67 10 -63C25 -50 16 -24 0 -11Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.85"/><path d="M0 -14C-7 -26 -9 -40 0 -47C9 -40 7 -26 0 -14Z" fill="currentColor" fill-opacity="0.16" stroke="none"/></g><g transform="rotate(72)"><path d="M0 -11C-16 -24 -25 -50 -10 -63C-4 -67 -1 -59 0 -53C1 -59 4 -67 10 -63C25 -50 16 -24 0 -11Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.85"/><path d="M0 -14C-7 -26 -9 -40 0 -47C9 -40 7 -26 0 -14Z" fill="currentColor" fill-opacity="0.16" stroke="none"/></g><g transform="rotate(144)"><path d="M0 -11C-16 -24 -25 -50 -10 -63C-4 -67 -1 -59 0 -53C1 -59 4 -67 10 -63C25 -50 16 -24 0 -11Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.85"/><path d="M0 -14C-7 -26 -9 -40 0 -47C9 -40 7 -26 0 -14Z" fill="currentColor" fill-opacity="0.16" stroke="none"/></g><g transform="rotate(216)"><path d="M0 -11C-16 -24 -25 -50 -10 -63C-4 -67 -1 -59 0 -53C1 -59 4 -67 10 -63C25 -50 16 -24 0 -11Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.85"/><path d="M0 -14C-7 -26 -9 -40 0 -47C9 -40 7 -26 0 -14Z" fill="currentColor" fill-opacity="0.16" stroke="none"/></g><g transform="rotate(288)"><path d="M0 -11C-16 -24 -25 -50 -10 -63C-4 -67 -1 -59 0 -53C1 -59 4 -67 10 -63C25 -50 16 -24 0 -11Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.85"/><path d="M0 -14C-7 -26 -9 -40 0 -47C9 -40 7 -26 0 -14Z" fill="currentColor" fill-opacity="0.16" stroke="none"/></g><path d="M0 -9V-26M8.5 -2.8L24.5 -8M5.3 7.3L15.2 21M-5.3 7.3L-15.2 21M-8.5 -2.8L-24.5 -8" stroke-width="1.45"/><circle cx="0" cy="-27.5" r="2.6" fill="currentColor" fill-opacity="0.72" stroke="none"/><circle cx="26" cy="-8.5" r="2.6" fill="currentColor" fill-opacity="0.72" stroke="none"/><circle cx="16" cy="22.2" r="2.6" fill="currentColor" fill-opacity="0.72" stroke="none"/><circle cx="-16" cy="22.2" r="2.6" fill="currentColor" fill-opacity="0.72" stroke="none"/><circle cx="-26" cy="-8.5" r="2.6" fill="currentColor" fill-opacity="0.72" stroke="none"/><circle cx="0" cy="0" r="10.5" fill="currentColor" fill-opacity="0.34" stroke-width="1.8"/></g><g transform="translate(34 146) rotate(-32)"><path d="M0 -15C-8 -9 -11 5 -4 14C-1 16 0 11 0 9C0 11 1 16 4 14C11 5 8 -9 0 -15Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.65"/></g><g transform="translate(152 34) rotate(28) scale(0.72)"><path d="M0 -15C-8 -9 -11 5 -4 14C-1 16 0 11 0 9C0 11 1 16 4 14C11 5 8 -9 0 -15Z" fill="currentColor" fill-opacity="0.20" stroke-width="1.75"/></g></g></svg>`,
    summer: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="122" cy="52" r="32" fill="currentColor" fill-opacity="0.11" stroke="none"/><circle cx="122" cy="52" r="21" fill="currentColor" fill-opacity="0.28" stroke-width="1.9"/><path d="M122 14V24M122 80V90M84 52H94M150 52H160M95 25L102 32M142 72L149 79M149 25L142 32M102 72L95 79" stroke-width="1.8"/><path d="M40 128C43 99 51 75 65 56C68 56 70 58 69 61C58 80 53 102 52 128Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.75"/><path d="M66 57C47 45 27 47 14 60C29 56 47 56 66 57Z" fill="currentColor" fill-opacity="0.26" stroke-width="1.75"/><path d="M66 57C50 35 33 26 16 29C34 36 50 45 66 57Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.75"/><path d="M66 57C71 34 83 22 100 19C86 32 74 44 66 57Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.75"/><path d="M66 57C85 45 103 48 117 61C100 57 83 56 66 57Z" fill="currentColor" fill-opacity="0.26" stroke-width="1.75"/><path d="M66 57C78 68 85 82 87 98C77 84 71 71 66 57Z" fill="currentColor" fill-opacity="0.20" stroke-width="1.65"/><path d="M12 132C34 114 56 114 78 132C100 150 122 150 144 132C153 125 161 122 168 124V136C159 135 151 138 144 144C122 162 100 162 78 144C56 126 34 126 12 144Z" fill="currentColor" fill-opacity="0.20" stroke="none"/><path d="M12 132C34 114 56 114 78 132C100 150 122 150 144 132C153 125 161 122 168 124" stroke-width="2.1"/><path d="M14 152C36 135 58 135 80 152C102 169 124 169 146 152C154 146 161 144 168 145" stroke-width="1.85" opacity="0.86"/></g></svg>`,
    autumn: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M96 14L106 46L127 36L119 63L156 50L138 82L166 94L130 110L140 133L106 122L96 146L86 122L52 133L62 110L26 94L54 82L36 50L73 63L65 36L86 46L96 14Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.9"/><path d="M96 34L103 58L124 54L114 78L138 92L112 104L116 118L96 112L76 118L80 104L54 92L78 78L68 54L89 58L96 34Z" fill="currentColor" fill-opacity="0.16" stroke="none"/><path d="M96 28V148C96 158 91 165 82 169" stroke-width="2.0"/><path d="M96 90L138 71M96 90L54 71M96 108L136 101M96 108L56 101M96 64L116 50M96 64L76 50" stroke-width="1.55" opacity="0.88"/><g transform="translate(32 136) rotate(-28)"><path d="M0 -18L6 -6L16 -9L10 3L16 10L4 10L0 18L-4 10L-16 10L-10 3L-16 -9L-6 -6Z" fill="currentColor" fill-opacity="0.22" stroke-width="1.5"/><path d="M0 -12V19" stroke-width="1.2"/></g></g></svg>`,
    winter: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" transform="translate(90 90)"><polygon points="0,-24 20.8,-12 20.8,12 0,24 -20.8,12 -20.8,-12" fill="currentColor" fill-opacity="0.24" stroke-width="1.9"/><polygon points="0,-13 11.2,-6.5 11.2,6.5 0,13 -11.2,6.5 -11.2,-6.5" fill="currentColor" fill-opacity="0.34" stroke-width="1.4"/><g transform="rotate(0)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><g transform="rotate(60)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><g transform="rotate(120)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><g transform="rotate(180)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><g transform="rotate(240)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><g transform="rotate(300)"><path d="M0 -13V-72" stroke-width="2.0"/><polygon points="0,-74 9,-59 0,-46 -9,-59" fill="currentColor" fill-opacity="0.28" stroke-width="1.75"/><path d="M0 -36L-16 -49M0 -36L16 -49M0 -24L-10 -32M0 -24L10 -32" stroke-width="1.7"/></g><circle cx="0" cy="0" r="4.5" fill="currentColor" fill-opacity="0.72" stroke="none"/><polygon points="34,-58 37,-53 34,-48 31,-53" fill="currentColor" fill-opacity="0.45" stroke="none"/><polygon points="-34,58 -37,53 -34,48 -31,53" fill="currentColor" fill-opacity="0.45" stroke="none"/></g></svg>`,
    roses: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M92 168C91 144 92 122 94 102" stroke-width="2.1"/><path d="M92 142C66 139 46 125 36 105C58 103 78 115 92 133Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.75"/><path d="M48 113C65 119 78 127 90 136" stroke-width="1.4" opacity="0.82"/><path d="M94 128C118 125 138 112 148 93C126 91 106 103 94 120Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.75"/><path d="M137 101C120 107 107 115 95 123" stroke-width="1.4" opacity="0.82"/><path d="M94 106C62 106 42 84 46 56C56 62 66 58 72 44C82 22 106 22 116 44C122 58 132 62 142 56C146 84 126 106 94 106Z" fill="currentColor" fill-opacity="0.20" stroke-width="1.9"/><path d="M60 72C56 48 72 30 94 30C116 30 132 48 128 72C124 92 110 101 94 101C78 101 64 92 60 72Z" fill="currentColor" fill-opacity="0.24" stroke-width="1.8"/><path d="M72 68C70 50 82 40 96 42C112 44 120 58 114 74C108 87 90 91 79 81C71 73 73 59 86 54C97 50 106 58 102 68C99 75 89 76 86 70C84 65 90 61 94 64" fill="currentColor" fill-opacity="0.26" stroke-width="1.85"/><path d="M84 105L74 118M104 105L114 118M94 105V120" stroke-width="1.65" opacity="0.85"/></g></svg>`,
    bees: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="62,22 90,38 90,70 62,86 34,70 34,38" fill="currentColor" fill-opacity="0.20" stroke-width="1.85"/><polygon points="62,31 82,42.5 82,65.5 62,77 42,65.5 42,42.5" fill="currentColor" fill-opacity="0.14" stroke-width="1.1" opacity="0.72"/><polygon points="118,54 146,70 146,102 118,118 90,102 90,70" fill="currentColor" fill-opacity="0.18" stroke-width="1.85"/><polygon points="62,86 90,102 90,134 62,150 34,134 34,102" fill="currentColor" fill-opacity="0.24" stroke-width="1.85"/><polygon points="62,95 82,106.5 82,129.5 62,141 42,129.5 42,106.5" fill="currentColor" fill-opacity="0.16" stroke-width="1.1" opacity="0.75"/><path d="M62 150C67 158 71 163 62 169C53 163 57 158 62 150Z" fill="currentColor" fill-opacity="0.34" stroke-width="1.6"/><g transform="translate(116 106) rotate(-28)"><ellipse cx="-10" cy="-19" rx="11" ry="18" transform="rotate(-22 -10 -19)" fill="currentColor" fill-opacity="0.22" stroke-width="1.75"/><path d="M-8 -8L-13 -28" stroke-width="1.15" opacity="0.7"/><ellipse cx="7" cy="-17" rx="9" ry="15" transform="rotate(18 7 -17)" fill="currentColor" fill-opacity="0.18" stroke-width="1.65"/><ellipse cx="-3" cy="0" rx="22" ry="12.5" fill="currentColor" fill-opacity="0.30" stroke-width="1.9"/><path d="M-11 -11.5V11.5M-2 -12.4V12.4M7 -11.2V11.2" stroke-width="2.2"/><circle cx="21" cy="0" r="6.8" fill="currentColor" fill-opacity="0.34" stroke-width="1.8"/><path d="M26 -4C31 -9 34 -11 37 -10M26 4C31 9 34 11 37 10" stroke-width="1.55"/></g></g></svg>`,
    galaxy: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-24 92 94)"><path d="M20 94A72 22 0 0 1 164 94" stroke-width="1.8" opacity="0.62"/><path d="M32 94A60 16 0 0 1 152 94" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.5"/></g><circle cx="92" cy="94" r="32" fill="currentColor" fill-opacity="0.24" stroke-width="1.95"/><path d="M72 78C83 68 101 66 114 75C103 73 86 76 72 86Z" fill="currentColor" fill-opacity="0.22" stroke="none"/><path d="M66 106C82 117 106 116 121 102C115 117 98 126 82 123C74 121 69 114 66 106Z" fill="currentColor" fill-opacity="0.18" stroke="none"/><g transform="rotate(-24 92 94)"><path d="M164 94A72 22 0 0 1 20 94" stroke-width="2.2"/><path d="M152 94A60 16 0 0 1 32 94" stroke-width="1.45" opacity="0.78"/></g><path d="M40 24C29 29 24 41 29 52C34 63 47 68 58 63C46 63 37 53 37 41C37 35 38 29 40 24Z" fill="currentColor" fill-opacity="0.30" stroke-width="1.8"/><path d="M146 22L150.5 33.5L162 38L150.5 42.5L146 54L141.5 42.5L130 38L141.5 33.5L146 22Z" fill="currentColor" fill-opacity="0.46" stroke-width="1.5"/><path d="M38 134L41.5 142.5L50 146L41.5 149.5L38 158L34.5 149.5L26 146L34.5 142.5L38 134Z" fill="currentColor" fill-opacity="0.40" stroke-width="1.4"/><circle cx="144" cy="144" r="3" fill="currentColor" fill-opacity="0.65" stroke="none"/><circle cx="72" cy="34" r="2.2" fill="currentColor" fill-opacity="0.6" stroke="none"/><circle cx="118" cy="30" r="2" fill="currentColor" fill-opacity="0.55" stroke="none"/></g></svg>`,
    ink_light: '',
    ink_dark: ''
};

const BNW_CHART_GRAYSCALE = ["#000000", "#2E2E2E", "#575757", "#7D7D7D", "#A3A3A3", "#C9C9C9", "#E5E5E5", "#FFFFFF"];
const BNW_CHART_LIGHT_PALETTE = ["#000000", "#2E2E2E", "#575757", "#7D7D7D", "#A3A3A3", "#C9C9C9", "#E5E5E5", "#FFFFFF"];
const BNW_CHART_DARK_PALETTE = ["#FFFFFF", "#E5E5E5", "#C9C9C9", "#A3A3A3", "#7D7D7D", "#575757", "#2E2E2E", "#000000"];

function getChartColor(hex, seriesIdx = 0, themeId = (typeof state !== 'undefined' && state && state.user && state.user.themeMode) || 'winter') {
    const idx = Math.abs(Number(seriesIdx) || 0);
    if (themeId === 'ink_light') {
        return BNW_CHART_LIGHT_PALETTE[idx % BNW_CHART_LIGHT_PALETTE.length];
    }
    if (themeId === 'ink_dark') {
        return BNW_CHART_DARK_PALETTE[idx % BNW_CHART_DARK_PALETTE.length];
    }
    return getEffectiveColor(hex);
}

let ambientCanvasAnimId = null;
let ambientParticlesPool = [];
let activeAmbientCanvasTheme = null;
let StaticBgOffscreenCanvas = null;

function injectHeroWatermarks(themeId) {
    const svg = HERO_WATERMARK_SVGS[themeId] || '';
    const frontEl = document.getElementById('hero-watermark-svg');
    const backEl = document.getElementById('hero-watermark-svg-back');
    if (frontEl) frontEl.innerHTML = svg;
    if (backEl) backEl.innerHTML = svg;
}

/* --- FONS AMBIENTAL SUBTIL (TRANSPARENT SOBRE GRADIENT CSS / 1-BIT EN TINTA B&N) --- */
function paintStaticFullscreenBackground(themeId, w, h, dpr) {
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(w * dpr));
    off.height = Math.max(1, Math.round(h * dpr));
    const ctx = off.getContext('2d');
    ctx.scale(dpr, dpr);

    const isInk = themeId === 'ink_light' || themeId === 'ink_dark';
    if (isInk) {
        const isLight = themeId === 'ink_light';
        ctx.fillStyle = isLight ? '#FFFFFF' : '#000000';
        ctx.fillRect(0, 0, w, h);

        // Textura editorial pura d'1 bit (#000000 o #FFFFFF sense grisos)
        ctx.fillStyle = isLight ? '#000000' : '#FFFFFF';
        ctx.globalAlpha = 1;
        const step = 28;
        for (let y = 14; y < h; y += step) {
            const offset = ((Math.floor(y / step) % 2) * 14);
            for (let x = 14 + offset; x < w; x += step) {
                ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
            }
        }
        for (let y = 40; y < h - 40; y += 84) {
            ctx.fillRect(10, Math.round(y), 4, 1);
            ctx.fillRect(Math.max(12, Math.round(w - 14)), Math.round(y), 4, 1);
        }
        return off;
    }

    // Temes cromàtics Stitch Liquid-Glass: llenç transparent amb vel atmosfèric lluminós subtil
    ctx.clearRect(0, 0, w, h);

    const auraPalette = {
        winter: ['rgba(186, 230, 253, 0.22)', 'rgba(56, 189, 248, 0.12)', 'rgba(255, 255, 255, 0.16)'],
        roses: ['rgba(255, 228, 235, 0.24)', 'rgba(244, 114, 182, 0.12)', 'rgba(255, 255, 255, 0.16)'],
        bees: ['rgba(254, 240, 138, 0.22)', 'rgba(245, 158, 11, 0.12)', 'rgba(255, 251, 235, 0.16)'],
        spring: ['rgba(110, 231, 183, 0.24)', 'rgba(249, 168, 212, 0.16)', 'rgba(252, 231, 243, 0.20)'],
        summer: ['rgba(94, 234, 212, 0.24)', 'rgba(251, 191, 36, 0.14)', 'rgba(254, 243, 199, 0.18)'],
        autumn: ['rgba(251, 191, 36, 0.22)', 'rgba(154, 52, 18, 0.16)', 'rgba(254, 243, 199, 0.20)'],
        galaxy: ['rgba(56, 189, 248, 0.18)', 'rgba(168, 85, 247, 0.16)', 'rgba(255, 255, 255, 0.22)']
    };
    const [cTop, cMid, cSpec] = auraPalette[themeId] || auraPalette.winter;

    const topBloom = ctx.createRadialGradient(w * 0.82, h * 0.08, 8, w * 0.82, h * 0.08, Math.max(w, h) * 0.52);
    topBloom.addColorStop(0, cTop);
    topBloom.addColorStop(0.55, cMid);
    topBloom.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topBloom;
    ctx.fillRect(0, 0, w, h);

    const sideBloom = ctx.createRadialGradient(w * 0.14, h * 0.34, 6, w * 0.14, h * 0.34, Math.max(w, h) * 0.44);
    sideBloom.addColorStop(0, cSpec);
    sideBloom.addColorStop(0.6, cMid);
    sideBloom.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sideBloom;
    ctx.fillRect(0, 0, w, h);

    const starCount = themeId === 'galaxy' ? 88 : 26;
    for (let i = 0; i < starCount; i++) {
        const sx = ((i * 197 + 43) % 1000) / 1000 * w;
        const sy = ((i * 353 + 71) % 1000) / 1000 * (themeId === 'galaxy' ? h : h * 0.58);
        const sr = themeId === 'galaxy' ? (i % 6 === 0 ? 1.8 : 0.95) : (i % 4 === 0 ? 2.2 : 1.2);
        ctx.fillStyle = themeId === 'galaxy'
            ? (i % 5 === 0 ? 'rgba(186, 230, 253, 0.72)' : 'rgba(255, 255, 255, 0.56)')
            : cTop;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
    }

    return off;
}

function initAmbientCanvasStage() {
    const layer = document.getElementById('ambient-bg-layer');
    if (!layer) return;

    if (ambientCanvasAnimId) {
        cancelAnimationFrame(ambientCanvasAnimId);
        ambientCanvasAnimId = null;
    }

    const themeId = state.user.themeMode || 'winter';
    activeAmbientCanvasTheme = themeId;

    layer.innerHTML = `<canvas id="studio-ambient-canvas" class="ambient-canvas-stage"></canvas>`;
    const canvas = document.getElementById('studio-ambient-canvas');
    if (!canvas) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, window.innerWidth || 390);
    const h = Math.max(1, window.innerHeight || 844);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    StaticBgOffscreenCanvas = paintStaticFullscreenBackground(themeId, w, h, dpr);

    const isInk = themeId === 'ink_light' || themeId === 'ink_dark';
    const prefersReducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = (state.user.ambientEffects === false || isInk || prefersReducedMotion)
        ? 0
        : (themeId === 'galaxy' ? 38 : (themeId === 'winter' ? 36 : 32));

    ambientParticlesPool = [];
    for (let i = 0; i < count; i++) {
        const depth = 0.32 + Math.random() * 0.68;
        let vx = (Math.random() - 0.5) * 0.26 * depth;
        let vy = (0.22 + Math.random() * 0.36) * depth;
        if (themeId === 'spring') {
            vx = (0.20 + Math.random() * 0.28) * depth;
            vy = (0.22 + Math.random() * 0.30) * depth;
        } else if (themeId === 'summer' || themeId === 'bees') {
            vx = (Math.random() - 0.5) * 0.18 * depth;
            vy = -(0.14 + Math.random() * 0.26) * depth;
        } else if (themeId === 'galaxy') {
            vx = (Math.random() - 0.5) * 0.06 * depth;
            vy = -(0.04 + Math.random() * 0.09) * depth;
        }
        const isSmallBokehTheme = themeId === 'summer' || themeId === 'galaxy';
        const baseSize = isSmallBokehTheme ? (3.2 + depth * 5.6) : (7.0 + depth * 7.8);
        ambientParticlesPool.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: baseSize,
            depth,
            vx,
            vy,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.022,
            variant: i % 3,
            phase: Math.random() * Math.PI * 2
        });
    }

    let shootingStar = null;

    function drawMiniSnowflake(x, y, size, rot, alpha, isIceCyan) {
        const arm = size * 0.52;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.strokeStyle = isIceCyan
            ? `rgba(186, 230, 253, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = Math.max(1.15, size * 0.11);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const c = Math.cos(a);
            const s = Math.sin(a);
            ctx.moveTo(0, 0);
            ctx.lineTo(c * arm, s * arm);
            const bx = c * arm * 0.62;
            const by = s * arm * 0.62;
            const bLen = arm * 0.34;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a + 0.68) * bLen, by + Math.sin(a + 0.68) * bLen);
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a - 0.68) * bLen, by + Math.sin(a - 0.68) * bLen);
        }
        ctx.stroke();
        ctx.restore();
    }

    function drawPetal(x, y, rx, ry, rot, fillColor, strokeColor) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.15, -ry * 0.45, rx, ry * 0.55, 0, ry);
        ctx.bezierCurveTo(-rx, ry * 0.55, -rx * 1.15, -ry * 0.45, 0, -ry);
        ctx.fill();
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 0.85;
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawAutumnLeaf(x, y, size, rot, fillColor, strokeColor) {
        const s = size * 0.52;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.15);
        ctx.lineTo(s * 0.32, -s * 0.38);
        ctx.lineTo(s * 0.98, -s * 0.52);
        ctx.lineTo(s * 0.58, s * 0.14);
        ctx.lineTo(s * 0.76, s * 0.66);
        ctx.lineTo(0, s * 0.44);
        ctx.lineTo(-s * 0.76, s * 0.66);
        ctx.lineTo(-s * 0.58, s * 0.14);
        ctx.lineTo(-s * 0.98, -s * 0.52);
        ctx.lineTo(-s * 0.32, -s * 0.38);
        ctx.closePath();
        ctx.fill();
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 0.9;
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawMiniHex(x, y, size, rot, alpha) {
        const r = size * 0.52;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.strokeStyle = `rgba(254, 240, 138, ${Math.min(0.74, alpha * 1.18)})`;
        ctx.fillStyle = `rgba(245, 158, 11, ${alpha * 0.44})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    function drawSparkleStar(x, y, r, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
        ctx.restore();
    }

    function renderFrame(now) {
        ctx.clearRect(0, 0, w, h);
        if (StaticBgOffscreenCanvas) {
            ctx.drawImage(StaticBgOffscreenCanvas, 0, 0, w, h);
        }

        ambientParticlesPool.forEach(p => {
            const sway = Math.sin(now * 0.0013 + p.phase) * (themeId === 'autumn' || themeId === 'roses' || themeId === 'spring' ? 0.36 : 0.16);
            p.x += p.vx + sway;
            p.y += p.vy;
            p.rot += p.vRot;
            if (p.y > h + 26) p.y = -22;
            if (p.y < -26) p.y = h + 22;
            if (p.x > w + 26) p.x = -22;
            if (p.x < -26) p.x = w + 22;

            const twinkle = 0.68 + 0.32 * Math.sin(now * 0.0022 + p.phase);
            const alpha = Math.min(0.62, Math.max(0.32, (0.30 + p.depth * 0.30) * twinkle));

            if (themeId === 'winter') {
                if (p.variant !== 2) {
                    drawMiniSnowflake(p.x, p.y, p.r, p.rot, alpha, p.variant === 1);
                } else {
                    const rad = p.r * 0.68;
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
                    g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.66, alpha * 1.15)})`);
                    g.addColorStop(0.5, `rgba(186, 230, 253, ${alpha * 0.55})`);
                    g.addColorStop(1, 'rgba(186, 230, 253, 0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (themeId === 'spring') {
                const col = p.variant === 0
                    ? `rgba(251, 207, 232, ${alpha})`
                    : (p.variant === 1 ? `rgba(244, 114, 182, ${alpha * 0.92})` : `rgba(255, 255, 255, ${alpha})`);
                const rim = `rgba(255, 255, 255, ${alpha * 0.55})`;
                drawPetal(p.x, p.y, p.r * 0.34, p.r * 0.56, p.rot, col, rim);
            } else if (themeId === 'summer') {
                if (p.variant === 0) {
                    drawSparkleStar(p.x, p.y, p.r * 1.15, `rgba(94, 234, 212, ${Math.min(0.64, alpha * 1.08)})`);
                } else {
                    const rad = p.r * 1.25;
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
                    g.addColorStop(0, `rgba(254, 240, 138, ${Math.min(0.66, alpha * 1.15)})`);
                    g.addColorStop(0.48, `rgba(251, 191, 36, ${alpha * 0.62})`);
                    g.addColorStop(1, 'rgba(251, 191, 36, 0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (themeId === 'autumn') {
                const col = p.variant === 0
                    ? `rgba(251, 191, 36, ${alpha})`
                    : (p.variant === 1 ? `rgba(234, 88, 12, ${alpha * 0.96})` : `rgba(220, 38, 38, ${alpha * 0.90})`);
                const rim = `rgba(254, 243, 199, ${alpha * 0.45})`;
                drawAutumnLeaf(p.x, p.y, p.r, p.rot, col, rim);
            } else if (themeId === 'roses') {
                const col = p.variant === 0
                    ? `rgba(225, 29, 72, ${alpha * 0.92})`
                    : (p.variant === 1 ? `rgba(251, 113, 133, ${alpha})` : `rgba(255, 228, 235, ${alpha})`);
                const rim = `rgba(255, 255, 255, ${alpha * 0.48})`;
                drawPetal(p.x, p.y, p.r * 0.38, p.r * 0.56, p.rot, col, rim);
            } else if (themeId === 'bees') {
                if (p.variant !== 2) {
                    drawMiniHex(p.x, p.y, p.r, p.rot, alpha);
                } else {
                    const rad = p.r * 0.72;
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
                    g.addColorStop(0, `rgba(254, 240, 138, ${Math.min(0.68, alpha * 1.18)})`);
                    g.addColorStop(0.5, `rgba(245, 158, 11, ${alpha * 0.60})`);
                    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (themeId === 'galaxy') {
                const starCol = p.variant === 0
                    ? `rgba(186, 230, 253, ${Math.min(0.84, alpha * 1.38)})`
                    : (p.variant === 1 ? `rgba(255, 255, 255, ${Math.min(0.82, alpha * 1.35)})` : `rgba(221, 214, 254, ${Math.min(0.76, alpha * 1.25)})`);
                if (p.variant === 0) {
                    drawSparkleStar(p.x, p.y, p.r * 1.05, starCol);
                } else {
                    const rad = Math.max(1.8, p.r * 0.46);
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 1.8);
                    g.addColorStop(0, starCol);
                    g.addColorStop(0.55, `rgba(186, 230, 253, ${alpha * 0.35})`);
                    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad * 1.8, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        });

        // Luminous diagonal shooting star on galaxy
        if (themeId === 'galaxy' && count > 0) {
            if (!shootingStar && Math.random() < 0.012) {
                shootingStar = {
                    x: w * (0.28 + Math.random() * 0.65),
                    y: h * (0.04 + Math.random() * 0.30),
                    vx: -5.4,
                    vy: 2.9,
                    life: 1
                };
            }
            if (shootingStar) {
                const s = shootingStar;
                const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 16, s.y - s.vy * 16);
                grad.addColorStop(0, `rgba(255, 255, 255, ${0.92 * s.life})`);
                grad.addColorStop(0.35, `rgba(186, 230, 253, ${0.65 * s.life})`);
                grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.save();
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(s.x - s.vx * 16, s.y - s.vy * 16);
                ctx.stroke();
                ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * s.life})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                s.x += s.vx;
                s.y += s.vy;
                s.life -= 0.026;
                if (s.life <= 0) shootingStar = null;
            }
        }

        if (state.user.ambientEffects !== false && count > 0) {
            ambientCanvasAnimId = requestAnimationFrame(renderFrame);
        }
    }

    renderFrame(performance.now());
}

function ensureV56StateStructure() {
    if (!Array.isArray(state.savingsGoals)) state.savingsGoals = [];
    state.user.themeMode = normalizeThemeId(state.user.themeMode);
    if (!BUILTIN_THEMES[state.user.themeMode]) {
        state.user.themeMode = 'winter';
    }
    if (!['auto', 'dark', 'light'].includes(state.user.menuTone)) state.user.menuTone = 'auto';
    state.user.buttonShape = 'pill';
    state.user.cardStyle = 'glass';
    if (!state.user.categoriesLayout) state.user.categoriesLayout = 'list';
    if (state.user.ambientEffects === undefined) state.user.ambientEffects = true;
    if (state.user.hasSeenTutorial === undefined) state.user.hasSeenTutorial = true;
    if (!state.user.ratedAdvisorItems || typeof state.user.ratedAdvisorItems !== 'object' || Array.isArray(state.user.ratedAdvisorItems)) {
        state.user.ratedAdvisorItems = {};
    }
    if (state.user.notifDecisionMade !== true) {
        state.user.notifDecisionMade = isBrowserNotifGranted();
    }
    if (state.user.notifDecisionChoice !== 'allow' && state.user.notifDecisionChoice !== 'deny') {
        state.user.notifDecisionChoice = state.user.notifDecisionMade ? 'allow' : null;
    }
    if (state.user.extraIncomeBackfilledV32 !== true && state.monthlyCycles && Array.isArray(state.transactions)) {
        let backfilledAny = false;
        Object.entries(state.monthlyCycles).forEach(([ym, cy]) => {
            const cyExtra = Number(cy && cy.extraIncome || 0);
            if (cyExtra <= 0.005) return;
            const loggedExtra = state.transactions
                .filter(tx => tx && tx.ym === ym && tx.type === 'extra_income' && tx.extraTarget !== 'savings')
                .reduce((s, tx) => s + Number(tx.amount || 0), 0);
            const missingAmt = Number((cyExtra - loggedExtra).toFixed(2));
            if (missingAmt > 0.005) {
                const win = getCycleWindowForYm(ym);
                const todayIso = formatLocalIsoDate(new Date());
                const fallbackDate = (todayIso >= win.startIso && todayIso <= win.endIso) ? todayIso : win.startIso;
                state.transactions.unshift({
                    id: 'tx_inc_backfill_' + ym,
                    ym,
                    categoryId: null,
                    type: 'extra_income',
                    deductSource: 'month',
                    extraTarget: 'general',
                    paidFromGoalId: null,
                    amount: missingAmt,
                    note: t('btn_extra_income_month'),
                    tag: '',
                    date: fallbackDate,
                    time: '12:00',
                    isSharedPending: false,
                    isPending: false
                });
                backfilledAny = true;
            }
        });
        state.user.extraIncomeBackfilledV32 = true;
        if (backfilledAny) {
            try { saveState(); } catch (_) { }
        }
    }
}

function isDeveloperUser() {
    return String((typeof state !== 'undefined' && state && state.user && state.user.lastName) || '').trim().endsWith('_developer');
}

function resolveMenuTone(themeId = (state && state.user && state.user.themeMode) || 'winter', menuTone = (state && state.user && state.user.menuTone) || 'auto') {
    if (themeId === 'ink_dark') return 'dark';
    if (themeId === 'ink_light') return 'light';
    if (menuTone === 'dark' || menuTone === 'light') return menuTone;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return (themeId === 'winter' || themeId === 'galaxy') ? 'dark' : 'light';
}

let osColorSchemeListenerBound = false;
function bindSystemMenuToneListener() {
    if (osColorSchemeListenerBound || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    osColorSchemeListenerBound = true;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = () => {
        if (state && state.user && (state.user.menuTone === 'auto' || !state.user.menuTone)) {
            applyThemeAndLanguage();
        }
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onSchemeChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onSchemeChange);
}

function getAllAvailableThemes() {
    ensureV56StateStructure();
    return BUILTIN_THEMES;
}

function getActiveThemeObject() {
    ensureV56StateStructure();
    return BUILTIN_THEMES[state.user.themeMode] || BUILTIN_THEMES.winter;
}

function getActiveThemePalette() {
    const th = getActiveThemeObject();
    return (Array.isArray(th.palette) && th.palette.length >= 4) ? th.palette : HARMONIC_PALETTES;
}

function getEffectiveColor(rawColorHex) {
    if (state.user.themeMode === 'ink_light') return '#000000';
    if (state.user.themeMode === 'ink_dark') return '#FFFFFF';
    return rawColorHex || '#0284C7';
}

function syncAllColorsWithActiveTheme() {
    ensureV56StateStructure();
    // F14: Non-destructive on ink_light / ink_dark — preserve user's chromatic colors while getEffectiveColor() renders pure B&W
    if (state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark') {
        return;
    }
    const pal = getActiveThemePalette();
    getSortedCategories().forEach((cat, idx) => {
        cat.color = pal[idx % pal.length];
    });
    if (Array.isArray(state.savingsGoals)) {
        state.savingsGoals.forEach((goal, idx) => {
            goal.color = pal[(idx + 2) % pal.length];
        });
    }
    saveState();
}

function formatHeroBigMoneyHTML(val) {
    const formatted = formatMoney(val);
    const match = formatted.match(/^([^,.]+)([,.]\d+\s*€?)$/);
    if (!match) return `<span class="hero-int-part">${formatted}</span>`;
    return `<span class="hero-int-part">${match[1]}</span><span class="hero-dec-part">${match[2]}</span>`;
}

function animateBarsFillOnViewEnter() {
    const fills = document.querySelectorAll('.cat-progress-fill[data-target-w]');
    fills.forEach(el => {
        el.style.transition = 'none';
        el.style.width = '0%';
    });

    const perims = document.querySelectorAll('.mosaic-border-fill[data-target-offset]');
    perims.forEach(el => {
        el.style.transition = 'none';
        el.style.strokeDashoffset = '100';
    });

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            fills.forEach(el => {
                el.style.transition = 'width 0.78s cubic-bezier(0.22, 1, 0.36, 1)';
                el.style.width = `${el.getAttribute('data-target-w')}%`;
            });
            perims.forEach(el => {
                el.style.transition = 'stroke-dashoffset 0.88s cubic-bezier(0.22, 1, 0.36, 1)';
                el.style.strokeDashoffset = el.getAttribute('data-target-offset');
            });
        });
    });
}

const MAIN_TAB_ORDER = ['tab-home', 'tab-timeline', 'tab-analytics', 'tab-advisor'];

function switchActiveTabPage(targetId, swipeDirection = null) {
    const prevPage = Array.from(document.querySelectorAll('.tab-page')).find(p => !p.classList.contains('hidden'));
    const prevId = prevPage ? prevPage.id : null;
    const prevIdx = prevId ? MAIN_TAB_ORDER.indexOf(prevId) : -1;
    const nextIdx = MAIN_TAB_ORDER.indexOf(targetId);

    let enterClass = null;
    if (swipeDirection === 'left') {
        enterClass = 'tab-enter-from-right';
    } else if (swipeDirection === 'right') {
        enterClass = 'tab-enter-from-left';
    } else if (prevId && prevId !== targetId) {
        if (prevIdx >= 0 && nextIdx >= 0) {
            enterClass = prevIdx < nextIdx ? 'tab-enter-from-right' : 'tab-enter-from-left';
        } else if (targetId === 'tab-specials') {
            enterClass = 'tab-enter-from-right';
        } else if (prevId === 'tab-specials') {
            enterClass = 'tab-enter-from-left';
        }
    }

    document.querySelectorAll('.tab-page').forEach(p => {
        if (p._tabAnimTimer) {
            clearTimeout(p._tabAnimTimer);
            p._tabAnimTimer = null;
        }
        p.classList.add('hidden');
        p.classList.remove('swipe-anim-left', 'swipe-anim-right', 'tab-enter-from-right', 'tab-enter-from-left');
        p.style.transform = '';
        p.style.opacity = '';
        p.style.transition = '';
        p.style.willChange = '';
    });

    const targetPage = document.getElementById(targetId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        if (enterClass) {
            void targetPage.offsetWidth;
            targetPage.classList.add(enterClass);
            const cleanup = () => {
                targetPage.classList.remove('tab-enter-from-right', 'tab-enter-from-left');
                if (targetPage._tabAnimTimer) {
                    clearTimeout(targetPage._tabAnimTimer);
                    targetPage._tabAnimTimer = null;
                }
            };
            targetPage.addEventListener('animationend', cleanup, { once: true });
            targetPage._tabAnimTimer = setTimeout(cleanup, 300);
        }
    }

    const scrollArea = document.querySelector('.main-scroll-area');
    if (scrollArea && prevId !== targetId) {
        scrollArea.scrollTop = 0;
    }

    document.querySelectorAll('.bottom-nav .nav-item').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-target') === targetId);
    });

    const specialsHeaderBtn = document.getElementById('btn-header-specials');
    if (specialsHeaderBtn) {
        specialsHeaderBtn.classList.toggle('active', targetId === 'tab-specials');
    }

    if (state && state.user) {
        if (targetId === 'tab-specials') {
            const curSpecSig = computeSpecialsAlertSignature(getActiveViewYm());
            if (curSpecSig && state.user.specialsSeenSignature !== curSpecSig) {
                state.user.specialsSeenSignature = curSpecSig;
                saveState();
            }
        } else if (targetId === 'tab-advisor') {
            const advRep = computeStatisticalAdviceEngine();
            const curAdvSig = computeAdvisorAlertSignature(advRep);
            if (curAdvSig && state.user.advisorSeenSignature !== curAdvSig) {
                state.user.advisorSeenSignature = curAdvSig;
                saveState();
            }
        }
    }

    renderAll();
    animateBarsFillOnViewEnter();

    if (prevId !== targetId && state && state.user && state.user.onboardingCompleted) {
        const tabChapterMap = {
            'tab-timeline': 'timeline',
            'tab-analytics': 'analytics',
            'tab-specials': 'specials'
        };
        if (tabChapterMap[targetId]) {
            const ch = tabChapterMap[targetId];
            setTimeout(() => maybeShowContextualTutorial(ch), 260);
        } else if (targetId === 'tab-advisor') {
            const advReport = computeStatisticalAdviceEngine();
            if (advReport && advReport.isUnlocked) {
                setTimeout(() => maybeShowContextualTutorial('advisor'), 260);
            }
        }
    }

    if (targetId === 'tab-analytics') {
        if (chartAnimFrameId) cancelAnimationFrame(chartAnimFrameId);
        const start = performance.now();
        const dur = 680;
        const stepChart = now => {
            chartReloadProgress = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - chartReloadProgress, 3);
            chartReloadProgress = eased;
            const ym = getActiveViewYm();
            const st = calculateMonthStats(ym);
            drawInteractiveDonutChart(st);
            drawInteractiveStackedHistoryChart();
            if (eased < 1) chartAnimFrameId = requestAnimationFrame(stepChart);
        };
        chartAnimFrameId = requestAnimationFrame(stepChart);
    }
}

function switchTab(targetId, swipeDirection = null) {
    return switchActiveTabPage(targetId, swipeDirection);
}

function renderAmbientParticles() {
    initAmbientCanvasStage();
}

function updateHeroV70Decorations() {
    const ym = getActiveViewYm();
    const stats = calculateMonthStats(ym);
    const themeId = state.user.themeMode || 'winter';

    if (activeAmbientCanvasTheme !== themeId) {
        initAmbientCanvasStage();
    }

    injectHeroWatermarks(themeId);

    const consumedPct = stats.totalMonthBudget > 0
        ? Math.max(0, Math.round(((stats.totalMonthBudget - stats.remainingMonthTotal) / stats.totalMonthBudget) * 100))
        : ((stats.totalExpectedCostsMonth > 0 || stats.remainingMonthTotal < 0) ? 100 : 0);

    const heroCard = document.getElementById('hero-toggle-card');
    if (heroCard) {
        heroCard.removeAttribute('data-phase');
        heroCard.classList.toggle('is-flipped', !!heroShowAccumulated);
    }

    const heroStatusBar = document.getElementById('hero-status-bar');
    const heroStatusLabel = document.getElementById('hero-status-label');
    const heroStatusPct = document.getElementById('hero-status-pct');
    const heroStatusFill = document.getElementById('hero-status-fill');
    const clampedBarPct = Math.min(100, Math.max(0, consumedPct));
    if (heroStatusBar) {
        heroStatusBar.setAttribute('aria-valuenow', String(clampedBarPct));
    }
    if (heroStatusLabel) {
        heroStatusLabel.textContent = t('hero_status_month');
    }
    if (heroStatusPct) {
        heroStatusPct.textContent = `${consumedPct}%`;
    }
    if (heroStatusFill) {
        heroStatusFill.style.width = `${clampedBarPct}%`;
    }

    // Sync Mosaic 2x2 SVG perimeter viewBox to real tile dimensions (zero corner distortion)
    document.querySelectorAll('#categories-list .category-card.mosaic-tile').forEach(card => {
        const svg = card.querySelector('svg.mosaic-border-svg');
        if (svg) {
            const r = card.getBoundingClientRect();
            const sw = Math.max(120, Math.round(r.width || 180));
            const sh = Math.max(100, Math.round(r.height || 130));
            svg.setAttribute('viewBox', `0 0 ${sw} ${sh}`);
            svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
            svg.querySelectorAll('rect').forEach(rectEl => {
                rectEl.setAttribute('x', '2');
                rectEl.setAttribute('y', '2');
                rectEl.setAttribute('width', String(sw - 4));
                rectEl.setAttribute('height', String(sh - 4));
                rectEl.setAttribute('rx', '16');
                rectEl.setAttribute('ry', '16');
            });
        }
    });
}

window.addEventListener('resize', () => {
    initAmbientCanvasStage();
    updateHeroV70Decorations();
});

let deferredInstallPrompt = null;
let isPwaInstalled = false;

function isStandaloneMode() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}

function updateInstallBannerUI() {
    const banner = document.getElementById('onb-standalone-banner');
    const statusText = document.getElementById('onb-install-status-text');
    const installBtn = document.getElementById('btn-install-pwa');
    if (!banner || !statusText || !installBtn) return;

    if (isStandaloneMode() || isPwaInstalled) {
        installBtn.classList.add('hidden');
        statusText.textContent = t('install_already_installed');
    } else if (deferredInstallPrompt) {
        installBtn.classList.remove('hidden');
        statusText.textContent = t('install_ready_desc');
    } else if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        installBtn.classList.add('hidden');
        statusText.textContent = t('install_ios_desc');
    } else {
        installBtn.classList.add('hidden');
        statusText.textContent = t('install_tip_desc');
    }
}

function applyThemeAndLanguage() {
    ensureV56StateStructure();
    const theme = state.user.themeMode || 'winter';
    const menuTonePref = ['auto', 'dark', 'light'].includes(state.user.menuTone) ? state.user.menuTone : 'auto';
    const resolvedMenuTone = resolveMenuTone(theme, menuTonePref);
    bindSystemMenuToneListener();

    document.body.setAttribute('data-theme', theme);
    document.body.setAttribute('data-menu-tone', resolvedMenuTone);
    document.body.setAttribute('data-btn-shape', 'pill');
    document.body.setAttribute('data-card-style', 'glass');
    document.body.classList.toggle('privacy-masked', Boolean(state.user.privacyMode));

    document.querySelectorAll('#drawer-menu-tone-toggle [data-menu-tone]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-menu-tone') === menuTonePref);
    });
    document.documentElement.lang = state.user.language || 'ca';
    document.title = t('app_title');

    const themeObj = BUILTIN_THEMES[theme] || BUILTIN_THEMES.winter;
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme && themeObj.themeColor) {
        metaTheme.setAttribute('content', themeObj.themeColor);
    }

    injectHeroWatermarks(theme);
    renderAmbientParticles();

    const privBtn = document.getElementById('btn-privacy-toggle');
    if (privBtn) {
        privBtn.innerHTML = state.user.privacyMode ? SVG_ICONS.eyeOff : SVG_ICONS.eyeOpen;
    }
    const drawerPrivToggle = document.getElementById('drawer-privacy-toggle');
    if (drawerPrivToggle) {
        drawerPrivToggle.checked = Boolean(state.user.privacyMode);
    }
    const drawerThemeVal = document.getElementById('drawer-current-theme-val');
    if (drawerThemeVal) {
        drawerThemeVal.textContent = t(`theme_${theme}_short`);
    }
    const drawerCycleVal = document.getElementById('drawer-cycle-day-val');
    if (drawerCycleVal) {
        drawerCycleVal.textContent = t('drawer_cycle_day_fmt', { day: state.user.cycleStartDay || 1 });
    }
    const drawerCatsVal = document.getElementById('drawer-cats-count-val');
    if (drawerCatsVal) {
        drawerCatsVal.textContent = String(getSortedCategories().length);
    }

    document.querySelectorAll('#cats-layout-toggle [data-layout]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-layout') === (state.user.categoriesLayout || 'list'));
    });

    document.querySelectorAll('[data-theme-icon]').forEach(el => {
        const tId = el.getAttribute('data-theme-icon');
        const tMeta = BUILTIN_THEMES[tId];
        el.innerHTML = svgIcon((tMeta && tMeta.svgIcon) || ('theme_' + tId));
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
        if ((el.id === 'smart-alert-title' && !document.getElementById('smart-alert-modal')?.classList.contains('hidden')) ||
            (el.id === 'wrapped-month-badge' && !document.getElementById('wrapped-modal')?.classList.contains('hidden'))) {
            return;
        }
        el.textContent = t(el.getAttribute('data-i18n'));
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
        el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
    });

    document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === state.user.language);
    });
    document.querySelectorAll('[data-theme-val]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-theme-val') === state.user.themeMode);
    });

    if (!state.user.onboardingCompleted) {
        updateInstallBannerUI();
    }
}

function animateHeroCounter(element, targetValue) {
    if (!element) return;
    const target = Number(targetValue || 0);
    if (lastRenderedHeroValue === null || Math.abs(lastRenderedHeroValue - target) < 0.01) {
        element.innerHTML = formatHeroBigMoneyHTML(target);
        lastRenderedHeroValue = target;
        return;
    }
    const start = lastRenderedHeroValue;
    lastRenderedHeroValue = target;
    const duration = 260;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = start + (target - start) * eased;
        element.innerHTML = formatHeroBigMoneyHTML(current);
        if (progress < 1) requestAnimationFrame(step);
        else element.innerHTML = formatHeroBigMoneyHTML(target);
    }
    requestAnimationFrame(step);
}

function deleteTransactionById(txId) {
    const tx = state.transactions.find(x => x.id === txId);
    if (!tx) return;
    if (isCycleClosed(tx.ym) && !tx.isPending) {
        showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
        return;
    }

    if (tx.type === 'gift_in') {
        state.user.giftWalletBalance = Math.max(0, Number(state.user.giftWalletBalance || 0) - Number(tx.amount));
    } else if (tx.type === 'gift_out') {
        state.user.giftWalletBalance = Number(state.user.giftWalletBalance || 0) + Number(tx.amount);
    } else if (tx.type === 'extra_income') {
        if (tx.extraTarget === 'from_savings') {
            state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + Number(tx.amount)).toFixed(2));
            if (state.monthlyCycles && state.monthlyCycles[tx.ym]) {
                state.monthlyCycles[tx.ym].extraIncome = Math.max(0, Number((Number(state.monthlyCycles[tx.ym].extraIncome || 0) - Number(tx.amount)).toFixed(2)));
            }
        } else if (tx.extraTarget === 'savings' || tx.deductSource === 'savings') {
            const curAccum = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
            const totalInGoals = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount || 0)), 0);
            const nextAccum = Number((curAccum - Number(tx.amount)).toFixed(2));
            if (totalInGoals > 0 && nextAccum + 0.001 < totalInGoals) {
                showSmartAlert("alert", t('cfg_savings_below_goals_title'), t('err_delete_savings_below_goals_msg', { goalsTotal: formatMoney(totalInGoals) }));
                return;
            }
            state.user.totalAccumulatedSavings = Math.max(0, nextAccum);
        } else if (state.monthlyCycles && state.monthlyCycles[tx.ym]) {
            const cy = state.monthlyCycles[tx.ym];
            cy.extraIncome = Math.max(0, Number((Number(cy.extraIncome || 0) - Number(tx.amount)).toFixed(2)));
            if (tx.extraTarget === 'proportional' && tx.proportionalShares && cy.categoryAllocations) {
                Object.entries(tx.proportionalShares).forEach(([cId, share]) => {
                    if (cy.categoryAllocations[cId] !== undefined) {
                        cy.categoryAllocations[cId] = Math.max(0, Number((Number(cy.categoryAllocations[cId] || 0) - Number(share || 0)).toFixed(2)));
                    }
                });
            } else if (tx.categoryId && cy.categoryAllocations && cy.categoryAllocations[tx.categoryId] !== undefined) {
                cy.categoryAllocations[tx.categoryId] = Math.max(0, Number((Number(cy.categoryAllocations[tx.categoryId] || 0) - Number(tx.amount)).toFixed(2)));
            }
        }
    } else if (!tx.isPending) {
        if (tx.paidFromGoalId) {
            const g = state.savingsGoals.find(x => x.id === tx.paidFromGoalId);
            if (g) g.savedAmount = Number((Number(g.savedAmount || 0) + Number(tx.amount)).toFixed(2));
            state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + Number(tx.amount)).toFixed(2));
        } else if ((tx.type === 'regular' || tx.type === 'planned_irregular' || tx.type === 'unexpected') && tx.deductSource === 'savings') {
            state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + Number(tx.amount)).toFixed(2));
        }
    }

    state.transactions = state.transactions.filter(x => x.id !== txId);
    saveState();
    triggerHaptic(15);
    renderAll();
}

function normalizeTagString(raw) {
    if (!raw) return "";
    const clean = String(raw).trim().replace(/\s+/g, '');
    if (!clean) return "";
    return clean.startsWith('#') ? clean : '#' + clean;
}

function getAllExistingTags() {
    ensureV56StateStructure();
    const set = new Set();
    state.savingsGoals.forEach(g => {
        if (g.defaultTag) set.add(normalizeTagString(g.defaultTag));
    });
    state.transactions.forEach(tx => {
        if (tx.tag) set.add(normalizeTagString(tx.tag));
    });
    return Array.from(set).filter(Boolean);
}

function getSavingsGoalsSummary() {
    ensureV56StateStructure();
    const totalAccum = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
    const totalInGoals = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount || 0)), 0);
    const freeSavings = Math.max(0, Number((totalAccum - totalInGoals).toFixed(2)));
    const totalAutoPct = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.autoPct || 0)), 0);
    return {
        totalAccum,
        totalInGoals: Number(totalInGoals.toFixed(2)),
        freeSavings,
        totalAutoPct: Math.min(100, Math.round(totalAutoPct))
    };
}

function closeMonthCycle(ym) {
    ensureV56StateStructure();
    const cycle = ensureCurrentMonthCycle(ym);
    if (cycle.isClosed) return cycle.finalSaved;

    const stats = calculateMonthStats(ym);
    const saved = Math.max(0, Number(stats.remainingMonthTotal.toFixed(2)));
    state.user.totalAccumulatedSavings = Math.max(0, Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + saved).toFixed(2)));

    const autoDistributions = [];
    if (saved > 0 && state.savingsGoals.length > 0) {
        state.savingsGoals.forEach(goal => {
            const pct = Math.max(0, Number(goal.autoPct || 0));
            if (pct > 0) {
                const rawShare = Number(((saved * pct) / 100).toFixed(2));
                const roomLeft = Math.max(0, Number((Number(goal.targetAmount || 0) - Number(goal.savedAmount || 0)).toFixed(2)));
                const effectiveAdd = goal.targetAmount > 0 ? Math.min(rawShare, roomLeft) : rawShare;
                if (effectiveAdd > 0) {
                    goal.savedAmount = Number((Number(goal.savedAmount || 0) + effectiveAdd).toFixed(2));
                    autoDistributions.push({ name: goal.name, emoji: goal.emoji, added: effectiveAdd });
                }
            }
        });
    }

    const perSchedule = getPeriodicScheduleProgress(ym);
    cycle.periodicSnapshot = perSchedule.activeItems.map(p => ({
        id: p.id,
        name: p.name,
        amount: Number(p.amount || 0),
        billingDay: p.billingDay,
        active: true,
        occurrenceIso: formatLocalIsoDate(p.occurrenceDate),
        isChargedInCycle: Boolean((cycle.executedPeriodicIds || []).includes(p.id) || p.isChargedInCycle)
    }));

    cycle.isClosed = true;
    cycle.finalSaved = saved;
    cycle.goalDistributions = autoDistributions;
    saveState();
    return saved;
}

const UNCATEGORIZED_ID = '__uncategorized__';

function getCategoryById(catId) {
    if (!catId || catId === UNCATEGORIZED_ID) {
        return {
            id: UNCATEGORIZED_ID,
            name: t('cat_uncategorized_name'),
            emoji: 'icon:tag',
            color: '#64748B',
            isUncategorized: true
        };
    }
    const found = (state && Array.isArray(state.categories)) ? state.categories.find(c => c.id === catId) : null;
    if (found) return found;
    return {
        id: UNCATEGORIZED_ID,
        name: t('cat_uncategorized_name'),
        emoji: 'icon:tag',
        color: '#64748B',
        isUncategorized: true
    };
}

function computeSpecialsAlertSignature(ym) {
    if (!state || !Array.isArray(state.transactions)) return '';
    const irrIds = state.transactions
        .filter(tx => (tx.ym === ym || tx.isPending) && (tx.type === 'planned_irregular' || tx.type === 'unexpected'))
        .map(tx => `${tx.id}:${tx.isPending ? 1 : 0}`)
        .sort();
    const hasGift = Number(state.user && state.user.giftWalletBalance || 0) > 0;
    if (irrIds.length === 0 && !hasGift) return '';
    return `${ym}|${irrIds.join(',')}|g:${hasGift ? 1 : 0}`;
}

function computeAdvisorAlertSignature(report) {
    if (!report || !report.isUnlocked) return '';
    const alertTokens = (report.items || [])
        .filter(i => i.priority === 1 || i.priority === 2)
        .map(i => `${i.cat.id}:${i.priority}`)
        .sort();
    if (alertTokens.length === 0) return '';
    return `${getActiveViewYm()}|${alertTokens.join(',')}`;
}

function calculateMonthStats(ym) {
    ensureV56StateStructure();
    const cycle = ensureCurrentMonthCycle(ym);
    const win = getCycleWindowForYm(ym);
    const startIso = formatLocalIsoDate(win.startDate);
    const endIso = formatLocalIsoDate(win.endDate);

    const allMonthTxs = state.transactions.filter(
        tx => tx.ym === ym || (ym === state.currentYearMonth && tx.isPending && (tx.type === 'planned_irregular' || tx.type === 'unexpected'))
    );
    const executedTxs = allMonthTxs.filter(tx => !tx.isPending);

    const spentByCategory = {};
    const spentFromGoalsByCategory = {};
    const spentFromSavingsByCategory = {};
    state.categories.forEach(c => {
        spentByCategory[c.id] = 0;
        spentFromGoalsByCategory[c.id] = 0;
        spentFromSavingsByCategory[c.id] = 0;
    });

    let irregularMonthDeduction = 0;
    let irregularSavingsDeduction = 0;
    let regularSavingsDeduction = 0;
    let pendingIrregularMonth = 0;
    let uncategorizedSpentMonth = 0;
    let totalSpentMonth = 0;
    let totalGoalSpentMonth = 0;

    allMonthTxs.forEach(tx => {
        const amt = Number(tx.amount || 0);
        if (tx.isPending && (tx.type === 'planned_irregular' || tx.type === 'unexpected')) {
            if (tx.deductSource === 'month') pendingIrregularMonth += amt;
        }
    });

    executedTxs.forEach(tx => {
        const amt = Number(tx.amount || 0);
        if (tx.type === 'regular') {
            if (tx.paidFromGoalId) {
                totalGoalSpentMonth += amt;
                if (spentFromGoalsByCategory[tx.categoryId] !== undefined) {
                    spentFromGoalsByCategory[tx.categoryId] += amt;
                }
            } else if (tx.deductSource === 'savings') {
                regularSavingsDeduction += amt;
                if (spentFromSavingsByCategory[tx.categoryId] !== undefined) {
                    spentFromSavingsByCategory[tx.categoryId] += amt;
                }
            } else if (spentByCategory[tx.categoryId] !== undefined) {
                spentByCategory[tx.categoryId] += amt;
                totalSpentMonth += amt;
            } else {
                uncategorizedSpentMonth += amt;
                totalSpentMonth += amt;
            }
        } else if (tx.type === 'planned_irregular' || tx.type === 'unexpected') {
            if (tx.deductSource === 'month') {
                irregularMonthDeduction += amt;
                totalSpentMonth += amt;
            } else if (tx.paidFromGoalId) {
                totalGoalSpentMonth += amt;
            } else {
                irregularSavingsDeduction += amt;
            }
        }
    });

    const giftSpentMonth = state.transactions
        .filter(tx => tx.type === 'gift_out' && (tx.ym === ym || (!tx.ym && tx.date >= startIso && tx.date <= endIso)))
        .reduce((s, tx) => s + Number(tx.amount || 0), 0);

    const totalAllocatedCategories = Object.values(cycle.categoryAllocations || {}).reduce((a, b) => a + Number(b || 0), 0);

    const expectedCategoriesCost = state.categories.reduce((sum, c) => {
        const alloc = Number(cycle.categoryAllocations[c.id] || 0);
        const spent = Number(spentByCategory[c.id] || 0);
        return sum + Math.max(alloc, spent);
    }, 0);

    const totalExpectedCostsMonth = expectedCategoriesCost + irregularMonthDeduction + pendingIrregularMonth + uncategorizedSpentMonth;
    const totalMonthBudget = Number(cycle.baseIncome || 0) + Number(cycle.extraIncome || 0);
    const projectedSavingsMonth = totalMonthBudget - totalExpectedCostsMonth;

    const remainingInCategories = state.categories.reduce((sum, c) => {
        const alloc = Number(cycle.categoryAllocations[c.id] || 0);
        const spent = Number(spentByCategory[c.id] || 0);
        return sum + (alloc - spent);
    }, 0);

    const unallocatedBuffer = totalMonthBudget - totalAllocatedCategories;
    const remainingMonthTotal = remainingInCategories + unallocatedBuffer - irregularMonthDeduction - uncategorizedSpentMonth;

    return {
        cycle,
        spentByCategory,
        spentFromGoalsByCategory,
        spentFromSavingsByCategory,
        irregularMonthDeduction,
        irregularSavingsDeduction,
        regularSavingsDeduction,
        pendingIrregularMonth,
        uncategorizedSpentMonth,
        totalGoalSpentMonth,
        giftSpentMonth,
        expectedCategoriesCost,
        totalExpectedCostsMonth,
        projectedSavingsMonth,
        totalSpentMonth,
        totalMonthBudget,
        totalAllocatedCategories,
        unallocatedBuffer,
        remainingInCategories,
        remainingMonthTotal
    };
}

/* --- 10. METES I SUB-GUARDIOLES D'ESTALVI (AMB COLORS EDITABLES I SINCRONITZATS AMB EL TEMA) --- */
function renderSavingsGoalsLayer(stats) {
    ensureV56StateStructure();
    const container = document.getElementById('savings-goals-list');
    const autoBadge = document.getElementById('goals-auto-pct-badge');
    if (!container) return;

    const summary = getSavingsGoalsSummary();
    if (autoBadge) autoBadge.textContent = t('goals_auto_pct_badge', { pct: summary.totalAutoPct });

    container.innerHTML = '';

    if (state.savingsGoals.length === 0) {
        container.innerHTML = `
      <div class="soft-card empty-state-box">
        ${SVG_ICONS.sparkles}
        <strong>${escapeHtml(t('goals_empty_title'))}</strong>
        <small>${escapeHtml(t('goals_empty_desc'))}</small>
        <button type="button" id="btn-empty-create-goal" class="btn-primary-accent" style="margin-top:10px;">${escapeHtml(t('btn_create_first_goal'))}</button>
      </div>
    `;
        const btn = document.getElementById('btn-empty-create-goal');
        if (btn) btn.onclick = () => openSavingsGoalCreatorModal();
        return;
    }

    state.savingsGoals.forEach(goal => {
        const effColor = getEffectiveColor(goal.color);
        const saved = Math.max(0, Number(goal.savedAmount || 0));
        const target = Math.max(0, Number(goal.targetAmount || 0));
        const remaining = Math.max(0, target - saved);
        const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 100;

        let etaHtml = '';
        const monthlyContrib = (Math.max(0, stats.projectedSavingsMonth) * Number(goal.autoPct || 0)) / 100;
        if (remaining <= 0 && target > 0) {
            etaHtml = `<span style="display:inline-flex;align-items:center;gap:4px;">${svgIcon('award', 'inline-svg-xs')} ${escapeHtml(t('goal_reached_100'))}</span>`;
        } else if (monthlyContrib > 0) {
            const monthsLeft = Math.ceil(remaining / monthlyContrib);
            etaHtml = escapeHtml(t('goal_eta_auto', { pct: goal.autoPct, monthly: formatMoney(monthlyContrib), months: monthsLeft }));
        } else if (goal.autoPct > 0) {
            etaHtml = escapeHtml(t('goal_auto_contrib', { pct: goal.autoPct }));
        } else {
            etaHtml = escapeHtml(t('goal_manual_remaining', { remaining: formatMoney(remaining) }));
        }

        const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';
        const emojiStyle = isInk ? '' : `background-color:${effColor}1f;color:${effColor};`;
        const fillStyle = isInk
            ? `width:${pct}%;background-color:${effColor};`
            : `width:${pct}%;background-color:${effColor};background-image:linear-gradient(90deg, ${hexToRgba(effColor, 0.78)}, ${effColor});`;

        const card = document.createElement('div');
        card.className = 'category-card';
        card.style.setProperty('--cat-color', effColor);
        card.innerHTML = `
      <div class="cat-card-top">
        <div class="cat-identity">
          <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(goal.emoji || '🎯')}</div>
          <div>
            <div class="cat-title">
              ${escapeHtml(goal.name)}
              ${goal.defaultTag ? `<span class="tag-chip-badge" style="margin-left:6px;">${escapeHtml(goal.defaultTag)}</span>` : ''}
              ${goal.isEmergencyFund ? `<span class="shared-pill-badge">${escapeHtml(t('goal_emergency_badge'))}</span>` : ''}
            </div>
            <div class="cat-daily-allowance privacy-sensitive">${etaHtml}</div>
          </div>
        </div>
        <span class="pct-semaphore-badge ${pct >= 100 ? 'pct-green' : 'pct-amber'}"><span class="sem-dot" aria-hidden="true"></span>${pct}%</span>
      </div>

      <div class="cat-progress-track">
        <div class="cat-progress-fill" data-target-w="${pct}" style="${fillStyle}"></div>
      </div>

      <div class="cat-card-bottom">
        <span>${escapeHtml(t('goal_accumulated_label'))} <strong class="privacy-sensitive" style="color:var(--text-primary);">${formatMoney(saved)}</strong> ${target > 0 ? `${escapeHtml(t('of_label'))} <span class="privacy-sensitive">${formatMoney(target)}</span>` : ''}</span>
        <span>${escapeHtml(t('goal_auto_month_label'))} <strong>${goal.autoPct || 0}%</strong></span>
      </div>

      <div class="goal-actions-inline">
        <button type="button" class="goal-mini-btn primary btn-goal-transfer" data-id="${escapeHtml(goal.id)}">${escapeHtml(t('btn_goal_move'))}</button>
        <button type="button" class="goal-mini-btn btn-goal-spend" data-id="${escapeHtml(goal.id)}">${svgIcon('banknote', 'btn-inline-svg')} <span>${escapeHtml(t('btn_goal_spend'))}</span></button>
        <button type="button" class="goal-mini-btn btn-goal-manage" data-id="${escapeHtml(goal.id)}">${svgIcon('palette', 'btn-inline-svg')} <span>${escapeHtml(t('btn_goal_manage'))}</span></button>
      </div>
    `;

        card.querySelector('.btn-goal-transfer').addEventListener('click', e => {
            e.stopPropagation();
            openGoalTransferModal(goal);
        });
        card.querySelector('.btn-goal-spend').addEventListener('click', e => {
            e.stopPropagation();
            openExpenseModal('regular', null, null, goal.id);
        });
        card.querySelector('.btn-goal-manage').addEventListener('click', e => {
            e.stopPropagation();
            openGoalDetailAndHistoryModal(goal);
        });
        card.addEventListener('click', () => openGoalDetailAndHistoryModal(goal));
        container.appendChild(card);
    });
}

function openSavingsGoalCreatorModal(editGoal = null) {
    ensureV56StateStructure();
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    const summary = getSavingsGoalsSummary();
    const activePalette = getActiveThemePalette();
    const chosenColor = editGoal ? editGoal.color : activePalette[(state.savingsGoals.length + 2) % activePalette.length];
    const initialGlyph = editGoal ? normalizeCategoryGlyph(editGoal.emoji, '🎯') : '✈️';
    let selectedGlyph = initialGlyph;
    let glyphMode = isCategoryIconToken(initialGlyph) ? 'icons' : 'emojis';
    const otherAutoPctSum = state.savingsGoals
        .filter(g => !editGoal || g.id !== editGoal.id)
        .reduce((s, g) => s + Number(g.autoPct || 0), 0);
    const maxAllowedPct = Math.max(0, 100 - otherAutoPctSum);

    sheet.innerHTML = `
    <div class="sheet-drag-handle" aria-hidden="true"></div>
    <div class="sheet-header">
      <h3>${escapeHtml(editGoal ? t('goal_modal_edit_title') : t('goal_modal_new_title'))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <form id="form-savings-goal" novalidate>
      <div class="form-group">
        <label>${escapeHtml(t('label_goal_name'))}</label>
        <input type="text" id="sg-name" class="soft-input" placeholder="${escapeHtml(t('ph_goal_name'))}" value="${editGoal ? escapeHtml(editGoal.name) : ''}" required />
      </div>

      <div class="glyph-mode-header" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 8px 0;">
        <div class="segmented-control glyph-mode-toggle" id="sg-glyph-mode-toggle" style="flex:1;margin:0;">
          <button type="button" class="seg-btn ${glyphMode === 'icons' ? 'active' : ''}" data-glyph-mode="icons">${escapeHtml(t('glyph_tab_icons'))}</button>
          <button type="button" class="seg-btn ${glyphMode === 'emojis' ? 'active' : ''}" data-glyph-mode="emojis">${escapeHtml(t('glyph_tab_emojis'))}</button>
        </div>
        <input type="text" id="sg-emoji" class="soft-input ${glyphMode === 'icons' ? 'hidden' : ''}" value="${escapeHtml(isCategoryIconToken(initialGlyph) ? '' : initialGlyph)}" placeholder="✈️" style="width:68px;text-align:center;font-size:1.25rem;margin:0;padding:6px 8px;" />
      </div>

      <p id="sg-emoji-error" class="field-error-msg hidden">${escapeHtml(t('err_only_emoji'))}</p>

      <div class="icon-picker-grid glyph-picker-grid ${glyphMode === 'icons' ? '' : 'hidden'}" id="sg-icon-picker">
        ${CATEGORY_ICON_KEYS.map(key => `<button type="button" class="icon-pick-btn glyph-option-btn ${selectedGlyph === 'icon:' + key ? 'active' : ''}" data-icon-key="${key}" title="${key}">${renderCategoryGlyph('icon:' + key)}</button>`).join('')}
      </div>

      <div class="emoji-picker-grid glyph-picker-grid ${glyphMode === 'emojis' ? '' : 'hidden'}" id="sg-emoji-picker">
        ${PRESET_EMOJIS.map(em => `<button type="button" class="emoji-pick-btn glyph-option-btn ${em === selectedGlyph ? 'active' : ''}" data-em="${em}">${em}</button>`).join('')}
      </div>

      <div class="two-col-grid">
        <div class="form-group">
          <label>${escapeHtml(t('label_goal_target'))}</label>
          <input type="text" id="sg-target" class="soft-input" inputmode="text" placeholder="300" value="${editGoal ? editGoal.targetAmount : 300}" required />
        </div>
        <div class="form-group">
          <label>${escapeHtml(t('label_goal_autopct', { max: maxAllowedPct }))}</label>
          <input type="number" id="sg-autopct" class="soft-input" min="0" max="${maxAllowedPct}" value="${editGoal ? (editGoal.autoPct || 0) : Math.min(20, maxAllowedPct)}" />
        </div>
      </div>

      ${!editGoal ? `
        <div class="form-group">
          <label>${escapeHtml(t('label_goal_initial_alloc', { free: '__FREE__' })).replace('__FREE__', `<span class="privacy-sensitive">${escapeHtml(formatMoney(summary.freeSavings))}</span>`)}</label>
          <input type="text" id="sg-initial-alloc" class="soft-input" inputmode="text" value="0" />
          <p id="sg-init-error" class="field-error-msg hidden">${escapeHtml(t('err_invalid_nonneg_expr'))}</p>
        </div>
      ` : ''}

      <div class="form-group">
        <label>${escapeHtml(t('label_goal_auto_tag'))}</label>
        <input type="text" id="sg-tag" class="soft-input" placeholder="${escapeHtml(t('ph_goal_tag'))}" value="${editGoal ? escapeHtml(editGoal.defaultTag || '') : ''}" />
      </div>

      <div class="form-group">
        <label class="shared-toggle-box">
          <span>${escapeHtml(t('label_goal_emergency'))}</span>
          <input type="checkbox" id="sg-emergency" class="ios-switch" ${editGoal && editGoal.isEmergencyFund ? 'checked' : ''} />
        </label>
      </div>

      <div class="form-group">
        <label>${escapeHtml(t('label_goal_color'))}</label>
        <div class="color-swatch-row">
          ${activePalette.map(hex => `
            <button type="button" class="color-swatch-btn ${hex.toLowerCase() === String(chosenColor).toLowerCase() ? 'active' : ''}" data-hex="${hex}" style="background:${hex};"></button>
          `).join('')}
          <label class="more-color-label">
            ${escapeHtml(t('btn_more_colors'))}
            <input type="color" id="sg-custom-color" value="${escapeHtml(chosenColor)}" style="display:none;" />
          </label>
        </div>
      </div>

      <button type="submit" class="btn-primary-accent btn-liquid-cta full-width" style="margin-top:16px;">${escapeHtml(t('btn_save_goal'))}</button>
    </form>
  `;

    const emojiInp = document.getElementById('sg-emoji');
    const emojiErr = document.getElementById('sg-emoji-error');
    const sgIconPicker = document.getElementById('sg-icon-picker');
    const sgEmojiPicker = document.getElementById('sg-emoji-picker');
    const nameInp = document.getElementById('sg-name');
    const targetInp = document.getElementById('sg-target');
    const initInp = document.getElementById('sg-initial-alloc');
    const initErr = document.getElementById('sg-init-error');
    const tagInp = document.getElementById('sg-tag');

    sheet.querySelectorAll('#sg-glyph-mode-toggle [data-glyph-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            glyphMode = btn.getAttribute('data-glyph-mode') === 'icons' ? 'icons' : 'emojis';
            sheet.querySelectorAll('#sg-glyph-mode-toggle [data-glyph-mode]').forEach(b => b.classList.toggle('active', b === btn));
            if (sgIconPicker) sgIconPicker.classList.toggle('hidden', glyphMode !== 'icons');
            if (sgEmojiPicker) sgEmojiPicker.classList.toggle('hidden', glyphMode !== 'emojis');
            if (emojiInp) emojiInp.classList.toggle('hidden', glyphMode === 'icons');
            if (emojiErr) emojiErr.classList.add('hidden');
            if (glyphMode === 'icons' && !isCategoryIconToken(selectedGlyph)) {
                selectedGlyph = 'icon:piggy';
                sheet.querySelectorAll('.icon-pick-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-icon-key') === 'piggy'));
            } else if (glyphMode === 'emojis' && isCategoryIconToken(selectedGlyph)) {
                const em = (emojiInp && isSingleValidEmoji(emojiInp.value.trim())) ? emojiInp.value.trim() : '✈️';
                if (emojiInp) emojiInp.value = em;
                selectedGlyph = em;
                sheet.querySelectorAll('.emoji-pick-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-em') === em));
            }
            triggerHaptic(6);
        });
    });

    nameInp.addEventListener('input', () => {
        nameInp.classList.remove('input-error');
        if (!editGoal && !tagInp.dataset.touched) {
            const cleanWords = nameInp.value.trim().replace(/[^a-zA-Z0-9À-ÿ]/g, '');
            tagInp.value = cleanWords ? '#' + cleanWords : '';
        }
    });
    if (targetInp) {
        targetInp.addEventListener('input', () => { targetInp.classList.remove('input-error'); });
    }
    if (initInp) {
        initInp.addEventListener('input', () => {
            initInp.classList.remove('input-error');
            if (initErr) initErr.classList.add('hidden');
        });
    }
    tagInp.addEventListener('input', () => { tagInp.dataset.touched = '1'; });

    emojiInp.addEventListener('input', () => {
        const raw = emojiInp.value.trim();
        if (!raw) {
            if (emojiErr) emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
            return;
        }
        if (isSingleValidEmoji(raw)) {
            if (emojiInp.value !== raw) emojiInp.value = raw;
            selectedGlyph = raw;
            if (emojiErr) emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
        } else {
            if (emojiErr) emojiErr.classList.remove('hidden');
            emojiInp.classList.add('input-error');
        }
    });

    sheet.querySelectorAll('.icon-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-icon-key');
            selectedGlyph = `icon:${key}`;
            glyphMode = 'icons';
            sheet.querySelectorAll('.icon-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
            if (emojiErr) emojiErr.classList.add('hidden');
            triggerHaptic(6);
        });
    });

    sheet.querySelectorAll('.emoji-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const em = btn.getAttribute('data-em');
            emojiInp.value = em;
            selectedGlyph = em;
            glyphMode = 'emojis';
            sheet.querySelectorAll('.emoji-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
            if (emojiErr) emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
        });
    });

    let selectedHex = chosenColor;
    sheet.querySelectorAll('.color-swatch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedHex = btn.getAttribute('data-hex');
            sheet.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    const customColorInp = document.getElementById('sg-custom-color');
    if (customColorInp) {
        customColorInp.addEventListener('input', e => {
            selectedHex = e.target.value;
            sheet.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
        });
    }

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');

    document.getElementById('form-savings-goal').onsubmit = e => {
        e.preventDefault();
        let validEmoji = '';
        if (glyphMode === 'icons' && isCategoryIconToken(selectedGlyph)) {
            validEmoji = selectedGlyph;
        } else {
            const rawEmoji = emojiInp.value.trim();
            if (!isSingleValidEmoji(rawEmoji)) {
                if (emojiErr) emojiErr.classList.remove('hidden');
                emojiInp.classList.add('input-error');
                emojiInp.focus();
                return;
            }
            validEmoji = rawEmoji;
        }
        const name = nameInp.value.trim();
        if (!name) {
            nameInp.classList.add('input-error');
            nameInp.focus();
            return;
        }
        const rawTargetStr = targetInp ? targetInp.value.trim() : '';
        const parsedTarget = evaluateMathExpression(rawTargetStr);
        if (!rawTargetStr || !Number.isFinite(parsedTarget) || parsedTarget < 1) {
            if (targetInp) {
                targetInp.classList.add('input-error');
                targetInp.focus();
            }
            return;
        }
        const targetAmount = Math.max(1, parsedTarget);
        const autoPct = Math.min(maxAllowedPct, Math.max(0, toNonNegNumber(document.getElementById('sg-autopct').value, 0)));
        const defaultTag = normalizeTagString(tagInp.value || ('#' + name.replace(/\s+/g, '')));
        const isEmergencyFund = document.getElementById('sg-emergency').checked;

        if (editGoal) {
            editGoal.name = name;
            editGoal.emoji = validEmoji;
            editGoal.color = selectedHex;
            editGoal.targetAmount = targetAmount;
            editGoal.autoPct = autoPct;
            editGoal.defaultTag = defaultTag;
            editGoal.isEmergencyFund = isEmergencyFund;
        } else {
            const rawInitVal = (initInp ? initInp.value : '').trim();
            const parsedInit = rawInitVal === '' ? 0 : evaluateMathExpression(rawInitVal);
            if (rawInitVal !== '' && (!Number.isFinite(parsedInit) || parsedInit < 0)) {
                if (initErr) initErr.classList.remove('hidden');
                if (initInp) {
                    initInp.classList.add('input-error');
                    initInp.focus();
                }
                showSmartAlert("alert", t('exp_invalid_amount_title'), t('err_invalid_nonneg_expr'));
                return;
            }
            const initAlloc = Math.min(summary.freeSavings, Math.max(0, parsedInit));
            state.savingsGoals.push({
                id: 'goal_' + Date.now(),
                name,
                emoji: validEmoji,
                color: selectedHex,
                targetAmount,
                savedAmount: initAlloc,
                autoPct,
                defaultTag,
                isEmergencyFund
            });
        }

        saveState();
        triggerHaptic();
        modal.classList.add('hidden');
        renderAll();
    };

    modal.classList.remove('hidden');
}

function openGoalTransferModal(goal) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    const summary = getSavingsGoalsSummary();

    sheet.innerHTML = `
    <div class="sheet-header">
      <h3>${escapeHtml(t('goal_transfer_title', { goal: `${goal.emoji} ${goal.name}` }))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <div class="periodic-explainer-banner" style="margin-bottom:12px;">
      ${escapeHtml(t('goal_transfer_free'))} <strong class="privacy-sensitive">${formatMoney(summary.freeSavings)}</strong><br/>
      ${escapeHtml(t('goal_transfer_current'))} <strong class="privacy-sensitive">${formatMoney(goal.savedAmount)}</strong> / <span class="privacy-sensitive">${formatMoney(goal.targetAmount)}</span>
    </div>
    <form id="form-goal-transfer">
      <div class="form-group">
        <label>${escapeHtml(t('label_operation'))}</label>
        <select id="gt-direction" class="soft-input">
          <option value="in">${escapeHtml(t('op_goal_in'))}</option>
          <option value="out">${escapeHtml(t('op_goal_out'))}</option>
        </select>
      </div>
      <div class="form-group">
        <label>${escapeHtml(t('label_amount_eur'))}</label>
        <input type="text" id="gt-amount" class="soft-input" inputmode="text" placeholder="50.00" required />
      </div>
      <button type="submit" class="btn-primary-accent full-width" style="margin-top:16px;">${escapeHtml(t('btn_apply_transfer'))}</button>
    </form>
  `;

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');

    document.getElementById('form-goal-transfer').onsubmit = e => {
        e.preventDefault();
        const dir = document.getElementById('gt-direction').value;
        const parsedAmt = evaluateMathExpression(document.getElementById('gt-amount').value);
        const amt = Number.isFinite(parsedAmt) ? Math.max(0, parsedAmt) : 0;
        if (amt <= 0) return;

        if (dir === 'in') {
            const add = Math.min(summary.freeSavings, amt);
            goal.savedAmount = Number((Number(goal.savedAmount || 0) + add).toFixed(2));
        } else {
            const sub = Math.min(Number(goal.savedAmount || 0), amt);
            goal.savedAmount = Number((Number(goal.savedAmount || 0) - sub).toFixed(2));
        }

        markUserActivityNow();
        saveState();
        triggerHaptic(15);
        modal.classList.add('hidden');
        renderAll();
    };

    modal.classList.remove('hidden');
}

function openGoalDetailAndHistoryModal(goal) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    const effColor = getEffectiveColor(goal.color);
    const goalTxs = state.transactions.filter(tx => tx.paidFromGoalId === goal.id);
    const totalSpentFromGoal = goalTxs.reduce((s, tx) => s + Number(tx.amount || 0), 0);

    sheet.innerHTML = `
    <div class="sheet-header">
      <div class="sheet-title-with-emoji">
        <span class="cat-emoji-lg">${renderCategoryGlyph(goal.emoji)}</span>
        <div>
          <h3 style="color:${effColor};">${escapeHtml(goal.name)}</h3>
          <p class="small-muted privacy-sensitive">${escapeHtml(t('goal_detail_avail_spent', { avail: formatMoney(goal.savedAmount), spent: formatMoney(totalSpentFromGoal) }))}</p>
        </div>
      </div>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>

    <div class="two-col-grid" style="margin-bottom:12px;">
      <button type="button" id="btn-gd-edit" class="btn-secondary-soft" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;">${svgIcon('palette', 'btn-inline-svg')} <span>${escapeHtml(t('btn_goal_edit_color'))}</span></button>
      <button type="button" id="btn-gd-finish" class="btn-secondary-soft" style="color:var(--sem-red-txt);">${escapeHtml(t('btn_goal_finish'))}</button>
    </div>

    <strong class="small-muted">${escapeHtml(t('goal_detail_tx_list_title', { tag: goal.defaultTag || '' }))}</strong>
    <div class="mini-history-list" id="goal-detail-tx-list" style="max-height:240px;overflow-y:auto;">
      ${goalTxs.length === 0 ? `<div class="empty-state-box"><small>${escapeHtml(t('goal_detail_empty'))}</small></div>` : goalTxs.map(tx => {
        const cat = state.categories.find(c => c.id === tx.categoryId);
        return `
          <div class="history-item-row">
            <div>
              <strong style="display:inline-flex;align-items:center;gap:5px;">${cat ? renderCategoryGlyph(cat.emoji, 'inline-svg-xs') : ''}${escapeHtml(tx.note || (cat ? cat.name : t('tx_fallback_name')))}</strong>
              <div class="small-muted" style="font-size:0.73rem;">${escapeHtml(tx.date)} · ${escapeHtml(cat ? cat.name : t('tx_special_label'))}</div>
            </div>
            <strong class="privacy-sensitive" style="color:var(--sem-red-txt);">-${formatMoney(tx.amount)}</strong>
          </div>
        `;
    }).join('')}
    </div>

    <button type="button" id="btn-gd-spend-now" class="btn-primary-accent full-width" style="margin-top:14px;">
      ${escapeHtml(t('btn_goal_add_expense', { name: goal.name }))}
    </button>
  `;

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');
    document.getElementById('btn-gd-edit').onclick = () => openSavingsGoalCreatorModal(goal);
    document.getElementById('btn-gd-spend-now').onclick = () => {
        modal.classList.add('hidden');
        openExpenseModal('regular', null, null, goal.id);
    };

    document.getElementById('btn-gd-finish').onclick = () => {
        promptConfirmAction(
            t('confirm_finish_goal_title'),
            t('confirm_finish_goal_msg', { name: goal.name, amount: formatMoney(goal.savedAmount) }),
            () => {
                state.savingsGoals = state.savingsGoals.filter(g => g.id !== goal.id);
                saveState();
                triggerHaptic(20);
                renderAll();
                showSmartAlert("check", t('goal_finished_title'), t('goal_finished_msg', { amount: formatMoney(goal.savedAmount) }));
            },
            t('btn_confirm_finish')
        );
    };

    modal.classList.remove('hidden');
}

/* --- 11. CRONOGRAMA AMB ESBORRAT DIRECTE, FILTRES ACUMULABLES I CALENDARI --- */
function populateTimelineFilterControls() {
    const catPillsBox = document.getElementById('tl-cat-multi-pills');
    const tagsPillsBox = document.getElementById('tl-tags-multi-pills');
    const monthSelect = document.getElementById('tl-date-month-select');

    if (monthSelect) {
        const allMonths = Object.keys(state.monthlyCycles).sort().reverse();
        if (!tlFilterState.selectedYm) tlFilterState.selectedYm = getActiveViewYm();
        monthSelect.innerHTML = allMonths.map(ym => `<option value="${ym}" ${ym === tlFilterState.selectedYm ? 'selected' : ''}>${formatMonthTitle(ym)}</option>`).join('');
        monthSelect.classList.toggle('hidden', !(tlFilterState.dateMode === 'since' || tlFilterState.dateMode === 'exact'));
    }

    if (catPillsBox) {
        catPillsBox.innerHTML = getSortedCategories().map(cat => {
            const isAct = tlFilterState.categories.includes(cat.id);
            return `<button type="button" class="tl-filter-pill ${isAct ? 'active' : ''}" data-filter-cat="${escapeHtml(cat.id)}"><span class="cat-inline-glyph" style="display:inline-flex;align-items:center;gap:4px;">${renderCategoryGlyph(cat.emoji)} ${escapeHtml(cat.name)}</span></button>`;
        }).join('');

        catPillsBox.querySelectorAll('[data-filter-cat]').forEach(btn => {
            btn.onclick = () => {
                const cId = btn.getAttribute('data-filter-cat');
                if (tlFilterState.categories.includes(cId)) {
                    tlFilterState.categories = tlFilterState.categories.filter(x => x !== cId);
                } else {
                    tlFilterState.categories.push(cId);
                }
                triggerHaptic(6);
                renderTimelineTab();
            };
        });
    }

    if (tagsPillsBox) {
        const allTags = getAllExistingTags();
        tagsPillsBox.innerHTML = allTags.map(tag => {
            const isAct = tlFilterState.tags.includes(tag);
            return `<button type="button" class="tl-filter-pill ${isAct ? 'active' : ''}" data-filter-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
        }).join('');

        tagsPillsBox.querySelectorAll('[data-filter-tag]').forEach(btn => {
            btn.onclick = () => {
                const tg = btn.getAttribute('data-filter-tag');
                if (tlFilterState.tags.includes(tg)) {
                    tlFilterState.tags = tlFilterState.tags.filter(x => x !== tg);
                } else {
                    tlFilterState.tags.push(tg);
                }
                triggerHaptic(6);
                renderTimelineTab();
            };
        });
    }

    const countBadge = document.getElementById('tl-active-filters-count');
    const totalActiveFilters =
        (tlFilterState.dateMode !== 'cycle' ? 1 : 0) +
        tlFilterState.categories.length +
        tlFilterState.flags.length +
        tlFilterState.tags.length;

    if (countBadge) {
        countBadge.textContent = String(totalActiveFilters);
        countBadge.classList.toggle('hidden', totalActiveFilters === 0);
    }
}

function getFilteredTimelineTransactions() {
    const activeYm = getActiveViewYm();
    const win = getCycleWindowForYm(activeYm);
    const startIso = formatLocalIsoDate(win.startDate);
    const endIso = formatLocalIsoDate(win.endDate);
    const perCat = state.categories.find(c => c.isPeriodicGroup);
    const searchInp = document.getElementById('timeline-search-input');
    const q = (searchInp ? searchInp.value : '').trim().toLowerCase();

    return state.transactions.filter(tx => {
        const txDateObj = parseLocalIsoDate(tx.date) || win.startDate;
        const txYm = tx.ym || getEffectiveYearMonthForDate(txDateObj);

        if (tlFilterState.dateMode === 'cycle') {
            if (tx.ym) {
                if (tx.ym !== activeYm) return false;
            } else if (tx.date < startIso || tx.date > endIso) {
                return false;
            }
        } else if (tlFilterState.dateMode === 'since' && tlFilterState.selectedYm) {
            if (txYm < tlFilterState.selectedYm) return false;
        } else if (tlFilterState.dateMode === 'exact' && tlFilterState.selectedYm) {
            if (txYm !== tlFilterState.selectedYm) return false;
        }

        const isInflowTx = tx.type === 'gift_in' || tx.type === 'extra_income';
        if (tlQuickTypeFilter === 'income' && !isInflowTx) return false;
        if (tlQuickTypeFilter === 'expense' && isInflowTx) return false;

        if (tlFilterState.categories.length > 0) {
            if (!tx.categoryId || !tlFilterState.categories.includes(tx.categoryId)) return false;
        }

        for (const flag of tlFilterState.flags) {
            if (flag === 'shared' && !tx.isSharedPending) return false;
            if (flag === 'specials' && !(tx.type === 'planned_irregular' || tx.type === 'unexpected')) return false;
            if (flag === 'gifts' && !(tx.type === 'gift_in' || tx.type === 'gift_out')) return false;
            if (flag === 'goals' && !tx.paidFromGoalId) return false;
            if (flag === 'periodic' && (!perCat || tx.categoryId !== perCat.id)) return false;
            if (flag === 'pending' && !tx.isPending) return false;
            if (flag === 'high' && Number(tx.amount || 0) < 50) return false;
        }

        if (tlFilterState.tags.length > 0) {
            if (!tx.tag || !tlFilterState.tags.includes(normalizeTagString(tx.tag))) return false;
        }

        if (q) {
            const cat = state.categories.find(c => c.id === tx.categoryId);
            const catName = (cat ? cat.name : '').toLowerCase();
            const noteText = (tx.note || '').toLowerCase();
            const tagText = (tx.tag || '').toLowerCase();
            const amtText = String(tx.amount);
            if (!catName.includes(q) && !noteText.includes(q) && !tagText.includes(q) && !amtText.includes(q)) {
                return false;
            }
        }

        return true;
    });
}

function repeatTransactionOneTap(tx) {
    if (isCycleClosed(state.currentYearMonth)) {
        showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
        return;
    }

    const nowStr = formatLocalIsoDate(new Date());
    const nowTime = getCurrentTimeHHMM();
    const cleanNote = (tx.note || '').replace(/\s*\(Liquidat:[^)]+\)/g, '').trim();
    const cloned = {
        ...tx,
        id: 'tx_' + Date.now(),
        ym: state.currentYearMonth,
        date: nowStr,
        time: nowTime,
        note: cleanNote,
        isPending: false,
        isSharedPending: false,
        settledAmount: 0,
        originalAmount: null
    };
    delete cloned.periodicCostId;

    const amt = Number(cloned.amount || 0);

    if (cloned.type === 'gift_out') {
        const availGift = Math.max(0, Number(state.user.giftWalletBalance || 0));
        if (amt > availGift + 0.001) {
            showSmartAlert("alert", t('err_overdraft_title'), t('err_gift_overdraft_msg', { avail: formatMoney(availGift) }));
            return;
        }
    } else if (cloned.paidFromGoalId) {
        const g = state.savingsGoals.find(x => x.id === cloned.paidFromGoalId);
        const availGoal = g ? Math.max(0, Number(g.savedAmount || 0)) : 0;
        const availAccum = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
        if (!g || amt > availGoal + 0.001 || amt > availAccum + 0.001) {
            showSmartAlert("alert", t('err_overdraft_title'), t('err_goal_overdraft_msg', { avail: formatMoney(Math.min(availGoal, availAccum)) }));
            return;
        }
    } else if (cloned.type === 'extra_income' && cloned.extraTarget === 'from_savings') {
        const freeSav = getSavingsGoalsSummary().freeSavings;
        if (amt > freeSav + 0.001) {
            showSmartAlert("alert", t('err_overdraft_title'), t('err_savings_overdraft_msg', { avail: formatMoney(freeSav) }));
            return;
        }
    } else if ((cloned.type === 'regular' || cloned.type === 'planned_irregular' || cloned.type === 'unexpected') && cloned.deductSource === 'savings') {
        const freeSav = getSavingsGoalsSummary().freeSavings;
        if (amt > freeSav + 0.001) {
            showSmartAlert("alert", t('err_overdraft_title'), t('err_savings_overdraft_msg', { avail: formatMoney(freeSav) }));
            return;
        }
    }

    if (cloned.type === 'gift_in') {
        state.user.giftWalletBalance = Number(state.user.giftWalletBalance || 0) + amt;
    } else if (cloned.type === 'gift_out') {
        state.user.giftWalletBalance = Math.max(0, Number(state.user.giftWalletBalance || 0) - amt);
    } else if (cloned.type === 'extra_income') {
        if (cloned.extraTarget === 'from_savings') {
            state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amt).toFixed(2)));
            const cy = ensureCurrentMonthCycle(cloned.ym);
            cy.extraIncome = Number((Number(cy.extraIncome || 0) + amt).toFixed(2));
        } else if (cloned.extraTarget === 'savings' || cloned.deductSource === 'savings') {
            state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + amt).toFixed(2));
        } else {
            const cy = ensureCurrentMonthCycle(cloned.ym);
            cy.extraIncome = Number((Number(cy.extraIncome || 0) + amt).toFixed(2));
            if (cloned.extraTarget === 'proportional') {
                const nonPeriodic = getSortedCategories().filter(c => !c.isPeriodicGroup);
                const shares = {};
                if (nonPeriodic.length > 0) {
                    const totalCurrentAlloc = nonPeriodic.reduce((s, c) => s + Number(cy.categoryAllocations[c.id] || 0), 0);
                    nonPeriodic.forEach(c => {
                        const share = Number((totalCurrentAlloc > 0
                            ? (Number(cy.categoryAllocations[c.id] || 0) / totalCurrentAlloc) * amt
                            : amt / nonPeriodic.length).toFixed(2));
                        shares[c.id] = share;
                        cy.categoryAllocations[c.id] = Number((Number(cy.categoryAllocations[c.id] || 0) + share).toFixed(2));
                    });
                }
                cloned.proportionalShares = shares;
            } else if (cloned.categoryId && cy.categoryAllocations && cy.categoryAllocations[cloned.categoryId] !== undefined) {
                cy.categoryAllocations[cloned.categoryId] = Number((Number(cy.categoryAllocations[cloned.categoryId] || 0) + amt).toFixed(2));
            }
        }
    } else if (cloned.paidFromGoalId) {
        const g = state.savingsGoals.find(x => x.id === cloned.paidFromGoalId);
        if (g) g.savedAmount = Math.max(0, Number((Number(g.savedAmount || 0) - amt).toFixed(2)));
        state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amt).toFixed(2)));
    } else if ((cloned.type === 'regular' || cloned.type === 'planned_irregular' || cloned.type === 'unexpected') && cloned.deductSource === 'savings') {
        state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amt).toFixed(2)));
    }

    state.transactions.unshift(cloned);
    markUserActivityNow();
    saveState();
    triggerHaptic(18);
    renderAll();
    showSmartAlert("check", t('tx_repeat_title'), t('tx_repeat_msg', { note: cloned.note || t('tx_fallback_name'), amount: formatMoney(cloned.amount) }));
}

function renderTimelineTab() {
    populateTimelineFilterControls();

    const listBox = document.getElementById('timeline-list-view-box');
    const calBox = document.getElementById('timeline-calendar-view-box');
    const container = document.getElementById('timeline-days-container');
    const badgeEl = document.getElementById('timeline-total-count-badge');
    const outEl = document.getElementById('tl-total-out');
    const inEl = document.getElementById('tl-total-in');
    if (!container) return;

    listBox.classList.toggle('hidden', timelineViewMode !== 'list');
    calBox.classList.toggle('hidden', timelineViewMode !== 'calendar');

    const activeYm = getActiveViewYm();
    const stats = calculateMonthStats(activeYm);

    document.querySelectorAll('#tl-quick-type-pills [data-tl-type]').forEach(btn => {
        btn.classList.toggle('active', (btn.getAttribute('data-tl-type') || 'all') === tlQuickTypeFilter);
    });

    const filteredTxs = getFilteredTimelineTransactions();
    const searchInp = document.getElementById('timeline-search-input');
    const hasSearch = Boolean((searchInp ? searchInp.value : '').trim());
    const noNarrowingFilters = !hasSearch &&
        tlQuickTypeFilter === 'all' &&
        tlFilterState.categories.length === 0 &&
        tlFilterState.flags.length === 0 &&
        tlFilterState.tags.length === 0;

    let totalOut = 0;
    let totalIn = 0;
    if (noNarrowingFilters) {
        if (tlFilterState.dateMode === 'cycle') {
            totalIn = Number(stats.cycle.baseIncome || 0) + Number(stats.cycle.extraIncome || 0);
        } else if (tlFilterState.dateMode === 'exact' && tlFilterState.selectedYm) {
            const cy = state.monthlyCycles[tlFilterState.selectedYm];
            totalIn = cy ? Number(cy.baseIncome || 0) + Number(cy.extraIncome || 0) : 0;
        } else if (tlFilterState.dateMode === 'since') {
            Object.keys(state.monthlyCycles).forEach(ymKey => {
                if (!tlFilterState.selectedYm || ymKey >= tlFilterState.selectedYm) {
                    const cy = state.monthlyCycles[ymKey];
                    if (cy) totalIn += Number(cy.baseIncome || 0) + Number(cy.extraIncome || 0);
                }
            });
        } else if (tlFilterState.dateMode === 'all') {
            Object.values(state.monthlyCycles).forEach(cy => {
                if (cy) totalIn += Number(cy.baseIncome || 0) + Number(cy.extraIncome || 0);
            });
        }
    }

    filteredTxs.forEach(tx => {
        const amt = Number(tx.amount || 0);
        if (tx.type === 'gift_in') {
            totalIn += amt;
        } else if (tx.type === 'extra_income') {
            if (!noNarrowingFilters || tx.extraTarget === 'savings') {
                totalIn += amt;
            }
        } else if (!tx.isPending) {
            totalOut += amt;
        }
    });

    if (outEl) outEl.textContent = `-${formatMoney(totalOut)}`;
    if (inEl) inEl.textContent = `+${formatMoney(totalIn)}`;
    if (badgeEl) badgeEl.textContent = t(filteredTxs.length === 1 ? 'tl_count_one' : 'tl_count_many', { count: filteredTxs.length });

    if (timelineViewMode === 'calendar') {
        const calYm = (tlFilterState.dateMode === 'exact' && tlFilterState.selectedYm) ? tlFilterState.selectedYm : activeYm;
        renderCycleCalendarView(calYm, filteredTxs);
        return;
    }

    container.innerHTML = '';

    if (filteredTxs.length === 0) {
        container.innerHTML = `
      <div class="soft-card empty-state-box">
        ${SVG_ICONS.sparkles}
        <strong>${escapeHtml(t('tl_empty_title'))}</strong>
        <small>${escapeHtml(t('tl_empty_desc'))}</small>
      </div>
    `;
        return;
    }

    const byDate = {};
    filteredTxs.forEach(tx => {
        const d = tx.date || formatLocalIsoDate(new Date());
        if (!byDate[d]) byDate[d] = [];
        byDate[d].push(tx);
    });

    const sortedDates = Object.keys(byDate).sort().reverse();

    sortedDates.forEach(dateStr => {
        const dayItems = byDate[dateStr].sort((a, b) => (b.time || '12:00').localeCompare(a.time || '12:00'));

        let dayIn = 0;
        let dayOut = 0;
        dayItems.forEach(tx => {
            const amt = Number(tx.amount || 0);
            if (tx.type === 'gift_in' || tx.type === 'extra_income') dayIn += amt;
            else if (!tx.isPending) dayOut += amt;
        });

        const hdr = formatTimelineDayHeader(dateStr);
        const todayIso = formatLocalIsoDate(new Date());
        const yestDate = new Date();
        yestDate.setDate(yestDate.getDate() - 1);
        const yestIso = formatLocalIsoDate(yestDate);
        const dayPrefix = dateStr === todayIso
            ? `${t('tl_today_label')} · ${hdr.dayMonth}`
            : (dateStr === yestIso ? `${t('tl_yesterday_label')} · ${hdr.dayMonth}` : `${hdr.dayMonth} · ${hdr.weekday}`);
        const dayCountLabel = t(dayItems.length === 1 ? 'tl_count_one' : 'tl_count_many', { count: dayItems.length });

        const dayBlock = document.createElement('div');
        dayBlock.className = 'timeline-day-block';

        dayBlock.innerHTML = `
      <div class="timeline-day-header">
        <div class="tl-day-title-wrap">
          <span class="tl-day-title">${escapeHtml(dayPrefix)}</span>
        </div>
        <div class="tl-day-totals">
          <span class="tl-day-count">${escapeHtml(dayCountLabel)}</span>
        </div>
      </div>
      <div class="timeline-events-rail"></div>
    `;

        const rail = dayBlock.querySelector('.timeline-events-rail');

        dayItems.forEach(tx => {
            const cat = state.categories.find(c => c.id === tx.categoryId);
            const goal = tx.paidFromGoalId ? state.savingsGoals.find(g => g.id === tx.paidFromGoalId) : null;
            let iconHtml = svgIcon('wallet');
            let title = (tx.note || '').replace(/\s*\(Liquidat:[^)]+\)/g, '').trim();
            let colorHex = '#3B82F6';
            let isIncome = false;

            if (tx.type === 'regular' && cat) {
                iconHtml = renderCategoryGlyph(cat.emoji);
                if (!title) title = cat.name;
                colorHex = goal ? goal.color : cat.color;
            } else if (tx.type === 'regular') {
                const uncatObj = getCategoryById(UNCATEGORIZED_ID);
                iconHtml = renderCategoryGlyph(uncatObj.emoji);
                if (!title) title = uncatObj.name;
                colorHex = goal ? goal.color : uncatObj.color;
            } else if (tx.type === 'gift_in') {
                iconHtml = svgIcon('gift');
                if (!title) title = t('tx_type_gift_in');
                colorHex = '#10B981';
                isIncome = true;
            } else if (tx.type === 'extra_income') {
                iconHtml = svgIcon('trendingUp');
                if (!title) title = t('btn_extra_income_month');
                colorHex = '#10B981';
                isIncome = true;
            } else if (tx.type === 'gift_out') {
                iconHtml = svgIcon('shoppingBag');
                if (!title) title = t('tx_type_gift_out');
                colorHex = '#8B5CF6';
            } else if (tx.type === 'planned_irregular') {
                iconHtml = svgIcon('calendarClock');
                if (!title) title = t('tx_type_planned');
                colorHex = '#F59E0B';
            } else if (tx.type === 'unexpected') {
                iconHtml = svgIcon('zap');
                if (!title) title = t('tx_type_unexpected');
                colorHex = '#EF4444';
            }

            const effColor = getEffectiveColor(colorHex);
            const subCategoryLabel = cat
                ? cat.name
                : (tx.type === 'extra_income'
                    ? t('btn_extra_income_month')
                    : (tx.type.includes('gift')
                        ? t('tx_sub_gifts')
                        : (tx.type === 'regular' ? t('cat_uncategorized_name') : `${t('tx_sub_specials')} · ${t('cat_uncategorized_name')}`)));
            const timeStr = tx.time || '12:00';
            const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';
            const emojiTintStyle = isInk ? '' : `background-color:${effColor}1f;color:${effColor};`;

            const sourceSubLabel = goal
                ? `${t('tl_src_goal')}: ${goal.name}`
                : (tx.type === 'gift_in' || tx.type === 'gift_out')
                    ? t('tl_src_gifts')
                    : (tx.deductSource === 'savings' ? t('tl_src_savings') : t('tl_src_budget'));

            const evRow = document.createElement('div');
            evRow.className = 'timeline-event-row';
            evRow.innerHTML = `
        <div class="tl-card-col">
          <div class="tl-event-card" style="--cat-color:${effColor};">
            <div class="tl-card-left">
              <div class="tl-emoji-box" style="${emojiTintStyle}">${iconHtml}</div>
              <div class="tl-card-info">
                <div class="tl-card-title">${escapeHtml(title)}</div>
                <div class="tl-card-sub">
                  <span>${escapeHtml(subCategoryLabel)} · ${escapeHtml(timeStr)}</span>
                  ${tx.tag ? `<span class="tag-chip-badge">${escapeHtml(tx.tag)}</span>` : ''}
                  ${tx.settledAmount > 0 ? `<span class="settled-info-badge privacy-sensitive">${escapeHtml(t('settled_badge_prefix', { amount: formatMoney(tx.settledAmount) }))}</span>` : ''}
                  ${tx.isSharedPending ? `<button type="button" class="settle-btn tl-inline-settle-btn" style="padding:2px 7px;font-size:0.68rem;">${escapeHtml(t('btn_settle_shared'))}</button>` : ''}
                  ${tx.isPending ? `<span class="pending-pill-badge" style="margin-left:0;">${escapeHtml(t('pending_badge'))}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="tl-right-col tl-amount-stack">
              <div class="tl-card-amount privacy-sensitive" style="color:${isIncome ? 'var(--sem-green-txt)' : (tx.isPending ? 'var(--text-secondary)' : 'var(--text-primary)')};">
                ${isIncome ? '+' : '-'}${formatMoney(tx.amount)}
              </div>
              <div class="tl-card-source-sub">${escapeHtml(sourceSubLabel)}</div>
            </div>
          </div>
        </div>
      `;

            const inlineSettleBtn = evRow.querySelector('.tl-inline-settle-btn');
            if (inlineSettleBtn) {
                inlineSettleBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    openSettleSharedModal(tx, () => renderAll());
                });
            }

            evRow.querySelector('.tl-event-card').addEventListener('click', () => {
                if (tx.type === 'extra_income') {
                    openExtraIncomeDetailModal(tx);
                } else {
                    openExpenseModal(tx.type, tx.categoryId, tx, tx.paidFromGoalId || null);
                }
            });

            rail.appendChild(evRow);
        });

        container.appendChild(dayBlock);
    });
}

function renderCycleCalendarView(ym, filteredTxs) {
    const gridEl = document.getElementById('calendar-grid-cells');
    const cycleLbl = document.getElementById('cal-cycle-label');
    const dayDetailBox = document.getElementById('calendar-selected-day-box');
    if (!gridEl) return;

    const win = getCycleWindowForYm(ym);
    if (cycleLbl) cycleLbl.textContent = win.rangeLabel;

    const byDate = {};
    filteredTxs.forEach(tx => {
        const d = tx.date;
        if (!d) return;
        if (!byDate[d]) byDate[d] = { net: 0, in: 0, out: 0, list: [] };
        byDate[d].list.push(tx);
        const amt = Number(tx.amount || 0);
        if (tx.type === 'gift_in' || tx.type === 'extra_income') {
            byDate[d].in += amt;
            byDate[d].net += amt;
        } else if (!tx.isPending) {
            byDate[d].out += amt;
            byDate[d].net -= amt;
        }
    });

    const firstCellDate = new Date(win.startDate);
    const startDow = (firstCellDate.getDay() + 6) % 7;
    firstCellDate.setDate(firstCellDate.getDate() - startDow);

    const lastCellDate = new Date(win.endDate);
    const endDow = (lastCellDate.getDay() + 6) % 7;
    lastCellDate.setDate(lastCellDate.getDate() + (6 - endDow));

    gridEl.innerHTML = '';
    const startIso = formatLocalIsoDate(win.startDate);
    const endIso = formatLocalIsoDate(win.endDate);

    if (!selectedCalendarDateStr || selectedCalendarDateStr < startIso || selectedCalendarDateStr > endIso) {
        const todayIso = formatLocalIsoDate(new Date());
        selectedCalendarDateStr = (todayIso >= startIso && todayIso <= endIso) ? todayIso : startIso;
    }

    const cursor = new Date(firstCellDate);
    while (cursor <= lastCellDate) {
        const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
        const inCycle = iso >= startIso && iso <= endIso;
        const isSel = iso === selectedCalendarDateStr;
        const info = byDate[iso];

        const cell = document.createElement('div');
        cell.className = `cal-day-cell ${inCycle ? 'in-cycle-day' : 'out-cycle-day'} ${isSel ? 'selected-day' : ''}`;

        let balHtml = '<span class="cal-day-bal" style="opacity:0.35;">·</span>';
        if (info && (info.in > 0 || info.out > 0)) {
            const sign = info.net > 0 ? '+' : '';
            const cls = info.net > 0 ? 'pos' : 'neg';
            balHtml = `<span class="cal-day-bal ${cls} privacy-sensitive">${sign}${Math.round(info.net)}€</span>`;
        }

        cell.innerHTML = `
      <span class="cal-day-num">${cursor.getDate()}${cursor.getDate() === 1 || cursor.getDate() === win.startDay ? `<small style="font-size:0.55rem;opacity:0.7;">/${cursor.getMonth() + 1}</small>` : ''}</span>
      ${balHtml}
    `;

        cell.addEventListener('click', () => {
            selectedCalendarDateStr = iso;
            triggerHaptic(8);
            renderCycleCalendarView(ym, filteredTxs);
        });

        gridEl.appendChild(cell);
        cursor.setDate(cursor.getDate() + 1);
    }

    if (dayDetailBox) {
        const selHdr = formatTimelineDayHeader(selectedCalendarDateStr);
        const selInfo = byDate[selectedCalendarDateStr] || { in: 0, out: 0, list: [] };
        dayDetailBox.innerHTML = `
      <div class="section-header-row" style="margin-bottom:8px;">
        <strong>${escapeHtml(t('cal_day_header', { dayMonth: selHdr.dayMonth, weekday: selHdr.weekday }))}</strong>
        <span class="privacy-sensitive" style="font-size:0.8rem;font-weight:700;">
          <span style="color:var(--sem-green-txt);">+${formatMoney(selInfo.in)}</span> ·
          <span style="color:var(--sem-red-txt);">-${formatMoney(selInfo.out)}</span>
        </span>
      </div>
      <div class="mini-history-list" id="cal-day-tx-list">
        ${selInfo.list.length === 0
                ? `<div class="small-muted" style="padding:8px 0;">${escapeHtml(t('cal_day_empty'))}</div>`
                : selInfo.list.map(tx => {
                    const cat = state.categories.find(c => c.id === tx.categoryId);
                    const isPlus = tx.type === 'gift_in' || tx.type === 'extra_income';
                    const fallbackCatName = tx.type === 'extra_income'
                        ? t('btn_extra_income_month')
                        : (tx.type === 'regular' ? t('cat_uncategorized_name') : t('tx_special_label'));
                    const cleanNote = (tx.note || (cat ? cat.name : fallbackCatName)).replace(/\s*\(Liquidat:[^)]+\)/g, '');
                    const glyphPrefix = cat ? formatCategoryGlyphText(cat.emoji) : '';
                    return `
                <div class="history-item-row cal-tx-row" data-tx-id="${escapeHtml(tx.id)}" style="cursor:pointer;">
                  <div>
                    <strong>${glyphPrefix ? escapeHtml(glyphPrefix) + ' ' : ''}${escapeHtml(cleanNote)}</strong>
                    ${tx.tag ? `<span class="tag-chip-badge" style="margin-left:6px;">${escapeHtml(tx.tag)}</span>` : ''}
                    <div class="small-muted" style="font-size:0.73rem;">${escapeHtml(tx.time || '12:00')} · ${escapeHtml(cat ? cat.name : fallbackCatName)}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong class="privacy-sensitive" style="color:${isPlus ? 'var(--sem-green-txt)' : 'var(--sem-red-txt)'};">
                      ${isPlus ? '+' : '-'}${formatMoney(tx.amount)}
                    </strong>
                    <button type="button" class="action-icon-btn cal-del-tx-btn" data-del-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
                  </div>
                </div>
              `;
                }).join('')}
      </div>
    `;

        dayDetailBox.querySelectorAll('.cal-del-tx-btn').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const delId = btn.getAttribute('data-del-id');
                const targetTx = state.transactions.find(x => x.id === delId);
                if (targetTx && isCycleClosed(targetTx.ym) && !targetTx.isPending) {
                    showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                    return;
                }
                promptConfirmAction(t('confirm_delete_tx_title'), t('confirm_delete_tx_msg'), () => {
                    deleteTransactionById(delId);
                });
            });
        });

        dayDetailBox.querySelectorAll('.cal-tx-row').forEach(row => {
            row.addEventListener('click', () => {
                const tx = state.transactions.find(x => x.id === row.getAttribute('data-tx-id'));
                if (!tx) return;
                if (tx.type === 'extra_income') {
                    openExtraIncomeDetailModal(tx);
                } else {
                    openExpenseModal(tx.type, tx.categoryId, tx, tx.paidFromGoalId || null);
                }
            });
        });
    }
}

/* --- 12. RENDERITZACIÓ PRINCIPAL (HERO CARD 2 CARES + LLISTA / MOSAIC 2x2) --- */
function getCategoryEmojiInlineStyle(effColor, isInk) {
    if (isInk) return '';
    return `background-color:${effColor}1f;color:${effColor};`;
}

function getCategoryFillInlineStyle(barWidth, effColor, isInk) {
    if (isInk) return `width:${barWidth}%;background-color:${effColor};`;
    return `width:${barWidth}%;background-color:${effColor};background-image:linear-gradient(90deg, ${hexToRgba(effColor, 0.76)}, ${effColor});`;
}

function toggleHeroFlip() {
    const heroCardEl = document.getElementById('hero-toggle-card');
    heroShowAccumulated = !heroShowAccumulated;
    if (heroCardEl) {
        heroCardEl.classList.toggle('is-flipped', !!heroShowAccumulated);
    }
    triggerHaptic(10);
    renderAll();
    animateBarsFillOnViewEnter();
    if (heroShowAccumulated) {
        setTimeout(() => maybeShowContextualTutorial('savings'), 420);
    }
}

function renderHeroCard(stats, win, goalsSummary) {
    const cycleSub = document.getElementById('hero-cycle-range-sub');
    if (cycleSub) {
        cycleSub.textContent = win.startDay > 1
            ? t('hero_cycle_custom', { day: win.startDay, range: win.rangeLabel })
            : t('hero_cycle_monthly', { range: win.rangeLabel });
    }

    const heroCard = document.getElementById('hero-toggle-card');
    const heroLabel = document.getElementById('hero-main-label');
    const heroMainAmount = document.getElementById('hero-main-amount');
    const monthSubBox = document.getElementById('hero-view-month-sub');
    const savingsSubBox = document.getElementById('hero-view-savings-sub');
    const homeMonthLayer = document.getElementById('home-month-layer');
    const homeGoalsLayer = document.getElementById('home-goals-layer');
    const tapHintEl = document.getElementById('hero-tap-hint-el');

    if (heroCard) {
        heroCard.classList.toggle('is-flipped', !!heroShowAccumulated);
    }

    // Cara frontal: Pressupost Mensual (sempre poblada per a un gir 3D impecable)
    if (heroLabel) heroLabel.textContent = t('hero_available_month');
    if (heroMainAmount) animateHeroCounter(heroMainAmount, stats.remainingMonthTotal);
    if (monthSubBox) monthSubBox.classList.remove('hidden');
    if (tapHintEl) tapHintEl.textContent = t('hero_tap_to_savings');

    const expCostsEl = document.getElementById('hero-expected-costs-val');
    if (expCostsEl) expCostsEl.textContent = formatMoney(stats.totalExpectedCostsMonth);

    const giftRow = document.getElementById('hero-gift-conditional-row');
    if (giftRow) {
        const giftBal = Number(state.user.giftWalletBalance || 0);
        if (giftBal > 0) {
            giftRow.classList.remove('hidden');
            giftRow.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:5px;">${SVG_ICONS.gift} ${escapeHtml(t('hero_gift_pill'))}</span>
        <strong class="privacy-sensitive">${formatMoney(giftBal)}</strong>
      `;
            giftRow.onclick = e => {
                e.stopPropagation();
                switchActiveTabPage('tab-specials');
            };
        } else {
            giftRow.classList.add('hidden');
        }
    }

    // Cara posterior: Fons d'Estalvi i Metes (sempre poblada)
    if (savingsSubBox) savingsSubBox.classList.remove('hidden');
    const freeVsGoalsEl = document.getElementById('hero-free-vs-goals-val');
    if (freeVsGoalsEl) {
        freeVsGoalsEl.textContent = `${formatMoney(goalsSummary.freeSavings)} / ${formatMoney(goalsSummary.totalInGoals)}`;
    }
    const projSavEl = document.getElementById('hero-projected-savings');
    if (projSavEl) projSavEl.textContent = formatMoney(stats.projectedSavingsMonth);

    const goals = Array.isArray(state.savingsGoals) ? state.savingsGoals : [];
    const totalTarget = goals.reduce((s, g) => s + Math.max(0, Number(g.targetAmount || 0)), 0);
    const totalInGoals = Math.max(0, Number(goalsSummary.totalInGoals || 0));
    const goalsPct = totalTarget > 0
        ? Math.round((totalInGoals / totalTarget) * 100)
        : (totalInGoals > 0 ? 100 : 0);
    const clampedGoalsPct = Math.min(100, Math.max(0, goalsPct));

    const backAccumEl = document.getElementById('hero-back-total-accum');
    if (backAccumEl) {
        backAccumEl.textContent = formatMoney(goalsSummary.totalAccum);
    }
    const backCountEl = document.getElementById('hero-back-goals-count');
    if (backCountEl) {
        backCountEl.textContent = t(goals.length === 1 ? 'hero_back_goals_active_one' : 'hero_back_goals_active_many', { count: goals.length });
    }
    const backRatioEl = document.getElementById('hero-back-goals-ratio');
    if (backRatioEl) {
        backRatioEl.textContent = `${formatMoney(totalInGoals)} / ${formatMoney(totalTarget)} · ${goalsPct}%`;
    }
    const backFillEl = document.getElementById('hero-back-progress-fill');
    if (backFillEl) {
        backFillEl.style.width = `${clampedGoalsPct}%`;
    }

    const backGoalsList = document.getElementById('hero-back-goals-list');
    if (backGoalsList) {
        backGoalsList.innerHTML = '';
        if (goals.length === 0) {
            backGoalsList.innerHTML = `<div class="hero-back-empty-hint">${escapeHtml(t('hero_back_empty_goals'))}</div>`;
        } else {
            goals.slice(0, 3).forEach(goal => {
                const gSaved = Math.max(0, Number(goal.savedAmount || 0));
                const gTarget = Math.max(0, Number(goal.targetAmount || 0));
                const gPct = gTarget > 0 ? Math.min(100, Math.round((gSaved / gTarget) * 100)) : 100;
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'hero-back-goal-chip';
                chip.innerHTML = `
                  <span class="hero-back-goal-icon">${renderCategoryGlyph(goal.emoji || '🎯')}</span>
                  <span class="hero-back-goal-meta">
                    <strong class="hero-back-goal-name">${escapeHtml(goal.name)}</strong>
                    <small class="hero-back-goal-amounts privacy-sensitive">${formatMoney(gSaved)} / ${formatMoney(gTarget)}</small>
                  </span>
                  <span class="hero-back-goal-pct privacy-sensitive">${gPct}%</span>
                `;
                chip.addEventListener('click', e => {
                    e.stopPropagation();
                    openGoalDetailAndHistoryModal(goal);
                });
                backGoalsList.appendChild(chip);
            });
        }
    }

    const backProjEl = document.getElementById('hero-back-monthly-proj');
    if (backProjEl) {
        const projSigned = `${stats.projectedSavingsMonth >= 0 ? '+' : ''}${formatMoney(stats.projectedSavingsMonth)}`;
        backProjEl.textContent = t('hero_back_monthly_proj', { amount: projSigned });
    }

    // Commutació entre capa Categories del Mes i capa Metes d'Estalvi
    if (homeMonthLayer) homeMonthLayer.classList.toggle('hidden', !!heroShowAccumulated);
    if (homeGoalsLayer) homeGoalsLayer.classList.toggle('hidden', !heroShowAccumulated);
    if (heroShowAccumulated) {
        renderSavingsGoalsLayer(stats);
    }
}

function renderAll() {
    ensureV56StateStructure();
    applyThemeAndLanguage();
    const ym = getActiveViewYm();
    const stats = calculateMonthStats(ym);
    const win = getCycleWindowForYm(ym);
    const goalsSummary = getSavingsGoalsSummary();

    const monthTitleStr = formatMonthTitle(ym);
    const curMonthLbl = document.getElementById('current-month-label');
    if (curMonthLbl) curMonthLbl.textContent = monthTitleStr;
    const analyticsMonthLbl = document.getElementById('analytics-month-label');
    if (analyticsMonthLbl) analyticsMonthLbl.textContent = monthTitleStr;
    const analyticsMonthBtn = document.getElementById('analytics-month-trigger');
    if (analyticsMonthBtn && !analyticsMonthLbl) {
        const spanEl = analyticsMonthBtn.querySelector('span');
        if (spanEl) spanEl.textContent = monthTitleStr;
    }

    document.getElementById('drawer-user-name').textContent =
        `${state.user.firstName || t('default_user_name')} ${state.user.lastName || ''}`.trim();
    document.getElementById('drawer-user-bday').textContent =
        state.user.birthDate ? `${state.user.birthDate}` : '--/--/----';

    const specialsDot = document.getElementById('header-specials-dot');
    if (specialsDot) {
        const specSig = computeSpecialsAlertSignature(ym);
        const specialsTabEl = document.getElementById('tab-specials');
        const isViewingSpecials = Boolean(specialsTabEl && !specialsTabEl.classList.contains('hidden'));
        if (isViewingSpecials && specSig && state.user.specialsSeenSignature !== specSig) {
            state.user.specialsSeenSignature = specSig;
            saveState();
        }
        const showSpecDot = Boolean(specSig) && state.user.specialsSeenSignature !== specSig;
        specialsDot.classList.toggle('hidden', !showSpecDot);
    }

    const pastBanner = document.getElementById('past-month-viewing-banner');
    if (pastBanner) {
        if (ym !== state.currentYearMonth) {
            pastBanner.classList.remove('hidden');
            document.getElementById('past-month-banner-text').textContent =
                t('past_month_viewing', { month: monthTitleStr, range: win.rangeLabel });
        } else {
            pastBanner.classList.add('hidden');
        }
    }

    const closeManualBtn = document.getElementById('btn-close-month-manual');
    const dividerEl = document.getElementById('ext-action-divider-el');
    const heroExtBar = document.getElementById('hero-external-actions-bar');
    const showDevCloseBtn = isDeveloperUser() && state.user.showManualCloseBtn !== false;
    if (closeManualBtn) closeManualBtn.classList.toggle('hidden', !showDevCloseBtn);
    if (dividerEl) dividerEl.classList.toggle('hidden', !showDevCloseBtn);
    if (heroExtBar) heroExtBar.classList.toggle('single-action', !showDevCloseBtn);

    renderHeroCard(stats, win, goalsSummary);

    const isMosaic = state.user.categoriesLayout === 'mosaic';
    const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';
    const catGrid = document.getElementById('categories-list');
    catGrid.innerHTML = '';
    catGrid.classList.toggle('mosaic-2col', isMosaic);

    const sortedCats = getSortedCategories();
    const activeCountPill = document.getElementById('cats-active-count-pill');
    if (activeCountPill) {
        activeCountPill.textContent = t(sortedCats.length === 1 ? 'cats_active_one' : 'cats_active_many', { count: sortedCats.length });
    }

    const perSchedule = getPeriodicScheduleProgress(ym);
    const daysRemainingInCycle = Math.max(1, win.totalDays - win.elapsedDays + 1);

    sortedCats.forEach(cat => {
        const card = document.createElement('div');
        const effColor = getEffectiveColor(cat.color);
        card.style.setProperty('--cat-color', effColor);
        const emojiStyle = getCategoryEmojiInlineStyle(effColor, isInk);

        if (cat.isPeriodicGroup) {
            const totalPer = perSchedule.totalScheduledAmount;
            const chargedPer = perSchedule.dueAmountToday;
            const pendingPer = Math.max(0, totalPer - chargedPer);
            const pctBar = perSchedule.pctBySchedule;
            const dashOffset = Math.max(0, 100 - pctBar);
            const fillStyle = getCategoryFillInlineStyle(pctBar, effColor, isInk);

            let semClass = 'pct-green';
            if (pctBar >= 100 && totalPer > 0) semClass = 'pct-amber';

            if (isMosaic) {
                card.className = 'category-card mosaic-tile';
                card.innerHTML = `
          <svg class="mosaic-border-svg" viewBox="0 0 200 130" preserveAspectRatio="none">
            <rect class="mosaic-border-track" x="2" y="2" width="196" height="126" rx="16" ry="16" pathLength="100" vector-effect="non-scaling-stroke" />
            <rect class="mosaic-border-fill" x="2" y="2" width="196" height="126" rx="16" ry="16" pathLength="100" vector-effect="non-scaling-stroke" stroke="${effColor}" stroke-dasharray="100" stroke-dashoffset="${dashOffset}" data-target-offset="${dashOffset}" />
          </svg>
          <div class="mosaic-tile-top">
            <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(cat.emoji)}</div>
            <span class="pct-semaphore-badge ${semClass}"><span class="sem-dot" aria-hidden="true"></span>${pctBar}%</span>
          </div>
          <div class="mosaic-tile-body">
            <div class="mosaic-tile-title">${escapeHtml(cat.name)}</div>
            <div class="mosaic-tile-amounts privacy-sensitive">
              ${escapeHtml(t('cat_mosaic_pending'))} <strong>${formatMoney(pendingPer)}</strong><br/>
              <small>${escapeHtml(t('of_label'))} ${formatMoney(totalPer)}</small>
            </div>
          </div>
        `;
            } else {
                card.className = 'category-card periodic-special-card';
                card.innerHTML = `
          <div class="cat-card-top">
            <div class="cat-identity">
              <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(cat.emoji)}</div>
              <div>
                <div class="cat-title">${escapeHtml(cat.name)}</div>
                <small class="small-muted" style="font-size:0.73rem;">
                  ${escapeHtml(perSchedule.totalCount === 0
                        ? t('per_card_empty_sub')
                        : t('per_card_due_sub', { due: perSchedule.dueCountToday, total: perSchedule.totalCount }))}
                </small>
              </div>
            </div>
            <span class="pct-semaphore-badge ${semClass}"><span class="sem-dot" aria-hidden="true"></span>${pctBar}%</span>
          </div>
          <div class="cat-progress-track">
            <div class="cat-progress-fill" data-target-w="${pctBar}" style="${fillStyle}"></div>
          </div>
          <div class="cat-card-bottom">
            <span>${escapeHtml(t('cat_periodic_pending_cycle'))} <strong class="privacy-sensitive">${formatMoney(pendingPer)}</strong> ${escapeHtml(t('of_label'))} <span class="privacy-sensitive">${formatMoney(totalPer)}</span></span>
            <span class="privacy-sensitive">${escapeHtml(t('cat_periodic_charged'))} ${formatMoney(chargedPer)}</span>
          </div>
        `;
            }
        } else {
            const allocated = Number(stats.cycle.categoryAllocations[cat.id] || 0);
            const spent = Number(stats.spentByCategory[cat.id] || 0);
            const goalSpentHere = Number(stats.spentFromGoalsByCategory[cat.id] || 0);
            const remaining = allocated - spent;
            const pctUsed = allocated > 0 ? Math.round((spent / allocated) * 100) : (spent > 0 ? 100 : 0);
            const barWidth = Math.min(100, Math.max(0, pctUsed));
            const dashOffset = Math.max(0, 100 - barWidth);
            const fillStyle = getCategoryFillInlineStyle(barWidth, effColor, isInk);

            let semClass = 'pct-green';
            if (pctUsed >= 100) semClass = 'pct-red';
            else if (pctUsed >= 75) semClass = 'pct-amber';

            const pendingSharedCount = state.transactions.filter(
                tx => tx.ym === ym && tx.categoryId === cat.id && tx.isSharedPending
            ).length;

            const dailyAllowance = remaining > 0 ? formatMoney(remaining / daysRemainingInCycle) : formatMoney(0);

            if (isMosaic) {
                card.className = 'category-card mosaic-tile';
                card.innerHTML = `
          <svg class="mosaic-border-svg" viewBox="0 0 200 130" preserveAspectRatio="none">
            <rect class="mosaic-border-track" x="2" y="2" width="196" height="126" rx="16" ry="16" pathLength="100" vector-effect="non-scaling-stroke" />
            <rect class="mosaic-border-fill" x="2" y="2" width="196" height="126" rx="16" ry="16" pathLength="100" vector-effect="non-scaling-stroke" stroke="${effColor}" stroke-dasharray="100" stroke-dashoffset="${dashOffset}" data-target-offset="${dashOffset}" />
          </svg>
          <div class="mosaic-tile-top">
            <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(cat.emoji)}</div>
            <span class="pct-semaphore-badge ${semClass}"><span class="sem-dot" aria-hidden="true"></span>${pctUsed}%</span>
          </div>
          <div class="mosaic-tile-body">
            <div class="mosaic-tile-title">${escapeHtml(cat.name)}</div>
            <div class="mosaic-tile-amounts privacy-sensitive">
              ${escapeHtml(t('remaining_label'))}: <strong style="color:${remaining < 0 ? 'var(--sem-red-txt)' : 'var(--text-primary)'}">${formatMoney(remaining)}</strong><br/>
              <small>${dailyAllowance}${escapeHtml(t('cat_per_day_suffix'))} · ${escapeHtml(t('cat_mosaic_spent'))} ${formatMoney(spent)}</small>
            </div>
          </div>
        `;
            } else {
                card.className = 'category-card';
                card.innerHTML = `
          <div class="cat-card-top">
            <div class="cat-identity">
              <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(cat.emoji)}</div>
              <div>
                <div class="cat-title">
                  ${escapeHtml(cat.name)}
                  ${pendingSharedCount > 0 ? `<span class="shared-pill-badge">${pendingSharedCount} ${escapeHtml(t('shared_badge'))}</span>` : ''}
                  ${goalSpentHere > 0 ? `<span class="pending-pill-badge privacy-sensitive">${escapeHtml(t('cat_goal_spent_badge', { amount: formatMoney(goalSpentHere) }))}</span>` : ''}
                </div>
                <div class="cat-daily-allowance privacy-sensitive">${escapeHtml(t('cat_daily_allowance'))} <strong>${dailyAllowance}${escapeHtml(t('cat_per_day_suffix'))}</strong> ${escapeHtml(t('cat_days_left_suffix', { days: daysRemainingInCycle }))}</div>
              </div>
            </div>
            <span class="pct-semaphore-badge ${semClass}"><span class="sem-dot" aria-hidden="true"></span>${pctUsed}%</span>
          </div>
          <div class="cat-progress-track">
            <div class="cat-progress-fill" data-target-w="${barWidth}" style="${fillStyle}"></div>
          </div>
          <div class="cat-card-bottom">
            <span>${escapeHtml(t('remaining_label'))}: <strong class="privacy-sensitive" style="color:${remaining < 0 ? 'var(--sem-red-txt)' : 'var(--text-primary)'}">${formatMoney(remaining)}</strong> ${escapeHtml(t('of_label'))} <span class="privacy-sensitive">${formatMoney(allocated)}</span></span>
            <span class="privacy-sensitive">${escapeHtml(t('spent_label'))}: ${formatMoney(spent)}</span>
          </div>
        `;
            }
        }

        card.addEventListener('click', () => openCategoryDetailModal(cat.id));
        catGrid.appendChild(card);
    });

    const monthUncatTxs = state.transactions.filter(
        tx => !tx.isPending && tx.type === 'regular' && !tx.paidFromGoalId && tx.deductSource !== 'savings' && tx.ym === ym && (!tx.categoryId || tx.categoryId === UNCATEGORIZED_ID)
    );
    const uncatSpent = Number(stats.uncategorizedSpentMonth || 0);
    if (monthUncatTxs.length > 0 || uncatSpent > 0) {
        const uncatObj = getCategoryById(UNCATEGORIZED_ID);
        const uncatColor = getEffectiveColor(uncatObj.color || '#64748B');
        const uncatCard = document.createElement('div');
        uncatCard.id = 'home-uncategorized-card';
        uncatCard.className = 'category-card dynamic-extra-card full-span-card';
        uncatCard.style.setProperty('--cat-color', uncatColor);
        uncatCard.style.borderLeftColor = uncatColor;
        uncatCard.innerHTML = `
          <div class="cat-card-top">
            <div class="cat-identity">
              <div class="cat-emoji" style="${getCategoryEmojiInlineStyle(uncatColor, isInk)}">${renderCategoryGlyph(uncatObj.emoji)}</div>
              <div>
                <div class="cat-title">${escapeHtml(t('home_uncat_title'))}</div>
                <div class="cat-daily-allowance">${escapeHtml(t('home_uncat_sub', { count: monthUncatTxs.length }))}</div>
              </div>
            </div>
            <strong class="privacy-sensitive" style="font-size:0.96rem;color:var(--text-primary);">${formatMoney(uncatSpent)}</strong>
          </div>
          <div class="cat-card-bottom" style="margin-top:6px;">
            <span class="small-muted">${escapeHtml(t('cat_uncategorized_name'))}</span>
            <span style="font-weight:700;color:var(--accent);">${escapeHtml(t('home_uncat_tap_hint'))}</span>
          </div>
        `;
        uncatCard.addEventListener('click', () => {
            triggerHaptic(6);
            switchActiveTabPage('tab-timeline');
        });
        catGrid.appendChild(uncatCard);
    }

    const monthIrregularTxs = state.transactions.filter(
        tx => (tx.type === 'planned_irregular' || tx.type === 'unexpected') && (tx.ym === ym || tx.isPending) && !(tx.paidFromGoalId && !tx.isPending)
    );
    if (monthIrregularTxs.length > 0) {
        const totalIrrExec = stats.irregularMonthDeduction + stats.irregularSavingsDeduction;
        const totalIrrPend = stats.pendingIrregularMonth;
        const irrColor = getEffectiveColor('#EF4444');
        const irrCard = document.createElement('div');
        irrCard.className = 'category-card dynamic-extra-card full-span-card';
        irrCard.style.setProperty('--cat-color', irrColor);
        irrCard.style.borderLeftColor = irrColor;
        irrCard.innerHTML = `
      <div class="cat-card-top">
        <div class="cat-identity">
          <div class="cat-emoji" style="${getCategoryEmojiInlineStyle(irrColor, isInk)}">${svgIcon('zap')}</div>
          <div>
            <div class="cat-title" style="color:${irrColor};">${escapeHtml(t('irr_card_title'))}</div>
            <small class="small-muted" style="font-size:0.73rem;">${escapeHtml(t('irr_card_sub', { count: monthIrregularTxs.length }))}</small>
          </div>
        </div>
        <span class="pct-semaphore-badge pct-red privacy-sensitive"><span class="sem-dot" aria-hidden="true"></span>-${formatMoney(totalIrrExec)}</span>
      </div>
      <div class="cat-card-bottom">
        <span>${escapeHtml(t('irr_card_deducted_month'))} <strong class="privacy-sensitive">${formatMoney(stats.irregularMonthDeduction)}</strong></span>
        <span class="privacy-sensitive">${escapeHtml(totalIrrPend > 0 ? t('irr_card_pending', { amount: formatMoney(totalIrrPend) }) : t('irr_card_from_savings', { amount: formatMoney(stats.irregularSavingsDeduction) }))}</span>
      </div>
    `;
        irrCard.addEventListener('click', () => switchActiveTabPage('tab-specials'));
        catGrid.appendChild(irrCard);
    }

    const totalSpecialFundedMonth = stats.totalGoalSpentMonth + stats.giftSpentMonth;
    if (totalSpecialFundedMonth > 0) {
        const gColor = getEffectiveColor('#8B5CF6');
        const goalsCard = document.createElement('div');
        goalsCard.className = 'category-card dynamic-extra-card full-span-card';
        goalsCard.style.setProperty('--cat-color', gColor);
        goalsCard.style.borderLeftColor = gColor;
        goalsCard.innerHTML = `
      <div class="cat-card-top">
        <div class="cat-identity">
          <div class="cat-emoji" style="${getCategoryEmojiInlineStyle(gColor, isInk)}">${svgIcon('target')}</div>
          <div>
            <div class="cat-title" style="color:${gColor};">${escapeHtml(t('goals_card_title'))}</div>
            <small class="small-muted" style="font-size:0.73rem;">${escapeHtml(t('goals_card_sub'))}</small>
          </div>
        </div>
        <span class="pct-semaphore-badge pct-green privacy-sensitive"><span class="sem-dot" aria-hidden="true"></span>${formatMoney(totalSpecialFundedMonth)}</span>
      </div>
      <div class="cat-card-bottom">
        <span>${escapeHtml(t('goals_card_from_goals'))} <strong class="privacy-sensitive">${formatMoney(stats.totalGoalSpentMonth)}</strong></span>
        <span>${escapeHtml(t('goals_card_from_gifts'))} <strong class="privacy-sensitive">${formatMoney(stats.giftSpentMonth)}</strong></span>
      </div>
    `;
        goalsCard.addEventListener('click', () => {
            heroShowAccumulated = true;
            renderAll();
        });
        catGrid.appendChild(goalsCard);
    }

    renderTimelineTab();
    renderSpecialsTab();
    renderAnalyticsTab();
    renderAdvisorTab();
    updateHeroV70Decorations();
}

/* --- 13. PESTANYA ESPECIALS --- */
function renderSpecialsTab() {
    const activeYm = getActiveViewYm();
    document.getElementById('gift-wallet-big-balance').textContent = formatMoney(state.user.giftWalletBalance);

    const giftList = document.getElementById('gift-transactions-list');
    const giftMoreBtn = document.getElementById('btn-gift-show-more');
    giftList.innerHTML = '';
    const allGiftTxs = state.transactions.filter(tx => tx.type === 'gift_in' || tx.type === 'gift_out');
    const visibleGiftTxs = showAllGiftTxs ? allGiftTxs : allGiftTxs.slice(0, 10);

    if (giftMoreBtn) {
        giftMoreBtn.classList.toggle('hidden', allGiftTxs.length <= 10);
        giftMoreBtn.textContent = showAllGiftTxs ? t('btn_gift_show_less') : t('btn_gift_show_more_count', { count: allGiftTxs.length });
        giftMoreBtn.onclick = () => {
            showAllGiftTxs = !showAllGiftTxs;
            renderSpecialsTab();
        };
    }

    if (visibleGiftTxs.length === 0) {
        giftList.innerHTML = `<div class="empty-state-box"><small>${escapeHtml(t('gift_empty_list'))}</small></div>`;
    } else {
        visibleGiftTxs.forEach(tx => {
            const row = document.createElement('div');
            row.className = 'history-item-row';
            const isPlus = tx.type === 'gift_in';
            row.innerHTML = `
        <div>
          <strong>${escapeHtml(tx.note || (isPlus ? t('tx_type_gift_in') : t('tx_type_gift_out')))}</strong>
          <div class="small-muted" style="font-size:0.75rem;">${escapeHtml(tx.date)} · ${escapeHtml(tx.time || '12:00')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <strong class="privacy-sensitive" style="color:${isPlus ? 'var(--sem-green-txt)' : 'var(--sem-red-txt)'}">
            ${isPlus ? '+' : '-'}${formatMoney(tx.amount)}
          </strong>
          <button type="button" class="action-icon-btn edit-special-tx" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>
          <button type="button" class="action-icon-btn del-special-tx" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
        </div>
      `;
            giftList.appendChild(row);
        });
    }

    const irrList = document.getElementById('irregular-transactions-list');
    const irrBadge = document.getElementById('irregular-cycle-badge');
    if (irrBadge) irrBadge.textContent = t('irr_cycle_badge', { month: formatMonthTitle(activeYm) });
    irrList.innerHTML = '';

    const cycleIrrTxs = state.transactions.filter(
        tx => (tx.type === 'planned_irregular' || tx.type === 'unexpected') && (tx.ym === activeYm || tx.isPending)
    );

    if (cycleIrrTxs.length === 0) {
        irrList.innerHTML = `<div class="empty-state-box"><small>${escapeHtml(t('irr_empty_list', { month: formatMonthTitle(activeYm) }))}</small></div>`;
    } else {
        cycleIrrTxs.forEach(tx => {
            const row = document.createElement('div');
            row.className = 'history-item-row';
            const label = tx.type === 'unexpected' ? t('tx_type_unexpected') : t('tx_type_planned');
            const goal = tx.paidFromGoalId ? state.savingsGoals.find(g => g.id === tx.paidFromGoalId) : null;
            const txCat = tx.categoryId ? state.categories.find(c => c.id === tx.categoryId) : null;
            const catLabel = txCat ? txCat.name : t('cat_uncategorized_name');
            const sourceText = goal ? t('irr_source_goal', { name: goal.name }) : (tx.deductSource === 'savings' ? t('irr_source_savings') : t('irr_source_month'));

            row.innerHTML = `
        <div>
          <strong>${escapeHtml(label)}: ${escapeHtml(tx.note || t('tx_fallback_name'))}</strong>
          ${tx.isPending ? `<span class="pending-pill-badge">${escapeHtml(t('pending_badge'))}</span>` : ''}
          <div class="small-muted" style="font-size:0.75rem;">${escapeHtml(tx.date)} (${escapeHtml(tx.time || '12:00')}) · ${escapeHtml(catLabel)} · ${escapeHtml(t('irr_origin_label'))} ${escapeHtml(sourceText)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${tx.isPending ? `<button type="button" class="settle-btn exec-pending-btn" data-tx-id="${escapeHtml(tx.id)}">${escapeHtml(t('btn_execute_pending'))}</button>` : ''}
          <strong class="privacy-sensitive" style="color:${tx.isPending ? 'var(--text-secondary)' : 'var(--sem-red-txt)'}">-${formatMoney(tx.amount)}</strong>
          <button type="button" class="action-icon-btn edit-special-tx" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>
          <button type="button" class="action-icon-btn del-special-tx" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
        </div>
      `;
            irrList.appendChild(row);
        });
    }

    document.querySelectorAll('.exec-pending-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tx = state.transactions.find(x => x.id === btn.getAttribute('data-tx-id'));
            if (tx && tx.isPending) {
                if (isCycleClosed(state.currentYearMonth)) {
                    showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                    return;
                }
                const amt = Number(tx.amount || 0);
                if (tx.paidFromGoalId) {
                    const g = state.savingsGoals.find(x => x.id === tx.paidFromGoalId);
                    const availGoal = g ? Math.max(0, Number(g.savedAmount || 0)) : 0;
                    const availAccum = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
                    if (!g || amt > availGoal + 0.001 || amt > availAccum + 0.001) {
                        showSmartAlert("alert", t('err_overdraft_title'), t('err_goal_overdraft_msg', { avail: formatMoney(Math.min(availGoal, availAccum)) }));
                        return;
                    }
                    g.savedAmount = Math.max(0, Number((Number(g.savedAmount || 0) - amt).toFixed(2)));
                    state.user.totalAccumulatedSavings = Math.max(0, Number((availAccum - amt).toFixed(2)));
                } else if (tx.deductSource === 'savings') {
                    const freeSav = getSavingsGoalsSummary().freeSavings;
                    if (amt > freeSav + 0.001) {
                        showSmartAlert("alert", t('err_overdraft_title'), t('err_savings_overdraft_msg', { avail: formatMoney(freeSav) }));
                        return;
                    }
                    state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amt).toFixed(2)));
                }
                tx.isPending = false;
                tx.ym = state.currentYearMonth;
                tx.date = formatLocalIsoDate(new Date());
                tx.time = getCurrentTimeHHMM();
                markUserActivityNow();
                saveState();
                triggerHaptic(15);
                renderAll();
            }
        });
    });

    document.querySelectorAll('.edit-special-tx').forEach(btn => {
        btn.addEventListener('click', () => {
            const tx = state.transactions.find(x => x.id === btn.getAttribute('data-tx-id'));
            if (tx) openExpenseModal(tx.type, tx.categoryId || UNCATEGORIZED_ID, tx, tx.paidFromGoalId || null);
        });
    });

    document.querySelectorAll('.del-special-tx').forEach(btn => {
        btn.addEventListener('click', () => {
            const delId = btn.getAttribute('data-tx-id');
            const targetTx = state.transactions.find(x => x.id === delId);
            if (targetTx && isCycleClosed(targetTx.ym) && !targetTx.isPending) {
                showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                return;
            }
            promptConfirmAction(t('confirm_delete_tx_title'), t('confirm_delete_tx_msg'), () => {
                deleteTransactionById(delId);
            });
        });
    });
}

/* --- 14. GRÀFIQUES INTERACTIVES HIDPI + MODAL FLOTANT DE DETALL --- */
function setupHiDPICanvas(canvas, logicalWidth, logicalHeight) {
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${logicalHeight}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    return ctx;
}

function getFilteredAnalyticsSpent(stats, ym, filterMode = analyticsFilterMode, displayMode = donutDisplayMode) {
    if (filterMode === 'fixed') {
        return getPeriodicScheduleProgress(ym).dueAmountToday;
    }
    if (filterMode === 'variable') {
        return getSortedCategories()
            .filter(c => !c.isPeriodicGroup)
            .reduce((sum, c) => sum + Number(stats.spentByCategory[c.id] || 0), 0);
    }
    if (filterMode === 'other') {
        return Number(stats.irregularMonthDeduction || 0) +
            Number(stats.irregularSavingsDeduction || 0) +
            Number(stats.regularSavingsDeduction || 0) +
            Number(stats.totalGoalSpentMonth || 0) +
            Number(stats.giftSpentMonth || 0);
    }
    return displayMode === 'all'
        ? (stats.totalSpentMonth + stats.totalGoalSpentMonth + stats.giftSpentMonth + stats.irregularSavingsDeduction + Number(stats.regularSavingsDeduction || 0))
        : stats.totalSpentMonth;
}

function buildDonutSegments(stats, filterMode = analyticsFilterMode, displayMode = donutDisplayMode) {
    const themeId = state.user.themeMode || 'winter';
    const sortedCats = getSortedCategories();
    const segments = [];

    sortedCats.forEach((c, idx) => {
        if (filterMode === 'fixed' && !c.isPeriodicGroup) return;
        if (filterMode === 'variable' && c.isPeriodicGroup) return;
        if (filterMode === 'other') return;

        const alloc = Number(stats.cycle.categoryAllocations[c.id] || 0);
        const spent = Number(stats.spentByCategory[c.id] || 0);
        const val = displayMode === 'all' ? spent : Math.max(alloc, spent);
        if (val > 0) {
            segments.push({
                id: c.id,
                name: c.name,
                emoji: c.emoji,
                color: getChartColor(c.color, idx, themeId),
                rawColor: c.color,
                spent,
                alloc,
                val
            });
        }
    });

    let extraSeriesIdx = sortedCats.length;
    if (filterMode === 'all' || filterMode === 'other') {
        const irrTotal = (displayMode === 'all' || filterMode === 'other')
            ? (stats.irregularMonthDeduction + stats.irregularSavingsDeduction)
            : (stats.irregularMonthDeduction + stats.pendingIrregularMonth);

        if (irrTotal > 0) {
            segments.push({
                id: 'irr_month',
                name: t('donut_seg_irr'),
                emoji: "",
                svgKey: "zap",
                color: getChartColor("#EF4444", extraSeriesIdx++, themeId),
                rawColor: "#EF4444",
                spent: irrTotal,
                alloc: irrTotal,
                val: irrTotal
            });
        }

        const uncatTotal = Number(stats.uncategorizedSpentMonth || 0);
        if (uncatTotal > 0) {
            segments.push({
                id: UNCATEGORIZED_ID,
                name: t('cat_uncategorized_name'),
                emoji: "icon:tag",
                color: getChartColor("#64748B", extraSeriesIdx++, themeId),
                rawColor: "#64748B",
                spent: uncatTotal,
                alloc: uncatTotal,
                val: uncatTotal
            });
        }

        if (displayMode === 'all' || filterMode === 'other') {
            if (stats.totalGoalSpentMonth > 0) {
                segments.push({
                    id: 'goals_spent',
                    name: t('donut_seg_goals'),
                    emoji: "",
                    svgKey: "target",
                    color: getChartColor("#8B5CF6", extraSeriesIdx++, themeId),
                    rawColor: "#8B5CF6",
                    spent: stats.totalGoalSpentMonth,
                    alloc: stats.totalGoalSpentMonth,
                    val: stats.totalGoalSpentMonth
                });
            }
            if (Number(stats.regularSavingsDeduction || 0) > 0) {
                segments.push({
                    id: 'savings_spent',
                    name: t('donut_seg_savings'),
                    emoji: "",
                    svgKey: "wallet",
                    color: getChartColor("#10B981", extraSeriesIdx++, themeId),
                    rawColor: "#10B981",
                    spent: Number(stats.regularSavingsDeduction || 0),
                    alloc: Number(stats.regularSavingsDeduction || 0),
                    val: Number(stats.regularSavingsDeduction || 0)
                });
            }
            if (stats.giftSpentMonth > 0) {
                segments.push({
                    id: 'gifts_spent',
                    name: t('donut_seg_gifts'),
                    emoji: "",
                    svgKey: "gift",
                    color: getChartColor("#EC4899", extraSeriesIdx++, themeId),
                    rawColor: "#EC4899",
                    spent: stats.giftSpentMonth,
                    alloc: stats.giftSpentMonth,
                    val: stats.giftSpentMonth
                });
            }
        }
    }

    return segments;
}

function getLast6MonthsKeys(anchorYm) {
    const [y0, m0] = String(anchorYm || state.currentYearMonth).split('-').map(Number);
    if (!y0 || !m0) return Object.keys(state.monthlyCycles).sort().slice(-6);
    const out = [];
    for (let offset = 5; offset >= 0; offset--) {
        const d = new Date(y0, m0 - 1 - offset, 1);
        const yy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        out.push(`${yy}-${mm}`);
    }
    return out;
}

function renderAnalyticsTab() {
    const ym = getActiveViewYm();
    const stats = calculateMonthStats(ym);
    const win = getCycleWindowForYm(ym);

    const monthTitleStr = formatMonthTitle(ym);
    const analyticsMonthLbl = document.getElementById('analytics-month-label');
    if (analyticsMonthLbl) analyticsMonthLbl.textContent = monthTitleStr;
    const analyticsMonthBtn = document.getElementById('analytics-month-trigger');
    if (analyticsMonthBtn && !analyticsMonthLbl) {
        const sp = analyticsMonthBtn.querySelector('span');
        if (sp) sp.textContent = monthTitleStr;
    }

    document.querySelectorAll('#analytics-filter-pills [data-af]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-af') === analyticsFilterMode);
    });

    const accumValEl = document.getElementById('kpi-accumulated-val');
    if (accumValEl) accumValEl.textContent = formatMoney(state.user.totalAccumulatedSavings);

    const accumSubEl = document.getElementById('kpi-accumulated-sub');
    if (accumSubEl) {
        const proj = Number(stats.projectedSavingsMonth || 0);
        accumSubEl.textContent = proj >= 0
            ? t('kpi_accum_sub', { amount: formatMoney(proj) })
            : t('kpi_accum_sub_neg', { amount: formatMoney(proj) });
    }

    const filteredSpent = getFilteredAnalyticsSpent(stats, ym, analyticsFilterMode, donutDisplayMode);
    const elapsedDays = Math.max(1, Number(win.elapsedDays || 1));
    const dailyAvg = filteredSpent / elapsedDays;

    const dailyAvgEl = document.getElementById('kpi-daily-avg-val');
    if (dailyAvgEl) {
        dailyAvgEl.textContent = `${formatMoney(dailyAvg)}${t('cat_per_day_suffix')}`;
    }

    const monthSpentEl = document.getElementById('kpi-month-spent-val');
    if (monthSpentEl) {
        monthSpentEl.textContent = t('kpi_spent_prefix', { amount: formatMoney(filteredSpent) });
    }

    const insightEl = document.getElementById('analytics-insight-text');
    if (insightEl) {
        const daysLeft = Math.max(0, Number(win.totalDays || 30) - elapsedDays);
        const totalDailyAvg = stats.totalSpentMonth / elapsedDays;
        if (stats.totalSpentMonth <= 0) {
            insightEl.textContent = t('analytics_insight_empty');
        } else {
            const projSpend = stats.totalSpentMonth + (totalDailyAvg * daysLeft);
            const projEndSavings = stats.totalMonthBudget - projSpend;
            if (projEndSavings >= 0) {
                insightEl.textContent = t('analytics_insight_positive', {
                    daily: formatMoney(totalDailyAvg),
                    proj: formatMoney(projEndSavings),
                    days: daysLeft
                });
            } else {
                insightEl.textContent = t('analytics_insight_warn', {
                    daily: formatMoney(totalDailyAvg),
                    over: formatMoney(Math.abs(projEndSavings)),
                    days: daysLeft
                });
            }
        }
    }

    drawSavingsMiniSparkline();
    drawInteractiveDonutChart(stats);
    renderEnrichedComparativeBars(stats, ym);
    drawInteractiveStackedHistoryChart();

    if (activeChartModalKind && !document.getElementById('modal-chart-detail')?.classList.contains('hidden')) {
        renderChartDetailModalContent();
    }
}

function getSavingsSeries6Months() {
    const activeYm = getActiveViewYm();
    const yms = getLast6MonthsKeys(activeYm);
    const localeMap = { ca: 'ca-ES', es: 'es-ES', en: 'en-US' };
    const loc = localeMap[state.user.language || 'ca'] || 'ca-ES';

    const items = yms.map(ym => {
        const cy = state.monthlyCycles[ym];
        const st = cy ? calculateMonthStats(ym) : null;
        const isClosed = Boolean(cy && cy.isClosed);
        const monthlySaved = cy
            ? (isClosed ? Number(cy.finalSaved || 0) : Math.max(0, Number(st.projectedSavingsMonth || 0)))
            : 0;
        const [yy, mm] = ym.split('-').map(Number);
        let shortMonth = ym.slice(5);
        if (yy && mm) {
            const dt = new Date(yy, mm - 1, 1);
            shortMonth = dt.toLocaleDateString(loc, { month: 'short' }).replace('.', '');
            shortMonth = shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1);
        }
        return { ym, shortMonth, hasCycle: Boolean(cy), isClosed, monthlySaved, accumulated: 0 };
    });

    const curTotal = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
    const lastItem = items[items.length - 1];
    let runningEnd = curTotal + (lastItem && lastItem.hasCycle && !lastItem.isClosed ? Math.max(0, lastItem.monthlySaved) : 0);

    for (let i = items.length - 1; i >= 0; i--) {
        items[i].accumulated = Math.max(0, Number(runningEnd.toFixed(2)));
        const delta = items[i].hasCycle ? Number(items[i].monthlySaved || 0) : 0;
        runningEnd = Math.max(0, runningEnd - delta);
    }

    return items;
}

function drawSavingsMiniSparkline() {
    const canvas = document.getElementById('canvas-savings-sparkline');
    if (!canvas) return;
    const parentW = canvas.parentElement ? Math.floor(canvas.parentElement.clientWidth - 4) : 132;
    const width = Math.max(96, Math.min(200, parentW > 70 ? parentW : 132));
    const height = 38;
    const ctx = setupHiDPICanvas(canvas, width, height);
    ctx.clearRect(0, 0, width, height);

    const series = getSavingsSeries6Months();
    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const lineColor = isBnW ? primaryColor : '#10B981';

    const vals = series.map(s => s.accumulated);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(1, maxV - minV);
    const padX = 5;
    const padY = 6;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;

    const pts = series.map((s, idx) => {
        const x = padX + (series.length > 1 ? (idx / (series.length - 1)) * plotW : plotW / 2);
        const norm = maxV === minV ? (maxV > 0 ? 0.65 : 0.25) : ((s.accumulated - minV) / span);
        const y = height - padY - norm * plotH;
        return { x, y };
    });

    if (pts.length === 0) return;

    ctx.save();
    if (isPrivacy) ctx.globalAlpha = 0.35;

    if (!isBnW && pts.length > 1) {
        const areaGrad = ctx.createLinearGradient(0, padY, 0, height);
        areaGrad.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
        areaGrad.addColorStop(1, 'rgba(16, 185, 129, 0.01)');
        ctx.beginPath();
        ctx.moveTo(pts[0].x, height - 2);
        pts.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(pts[pts.length - 1].x, height - 2);
        ctx.closePath();
        ctx.fillStyle = areaGrad;
        ctx.fill();
    }

    ctx.beginPath();
    pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
            const prev = pts[i - 1];
            const midX = (prev.x + p.x) / 2;
            ctx.bezierCurveTo(midX, prev.y, midX, p.y, p.x, p.y);
        }
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    const lastPt = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(lastPt.x, lastPt.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();
    ctx.restore();
}

function drawInteractiveDonutChart(stats) {
    const canvas = document.getElementById('canvas-donut-chart');
    if (!canvas) return;
    const width = 128;
    const height = 128;
    const ctx = setupHiDPICanvas(canvas, width, height);
    const legend = document.getElementById('donut-legend');
    const infoPill = document.getElementById('donut-selected-info-pill');
    const totalBadge = document.getElementById('donut-total-badge');
    ctx.clearRect(0, 0, width, height);
    if (legend) legend.innerHTML = '';

    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const maskMoney = v => (isPrivacy ? '•••• €' : formatMoney(v));
    const maskPct = p => (isPrivacy ? '••%' : `${p}%`);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const secondaryColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#64748B');

    const segments = buildDonutSegments(stats, analyticsFilterMode, donutDisplayMode);
    const totalCost = segments.reduce((s, i) => s + i.val, 0);
    const cx = width / 2;
    const cy = height / 2;
    const radius = 45;

    if (totalBadge) {
        totalBadge.textContent = t('donut_total_badge', { amount: formatMoney(totalCost) });
    }

    donutSlicesGeometry = [];

    if (totalCost <= 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = isBnW ? (themeId === 'ink_dark' ? '#575757' : '#C9C9C9') : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 16;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = secondaryColor;
        ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(t('donut_empty_label'), cx, cy - 7);
        ctx.fillStyle = primaryColor;
        ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskMoney(0), cx, cy + 8);

        if (infoPill) infoPill.classList.add('hidden');
        return;
    }

    if (selectedDonutSliceIndex !== null && selectedDonutSliceIndex >= segments.length) {
        selectedDonutSliceIndex = null;
    }

    const animSweep = Math.PI * 2 * chartReloadProgress;
    let startAngle = -Math.PI / 2;
    const gapAngle = segments.length > 1 ? 0.045 : 0;

    let leaderIdx = 0;
    segments.forEach((seg, i) => {
        if (seg.val > segments[leaderIdx].val) leaderIdx = i;
    });

    segments.forEach((seg, idx) => {
        const sliceAngle = (seg.val / totalCost) * animSweep;
        const endAngle = startAngle + Math.max(0.015, sliceAngle - gapAngle);
        const pct = Number(((seg.val / totalCost) * 100).toFixed(1));
        const isSelected = selectedDonutSliceIndex === idx;

        donutSlicesGeometry.push({ idx, startAngle, endAngle: startAngle + sliceAngle, seg, pct });

        const midAngle = startAngle + sliceAngle / 2;
        const offsetX = isSelected ? Math.cos(midAngle) * 3.5 : 0;
        const offsetY = isSelected ? Math.sin(midAngle) * 3.5 : 0;
        const lineW = isSelected ? 20 : 16;

        ctx.save();
        ctx.globalAlpha = isPrivacy
            ? ((selectedDonutSliceIndex === null || isSelected) ? 0.55 : 0.25)
            : ((selectedDonutSliceIndex === null || isSelected) ? 1 : 0.38);
        if (isBnW && ((themeId === 'ink_light' && seg.color === '#FFFFFF') || (themeId === 'ink_dark' && seg.color === '#000000'))) {
            ctx.beginPath();
            ctx.arc(cx + offsetX, cy + offsetY, radius, startAngle, endAngle);
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = lineW + 2;
            ctx.lineCap = 'butt';
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx + offsetX, cy + offsetY, radius, startAngle, endAngle);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = lineW;
        ctx.lineCap = (!isBnW && sliceAngle > 0.22) ? 'round' : 'butt';
        ctx.stroke();
        ctx.restore();

        startAngle += sliceAngle;

        if (legend) {
            const dotBorder = isBnW ? `border:1px solid ${primaryColor};` : '';
            const legItem = document.createElement('button');
            legItem.type = 'button';
            legItem.className = 'legend-interactive-item' + (isSelected ? ' active' : '');
            legItem.innerHTML = `
              <span class="legend-dot" style="width:9px;height:9px;border-radius:50%;background:${seg.color};${dotBorder}display:inline-block;flex-shrink:0;"></span>
              <span class="legend-name">${escapeHtml(seg.name)}</span>
              <span class="legend-metrics privacy-sensitive"><strong>${Math.round(pct)}%</strong> <small>${formatMoney(seg.val)}</small></span>
            `;
            legItem.addEventListener('click', e => {
                e.stopPropagation();
                selectedDonutSliceIndex = selectedDonutSliceIndex === idx ? null : idx;
                triggerHaptic(8);
                drawInteractiveDonutChart(stats);
            });
            legend.appendChild(legItem);
        }
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (selectedDonutSliceIndex !== null && donutSlicesGeometry[selectedDonutSliceIndex]) {
        const sel = donutSlicesGeometry[selectedDonutSliceIndex];
        ctx.fillStyle = isBnW ? primaryColor : sel.seg.color;
        ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskPct(Math.round(sel.pct)), cx, cy - 5);

        ctx.fillStyle = secondaryColor;
        ctx.font = '700 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(sel.seg.name.slice(0, 11).toUpperCase(), cx, cy + 12);

        if (infoPill) {
            const selIconHtml = sel.seg.svgKey ? `${svgIcon(sel.seg.svgKey, 'inline-svg-xs')} ` : (sel.seg.emoji ? `${renderCategoryGlyph(sel.seg.emoji, 'inline-svg-xs')} ` : '');
            const pillDotBorder = isBnW ? `border:1px solid ${primaryColor};` : '';
            infoPill.classList.remove('hidden');
            infoPill.innerHTML = `
        <span style="width:10px;height:10px;border-radius:50%;background:${sel.seg.color};${pillDotBorder}flex-shrink:0;"></span>
        <span class="privacy-sensitive" style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;">${selIconHtml}<strong>${escapeHtml(sel.seg.name)}</strong>: ${escapeHtml(t('donut_represents'))} <strong>${sel.pct}%</strong> (${formatMoney(sel.seg.val)})</span>
      `;
        }
    } else {
        const leader = donutSlicesGeometry[leaderIdx] || donutSlicesGeometry[0];
        ctx.fillStyle = primaryColor;
        ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskPct(Math.round(leader ? leader.pct : 0)), cx, cy - 6);

        ctx.fillStyle = secondaryColor;
        ctx.font = '700 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(t('donut_leader_label'), cx, cy + 12);

        if (infoPill) infoPill.classList.add('hidden');
    }

    canvas.onclick = e => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? width / rect.width : 1;
        const scaleY = rect.height > 0 ? height / rect.height : 1;
        const clickX = (e.clientX - rect.left) * scaleX - cx;
        const clickY = (e.clientY - rect.top) * scaleY - cy;
        const dist = Math.sqrt(clickX * clickX + clickY * clickY);

        if (dist < radius - 18 || dist > radius + 18) {
            selectedDonutSliceIndex = null;
            drawInteractiveDonutChart(stats);
            return;
        }

        let angle = Math.atan2(clickY, clickX);
        if (angle < -Math.PI / 2) angle += Math.PI * 2;

        const hit = donutSlicesGeometry.find(s => angle >= s.startAngle && angle <= s.endAngle);
        if (hit) {
            selectedDonutSliceIndex = selectedDonutSliceIndex === hit.idx ? null : hit.idx;
            triggerHaptic(8);
            drawInteractiveDonutChart(stats);
        }
    };
}

function renderEnrichedComparativeBars(stats, ym) {
    const container = document.getElementById('budget-vs-spent-bars');
    const dayBadge = document.getElementById('pace-day-indicator');
    if (!container) return;
    container.innerHTML = '';

    const win = getCycleWindowForYm(ym);
    const monthProgressRatio = win.progressRatio;
    const monthProgressPct = win.progressPct;
    const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';

    if (dayBadge) {
        dayBadge.textContent = t('pace_day_badge', { elapsed: win.elapsedDays, total: win.totalDays, pct: monthProgressPct });
    }

    if (analyticsFilterMode === 'other') {
        const otherRows = [];
        const irrVal = stats.irregularMonthDeduction + stats.irregularSavingsDeduction;
        if (irrVal > 0) otherRows.push({ name: t('donut_seg_irr'), emoji: '⚡', val: irrVal, color: '#EF4444' });
        if (Number(stats.regularSavingsDeduction || 0) > 0) otherRows.push({ name: t('donut_seg_savings'), emoji: '💰', val: Number(stats.regularSavingsDeduction || 0), color: '#10B981' });
        if (stats.totalGoalSpentMonth > 0) otherRows.push({ name: t('donut_seg_goals'), emoji: '🎯', val: stats.totalGoalSpentMonth, color: '#8B5CF6' });
        if (stats.giftSpentMonth > 0) otherRows.push({ name: t('donut_seg_gifts'), emoji: '🎁', val: stats.giftSpentMonth, color: '#EC4899' });

        if (otherRows.length === 0) {
            container.innerHTML = `<div class="empty-state-box"><small>${escapeHtml(t('history_empty_month'))}</small></div>`;
            return;
        }
        const maxOther = Math.max(...otherRows.map(r => r.val), 1);
        otherRows.forEach(r => {
            const effColor = getEffectiveColor(r.color);
            const pctW = Math.min(100, Math.round((r.val / maxOther) * 100));
            const card = document.createElement('div');
            card.className = 'pace-comparison-card';
            card.innerHTML = `
              <div class="pace-top-row">
                <strong>${r.emoji} ${escapeHtml(r.name)}</strong>
                <strong class="privacy-sensitive">${formatMoney(r.val)}</strong>
              </div>
              <div class="pace-track-outer">
                <div class="pace-track-inner">
                  <div class="cat-progress-fill" data-target-w="${pctW}" style="${getCategoryFillInlineStyle(pctW, effColor, isInk)}"></div>
                </div>
              </div>
            `;
            container.appendChild(card);
        });
        return;
    }

    const catsToShow = getSortedCategories().filter(cat => {
        if (analyticsFilterMode === 'fixed') return cat.isPeriodicGroup;
        if (analyticsFilterMode === 'variable') return !cat.isPeriodicGroup;
        return true;
    });

    catsToShow.forEach(cat => {
        const effColor = getEffectiveColor(cat.color);
        const alloc = Number(stats.cycle.categoryAllocations[cat.id] || 0);
        const spent = cat.isPeriodicGroup
            ? getPeriodicScheduleProgress(ym).dueAmountToday
            : Number(stats.spentByCategory[cat.id] || 0);

        const pctUsed = alloc > 0 ? Math.round((spent / alloc) * 100) : (spent > 0 ? 100 : 0);
        const barWidth = Math.min(100, Math.max(0, pctUsed));

        let semClass = 'pct-green';
        if (pctUsed >= 100) semClass = 'pct-red';
        else if (pctUsed >= 75) semClass = 'pct-amber';

        const expectedToday = alloc * monthProgressRatio;
        const paceDiff = expectedToday - spent;

        let paceStatusText = '';
        if (cat.isPeriodicGroup) {
            paceStatusText = t('pace_periodic_status', { amount: formatMoney(spent) });
        } else if (spent > alloc) {
            paceStatusText = t('pace_over_limit', { amount: formatMoney(spent - alloc) });
        } else if (paceDiff >= 0) {
            paceStatusText = t('pace_healthy_margin', { amount: formatMoney(alloc - spent) });
        } else {
            paceStatusText = t('pace_above_pace', { amount: formatMoney(Math.abs(paceDiff)) });
        }

        const card = document.createElement('div');
        card.className = 'pace-comparison-card';
        card.innerHTML = `
      <div class="pace-top-row">
        <strong style="display:inline-flex;align-items:center;gap:6px;">${renderCategoryGlyph(cat.emoji)} ${escapeHtml(cat.name)}</strong>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="privacy-sensitive"><strong>${formatMoney(spent)}</strong> / ${formatMoney(alloc)}</span>
          <span class="pct-semaphore-badge ${semClass}" style="font-size:0.72rem;padding:2px 8px;"><span class="sem-dot" aria-hidden="true"></span>${pctUsed}%</span>
        </div>
      </div>
      <div class="pace-track-outer">
        <div class="pace-day-marker" style="left: ${monthProgressPct}%;" title="${escapeHtml(t('pace_theoretical_point_title', { pct: monthProgressPct }))}"></div>
        <div class="pace-track-inner">
          <div class="cat-progress-fill" data-target-w="${barWidth}" style="${getCategoryFillInlineStyle(barWidth, effColor, isInk)}"></div>
        </div>
      </div>
      <div class="pace-bottom-row">
        <span class="privacy-sensitive">${escapeHtml(paceStatusText)}</span>
        <span>${escapeHtml(t('pace_remaining_label'))} <strong class="privacy-sensitive">${formatMoney(Math.max(0, alloc - spent))}</strong></span>
      </div>
    `;
        container.appendChild(card);
    });
}

function drawInteractiveStackedHistoryChart() {
    const canvas = document.getElementById('canvas-history-chart');
    if (!canvas) return;
    const parentWidth = canvas.parentElement ? Math.floor(canvas.parentElement.clientWidth - 28) : 320;
    const width = Math.max(250, Math.min(420, parentWidth > 180 ? parentWidth : 320));
    const height = 186;
    const ctx = setupHiDPICanvas(canvas, width, height);
    ctx.clearRect(0, 0, width, height);

    const activeYm = getActiveViewYm();
    const chartYms = getLast6MonthsKeys(activeYm);
    const existingYms = Object.keys(state.monthlyCycles).sort().slice(-6);
    const listEl = document.getElementById('months-history-list');
    const detailBox = document.getElementById('history-selected-month-detail');
    const avgBadge = document.getElementById('history-avg-badge');
    const trendTextEl = document.getElementById('history-trend-text');
    if (listEl) listEl.innerHTML = '';
    historyBarsGeometry = [];

    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const secondaryColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#64748B');
    const accentColor = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#0284C7';

    const localeMap = { ca: 'ca-ES', es: 'es-ES', en: 'en-US' };
    const loc = localeMap[state.user.language || 'ca'] || 'ca-ES';

    const chartData = chartYms.map(ym => {
        const hasCycle = Boolean(state.monthlyCycles[ym]);
        const st = hasCycle ? calculateMonthStats(ym) : null;
        const spent = st ? (st.totalSpentMonth + st.totalGoalSpentMonth) : 0;
        const saved = st ? (st.cycle.isClosed ? Number(st.cycle.finalSaved || 0) : Math.max(0, st.projectedSavingsMonth)) : 0;
        return { ym, hasCycle, st, spent, saved };
    });

    const nonZeroMonths = chartData.filter(d => d.hasCycle && d.spent > 0);
    const avgSpent = nonZeroMonths.length > 0
        ? nonZeroMonths.reduce((s, d) => s + d.spent, 0) / nonZeroMonths.length
        : 0;
    if (avgBadge) {
        avgBadge.textContent = t('history_avg_badge', { amount: formatMoney(avgSpent) });
    }

    if (trendTextEl) {
        const curItem = chartData[chartData.length - 1];
        const prevItem = chartData[chartData.length - 2];
        if (prevItem && prevItem.hasCycle && prevItem.spent > 0 && curItem && curItem.hasCycle) {
            const diffPct = Math.round(((curItem.spent - prevItem.spent) / prevItem.spent) * 100);
            if (diffPct < -2) {
                trendTextEl.textContent = t('history_trend_down', { pct: Math.abs(diffPct) });
            } else if (diffPct > 2) {
                trendTextEl.textContent = t('history_trend_up', { pct: diffPct });
            } else {
                trendTextEl.textContent = t('history_trend_flat');
            }
        } else {
            trendTextEl.textContent = t('history_trend_single');
        }
    }

    const maxSpent = Math.max(100, ...chartData.map(d => d.spent));
    const padX = 14;
    const topSpace = 30;
    const chartBottom = 146;
    const maxBarH = (chartBottom - topSpace) * chartReloadProgress;
    const slotW = (width - padX * 2) / chartData.length;
    const barW = Math.min(34, Math.max(20, Math.floor(slotW * 0.56)));

    // Subtle baseline
    ctx.save();
    ctx.strokeStyle = isBnW ? (themeId === 'ink_dark' ? '#FFFFFF' : '#000000') : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, chartBottom + 0.5);
    ctx.lineTo(width - padX, chartBottom + 0.5);
    ctx.stroke();
    ctx.restore();

    chartData.forEach((m, idx) => {
        const centerX = padX + slotW * idx + slotW / 2;
        const x = Math.round(centerX - barW / 2);
        const isCurrent = m.ym === activeYm;
        const isSelected = selectedHistoryYm === m.ym;
        const rawH = m.spent > 0 ? Math.max(10, (m.spent / maxSpent) * maxBarH) : 6;
        const topY = chartBottom - rawH;

        historyBarsGeometry.push({ x, width: barW, ym: m.ym, data: m });

        ctx.save();
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, topY, barW, rawH, [9, 9, 3, 3]);
        } else {
            ctx.rect(x, topY, barW, rawH);
        }

        if (isBnW) {
            ctx.fillStyle = isCurrent
                ? primaryColor
                : (m.spent > 0 ? (themeId === 'ink_dark' ? '#A3A3A3' : '#575757') : (themeId === 'ink_dark' ? '#2E2E2E' : '#C9C9C9'));
            ctx.fill();
            if (isSelected) {
                ctx.strokeStyle = primaryColor;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        } else if (isCurrent) {
            const g = ctx.createLinearGradient(x, topY, x, chartBottom);
            g.addColorStop(0, accentColor);
            g.addColorStop(1, hexToRgba(accentColor, 0.65));
            ctx.fillStyle = g;
            ctx.fill();
        } else {
            ctx.fillStyle = m.spent > 0
                ? hexToRgba(accentColor, isSelected ? 0.45 : 0.22)
                : 'rgba(148, 163, 184, 0.16)';
            ctx.fill();
        }
        ctx.restore();

        // Value label above each bar
        if (m.hasCycle || m.spent > 0) {
            const valTxt = isPrivacy ? '•••€' : `${Math.round(m.spent)}€`;
            ctx.fillStyle = isCurrent ? primaryColor : secondaryColor;
            ctx.font = `${isCurrent ? '800' : '600'} 10px "Plus Jakarta Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(valTxt, centerX, Math.max(12, topY - 7));
        }

        // Month short label
        const [yy, mm] = m.ym.split('-').map(Number);
        let shortMonth = m.ym.slice(5);
        if (yy && mm) {
            const dt = new Date(yy, mm - 1, 1);
            shortMonth = dt.toLocaleDateString(loc, { month: 'short' }).replace('.', '');
            shortMonth = shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1);
        }

        if (isCurrent) {
            const pillTxt = t('history_current_pill');
            ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
            const pillW = Math.max(barW + 8, ctx.measureText(pillTxt).width + 12);
            const pillH = 18;
            const pillX = centerX - pillW / 2;
            const pillY = chartBottom + 8;

            ctx.save();
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(pillX, pillY, pillW, pillH, 9);
            } else {
                ctx.rect(pillX, pillY, pillW, pillH);
            }
            ctx.fillStyle = isBnW ? primaryColor : accentColor;
            ctx.fill();
            ctx.fillStyle = isBnW ? (themeId === 'ink_dark' ? '#000000' : '#FFFFFF') : '#FFFFFF';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(pillTxt, centerX, pillY + pillH / 2 + 0.5);
            ctx.restore();
        } else {
            ctx.fillStyle = isSelected ? primaryColor : secondaryColor;
            ctx.font = `${isSelected ? '800' : '600'} 10px "Plus Jakarta Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(shortMonth, centerX, chartBottom + 20);
        }
    });

    // Populate inline months history rows for existing cycles
    const existingData = existingYms.map(ym => {
        const st = calculateMonthStats(ym);
        const saved = st.cycle.isClosed ? Number(st.cycle.finalSaved || 0) : Math.max(0, st.projectedSavingsMonth);
        return { ym, st, saved };
    });

    if (listEl) {
        listEl.classList.toggle('hidden', !historyDetailsExpanded);
        existingData.forEach(m => {
            const isSelected = selectedHistoryYm === m.ym;
            const row = document.createElement('div');
            row.className = 'history-item-row';
            row.style.cursor = 'pointer';
            if (isSelected) row.style.border = '1.5px solid var(--accent)';
            row.innerHTML = `
              <strong>${escapeHtml(formatMonthTitle(m.ym))}</strong>
              <span class="privacy-sensitive">${escapeHtml(t('history_spent_label'))} ${formatMoney(m.st.totalSpentMonth)}${m.st.totalGoalSpentMonth > 0 ? ` (+${formatMoney(m.st.totalGoalSpentMonth)} ${escapeHtml(t('history_goals_short'))})` : ''} · <strong style="color:var(--sem-green-txt)">${escapeHtml(t('history_saved_label'))} ${formatMoney(m.saved)}</strong></span>
            `;
            row.addEventListener('click', e => {
                e.stopPropagation();
                selectedHistoryYm = selectedHistoryYm === m.ym ? null : m.ym;
                triggerHaptic(8);
                drawInteractiveStackedHistoryChart();
            });
            listEl.appendChild(row);
        });
    }

    const toggleDetailsBtn = document.getElementById('btn-toggle-history-details');
    if (toggleDetailsBtn) {
        toggleDetailsBtn.textContent = historyDetailsExpanded ? t('history_hide_details') : t('btn_view_details');
    }

    if (detailBox) {
        const selObj = existingData.find(m => m.ym === selectedHistoryYm);
        if (selObj) {
            detailBox.classList.remove('hidden');
            const breakdownHtml = getSortedCategories()
                .map(c => ({ c, val: Number(selObj.st.spentByCategory[c.id] || 0) }))
                .filter(x => x.val > 0)
                .map(x => `<div style="display:flex;justify-content:space-between;margin-top:4px;"><span style="display:inline-flex;align-items:center;gap:5px;">${renderCategoryGlyph(x.c.emoji, 'inline-svg-xs')} ${escapeHtml(x.c.name)}</span><strong class="privacy-sensitive">${formatMoney(x.val)}</strong></div>`)
                .join('');

            detailBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border-soft);padding-bottom:6px;margin-bottom:4px;">
          <strong>${escapeHtml(t('history_breakdown_title', { month: formatMonthTitle(selObj.ym) }))}</strong>
          <strong class="privacy-sensitive" style="color:var(--sem-green-txt)">${escapeHtml(t('history_saved_label'))} ${formatMoney(selObj.saved)}</strong>
        </div>
        ${breakdownHtml || `<div class="small-muted">${escapeHtml(t('history_empty_month'))}</div>`}
        ${selObj.st.totalGoalSpentMonth > 0 ? `<div style="display:flex;justify-content:space-between;margin-top:4px;"><span style="display:inline-flex;align-items:center;gap:5px;">${svgIcon('target', 'inline-svg-xs')} ${escapeHtml(t('history_goals_row'))}</span><strong class="privacy-sensitive">${formatMoney(selObj.st.totalGoalSpentMonth)}</strong></div>` : ''}
      `;
        } else {
            detailBox.classList.add('hidden');
        }
    }

    canvas.onclick = e => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? width / rect.width : 1;
        const clickX = (e.clientX - rect.left) * scaleX;
        const hit = historyBarsGeometry.find(b => clickX >= b.x - 8 && clickX <= b.x + b.width + 8);
        if (hit && state.monthlyCycles[hit.ym]) {
            selectedHistoryYm = selectedHistoryYm === hit.ym ? null : hit.ym;
            triggerHaptic(8);
            drawInteractiveStackedHistoryChart();
        }
    };
}

/* --- MODAL FLOTANT DESENFOCAT DE DETALL D'ESTALVI (#modal-chart-detail) --- */
function closeChartDetailModal() {
    const modal = document.getElementById('modal-chart-detail');
    if (modal) modal.classList.add('hidden');
    activeChartModalKind = null;
}

function openChartDetailModal(kind = 'savings') {
    const modal = document.getElementById('modal-chart-detail');
    if (!modal) return;
    activeChartModalKind = (kind === 'donut' || kind === 'history') ? kind : 'savings';
    modalSavingsSelectedIdx = null;
    modalDonutSelectedIdx = selectedDonutSliceIndex;
    modalHistorySelectedYm = selectedHistoryYm || getActiveViewYm();
    modal.classList.remove('hidden');
    triggerHaptic(10);
    renderChartDetailModalContent();
}

function renderChartDetailModalContent() {
    const titleEl = document.getElementById('chart-modal-title');
    const subEl = document.getElementById('chart-modal-subtitle');
    const controlsEl = document.getElementById('chart-modal-controls');
    const detailsEl = document.getElementById('chart-modal-details');
    const canvas = document.getElementById('canvas-modal-chart');
    if (!canvas || !detailsEl) return;

    const ym = getActiveViewYm();
    const stats = calculateMonthStats(ym);

    if (activeChartModalKind === 'savings') {
        if (titleEl) titleEl.textContent = t('chart_modal_savings_title');
        if (subEl) subEl.textContent = t('chart_modal_savings_sub');
        if (controlsEl) {
            controlsEl.innerHTML = `
              <div class="segmented-control" id="modal-savings-mode-selector" style="margin-bottom:12px;">
                <button type="button" class="seg-btn ${savingsModalMode === 'accumulated' ? 'active' : ''}" data-sav-mode="accumulated">${escapeHtml(t('sav_mode_accumulated'))}</button>
                <button type="button" class="seg-btn ${savingsModalMode === 'monthly' ? 'active' : ''}" data-sav-mode="monthly">${escapeHtml(t('sav_mode_monthly'))}</button>
              </div>
            `;
            controlsEl.querySelectorAll('[data-sav-mode]').forEach(btn => {
                btn.addEventListener('click', () => {
                    savingsModalMode = btn.getAttribute('data-sav-mode') === 'monthly' ? 'monthly' : 'accumulated';
                    modalSavingsSelectedIdx = null;
                    triggerHaptic(8);
                    renderChartDetailModalContent();
                });
            });
        }
        drawModalSavingsChart(canvas, detailsEl, stats);
    } else if (activeChartModalKind === 'donut') {
        if (titleEl) titleEl.textContent = t('chart_modal_donut_title');
        if (subEl) subEl.textContent = t('chart_modal_donut_sub', { month: formatMonthTitle(ym) });
        if (controlsEl) {
            controlsEl.innerHTML = `
              <div class="segmented-control" id="modal-donut-mode-selector" style="margin-bottom:12px;">
                <button type="button" class="seg-btn ${donutDisplayMode === 'month' ? 'active' : ''}" data-modal-donut-mode="month">${escapeHtml(t('donut_mode_month'))}</button>
                <button type="button" class="seg-btn ${donutDisplayMode === 'all' ? 'active' : ''}" data-modal-donut-mode="all">${escapeHtml(t('donut_mode_all'))}</button>
              </div>
            `;
            controlsEl.querySelectorAll('[data-modal-donut-mode]').forEach(btn => {
                btn.addEventListener('click', () => {
                    donutDisplayMode = btn.getAttribute('data-modal-donut-mode') || 'month';
                    modalDonutSelectedIdx = null;
                    selectedDonutSliceIndex = null;
                    document.querySelectorAll('#donut-mode-selector [data-donut-mode]').forEach(b => {
                        b.classList.toggle('active', b.getAttribute('data-donut-mode') === donutDisplayMode);
                    });
                    triggerHaptic(8);
                    renderAnalyticsTab();
                });
            });
        }
        drawModalDonutChart(canvas, detailsEl, stats);
    } else {
        if (titleEl) titleEl.textContent = t('chart_modal_history_title');
        if (subEl) subEl.textContent = t('chart_modal_history_sub');
        if (controlsEl) controlsEl.innerHTML = '';
        drawModalStackedHistoryChart(canvas, detailsEl);
    }
}

function drawModalSavingsChart(canvas, detailsEl, currentStats) {
    const parentW = canvas.parentElement ? Math.floor(canvas.parentElement.clientWidth - 8) : 340;
    const width = Math.max(260, Math.min(380, parentW > 200 ? parentW : 340));
    const height = 212;
    const ctx = setupHiDPICanvas(canvas, width, height);
    ctx.clearRect(0, 0, width, height);
    detailsEl.innerHTML = '';

    const series = getSavingsSeries6Months();
    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const secondaryColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#64748B');
    const accentColor = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#0284C7';
    const emeraldColor = isBnW ? primaryColor : '#10B981';

    const leftPad = 46;
    const rightPad = 14;
    const topPad = 24;
    const chartBottom = 176;
    const plotW = width - leftPad - rightPad;
    const plotH = chartBottom - topPad;
    const isMonthly = savingsModalMode === 'monthly';

    const values = series.map(s => (isMonthly ? Math.max(0, s.monthlySaved) : s.accumulated));
    const maxVal = Math.max(100, ...values) * 1.12;
    modalSavingsPointsGeom = [];

    // Gridlines + Y-axis labels
    ctx.save();
    ctx.strokeStyle = isBnW ? (themeId === 'ink_dark' ? '#575757' : '#C9C9C9') : 'rgba(148, 163, 184, 0.20)';
    ctx.fillStyle = secondaryColor;
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    [0, 0.5, 1].forEach(ratio => {
        const y = chartBottom - ratio * plotH;
        ctx.beginPath();
        ctx.moveTo(leftPad - 4, y);
        ctx.lineTo(width - rightPad, y);
        ctx.stroke();
        const label = isPrivacy ? '•••€' : `${Math.round(maxVal * ratio)}€`;
        ctx.fillText(label, leftPad - 8, y + 3);
    });
    ctx.restore();

    const slotW = plotW / Math.max(1, series.length);

    if (isMonthly) {
        const barW = Math.min(34, Math.max(18, Math.floor(slotW * 0.56)));
        const activeMonths = series.filter(s => s.hasCycle);
        const avgMonthly = activeMonths.length > 0
            ? activeMonths.reduce((acc, s) => acc + s.monthlySaved, 0) / activeMonths.length
            : 0;

        series.forEach((s, idx) => {
            const cx = leftPad + slotW * idx + slotW / 2;
            const x = Math.round(cx - barW / 2);
            const val = Math.max(0, s.monthlySaved);
            const barH = val > 0 ? Math.max(8, (val / maxVal) * plotH) : 4;
            const topY = chartBottom - barH;
            const isSel = modalSavingsSelectedIdx === idx;
            const isLast = idx === series.length - 1;
            modalSavingsPointsGeom.push({ idx, x, cx, y: topY, width: barW, item: s });

            ctx.save();
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(x, topY, barW, barH, [8, 8, 3, 3]);
            } else {
                ctx.rect(x, topY, barW, barH);
            }
            if (isBnW) {
                ctx.fillStyle = (isSel || isLast) ? primaryColor : (val > 0 ? (themeId === 'ink_dark' ? '#A3A3A3' : '#575757') : (themeId === 'ink_dark' ? '#2E2E2E' : '#C9C9C9'));
                ctx.fill();
            } else {
                const g = ctx.createLinearGradient(x, topY, x, chartBottom);
                const topCol = (isSel || isLast) ? emeraldColor : hexToRgba(emeraldColor, 0.52);
                const botCol = (isSel || isLast) ? hexToRgba(emeraldColor, 0.65) : hexToRgba(emeraldColor, 0.22);
                g.addColorStop(0, topCol);
                g.addColorStop(1, botCol);
                ctx.fillStyle = g;
                ctx.fill();
            }
            ctx.restore();

            if (s.hasCycle || val > 0) {
                ctx.fillStyle = (isSel || isLast) ? primaryColor : secondaryColor;
                ctx.font = `${(isSel || isLast) ? '800' : '600'} 9.5px "Plus Jakarta Sans", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(isPrivacy ? '•••€' : `${Math.round(val)}€`, cx, Math.max(12, topY - 6));
            }

            ctx.fillStyle = (isSel || isLast) ? primaryColor : secondaryColor;
            ctx.font = `${(isSel || isLast) ? '800' : '600'} 10px "Plus Jakarta Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(s.shortMonth, cx, chartBottom + 18);
        });

        // Average dashed horizontal line
        if (avgMonthly > 0) {
            const avgY = chartBottom - (Math.max(0, avgMonthly) / maxVal) * plotH;
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = isBnW ? primaryColor : accentColor;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(leftPad, avgY);
            ctx.lineTo(width - rightPad, avgY);
            ctx.stroke();
            ctx.restore();
        }
    } else {
        // Accumulated smooth area + curve
        const pts = series.map((s, idx) => {
            const cx = leftPad + slotW * idx + slotW / 2;
            const y = chartBottom - (s.accumulated / maxVal) * plotH;
            modalSavingsPointsGeom.push({ idx, x: cx - 16, cx, y, width: 32, item: s });
            return { cx, y, item: s };
        });

        if (!isBnW && pts.length > 1) {
            const areaGrad = ctx.createLinearGradient(0, topPad, 0, chartBottom);
            areaGrad.addColorStop(0, 'rgba(16, 185, 129, 0.30)');
            areaGrad.addColorStop(1, 'rgba(16, 185, 129, 0.02)');
            ctx.beginPath();
            ctx.moveTo(pts[0].cx, chartBottom);
            pts.forEach((p, i) => {
                if (i === 0) ctx.lineTo(p.cx, p.y);
                else {
                    const prev = pts[i - 1];
                    const midX = (prev.cx + p.cx) / 2;
                    ctx.bezierCurveTo(midX, prev.y, midX, p.y, p.cx, p.y);
                }
            });
            ctx.lineTo(pts[pts.length - 1].cx, chartBottom);
            ctx.closePath();
            ctx.fillStyle = areaGrad;
            ctx.fill();
        }

        ctx.save();
        ctx.beginPath();
        pts.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.cx, p.y);
            else {
                const prev = pts[i - 1];
                const midX = (prev.cx + p.cx) / 2;
                ctx.bezierCurveTo(midX, prev.y, midX, p.y, p.cx, p.y);
            }
        });
        ctx.strokeStyle = emeraldColor;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();

        pts.forEach((p, idx) => {
            const isSel = modalSavingsSelectedIdx === idx;
            const isLast = idx === pts.length - 1;
            ctx.beginPath();
            ctx.arc(p.cx, p.y, isSel ? 6 : (isLast ? 5 : 3.8), 0, Math.PI * 2);
            ctx.fillStyle = emeraldColor;
            ctx.fill();
            ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--bg-card').trim() || (themeId === 'ink_dark' ? '#000000' : '#FFFFFF');
            ctx.lineWidth = 2;
            ctx.stroke();

            if (isSel || isLast) {
                ctx.fillStyle = primaryColor;
                ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(isPrivacy ? '••••€' : `${Math.round(p.item.accumulated)}€`, p.cx, Math.max(12, p.y - 10));
            }

            ctx.fillStyle = (isSel || isLast) ? primaryColor : secondaryColor;
            ctx.font = `${(isSel || isLast) ? '800' : '600'} 10px "Plus Jakarta Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(p.item.shortMonth, p.cx, chartBottom + 18);
        });
    }

    // Summary 2x2 stats grid
    const activeCycles = series.filter(s => s.hasCycle);
    const avgMonthlySaved = activeCycles.length > 0
        ? activeCycles.reduce((acc, s) => acc + s.monthlySaved, 0) / activeCycles.length
        : 0;
    const bestItem = activeCycles.reduce((best, s) => (!best || s.monthlySaved > best.monthlySaved ? s : best), null);
    const totalAccumVal = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
    const projVal = Number(currentStats.projectedSavingsMonth || 0);

    const statsGrid = document.createElement('div');
    statsGrid.className = 'savings-modal-stats-grid';
    statsGrid.innerHTML = `
      <div class="savings-stat-tile">
        <span class="small-muted">${escapeHtml(t('sav_stat_total'))}</span>
        <strong class="privacy-sensitive">${formatMoney(totalAccumVal)}</strong>
      </div>
      <div class="savings-stat-tile">
        <span class="small-muted">${escapeHtml(t('sav_stat_avg'))}</span>
        <strong class="privacy-sensitive">${formatMoney(avgMonthlySaved)}</strong>
      </div>
      <div class="savings-stat-tile">
        <span class="small-muted">${escapeHtml(t('sav_stat_projected'))}</span>
        <strong class="privacy-sensitive" style="color:${projVal >= 0 ? 'var(--sem-green-txt)' : 'var(--sem-red-txt)'};">${projVal >= 0 ? '+' : ''}${formatMoney(projVal)}</strong>
      </div>
      <div class="savings-stat-tile">
        <span class="small-muted">${escapeHtml(t('sav_stat_best'))}</span>
        <strong class="privacy-sensitive">${bestItem ? `${escapeHtml(bestItem.shortMonth)} · ${formatMoney(bestItem.monthlySaved)}` : '--'}</strong>
      </div>
    `;
    detailsEl.appendChild(statsGrid);

    // Per-month tappable rows (newest first)
    series.slice().reverse().forEach((s, revIdx) => {
        const origIdx = series.length - 1 - revIdx;
        const isSel = modalSavingsSelectedIdx === origIdx;
        const row = document.createElement('div');
        row.className = 'history-item-row';
        row.style.cursor = 'pointer';
        if (isSel) row.style.border = '1.5px solid var(--accent)';
        row.innerHTML = `
          <strong>${escapeHtml(formatMonthTitle(s.ym))}</strong>
          <span class="privacy-sensitive">${isMonthly ? '' : `${formatMoney(s.accumulated)} · `}<strong style="color:var(--sem-green-txt)">${s.monthlySaved >= 0 ? '+' : ''}${formatMoney(s.monthlySaved)}</strong></span>
        `;
        row.addEventListener('click', () => {
            modalSavingsSelectedIdx = modalSavingsSelectedIdx === origIdx ? null : origIdx;
            triggerHaptic(8);
            drawModalSavingsChart(canvas, detailsEl, currentStats);
        });
        detailsEl.appendChild(row);
    });

    canvas.onclick = e => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? width / rect.width : 1;
        const clickX = (e.clientX - rect.left) * scaleX;
        const hit = modalSavingsPointsGeom.find(p => clickX >= p.x - 6 && clickX <= p.x + p.width + 6);
        if (hit) {
            modalSavingsSelectedIdx = modalSavingsSelectedIdx === hit.idx ? null : hit.idx;
            triggerHaptic(8);
            drawModalSavingsChart(canvas, detailsEl, currentStats);
        }
    };
}

function drawModalDonutChart(canvas, detailsEl, stats) {
    const width = 240;
    const height = 240;
    const ctx = setupHiDPICanvas(canvas, width, height);
    ctx.clearRect(0, 0, width, height);
    detailsEl.innerHTML = '';

    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const maskMoney = v => (isPrivacy ? '•••• €' : formatMoney(v));
    const maskPct = p => (isPrivacy ? '••%' : `${p}%`);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const secondaryColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#64748B');

    const segments = buildDonutSegments(stats, analyticsFilterMode, donutDisplayMode)
        .sort((a, b) => b.val - a.val);
    const totalCost = segments.reduce((s, i) => s + i.val, 0);
    const cx = width / 2;
    const cy = height / 2;
    const radius = 82;
    modalDonutSlicesGeometry = [];

    if (totalCost <= 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = isBnW ? (themeId === 'ink_dark' ? '#575757' : '#C9C9C9') : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 22;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = primaryColor;
        ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskMoney(0), cx, cy);
        detailsEl.innerHTML = `<div class="empty-state-box"><small>${escapeHtml(t('history_empty_month'))}</small></div>`;
        canvas.onclick = null;
        return;
    }

    if (modalDonutSelectedIdx !== null && modalDonutSelectedIdx >= segments.length) {
        modalDonutSelectedIdx = null;
    }

    let startAngle = -Math.PI / 2;
    const gapAngle = segments.length > 1 ? 0.028 : 0;

    segments.forEach((seg, idx) => {
        const sliceAngle = (seg.val / totalCost) * Math.PI * 2;
        const endAngle = startAngle + Math.max(0.015, sliceAngle - gapAngle);
        const pct = Number(((seg.val / totalCost) * 100).toFixed(1));
        const isSelected = modalDonutSelectedIdx === idx;
        modalDonutSlicesGeometry.push({ idx, startAngle, endAngle: startAngle + sliceAngle, seg, pct });

        const midAngle = startAngle + sliceAngle / 2;
        const ox = isSelected ? Math.cos(midAngle) * 6 : 0;
        const oy = isSelected ? Math.sin(midAngle) * 6 : 0;
        const lineW = isSelected ? 32 : 24;

        ctx.save();
        ctx.globalAlpha = isPrivacy
            ? ((modalDonutSelectedIdx === null || isSelected) ? 0.55 : 0.25)
            : ((modalDonutSelectedIdx === null || isSelected) ? 1 : 0.36);
        if (isBnW && ((themeId === 'ink_light' && seg.color === '#FFFFFF') || (themeId === 'ink_dark' && seg.color === '#000000'))) {
            ctx.beginPath();
            ctx.arc(cx + ox, cy + oy, radius, startAngle, endAngle);
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = lineW + 2;
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, radius, startAngle, endAngle);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = lineW;
        ctx.lineCap = (!isBnW && sliceAngle > 0.18) ? 'round' : 'butt';
        ctx.stroke();
        ctx.restore();

        startAngle += sliceAngle;

        const row = document.createElement('div');
        row.className = 'history-item-row chart-modal-breakdown-row' + (isSelected ? ' active' : '');
        row.style.cursor = 'pointer';
        row.style.flexDirection = 'column';
        row.style.alignItems = 'stretch';
        row.style.gap = '6px';
        if (isSelected) row.style.border = `1.5px solid ${seg.color}`;
        const iconHtml = seg.svgKey ? svgIcon(seg.svgKey, 'inline-svg-xs') : renderCategoryGlyph(seg.emoji || '•', 'inline-svg-xs');
        row.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span style="display:inline-flex;align-items:center;gap:7px;font-weight:700;">
              <span style="width:10px;height:10px;border-radius:50%;background:${seg.color};${isBnW ? `border:1px solid ${primaryColor};` : ''}display:inline-block;"></span>
              ${iconHtml} ${escapeHtml(seg.name)}
            </span>
            <span class="privacy-sensitive" style="font-weight:800;">${formatMoney(seg.val)} <small class="small-muted">(${pct}%)</small></span>
          </div>
          <div class="cat-progress-track" style="height:6px;margin:0;">
            <div class="cat-progress-fill" style="width:${Math.min(100, Math.round(pct))}%;background:${seg.color};"></div>
          </div>
        `;
        row.addEventListener('click', () => {
            modalDonutSelectedIdx = modalDonutSelectedIdx === idx ? null : idx;
            triggerHaptic(8);
            drawModalDonutChart(canvas, detailsEl, stats);
        });
        detailsEl.appendChild(row);
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (modalDonutSelectedIdx !== null && modalDonutSlicesGeometry[modalDonutSelectedIdx]) {
        const sel = modalDonutSlicesGeometry[modalDonutSelectedIdx];
        ctx.fillStyle = secondaryColor;
        ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(sel.seg.name.slice(0, 16), cx, cy - 17);
        ctx.fillStyle = isBnW ? primaryColor : sel.seg.color;
        ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskPct(sel.pct), cx, cy + 1);
        ctx.fillStyle = primaryColor;
        ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskMoney(sel.seg.val), cx, cy + 20);
    } else {
        ctx.fillStyle = secondaryColor;
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(donutDisplayMode === 'all' ? t('donut_center_all') : t('donut_center_month'), cx, cy - 10);
        ctx.fillStyle = primaryColor;
        ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(maskMoney(totalCost), cx, cy + 10);
    }

    canvas.onclick = e => {
        const rect = canvas.getBoundingClientRect();
        const sx = rect.width > 0 ? width / rect.width : 1;
        const sy = rect.height > 0 ? height / rect.height : 1;
        const dx = (e.clientX - rect.left) * sx - cx;
        const dy = (e.clientY - rect.top) * sy - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < radius - 26 || dist > radius + 26) {
            modalDonutSelectedIdx = null;
            drawModalDonutChart(canvas, detailsEl, stats);
            return;
        }
        let angle = Math.atan2(dy, dx);
        if (angle < -Math.PI / 2) angle += Math.PI * 2;
        const hit = modalDonutSlicesGeometry.find(s => angle >= s.startAngle && angle <= s.endAngle);
        if (hit) {
            modalDonutSelectedIdx = modalDonutSelectedIdx === hit.idx ? null : hit.idx;
            triggerHaptic(8);
            drawModalDonutChart(canvas, detailsEl, stats);
        }
    };
}

function drawModalStackedHistoryChart(canvas, detailsEl) {
    const parentW = canvas.parentElement ? Math.floor(canvas.parentElement.clientWidth - 8) : 340;
    const width = Math.max(260, Math.min(372, parentW > 200 ? parentW : 340));
    const height = 225;
    const ctx = setupHiDPICanvas(canvas, width, height);
    ctx.clearRect(0, 0, width, height);
    detailsEl.innerHTML = '';

    const monthsKeys = Object.keys(state.monthlyCycles).sort().slice(-6);
    modalHistoryBarsGeometry = [];

    const themeId = state.user.themeMode || 'winter';
    const isBnW = themeId === 'ink_light' || themeId === 'ink_dark';
    const isPrivacy = Boolean(state.user.privacyMode);
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#0F172A');
    const secondaryColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || (themeId === 'ink_dark' ? '#FFFFFF' : '#94A3B8');

    const leftPad = 42;
    const chartBottom = 184;
    const maxBarHeight = 144;
    const availWidth = width - leftPad - 12;
    const spacing = Math.min(58, Math.floor(availWidth / Math.max(1, monthsKeys.length)));
    const barWidth = Math.min(32, Math.max(18, spacing - 12));

    let globalMax = 500;
    const monthData = monthsKeys.map(ym => {
        const st = calculateMonthStats(ym);
        const saved = st.cycle.isClosed ? Number(st.cycle.finalSaved || 0) : Math.max(0, st.projectedSavingsMonth);
        const totalRealBar = st.totalSpentMonth + st.totalGoalSpentMonth;
        globalMax = Math.max(globalMax, totalRealBar, saved, st.totalMonthBudget);
        return { ym, st, saved };
    });

    ctx.save();
    ctx.strokeStyle = isBnW ? '#8F8F8F' : 'rgba(148, 163, 184, 0.22)';
    ctx.fillStyle = secondaryColor;
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    [0, 0.5, 1].forEach(ratio => {
        const y = chartBottom - ratio * maxBarHeight;
        ctx.beginPath();
        ctx.moveTo(leftPad - 4, y);
        ctx.lineTo(width - 8, y);
        ctx.stroke();
        const valLabel = Math.round(globalMax * ratio);
        ctx.fillText(isPrivacy ? '•••€' : `${valLabel}€`, leftPad - 8, y + 3);
    });
    ctx.restore();

    const sortedCats = getSortedCategories();
    const savingsPoints = [];
    const localeMap = { ca: 'ca-ES', es: 'es-ES', en: 'en-US' };
    const loc = localeMap[state.user.language || 'ca'] || 'ca-ES';

    const drawSeg = (sx, sy, sw, sh, sc) => {
        ctx.fillStyle = sc;
        ctx.fillRect(sx, sy, sw, sh);
        if (isBnW && ((themeId === 'ink_light' && sc === '#FFFFFF') || (themeId === 'ink_dark' && sc === '#000000'))) {
            ctx.save();
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = 1;
            ctx.strokeRect(sx, sy, sw, sh);
            ctx.restore();
        }
    };

    monthData.forEach((m, idx) => {
        const x = leftPad + 8 + idx * spacing;
        let currentBottomY = chartBottom;
        const isSelected = modalHistorySelectedYm === m.ym;
        modalHistoryBarsGeometry.push({ x, width: barWidth, ym: m.ym, data: m });

        if (isSelected) {
            ctx.save();
            if (isBnW) {
                ctx.strokeStyle = primaryColor;
                ctx.lineWidth = 1.5;
                ctx.setLineDash([4, 3]);
                ctx.strokeRect(x - 4, chartBottom - maxBarHeight - 8, barWidth + 8, maxBarHeight + 24);
            } else {
                ctx.fillStyle = 'rgba(59, 130, 246, 0.12)';
                ctx.fillRect(x - 4, chartBottom - maxBarHeight - 8, barWidth + 8, maxBarHeight + 24);
            }
            ctx.restore();
        }

        sortedCats.forEach((cat, catIdx) => {
            const catSpent = Number(m.st.spentByCategory[cat.id] || 0);
            if (catSpent > 0) {
                const segH = Math.max(2, (catSpent / globalMax) * maxBarHeight);
                drawSeg(x, currentBottomY - segH, barWidth, segH, getChartColor(cat.color, catIdx, themeId));
                currentBottomY -= segH;
            }
        });
        if (m.st.irregularMonthDeduction > 0) {
            const irrH = Math.max(2, (m.st.irregularMonthDeduction / globalMax) * maxBarHeight);
            drawSeg(x, currentBottomY - irrH, barWidth, irrH, getChartColor('#EF4444', sortedCats.length, themeId));
            currentBottomY -= irrH;
        }
        if (m.st.totalGoalSpentMonth > 0) {
            const goalH = Math.max(2, (m.st.totalGoalSpentMonth / globalMax) * maxBarHeight);
            drawSeg(x, currentBottomY - goalH, barWidth, goalH, getChartColor('#8B5CF6', sortedCats.length + 1, themeId));
            currentBottomY -= goalH;
        }

        const savY = chartBottom - (m.saved / globalMax) * maxBarHeight;
        savingsPoints.push({ x: x + barWidth / 2, y: savY, saved: m.saved });

        const [yy, mm] = m.ym.split('-').map(Number);
        let shortMonth = m.ym.slice(5);
        if (yy && mm) {
            const dt = new Date(yy, mm - 1, 1);
            shortMonth = dt.toLocaleDateString(loc, { month: 'short' }).replace('.', '');
            shortMonth = shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1);
        }
        ctx.fillStyle = isSelected ? primaryColor : secondaryColor;
        ctx.font = `${isSelected ? '800' : '700'} 10px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(shortMonth, x + barWidth / 2, chartBottom + 16);
    });

    if (savingsPoints.length > 0) {
        const lineColor = isBnW ? primaryColor : getEffectiveColor('#10B981');
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2.5;
        savingsPoints.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();

        savingsPoints.forEach(pt => {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = lineColor;
            ctx.fill();
            ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--bg-card').trim() || (themeId === 'ink_dark' ? '#000000' : '#FFFFFF');
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    }

    const selObj = monthData.find(m => m.ym === modalHistorySelectedYm) || monthData[monthData.length - 1];
    if (selObj) {
        const breakdownRows = sortedCats
            .map(c => ({ c, val: Number(selObj.st.spentByCategory[c.id] || 0) }))
            .filter(x => x.val > 0)
            .map(x => `<div style="display:flex;justify-content:space-between;margin-top:4px;font-size:0.82rem;"><span style="display:inline-flex;align-items:center;gap:5px;">${renderCategoryGlyph(x.c.emoji, 'inline-svg-xs')} ${escapeHtml(x.c.name)}</span><strong class="privacy-sensitive">${formatMoney(x.val)}</strong></div>`)
            .join('');
        const selCard = document.createElement('div');
        selCard.className = 'history-month-detail-box';
        selCard.style.marginBottom = '10px';
        selCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border-soft);padding-bottom:6px;margin-bottom:6px;">
            <strong>${escapeHtml(t('history_breakdown_title', { month: formatMonthTitle(selObj.ym) }))}</strong>
            <strong class="privacy-sensitive" style="color:var(--sem-green-txt)">${escapeHtml(t('history_saved_label'))} ${formatMoney(selObj.saved)}</strong>
          </div>
          ${breakdownRows || `<div class="small-muted">${escapeHtml(t('history_empty_month'))}</div>`}
        `;
        detailsEl.appendChild(selCard);
    }

    monthData.slice().reverse().forEach(m => {
        const isSelected = modalHistorySelectedYm === m.ym;
        const row = document.createElement('div');
        row.className = 'history-item-row';
        row.style.cursor = 'pointer';
        if (isSelected) row.style.border = '1.5px solid var(--accent)';
        row.innerHTML = `
          <strong>${escapeHtml(formatMonthTitle(m.ym))}</strong>
          <span class="privacy-sensitive">${escapeHtml(t('history_spent_label'))} ${formatMoney(m.st.totalSpentMonth)} · <strong style="color:var(--sem-green-txt)">${escapeHtml(t('history_saved_label'))} ${formatMoney(m.saved)}</strong></span>
        `;
        row.addEventListener('click', () => {
            modalHistorySelectedYm = m.ym;
            triggerHaptic(8);
            drawModalStackedHistoryChart(canvas, detailsEl);
        });
        detailsEl.appendChild(row);
    });

    canvas.onclick = e => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? width / rect.width : 1;
        const clickX = (e.clientX - rect.left) * scaleX;
        const hit = modalHistoryBarsGeometry.find(b => clickX >= b.x - 6 && clickX <= b.x + b.width + 6);
        if (hit) {
            modalHistorySelectedYm = hit.ym;
            triggerHaptic(8);
            drawModalStackedHistoryChart(canvas, detailsEl);
        }
    };
}

/* --- 15. MODALS DE DESPESA (AMB BOTÓ D'ESBORRAR) I DETALL DE CATEGORIA --- */
function openExtraIncomeDetailModal(tx) {
    if (!tx) return;
    const isClosed = isCycleClosed(tx.ym);
    const title = tx.note || t('btn_extra_income_month');
    const msg = t('extra_income_detail_msg', {
        amount: formatMoney(tx.amount),
        date: tx.date || '',
        time: tx.time || '12:00'
    });
    const extraHtml = isClosed
        ? ''
        : `<button type="button" id="btn-delete-extra-income-tx" class="btn-danger-solid full-width">${escapeHtml(t('btn_delete'))}</button>`;
    showSmartAlert('check', title, msg, extraHtml, extraBox => {
        const delBtn = extraBox && extraBox.querySelector('#btn-delete-extra-income-tx');
        if (delBtn) {
            delBtn.onclick = () => {
                const alertModal = document.getElementById('smart-alert-modal');
                if (alertModal) alertModal.classList.add('hidden');
                promptConfirmAction(t('confirm_delete_tx_title'), t('confirm_delete_tx_msg'), () => {
                    deleteTransactionById(tx.id);
                });
            };
        }
    });
}

function openExpenseModal(mode = 'regular', preselectedCatId = null, editTx = null, preselectedGoalId = null) {
    ensureV56StateStructure();
    const modal = document.getElementById('modal-add-expense');
    document.getElementById('expense-mode').value = mode;
    document.getElementById('expense-edit-id').value = editTx ? editTx.id : '';
    document.getElementById('expense-amount').value = editTx ? String(editTx.amount) : '';
    const cleanNoteText = editTx ? (editTx.note || '').replace(/\s*\(Liquidat:[^)]+\)/g, '').trim() : '';
    document.getElementById('expense-note').value = cleanNoteText;
    let defaultDate = formatLocalIsoDate(new Date());
    if (!editTx) {
        const nowYm = getEffectiveYearMonthForDate(new Date());
        if (nowYm !== state.currentYearMonth || isCycleClosed(nowYm)) {
            const activeWin = getCycleWindowForYm(state.currentYearMonth);
            defaultDate = formatLocalIsoDate(activeWin.startDate);
        }
    }
    document.getElementById('expense-date').value = editTx ? editTx.date : defaultDate;

    const timeInp = document.getElementById('expense-time');
    if (timeInp) timeInp.value = (editTx && editTx.time) ? editTx.time : getCurrentTimeHHMM();

    const tagInp = document.getElementById('expense-tag');
    if (tagInp) tagInp.value = editTx ? (editTx.tag || '') : '';

    const calcPreview = document.getElementById('expense-calc-preview');
    if (calcPreview) calcPreview.classList.add('hidden');

    const sharedCheck = document.getElementById('expense-is-shared');
    if (sharedCheck) sharedCheck.checked = editTx ? Boolean(editTx.isSharedPending) : false;

    const pendingCheck = document.getElementById('expense-is-pending');
    if (pendingCheck) pendingCheck.checked = editTx ? Boolean(editTx.isPending) : false;

    const existingRepeatNotice = document.getElementById('expense-repeat-notice');
    if (existingRepeatNotice) {
        existingRepeatNotice.classList.add('hidden');
        existingRepeatNotice.textContent = '';
    }

    const delModalBtn = document.getElementById('btn-delete-expense-modal');
    if (delModalBtn) {
        delModalBtn.classList.toggle('hidden', !editTx);
        delModalBtn.onclick = () => {
            if (editTx) {
                modal.classList.add('hidden');
                if (isCycleClosed(editTx.ym) && !editTx.isPending) {
                    showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                    return;
                }
                promptConfirmAction(t('confirm_delete_tx_title'), t('confirm_delete_tx_msg'), () => {
                    deleteTransactionById(editTx.id);
                });
            }
        };
    }

    const repeatModalBtn = document.getElementById('btn-repeat-expense-modal');
    if (repeatModalBtn) {
        repeatModalBtn.classList.toggle('hidden', !editTx);
        repeatModalBtn.onclick = () => {
            if (!editTx) return;
            // Converteix el modal en un nou moviment pre-emplenat (evita duplicacions silencioses en mesos tancats)
            let targetDate = formatLocalIsoDate(new Date());
            const nowYm = getEffectiveYearMonthForDate(new Date());
            if (nowYm !== state.currentYearMonth || isCycleClosed(nowYm)) {
                const activeWin = getCycleWindowForYm(state.currentYearMonth);
                targetDate = formatLocalIsoDate(activeWin.startDate);
            }
            document.getElementById('expense-edit-id').value = '';
            document.getElementById('expense-date').value = targetDate;
            if (timeInp) timeInp.value = getCurrentTimeHHMM();
            if (sharedCheck) sharedCheck.checked = false;
            if (pendingCheck) pendingCheck.checked = false;
            if (delModalBtn) delModalBtn.classList.add('hidden');
            repeatModalBtn.classList.add('hidden');
            const mTitle = document.getElementById('modal-expense-title');
            if (mTitle) mTitle.textContent = t('modal_repeat_expense_title');
            const repeatSavOpt = document.querySelector('#expense-deduct-source option[value="savings"]');
            if (repeatSavOpt) {
                repeatSavOpt.textContent = `${t('deduct_from_savings')} (${formatMoney(getSavingsGoalsSummary().freeSavings)})`;
            }

            let noticeEl = document.getElementById('expense-repeat-notice');
            if (!noticeEl) {
                noticeEl = document.createElement('div');
                noticeEl.id = 'expense-repeat-notice';
                noticeEl.className = 'periodic-explainer-banner expense-repeat-notice';
                const expForm = document.getElementById('form-add-expense');
                if (expForm && expForm.parentElement) {
                    expForm.parentElement.insertBefore(noticeEl, expForm);
                }
            }
            if (noticeEl) {
                const fromClosed = isCycleClosed(editTx.ym) || editTx.ym !== state.currentYearMonth;
                noticeEl.textContent = fromClosed
                    ? t('repeat_closed_month_notice', { oldMonth: formatMonthTitle(editTx.ym), newDate: targetDate })
                    : t('repeat_draft_notice', { newDate: targetDate });
                noticeEl.classList.remove('hidden');
            }
            triggerHaptic(10);
            const dateEl = document.getElementById('expense-date');
            if (dateEl) dateEl.focus();
        };
    }

    const goalFundingGroup = document.getElementById('expense-goal-funding-group');
    const goalSourceSelect = document.getElementById('expense-goal-source');
    const catGroup = document.getElementById('expense-category-group');
    const irrGroup = document.getElementById('expense-irregular-source-group');
    const pendingGroup = document.getElementById('expense-planned-pending-group');
    const sharedGroup = document.getElementById('expense-shared-group');
    const titleEl = document.getElementById('modal-expense-title');

    if (goalSourceSelect) {
        const activeGoalId = editTx ? (editTx.paidFromGoalId || '') : (preselectedGoalId || '');
        goalSourceSelect.innerHTML = `<option value="">${escapeHtml(t('exp_from_ordinary_month'))}</option>` +
            state.savingsGoals.map(g => `<option value="${escapeHtml(g.id)}" ${g.id === activeGoalId ? 'selected' : ''}>${escapeHtml(formatCategoryGlyphText(g.emoji) ? formatCategoryGlyphText(g.emoji) + ' ' : '')}${escapeHtml(t('exp_goal_option', { name: g.name, amount: formatMoney(g.savedAmount) }))}</option>`).join('');

        if (activeGoalId && tagInp && !tagInp.value) {
            const gObj = state.savingsGoals.find(x => x.id === activeGoalId);
            if (gObj && gObj.defaultTag) tagInp.value = gObj.defaultTag;
        }

        goalSourceSelect.onchange = () => {
            const gObj = state.savingsGoals.find(x => x.id === goalSourceSelect.value);
            if (gObj && gObj.defaultTag && tagInp && !tagInp.value) {
                tagInp.value = gObj.defaultTag;
            }
            if (mode === 'regular' && irrGroup) {
                irrGroup.classList.toggle('hidden', Boolean(goalSourceSelect.value));
            }
        };
    }

    const tagChipsBox = document.getElementById('expense-existing-tags-chips');
    if (tagChipsBox) {
        const existingTags = getAllExistingTags().slice(0, 5);
        tagChipsBox.innerHTML = existingTags.map(tg => `<button type="button" class="quick-chip" data-pick-tag="${escapeHtml(tg)}">${escapeHtml(tg)}</button>`).join('');
        tagChipsBox.querySelectorAll('[data-pick-tag]').forEach(b => {
            b.onclick = () => { if (tagInp) tagInp.value = b.getAttribute('data-pick-tag'); };
        });
    }

    const baseFreeSavings = getSavingsGoalsSummary().freeSavings;
    const editFreeRefund = (editTx && !editTx.isPending && !editTx.paidFromGoalId && editTx.deductSource === 'savings' &&
        (editTx.type === 'regular' || editTx.type === 'planned_irregular' || editTx.type === 'unexpected'))
        ? Number(editTx.amount || 0)
        : 0;
    const displayFreeSavings = Number((baseFreeSavings + editFreeRefund).toFixed(2));
    const savingsOptLabel = `${t('deduct_from_savings')} (${formatMoney(displayFreeSavings)})`;

    if (mode === 'regular') {
        titleEl.textContent = editTx ? t('exp_edit_title') : t('modal_add_expense_title');
        if (goalFundingGroup) goalFundingGroup.classList.toggle('hidden', state.savingsGoals.length === 0);
        catGroup.classList.remove('hidden');
        const hasSelectedGoal = Boolean(goalSourceSelect && goalSourceSelect.value);
        irrGroup.classList.toggle('hidden', hasSelectedGoal);
        const deductSel = document.getElementById('expense-deduct-source');
        if (deductSel) {
            deductSel.innerHTML = `
              <option value="month">${escapeHtml(t('deduct_from_month'))}</option>
              <option value="savings">${escapeHtml(savingsOptLabel)}</option>
            `;
            deductSel.value = (editTx && !editTx.paidFromGoalId && editTx.deductSource === 'savings') ? 'savings' : 'month';
        }
        pendingGroup.classList.add('hidden');
        sharedGroup.classList.remove('hidden');
        const initialCat = editTx ? (editTx.categoryId || UNCATEGORIZED_ID) : preselectedCatId;
        renderCategoryPills(initialCat, true);
    } else if (mode === 'gift_in' || mode === 'gift_out') {
        titleEl.textContent = mode === 'gift_in' ? t('btn_gift_in') : t('btn_gift_out');
        if (goalFundingGroup) goalFundingGroup.classList.add('hidden');
        catGroup.classList.add('hidden');
        irrGroup.classList.add('hidden');
        pendingGroup.classList.add('hidden');
        sharedGroup.classList.add('hidden');
        renderQuickChipsForCategory(null);
    } else {
        titleEl.textContent = mode === 'unexpected' ? t('btn_add_unexpected') : t('btn_add_planned');
        if (goalFundingGroup) goalFundingGroup.classList.add('hidden');
        catGroup.classList.remove('hidden');
        irrGroup.classList.remove('hidden');
        pendingGroup.classList.toggle('hidden', mode !== 'planned_irregular');
        sharedGroup.classList.add('hidden');

        const deductSel = document.getElementById('expense-deduct-source');
        if (deductSel) {
            const sortedGoals = [...state.savingsGoals].sort((a, b) => Number(Boolean(b.isEmergencyFund)) - Number(Boolean(a.isEmergencyFund)));
            deductSel.innerHTML = `
        <option value="month">${escapeHtml(t('deduct_from_month'))}</option>
        <option value="savings">${escapeHtml(savingsOptLabel)}</option>
        ${sortedGoals.map(g => `<option value="goal:${escapeHtml(g.id)}">${escapeHtml(g.emoji)} ${escapeHtml(t('exp_cover_with_goal', { name: g.name, amount: formatMoney(g.savedAmount) }))}</option>`).join('')}
      `;
            if (editTx) {
                deductSel.value = editTx.paidFromGoalId ? `goal:${editTx.paidFromGoalId}` : (editTx.deductSource || 'month');
            } else {
                const emGoal = sortedGoals.find(g => g.isEmergencyFund && g.savedAmount > 0);
                if (mode === 'unexpected' && emGoal) deductSel.value = `goal:${emGoal.id}`;
            }
        }
        renderCategoryPills(editTx ? (editTx.categoryId || UNCATEGORIZED_ID) : UNCATEGORIZED_ID, true);
    }

    modal.classList.remove('hidden');
    setTimeout(() => document.getElementById('expense-amount').focus(), 80);
}

function renderCategoryPills(preselectedId, allowUncategorized = true) {
    const container = document.getElementById('expense-category-pills');
    if (!container) return;
    container.innerHTML = '';
    const regularCats = getSortedCategories().filter(c => !c.isPeriodicGroup);
    selectedExpenseCategoryId = preselectedId || (regularCats[0] && regularCats[0].id) || UNCATEGORIZED_ID;
    const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';

    regularCats.forEach(cat => {
        const effColor = getEffectiveColor(cat.color);
        const emojiStyle = getCategoryEmojiInlineStyle(effColor, isInk);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-pill-option' + (cat.id === selectedExpenseCategoryId ? ' selected' : '');
        btn.setAttribute('data-cat-id', cat.id);
        btn.style.setProperty('--cat-color', effColor);
        btn.innerHTML = `<span class="cat-pill-icon" style="${emojiStyle}">${renderCategoryGlyph(cat.emoji)}</span><span class="cat-pill-label">${escapeHtml(cat.name)}</span>`;
        btn.addEventListener('click', () => {
            selectedExpenseCategoryId = cat.id;
            renderCategoryPills(cat.id, allowUncategorized);
        });
        container.appendChild(btn);
    });

    if (allowUncategorized) {
        const uncatColor = getEffectiveColor('#64748B');
        const uncatStyle = getCategoryEmojiInlineStyle(uncatColor, isInk);
        const uncatBtn = document.createElement('button');
        uncatBtn.type = 'button';
        uncatBtn.className = 'cat-pill-option cat-pill-uncategorized' + (selectedExpenseCategoryId === UNCATEGORIZED_ID ? ' selected' : '');
        uncatBtn.setAttribute('data-cat-id', UNCATEGORIZED_ID);
        uncatBtn.style.setProperty('--cat-color', uncatColor);
        uncatBtn.innerHTML = `<span class="cat-pill-icon" style="${uncatStyle}">${renderCategoryGlyph('icon:tag')}</span><span class="cat-pill-label">${escapeHtml(t('cat_uncategorized_pill'))}</span>`;
        uncatBtn.addEventListener('click', () => {
            selectedExpenseCategoryId = UNCATEGORIZED_ID;
            renderCategoryPills(UNCATEGORIZED_ID, allowUncategorized);
        });
        container.appendChild(uncatBtn);
    }

    renderQuickChipsForCategory(selectedExpenseCategoryId === UNCATEGORIZED_ID ? null : selectedExpenseCategoryId);
}

function renderQuickChipsForCategory(catId) {
    const chipsContainer = document.getElementById('expense-quick-chips');
    if (!chipsContainer) return;
    chipsContainer.innerHTML = '';
    if (!catId) return;

    const counts = {};
    state.transactions
        .filter(tx => tx.categoryId === catId && tx.note && tx.note.trim())
        .forEach(tx => {
            const clean = tx.note.replace(/\s*\(Liquidat:[^)]+\)/g, '').trim();
            if (clean) counts[clean] = (counts[clean] || 0) + 1;
        });

    let topConcepts = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);
    if (topConcepts.length === 0) {
        topConcepts = getDefaultChipsForCategory(catId);
    }

    topConcepts.forEach(word => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'quick-chip';
        chip.textContent = word;
        chip.addEventListener('click', () => {
            document.getElementById('expense-note').value = word;
        });
        chipsContainer.appendChild(chip);
    });
}

function openCategoryDetailModal(catId) {
    activeDetailCategoryId = catId;
    const cat = state.categories.find(c => c.id === catId);
    if (!cat) return;

    const ym = getActiveViewYm();
    const stats = calculateMonthStats(ym);
    const effColor = getEffectiveColor(cat.color);

    document.getElementById('detail-cat-emoji').innerHTML = renderCategoryGlyph(cat.emoji);
    document.getElementById('detail-cat-name').textContent = cat.name;
    document.getElementById('detail-cat-name').style.color = effColor;

    const perSection = document.getElementById('detail-periodic-section');
    const regSection = document.getElementById('detail-regular-movements-section');
    const perList = document.getElementById('detail-periodic-items');
    const searchInp = document.getElementById('detail-tx-search');
    const goalBanner = document.getElementById('detail-goal-spent-banner');

    if (cat.isPeriodicGroup) {
        const sched = getPeriodicScheduleProgress(ym);
        document.getElementById('detail-cat-subtitle').textContent =
            t('detail_periodic_sub', { due: formatMoney(sched.dueAmountToday), of: t('of_label'), total: formatMoney(sched.totalScheduledAmount), pct: sched.pctBySchedule });

        const progTxt = document.getElementById('detail-periodic-progress-text');
        if (progTxt) {
            progTxt.textContent = sched.totalCount === 0
                ? t('detail_periodic_empty_info')
                : t('detail_periodic_active_info', { range: sched.cycleWindow.rangeLabel, due: sched.dueCountToday, total: sched.totalCount, pct: sched.pctBySchedule });
        }

        perSection.classList.remove('hidden');
        if (regSection) regSection.classList.add('hidden');
        renderEditablePeriodicItemsList(perList, () => openCategoryDetailModal(catId));
    } else {
        const alloc = Number(stats.cycle.categoryAllocations[cat.id] || 0);
        const spent = Number(stats.spentByCategory[cat.id] || 0);
        const goalSpent = Number(stats.spentFromGoalsByCategory[cat.id] || 0);
        const savingsSpent = Number((stats.spentFromSavingsByCategory && stats.spentFromSavingsByCategory[cat.id]) || 0);

        document.getElementById('detail-cat-subtitle').textContent =
            `${formatMoney(spent)} ${t('spent_label').toLowerCase()} ${t('detail_spent_month_word')} ${t('of_label')} ${formatMoney(alloc)}`;

        if (goalBanner) {
            const bannerParts = [];
            if (goalSpent > 0) {
                bannerParts.push(`<span class="privacy-sensitive" style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">${svgIcon('target', 'inline-svg-xs')} <span>${t('detail_goal_spent_banner', { amount: escapeHtml(formatMoney(goalSpent)) })}</span></span>`);
            }
            if (savingsSpent > 0) {
                bannerParts.push(`<span class="privacy-sensitive" style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">${svgIcon('wallet', 'inline-svg-xs')} <span>${t('detail_savings_spent_banner', { amount: escapeHtml(formatMoney(savingsSpent)) })}</span></span>`);
            }
            if (bannerParts.length > 0) {
                goalBanner.classList.remove('hidden');
                goalBanner.innerHTML = bannerParts.join('<div style="height:6px;"></div>');
            } else {
                goalBanner.classList.add('hidden');
            }
        }

        perSection.classList.add('hidden');
        if (regSection) regSection.classList.remove('hidden');

        const allCatTxs = state.transactions.filter(tx => tx.ym === ym && tx.categoryId === catId);
        if (searchInp) {
            searchInp.value = '';
            searchInp.classList.toggle('hidden', allCatTxs.length <= 2);
            searchInp.oninput = () => renderCategoryTransactionsList(cat, allCatTxs, searchInp.value);
        }

        renderCategoryTransactionsList(cat, allCatTxs, '');
    }

    document.getElementById('modal-category-detail').classList.remove('hidden');
}

function renderCategoryTransactionsList(cat, allCatTxs, queryText) {
    const txContainer = document.getElementById('detail-cat-transactions');
    txContainer.innerHTML = '';

    const q = (queryText || '').trim().toLowerCase();
    const catTxs = q
        ? allCatTxs.filter(tx => (tx.note || '').toLowerCase().includes(q) || (tx.tag || '').toLowerCase().includes(q) || String(tx.amount).includes(q))
        : allCatTxs;

    if (catTxs.length === 0) {
        txContainer.innerHTML = `
      <div class="empty-state-box">
        ${SVG_ICONS.sparkles}
        <strong>${escapeHtml(q ? t('detail_search_empty_title') : t('empty_cat_title'))}</strong>
        <small>${escapeHtml(q ? t('detail_search_empty_desc') : t('empty_cat_desc'))}</small>
      </div>
    `;
        return;
    }

    catTxs.forEach(tx => {
        const goal = tx.paidFromGoalId ? state.savingsGoals.find(g => g.id === tx.paidFromGoalId) : null;
        const isExtraInc = tx.type === 'extra_income';
        const isFreeSavingsOut = !isExtraInc && !goal && tx.deductSource === 'savings';
        const cleanNote = (tx.note || cat.name).replace(/\s*\(Liquidat:[^)]+\)/g, '').trim();
        const row = document.createElement('div');
        row.className = 'history-item-row';
        const amountColor = isExtraInc
            ? 'var(--sem-green-txt)'
            : (goal ? getEffectiveColor(goal.color) : (isFreeSavingsOut ? 'var(--accent)' : 'var(--sem-red-txt)'));
        row.innerHTML = `
      <div>
        <strong>${escapeHtml(cleanNote)}</strong>
        ${goal ? `<span class="pending-pill-badge" style="display:inline-flex;align-items:center;gap:4px;">${renderCategoryGlyph(goal.emoji, 'inline-svg-xs')} ${escapeHtml(t('goal_badge_prefix', { name: goal.name }))}</span>` : ''}
        ${isFreeSavingsOut ? `<span class="pending-pill-badge" style="display:inline-flex;align-items:center;gap:4px;">${escapeHtml(t('tl_src_savings'))}</span>` : ''}
        ${tx.tag ? `<span class="tag-chip-badge" style="margin-left:4px;">${escapeHtml(tx.tag)}</span>` : ''}
        ${tx.settledAmount > 0 ? `<span class="settled-info-badge privacy-sensitive" style="margin-left:4px;">${escapeHtml(t('settled_badge_prefix', { amount: formatMoney(tx.settledAmount) }))}</span>` : ''}
        ${tx.isSharedPending ? `<span class="shared-pill-badge">${escapeHtml(t('shared_badge'))}</span>` : ''}
        <div class="small-muted" style="font-size:0.74rem;">${escapeHtml(tx.date)} · ${escapeHtml(tx.time || '12:00')}</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        ${tx.isSharedPending ? `<button type="button" class="settle-btn" data-tx-id="${escapeHtml(tx.id)}">${escapeHtml(t('btn_settle_shared'))}</button>` : ''}
        <strong class="privacy-sensitive" style="color:${amountColor}">${isExtraInc ? '+' : '-'}${formatMoney(tx.amount)}</strong>
        ${isExtraInc ? '' : `<button type="button" class="action-icon-btn edit-tx-btn" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>`}
        <button type="button" class="action-icon-btn del-tx-btn" data-tx-id="${escapeHtml(tx.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
      </div>
    `;
        txContainer.appendChild(row);
    });

    txContainer.querySelectorAll('.settle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tx = state.transactions.find(x => x.id === btn.getAttribute('data-tx-id'));
            if (tx) openSettleSharedModal(tx, () => openCategoryDetailModal(cat.id));
        });
    });

    txContainer.querySelectorAll('.edit-tx-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tx = state.transactions.find(x => x.id === btn.getAttribute('data-tx-id'));
            if (tx) {
                document.getElementById('modal-category-detail').classList.add('hidden');
                openExpenseModal(tx.type || 'regular', cat.id, tx, tx.paidFromGoalId || null);
            }
        });
    });

    txContainer.querySelectorAll('.del-tx-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const txId = btn.getAttribute('data-tx-id');
            deleteTransactionById(txId);
            openCategoryDetailModal(cat.id);
        });
    });
}

/* --- 16. PANELL DE CONFIGURACIÓ I PERSONALITZACIÓ --- */
function openSettingsModal(section) {
    closeSideDrawer();
    const modal = document.getElementById('modal-settings-panel');
    const title = document.getElementById('settings-modal-title');
    const body = document.getElementById('settings-modal-content');
    body.innerHTML = '';

    if (section === 'personalization') {
        title.textContent = t('cfg_personalization');
        if (state.user.syncPaletteWithTheme === undefined) state.user.syncPaletteWithTheme = true;
        const allThemes = Object.values(getAllAvailableThemes());

        body.innerHTML = `
    <div class="soft-card" style="padding:14px;margin-bottom:12px;">
      <div class="toggle-row" style="padding-top:0;margin-bottom:8px;border-bottom:1px solid var(--border-soft);">
        <div>
          <strong style="font-size:0.86rem;">${escapeHtml(t('cfg_sync_palette_title'))}</strong>
          <p class="small-muted" style="font-size:0.74rem;">${escapeHtml(t('cfg_sync_palette_desc'))}</p>
        </div>
        <input type="checkbox" id="studio-sync-palette-toggle" class="ios-switch" ${state.user.syncPaletteWithTheme !== false ? 'checked' : ''} />
      </div>

      <strong style="font-size:0.86rem;display:block;margin-bottom:6px;">${escapeHtml(t('cfg_themes_section_title'))}</strong>
      <div class="theme-studio-grid" id="studio-themes-grid">
        ${allThemes.map(th => `
          <button type="button" class="theme-studio-card ${state.user.themeMode === th.id ? 'active' : ''}" data-pick-theme="${escapeHtml(th.id)}">
            <div class="theme-studio-banner" style="background:${th.bannerBg};color:${th.id === 'ink_light' ? '#000' : '#FFF'};">
              ${svgIcon(th.svgIcon)}
              <div class="theme-studio-swatches">
                ${(th.palette || HARMONIC_PALETTES).slice(0, 4).map(c => `<span style="background:${c};"></span>`).join('')}
              </div>
            </div>
            <div class="theme-studio-title">${escapeHtml(t(th.nameKey))}</div>
            <div class="theme-studio-desc">${escapeHtml(t(th.descKey))}</div>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="soft-card" style="padding:14px;">
      <strong style="font-size:0.86rem;display:block;margin-bottom:8px;">${escapeHtml(t('cfg_ambient_section_title'))}</strong>

      <div class="toggle-row" style="padding-top:0;padding-bottom:0;">
        <div>
          <strong style="font-size:0.84rem;">${escapeHtml(t('cfg_ambient_title'))}</strong>
          <p class="small-muted" style="font-size:0.74rem;">${escapeHtml(t('cfg_ambient_desc'))}</p>
        </div>
        <input type="checkbox" id="studio-ambient-toggle" class="ios-switch" ${state.user.ambientEffects !== false ? 'checked' : ''} />
      </div>
    </div>
  `;

        document.getElementById('studio-sync-palette-toggle').addEventListener('change', e => {
            state.user.syncPaletteWithTheme = e.target.checked;
            if (e.target.checked) syncAllColorsWithActiveTheme();
            saveState();
            triggerHaptic(10);
            renderAll();
        });

        body.querySelectorAll('[data-pick-theme]').forEach(card => {
            card.addEventListener('click', () => {
                state.user.themeMode = card.getAttribute('data-pick-theme');
                if (state.user.syncPaletteWithTheme !== false) {
                    syncAllColorsWithActiveTheme();
                }
                saveState();
                triggerHaptic(12);
                renderAll();
                openSettingsModal('personalization');
            });
        });

        document.getElementById('studio-ambient-toggle').addEventListener('change', e => {
            state.user.ambientEffects = e.target.checked;
            saveState();
            applyThemeAndLanguage();
        });
    } else if (section === 'categories') {
        title.textContent = t('cfg_manage_categories');
        const wrap = document.createElement('div');
        wrap.innerHTML = `
      <div class="periodic-explainer-banner" style="margin-bottom:10px;">
        ${t('cfg_cats_banner')}
      </div>
      <div id="cfg-cat-list" class="mini-history-list"></div>

      <div class="periodic-subbox" style="margin-top:14px;">
        <div class="section-header-row" style="margin-bottom:6px;">
          <div class="label-with-help">
            <strong style="font-size:0.84rem;">${escapeHtml(t('cfg_periodic_sub_title'))}</strong>
            <button type="button" class="help-q-btn" data-help="help_periodic_costs" aria-label="${escapeHtml(t('aria_help'))}">?</button>
          </div>
          <button type="button" id="cfg-btn-new-per" class="text-link-btn">${escapeHtml(t('btn_add_short'))}</button>
        </div>
        <div id="cfg-periodic-breakdown-list" class="mini-history-list"></div>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px;">
        <button type="button" id="cfg-btn-new-cat" class="btn-primary-accent full-width">${escapeHtml(t('btn_add_category'))}</button>
      </div>
    `;
        body.appendChild(wrap);
        renderConfigCategoriesList();
    } else if (section === 'budget') {
        title.textContent = t('cfg_monthly_params');
        body.innerHTML = `
      <div class="soft-card" style="padding:14px;margin-bottom:12px;">
        <div class="form-group" style="margin-top:0;">
          <div class="label-with-help">
            <label>${escapeHtml(t('cfg_base_income_label'))}</label>
            <button type="button" class="help-q-btn" data-help="help_base_income" aria-label="${escapeHtml(t('aria_help'))}">?</button>
          </div>
          <input type="number" id="cfg-base-income" class="soft-input" value="${state.user.baseMonthlyIncome}" step="0.01" min="0" />
        </div>
        <div class="two-col-grid">
          <div class="form-group">
            <div class="label-with-help">
              <label>${escapeHtml(t('label_cycle_start_day'))}</label>
              <button type="button" class="help-q-btn" data-help="help_cycle_day" aria-label="${escapeHtml(t('aria_help'))}">?</button>
            </div>
            <input type="number" id="cfg-cycle-day" class="soft-input" value="${state.user.cycleStartDay || 1}" min="1" max="28" />
          </div>
          <div class="form-group">
            <div class="label-with-help">
              <label>${escapeHtml(t('cfg_acc_savings_label'))}</label>
              <button type="button" class="help-q-btn" data-help="help_initial_savings" aria-label="${escapeHtml(t('aria_help'))}">?</button>
            </div>
            <input type="number" id="cfg-acc-savings" class="soft-input" value="${state.user.totalAccumulatedSavings}" step="0.01" min="0" />
          </div>
        </div>
      </div>

      <div class="soft-card" style="padding:14px;margin-bottom:12px;">
        <div class="label-with-help" style="margin-bottom:6px;">
          <strong style="font-size:0.86rem;">${escapeHtml(t('cfg_advisor_window_title'))}</strong>
          <button type="button" class="help-q-btn" data-help="help_advisor" aria-label="${escapeHtml(t('aria_help'))}">?</button>
        </div>
        <p class="small-muted" style="font-size:0.78rem;margin-bottom:8px;">
          ${escapeHtml(t('cfg_advisor_window_desc'))}
        </p>
        <input type="number" id="cfg-advisor-months" class="soft-input" value="${Math.max(3, state.user.advisorMonthsWindow || 3)}" min="3" max="12" />
      </div>

      ${isDeveloperUser() ? `
      <div class="soft-card" style="padding:14px;">
        <div class="toggle-row" style="padding:0;">
          <div>
            <strong style="font-size:0.85rem;">${escapeHtml(t('cfg_test_mode_title'))}</strong>
            <p class="small-muted" style="font-size:0.75rem;">${escapeHtml(t('cfg_test_mode_desc'))}</p>
          </div>
          <input type="checkbox" id="cfg-show-manual-close" class="ios-switch" ${state.user.showManualCloseBtn !== false ? 'checked' : ''} />
        </div>
      </div>` : ''}

      <button type="button" id="cfg-save-budget" class="btn-primary-accent full-width" style="margin-top:16px;">${escapeHtml(t('btn_save_params'))}</button>
    `;
        document.getElementById('cfg-save-budget').addEventListener('click', () => {
            const newAccum = toNonNegNumber(document.getElementById('cfg-acc-savings').value, 0);
            const totalInGoals = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount || 0)), 0);
            if (newAccum < totalInGoals) {
                showSmartAlert("alert", t('cfg_savings_below_goals_title'), t('cfg_savings_below_goals_msg', { goalsTotal: formatMoney(totalInGoals) }));
                return;
            }

            const prevCycleStart = Number(state.user.cycleStartDay || 1);
            const nextCycleStart = parseClampedInt(document.getElementById('cfg-cycle-day').value, 1, 28, 1);

            state.user.baseMonthlyIncome = toNonNegNumber(document.getElementById('cfg-base-income').value, state.user.baseMonthlyIncome);
            state.user.cycleStartDay = nextCycleStart;
            state.user.totalAccumulatedSavings = newAccum;
            state.user.advisorMonthsWindow = parseClampedInt(document.getElementById('cfg-advisor-months').value, 3, 12, 3);
            const manualCloseCb = document.getElementById('cfg-show-manual-close');
            if (manualCloseCb) state.user.showManualCloseBtn = manualCloseCb.checked;

            const curCycle = ensureCurrentMonthCycle(state.currentYearMonth);
            if (curCycle && !curCycle.isClosed) {
                curCycle.baseIncome = state.user.baseMonthlyIncome;
            }

            if (prevCycleStart !== nextCycleStart) {
                const effectiveYm = getEffectiveYearMonthForDate(new Date());
                if (state.currentYearMonth > effectiveYm) {
                    if (!state.monthlyCycles[effectiveYm] || !state.monthlyCycles[effectiveYm].isClosed) {
                        state.currentYearMonth = effectiveYm;
                        viewingYearMonth = effectiveYm;
                        ensureCurrentMonthCycle(effectiveYm).baseIncome = state.user.baseMonthlyIncome;
                    }
                }
                checkAutomaticEventsOnOpen();
            }

            saveState();
            triggerHaptic();
            renderAll();
            modal.classList.add('hidden');
        });
    } else if (section === 'notifs') {
        title.textContent = t('cfg_notifications');
        const notifSupported = typeof window !== 'undefined' && 'Notification' in window;
        const permState = notifSupported ? Notification.permission : 'unsupported';
        const permBadgeText = permState === 'granted'
            ? t('notif_perm_granted_badge')
            : (permState === 'denied' ? t('notif_perm_denied_badge') : (permState === 'default' ? t('notif_perm_default_badge') : t('notif_perm_unsupported_badge')));
        body.innerHTML = `
      <div class="soft-card" style="padding:14px;">
        <div class="toggle-row">
          <div>
            <strong>${escapeHtml(t('cfg_notif_monthly_title'))}</strong>
            <p class="small-muted" style="font-size:0.75rem;">${escapeHtml(t('cfg_notif_monthly_desc'))}</p>
          </div>
          <input type="checkbox" id="cfg-notif-m" class="ios-switch" ${state.notifications.monthlySummary ? 'checked' : ''} />
        </div>
        <div class="toggle-row">
          <div>
            <strong>${escapeHtml(t('cfg_notif_inact_title'))}</strong>
            <p class="small-muted" style="font-size:0.75rem;">${escapeHtml(t('cfg_notif_inact_desc'))}</p>
          </div>
          <input type="checkbox" id="cfg-notif-i" class="ios-switch" ${state.notifications.inactivityReminder ? 'checked' : ''} />
        </div>
        <div class="toggle-row">
          <div>
            <strong>${escapeHtml(t('cfg_notif_budget_title'))}</strong>
            <p class="small-muted" style="font-size:0.75rem;">${escapeHtml(t('cfg_notif_budget_desc'))}</p>
          </div>
          <input type="checkbox" id="cfg-notif-b" class="ios-switch" ${state.notifications.budgetAlerts !== false ? 'checked' : ''} />
        </div>
        <div class="toggle-row" style="border-top:1px solid var(--border-soft);margin-top:6px;padding-top:10px;padding-bottom:0;">
          <div>
            <strong style="font-size:0.84rem;">${escapeHtml(t('notif_perm_status_label'))}</strong>
            <div style="margin-top:4px;"><span id="cfg-notif-perm-badge" class="badge-tag">${escapeHtml(permBadgeText)}</span></div>
          </div>
          ${notifSupported && permState !== 'granted' ? `<button type="button" id="cfg-btn-req-notif-perm" class="btn-secondary-soft" style="padding:8px 12px;font-size:0.78rem;">${escapeHtml(t('btn_activate_device_notif'))}</button>` : ''}
        </div>
      </div>

      <div class="two-col-grid" style="margin-top:10px;">
        <div class="form-group">
          <label>${escapeHtml(t('cfg_notif_days_label'))}</label>
          <input type="number" id="cfg-notif-days" class="soft-input" value="${state.notifications.inactivityDays || 3}" min="1" max="30" />
        </div>
        <div class="form-group">
          <label>${escapeHtml(t('cfg_notif_hour_label'))}</label>
          <input type="time" id="cfg-notif-hour" class="soft-input" value="${escapeHtml(state.notifications.preferredHour || '20:30')}" />
        </div>
      </div>
      <button type="button" id="cfg-save-notifs" class="btn-primary-accent full-width" style="margin-top:16px;">${escapeHtml(t('btn_save_notifs'))}</button>
    `;
        const cfgReqPermBtn = document.getElementById('cfg-btn-req-notif-perm');
        if (cfgReqPermBtn) {
            cfgReqPermBtn.addEventListener('click', () => {
                requestDeviceNotificationPermission(() => openSettingsModal('notifs'));
            });
        }
        document.getElementById('cfg-save-notifs').addEventListener('click', () => {
            state.notifications.monthlySummary = document.getElementById('cfg-notif-m').checked;
            state.notifications.inactivityReminder = document.getElementById('cfg-notif-i').checked;
            state.notifications.budgetAlerts = document.getElementById('cfg-notif-b').checked;
            state.notifications.inactivityDays = parseClampedInt(document.getElementById('cfg-notif-days').value, 1, 30, 3);
            const rawHour = String(document.getElementById('cfg-notif-hour').value || '').trim();
            state.notifications.preferredHour = /^([01]\d|2[0-3]):[0-5]\d$/.test(rawHour) ? rawHour : '20:30';
            saveState();
            schedulePreferredHourCheck();
            triggerHaptic();
            renderAll();
            modal.classList.add('hidden');
        });
    } else if (section === 'bug_report') {
        title.textContent = t('bug_report_title');
        let selectedBugType = 'visual';
        body.innerHTML = `
      <p class="small-muted" style="margin-bottom:12px;">${escapeHtml(t('bug_report_subtitle'))}</p>
      <div class="frosted-group-card" style="padding:14px;margin-bottom:12px;">
        <div class="form-group" style="margin-top:0;">
          <label>${escapeHtml(t('bug_type_label'))}</label>
          <div class="quick-chips-row bug-type-chips" id="bug-type-chips" style="margin-top:6px;">
            <button type="button" class="quick-chip bug-type-chip active" data-bug-type="visual">${escapeHtml(t('bug_type_visual'))}</button>
            <button type="button" class="quick-chip bug-type-chip" data-bug-type="idea">${escapeHtml(t('bug_type_idea'))}</button>
            <button type="button" class="quick-chip bug-type-chip" data-bug-type="calc">${escapeHtml(t('bug_type_calc'))}</button>
            <button type="button" class="quick-chip bug-type-chip" data-bug-type="action">${escapeHtml(t('bug_type_action'))}</button>
            <button type="button" class="quick-chip bug-type-chip" data-bug-type="other">${escapeHtml(t('bug_type_other'))}</button>
          </div>
        </div>
        <div class="form-group" style="margin-top:12px;margin-bottom:0;">
          <label for="bug-report-desc">${escapeHtml(t('bug_desc_label'))}</label>
          <textarea id="bug-report-desc" class="soft-input bug-report-textarea" rows="4" style="resize:vertical;min-height:92px;" placeholder="${escapeHtml(t('bug_desc_ph'))}" required></textarea>
          <p id="bug-report-error" class="field-error-msg hidden">${escapeHtml(t('bug_empty_err'))}</p>
        </div>
      </div>

      <div class="frosted-group-card" style="padding:12px 14px;margin-bottom:14px;">
        <label class="toggle-row" style="padding:0;cursor:pointer;">
          <span class="small-muted" style="font-size:0.78rem;line-height:1.35;">${escapeHtml(t('bug_tech_label'))}</span>
          <input type="checkbox" id="bug-include-tech" class="ios-switch" checked />
        </label>
      </div>

      <div id="bug-report-feedback" class="hidden"></div>
      <button type="button" id="btn-send-bug-report" class="btn-primary-accent btn-liquid-cta full-width">${escapeHtml(t('bug_send_btn'))}</button>
    `;

        const descEl = document.getElementById('bug-report-desc');
        const errEl = document.getElementById('bug-report-error');
        const sendBtn = document.getElementById('btn-send-bug-report');
        const feedbackEl = document.getElementById('bug-report-feedback');

        body.querySelectorAll('#bug-type-chips [data-bug-type]').forEach(chip => {
            chip.addEventListener('click', () => {
                selectedBugType = chip.getAttribute('data-bug-type') || 'other';
                body.querySelectorAll('#bug-type-chips [data-bug-type]').forEach(c => c.classList.toggle('active', c === chip));
                if (descEl) {
                    descEl.placeholder = selectedBugType === 'idea' ? t('bug_desc_idea_ph') : t('bug_desc_ph');
                }
                triggerHaptic(6);
            });
        });

        if (descEl) {
            descEl.addEventListener('input', () => {
                descEl.classList.remove('input-error');
                if (errEl) errEl.classList.add('hidden');
            });
        }

        if (sendBtn) {
            sendBtn.addEventListener('click', async () => {
                const desc = (descEl ? descEl.value : '').trim();
                if (!desc) {
                    if (descEl) {
                        descEl.classList.add('input-error');
                        descEl.focus();
                    }
                    if (errEl) errEl.classList.remove('hidden');
                    triggerHaptic(20);
                    return;
                }

                const includeTech = Boolean(document.getElementById('bug-include-tech')?.checked);
                const payload = {
                    _subject: selectedBugType === 'idea'
                        ? '[Finances & Estalvis] Idea / Millora'
                        : `[Finances & Estalvis] Bug (${selectedBugType})`,
                    _captcha: 'false',
                    _template: 'table',
                    type: selectedBugType,
                    description: desc
                };
                if (includeTech) {
                    payload.theme = state.user.themeMode || 'winter';
                    payload.menuTone = resolveMenuTone();
                    payload.language = state.user.language || 'ca';
                    payload.version = `v${CURRENT_SCHEMA_VERSION}`;
                    payload.viewport = getFormattedDeviceViewport();
                }

                const formattedPlainReport = [
                    `Type: ${selectedBugType}`,
                    `Description: ${desc}`,
                    includeTech ? `Tech: theme=${payload.theme}, menuTone=${payload.menuTone}, lang=${payload.language}, v=${payload.version}, viewport=${payload.viewport}` : ''
                ].filter(Boolean).join('\n');

                const destAddr = ['ripo120206', 'gmail.com'].join('@');

                const renderBugFallbackCard = (noticeText) => {
                    sendBtn.disabled = false;
                    sendBtn.textContent = t('bug_send_btn');
                    if (!feedbackEl) return;
                    feedbackEl.className = 'frosted-group-card bug-report-status-card';
                    feedbackEl.style.padding = '12px 14px';
                    feedbackEl.style.marginBottom = '12px';
                    feedbackEl.innerHTML = `
                      <p class="small-muted" style="margin-bottom:10px;line-height:1.4;">${escapeHtml(noticeText)}</p>
                      <div class="two-col-grid" style="gap:8px;">
                        <button type="button" id="btn-bug-mailto-fallback" class="btn-secondary-soft" style="font-size:0.8rem;padding:9px 10px;">${escapeHtml(t('bug_fallback_mailto'))}</button>
                        <button type="button" id="btn-bug-copy-fallback" class="btn-secondary-soft" style="font-size:0.8rem;padding:9px 10px;">${escapeHtml(t('bug_fallback_copy'))}</button>
                      </div>
                    `;
                    const mailtoBtn = document.getElementById('btn-bug-mailto-fallback');
                    if (mailtoBtn) {
                        mailtoBtn.addEventListener('click', () => {
                            const subj = encodeURIComponent(payload._subject);
                            const mailBody = encodeURIComponent(formattedPlainReport);
                            window.location.href = `mailto:${destAddr}?subject=${subj}&body=${mailBody}`;
                        });
                    }
                    const copyBtn = document.getElementById('btn-bug-copy-fallback');
                    if (copyBtn) {
                        copyBtn.addEventListener('click', async () => {
                            try {
                                if (navigator.clipboard && navigator.clipboard.writeText) {
                                    await navigator.clipboard.writeText(formattedPlainReport);
                                }
                            } catch (_) { }
                            copyBtn.textContent = t('bug_copied_toast');
                            triggerHaptic(10);
                        });
                    }
                };

                if (window.location.protocol === 'file:' && !navigator.onLine) {
                    renderBugFallbackCard(t('bug_offline_msg'));
                    return;
                }

                sendBtn.disabled = true;
                sendBtn.textContent = t('bug_sending_btn');
                if (feedbackEl) feedbackEl.classList.add('hidden');

                const endpoint = 'https://script.google.com/macros/s/AKfycbyvbISpnuoRNPZ9RPEHy6iRm4jOF3_O3IMPV6J3nD7BapgMEZXrupMDL3mPQ6Wnrzpzjw/exec';

                const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const timeoutId = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;

                let isDelivered = false;
                let serverMsg = '';

                try {
                    const res = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: JSON.stringify(payload),
                        redirect: 'follow',
                        signal: ctrl ? ctrl.signal : undefined
                    });
                    const data = await res.json().catch(() => ({}));
                    serverMsg = String((data && (data.error || data.message)) || '');
                    if (res.ok && (data.ok === true || data.success === true || data.success === 'true')) {
                        isDelivered = true;
                    }
                } catch (_) {
                    isDelivered = false;
                } finally {
                    if (timeoutId) clearTimeout(timeoutId);
                }

                if (isDelivered) {
                    triggerHaptic(16);
                    body.innerHTML = `
                      <div class="frosted-group-card bug-report-status-card" style="padding:24px 18px;text-align:center;">
                        <div class="onboarding-hero-icon" style="margin:0 auto 12px auto;">${SVG_ICONS.check}</div>
                        <h3 style="margin-bottom:8px;">${escapeHtml(t('bug_sent_title'))}</h3>
                        <p class="small-muted" style="margin-bottom:16px;">${escapeHtml(t('bug_sent_desc'))}</p>
                        <button type="button" id="btn-bug-sent-close" class="btn-primary-accent full-width">${escapeHtml(t('btn_ok'))}</button>
                      </div>
                    `;
                    const closeDoneBtn = document.getElementById('btn-bug-sent-close');
                    if (closeDoneBtn) closeDoneBtn.addEventListener('click', () => modal.classList.add('hidden'));
                } else {
                    const needsActivation = serverMsg.toLowerCase().includes('activat');
                    renderBugFallbackCard(needsActivation ? t('bug_activation_msg') : t('bug_offline_msg'));
                }
            });
        }
    } else if (section === 'profile') {
        title.textContent = t('cfg_user_only');
        const todayMax = formatLocalIsoDate(new Date());
        body.innerHTML = `
      <div class="soft-card" style="padding:16px;">
        <div class="form-group" style="margin-top:0;">
          <label>${escapeHtml(t('label_firstname'))} <span class="req-star">*</span></label>
          <input type="text" id="cfg-fname" class="soft-input" value="${escapeHtml(state.user.firstName || '')}" required />
        </div>
        <div class="form-group">
          <label>${escapeHtml(t('label_lastname'))} <span class="req-star">*</span></label>
          <input type="text" id="cfg-lname" class="soft-input" value="${escapeHtml(state.user.lastName || '')}" required />
        </div>
        <div class="form-group">
          <label>${escapeHtml(t('label_birthdate'))} <span class="req-star">*</span></label>
          <input type="date" id="cfg-bday" class="soft-input" max="${escapeHtml(todayMax)}" value="${escapeHtml(state.user.birthDate || '')}" required />
          <small class="helper-text">${escapeHtml(t('onb_birthdate_hint'))}</small>
        </div>
        <p id="cfg-profile-error" class="field-error-msg hidden">${escapeHtml(t('err_profile_required'))}</p>
        <button type="button" id="cfg-save-profile" class="btn-primary-accent full-width" style="margin-top:16px;">${escapeHtml(t('btn_save_profile'))}</button>
      </div>
    `;

        document.getElementById('cfg-save-profile').addEventListener('click', () => {
            const fnInp = document.getElementById('cfg-fname');
            const lnInp = document.getElementById('cfg-lname');
            const bdInp = document.getElementById('cfg-bday');
            const errEl = document.getElementById('cfg-profile-error');
            const fn = fnInp.value.trim();
            const ln = lnInp.value.trim();
            const bd = bdInp.value.trim();
            const parsedBd = parseLocalIsoDate(bd);
            const validBd = Boolean(parsedBd && parsedBd.getFullYear() >= 1900 && bd <= formatLocalIsoDate(new Date()));

            fnInp.classList.toggle('input-error', !fn);
            lnInp.classList.toggle('input-error', !ln);
            bdInp.classList.toggle('input-error', !validBd);

            if (!fn || !ln || !validBd) {
                if (errEl) errEl.classList.remove('hidden');
                triggerHaptic(25);
                return;
            }
            if (errEl) errEl.classList.add('hidden');
            state.user.firstName = fn;
            state.user.lastName = ln;
            state.user.birthDate = bd;
            saveState();
            triggerHaptic();
            renderAll();
            modal.classList.add('hidden');
        });
    } else if (section === 'backup') {
        title.textContent = t('cfg_backup_only');
        body.innerHTML = `
      <div class="soft-card" style="padding:16px;">
        <div class="label-with-help" style="margin-bottom:6px;">
          <strong style="font-size:0.9rem;">${escapeHtml(t('cfg_backup_full_title'))}</strong>
          <button type="button" class="help-q-btn" data-help="help_backup" aria-label="${escapeHtml(t('aria_help'))}">?</button>
        </div>
        <p class="small-muted" style="font-size:0.8rem;margin-bottom:12px;">
          ${escapeHtml(t('cfg_backup_full_desc'))}
        </p>
        <div class="two-col-grid" style="margin-bottom:10px;">
          <button type="button" id="cfg-export-json" class="btn-primary-accent">${escapeHtml(t('btn_export_backup'))}</button>
          <button type="button" id="cfg-import-json" class="btn-secondary-soft">${escapeHtml(t('btn_import_backup'))}</button>
        </div>
        <label class="toggle-row" style="padding:10px 0 2px;cursor:pointer;border-top:1px solid var(--border-subtle);margin-top:8px;">
          <span style="font-size:0.8rem;line-height:1.35;">${escapeHtml(t('cfg_backup_reminder_toggle'))}</span>
          <input type="checkbox" id="cfg-backup-reminder-toggle" class="ios-switch" ${state.notifications.backupReminder !== false ? 'checked' : ''} />
        </label>
      </div>

      <div class="soft-card" style="padding:16px;margin-top:12px;">
        <strong style="font-size:0.9rem;display:block;margin-bottom:6px;">${escapeHtml(t('cfg_export_reset_title'))}</strong>
        <p class="small-muted" style="font-size:0.8rem;margin-bottom:12px;">
          ${escapeHtml(t('cfg_export_reset_desc'))}
        </p>
        <div class="two-col-grid">
          <button type="button" id="cfg-export-csv" class="btn-secondary-soft">${escapeHtml(t('btn_export_csv'))}</button>
          <button type="button" id="cfg-reset-app" class="btn-secondary-soft" style="color:var(--sem-red-txt);">${escapeHtml(t('btn_reset_data'))}</button>
        </div>
      </div>
    `;

        document.getElementById('cfg-export-json').addEventListener('click', exportBackupJSON);
        const backupRemToggle = document.getElementById('cfg-backup-reminder-toggle');
        if (backupRemToggle) {
            backupRemToggle.addEventListener('change', () => {
                state.notifications.backupReminder = Boolean(backupRemToggle.checked);
                saveState();
                triggerHaptic(6);
            });
        }
        document.getElementById('cfg-import-json').addEventListener('click', () => {
            const fileInp = document.getElementById('import-backup-input');
            fileInp.value = '';
            fileInp.click();
        });
        document.getElementById('cfg-export-csv').addEventListener('click', exportTransactionsToCSV);

        document.getElementById('cfg-reset-app').addEventListener('click', () => {
            modal.classList.add('hidden');
            showSmartAlert(
                "alert",
                t('reset_confirm_title'),
                t('reset_confirm_msg'),
                `<button type="button" id="btn-confirm-hard-reset" class="btn-secondary-soft full-width" style="color:var(--sem-red-txt);">${escapeHtml(t('btn_confirm_reset'))}</button>`,
                extraBox => {
                    const confirmBtn = extraBox && extraBox.querySelector('#btn-confirm-hard-reset');
                    if (confirmBtn) {
                        confirmBtn.onclick = () => {
                            confirmBtn.disabled = true;
                            const alertModal = document.getElementById('smart-alert-modal');
                            if (alertModal) alertModal.classList.add('hidden');
                            localStorage.removeItem(STORAGE_KEY);
                            localStorage.removeItem('estalvis_app_v3_state');
                            location.reload();
                        };
                    }
                }
            );
        });
    }

    modal.classList.remove('hidden');
}

function exportTransactionsToCSV() {
    const headers = t('csv_headers').split(';');
    const rows = state.transactions.map(tx => {
        const cat = state.categories.find(c => c.id === tx.categoryId);
        const goal = tx.paidFromGoalId ? state.savingsGoals.find(g => g.id === tx.paidFromGoalId) : null;
        const catName = (cat ? cat.name : (tx.type.includes('gift') ? t('tx_sub_gifts') : (tx.type === 'regular' ? t('cat_uncategorized_name') : `${t('tx_sub_specials')} (${t('cat_uncategorized_name')})`))).replace(/"/g, '""');
        const goalName = (goal ? goal.name : '').replace(/"/g, '""');
        const status = tx.isPending ? t('csv_status_pending') : (tx.isSharedPending ? t('csv_status_shared') : t('csv_status_done'));
        const cleanNote = (tx.note || '').replace(/"/g, '""');
        return [tx.date, tx.time || '12:00', tx.ym || '', tx.type, `"${catName}"`, `"${goalName}"`, tx.tag || '', `"${cleanNote}"`, tx.amount, status].join(';');
    });

    const csvContent = "\uFEFF" + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('csv_filename_prefix')}_${state.currentYearMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderConfigCategoriesList() {
    syncPeriodicGroupBudget();
    const list = document.getElementById('cfg-cat-list');
    if (!list) return;
    list.innerHTML = '';

    const sorted = getSortedCategories();
    sorted.forEach(cat => {
        const row = document.createElement('div');
        row.className = 'history-item-row' + (cat.isPeriodicGroup ? '' : ' draggable-cat-item');
        row.setAttribute('data-cat-id', cat.id);
        row.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;flex:1;">
        ${cat.isPeriodicGroup
                ? `<span style="width:30px;text-align:center;font-size:0.75rem;color:var(--text-secondary);">${escapeHtml(t('cfg_cat_fixed_badge'))}</span>`
                : `<span class="drag-handle" title="${escapeHtml(t('drag_title'))}">${SVG_ICONS.drag}</span>`}
        <span style="font-size:1.35rem;display:inline-flex;align-items:center;">${renderCategoryGlyph(cat.emoji)}</span>
        <div>
          <strong style="color:${getEffectiveColor(cat.color)};">${escapeHtml(cat.name)}</strong>
          <div class="small-muted" style="font-size:0.74rem;">
            ${escapeHtml(cat.isPeriodicGroup ? t('cfg_cat_periodic_sub', { amount: '__AMT__' }) : t('cfg_cat_per_month', { amount: '__AMT__' })).replace('__AMT__', `<span class="privacy-sensitive">${escapeHtml(formatMoney(cat.defaultBudget))}</span>`)}
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" class="action-icon-btn edit-cat-btn" data-id="${escapeHtml(cat.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>
        ${!cat.isPeriodicGroup ? `<button type="button" class="action-icon-btn del-cat-btn" data-id="${escapeHtml(cat.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>` : ''}
      </div>
    `;
        list.appendChild(row);
    });

    const perBreakdown = document.getElementById('cfg-periodic-breakdown-list');
    renderEditablePeriodicItemsList(perBreakdown, () => {
        renderConfigCategoriesList();
        renderAll();
    });

    list.querySelectorAll('.edit-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = state.categories.find(x => x.id === btn.getAttribute('data-id'));
            if (cat) openCustomCategoryCreatorModal(cat, () => renderConfigCategoriesList());
        });
    });

    list.querySelectorAll('.del-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            promptSafeDeleteCategory(id, () => renderConfigCategoriesList());
        });
    });

    enableTouchDragAndDrop(list, () => {
        renderConfigCategoriesList();
        renderAll();
    });

    const btnNewCat = document.getElementById('cfg-btn-new-cat');
    if (btnNewCat) btnNewCat.onclick = () => openCustomCategoryCreatorModal(null, () => renderConfigCategoriesList());
    const btnNewPer = document.getElementById('cfg-btn-new-per');
    if (btnNewPer) btnNewPer.onclick = () => openCustomPeriodicCreatorModal(null, () => renderConfigCategoriesList());
}

let smartAlertQueue = [];

function isWrappedModalOpen() {
    const wrapped = document.getElementById('wrapped-modal');
    return Boolean(wrapped && !wrapped.classList.contains('hidden'));
}

function flushNextSmartAlert() {
    const modal = document.getElementById('smart-alert-modal');
    if (!modal || isWrappedModalOpen()) return;
    if (!modal.classList.contains('hidden')) return;
    if (smartAlertQueue.length === 0) return;

    const item = smartAlertQueue.shift();
    const iconBox = document.getElementById('smart-alert-icon');
    if (iconBox) iconBox.innerHTML = SVG_ICONS[item.svgKey] || SVG_ICONS.info;
    document.getElementById('smart-alert-title').textContent = item.title;
    document.getElementById('smart-alert-message').textContent = item.message;
    const extraBox = document.getElementById('smart-alert-extra-actions');
    if (extraBox) {
        extraBox.innerHTML = item.extraActionsHtml || '';
        if (typeof item.onRender === 'function') {
            item.onRender(extraBox);
        }
    }
    modal.classList.remove('hidden');
}

function closeActiveSmartAlertAndFlush(flushNext = true) {
    const modal = document.getElementById('smart-alert-modal');
    if (modal) modal.classList.add('hidden');
    if (flushNext) {
        flushNextSmartAlert();
    }
}

function showSmartAlert(svgKey, title, message, extraActionsHtml = "", onRender = null) {
    smartAlertQueue.push({ svgKey, title, message, extraActionsHtml, onRender });
    flushNextSmartAlert();
}

function requestDeviceNotificationPermission(onDone = null) {
    if (typeof window === 'undefined' || !('Notification' in window)) {
        showSmartAlert("info", t('notif_unsupported_title'), t('notif_unsupported_msg'));
        if (onDone) onDone('unsupported');
        return;
    }
    Notification.requestPermission().then(perm => {
        showSmartAlert(
            perm === 'granted' ? "check" : "bell",
            perm === 'granted' ? t('notif_perm_granted_title') : t('notif_perm_saved_title'),
            perm === 'granted' ? t('notif_perm_granted_msg') : t('notif_perm_saved_msg')
        );
        if (onDone) onDone(perm);
    }).catch(() => {
        if (onDone) onDone('error');
    });
}

function closeSideDrawer() {
    document.getElementById('side-drawer').classList.remove('open');
    document.getElementById('drawer-overlay').classList.add('hidden');
}

/* --- 17. FUNCIONS D'ARRENCADA, LIQUIDACIÓ BIZUM I CONSELLS --- */
function initOnboarding() {
    const onbView = document.getElementById('onboarding-view');
    const appView = document.getElementById('app-view');

    if (state.user.onboardingCompleted) {
        if (onbView) onbView.classList.add('hidden');
        if (appView) appView.classList.remove('hidden');
        checkAutomaticEventsOnOpen();
        renderAll();
        return;
    }

    if (onbView) onbView.classList.remove('hidden');
    if (appView) appView.classList.add('hidden');
    renderOnboardingStep();
}

function renderOnboardingStep() {
    document.querySelectorAll('.onboarding-step').forEach(el => {
        el.classList.toggle('hidden', Number(el.getAttribute('data-step')) !== currentOnboardingStep);
    });

    const progFill = document.getElementById('onboarding-progress-fill');
    if (progFill) progFill.style.width = `${currentOnboardingStep * 20}%`;
    const stepInd = document.getElementById('onboarding-step-indicator');
    if (stepInd) stepInd.textContent = `${currentOnboardingStep} / 5`;

    const prevBtn = document.getElementById('btn-onb-prev');
    const nextBtn = document.getElementById('btn-onb-next');
    if (prevBtn) prevBtn.classList.toggle('hidden', currentOnboardingStep === 1);
    if (nextBtn) nextBtn.textContent = currentOnboardingStep === 5 ? t('btn_finish') : t('btn_next');

    if (currentOnboardingStep === 2) {
        const fnInp = document.getElementById('onb-firstname');
        const lnInp = document.getElementById('onb-lastname');
        const bdInp = document.getElementById('onb-birthdate');
        if (fnInp && !fnInp.value && state.user.firstName) fnInp.value = state.user.firstName;
        if (lnInp && !lnInp.value && state.user.lastName) lnInp.value = state.user.lastName;
        if (bdInp) {
            bdInp.max = formatLocalIsoDate(new Date());
            if (!bdInp.value && state.user.birthDate) bdInp.value = state.user.birthDate;
        }
    } else if (currentOnboardingStep === 3) {
        const incInp = document.getElementById('onb-base-income');
        const cycInp = document.getElementById('onb-cycle-day');
        const savInp = document.getElementById('onb-initial-savings');
        const giftInp = document.getElementById('onb-initial-gifts');
        if (incInp) incInp.value = String(toNonNegNumber(state.user.baseMonthlyIncome, 1000));
        if (cycInp) cycInp.value = String(parseClampedInt(state.user.cycleStartDay, 1, 28, 1));
        if (savInp) savInp.value = String(toNonNegNumber(state.user.totalAccumulatedSavings, 0));
        if (giftInp) giftInp.value = String(toNonNegNumber(state.user.giftWalletBalance, 0));
    } else if (currentOnboardingStep === 4) {
        renderOnboardingCategoriesEditor();
    } else if (currentOnboardingStep === 5) {
        const mEl = document.getElementById('onb-notif-monthly');
        const iEl = document.getElementById('onb-notif-inactivity');
        const bEl = document.getElementById('onb-notif-budget-alerts');
        if (mEl) mEl.checked = state.notifications.monthlySummary !== false;
        if (iEl) iEl.checked = state.notifications.inactivityReminder !== false;
        if (bEl) bEl.checked = state.notifications.budgetAlerts !== false;
        syncOnbNotifChoiceUI();
        updateInstallBannerUI();
    }
}

let onbNotifChoice = isBrowserNotifGranted() ? 'allow' : null;

function syncOnbNotifChoiceUI() {
    const allowBtn = document.getElementById('btn-onb-notif-allow');
    const denyBtn = document.getElementById('btn-onb-notif-deny');
    const errEl = document.getElementById('onb-step5-error');
    if (allowBtn) allowBtn.classList.toggle('active', onbNotifChoice === 'allow');
    if (denyBtn) denyBtn.classList.toggle('active', onbNotifChoice === 'deny');
    if (errEl && (onbNotifChoice === 'allow' || onbNotifChoice === 'deny')) {
        errEl.classList.add('hidden');
    }
}

function syncOnboardingCycleWithUser(ym = state.currentYearMonth) {
    const curCycle = ensureCurrentMonthCycle(ym);
    curCycle.baseIncome = toNonNegNumber(state.user.baseMonthlyIncome, 0);
    const newAllocs = {};
    state.categories.forEach(c => {
        newAllocs[c.id] = toNonNegNumber(c.defaultBudget, 0);
    });
    curCycle.categoryAllocations = newAllocs;
    return curCycle;
}

function renderOnboardingCategoriesEditor() {
    syncPeriodicGroupBudget();
    const incEl = document.getElementById('onb-base-income');
    const rawInc = incEl ? incEl.value : '';
    const baseInc = rawInc !== '' ? toNonNegNumber(rawInc, 0) : toNonNegNumber(state.user.baseMonthlyIncome, 1000);
    state.user.baseMonthlyIncome = baseInc;

    const container = document.getElementById('onb-categories-list');
    if (!container) return;
    container.innerHTML = '';

    const regularCats = getSortedCategories().filter(c => !c.isPeriodicGroup);

    regularCats.forEach(cat => {
        const row = document.createElement('div');
        row.className = 'history-item-row draggable-cat-item';
        row.setAttribute('data-cat-id', cat.id);
        row.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="drag-handle" title="${escapeHtml(t('drag_to_sort_title'))}">${SVG_ICONS.drag}</span>
        <span class="cat-inline-glyph" style="font-size:1.3rem;display:inline-flex;align-items:center;">${renderCategoryGlyph(cat.emoji)}</span>
        <strong>${escapeHtml(cat.name)}</strong>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <input type="number" class="soft-input onb-cat-budget-input" data-cat-id="${escapeHtml(cat.id)}" min="0" step="0.01" value="${toNonNegNumber(cat.defaultBudget, 0)}" style="width:82px;padding:6px 8px;text-align:right;" />
        <span>€</span>
        <button type="button" class="action-icon-btn onb-edit-cat" data-cat-id="${escapeHtml(cat.id)}" title="${escapeHtml(t('btn_edit_title'))}">${SVG_ICONS.edit}</button>
        <button type="button" class="action-icon-btn onb-del-cat" data-cat-id="${escapeHtml(cat.id)}" title="${escapeHtml(t('btn_delete_title'))}">${SVG_ICONS.trash}</button>
      </div>
    `;
        container.appendChild(row);
    });

    const onbPerTotalBadge = document.getElementById('onb-periodic-total-badge');
    if (onbPerTotalBadge) {
        const totalPerAmt = (state.periodicCosts || [])
            .filter(p => p && p.active !== false)
            .reduce((s, p) => s + toNonNegNumber(p.amount, 0), 0);
        onbPerTotalBadge.textContent = formatMoney(totalPerAmt);
    }

    const onbPerList = document.getElementById('onb-periodic-list');
    if (onbPerList) {
        if (!Array.isArray(state.periodicCosts) || state.periodicCosts.length === 0) {
            onbPerList.innerHTML = `<div class="empty-state-box" style="padding:12px;"><small>${escapeHtml(t('onb_periodic_empty'))}</small></div>`;
        } else {
            renderEditablePeriodicItemsList(onbPerList, () => renderOnboardingCategoriesEditor());
        }
    }

    const updateUnallocatedText = () => {
        const totalAlloc = state.categories.reduce((s, c) => s + Number(c.defaultBudget || 0), 0);
        const diff = baseInc - totalAlloc;
        const unallocEl = document.getElementById('onb-unallocated-amount');
        if (unallocEl) {
            unallocEl.textContent = formatMoney(diff);
            unallocEl.style.color = diff < 0 ? 'var(--sem-red-txt)' : 'var(--accent)';
        }
    };
    updateUnallocatedText();

    container.querySelectorAll('.onb-cat-budget-input').forEach(inp => {
        inp.addEventListener('input', e => {
            const cId = e.target.getAttribute('data-cat-id');
            const cat = state.categories.find(c => c.id === cId);
            if (cat && !cat.isPeriodicGroup) {
                const clamped = toNonNegNumber(e.target.value, 0);
                cat.defaultBudget = clamped;
                if (Number(e.target.value) < 0) e.target.value = String(clamped);
                updateUnallocatedText();
            }
        });
    });

    container.querySelectorAll('.onb-edit-cat').forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = state.categories.find(c => c.id === btn.getAttribute('data-cat-id'));
            if (cat) openCustomCategoryCreatorModal(cat, () => renderOnboardingCategoriesEditor());
        });
    });

    container.querySelectorAll('.onb-del-cat').forEach(btn => {
        btn.addEventListener('click', () => {
            const cId = btn.getAttribute('data-cat-id');
            const targetCat = state.categories.find(c => c.id === cId);
            if (!targetCat || targetCat.isPeriodicGroup) return;
            state.categories = state.categories.filter(c => c.id !== cId);
            Object.values(state.monthlyCycles || {}).forEach(cy => {
                if (cy && cy.categoryAllocations) delete cy.categoryAllocations[cId];
            });
            saveState();
            triggerHaptic(8);
            renderOnboardingCategoriesEditor();
        });
    });

    enableTouchDragAndDrop(container, () => renderOnboardingCategoriesEditor());
}

let dragGlobalCleanupBound = false;
const dragContainerControllers = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

function clearAllDraggableItems() {
    document.querySelectorAll('.draggable-cat-item[draggable]').forEach(el => {
        el.removeAttribute('draggable');
    });
}

function enableTouchDragAndDrop(container, onOrderChanged) {
    if (!container) return;
    if (!dragGlobalCleanupBound) {
        dragGlobalCleanupBound = true;
        window.addEventListener('mouseup', clearAllDraggableItems, { passive: true });
        window.addEventListener('pointerup', clearAllDraggableItems, { passive: true });
        window.addEventListener('pointercancel', clearAllDraggableItems, { passive: true });
    }

    let signal;
    if (dragContainerControllers && typeof AbortController !== 'undefined') {
        const prevCtrl = dragContainerControllers.get(container);
        if (prevCtrl) prevCtrl.abort();
        const ctrl = new AbortController();
        dragContainerControllers.set(container, ctrl);
        signal = ctrl.signal;
    }

    let draggedItem = null;

    container.querySelectorAll('.draggable-cat-item').forEach(item => {
        const handle = item.querySelector('.drag-handle') || item;

        const activateDraggable = () => { item.setAttribute('draggable', 'true'); };
        const deactivateDraggable = () => { item.removeAttribute('draggable'); };

        handle.addEventListener('mousedown', activateDraggable, signal ? { signal } : undefined);
        handle.addEventListener('pointerdown', activateDraggable, signal ? { signal } : undefined);

        handle.addEventListener('touchstart', () => {
            draggedItem = item;
            item.classList.add('dragging');
            triggerHaptic(10);
        }, signal ? { passive: true, signal } : { passive: true });

        handle.addEventListener('touchmove', e => {
            if (!draggedItem) return;
            e.preventDefault();
            const touchY = e.touches[0].clientY;
            const siblings = [...container.querySelectorAll('.draggable-cat-item:not(.dragging)')];
            const nextSibling = siblings.find(sib => {
                const rect = sib.getBoundingClientRect();
                return touchY < rect.top + rect.height / 2;
            });
            if (nextSibling) container.insertBefore(draggedItem, nextSibling);
            else container.appendChild(draggedItem);
        }, signal ? { passive: false, signal } : { passive: false });

        const finalizeOrder = () => {
            deactivateDraggable();
            if (!draggedItem) return;
            draggedItem.classList.remove('dragging');
            draggedItem = null;
            const newIds = [...container.querySelectorAll('.draggable-cat-item')].map(el => el.getAttribute('data-cat-id'));
            newIds.forEach((id, idx) => {
                const c = state.categories.find(x => x.id === id);
                if (c && !c.isPeriodicGroup) c.order = idx + 1;
            });
            getSortedCategories();
            saveState();
            if (onOrderChanged) onOrderChanged();
        };

        handle.addEventListener('touchend', finalizeOrder, signal ? { signal } : undefined);
        handle.addEventListener('touchcancel', finalizeOrder, signal ? { signal } : undefined);

        item.addEventListener('dragstart', e => {
            if (e.target && e.target.closest('input, button, select, textarea')) {
                e.preventDefault();
                return;
            }
            draggedItem = item;
            item.classList.add('dragging');
        }, signal ? { signal } : undefined);
        item.addEventListener('dragover', e => {
            e.preventDefault();
            if (!draggedItem || draggedItem === item) return;
            const rect = item.getBoundingClientRect();
            const after = (e.clientY - rect.top) > rect.height / 2;
            container.insertBefore(draggedItem, after ? item.nextSibling : item);
        }, signal ? { signal } : undefined);
        item.addEventListener('dragend', finalizeOrder, signal ? { signal } : undefined);
    });
}

function openCustomCategoryCreatorModal(editCat = null, onComplete = null) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');
    const activePalette = getActiveThemePalette();
    const chosenColor = editCat ? editCat.color : activePalette[state.categories.length % activePalette.length];
    const initialGlyph = editCat ? normalizeCategoryGlyph(editCat.emoji, '🎯') : '🎯';
    let selectedGlyph = initialGlyph;
    let glyphMode = isCategoryIconToken(initialGlyph) ? 'icons' : 'emojis';
    const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';
    const initEffColor = getEffectiveColor(chosenColor);
    const initBudgetVal = editCat ? toNonNegNumber(editCat.defaultBudget, 0) : 80;

    sheet.innerHTML = `
    <div class="sheet-drag-handle" aria-hidden="true"></div>
    <div class="sheet-header">
      <h3>${escapeHtml(editCat ? t('cat_modal_edit_title') : t('cat_modal_new_title'))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>

    <div class="frosted-group-card cat-creator-preview-card" id="cc-preview-card" style="--cat-color:${initEffColor};">
      <div class="cat-creator-preview-badge">
        <div class="cat-emoji cat-creator-preview-emoji" id="cc-preview-emoji" style="${getCategoryEmojiInlineStyle(initEffColor, isInk)}">${renderCategoryGlyph(initialGlyph)}</div>
        <div class="cat-creator-preview-meta">
          <span class="cat-creator-preview-kicker">${escapeHtml(t('cat_preview_label'))}</span>
          <strong class="cat-creator-preview-name" id="cc-preview-name">${escapeHtml((editCat && editCat.name) || t('cat_preview_placeholder'))}</strong>
        </div>
        ${editCat && editCat.isPeriodicGroup ? '' : `<span class="badge-tag nowrap-pill privacy-sensitive" id="cc-preview-budget">${formatMoney(initBudgetVal)}</span>`}
      </div>
    </div>

    <form id="form-custom-cat" novalidate>
      <div class="frosted-group-card cat-creator-group">
        <div class="two-col-grid cat-creator-fields-grid">
          <div class="form-group" style="margin-top:0;">
            <label>${escapeHtml(t('label_cat_name'))}</label>
            <input type="text" id="cc-name" class="soft-input" placeholder="${escapeHtml(t('ph_cat_name'))}" value="${editCat ? escapeHtml(editCat.name) : ''}" required />
          </div>
          ${editCat && editCat.isPeriodicGroup ? '' : `
            <div class="form-group" style="margin-top:0;">
              <label>${escapeHtml(t('label_cat_limit'))}</label>
              <input type="text" id="cc-budget" class="soft-input" inputmode="text" placeholder="100" value="${initBudgetVal}" required />
            </div>
          `}
        </div>

        <div class="glyph-mode-header" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 8px 0;">
          <div class="segmented-control glyph-mode-toggle" id="cc-glyph-mode-toggle" style="flex:1;margin:0;">
            <button type="button" class="seg-btn ${glyphMode === 'icons' ? 'active' : ''}" data-glyph-mode="icons">${escapeHtml(t('glyph_tab_icons'))}</button>
            <button type="button" class="seg-btn ${glyphMode === 'emojis' ? 'active' : ''}" data-glyph-mode="emojis">${escapeHtml(t('glyph_tab_emojis'))}</button>
          </div>
          <input type="text" id="cc-emoji" class="soft-input ${glyphMode === 'icons' ? 'hidden' : ''}" value="${escapeHtml(isCategoryIconToken(initialGlyph) ? '' : initialGlyph)}" placeholder="🎯" style="width:68px;text-align:center;font-size:1.25rem;margin:0;padding:6px 8px;" />
        </div>

        <p id="cc-emoji-error" class="field-error-msg hidden">${escapeHtml(t('err_only_emoji'))}</p>

        <div class="icon-picker-grid glyph-picker-grid ${glyphMode === 'icons' ? '' : 'hidden'}" id="cc-icon-picker">
          ${CATEGORY_ICON_KEYS.map(key => `<button type="button" class="icon-pick-btn glyph-option-btn ${selectedGlyph === 'icon:' + key ? 'active' : ''}" data-icon-key="${key}" title="${key}">${renderCategoryGlyph('icon:' + key)}</button>`).join('')}
        </div>

        <div class="emoji-picker-grid glyph-picker-grid ${glyphMode === 'emojis' ? '' : 'hidden'}" id="cc-emoji-picker">
          ${PRESET_EMOJIS.map(em => `<button type="button" class="emoji-pick-btn glyph-option-btn ${em === selectedGlyph ? 'active' : ''}" data-em="${em}">${em}</button>`).join('')}
        </div>
      </div>

      <div class="frosted-group-card cat-creator-group">
        <div class="form-group" style="margin:0;">
          <label>${escapeHtml(t('label_theme_palette'))}</label>
          <div class="color-swatch-row" id="cc-palette-row">
            ${activePalette.map(hex => `
              <button type="button" class="color-swatch-btn ${hex.toLowerCase() === chosenColor.toLowerCase() ? 'active' : ''}" data-hex="${hex}" style="background:${hex};"></button>
            `).join('')}
            <label class="more-color-label">
              ${escapeHtml(t('btn_more_colors'))}
              <input type="color" id="cc-custom-color" value="${escapeHtml(chosenColor)}" style="display:none;" />
            </label>
          </div>
        </div>
      </div>

      <button type="submit" class="btn-primary-accent btn-liquid-cta full-width" style="margin-top:14px;">${escapeHtml(t('btn_save_cat'))}</button>
    </form>
  `;

    const emojiInp = document.getElementById('cc-emoji');
    const emojiErr = document.getElementById('cc-emoji-error');
    const iconPickerEl = document.getElementById('cc-icon-picker');
    const emojiPickerEl = document.getElementById('cc-emoji-picker');
    const nameInp = document.getElementById('cc-name');
    const budgetInp = document.getElementById('cc-budget');
    const previewCard = document.getElementById('cc-preview-card');
    const previewEmoji = document.getElementById('cc-preview-emoji');
    const previewName = document.getElementById('cc-preview-name');
    const previewBudget = document.getElementById('cc-preview-budget');

    let selectedHex = chosenColor;
    const syncPreview = () => {
        const eff = getEffectiveColor(selectedHex);
        if (previewCard) previewCard.style.setProperty('--cat-color', eff);
        if (previewEmoji) {
            previewEmoji.innerHTML = renderCategoryGlyph(selectedGlyph);
            if (!isInk) {
                previewEmoji.style.backgroundColor = `${eff}1f`;
                previewEmoji.style.color = eff;
            }
        }
        if (previewName && nameInp) {
            previewName.textContent = nameInp.value.trim() || t('cat_preview_placeholder');
        }
        if (previewBudget && budgetInp) {
            const parsed = evaluateMathExpression(budgetInp.value.trim());
            previewBudget.textContent = Number.isFinite(parsed) && parsed >= 0 ? formatMoney(parsed) : formatMoney(0);
        }
    };

    sheet.querySelectorAll('#cc-glyph-mode-toggle [data-glyph-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            glyphMode = btn.getAttribute('data-glyph-mode') === 'icons' ? 'icons' : 'emojis';
            sheet.querySelectorAll('#cc-glyph-mode-toggle [data-glyph-mode]').forEach(b => b.classList.toggle('active', b === btn));
            if (iconPickerEl) iconPickerEl.classList.toggle('hidden', glyphMode !== 'icons');
            if (emojiPickerEl) emojiPickerEl.classList.toggle('hidden', glyphMode !== 'emojis');
            if (emojiInp) emojiInp.classList.toggle('hidden', glyphMode === 'icons');
            if (emojiErr) emojiErr.classList.add('hidden');
            if (glyphMode === 'icons' && !isCategoryIconToken(selectedGlyph)) {
                selectedGlyph = 'icon:shopping_basket';
                sheet.querySelectorAll('.icon-pick-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-icon-key') === 'shopping_basket'));
                syncPreview();
            } else if (glyphMode === 'emojis' && isCategoryIconToken(selectedGlyph)) {
                const em = (emojiInp && isSingleValidEmoji(emojiInp.value.trim())) ? emojiInp.value.trim() : '🎯';
                if (emojiInp) emojiInp.value = em;
                selectedGlyph = em;
                sheet.querySelectorAll('.emoji-pick-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-em') === em));
                syncPreview();
            }
            triggerHaptic(6);
        });
    });

    if (nameInp) {
        nameInp.addEventListener('input', () => {
            nameInp.classList.remove('input-error');
            syncPreview();
        });
    }
    if (budgetInp) {
        budgetInp.addEventListener('input', () => {
            budgetInp.classList.remove('input-error');
            syncPreview();
        });
    }

    emojiInp.addEventListener('input', () => {
        const raw = emojiInp.value.trim();
        if (!raw) {
            emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
            return;
        }
        if (isSingleValidEmoji(raw)) {
            if (emojiInp.value !== raw) emojiInp.value = raw;
            selectedGlyph = raw;
            emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
            syncPreview();
        } else {
            emojiErr.classList.remove('hidden');
            emojiInp.classList.add('input-error');
        }
    });

    sheet.querySelectorAll('.icon-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-icon-key');
            selectedGlyph = `icon:${key}`;
            glyphMode = 'icons';
            sheet.querySelectorAll('.icon-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
            if (emojiErr) emojiErr.classList.add('hidden');
            triggerHaptic(6);
            syncPreview();
        });
    });

    sheet.querySelectorAll('.emoji-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const em = btn.getAttribute('data-em');
            emojiInp.value = em;
            selectedGlyph = em;
            glyphMode = 'emojis';
            sheet.querySelectorAll('.emoji-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
            emojiErr.classList.add('hidden');
            emojiInp.classList.remove('input-error');
            syncPreview();
        });
    });

    sheet.querySelectorAll('.color-swatch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedHex = btn.getAttribute('data-hex');
            sheet.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            syncPreview();
        });
    });

    const colorPicker = document.getElementById('cc-custom-color');
    colorPicker.addEventListener('input', e => {
        selectedHex = e.target.value;
        sheet.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
        syncPreview();
    });

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');

    document.getElementById('form-custom-cat').onsubmit = e => {
        e.preventDefault();
        let validGlyph = '';
        if (glyphMode === 'icons' && isCategoryIconToken(selectedGlyph)) {
            validGlyph = selectedGlyph;
        } else {
            const rawEmoji = emojiInp.value.trim();
            if (!isSingleValidEmoji(rawEmoji)) {
                emojiErr.classList.remove('hidden');
                emojiInp.classList.add('input-error');
                emojiInp.focus();
                return;
            }
            validGlyph = rawEmoji;
        }
        const name = nameInp ? nameInp.value.trim() : '';
        if (!name) {
            if (nameInp) {
                nameInp.classList.add('input-error');
                nameInp.focus();
            }
            return;
        }
        let parsedBudget = editCat ? editCat.defaultBudget : 0;
        if (budgetInp) {
            const rawBudget = budgetInp.value.trim();
            parsedBudget = evaluateMathExpression(rawBudget);
            if (rawBudget === '' || !Number.isFinite(parsedBudget) || parsedBudget < 0) {
                budgetInp.classList.add('input-error');
                budgetInp.focus();
                return;
            }
        }
        const budget = budgetInp ? Math.max(0, parsedBudget) : (editCat ? editCat.defaultBudget : 0);

        if (editCat) {
            editCat.name = name;
            editCat.emoji = validGlyph;
            editCat.color = selectedHex;
            if (!editCat.isPeriodicGroup) {
                editCat.defaultBudget = budget;
                if (state.monthlyCycles[state.currentYearMonth]) {
                    state.monthlyCycles[state.currentYearMonth].categoryAllocations[editCat.id] = budget;
                }
            }
        } else {
            const regCount = state.categories.filter(c => !c.isPeriodicGroup).length;
            const newCat = {
                id: 'cat_' + Date.now(),
                name,
                emoji: validGlyph,
                color: selectedHex,
                order: regCount + 1,
                defaultBudget: budget,
                isPeriodicGroup: false
            };
            state.categories.push(newCat);
            getSortedCategories();
            if (state.monthlyCycles[state.currentYearMonth]) {
                state.monthlyCycles[state.currentYearMonth].categoryAllocations[newCat.id] = budget;
            }
        }

        saveState();
        triggerHaptic();
        modal.classList.add('hidden');
        if (onComplete) onComplete();
        renderAll();
    };

    modal.classList.remove('hidden');
}

function openCustomPeriodicCreatorModal(editPer = null, onComplete = null) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');

    sheet.innerHTML = `
    <div class="sheet-header">
      <h3>${escapeHtml(editPer ? t('per_modal_edit_title') : t('per_modal_new_title'))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <p class="small-muted" style="margin-bottom:12px;">${escapeHtml(t('per_modal_desc'))}</p>
    <form id="form-custom-per">
      <div class="form-group">
        <label>${escapeHtml(t('label_per_name'))}</label>
        <input type="text" id="cp-name" class="soft-input" placeholder="${escapeHtml(t('ph_per_name'))}" value="${editPer ? escapeHtml(editPer.name) : ''}" required />
      </div>
      <div style="display:flex;gap:10px;">
        <div class="form-group" style="flex:1;">
          <label>${escapeHtml(t('label_per_amount'))}</label>
          <input type="text" id="cp-amount" class="soft-input" inputmode="text" placeholder="25.00" value="${editPer ? editPer.amount : ''}" required />
        </div>
        <div class="form-group" style="width:135px;">
          <label>${escapeHtml(t('label_per_day'))}</label>
          <input type="number" id="cp-day" class="soft-input" min="1" max="31" value="${editPer ? editPer.billingDay : 5}" required />
        </div>
      </div>
      <button type="submit" class="btn-primary-accent full-width" style="margin-top:18px;">${escapeHtml(t('btn_save_per'))}</button>
    </form>
  `;

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');

    document.getElementById('form-custom-per').onsubmit = e => {
        e.preventDefault();
        const name = document.getElementById('cp-name').value.trim();
        const parsedAmount = evaluateMathExpression(document.getElementById('cp-amount').value);
        const amount = Number.isFinite(parsedAmount) ? parsedAmount : 0;
        const billingDay = parseClampedInt(document.getElementById('cp-day').value, 1, 31, 1);
        if (!name || amount <= 0) return;

        if (editPer) {
            editPer.name = name;
            editPer.amount = amount;
            editPer.billingDay = billingDay;

            const newOccDate = getBillingOccurrenceDateInCycle(state.currentYearMonth, billingDay);
            const occStr = formatLocalIsoDate(newOccDate).slice(5).split('-').reverse().join('/');
            const existingTx = state.transactions.find(
                tx => tx.ym === state.currentYearMonth && (tx.periodicCostId === editPer.id || String(tx.id).endsWith('_' + editPer.id))
            );
            if (existingTx) {
                existingTx.amount = amount;
                existingTx.date = formatLocalIsoDate(newOccDate);
                existingTx.note = `${name} (${t('per_day_label', { day: billingDay, occ: occStr, status: t('per_badge_charged') }).split(' · ')[0]})`;
            }
        } else {
            state.periodicCosts.push({
                id: 'per_' + Date.now(),
                name,
                amount,
                billingDay,
                active: true
            });
        }

        syncPeriodicGroupBudget();
        saveState();
        checkAutomaticEventsOnOpen();
        triggerHaptic();
        modal.classList.add('hidden');
        if (onComplete) onComplete();
        renderAll();
    };

    modal.classList.remove('hidden');
}

function openSettleSharedModal(tx, onComplete = null) {
    const modal = document.getElementById('modal-custom-creator');
    const sheet = document.getElementById('custom-creator-sheet');

    const cleanBaseNote = (tx.note || t('tx_fallback_name')).replace(/\s*\(Liquidat:[^)]+\)/g, '').trim();
    const initialTotal = Number(tx.originalAmount || (Number(tx.amount) + Number(tx.settledAmount || 0)));
    const alreadySettled = Number(tx.settledAmount || 0);
    const suggestedReturn = Number((Number(tx.amount) / 2).toFixed(2));

    sheet.innerHTML = `
    <div class="sheet-header">
      <h3>${escapeHtml(t('settle_modal_title'))}</h3>
      <button type="button" class="icon-btn" id="close-custom-creator">${SVG_ICONS.close}</button>
    </div>
    <p class="small-muted" style="margin-bottom:12px;">
      ${escapeHtml(t('settle_movement_label'))} <strong>${escapeHtml(cleanBaseNote)}</strong> (${escapeHtml(tx.date)})<br/>
      ${escapeHtml(t('settle_pending_label'))} <strong class="privacy-sensitive">${formatMoney(tx.amount)}</strong>
      ${alreadySettled > 0 ? `<br/>${escapeHtml(t('settle_already_label'))} <strong class="privacy-sensitive">-${formatMoney(alreadySettled)}</strong> (${escapeHtml(t('settle_initial_label'))} <span class="privacy-sensitive">${formatMoney(initialTotal)}</span>)` : ''}
    </p>
    <form id="form-settle-shared">
      <div class="form-group">
        <label>${escapeHtml(t('settle_returned_label'))}</label>
        <input type="text" id="settle-returned-amt" class="soft-input" inputmode="text" value="${suggestedReturn}" required />
        <p id="settle-amt-error" class="field-error-msg hidden">${escapeHtml(t('err_invalid_nonneg_expr'))}</p>
      </div>
      <div class="form-group">
        <label class="shared-toggle-box">
          <span>${escapeHtml(t('settle_keep_pending_label'))}</span>
          <input type="checkbox" id="settle-keep-pending" class="ios-switch" />
        </label>
      </div>
      <button type="submit" class="btn-primary-accent full-width" style="margin-top:16px;">${escapeHtml(t('btn_confirm_settle'))}</button>
    </form>
  `;

    document.getElementById('close-custom-creator').onclick = () => modal.classList.add('hidden');
    const retInp = document.getElementById('settle-returned-amt');
    const retErr = document.getElementById('settle-amt-error');
    if (retInp) {
        retInp.addEventListener('input', () => {
            retInp.classList.remove('input-error');
            if (retErr) retErr.classList.add('hidden');
        });
    }

    document.getElementById('form-settle-shared').onsubmit = e => {
        e.preventDefault();
        const txCycleClosed = isCycleClosed(tx.ym);
        if (txCycleClosed && !tx.isSharedPending) {
            modal.classList.add('hidden');
            showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
            return;
        }
        const rawRetVal = (retInp ? retInp.value : '').trim();
        const parsedRet = evaluateMathExpression(rawRetVal);
        if (!rawRetVal || !Number.isFinite(parsedRet) || parsedRet < 0) {
            if (retErr) retErr.classList.remove('hidden');
            if (retInp) {
                retInp.classList.add('input-error');
                retInp.focus();
            }
            showSmartAlert("alert", t('exp_invalid_amount_title'), t('err_invalid_nonneg_expr'));
            return;
        }
        const returned = Math.min(Number(tx.amount), Math.max(0, Number.isFinite(parsedRet) ? parsedRet : 0));
        const keepPending = document.getElementById('settle-keep-pending').checked;

        tx.originalAmount = initialTotal;
        tx.settledAmount = Number((alreadySettled + returned).toFixed(2));
        tx.amount = Number(Math.max(0, Number(tx.amount) - returned).toFixed(2));
        tx.note = cleanBaseNote;
        tx.isSharedPending = keepPending && tx.amount > 0;

        if (returned > 0 && !tx.isPending) {
            if (tx.paidFromGoalId) {
                const g = state.savingsGoals.find(x => x.id === tx.paidFromGoalId);
                if (g) g.savedAmount = Number((Number(g.savedAmount || 0) + returned).toFixed(2));
                state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + returned).toFixed(2));
            } else if (tx.deductSource === 'savings' || txCycleClosed) {
                state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + returned).toFixed(2));
            }
        }

        markUserActivityNow();
        saveState();
        triggerHaptic(20);
        modal.classList.add('hidden');
        if (onComplete) onComplete();
        renderAll();
    };

    modal.classList.remove('hidden');
}

function launchMonthlyWrappedModal(closedYm, savedAmount, stats) {
    let bestCat = null;
    let bestSavedRatio = -1;

    getSortedCategories().filter(c => !c.isPeriodicGroup).forEach(cat => {
        const alloc = Number(stats.cycle.categoryAllocations[cat.id] || 0);
        const spent = Number(stats.spentByCategory[cat.id] || 0);
        if (alloc > 0) {
            const savedRatio = (alloc - spent) / alloc;
            if (savedRatio > bestSavedRatio) {
                bestSavedRatio = savedRatio;
                bestCat = cat;
            }
        }
    });

    const modal = document.getElementById('wrapped-modal');
    document.getElementById('wrapped-month-badge').textContent = t('wrapped_month_badge_fmt', { month: formatMonthTitle(closedYm).toUpperCase() });
    document.getElementById('wrapped-saved-amount').textContent = `+${formatMoney(savedAmount)}`;

    const totalSpentEl = document.getElementById('wrapped-total-spent-val');
    if (totalSpentEl) {
        totalSpentEl.textContent = formatMoney(stats ? Number(stats.totalSpentMonth || 0) : 0);
    }
    const savingsRateEl = document.getElementById('wrapped-savings-rate-val');
    if (savingsRateEl) {
        const budgetBase = stats ? Number(stats.totalMonthBudget || 0) : 0;
        const ratePct = budgetBase > 0 ? Math.max(0, Math.min(100, Math.round((Number(savedAmount || 0) / budgetBase) * 100))) : 0;
        savingsRateEl.textContent = `${ratePct}%`;
    }

    const closedCycleObj = state.monthlyCycles[closedYm];
    const wrapDistBox = document.getElementById('wrapped-goals-distribution');
    if (wrapDistBox) {
        const dists = (closedCycleObj && closedCycleObj.goalDistributions) || [];
        if (dists.length > 0) {
            wrapDistBox.classList.remove('hidden');
            wrapDistBox.innerHTML = `
              <span class="wrapped-highlight-label">${escapeHtml(t('wrapped_goals_dist_title'))}</span>
              ${dists.map(d => `<div class="privacy-sensitive" style="font-size:0.85rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:5px;">${renderCategoryGlyph(d.emoji, 'inline-svg-xs')} ${escapeHtml(d.name)}: +${formatMoney(d.added)}</div>`).join('')}
            `;
        } else {
            wrapDistBox.classList.add('hidden');
            wrapDistBox.innerHTML = '';
        }
    }

    const bestBox = document.getElementById('wrapped-best-cat-box');
    if (bestCat) {
        bestBox.classList.remove('hidden');
        const bestNameEl = document.getElementById('wrapped-best-cat-name');
        if (bestNameEl) {
            bestNameEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${renderCategoryGlyph(bestCat.emoji, 'inline-svg-xs')} ${escapeHtml(bestCat.name)}</span>`;
        }
    } else {
        bestBox.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    triggerHaptic([30, 50, 40]);

    document.getElementById('btn-close-wrapped').onclick = () => {
        modal.classList.add('hidden');
        flushNextSmartAlert();
    };
}

function computeStatisticalAdviceEngine() {
    const minRequiredMonths = 3;
    const windowMonths = Math.max(minRequiredMonths, Number(state.user.advisorMonthsWindow || 3));

    const allCycleKeys = Object.keys(state.monthlyCycles).sort();
    const completedOrHistoricalKeys = allCycleKeys.filter(ym => {
        const cy = state.monthlyCycles[ym];
        return (cy && cy.isClosed) || ym < state.currentYearMonth;
    });

    const evaluatedCount = completedOrHistoricalKeys.length;
    if (evaluatedCount < minRequiredMonths) {
        return {
            isUnlocked: false,
            evaluatedCount,
            minRequiredMonths,
            windowMonths,
            items: []
        };
    }

    const targetMonths = completedOrHistoricalKeys.slice(-windowMonths);
    const items = [];

    getSortedCategories().filter(c => !c.isPeriodicGroup).forEach(cat => {
        const budget = Number(cat.defaultBudget || 0);
        const series = targetMonths.map(ym => {
            const st = calculateMonthStats(ym);
            return Number(st.spentByCategory[cat.id] || 0);
        });

        const n = series.length;
        const sum = series.reduce((a, b) => a + b, 0);
        const mean = sum / n;
        const minVal = Math.min(...series);
        const maxVal = Math.max(...series);
        const range = maxVal - minVal;

        const variance = series.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / n;
        const stdDev = Math.sqrt(variance);
        const cv = mean > 0 ? stdDev / mean : 0;
        const relRange = Math.max(mean, budget, 1) > 0 ? range / Math.max(mean, budget, 1) : 0;

        let consecutiveOver = 0;
        for (let i = series.length - 1; i >= 0; i--) {
            if (series[i] > budget) consecutiveOver++;
            else break;
        }
        const totalOverCount = series.filter(v => v > budget).length;
        const isHighDispersion = (cv >= 0.22 && range >= 20) || (relRange >= 0.40 && range >= 25);
        const historyText = series.map(v => formatMoney(v)).join(' · ');

        if (consecutiveOver >= 2 || (mean > budget * 1.08 && totalOverCount >= 2) || (budget === 0 && mean > 0)) {
            let suggestedUp = Math.max(10, Math.ceil(mean / 5) * 5);
            if (suggestedUp <= budget) suggestedUp = Math.ceil((budget + 5) / 5) * 5;
            const whenTxt = consecutiveOver >= 2
                ? t('adv_reason_over_consec', { count: consecutiveOver })
                : t('adv_reason_over_total', { count: totalOverCount, n });
            items.push({
                priority: 1,
                semaphore: 'sem-red',
                badgeText: t('adv_badge_over'),
                cat,
                mean,
                minVal,
                maxVal,
                range,
                budget,
                historyText,
                reason: t('adv_reason_over', { budget: formatMoney(budget), when: whenTxt, history: historyText, mean: formatMoney(mean) }),
                suggestedLimit: suggestedUp > budget ? suggestedUp : null,
                actionLabel: t('adv_action_up', { limit: formatMoney(suggestedUp) })
            });
        } else if (isHighDispersion) {
            items.push({
                priority: 1,
                semaphore: 'sem-red',
                badgeText: t('adv_badge_irregular'),
                cat,
                mean,
                minVal,
                maxVal,
                range,
                budget,
                historyText,
                reason: t('adv_reason_irregular', { mean: formatMoney(mean), budget: formatMoney(budget), history: historyText, range: formatMoney(range) }),
                suggestedLimit: null,
                actionLabel: null
            });
        } else if (budget > 0 && (mean === 0 || (mean <= budget * 0.80 && (budget - mean) >= 8))) {
            let suggestedDown = mean === 0 ? 0 : Math.round(mean / 5) * 5;
            if (mean > 0 && suggestedDown === 0 && budget > 5) suggestedDown = 5;
            if (suggestedDown >= budget) suggestedDown = Math.max(0, Math.floor((budget - 1) / 5) * 5);
            const monthlyExtraSave = Math.max(0, budget - suggestedDown);
            items.push({
                priority: 2,
                semaphore: 'sem-amber',
                badgeText: t('adv_badge_down'),
                cat,
                mean,
                minVal,
                maxVal,
                range,
                budget,
                historyText,
                reason: t('adv_reason_down', { n, history: historyText, mean: formatMoney(mean), budget: formatMoney(budget), limit: formatMoney(suggestedDown), save: formatMoney(monthlyExtraSave) }),
                suggestedLimit: suggestedDown < budget ? suggestedDown : null,
                actionLabel: t('adv_action_down', { limit: formatMoney(suggestedDown) })
            });
        } else {
            items.push({
                priority: 3,
                semaphore: 'sem-green',
                badgeText: t('adv_badge_ok'),
                cat,
                mean,
                minVal,
                maxVal,
                range,
                budget,
                historyText,
                reason: t('adv_reason_ok', { n, mean: formatMoney(mean), history: historyText, budget: formatMoney(budget) }),
                suggestedLimit: null,
                actionLabel: null
            });
        }
    });

    items.sort((a, b) => a.priority - b.priority);

    return {
        isUnlocked: true,
        evaluatedCount,
        minRequiredMonths,
        windowMonths,
        targetMonths,
        items
    };
}

function computeSpendingPatterns(report) {
    const patterns = [];
    const activeYm = getActiveViewYm();
    const allCompletedYms = Object.keys(state.monthlyCycles || {})
        .filter(ym => {
            const cy = state.monthlyCycles[ym];
            return (cy && cy.isClosed) || ym < state.currentYearMonth;
        })
        .sort();
    const patternHistoryYms = allCompletedYms.slice(-6);
    const targetYms = Array.from(new Set([...patternHistoryYms, ...(report && report.targetMonths ? report.targetMonths : []), activeYm]));
    const perCat = state.categories.find(c => c.isPeriodicGroup);
    const perCatId = perCat ? perCat.id : null;

    const recentRegularTxs = state.transactions.filter(tx =>
        !tx.isPending &&
        tx.type === 'regular' &&
        !tx.paidFromGoalId &&
        tx.categoryId !== perCatId &&
        targetYms.includes(tx.ym)
    );

    // 1. Costos formiga (actionable alert: >= 5 small tx <= 10€ summing >= 35€ in active or most recent month)
    const checkAntYms = [activeYm, ...(report && report.targetMonths ? [...report.targetMonths].reverse() : [])];
    for (const ymCheck of checkAntYms) {
        const smallTxs = recentRegularTxs.filter(tx => tx.ym === ymCheck && Number(tx.amount || 0) > 0 && Number(tx.amount || 0) <= 10);
        const smallSum = smallTxs.reduce((s, tx) => s + Number(tx.amount || 0), 0);
        if (smallTxs.length >= 5 && smallSum >= 35) {
            patterns.push({
                id: 'ant_expenses',
                kind: 'alert',
                badge: t('adv_pat_badge_alert'),
                title: t('adv_pat_ant_title'),
                desc: t('adv_pat_ant_desc', { count: smallTxs.length, total: formatMoney(smallSum) })
            });
            break;
        }
    }

    // 2. Despesa irregular / per temporades (calm info — e.g. clothing/seasonal high variance, NO alarm!)
    if (report && Array.isArray(report.items)) {
        const seasonalItem = report.items.find(it =>
            it.mean > 0 &&
            it.maxVal >= it.mean * 2.0 &&
            (it.maxVal - it.minVal) >= 40 &&
            it.minVal <= it.mean * 0.5
        );
        if (seasonalItem) {
            patterns.push({
                id: 'seasonal_lumpy',
                kind: 'info',
                badge: t('adv_pat_badge_info'),
                title: t('adv_pat_seasonal_title', { cat: seasonalItem.cat.name }),
                desc: t('adv_pat_seasonal_desc', {
                    max: formatMoney(seasonalItem.maxVal),
                    min: formatMoney(seasonalItem.minVal),
                    mean: formatMoney(seasonalItem.mean)
                })
            });
        }
    }

    // 3. Patró de cap de setmana (calm info ONLY, NO alarm — >= 60% Fri–Sun)
    if (recentRegularTxs.length >= 4) {
        let totalAmt = 0;
        let weekendAmt = 0;
        recentRegularTxs.forEach(tx => {
            const dt = parseLocalIsoDate(tx.date);
            if (!dt) return;
            const amt = Number(tx.amount || 0);
            totalAmt += amt;
            const dow = dt.getDay(); // 0=Sun, 5=Fri, 6=Sat
            if (dow === 0 || dow === 5 || dow === 6) weekendAmt += amt;
        });
        const wkPct = totalAmt > 0 ? Math.round((weekendAmt / totalAmt) * 100) : 0;
        if (wkPct >= 60) {
            patterns.push({
                id: 'weekend_pattern',
                kind: 'info',
                badge: t('adv_pat_badge_info'),
                title: t('adv_pat_weekend_title'),
                desc: t('adv_pat_weekend_desc', { pct: wkPct })
            });
        }
    }

    // 4. Concentració d'inici de cicle (> 55% spent in first 10 days of cycle)
    const activeRegularTxs = recentRegularTxs.filter(tx => tx.ym === activeYm);
    const cyclePoolYm = activeRegularTxs.length >= 3 ? activeYm : (report && report.targetMonths && report.targetMonths.length ? report.targetMonths[report.targetMonths.length - 1] : activeYm);
    const cycleTxs = recentRegularTxs.filter(tx => tx.ym === cyclePoolYm);
    if (cycleTxs.length >= 3) {
        const win = getCycleWindowForYm(cyclePoolYm);
        let totalC = 0;
        let first10C = 0;
        cycleTxs.forEach(tx => {
            const dt = parseLocalIsoDate(tx.date);
            if (!dt) return;
            const amt = Number(tx.amount || 0);
            totalC += amt;
            const diffDays = Math.floor((dt - win.startDate) / (1000 * 60 * 60 * 24));
            if (diffDays >= 0 && diffDays < 10) first10C += amt;
        });
        const earlyPct = totalC > 0 ? Math.round((first10C / totalC) * 100) : 0;
        if (earlyPct > 55) {
            patterns.push({
                id: 'early_cycle',
                kind: 'alert',
                badge: t('adv_pat_badge_alert'),
                title: t('adv_pat_early_title'),
                desc: t('adv_pat_early_desc', { pct: earlyPct })
            });
        }
    }

    // 5. Pes dels costos fixos / periòdics (% of base income)
    const activePeriodicSum = (state.periodicCosts || [])
        .filter(p => p && p.active !== false)
        .reduce((s, p) => s + Number(p.amount || 0), 0);
    const baseInc = Number(state.user && state.user.baseMonthlyIncome || 0);
    if (activePeriodicSum > 0 && baseInc > 0) {
        const fixPct = Math.round((activePeriodicSum / baseInc) * 100);
        patterns.push({
            id: 'fixed_weight',
            kind: fixPct > 55 ? 'alert' : 'info',
            badge: fixPct > 55 ? t('adv_pat_badge_alert') : t('adv_pat_badge_info'),
            title: t('adv_pat_fixed_title'),
            desc: t('adv_pat_fixed_desc', { pct: fixPct, amount: formatMoney(activePeriodicSum) })
        });
    }

    // 6. Ratxa d'estabilitat / estalvi (consecutive positive closed months)
    const closedYms = Object.keys(state.monthlyCycles || {})
        .filter(ym => state.monthlyCycles[ym] && state.monthlyCycles[ym].isClosed)
        .sort()
        .reverse();
    let streak = 0;
    for (const ym of closedYms) {
        if (Number(state.monthlyCycles[ym].finalSaved || 0) > 0) streak += 1;
        else break;
    }
    if (streak >= 2) {
        patterns.push({
            id: 'savings_streak',
            kind: 'info',
            badge: t('adv_pat_badge_positive'),
            title: t('adv_pat_streak_title'),
            desc: t('adv_pat_streak_desc', { months: streak })
        });
    }

    // 7. Tendència a l'alça (Upward drift over last 3+ closed months up to 6-month baseline)
    if (patternHistoryYms.length >= 3) {
        const driftWindow = patternHistoryYms.slice(-3);
        const driftCat = getSortedCategories().filter(c => !c.isPeriodicGroup).find(cat => {
            const vals = driftWindow.map(ym => Number(calculateMonthStats(ym).spentByCategory[cat.id] || 0));
            return vals[0] > 0 && vals[1] > vals[0] && vals[2] > vals[1] && vals[2] >= vals[0] * 1.25 && (vals[2] - vals[0]) >= 25;
        });
        if (driftCat) {
            const vals = driftWindow.map(ym => Number(calculateMonthStats(ym).spentByCategory[driftCat.id] || 0));
            patterns.push({
                id: `upward_drift_${driftCat.id}`,
                kind: 'alert',
                badge: t('adv_pat_badge_alert'),
                title: t('adv_pat_drift_title', { cat: driftCat.name }),
                desc: t('adv_pat_drift_desc', {
                    months: driftWindow.length,
                    first: formatMoney(vals[0]),
                    last: formatMoney(vals[vals.length - 1])
                })
            });
        }
    }

    // 8. Compra puntual destacada (Single big purchase outlier — calm reassurance vs daily habit)
    const outlierPoolYm = activeRegularTxs.length >= 2 ? activeYm : (patternHistoryYms.length ? patternHistoryYms[patternHistoryYms.length - 1] : activeYm);
    const outlierTxs = recentRegularTxs.filter(tx => tx.ym === outlierPoolYm && Number(tx.amount || 0) >= 40);
    if (outlierTxs.length > 0) {
        const byCat = {};
        recentRegularTxs.filter(tx => tx.ym === outlierPoolYm).forEach(tx => {
            const cid = tx.categoryId || UNCATEGORIZED_ID;
            byCat[cid] = (byCat[cid] || 0) + Number(tx.amount || 0);
        });
        const standoutTx = outlierTxs.find(tx => {
            const cid = tx.categoryId || UNCATEGORIZED_ID;
            const catTot = byCat[cid] || 0;
            return catTot > Number(tx.amount) && (Number(tx.amount) / catTot) >= 0.45;
        });
        if (standoutTx) {
            const cid = standoutTx.categoryId || UNCATEGORIZED_ID;
            const catObj = getCategoryById(cid);
            const pct = Math.round((Number(standoutTx.amount) / byCat[cid]) * 100);
            patterns.push({
                id: `single_outlier_${cid}`,
                kind: 'info',
                badge: t('adv_pat_badge_info'),
                title: t('adv_pat_outlier_title', { cat: catObj.name }),
                desc: t('adv_pat_outlier_desc', {
                    amount: formatMoney(Number(standoutTx.amount)),
                    pct,
                    cat: catObj.name
                })
            });
        }
    }

    patterns._windowCount = Math.max(report && report.targetMonths ? report.targetMonths.length : 3, patternHistoryYms.length);
    return patterns;
}

function buildAdvisorGoalProjection() {
    const activeGoals = (state.savingsGoals || []).filter(g => Number(g.targetAmount || 0) > Number(g.savedAmount || 0));
    if (!activeGoals.length) return null;
    const goal = activeGoals[0];
    const remaining = Math.max(0, Number(goal.targetAmount || 0) - Number(goal.savedAmount || 0));
    if (remaining <= 0) return null;
    const extraPerMonth = 20;
    const monthsEarlier = Math.max(1, Math.min(3, Math.round((extraPerMonth * 3) / Math.max(30, remaining * 0.25))));
    return {
        goal,
        text: t('adv_goal_proj_text', {
            extra: formatMoney(extraPerMonth),
            goal: goal.name,
            months: monthsEarlier
        })
    };
}

function renderAdvisorTab() {
    const container = document.getElementById('advisor-tab-content');
    const navDot = document.getElementById('nav-advisor-dot');
    const advMonthEl = document.getElementById('advisor-month-label');
    if (advMonthEl) advMonthEl.textContent = formatMonthTitle(getActiveViewYm());
    if (!container) return;

    const report = computeStatisticalAdviceEngine();
    const dateTipHtml = `
      <div class="advisor-date-tip">
        ${svgIcon('calendarClock', 'inline-svg-xs')}
        <span>${escapeHtml(t('adv_date_tip'))}</span>
      </div>
    `;

    if (!report.isUnlocked) {
        if (navDot) navDot.classList.add('hidden');
        const done = report.evaluatedCount;
        container.innerHTML = `
      ${dateTipHtml}
      <div class="soft-card advisor-locked-card">
        <div class="onboarding-hero-icon" style="margin: 0 auto 14px auto;">
          ${SVG_ICONS.bulb}
        </div>
        <span class="badge-tag">${escapeHtml(t('adv_locked_badge'))}</span>
        <h3 style="font-size:1.15rem; margin: 6px 0 8px 0;">${escapeHtml(t('adv_locked_title'))}</h3>
        <p class="subtitle" style="max-width: 360px; margin: 0 auto;">
          ${t('adv_locked_desc')}
        </p>

        <div class="advisor-progress-steps">
          <div class="advisor-step-pill ${done >= 1 ? 'done' : ''}"></div>
          <div class="advisor-step-pill ${done >= 2 ? 'done' : ''}"></div>
          <div class="advisor-step-pill ${done >= 3 ? 'done' : ''}"></div>
        </div>
        <div style="font-size:0.8rem; font-weight:700; color:var(--accent); margin-bottom: 16px;">
          ${escapeHtml(t('adv_locked_progress', { done }))}
        </div>

        <div style="text-align:left; background:var(--bg-elevated); padding:14px; border-radius:14px; font-size:0.81rem; line-height:1.5;">
          <strong>${escapeHtml(t('adv_locked_how_title'))}</strong>
          <ul style="margin-top:6px; padding-left:18px; color:var(--text-secondary);">
            <li>${t('adv_locked_li1')}</li>
            <li>${t('adv_locked_li2')}</li>
            <li>${t('adv_locked_li3')}</li>
          </ul>
        </div>
      </div>
    `;
        return;
    }

    const advSig = computeAdvisorAlertSignature(report);
    const advisorTabEl = document.getElementById('tab-advisor');
    const isViewingAdvisor = Boolean(advisorTabEl && !advisorTabEl.classList.contains('hidden'));
    if (isViewingAdvisor && advSig && state.user.advisorSeenSignature !== advSig) {
        state.user.advisorSeenSignature = advSig;
        saveState();
    }
    if (navDot) {
        const showNavDot = Boolean(advSig) && state.user.advisorSeenSignature !== advSig;
        navDot.classList.toggle('hidden', !showNavDot);
    }

    const totalPotential = report.items.reduce((sum, item) => {
        if (item.suggestedLimit !== null && item.suggestedLimit < item.budget) {
            return sum + (item.budget - item.suggestedLimit);
        }
        return sum;
    }, 0);
    const isInk = state.user.themeMode === 'ink_light' || state.user.themeMode === 'ink_dark';
    const patterns = computeSpendingPatterns(report);
    const goalProj = buildAdvisorGoalProjection();

    const ratedMap = (state.user.ratedAdvisorItems && typeof state.user.ratedAdvisorItems === 'object')
        ? state.user.ratedAdvisorItems
        : {};

    const renderCardFeedbackHtml = (itemId, itemTitle) => {
        const existingRating = ratedMap[itemId] || null;
        if (existingRating) {
            const chosenSvg = existingRating === 'useful' ? SVG_ICONS.thumbsUp : SVG_ICONS.thumbsDown;
            return `
      <div class="advisor-card-fb" data-fb-item-id="${escapeHtml(itemId)}" data-fb-item-title="${escapeHtml(itemTitle)}" data-fb-rated="${escapeHtml(existingRating)}">
        <div class="advisor-card-fb-rated">
          ${chosenSvg}
          <span>${escapeHtml(t('adv_card_fb_thanks_short'))}</span>
        </div>
      </div>
    `;
        }
        return `
      <div class="advisor-card-fb" data-fb-item-id="${escapeHtml(itemId)}" data-fb-item-title="${escapeHtml(itemTitle)}">
        <div class="advisor-card-fb-bar">
          <span class="advisor-card-fb-q">${escapeHtml(t('adv_card_fb_q'))}</span>
          <div class="advisor-card-fb-btns">
            <button type="button" class="advisor-card-fb-btn" data-card-fb-rating="useful" aria-label="${escapeHtml(t('adv_fb_useful'))}" title="${escapeHtml(t('adv_fb_useful'))}">${SVG_ICONS.thumbsUp}</button>
            <button type="button" class="advisor-card-fb-btn" data-card-fb-rating="not_accurate" aria-label="${escapeHtml(t('adv_fb_inaccurate'))}" title="${escapeHtml(t('adv_fb_inaccurate'))}">${SVG_ICONS.thumbsDown}</button>
          </div>
        </div>
        <div class="advisor-fb-note-row advisor-card-fb-note hidden">
          <input type="text" class="soft-input advisor-card-fb-input" maxlength="160" placeholder="${escapeHtml(t('adv_fb_note_ph'))}" />
          <button type="button" class="btn-primary-accent advisor-fb-send-btn advisor-card-fb-send">${escapeHtml(t('adv_fb_send'))}</button>
        </div>
      </div>
    `;
    };

    const patWindowN = patterns._windowCount || report.targetMonths.length;
    const patternsHtml = patterns.length > 0 ? `
      <section class="advisor-patterns-section" aria-label="${escapeHtml(t('adv_patterns_title'))}">
        <div class="advisor-patterns-header-row">
          <div class="advisor-patterns-title">${escapeHtml(t('adv_patterns_title'))}</div>
          <span class="badge-tag nowrap-pill advisor-patterns-window-pill">${escapeHtml(t('adv_pat_window_pill', { n: patWindowN }))}</span>
        </div>
        ${patterns.map(pat => `
          <div class="advisor-pattern-card" data-pattern-id="${escapeHtml(pat.id)}">
            <div class="advisor-pattern-head">
              <strong class="advisor-pattern-title">${escapeHtml(pat.title)}</strong>
              <span class="${pat.kind === 'alert' ? 'pattern-badge-alert' : 'pattern-badge-info'}">${escapeHtml(pat.badge)}</span>
            </div>
            <p class="advisor-pattern-desc privacy-sensitive">${escapeHtml(pat.desc)}</p>
            ${renderCardFeedbackHtml(`pattern:${pat.id}`, pat.title)}
          </div>
        `).join('')}
      </section>
    ` : '';

    const goalProjHtml = goalProj ? `
      <div class="advisor-goal-proj-card privacy-sensitive">
        <span class="advisor-goal-proj-icon" aria-hidden="true">${SVG_ICONS.target}</span>
        <div>
          <strong style="display:block;font-size:0.82rem;margin-bottom:2px;">${escapeHtml(t('adv_goal_proj_title'))}</strong>
          <span>${escapeHtml(goalProj.text)}</span>
        </div>
      </div>
    ` : '';

    container.innerHTML = `
    ${dateTipHtml}
    <div class="soft-card advisor-panel-card advisor-potential-ribbon">
      <div class="advisor-ribbon-row">
        <div class="advisor-ribbon-left advisor-potential-info">
          <span class="advisor-ribbon-orb" aria-hidden="true">${SVG_ICONS.sparkles}</span>
          <div style="min-width:0;">
            <div class="advisor-ribbon-label">${escapeHtml(t('adv_potential_short'))}</div>
            <div class="advisor-potential-amount privacy-sensitive">
              ${totalPotential > 0 ? `+${formatMoney(totalPotential)}` : escapeHtml(t('adv_potential_optimal'))}
            </div>
          </div>
        </div>
        <div class="advisor-ribbon-right advisor-potential-meta">
          <span class="badge-tag nowrap-pill">${escapeHtml(t('adv_months_pill', { n: report.targetMonths.length }))}</span>
        </div>
      </div>
    </div>
    <div id="advisor-cards-list"></div>
    ${patternsHtml}
    ${goalProjHtml}
    <div class="advisor-footer-note">
      ${svgIcon('info', 'inline-svg-xs')}
      <span>${escapeHtml(t('adv_footer_note'))}</span>
    </div>
  `;

    const listEl = document.getElementById('advisor-cards-list');
    report.items.forEach(item => {
        const effColor = getEffectiveColor(item.cat.color);
        const semBadgeClass = item.semaphore === 'sem-red'
            ? 'pct-red'
            : (item.semaphore === 'sem-amber' ? 'pct-amber' : 'pct-green');
        const semCategoryLabel = item.semaphore === 'sem-red'
            ? t('adv_sem_label_red')
            : (item.semaphore === 'sem-amber' ? t('adv_sem_label_amber') : t('adv_sem_label_green'));
        const shortPillText = item.semaphore === 'sem-red'
            ? t('adv_pill_red')
            : (item.semaphore === 'sem-amber' ? t('adv_pill_amber') : t('adv_pill_green'));
        const meanPct = item.budget > 0 ? Math.min(100, Math.round((item.mean / item.budget) * 100)) : 100;
        const emojiStyle = getCategoryEmojiInlineStyle(effColor, isInk);

        const card = document.createElement('div');
        card.className = `advisor-sem-card ${item.semaphore}`;
        card.style.setProperty('--cat-color', effColor);
        card.innerHTML = `
      <div class="advisor-card-top">
        <div style="display:flex; align-items:center; gap:10px; min-width:0;">
          <div class="cat-emoji" style="${emojiStyle}">${renderCategoryGlyph(item.cat.emoji)}</div>
          <div style="min-width:0;">
            <div class="advisor-sem-eyebrow">${escapeHtml(semCategoryLabel)}</div>
            <strong class="advisor-card-title">${escapeHtml(item.cat.name)}</strong>
            <div class="small-muted" style="font-size:0.73rem;">${escapeHtml(t('adv_current_limit'))} <strong class="privacy-sensitive">${formatMoney(item.budget)}</strong></div>
          </div>
        </div>
        <span class="pct-semaphore-badge ${semBadgeClass} advisor-short-pill" title="${escapeHtml(item.badgeText)}"><span class="sem-dot" aria-hidden="true"></span>${escapeHtml(shortPillText)}</span>
      </div>

      <p class="advisor-reason-text privacy-sensitive">${escapeHtml(item.reason)}</p>

      <div class="cat-progress-track" style="height:6px; margin:8px 0 6px 0;">
        <div class="cat-progress-fill" style="${getCategoryFillInlineStyle(meanPct, effColor, isInk)}"></div>
      </div>

      <div class="advisor-metrics-strip privacy-sensitive">
        <span>${escapeHtml(t('adv_mean_label'))} <strong>${formatMoney(item.mean)}</strong></span>
        <span>·</span>
        <span>${escapeHtml(t('adv_minmax_label'))} <strong>${formatMoney(item.minVal)} - ${formatMoney(item.maxVal)}</strong></span>
      </div>

      ${item.suggestedLimit !== null ? `
        <div class="advisor-action-row">
          <button type="button" class="advisor-apply-btn privacy-sensitive" data-cat-id="${escapeHtml(item.cat.id)}" data-new-limit="${item.suggestedLimit}">
            ${escapeHtml(item.actionLabel)}
          </button>
        </div>
      ` : ''}
      ${renderCardFeedbackHtml(`advice:${item.cat.id}`, `${item.cat.name} (${item.badgeText})`)}
    `;
        listEl.appendChild(card);
    });

    listEl.querySelectorAll('.advisor-apply-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const cId = btn.getAttribute('data-cat-id');
            const newLim = Number(btn.getAttribute('data-new-limit') || 0);
            const cat = state.categories.find(c => c.id === cId);
            if (cat && !cat.isPeriodicGroup) {
                cat.defaultBudget = newLim;
                const curCycle = ensureCurrentMonthCycle(state.currentYearMonth);
                curCycle.categoryAllocations[cat.id] = newLim;
                saveState();
                triggerHaptic(18);
                renderAll();
                showSmartAlert("check", t('adv_updated_title'), t('adv_updated_msg', { cat: `${formatCategoryGlyphText(cat.emoji) ? formatCategoryGlyphText(cat.emoji) + ' ' : ''}${cat.name}`, limit: formatMoney(newLim) }));
            }
        });
    });

    container.querySelectorAll('.advisor-card-fb').forEach(cardFb => {
        if (cardFb.hasAttribute('data-fb-rated')) return;
        const itemId = cardFb.getAttribute('data-fb-item-id') || '';
        const itemTitle = cardFb.getAttribute('data-fb-item-title') || '';
        const noteRow = cardFb.querySelector('.advisor-card-fb-note');
        const noteInput = cardFb.querySelector('.advisor-card-fb-input');
        const sendBtn = cardFb.querySelector('.advisor-card-fb-send');

        const submitCardFeedback = (rating, commentText) => {
            if (!state.user.ratedAdvisorItems || typeof state.user.ratedAdvisorItems !== 'object') {
                state.user.ratedAdvisorItems = {};
            }
            if (state.user.ratedAdvisorItems[itemId]) return;

            state.user.ratedAdvisorItems[itemId] = rating;
            saveState();

            const chosenSvg = rating === 'useful' ? SVG_ICONS.thumbsUp : SVG_ICONS.thumbsDown;
            cardFb.setAttribute('data-fb-rated', rating);
            cardFb.innerHTML = `
              <div class="advisor-card-fb-rated">
                ${chosenSvg}
                <span>${escapeHtml(t('adv_card_fb_thanks_short'))}</span>
              </div>
            `;
            triggerHaptic(12);

            const cleanComment = String(commentText || '').trim();
            const payload = {
                type: 'Consell Feedback',
                description: `[${itemTitle}] ${rating === 'useful' ? 'Útil' : 'Poc acurat'}${cleanComment ? ' — ' + cleanComment : ''}`,
                theme: state.user.themeMode || 'winter',
                menuTone: resolveMenuTone(),
                language: state.user.language || 'ca',
                version: `v${CURRENT_SCHEMA_VERSION}`,
                viewport: getFormattedDeviceViewport()
            };
            fetch('https://script.google.com/macros/s/AKfycbyvbISpnuoRNPZ9RPEHy6iRm4jOF3_O3IMPV6J3nD7BapgMEZXrupMDL3mPQ6Wnrzpzjw/exec', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
                redirect: 'follow'
            }).catch(() => { });
        };

        cardFb.querySelectorAll('.advisor-card-fb-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const rating = btn.getAttribute('data-card-fb-rating');
                if (rating === 'useful') {
                    submitCardFeedback('useful', '');
                    return;
                }
                cardFb.querySelectorAll('.advisor-card-fb-btn').forEach(b => b.classList.toggle('active', b === btn));
                if (noteRow) noteRow.classList.remove('hidden');
                if (noteInput) noteInput.focus();
                triggerHaptic(6);
            });
        });

        if (sendBtn) {
            sendBtn.addEventListener('click', () => {
                sendBtn.disabled = true;
                submitCardFeedback('not_accurate', noteInput ? noteInput.value : '');
            });
        }
        if (noteInput) {
            noteInput.addEventListener('keydown', e => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (sendBtn) sendBtn.disabled = true;
                    submitCardFeedback('not_accurate', noteInput.value);
                }
            });
        }
    });
}

/* --- 17B. TUTORIAL INTERACTIU ANIMAT (5 ESCENES + RECORDATORI) --- */
let activeTutorialSlideIdx = 0;
let tutorialReminderTimer = null;

function isInkThemeActive() {
    const tId = (typeof state !== 'undefined' && state && state.user && state.user.themeMode) || 'winter';
    return tId === 'ink_light' || tId === 'ink_dark';
}

const TUTORIAL_SLIDES = [
    {
        id: 'home_overview',
        chapter: 'home',
        titleKey: 'tut_s1_title',
        descKey: 'tut_s1_desc',
        bulletKeys: ['tut_s1_b1', 'tut_s1_b2', 'tut_s1_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-home-ov">
            <div class="tut-home-ov">
              <div class="tut-mini-topbar">
                <span class="tut-tb-pill">≡</span>
                <span class="tut-tb-pill">Nov 2026 ▾</span>
                <span class="tut-tb-pill">🎁/⚡</span>
                <span class="tut-tb-eye" aria-hidden="true">👁</span>
              </div>
              <div class="tut-ov-hero">
                <div class="tut-ov-hero-top">
                  <span>${escapeHtml(t('tut_clip_budget'))}</span>
                  <span class="tut-ov-flip-pill">${escapeHtml(t('tut_clip_goals'))} ↻</span>
                </div>
                <span class="tut-mini-val">642,50 €</span>
                <div class="tut-mini-bar"><span></span></div>
              </div>
              <div class="tut-ov-income-pill">+ ${escapeHtml(t('btn_extra_income_month'))}</div>
            </div>
            <div class="tut-cursor tut-cursor-tap-hero" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'add_cost_amount_calc',
        chapter: 'home',
        titleKey: 'tut_s2_title',
        descKey: 'tut_s2_desc',
        bulletKeys: ['tut_s2_b1', 'tut_s2_b2', 'tut_s2_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-add-calc">
            <div class="tut-calc-box">
              <span class="tut-calc-expr">12,5 + 4</span>
              <span class="tut-calc-result">= 16,50 €</span>
            </div>
            <div class="tut-calc-chips">
              <span class="tut-calc-chip active">Supermercat</span>
              <span class="tut-calc-chip">Cafè</span>
              <span class="tut-calc-chip">📅 Avui</span>
            </div>
            <div class="tut-cursor tut-cursor-custom" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'add_cost_categories_none',
        chapter: 'home',
        titleKey: 'tut_s3_title',
        descKey: 'tut_s3_desc',
        bulletKeys: ['tut_s3_b1', 'tut_s3_b2', 'tut_s3_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-add-cat">
            <div class="tut-cat-grid-mini">
              <span class="tut-cat-pill-mini">${escapeHtml(t('cat_food_name'))}</span>
              <span class="tut-cat-pill-mini">${escapeHtml(t('cat_trans_name'))}</span>
              <span class="tut-cat-pill-mini">${escapeHtml(t('cat_leis_name'))}</span>
              <span class="tut-cat-pill-mini">${escapeHtml(t('cat_cloth_name'))}</span>
            </div>
            <div class="tut-cat-none-pill">${escapeHtml(t('tut_clip_uncat'))}</div>
            <div class="tut-cursor tut-cursor-custom" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'add_cost_bizum',
        chapter: 'home',
        titleKey: 'tut_s4_title',
        descKey: 'tut_s4_desc',
        bulletKeys: ['tut_s4_b1', 'tut_s4_b2', 'tut_s4_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-add-bizum">
            <div class="tut-bizum-card">
              <div class="tut-bizum-toggle-row">
                <span>${escapeHtml(t('tut_clip_bizum'))}</span>
                <span class="tut-mini-switch" aria-hidden="true"></span>
              </div>
              <div class="tut-mini-row">
                <span>Sopar amics</span>
                <span>36,00 €</span>
              </div>
              <span class="tut-bizum-badge">${escapeHtml(t('tut_clip_friend_owes'))}</span>
            </div>
            <div class="tut-cursor tut-cursor-row" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'home_categories',
        chapter: 'home',
        titleKey: 'tut_s5_title',
        descKey: 'tut_s5_desc',
        bulletKeys: ['tut_s5_b1', 'tut_s5_b2', 'tut_s5_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-categories">
            <div class="tut-cat-stack">
              <div class="tut-cat-topbar">
                <span class="tut-cat-toggle">
                  <span class="tut-cat-toggle-pill">${escapeHtml(t('tut_clip_list'))}</span>
                  <span>${escapeHtml(t('tut_clip_grid'))}</span>
                </span>
                <span class="tut-cat-custom-btn">${escapeHtml(t('tut_clip_custom'))}</span>
              </div>
              <div class="tut-cat-card">
                <div class="tut-cat-head">
                  <span>${escapeHtml(t('cat_food_name'))}</span>
                  <span>250 €</span>
                </div>
                <span class="tut-cat-daily">${escapeHtml(t('tut_clip_daily'))}</span>
                <div class="tut-mini-bar"><span style="width:42%;"></span></div>
              </div>
            </div>
            <div class="tut-cursor tut-cursor-custom" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'savings_overview',
        chapter: 'savings',
        titleKey: 'tut_s6_title',
        descKey: 'tut_s6_desc',
        bulletKeys: ['tut_s6_b1', 'tut_s6_b2', 'tut_s6_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-hero">
            <div class="tut-flip-perspective">
              <div class="tut-flip-card">
                <div class="tut-flip-face">
                  <span class="tut-mini-kicker">${escapeHtml(t('tut_clip_budget'))}</span>
                  <span class="tut-mini-val">642,50 €</span>
                  <div class="tut-mini-bar"><span></span></div>
                </div>
                <div class="tut-flip-face tut-flip-back">
                  <span class="tut-mini-kicker">${escapeHtml(t('tut_clip_savings'))}</span>
                  <span class="tut-mini-val">2.450,00 €</span>
                  <div class="tut-mini-bar"><span style="width:78%;"></span></div>
                </div>
              </div>
            </div>
            <div class="tut-cursor tut-cursor-tap-hero" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'savings_goals',
        chapter: 'savings',
        titleKey: 'tut_s7_title',
        descKey: 'tut_s7_desc',
        bulletKeys: ['tut_s7_b1', 'tut_s7_b2', 'tut_s7_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-savings">
            <div class="tut-savings-box">
              <div class="tut-savings-head">
                <span class="tut-mini-kicker">${escapeHtml(t('tut_clip_goals'))}</span>
                <strong style="font-size:1.02rem;">2.450,00 €</strong>
              </div>
              <div class="tut-goal-row">
                <div class="tut-goal-meta">
                  <span>✈ ${escapeHtml(t('tut_clip_goal_trip'))}</span>
                  <span>78%</span>
                </div>
                <div class="tut-mini-bar"><span class="tut-goal-fill"></span></div>
              </div>
              <div class="tut-goal-actions">
                <span class="tut-add-chip pulse">${escapeHtml(t('tut_clip_add_goal'))}</span>
              </div>
            </div>
            <div class="tut-cursor tut-cursor-fab" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'timeline_edit_repeat',
        chapter: 'timeline',
        titleKey: 'tut_s8_title',
        descKey: 'tut_s8_desc',
        bulletKeys: ['tut_s8_b1', 'tut_s8_b2', 'tut_s8_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-timeline">
            <div class="tut-mini-list">
              <div class="tut-mini-row highlight">
                <span>${escapeHtml(t('cat_food_name'))}</span>
                <span>-24,80 €</span>
              </div>
              <div class="tut-mini-row">
                <span>${escapeHtml(t('cat_trans_name'))}</span>
                <span>-12,40 €</span>
              </div>
              <div class="tut-mini-action-bar">
                <span class="tut-mini-chip">${escapeHtml(t('btn_edit_title'))}</span>
                <span class="tut-mini-chip">${escapeHtml(t('btn_repeat'))}</span>
                <span class="tut-mini-chip">${escapeHtml(t('btn_delete_title'))}</span>
              </div>
            </div>
            <div class="tut-cursor tut-cursor-row" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'timeline_search_cal',
        chapter: 'timeline',
        titleKey: 'tut_s9_title',
        descKey: 'tut_s9_desc',
        bulletKeys: ['tut_s9_b1', 'tut_s9_b2', 'tut_s9_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-calendar">
            <div class="tut-cal-grid">
              ${Array.from({ length: 14 }, (_, i) => {
                  const day = i + 1;
                  const isActive = day === 10;
                  const hasDot = day === 3 || day === 7 || day === 10 || day === 13;
                  return `<span class="tut-cal-cell${isActive ? ' active' : ''}">${day}${hasDot ? '<span class="tut-cal-dot"></span>' : ''}</span>`;
              }).join('')}
            </div>
            <div class="tut-cursor tut-cursor-custom" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'analytics_kpis_savings',
        chapter: 'analytics',
        titleKey: 'tut_s10_title',
        descKey: 'tut_s10_desc',
        bulletKeys: ['tut_s10_b1', 'tut_s10_b2', 'tut_s10_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-chart">
            <div class="tut-mini-kpi-grid">
              <div class="tut-mini-kpi">
                <span class="tut-mini-kicker">${escapeHtml(t('tut_clip_savings'))}</span>
                <strong>2.450 €</strong>
                <svg viewBox="0 0 80 22" width="100%" height="20" fill="none" aria-hidden="true">
                  <polyline points="2,18 18,15 34,16 50,10 66,8 78,3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div class="tut-mini-kpi">
                <span class="tut-mini-kicker">${escapeHtml(t('nav_analytics'))}</span>
                <strong>18,40 €/d</strong>
                <div class="tut-mini-bar"><span style="width:58%;"></span></div>
              </div>
            </div>
            <div class="tut-mini-modal-pop">
              <span class="tut-mini-kicker">${escapeHtml(t('tut_clip_savings'))}</span>
              <svg viewBox="0 0 180 56" width="100%" height="50" fill="none" aria-hidden="true">
                <path d="M4 48 L36 40 L68 42 L104 28 L140 20 L176 8 L176 54 L4 54 Z" fill="currentColor" fill-opacity="0.22"/>
                <polyline points="4,48 36,40 68,42 104,28 140,20 176,8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="176" cy="8" r="3.5" fill="currentColor"/>
              </svg>
            </div>
            <div class="tut-cursor tut-cursor-kpi" aria-hidden="true"></div>
          </div>
        `
    },
    {
        id: 'analytics_donut_trend',
        chapter: 'analytics',
        titleKey: 'tut_s11_title',
        descKey: 'tut_s11_desc',
        bulletKeys: ['tut_s11_b1', 'tut_s11_b2', 'tut_s11_b3'],
        renderScene: () => `
          <div class="tut-scene tut-scene-donut">
            <div class="tut-donut-stage">
              <div class="tut-donut-ring"><div class="tut-donut-hole"></div></div>
              <div class="tut-bars-mini">
                <span class="tut-bar-col" style="height:44%;"></span>
                <span class="tut-bar-col" style="height:68%;"></span>
                <span class="tut-bar-col" style="height:52%;"></span>
                <span class="tut-bar-col" style="height:82%;"></span>
                <span class="tut-bar-col" style="height:60%;"></span>
                <span class="tut-bar-col" style="height:92%;"></span>
              </div>
            </div>
          </div>
        `
    },
    {
        id: 'specials_gifts',
        chapter: 'specials',
        titleKey: 'tut_s12_title',
        descKey: 'tut_s12_desc',
        bulletKeys: ['tut_s12_b1', 'tut_s12_b2'],
        renderScene: () => `
          <div class="tut-scene tut-scene-specials">
            <div class="tut-specials-stack">
              <div class="tut-special-card">
                <div>
                  <span>🎁 ${escapeHtml(t('tut_clip_gifts'))}</span>
                  <span class="tut-special-sub">${escapeHtml(t('tag_never_resets'))}</span>
                </div>
                <strong>180,00 €</strong>
              </div>
            </div>
          </div>
        `
    },
    {
        id: 'specials_irregular',
        chapter: 'specials',
        titleKey: 'tut_s13_title',
        descKey: 'tut_s13_desc',
        bulletKeys: ['tut_s13_b1', 'tut_s13_b2'],
        renderScene: () => `
          <div class="tut-scene tut-scene-add-cat">
            <div class="tut-specials-stack">
              <div class="tut-special-card">
                <div>
                  <span>⚡ ${escapeHtml(t('tut_clip_unexpected'))}</span>
                  <span class="tut-special-sub">${escapeHtml(t('tut_clip_uncat'))}</span>
                </div>
                <strong>-65,00 €</strong>
              </div>
            </div>
            <div class="tut-cat-none-pill">${escapeHtml(t('tut_clip_uncat'))}</div>
          </div>
        `
    },
    {
        id: 'advisor_patterns_goals',
        chapter: 'advisor',
        titleKey: 'tut_s14_title',
        descKey: 'tut_s14_desc',
        bulletKeys: ['tut_s14_b1', 'tut_s14_b2'],
        renderScene: () => `
          <div class="tut-scene tut-scene-patterns">
            <div class="tut-pattern-stack">
              <div class="tut-pattern-pill">
                <span>${escapeHtml(t('tut_clip_ant'))}</span>
                <span class="tut-pattern-tag alert">${escapeHtml(t('tut_clip_alert'))}</span>
              </div>
              <div class="tut-pattern-pill">
                <span>${escapeHtml(t('tut_clip_weekend'))}</span>
                <span class="tut-pattern-tag info">${escapeHtml(t('tut_clip_info'))}</span>
              </div>
            </div>
          </div>
        `
    },
    {
        id: 'advisor_feedback_dates',
        chapter: 'advisor',
        titleKey: 'tut_s15_title',
        descKey: 'tut_s15_desc',
        bulletKeys: ['tut_s15_b1', 'tut_s15_b2'],
        renderScene: () => `
          <div class="tut-scene tut-scene-feedback">
            <div class="tut-fb-mini-card">
              <div class="tut-fb-mini-row">
                <span class="tut-fb-pill active" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;">${SVG_ICONS.thumbsUp}<span>${escapeHtml(t('adv_fb_useful'))}</span></span>
                <span class="tut-fb-pill" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;">${SVG_ICONS.thumbsDown}<span>${escapeHtml(t('adv_fb_inaccurate'))}</span></span>
              </div>
              <div class="tut-fb-input-mock">${escapeHtml(t('tut_clip_fb_note'))}</div>
            </div>
          </div>
        `
    }
];

let activeTutorialSlides = TUTORIAL_SLIDES;
let activeTutorialChapter = 'all';

function getTutorialSeenMap() {
    if (!state || !state.user) return {};
    if (!state.user.seenTutorials || typeof state.user.seenTutorials !== 'object') {
        if (state.user.hasSeenTutorial === true) {
            state.user.seenTutorials = {
                home: true,
                savings: true,
                timeline: true,
                analytics: true,
                specials: true,
                advisor: true
            };
        } else {
            state.user.seenTutorials = {};
        }
    }
    return state.user.seenTutorials;
}

function maybeShowContextualTutorial(chapter) {
    if (!chapter || !state || !state.user || !state.user.onboardingCompleted) return false;
    const seen = getTutorialSeenMap();
    if (seen[chapter]) return false;
    const anyModalOpen = !!document.querySelector('.modal-backdrop:not(.hidden)');
    if (anyModalOpen) return false;
    const slidesForChapter = TUTORIAL_SLIDES.filter(s => s.chapter === chapter);
    if (!slidesForChapter.length) return false;
    openTutorialModal(0, chapter);
    return true;
}

function renderTutorialSlide(idx) {
    const list = Array.isArray(activeTutorialSlides) && activeTutorialSlides.length ? activeTutorialSlides : TUTORIAL_SLIDES;
    const safeIdx = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
    activeTutorialSlideIdx = safeIdx;
    const slide = list[safeIdx];

    const stepPill = document.getElementById('tutorial-step-pill');
    const stageEl = document.getElementById('tutorial-stage');
    const titleEl = document.getElementById('tutorial-title');
    const descEl = document.getElementById('tutorial-desc');
    const bulletsEl = document.getElementById('tutorial-bullets');
    const dotsEl = document.getElementById('tutorial-dots');
    const prevBtn = document.getElementById('btn-tutorial-prev');
    const nextBtn = document.getElementById('btn-tutorial-next');
    const skipBtn = document.getElementById('btn-tutorial-skip');

    if (stepPill) stepPill.textContent = `${safeIdx + 1} / ${list.length}`;
    if (stageEl) stageEl.innerHTML = slide.renderScene();
    if (titleEl) titleEl.textContent = t(slide.titleKey);
    if (descEl) descEl.textContent = t(slide.descKey);
    if (bulletsEl) {
        const bKeys = Array.isArray(slide.bulletKeys) ? slide.bulletKeys : [];
        bulletsEl.innerHTML = bKeys.map(k => `<li>${escapeHtml(t(k))}</li>`).join('');
        bulletsEl.classList.toggle('hidden', bKeys.length === 0);
    }
    if (skipBtn) skipBtn.textContent = t('tut_btn_skip');

    if (dotsEl) {
        dotsEl.classList.toggle('hidden', list.length <= 1);
        dotsEl.innerHTML = list.map((s, i) => `
          <button type="button" class="tutorial-dot${i === safeIdx ? ' active' : ''}" role="tab"
            aria-selected="${i === safeIdx ? 'true' : 'false'}" aria-label="${i + 1} / ${list.length}"
            data-tut-idx="${i}"></button>
        `).join('');
        dotsEl.querySelectorAll('[data-tut-idx]').forEach(dot => {
            dot.addEventListener('click', () => {
                const targetIdx = Number(dot.getAttribute('data-tut-idx') || 0);
                triggerHaptic(6);
                renderTutorialSlide(targetIdx);
            });
        });
    }

    if (prevBtn) {
        prevBtn.textContent = t('tut_btn_prev');
        prevBtn.classList.toggle('hidden', safeIdx === 0);
    }
    if (nextBtn) {
        nextBtn.textContent = safeIdx === list.length - 1 ? t('tut_btn_start') : t('tut_btn_next');
    }
}

function hideTutorialReminderToast() {
    const toast = document.getElementById('tutorial-reminder-toast');
    if (tutorialReminderTimer) {
        clearTimeout(tutorialReminderTimer);
        tutorialReminderTimer = null;
    }
    if (toast) toast.classList.add('hidden');
}

function showTutorialReminderToast() {
    const toast = document.getElementById('tutorial-reminder-toast');
    const textEl = document.getElementById('tutorial-reminder-text');
    if (!toast) return;
    if (textEl) textEl.textContent = t('tut_closed_reminder');
    if (tutorialReminderTimer) {
        clearTimeout(tutorialReminderTimer);
        tutorialReminderTimer = null;
    }
    toast.classList.remove('hidden');
    tutorialReminderTimer = setTimeout(() => {
        toast.classList.add('hidden');
        tutorialReminderTimer = null;
    }, 4200);
}

function openTutorialModal(startIdx = 0, chapter = 'all') {
    const modal = document.getElementById('modal-tutorial');
    if (!modal) return;
    activeTutorialChapter = chapter || 'all';
    activeTutorialSlides = activeTutorialChapter === 'all'
        ? TUTORIAL_SLIDES
        : TUTORIAL_SLIDES.filter(s => s.chapter === activeTutorialChapter);
    if (!activeTutorialSlides.length) {
        activeTutorialSlides = TUTORIAL_SLIDES;
        activeTutorialChapter = 'all';
    }
    hideTutorialReminderToast();
    renderTutorialSlide(startIdx);
    modal.classList.remove('hidden');
}

function closeTutorialModal(showReminder = true) {
    const modal = document.getElementById('modal-tutorial');
    if (typeof state !== 'undefined' && state && state.user) {
        const seen = getTutorialSeenMap();
        if (activeTutorialChapter && activeTutorialChapter !== 'all') {
            seen[activeTutorialChapter] = true;
            if (activeTutorialChapter === 'home') {
                state.user.hasSeenTutorial = true;
            }
        } else {
            state.user.hasSeenTutorial = true;
            ['home', 'savings', 'timeline', 'analytics', 'specials', 'advisor'].forEach(ch => {
                seen[ch] = true;
            });
        }
        saveState();
    }
    if (modal) modal.classList.add('hidden');
    if (showReminder) {
        showTutorialReminderToast();
    }
    setTimeout(() => {
        if (state && state.user && state.user.onboardingCompleted) {
            maybeAutoPopupUnreadAnnouncements();
        }
    }, 450);
}

let tutorialBindingsInitialized = false;
function initTutorialModalBindings() {
    if (tutorialBindingsInitialized) return;
    tutorialBindingsInitialized = true;

    const modal = document.getElementById('modal-tutorial');
    const skipBtn = document.getElementById('btn-tutorial-skip');
    const prevBtn = document.getElementById('btn-tutorial-prev');
    const nextBtn = document.getElementById('btn-tutorial-next');
    const toast = document.getElementById('tutorial-reminder-toast');

    if (skipBtn) {
        skipBtn.addEventListener('click', () => {
            triggerHaptic(6);
            closeTutorialModal(true);
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (activeTutorialSlideIdx > 0) {
                triggerHaptic(6);
                renderTutorialSlide(activeTutorialSlideIdx - 1);
            }
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const list = Array.isArray(activeTutorialSlides) && activeTutorialSlides.length ? activeTutorialSlides : TUTORIAL_SLIDES;
            if (activeTutorialSlideIdx < list.length - 1) {
                triggerHaptic(8);
                renderTutorialSlide(activeTutorialSlideIdx + 1);
            } else {
                triggerHaptic(14);
                closeTutorialModal(true);
            }
        });
    }
    if (modal) {
        modal.addEventListener('click', e => {
            if (e.target === modal) {
                closeTutorialModal(true);
            }
        });
        const dialog = modal.querySelector('.tutorial-dialog');
        if (dialog) {
            let tX = 0;
            let tY = 0;
            dialog.addEventListener('touchstart', e => {
                if (!e.touches || e.touches.length !== 1) return;
                tX = e.touches[0].clientX;
                tY = e.touches[0].clientY;
            }, { passive: true });
            dialog.addEventListener('touchend', e => {
                if (!e.changedTouches || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - tX;
                const dy = e.changedTouches[0].clientY - tY;
                if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
                const list = Array.isArray(activeTutorialSlides) && activeTutorialSlides.length ? activeTutorialSlides : TUTORIAL_SLIDES;
                if (dx < 0 && activeTutorialSlideIdx < list.length - 1) {
                    triggerHaptic(6);
                    renderTutorialSlide(activeTutorialSlideIdx + 1);
                } else if (dx > 0 && activeTutorialSlideIdx > 0) {
                    triggerHaptic(6);
                    renderTutorialSlide(activeTutorialSlideIdx - 1);
                }
            }, { passive: true });
        }
    }
    if (toast) {
        toast.addEventListener('click', () => {
            hideTutorialReminderToast();
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            closeTutorialModal(true);
        }
    });
}

/* --- 17C. CENTRE DE NOVETATS I AVISOS (GOOGLE SHEETS) + DETECTOR PWA --- */
const ANNOUNCEMENTS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyvbISpnuoRNPZ9RPEHy6iRm4jOF3_O3IMPV6J3nD7BapgMEZXrupMDL3mPQ6Wnrzpzjw/exec?action=announcements';
const ANNOUNCEMENTS_CACHE_KEY = 'finances_announcements_cache_v1';
const ANNOUNCEMENTS_READ_KEY = 'finances_announcements_read_v1';
let cachedAnnouncementsList = [];
let swWaitingWorker = null;
let lastAnnouncementsFetchMs = 0;
let notifConsentAfterCallback = null;

function maybeAutoPopupUnreadAnnouncements() {
    if (!state || !state.user || !state.user.onboardingCompleted) return false;
    loadCachedAnnouncements();
    if (getUnreadAnnouncements(cachedAnnouncementsList).length === 0) return false;
    const anyModalOpen = !!document.querySelector('.modal-backdrop:not(.hidden)');
    const wrappedOpen = !document.getElementById('wrapped-modal')?.classList.contains('hidden');
    const onboardingVisible = !document.getElementById('onboarding-view')?.classList.contains('hidden');
    if (anyModalOpen || wrappedOpen || onboardingVisible) return false;
    openAnnouncementsModal(false);
    return true;
}

function maybeShowNotifConsentModal(onAfterDecision = null) {
    if (!state || !state.user || !state.user.onboardingCompleted) return false;
    if (isBrowserNotifGranted()) {
        if (state.user.notifDecisionMade !== true) {
            state.user.notifDecisionMade = true;
            state.user.notifDecisionChoice = 'allow';
            saveState();
        }
        return false;
    }
    if (state.user.notifDecisionMade === true) return false;
    const modal = document.getElementById('modal-notif-consent');
    if (!modal) return false;
    notifConsentAfterCallback = typeof onAfterDecision === 'function' ? onAfterDecision : null;
    modal.classList.remove('hidden');
    return true;
}

let notifConsentBindingsInitialized = false;
function initNotifConsentBindings() {
    if (notifConsentBindingsInitialized) return;
    notifConsentBindingsInitialized = true;
    const modal = document.getElementById('modal-notif-consent');
    const btnAllow = document.getElementById('btn-notif-consent-allow');
    const btnDeny = document.getElementById('btn-notif-consent-deny');

    const finalizeConsent = (choice) => {
        if (state && state.user) {
            state.user.notifDecisionMade = true;
            state.user.notifDecisionChoice = choice;
            if (choice === 'allow') {
                state.notifications.monthlySummary = true;
                state.notifications.inactivityReminder = true;
                state.notifications.budgetAlerts = true;
            } else {
                state.notifications.monthlySummary = false;
                state.notifications.inactivityReminder = false;
                state.notifications.budgetAlerts = false;
            }
            saveState();
        }
        if (modal) modal.classList.add('hidden');
        try { updateNotificationStatusUI(); } catch (_) { }
        const cb = notifConsentAfterCallback;
        notifConsentAfterCallback = null;
        if (typeof cb === 'function') {
            cb(choice);
        } else {
            setTimeout(() => {
                if (!maybeAutoPopupUnreadAnnouncements()) {
                    fetchAnnouncements({ autoPopup: true, showStatusInModal: false });
                }
            }, 350);
        }
    };

    if (btnAllow) {
        btnAllow.addEventListener('click', async () => {
            btnAllow.disabled = true;
            triggerHaptic(12);
            try {
                if (typeof Notification !== 'undefined' && typeof Notification.requestPermission === 'function') {
                    await Notification.requestPermission();
                }
            } catch (_) { }
            btnAllow.disabled = false;
            finalizeConsent('allow');
        });
    }
    if (btnDeny) {
        btnDeny.addEventListener('click', () => {
            triggerHaptic(8);
            finalizeConsent('deny');
        });
    }
}

function loadCachedAnnouncements() {
    try {
        const raw = localStorage.getItem(ANNOUNCEMENTS_CACHE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        cachedAnnouncementsList = Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        cachedAnnouncementsList = [];
    }
    return cachedAnnouncementsList;
}

function getReadAnnouncementIds() {
    try {
        const raw = localStorage.getItem(ANNOUNCEMENTS_READ_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
    } catch (_) {
        return new Set();
    }
}

function markAnnouncementsAsRead(list) {
    try {
        const readSet = getReadAnnouncementIds();
        (Array.isArray(list) ? list : cachedAnnouncementsList).forEach(item => {
            if (item && item.id != null) readSet.add(String(item.id));
        });
        localStorage.setItem(ANNOUNCEMENTS_READ_KEY, JSON.stringify(Array.from(readSet)));
    } catch (_) { }
    updateAnnouncementsBadges();
}

function getUnreadAnnouncements(list) {
    const items = Array.isArray(list) ? list : cachedAnnouncementsList;
    const readSet = getReadAnnouncementIds();
    return items.filter(item => item && item.id != null && !readSet.has(String(item.id)));
}

function updateAnnouncementsBadges() {
    const unreadCount = getUnreadAnnouncements(cachedAnnouncementsList).length;
    const drawerDot = document.getElementById('drawer-news-dot');
    const drawerBadge = document.getElementById('drawer-news-badge');
    if (drawerDot) drawerDot.classList.toggle('hidden', unreadCount === 0);
    if (drawerBadge) {
        drawerBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
        drawerBadge.classList.toggle('hidden', unreadCount === 0);
    }
}

function normalizeAnnouncementsPayload(data) {
    const rawArr = Array.isArray(data)
        ? data
        : (data && Array.isArray(data.announcements) ? data.announcements : []);
    return rawArr
        .filter(item => item && (item.title || item.message))
        .map((item, idx) => {
            const rawType = String(item.type || 'novetat').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            let type = 'novetat';
            if (rawType.includes('actual') || rawType.includes('update')) type = 'actualitzacio';
            else if (rawType.includes('tema') || rawType.includes('theme')) type = 'tema';
            else if (rawType.includes('avis') || rawType.includes('alert') || rawType.includes('warn')) type = 'avis';
            let dateStr = String(item.date || '').trim();
            if (dateStr && /GMT|T\d{2}:\d{2}/.test(dateStr)) {
                const parsedDt = new Date(dateStr);
                if (!Number.isNaN(parsedDt.getTime())) {
                    dateStr = `${String(parsedDt.getDate()).padStart(2, '0')}/${String(parsedDt.getMonth() + 1).padStart(2, '0')}/${parsedDt.getFullYear()}`;
                }
            }
            const rawId = item.id !== undefined && item.id !== null ? String(item.id).trim() : '';
            const normTitle = String(item.title || item.message || '')
                .trim()
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '_')
                .replace(/^_+|_+$/g, '')
                .slice(0, 48);
            const stableId = rawId || `auto_${dateStr || 'nodate'}_${normTitle || idx}`;
            return {
                id: stableId,
                title: String(item.title || '').trim(),
                message: String(item.message || '').trim(),
                type,
                date: dateStr
            };
        });
}

function renderAnnouncementsList(list, statusMsg = '') {
    const container = document.getElementById('announcements-list');
    if (!container) return;
    const items = Array.isArray(list) ? list : cachedAnnouncementsList;
    const readSet = getReadAnnouncementIds();

    if (statusMsg && items.length === 0) {
        container.innerHTML = `<div class="announcements-empty">${escapeHtml(statusMsg)}</div>`;
        return;
    }

    if (!items.length) {
        container.innerHTML = `<div class="announcements-empty">${escapeHtml(t('news_empty'))}</div>`;
        return;
    }

    const typeLabelMap = {
        actualitzacio: t('news_type_actualitzacio'),
        tema: t('news_type_tema'),
        avis: t('news_type_avis'),
        novetat: t('news_type_novetat')
    };

    const statusBanner = statusMsg
        ? `<div class="small-muted" style="text-align:center;font-size:0.74rem;padding-bottom:2px;">${escapeHtml(statusMsg)}</div>`
        : '';

    container.innerHTML = statusBanner + items.map(item => {
        const isUnread = !readSet.has(String(item.id));
        const pillLabel = typeLabelMap[item.type] || typeLabelMap.novetat;
        return `
          <article class="announcement-card${isUnread ? ' is-unread' : ''}">
            <div class="announcement-card-meta">
              <span class="announcement-type-pill type-${escapeHtml(item.type)}">${escapeHtml(pillLabel)}</span>
              ${item.date ? `<span class="announcement-date">${escapeHtml(item.date)}</span>` : ''}
            </div>
            ${item.title ? `<h4 class="announcement-title">${escapeHtml(item.title)}</h4>` : ''}
            ${item.message ? `<p class="announcement-body">${escapeHtml(item.message)}</p>` : ''}
          </article>
        `;
    }).join('');
}

function openAnnouncementsModal(shouldRefresh = false) {
    const modal = document.getElementById('modal-announcements');
    if (!modal) return;
    loadCachedAnnouncements();
    renderAnnouncementsList(cachedAnnouncementsList);
    modal.classList.remove('hidden');
    if (shouldRefresh) {
        fetchAnnouncements({ autoPopup: false, showStatusInModal: true });
    }
}

function closeAnnouncementsModal() {
    const modal = document.getElementById('modal-announcements');
    if (modal) modal.classList.add('hidden');
    markAnnouncementsAsRead(cachedAnnouncementsList);
}

async function fetchAnnouncements({ autoPopup = false, showStatusInModal = false } = {}) {
    loadCachedAnnouncements();
    updateAnnouncementsBadges();

    if (showStatusInModal) {
        renderAnnouncementsList(cachedAnnouncementsList, t('news_checking'));
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (showStatusInModal) {
            renderAnnouncementsList(cachedAnnouncementsList, t('news_offline'));
        }
        return cachedAnnouncementsList;
    }

    try {
        lastAnnouncementsFetchMs = Date.now();
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
        const res = await fetch(ANNOUNCEMENTS_ENDPOINT, {
            method: 'GET',
            cache: 'no-store',
            signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('http_' + res.status);
        const json = await res.json();
        const normalized = normalizeAnnouncementsPayload(json);
        cachedAnnouncementsList = normalized;
        try {
            localStorage.setItem(ANNOUNCEMENTS_CACHE_KEY, JSON.stringify(normalized));
        } catch (_) { }
        updateAnnouncementsBadges();

        const modal = document.getElementById('modal-announcements');
        if (showStatusInModal || (modal && !modal.classList.contains('hidden'))) {
            renderAnnouncementsList(cachedAnnouncementsList);
        }

        if (autoPopup && getUnreadAnnouncements(cachedAnnouncementsList).length > 0) {
            maybeAutoPopupUnreadAnnouncements();
        }
        return cachedAnnouncementsList;
    } catch (_) {
        if (showStatusInModal) {
            renderAnnouncementsList(cachedAnnouncementsList, t('news_offline'));
        }
        return cachedAnnouncementsList;
    }
}

function showSwUpdateBanner(waitingWorker) {
    if (waitingWorker) swWaitingWorker = waitingWorker;
    const banner = document.getElementById('sw-update-banner');
    if (banner) banner.classList.remove('hidden');
}

function registerServiceWorkerWithUpdater() {
    if (!('serviceWorker' in navigator) || (location.protocol !== 'https:' && location.protocol !== 'http:')) {
        return;
    }
    const hadController = !!navigator.serviceWorker.controller;
    let reloadedForUpdate = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !reloadedForUpdate) {
            showSwUpdateBanner(null);
        }
    });

    navigator.serviceWorker.register('./sw.js').then(reg => {
        if (!reg) return;
        if (reg.waiting && hadController) {
            showSwUpdateBanner(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    showSwUpdateBanner(newWorker);
                }
            });
        });
    }).catch(() => { });

    const btnUpdateNow = document.getElementById('btn-sw-update-now');
    const btnUpdateBackup = document.getElementById('btn-sw-update-backup');
    const btnDismiss = document.getElementById('btn-sw-update-dismiss');
    if (btnUpdateBackup) {
        btnUpdateBackup.addEventListener('click', () => {
            triggerHaptic(10);
            exportBackupJSON();
        });
    }
    if (btnUpdateNow) {
        btnUpdateNow.addEventListener('click', () => {
            reloadedForUpdate = true;
            if (swWaitingWorker) {
                try { swWaitingWorker.postMessage({ type: 'SKIP_WAITING' }); } catch (_) { }
            }
            window.location.reload();
        });
    }
    if (btnDismiss) {
        btnDismiss.addEventListener('click', () => {
            document.getElementById('sw-update-banner')?.classList.add('hidden');
        });
    }
}

/* --- 17D. RESUM ANUAL COMPLET (WRAPPED ANUAL + COMPARACIÓ ENTRE ANYS) --- */
function getAvailableAnnualYears() {
    const yearSet = new Set();
    const curYear = Number(String(state.currentYearMonth || '').slice(0, 4)) || new Date().getFullYear();
    yearSet.add(curYear);
    Object.keys(state.monthlyCycles || {}).forEach(ym => {
        const y = Number(String(ym).slice(0, 4));
        if (y >= 2000 && y <= 2100) yearSet.add(y);
    });
    (state.transactions || []).forEach(tx => {
        const y = Number(String(tx.ym || tx.date || '').slice(0, 4));
        if (y >= 2000 && y <= 2100) yearSet.add(y);
    });
    return Array.from(yearSet).sort((a, b) => b - a);
}

function computeAnnualSummary(year) {
    const yStr = String(year);
    const months = [];
    const catTotals = {};
    let totalIncome = 0;
    let totalSpent = 0;
    let totalSaved = 0;
    let activeMonthsCount = 0;
    let bestStreak = 0;
    let curStreak = 0;

    for (let m = 1; m <= 12; m++) {
        const ym = `${yStr}-${String(m).padStart(2, '0')}`;
        const hasCycle = Boolean(state.monthlyCycles && state.monthlyCycles[ym]);
        const monthTxs = (state.transactions || []).filter(tx => tx.ym === ym && !tx.isPending);
        if (!hasCycle && monthTxs.length === 0) {
            months.push({ m, ym, hasData: false, income: 0, spent: 0, saved: 0 });
            curStreak = 0;
            continue;
        }
        const st = calculateMonthStats(ym);
        const income = Number(st.totalMonthBudget || 0);
        const spent = Number(st.totalSpentMonth || 0) + Number(st.irregularMonthDeduction || 0);
        const saved = (state.monthlyCycles[ym] && state.monthlyCycles[ym].isClosed)
            ? Number(state.monthlyCycles[ym].finalSaved || 0)
            : Math.max(0, income - spent);

        totalIncome += income;
        totalSpent += spent;
        totalSaved += saved;
        activeMonthsCount += 1;

        if (saved > 0) {
            curStreak += 1;
            if (curStreak > bestStreak) bestStreak = curStreak;
        } else {
            curStreak = 0;
        }

        Object.entries(st.spentByCategory || {}).forEach(([cid, val]) => {
            const v = Number(val || 0);
            if (v > 0) catTotals[cid] = (catTotals[cid] || 0) + v;
        });
        if (Number(st.uncategorizedSpentMonth || 0) > 0) {
            catTotals[UNCATEGORIZED_ID] = (catTotals[UNCATEGORIZED_ID] || 0) + Number(st.uncategorizedSpentMonth);
        }

        months.push({ m, ym, hasData: true, income, spent, saved });
    }

    const spentMonths = months.filter(x => x.hasData && x.spent > 0);
    const maxMonth = spentMonths.length ? spentMonths.reduce((a, b) => (b.spent > a.spent ? b : a), spentMonths[0]) : null;
    const minMonth = spentMonths.length ? spentMonths.reduce((a, b) => (b.spent < a.spent ? b : a), spentMonths[0]) : null;
    const avgMonthlySpent = activeMonthsCount > 0 ? totalSpent / activeMonthsCount : 0;
    const savingsRate = totalIncome > 0 ? Math.round((totalSaved / totalIncome) * 100) : 0;

    const yearTxs = (state.transactions || []).filter(tx => !tx.isPending && String(tx.ym || '').startsWith(yStr + '-'));
    const antTxs = yearTxs.filter(tx => tx.type === 'regular' && Number(tx.amount || 0) > 0 && Number(tx.amount || 0) <= 10);
    const antSum = antTxs.reduce((s, tx) => s + Number(tx.amount || 0), 0);
    const completedGoals = (state.savingsGoals || []).filter(g => Number(g.targetAmount || 0) > 0 && Number(g.savedAmount || 0) >= Number(g.targetAmount || 0)).length;

    const categoryRanking = Object.entries(catTotals)
        .map(([cid, amount]) => {
            const cat = getCategoryById(cid);
            return {
                id: cid,
                name: cat.name,
                emoji: cat.emoji,
                color: cat.color || '#64748B',
                amount,
                monthlyAvg: activeMonthsCount > 0 ? amount / activeMonthsCount : amount,
                pct: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0
            };
        })
        .sort((a, b) => b.amount - a.amount);

    return {
        year,
        months,
        activeMonthsCount,
        totalIncome,
        totalSpent,
        totalSaved,
        savingsRate,
        avgMonthlySpent,
        maxMonth,
        minMonth,
        bestStreak,
        txCount: yearTxs.length,
        antCount: antTxs.length,
        antSum,
        completedGoals,
        categoryRanking
    };
}

function renderAnnualWrappedModal(selectedYear) {
    const years = getAvailableAnnualYears();
    const year = years.includes(Number(selectedYear)) ? Number(selectedYear) : years[0];
    const pillsEl = document.getElementById('annual-year-pills');
    const bodyEl = document.getElementById('annual-wrapped-body');
    const titleEl = document.getElementById('annual-wrapped-title');
    if (titleEl) titleEl.textContent = `${t('annual_modal_title')} ${year}`;

    if (pillsEl) {
        pillsEl.innerHTML = years.map(y => `
          <button type="button" class="annual-year-pill${y === year ? ' active' : ''}" data-annual-year="${y}">${y}</button>
        `).join('');
        pillsEl.querySelectorAll('[data-annual-year]').forEach(btn => {
            btn.addEventListener('click', () => {
                triggerHaptic(6);
                renderAnnualWrappedModal(Number(btn.getAttribute('data-annual-year')));
            });
        });
    }

    if (!bodyEl) return;
    const data = computeAnnualSummary(year);
    const prevYear = year - 1;
    const prevData = years.includes(prevYear) ? computeAnnualSummary(prevYear) : null;
    const hasYoY = Boolean(prevData && prevData.activeMonthsCount > 0);
    const isInk = isInkThemeActive();

    const monthShortLabels = (state.user.language === 'en')
        ? ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
        : (state.user.language === 'es'
            ? ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
            : ['G', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']);

    const monthNameFor = (mObj) => mObj ? formatMonthTitle(mObj.ym).split(' ')[0] : '—';

    let yoyHtml = '';
    if (hasYoY) {
        const savedDiff = data.totalSaved - prevData.totalSaved;
        const spentDiff = data.totalSpent - prevData.totalSpent;
        const spentPct = prevData.totalSpent > 0 ? Math.round((spentDiff / prevData.totalSpent) * 100) : 0;
        const savedPct = prevData.totalSaved > 0 ? Math.round((savedDiff / prevData.totalSaved) * 100) : 0;
        const rateDiff = data.savingsRate - prevData.savingsRate;
        yoyHtml = `
          <div class="annual-yoy-banner">
            <strong>${escapeHtml(t('annual_yoy_title', { prevYear }))}</strong>
            <div class="annual-yoy-chips privacy-sensitive">
              <span class="annual-yoy-chip ${savedDiff >= 0 ? 'good' : 'warn'}">${escapeHtml(t('annual_kpi_saved'))}: ${savedDiff >= 0 ? '+' : ''}${formatMoney(savedDiff)}${prevData.totalSaved > 0 ? ` (${savedPct >= 0 ? '+' : ''}${savedPct}%)` : ''}</span>
              <span class="annual-yoy-chip ${spentDiff <= 0 ? 'good' : 'warn'}">${escapeHtml(t('annual_kpi_spent'))}: ${spentDiff >= 0 ? '+' : ''}${formatMoney(spentDiff)}${prevData.totalSpent > 0 ? ` (${spentPct >= 0 ? '+' : ''}${spentPct}%)` : ''}</span>
              <span class="annual-yoy-chip ${rateDiff >= 0 ? 'good' : 'warn'}">${escapeHtml(t('annual_kpi_rate'))}: ${rateDiff >= 0 ? '+' : ''}${rateDiff} pts</span>
            </div>
          </div>
        `;
    } else {
        yoyHtml = `<div class="annual-yoy-banner"><span class="small-muted">${escapeHtml(t('annual_yoy_none'))}</span></div>`;
    }

    // Build 12-month SVG bar chart with Max, Min, and Avg dashed line
    const maxBarVal = Math.max(10, ...data.months.map(m => m.spent));
    const chartH = 112;
    const chartW = 340;
    const barSlot = chartW / 12;
    const avgY = Math.round(chartH - (data.avgMonthlySpent / maxBarVal) * (chartH - 18));
    const barsSvg = data.months.map((mObj, idx) => {
        const h = mObj.spent > 0 ? Math.max(6, Math.round((mObj.spent / maxBarVal) * (chartH - 22))) : 2;
        const x = Math.round(idx * barSlot + 5);
        const y = chartH - h;
        const w = Math.max(10, Math.round(barSlot - 10));
        const isMax = data.maxMonth && data.maxMonth.m === mObj.m && mObj.spent > 0;
        const isMin = data.minMonth && data.minMonth.m === mObj.m && mObj.spent > 0 && (!isMax || data.activeMonthsCount === 1);
        let fill = isInk ? 'currentColor' : 'var(--accent)';
        let opacity = mObj.spent > 0 ? '0.82' : '0.18';
        if (!isInk && isMax) { fill = '#EF4444'; opacity = '0.96'; }
        else if (!isInk && isMin) { fill = '#10B981'; opacity = '0.96'; }
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" opacity="${opacity}" />
          <text x="${x + w / 2}" y="${chartH + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity="0.72">${monthShortLabels[idx]}</text>
        `;
    }).join('');

    const prevCatMap = {};
    if (hasYoY) {
        prevData.categoryRanking.forEach(c => { prevCatMap[c.id] = c.amount; });
    }

    const catsHtml = data.categoryRanking.length > 0
        ? data.categoryRanking.slice(0, 8).map(c => {
            const effCol = getEffectiveColor(c.color);
            let yoyTag = '';
            if (hasYoY && prevCatMap[c.id] > 0) {
                const dPct = Math.round(((c.amount - prevCatMap[c.id]) / prevCatMap[c.id]) * 100);
                yoyTag = ` · ${dPct >= 0 ? '+' : ''}${dPct}% vs ${prevYear}`;
            }
            return `
              <div class="annual-cat-row">
                <div class="annual-cat-top">
                  <span class="annual-cat-name">
                    <span class="cat-emoji" style="width:24px;height:24px;font-size:0.8rem;${getCategoryEmojiInlineStyle(effCol, isInk)}">${renderCategoryGlyph(c.emoji)}</span>
                    <span>${escapeHtml(c.name)}</span>
                  </span>
                  <strong class="privacy-sensitive">${formatMoney(c.amount)} (${c.pct}%)</strong>
                </div>
                <div class="cat-progress-track" style="height:5px;">
                  <div class="cat-progress-fill" style="${getCategoryFillInlineStyle(Math.min(100, c.pct), effCol, isInk)}"></div>
                </div>
                <div class="annual-cat-meta privacy-sensitive">
                  <span>${escapeHtml(t('annual_chart_avg', { avg: formatMoney(c.monthlyAvg) }))}${escapeHtml(yoyTag)}</span>
                </div>
              </div>
            `;
        }).join('')
        : `<p class="small-muted" style="text-align:center;padding:8px 0;">${escapeHtml(t('annual_cats_empty'))}</p>`;

    bodyEl.innerHTML = `
      ${yoyHtml}
      <div class="annual-kpi-grid">
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_income'))}</span>
          <span class="annual-kpi-val privacy-sensitive">${formatMoney(data.totalIncome)}</span>
        </div>
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_spent'))}</span>
          <span class="annual-kpi-val privacy-sensitive">${formatMoney(data.totalSpent)}</span>
        </div>
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_saved'))}</span>
          <span class="annual-kpi-val privacy-sensitive">${formatMoney(data.totalSaved)}</span>
        </div>
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_rate'))}</span>
          <span class="annual-kpi-val">${data.savingsRate}%</span>
        </div>
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_max'))}</span>
          <span class="annual-kpi-val privacy-sensitive">${data.maxMonth ? formatMoney(data.maxMonth.spent) : '—'}</span>
          <span class="annual-kpi-sub">${escapeHtml(monthNameFor(data.maxMonth))}</span>
        </div>
        <div class="annual-kpi-card">
          <span class="annual-kpi-label">${escapeHtml(t('annual_kpi_min'))}</span>
          <span class="annual-kpi-val privacy-sensitive">${data.minMonth ? formatMoney(data.minMonth.spent) : '—'}</span>
          <span class="annual-kpi-sub">${escapeHtml(monthNameFor(data.minMonth))}</span>
        </div>
      </div>

      <div class="annual-section-card">
        <div class="annual-section-head">
          <strong>${escapeHtml(t('annual_chart_title'))}</strong>
          <span class="badge-tag nowrap-pill privacy-sensitive">${escapeHtml(t('annual_chart_avg', { avg: formatMoney(data.avgMonthlySpent) }))}</span>
        </div>
        <svg viewBox="0 0 ${chartW} ${chartH + 20}" width="100%" height="136" style="display:block;color:var(--text-primary);" aria-hidden="true">
          ${data.avgMonthlySpent > 0 ? `<line x1="2" y1="${avgY}" x2="${chartW - 2}" y2="${avgY}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.45" />` : ''}
          ${barsSvg}
        </svg>
      </div>

      <div class="annual-section-card">
        <div class="annual-section-head">
          <strong>${escapeHtml(t('annual_cats_title'))}</strong>
        </div>
        <div class="annual-cat-list">${catsHtml}</div>
      </div>

      <div class="annual-section-card">
        <div class="annual-section-head">
          <strong>${escapeHtml(t('annual_hl_title'))}</strong>
        </div>
        <div class="annual-highlights-grid">
          <div class="annual-kpi-card">
            <span class="annual-kpi-label">${escapeHtml(t('annual_hl_streak'))}</span>
            <span class="annual-kpi-val">${data.bestStreak} m</span>
          </div>
          <div class="annual-kpi-card">
            <span class="annual-kpi-label">${escapeHtml(t('annual_hl_txs'))}</span>
            <span class="annual-kpi-val">${data.txCount}</span>
          </div>
          <div class="annual-kpi-card">
            <span class="annual-kpi-label">${escapeHtml(t('annual_hl_goals'))}</span>
            <span class="annual-kpi-val">${data.completedGoals}</span>
          </div>
          <div class="annual-kpi-card">
            <span class="annual-kpi-label">${escapeHtml(t('annual_hl_ants'))}</span>
            <span class="annual-kpi-val privacy-sensitive">${formatMoney(data.antSum)}</span>
            <span class="annual-kpi-sub">${data.antCount} tx</span>
          </div>
        </div>
      </div>
    `;
}

function openAnnualWrappedModal(year) {
    const modal = document.getElementById('modal-annual-wrapped');
    if (!modal) return;
    renderAnnualWrappedModal(year);
    modal.classList.remove('hidden');
}

function initAnnualWrappedBindings() {
    const btnOpen = document.getElementById('btn-open-annual-wrapped');
    const btnClose = document.getElementById('btn-annual-wrapped-close');
    const modal = document.getElementById('modal-annual-wrapped');
    if (btnOpen) {
        btnOpen.addEventListener('click', () => {
            triggerHaptic(8);
            const activeY = Number(String(getActiveViewYm() || '').slice(0, 4)) || new Date().getFullYear();
            openAnnualWrappedModal(activeY);
        });
    }
    if (btnClose) {
        btnClose.addEventListener('click', () => {
            triggerHaptic(6);
            if (modal) modal.classList.add('hidden');
        });
    }
    if (modal) {
        modal.addEventListener('click', e => {
            if (e.target === modal) modal.classList.add('hidden');
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
        }
    });
}

function initAnnouncementsBindings() {
    loadCachedAnnouncements();
    updateAnnouncementsBadges();

    const btnDrawerNews = document.getElementById('btn-drawer-news');
    const btnRefresh = document.getElementById('btn-announcements-refresh');
    const btnClose = document.getElementById('btn-announcements-close');
    const modal = document.getElementById('modal-announcements');

    if (btnDrawerNews) {
        btnDrawerNews.addEventListener('click', () => {
            closeSideDrawer();
            triggerHaptic(8);
            openAnnouncementsModal(true);
        });
    }
    if (btnRefresh) {
        btnRefresh.addEventListener('click', () => {
            triggerHaptic(6);
            fetchAnnouncements({ autoPopup: false, showStatusInModal: true });
        });
    }
    if (btnClose) {
        btnClose.addEventListener('click', () => {
            triggerHaptic(6);
            closeAnnouncementsModal();
        });
    }
    if (modal) {
        modal.addEventListener('click', e => {
            if (e.target === modal) closeAnnouncementsModal();
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            closeAnnouncementsModal();
        }
    });
}

/* --- 18. NAVEGACIÓ TÀCTIL ELÀSTICA PER SWIPE LATERAL I TRANSICIONS NATIVES --- */
function initSwipeNavigation() {
    const mainArea = document.querySelector('.main-scroll-area');
    if (!mainArea) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let lockedAxis = null;
    let ignoreSwipe = false;
    let activePageEl = null;
    let activeIdx = -1;

    const isAnyOverlayOpen = () => {
        const drawer = document.getElementById('side-drawer');
        if (drawer && drawer.classList.contains('open')) return true;
        if (document.querySelector('.modal-backdrop:not(.hidden)')) return true;
        const wrapped = document.getElementById('wrapped-modal');
        if (wrapped && !wrapped.classList.contains('hidden')) return true;
        return false;
    };

    const isGuardedSwipeTarget = (target) => {
        if (!target || typeof target.closest !== 'function') return false;
        const tag = (target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'canvas') return true;
        return Boolean(
            target.closest('input, textarea, select, canvas, button.seg-btn, .analytics-filter-pills, .tl-quick-type-pills, .tl-Multi-pills, .hero-summary-card, .draggable-cat-item')
        );
    };

    const clearDragStyles = (el) => {
        if (!el) return;
        el.style.transition = '';
        el.style.transform = '';
        el.style.opacity = '';
        el.style.willChange = '';
    };

    mainArea.addEventListener('touchstart', e => {
        lockedAxis = null;
        activePageEl = null;
        activeIdx = -1;

        if (!e.touches || e.touches.length !== 1 || isAnyOverlayOpen() || isGuardedSwipeTarget(e.target)) {
            ignoreSwipe = true;
            return;
        }

        const currentVisibleId = MAIN_TAB_ORDER.find(id => {
            const el = document.getElementById(id);
            return el && !el.classList.contains('hidden');
        });
        if (!currentVisibleId) {
            ignoreSwipe = true;
            return;
        }

        ignoreSwipe = false;
        activePageEl = document.getElementById(currentVisibleId);
        activeIdx = MAIN_TAB_ORDER.indexOf(currentVisibleId);
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = performance.now();
    }, { passive: true });

    mainArea.addEventListener('touchmove', e => {
        if (ignoreSwipe || !activePageEl || !e.touches || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;

        if (!lockedAxis) {
            if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
                lockedAxis = 'y';
                return;
            }
            if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
                lockedAxis = 'x';
                if (activePageEl._tabAnimTimer) {
                    clearTimeout(activePageEl._tabAnimTimer);
                    activePageEl._tabAnimTimer = null;
                }
                activePageEl.classList.remove('tab-enter-from-right', 'tab-enter-from-left');
                activePageEl.style.transition = 'none';
                activePageEl.style.willChange = 'transform, opacity';
            } else {
                return;
            }
        }

        if (lockedAxis === 'x') {
            if (e.cancelable) e.preventDefault();
            const atEdge = (dx > 0 && activeIdx === 0) || (dx < 0 && activeIdx === MAIN_TAB_ORDER.length - 1);
            const resistance = atEdge ? 0.10 : 0.28;
            const tx = dx * resistance;
            const op = 1 - Math.min(0.22, Math.abs(dx) / 500);
            activePageEl.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
            activePageEl.style.opacity = op.toFixed(3);
        }
    }, { passive: false });

    const finishSwipe = (e, isEnd) => {
        if (ignoreSwipe || lockedAxis !== 'x' || !activePageEl) {
            lockedAxis = null;
            activePageEl = null;
            activeIdx = -1;
            return;
        }

        const el = activePageEl;
        const curIdx = activeIdx;
        const touch = (e.changedTouches && e.changedTouches[0]) || null;
        const dx = touch ? (touch.clientX - touchStartX) : 0;
        const dt = performance.now() - touchStartTime;

        lockedAxis = null;
        activePageEl = null;
        activeIdx = -1;

        const nextIdx = dx < 0 ? curIdx + 1 : curIdx - 1;
        const shouldSwitch = isEnd && (Math.abs(dx) >= 56 || (Math.abs(dx) >= 32 && dt < 220));

        if (shouldSwitch && nextIdx >= 0 && nextIdx < MAIN_TAB_ORDER.length) {
            clearDragStyles(el);
            triggerHaptic(8);
            switchActiveTabPage(MAIN_TAB_ORDER[nextIdx], dx < 0 ? 'left' : 'right');
            return;
        }

        el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
        el.style.transform = 'translate3d(0, 0, 0)';
        el.style.opacity = '1';
        const onSpringEnd = () => {
            clearDragStyles(el);
            if (el._swipeSpringTimer) {
                clearTimeout(el._swipeSpringTimer);
                el._swipeSpringTimer = null;
            }
        };
        el.addEventListener('transitionend', onSpringEnd, { once: true });
        el._swipeSpringTimer = setTimeout(onSpringEnd, 240);
    };

    mainArea.addEventListener('touchend', e => finishSwipe(e, true), { passive: true });
    mainArea.addEventListener('touchcancel', e => finishSwipe(e, false), { passive: true });

    // Bonus: lliscar cap a l'esquerra sobre el calaix lateral (#side-drawer) per tancar-lo
    const drawer = document.getElementById('side-drawer');
    if (drawer) {
        let dStartX = 0;
        let dStartY = 0;
        let dTracking = false;
        drawer.addEventListener('touchstart', e => {
            if (!drawer.classList.contains('open') || !e.touches || e.touches.length !== 1) {
                dTracking = false;
                return;
            }
            dTracking = true;
            dStartX = e.touches[0].clientX;
            dStartY = e.touches[0].clientY;
        }, { passive: true });
        drawer.addEventListener('touchend', e => {
            if (!dTracking || !drawer.classList.contains('open') || !e.changedTouches || e.changedTouches.length !== 1) {
                dTracking = false;
                return;
            }
            dTracking = false;
            const dx = e.changedTouches[0].clientX - dStartX;
            const dy = e.changedTouches[0].clientY - dStartY;
            if (dx < -55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                triggerHaptic(6);
                closeSideDrawer();
            }
        }, { passive: true });
    }
}

function initHorizontalSwipeNavigation() {
    return initSwipeNavigation();
}

document.addEventListener('DOMContentLoaded', () => {
    applyPlatformAttributes();
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        const standaloneMql = window.matchMedia('(display-mode: standalone)');
        if (standaloneMql && typeof standaloneMql.addEventListener === 'function') {
            standaloneMql.addEventListener('change', applyPlatformAttributes);
        }
    }

    registerServiceWorkerWithUpdater();

    ensureV56StateStructure();
    applyThemeAndLanguage();
    initOnboarding();
    initSwipeNavigation();

    document.addEventListener('click', e => {
        const helpBtn = e.target.closest('.help-q-btn');
        if (helpBtn) {
            e.preventDefault();
            e.stopPropagation();
            openContextualHelp(helpBtn.getAttribute('data-help'));
        }
    });

    const specialsHeaderBtn = document.getElementById('btn-header-specials');
    if (specialsHeaderBtn) {
        specialsHeaderBtn.addEventListener('click', () => {
            triggerHaptic(8);
            const isAlreadyOpen = !document.getElementById('tab-specials').classList.contains('hidden');
            switchActiveTabPage(isAlreadyOpen ? 'tab-home' : 'tab-specials');
        });
    }
    const backFromSpecialsBtn = document.getElementById('btn-back-from-specials');
    if (backFromSpecialsBtn) {
        backFromSpecialsBtn.addEventListener('click', () => {
            switchActiveTabPage('tab-home');
        });
    }

    const btnNewGoal = document.getElementById('btn-new-savings-goal');
    if (btnNewGoal) {
        btnNewGoal.addEventListener('click', () => openSavingsGoalCreatorModal());
    }
    const btnBackMonth = document.getElementById('btn-switch-back-month');
    if (btnBackMonth) {
        btnBackMonth.addEventListener('click', () => {
            heroShowAccumulated = false;
            triggerHaptic(8);
            renderAll();
        });
    }

    document.querySelectorAll('#tl-view-mode-toggle [data-tl-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            timelineViewMode = btn.getAttribute('data-tl-mode') || 'list';
            document.querySelectorAll('#tl-view-mode-toggle [data-tl-mode]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            triggerHaptic(8);
            renderTimelineTab();
        });
    });

    const btnToggleFilters = document.getElementById('btn-toggle-tl-filters');
    const accumPanel = document.getElementById('tl-accum-filters-panel');
    if (btnToggleFilters && accumPanel) {
        btnToggleFilters.addEventListener('click', () => {
            accumPanel.classList.toggle('hidden');
            triggerHaptic(6);
        });
    }

    document.querySelectorAll('#tl-date-mode-pills [data-date-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            tlFilterState.dateMode = btn.getAttribute('data-date-mode') || 'cycle';
            document.querySelectorAll('#tl-date-mode-pills [data-date-mode]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            triggerHaptic(6);
            renderTimelineTab();
        });
    });

    const tlMonthSel = document.getElementById('tl-date-month-select');
    if (tlMonthSel) {
        tlMonthSel.addEventListener('change', () => {
            tlFilterState.selectedYm = tlMonthSel.value;
            renderTimelineTab();
        });
    }

    document.querySelectorAll('#tl-more-multi-pills [data-more-flag]').forEach(btn => {
        btn.addEventListener('click', () => {
            const flag = btn.getAttribute('data-more-flag');
            if (tlFilterState.flags.includes(flag)) {
                tlFilterState.flags = tlFilterState.flags.filter(f => f !== flag);
                btn.classList.remove('active');
            } else {
                tlFilterState.flags.push(flag);
                btn.classList.add('active');
            }
            triggerHaptic(6);
            renderTimelineTab();
        });
    });

    document.querySelectorAll('#tl-quick-type-pills [data-tl-type]').forEach(btn => {
        btn.addEventListener('click', () => {
            tlQuickTypeFilter = btn.getAttribute('data-tl-type') || 'all';
            document.querySelectorAll('#tl-quick-type-pills [data-tl-type]').forEach(b => {
                b.classList.toggle('active', b === btn);
            });
            triggerHaptic(6);
            renderTimelineTab();
        });
    });

    const btnResetFilters = document.getElementById('btn-reset-tl-filters');
    if (btnResetFilters) {
        btnResetFilters.addEventListener('click', () => {
            tlQuickTypeFilter = 'all';
            tlFilterState = { dateMode: 'cycle', selectedYm: getActiveViewYm(), categories: [], flags: [], tags: [] };
            const tlSearchReset = document.getElementById('timeline-search-input');
            if (tlSearchReset) tlSearchReset.value = '';
            document.querySelectorAll('#tl-quick-type-pills [data-tl-type]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-tl-type') === 'all');
            });
            document.querySelectorAll('#tl-date-mode-pills [data-date-mode]').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-date-mode') === 'cycle');
            });
            document.querySelectorAll('#tl-more-multi-pills [data-more-flag]').forEach(b => b.classList.remove('active'));
            triggerHaptic(10);
            renderTimelineTab();
        });
    }

    const tlSearch = document.getElementById('timeline-search-input');
    if (tlSearch) {
        tlSearch.addEventListener('input', () => renderTimelineTab());
    }

    document.querySelectorAll('#donut-mode-selector [data-donut-mode]').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            donutDisplayMode = btn.getAttribute('data-donut-mode') || 'month';
            selectedDonutSliceIndex = null;
            document.querySelectorAll('#donut-mode-selector [data-donut-mode]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            triggerHaptic(8);
            renderAnalyticsTab();
        });
    });

    const analyticsMonthTrigger = document.getElementById('analytics-month-trigger');
    if (analyticsMonthTrigger) {
        analyticsMonthTrigger.addEventListener('click', openMonthSelectorModal);
    }

    document.querySelectorAll('#analytics-filter-pills [data-af]').forEach(btn => {
        btn.addEventListener('click', () => {
            analyticsFilterMode = btn.getAttribute('data-af') || 'all';
            selectedDonutSliceIndex = null;
            document.querySelectorAll('#analytics-filter-pills [data-af]').forEach(b => {
                b.classList.toggle('active', b === btn);
            });
            triggerHaptic(8);
            renderAnalyticsTab();
        });
    });

    const kpiSavingsCard = document.getElementById('kpi-savings-card');
    if (kpiSavingsCard) {
        kpiSavingsCard.addEventListener('click', () => {
            openChartDetailModal('savings');
        });
    }

    const btnToggleHistoryDetails = document.getElementById('btn-toggle-history-details');
    if (btnToggleHistoryDetails) {
        btnToggleHistoryDetails.addEventListener('click', e => {
            e.stopPropagation();
            historyDetailsExpanded = !historyDetailsExpanded;
            triggerHaptic(8);
            drawInteractiveStackedHistoryChart();
        });
    }

    const modalChartDetail = document.getElementById('modal-chart-detail');
    if (modalChartDetail) {
        modalChartDetail.addEventListener('click', e => {
            if (e.target === modalChartDetail) closeChartDetailModal();
        });
    }
    const btnCloseChartModal = document.getElementById('btn-close-chart-modal');
    if (btnCloseChartModal) {
        btnCloseChartModal.addEventListener('click', e => {
            e.stopPropagation();
            closeChartDetailModal();
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && activeChartModalKind) {
            closeChartDetailModal();
        }
    });

    attachMathPreview(document.getElementById('expense-amount'), document.getElementById('expense-calc-preview'));
    attachMathPreview(document.getElementById('extra-income-amount'), document.getElementById('extra-income-calc-preview'));

    window.addEventListener('beforeinstallprompt', e => {
        e.preventDefault();
        deferredInstallPrompt = e;
        updateInstallBannerUI();
    });

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        isPwaInstalled = true;
        updateInstallBannerUI();
    });

    const btnInstallPwa = document.getElementById('btn-install-pwa');
    if (btnInstallPwa) {
        btnInstallPwa.addEventListener('click', async () => {
            if (!deferredInstallPrompt) return;
            try {
                await deferredInstallPrompt.prompt();
                const choice = await deferredInstallPrompt.userChoice;
                if (choice && choice.outcome === 'accepted') {
                    isPwaInstalled = true;
                }
            } catch (_) { }
            deferredInstallPrompt = null;
            updateInstallBannerUI();
        });
    }

    const monthTrigger = document.getElementById('month-selector-trigger');
    if (monthTrigger) {
        monthTrigger.addEventListener('click', openMonthSelectorModal);
    }
    const returnCurBtn = document.getElementById('btn-return-current-month');
    if (returnCurBtn) {
        returnCurBtn.addEventListener('click', () => {
            viewingYearMonth = state.currentYearMonth;
            triggerHaptic(10);
            renderAll();
        });
    }

    const btnOnbImport = document.getElementById('btn-onb-import-backup');
    if (btnOnbImport) {
        btnOnbImport.addEventListener('click', () => {
            const fileInp = document.getElementById('import-backup-input');
            fileInp.value = '';
            fileInp.click();
        });
    }

    const importInput = document.getElementById('import-backup-input');
    if (importInput) {
        importInput.addEventListener('change', e => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onerror = () => {
                showSmartAlert("alert", t('backup_import_error_title'), t('backup_import_error_msg'));
            };
            reader.onload = ev => {
                try {
                    const rawJson = JSON.parse(ev.target.result);
                    state = migrateAndMergeBackup(rawJson);
                    ensureV56StateStructure();
                    viewingYearMonth = state.currentYearMonth;
                    ensureCurrentMonthCycle(state.currentYearMonth);
                    saveState();
                    document.getElementById('modal-settings-panel').classList.add('hidden');
                    initOnboarding();
                    showSmartAlert("check", t('backup_import_success_title'), t('backup_import_success_msg'));
                } catch (_) {
                    showSmartAlert("alert", t('backup_import_error_title'), t('backup_import_error_msg'));
                }
            };
            reader.readAsText(file);
        });
    }

    const privBtn = document.getElementById('btn-privacy-toggle');
    if (privBtn) {
        privBtn.addEventListener('click', () => {
            state.user.privacyMode = !state.user.privacyMode;
            saveState();
            triggerHaptic(8);
            if (state.user.onboardingCompleted) {
                renderAll();
            } else {
                applyThemeAndLanguage();
            }
        });
    }

    const drawerPrivToggle = document.getElementById('drawer-privacy-toggle');
    if (drawerPrivToggle) {
        drawerPrivToggle.addEventListener('change', e => {
            state.user.privacyMode = Boolean(e.target.checked);
            saveState();
            triggerHaptic(8);
            if (state.user.onboardingCompleted) {
                renderAll();
            } else {
                applyThemeAndLanguage();
            }
        });
    }

    const drawerUserSummary = document.getElementById('drawer-user-identity-bar') || document.querySelector('#side-drawer .user-profile-summary');
    if (drawerUserSummary) {
        drawerUserSummary.style.cursor = 'pointer';
        drawerUserSummary.addEventListener('click', () => openSettingsModal('profile'));
    }

    document.querySelectorAll('#drawer-menu-tone-toggle [data-menu-tone]').forEach(btn => {
        btn.addEventListener('click', () => {
            const chosenTone = btn.getAttribute('data-menu-tone');
            if (!['auto', 'dark', 'light'].includes(chosenTone)) return;
            state.user.menuTone = chosenTone;
            saveState();
            triggerHaptic(8);
            applyThemeAndLanguage();
        });
    });

    document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
            const newLang = btn.getAttribute('data-lang');
            if (!I18N[newLang]) return;
            state.user.language = newLang;
            // Actualitza noms de categories per defecte si no han estat personalitzades
            state.categories.forEach(cat => {
                if (!DEFAULT_CAT_IDS.includes(cat.id)) return;
                const defaultNamesAllLangs = ['ca', 'es', 'en'].map(l => getDefaultCategoryName(cat.id, l));
                if (defaultNamesAllLangs.includes(cat.name)) {
                    cat.name = getDefaultCategoryName(cat.id, newLang);
                }
            });
            saveState();
            applyThemeAndLanguage();
            if (state.user.onboardingCompleted) {
                renderAll();
            } else {
                renderOnboardingStep();
            }
        });
    });

    document.addEventListener('click', e => {
        const themeBtn = e.target.closest('[data-theme-val]');
        if (themeBtn) {
            const chosen = themeBtn.getAttribute('data-theme-val');
            state.user.themeMode = normalizeThemeId(chosen);
            if (state.user.syncPaletteWithTheme !== false) {
                syncAllColorsWithActiveTheme();
            }
            saveState();
            applyThemeAndLanguage();
            if (state.user.onboardingCompleted) {
                renderAll();
            }
        }
    });

    document.getElementById('btn-onb-next').addEventListener('click', () => {
        if (currentOnboardingStep === 2) {
            const fnInput = document.getElementById('onb-firstname');
            const lnInput = document.getElementById('onb-lastname');
            const bdInput = document.getElementById('onb-birthdate');
            const errMsg = document.getElementById('onb-step2-error');
            const fn = fnInput.value.trim();
            const ln = lnInput.value.trim();
            const bd = bdInput.value.trim();
            const parsedBd = parseLocalIsoDate(bd);
            const validBd = Boolean(parsedBd && parsedBd.getFullYear() >= 1900 && bd <= formatLocalIsoDate(new Date()));

            fnInput.classList.toggle('input-error', !fn);
            lnInput.classList.toggle('input-error', !ln);
            bdInput.classList.toggle('input-error', !validBd);

            if (!fn || !ln || !validBd) {
                errMsg.classList.remove('hidden');
                triggerHaptic(25);
                return;
            }
            errMsg.classList.add('hidden');
            state.user.firstName = fn;
            state.user.lastName = ln;
            state.user.birthDate = bd;
        } else if (currentOnboardingStep === 3) {
            const incInp = document.getElementById('onb-base-income');
            const cycInp = document.getElementById('onb-cycle-day');
            const savInp = document.getElementById('onb-initial-savings');
            const giftInp = document.getElementById('onb-initial-gifts');

            state.user.baseMonthlyIncome = toNonNegNumber(incInp.value, 1000);
            state.user.cycleStartDay = parseClampedInt(cycInp.value, 1, 28, 1);
            state.user.totalAccumulatedSavings = toNonNegNumber(savInp.value, 0);
            state.user.giftWalletBalance = toNonNegNumber(giftInp.value, 0);

            incInp.value = String(state.user.baseMonthlyIncome);
            cycInp.value = String(state.user.cycleStartDay);
            savInp.value = String(state.user.totalAccumulatedSavings);
            giftInp.value = String(state.user.giftWalletBalance);
            syncOnboardingCycleWithUser(state.currentYearMonth);
        }

        if (currentOnboardingStep < 5) {
            currentOnboardingStep++;
            renderOnboardingStep();
        } else {
            const step5Err = document.getElementById('onb-step5-error');
            if (onbNotifChoice !== 'allow' && onbNotifChoice !== 'deny') {
                if (step5Err) step5Err.classList.remove('hidden');
                triggerHaptic(25);
                return;
            }
            if (step5Err) step5Err.classList.add('hidden');

            if (onbNotifChoice === 'allow') {
                state.notifications.monthlySummary = document.getElementById('onb-notif-monthly').checked;
                state.notifications.inactivityReminder = document.getElementById('onb-notif-inactivity').checked;
                const bAlert = document.getElementById('onb-notif-budget-alerts');
                if (bAlert) state.notifications.budgetAlerts = bAlert.checked;
            } else {
                state.notifications.monthlySummary = false;
                state.notifications.inactivityReminder = false;
                state.notifications.budgetAlerts = false;
            }

            state.user.notifDecisionMade = true;
            state.user.notifDecisionChoice = onbNotifChoice;
            state.user.onboardingCompleted = true;
            state.user.hasSeenTutorial = false;
            state.user.seenTutorials = {};
            markUserActivityNow();
            state.currentYearMonth = getEffectiveYearMonthForDate(new Date());
            viewingYearMonth = state.currentYearMonth;
            syncOnboardingCycleWithUser(state.currentYearMonth);
            saveState();
            triggerHaptic(20);
            initOnboarding();
            setTimeout(() => {
                const showedTut = (state.user.onboardingCompleted && state.user.hasSeenTutorial === false)
                    ? maybeShowContextualTutorial('home')
                    : false;
                if (!showedTut) {
                    fetchAnnouncements({ autoPopup: true, showStatusInModal: false });
                } else {
                    fetchAnnouncements({ autoPopup: false, showStatusInModal: false });
                }
            }, 350);
        }
    });

    const btnOnbNotifAllow = document.getElementById('btn-onb-notif-allow');
    const btnOnbNotifDeny = document.getElementById('btn-onb-notif-deny');
    if (btnOnbNotifAllow) {
        btnOnbNotifAllow.addEventListener('click', async () => {
            onbNotifChoice = 'allow';
            const mEl = document.getElementById('onb-notif-monthly');
            const iEl = document.getElementById('onb-notif-inactivity');
            const bEl = document.getElementById('onb-notif-budget-alerts');
            if (mEl) mEl.checked = true;
            if (iEl) iEl.checked = true;
            if (bEl) bEl.checked = true;
            syncOnbNotifChoiceUI();
            triggerHaptic(10);
            try {
                if (typeof Notification !== 'undefined' && typeof Notification.requestPermission === 'function') {
                    await Notification.requestPermission();
                }
            } catch (_) { }
        });
    }
    if (btnOnbNotifDeny) {
        btnOnbNotifDeny.addEventListener('click', () => {
            onbNotifChoice = 'deny';
            const mEl = document.getElementById('onb-notif-monthly');
            const iEl = document.getElementById('onb-notif-inactivity');
            const bEl = document.getElementById('onb-notif-budget-alerts');
            if (mEl) mEl.checked = false;
            if (iEl) iEl.checked = false;
            if (bEl) bEl.checked = false;
            syncOnbNotifChoiceUI();
            triggerHaptic(8);
        });
    }

    document.getElementById('btn-onb-prev').addEventListener('click', () => {
        if (currentOnboardingStep > 1) {
            currentOnboardingStep--;
            renderOnboardingStep();
        }
    });

    const btnOnbAddCat = document.getElementById('btn-onb-add-cat');
    if (btnOnbAddCat) {
        btnOnbAddCat.addEventListener('click', () => {
            openCustomCategoryCreatorModal(null, () => renderOnboardingCategoriesEditor());
        });
    }
    const btnOnbAddPer = document.getElementById('btn-onb-add-periodic');
    if (btnOnbAddPer) {
        btnOnbAddPer.addEventListener('click', () => {
            openCustomPeriodicCreatorModal(null, () => renderOnboardingCategoriesEditor());
        });
    }

    const btnReqNotif = document.getElementById('btn-request-notif-perm');
    if (btnReqNotif) {
        btnReqNotif.addEventListener('click', () => {
            requestDeviceNotificationPermission();
        });
    }

    // Gir 3D físic de 2 cares de la Hero Card (Pressupost Mensual <-> Metes d'Estalvi)
    const heroCardEl = document.getElementById('hero-toggle-card');
    if (heroCardEl) {
        heroCardEl.addEventListener('click', e => {
            if (
                e.target.closest('#hero-gift-conditional-row') ||
                e.target.closest('#btn-hero-back-new-goal') ||
                e.target.closest('#btn-hero-savings-to-month') ||
                e.target.closest('#btn-hero-flip-back') ||
                e.target.closest('#hero-tap-hint-el') ||
                e.target.closest('.hero-back-goal-chip')
            ) return;
            toggleHeroFlip();
        });
    }
    const heroTapHint = document.getElementById('hero-tap-hint-el');
    if (heroTapHint) {
        heroTapHint.addEventListener('click', e => {
            e.stopPropagation();
            toggleHeroFlip();
        });
    }
    const btnHeroFlipBack = document.getElementById('btn-hero-flip-back');
    if (btnHeroFlipBack) {
        btnHeroFlipBack.addEventListener('click', e => {
            e.stopPropagation();
            toggleHeroFlip();
        });
    }
    const btnHeroBackNewGoal = document.getElementById('btn-hero-back-new-goal');
    if (btnHeroBackNewGoal) {
        btnHeroBackNewGoal.addEventListener('click', e => {
            e.stopPropagation();
            openSavingsGoalCreatorModal();
        });
    }
    const btnHeroSavingsToMonth = document.getElementById('btn-hero-savings-to-month');
    const s2mModal = document.getElementById('modal-savings-to-month');
    const s2mClose = document.getElementById('btn-s2m-close');
    const s2mConfirm = document.getElementById('btn-s2m-confirm');
    const s2mInput = document.getElementById('s2m-amount-input');
    const s2mAvailEl = document.getElementById('s2m-avail-text');
    const s2mErrEl = document.getElementById('s2m-error-msg');
    if (btnHeroSavingsToMonth && s2mModal) {
        btnHeroSavingsToMonth.addEventListener('click', e => {
            e.stopPropagation();
            triggerHaptic(8);
            const freeSav = getSavingsGoalsSummary().freeSavings;
            if (s2mAvailEl) s2mAvailEl.textContent = t('s2m_avail', { avail: formatMoney(freeSav) });
            if (s2mInput) s2mInput.value = '';
            if (s2mErrEl) { s2mErrEl.textContent = ''; s2mErrEl.classList.add('hidden'); }
            s2mModal.classList.remove('hidden');
            setTimeout(() => s2mInput && s2mInput.focus(), 60);
        });
    }
    if (s2mClose && s2mModal) {
        s2mClose.addEventListener('click', () => s2mModal.classList.add('hidden'));
    }
    if (s2mModal) {
        s2mModal.addEventListener('click', e => { if (e.target === s2mModal) s2mModal.classList.add('hidden'); });
    }
    if (s2mConfirm && s2mModal) {
        s2mConfirm.addEventListener('click', () => {
            if (isCycleClosed(state.currentYearMonth)) {
                s2mModal.classList.add('hidden');
                showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
                return;
            }
            const rawAmt = Number(String(s2mInput ? s2mInput.value : '').replace(',', '.'));
            const amt = Number.isFinite(rawAmt) ? Number(rawAmt.toFixed(2)) : NaN;
            const freeSav = getSavingsGoalsSummary().freeSavings;
            if (!Number.isFinite(amt) || amt <= 0) {
                if (s2mErrEl) { s2mErrEl.textContent = t('s2m_err_invalid'); s2mErrEl.classList.remove('hidden'); }
                return;
            }
            if (amt > freeSav + 0.001) {
                if (s2mErrEl) { s2mErrEl.textContent = t('s2m_err_over', { avail: formatMoney(freeSav) }); s2mErrEl.classList.remove('hidden'); }
                return;
            }
            state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amt).toFixed(2)));
            const curCycle = ensureCurrentMonthCycle(state.currentYearMonth);
            curCycle.extraIncome = Number((Number(curCycle.extraIncome || 0) + amt).toFixed(2));
            const nowDt = new Date();
            state.transactions.unshift({
                id: 'tx_s2m_' + Date.now(),
                ym: state.currentYearMonth,
                categoryId: null,
                type: 'extra_income',
                deductSource: 'month',
                extraTarget: 'from_savings',
                paidFromGoalId: null,
                amount: amt,
                note: t('s2m_title'),
                tag: '',
                date: formatLocalIsoDate(nowDt),
                time: `${String(nowDt.getHours()).padStart(2, '0')}:${String(nowDt.getMinutes()).padStart(2, '0')}`,
                isSharedPending: false,
                isPending: false
            });
            markUserActivityNow();
            saveState();
            s2mModal.classList.add('hidden');
            triggerHaptic(14);
            renderAll();
            showSmartAlert('check', t('s2m_done_title'), t('s2m_done_msg', { amount: formatMoney(amt) }));
        });
    }

    // Commutador Llista | Mosaic 2x2 amb contorn de progrés
    document.querySelectorAll('#cats-layout-toggle [data-layout]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.user.categoriesLayout = btn.getAttribute('data-layout') || 'list';
            saveState();
            triggerHaptic(8);
            renderAll();
            animateBarsFillOnViewEnter();
        });
    });

    document.querySelectorAll('.bottom-nav .nav-item[data-target]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            switchActiveTabPage(targetId);
        });
    });

    document.getElementById('btn-quick-expense').addEventListener('click', () => openExpenseModal('regular'));
    document.getElementById('btn-gift-add').addEventListener('click', () => openExpenseModal('gift_in'));
    document.getElementById('btn-gift-spend').addEventListener('click', () => openExpenseModal('gift_out'));
    document.getElementById('btn-add-planned-irregular').addEventListener('click', () => openExpenseModal('planned_irregular'));
    document.getElementById('btn-add-unexpected').addEventListener('click', () => openExpenseModal('unexpected'));

    document.getElementById('form-add-expense').addEventListener('submit', e => {
        e.preventDefault();
        const mode = document.getElementById('expense-mode').value;
        const editId = document.getElementById('expense-edit-id').value;
        const rawAmountStr = document.getElementById('expense-amount').value;
        const amount = evaluateMathExpression(rawAmountStr);
        const note = document.getElementById('expense-note').value.trim();
        const tagRaw = document.getElementById('expense-tag') ? document.getElementById('expense-tag').value : '';
        const tag = normalizeTagString(tagRaw);
        const date = document.getElementById('expense-date').value;
        const time = (document.getElementById('expense-time') && document.getElementById('expense-time').value) || getCurrentTimeHHMM();
        const isShared = document.getElementById('expense-is-shared') ? document.getElementById('expense-is-shared').checked : false;
        const isPending = (mode === 'planned_irregular' && document.getElementById('expense-is-pending'))
            ? document.getElementById('expense-is-pending').checked
            : false;

        if (isNaN(amount) || amount <= 0) {
            showSmartAlert("alert", t('exp_invalid_amount_title'), t('exp_invalid_amount_msg'));
            return;
        }

        const dateObj = parseLocalIsoDate(date) || new Date();
        const reconciledYm = getEffectiveYearMonthForDate(dateObj);
        const oldTx = editId ? state.transactions.find(x => x.id === editId) : null;
        const isCarriedPendingEdit = Boolean(
            oldTx && oldTx.isPending && date === oldTx.date && (
                isCycleClosed(oldTx.ym) ||
                (oldTx.ym === state.currentYearMonth && isCycleClosed(reconciledYm))
            )
        );
        const effectiveYm = (isCarriedPendingEdit && isCycleClosed(reconciledYm))
            ? state.currentYearMonth
            : reconciledYm;

        if ((oldTx && !oldTx.isPending && isCycleClosed(oldTx.ym)) || isCycleClosed(effectiveYm)) {
            showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
            return;
        }

        let effGift = Math.max(0, Number(state.user.giftWalletBalance || 0));
        let effSavings = Math.max(0, Number(state.user.totalAccumulatedSavings || 0));
        const goalDeltas = {};

        if (oldTx) {
            if (oldTx.type === 'gift_in') effGift = Math.max(0, effGift - Number(oldTx.amount || 0));
            else if (oldTx.type === 'gift_out') effGift += Number(oldTx.amount || 0);
            else if (!oldTx.isPending) {
                if (oldTx.paidFromGoalId) {
                    goalDeltas[oldTx.paidFromGoalId] = (goalDeltas[oldTx.paidFromGoalId] || 0) + Number(oldTx.amount || 0);
                    effSavings += Number(oldTx.amount || 0);
                } else if (oldTx.deductSource === 'savings') {
                    effSavings += Number(oldTx.amount || 0);
                }
            }
        }

        const chosenGoalId = (mode === 'regular' && document.getElementById('expense-goal-source'))
            ? (document.getElementById('expense-goal-source').value || null)
            : null;
        const deductSelEl = document.getElementById('expense-deduct-source');
        const rawIrrSource = (mode === 'planned_irregular' || mode === 'unexpected' || mode === 'regular')
            ? (deductSelEl ? deductSelEl.value : '')
            : '';

        if (mode === 'gift_out') {
            if (amount > effGift + 0.001) {
                showSmartAlert("alert", t('err_overdraft_title'), t('err_gift_overdraft_msg', { avail: formatMoney(effGift) }));
                return;
            }
        } else if ((mode === 'planned_irregular' || mode === 'unexpected') && !isPending) {
            if (rawIrrSource.startsWith('goal:')) {
                const pGoalId = rawIrrSource.replace('goal:', '');
                const g = state.savingsGoals.find(x => x.id === pGoalId);
                const gAvail = g ? Math.max(0, Number(g.savedAmount || 0) + (goalDeltas[g.id] || 0)) : 0;
                if (!g || amount > gAvail + 0.001 || amount > effSavings + 0.001) {
                    showSmartAlert("alert", t('err_overdraft_title'), t('err_goal_overdraft_msg', { avail: formatMoney(Math.min(gAvail, effSavings)) }));
                    return;
                }
            } else if (rawIrrSource === 'savings') {
                const totalGoalsAfter = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount || 0) + (goalDeltas[g.id] || 0)), 0);
                const freeSav = Math.max(0, Number((effSavings - totalGoalsAfter).toFixed(2)));
                if (amount > freeSav + 0.001) {
                    showSmartAlert("alert", t('err_overdraft_title'), t('err_savings_overdraft_msg', { avail: formatMoney(freeSav) }));
                    return;
                }
            }
        } else if (mode === 'regular' && chosenGoalId) {
            const g = state.savingsGoals.find(x => x.id === chosenGoalId);
            const gAvail = g ? Math.max(0, Number(g.savedAmount || 0) + (goalDeltas[g.id] || 0)) : 0;
            if (!g || amount > gAvail + 0.001 || amount > effSavings + 0.001) {
                showSmartAlert("alert", t('err_overdraft_title'), t('err_goal_overdraft_msg', { avail: formatMoney(Math.min(gAvail, effSavings)) }));
                return;
            }
        } else if (mode === 'regular' && !chosenGoalId && rawIrrSource === 'savings') {
            const totalGoalsAfter = state.savingsGoals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount || 0) + (goalDeltas[g.id] || 0)), 0);
            const freeSav = Math.max(0, Number((effSavings - totalGoalsAfter).toFixed(2)));
            if (amount > freeSav + 0.001) {
                showSmartAlert("alert", t('err_overdraft_title'), t('err_savings_overdraft_msg', { avail: formatMoney(freeSav) }));
                return;
            }
        }

        ensureCurrentMonthCycle(effectiveYm);
        const preservedYm = effectiveYm;
        let preservedSettledAmount = 0;
        let preservedOriginalAmount = null;

        if (oldTx) {
            preservedSettledAmount = Number(oldTx.settledAmount || 0);
            preservedOriginalAmount = oldTx.originalAmount || null;

            if (oldTx.type === 'gift_in') state.user.giftWalletBalance = Math.max(0, Number(state.user.giftWalletBalance || 0) - Number(oldTx.amount));
            else if (oldTx.type === 'gift_out') state.user.giftWalletBalance = Number(state.user.giftWalletBalance || 0) + Number(oldTx.amount);
            else if (!oldTx.isPending) {
                if (oldTx.paidFromGoalId) {
                    const oldGoal = state.savingsGoals.find(g => g.id === oldTx.paidFromGoalId);
                    if (oldGoal) oldGoal.savedAmount = Number((Number(oldGoal.savedAmount || 0) + Number(oldTx.amount)).toFixed(2));
                    state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + Number(oldTx.amount)).toFixed(2));
                } else if (oldTx.deductSource === 'savings') {
                    state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + Number(oldTx.amount)).toFixed(2));
                }
            }
            state.transactions = state.transactions.filter(x => x.id !== editId);
        }

        if (mode === 'gift_in') {
            state.user.giftWalletBalance = Number(state.user.giftWalletBalance || 0) + amount;
        } else if (mode === 'gift_out') {
            state.user.giftWalletBalance = Math.max(0, Number(state.user.giftWalletBalance || 0) - amount);
        } else if (mode === 'planned_irregular' || mode === 'unexpected') {
            let deductSource = rawIrrSource === 'savings' ? 'savings' : 'month';
            let paidFromGoalId = null;

            if (rawIrrSource.startsWith('goal:')) {
                paidFromGoalId = rawIrrSource.replace('goal:', '');
                deductSource = 'savings';
            }

            if (!isPending) {
                if (paidFromGoalId) {
                    const g = state.savingsGoals.find(x => x.id === paidFromGoalId);
                    if (g) g.savedAmount = Math.max(0, Number((Number(g.savedAmount || 0) - amount).toFixed(2)));
                    state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amount).toFixed(2)));
                } else if (deductSource === 'savings') {
                    state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amount).toFixed(2)));
                }
            }

            const irrCatId = (selectedExpenseCategoryId && selectedExpenseCategoryId !== UNCATEGORIZED_ID)
                ? selectedExpenseCategoryId
                : null;
            state.transactions.unshift({
                id: editId || ('tx_' + Date.now()),
                ym: preservedYm,
                categoryId: irrCatId,
                type: mode,
                deductSource,
                paidFromGoalId,
                amount,
                note,
                tag,
                date,
                time,
                isSharedPending: false,
                isPending
            });
            markUserActivityNow();
            saveState();
            triggerHaptic();
            document.getElementById('modal-add-expense').classList.add('hidden');
            renderAll();
            return;
        }

        const targetCatId = mode === 'regular' ? selectedExpenseCategoryId : null;
        const regDeductSource = (mode === 'regular' && !chosenGoalId && rawIrrSource === 'savings') ? 'savings' : 'month';

        if (mode === 'regular' && regDeductSource === 'savings') {
            state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amount).toFixed(2)));
        }

        let finalTag = tag;
        if (chosenGoalId) {
            const g = state.savingsGoals.find(x => x.id === chosenGoalId);
            if (g) {
                g.savedAmount = Math.max(0, Number((Number(g.savedAmount || 0) - amount).toFixed(2)));
                state.user.totalAccumulatedSavings = Math.max(0, Number((Number(state.user.totalAccumulatedSavings || 0) - amount).toFixed(2)));
                if (!finalTag && g.defaultTag) finalTag = g.defaultTag;
            }
        }

        state.transactions.unshift({
            id: editId || ('tx_' + Date.now()),
            ym: preservedYm,
            categoryId: targetCatId,
            deductSource: chosenGoalId ? 'savings' : regDeductSource,
            paidFromGoalId: chosenGoalId,
            type: mode,
            amount,
            originalAmount: preservedOriginalAmount,
            settledAmount: preservedSettledAmount,
            note,
            tag: finalTag,
            date,
            time,
            isSharedPending: mode === 'regular' ? isShared : false,
            isPending: false
        });

        markUserActivityNow();
        saveState();
        triggerHaptic();
        document.getElementById('modal-add-expense').classList.add('hidden');
        renderAll();

        if (mode === 'regular' && targetCatId && !chosenGoalId && regDeductSource !== 'savings' && state.notifications.budgetAlerts !== false) {
            const st = calculateMonthStats(preservedYm);
            const alloc = Number(st.cycle.categoryAllocations[targetCatId] || 0);
            const spent = Number(st.spentByCategory[targetCatId] || 0);
            const cat = state.categories.find(c => c.id === targetCatId);
            if (alloc > 0 && cat) {
                const pct = Math.round((spent / alloc) * 100);
                const catGlyphTxt = formatCategoryGlyphText(cat.emoji);
                const catLabel = catGlyphTxt ? `${catGlyphTxt} ${cat.name}` : cat.name;
                if (pct >= 100) {
                    const aTitle = t('exp_limit_exceeded_title', { cat: catLabel });
                    const aMsg = t('exp_limit_exceeded_msg', { pct });
                    showSmartAlert("alert", aTitle, aMsg);
                    dispatchWebNotification(aTitle, aMsg, 'estalvis-budget');
                } else if (pct >= 90) {
                    const aTitle = t('exp_limit_warn_title', { pct, cat: catLabel });
                    const aMsg = t('exp_limit_warn_msg', { remaining: formatMoney(alloc - spent) });
                    showSmartAlert("bell", aTitle, aMsg);
                    dispatchWebNotification(aTitle, aMsg, 'estalvis-budget');
                }
            }
        }
    });

    document.getElementById('btn-open-extra-income').addEventListener('click', () => {
        const select = document.getElementById('extra-income-target');
        select.innerHTML = `
      <option value="general">${escapeHtml(t('extra_opt_general'))}</option>
      <option value="proportional">${escapeHtml(t('extra_opt_proportional'))}</option>
      <option value="savings">${escapeHtml(t('extra_opt_savings'))}</option>
    `;
        getSortedCategories().filter(c => !c.isPeriodicGroup).forEach(c => {
            select.innerHTML += `<option value="${escapeHtml(c.id)}">${escapeHtml(formatCategoryGlyphText(c.emoji) ? formatCategoryGlyphText(c.emoji) + ' ' : '')}${escapeHtml(t('extra_opt_cat', { name: c.name }))}</option>`;
        });
        document.getElementById('extra-income-amount').value = '';
        const extraCalcPrev = document.getElementById('extra-income-calc-preview');
        if (extraCalcPrev) extraCalcPrev.classList.add('hidden');
        document.getElementById('modal-extra-income').classList.remove('hidden');
    });

    document.getElementById('form-extra-income').addEventListener('submit', e => {
        e.preventDefault();
        const activeYm = getActiveViewYm();
        if (isCycleClosed(activeYm)) {
            document.getElementById('modal-extra-income').classList.add('hidden');
            showSmartAlert("alert", t('closed_cycle_guard_title'), t('closed_cycle_guard_msg'));
            return;
        }
        const parsedAmt = evaluateMathExpression(document.getElementById('extra-income-amount').value);
        const amt = Number.isFinite(parsedAmt) ? parsedAmt : 0;
        if (amt <= 0) return;
        const target = document.getElementById('extra-income-target').value;
        const cycle = ensureCurrentMonthCycle(activeYm);

        let proportionalShares = null;
        if (target === 'savings') {
            state.user.totalAccumulatedSavings = Number((Math.max(0, Number(state.user.totalAccumulatedSavings || 0)) + amt).toFixed(2));
        } else if (target === 'proportional') {
            cycle.extraIncome = Number((Number(cycle.extraIncome || 0) + amt).toFixed(2));
            const nonPeriodic = getSortedCategories().filter(c => !c.isPeriodicGroup);
            proportionalShares = {};
            if (nonPeriodic.length > 0) {
                const totalCurrentAlloc = nonPeriodic.reduce((s, c) => s + Number(cycle.categoryAllocations[c.id] || 0), 0);
                nonPeriodic.forEach(c => {
                    const share = Number((totalCurrentAlloc > 0
                        ? (Number(cycle.categoryAllocations[c.id] || 0) / totalCurrentAlloc) * amt
                        : amt / nonPeriodic.length).toFixed(2));
                    proportionalShares[c.id] = share;
                    cycle.categoryAllocations[c.id] = Number((Number(cycle.categoryAllocations[c.id] || 0) + share).toFixed(2));
                });
            }
        } else {
            cycle.extraIncome = Number((Number(cycle.extraIncome || 0) + amt).toFixed(2));
            if (target !== 'general' && cycle.categoryAllocations[target] !== undefined) {
                cycle.categoryAllocations[target] = Number((Number(cycle.categoryAllocations[target] || 0) + amt).toFixed(2));
            }
        }

        const nowDt = new Date();
        const extraCatId = (target !== 'general' && target !== 'proportional' && target !== 'savings') ? target : null;
        const targetLabel = target === 'savings'
            ? t('extra_opt_savings')
            : (target === 'proportional'
                ? t('extra_opt_proportional')
                : (extraCatId ? getCategoryById(extraCatId).name : t('extra_opt_general')));
        state.transactions.unshift({
            id: 'tx_inc_' + Date.now(),
            ym: activeYm,
            categoryId: extraCatId,
            type: 'extra_income',
            deductSource: target === 'savings' ? 'savings' : 'month',
            extraTarget: target,
            proportionalShares,
            paidFromGoalId: null,
            amount: amt,
            note: `${t('btn_extra_income_month')} (${targetLabel})`,
            tag: '',
            date: formatLocalIsoDate(nowDt),
            time: `${String(nowDt.getHours()).padStart(2, '0')}:${String(nowDt.getMinutes()).padStart(2, '0')}`,
            isSharedPending: false,
            isPending: false
        });

        markUserActivityNow();
        saveState();
        triggerHaptic();
        document.getElementById('modal-extra-income').classList.add('hidden');
        renderAll();
    });

    document.getElementById('btn-close-month-manual').addEventListener('click', () => {
        const closedYm = state.currentYearMonth;
        const prevStats = calculateMonthStats(closedYm);
        const toSave = closeMonthCycle(closedYm);

        const nextYm = incrementYearMonth(closedYm);
        state.currentYearMonth = nextYm;
        viewingYearMonth = nextYm;
        ensureCurrentMonthCycle(nextYm);
        saveState();
        renderAll();
        launchMonthlyWrappedModal(closedYm, toSave, prevStats);
    });

    document.getElementById('btn-add-from-detail').addEventListener('click', () => {
        document.getElementById('modal-category-detail').classList.add('hidden');
        openExpenseModal('regular', activeDetailCategoryId);
    });
    document.getElementById('btn-detail-add-periodic').addEventListener('click', () => {
        openCustomPeriodicCreatorModal(null, () => openCategoryDetailModal(activeDetailCategoryId));
    });

    const openDrawer = () => {
        hideTutorialReminderToast();
        document.getElementById('side-drawer').classList.add('open');
        document.getElementById('drawer-overlay').classList.remove('hidden');
    };
    document.getElementById('btn-open-drawer').addEventListener('click', openDrawer);
    document.getElementById('btn-close-drawer').addEventListener('click', closeSideDrawer);
    document.getElementById('drawer-overlay').addEventListener('click', closeSideDrawer);

    document.getElementById('btn-quick-manage-cats').addEventListener('click', () => openSettingsModal('categories'));
    const btnPers = document.getElementById('btn-drawer-personalization');
    if (btnPers) btnPers.addEventListener('click', () => openSettingsModal('personalization'));
    const btnDrawerCats = document.getElementById('btn-drawer-cats');
    if (btnDrawerCats) btnDrawerCats.addEventListener('click', () => openSettingsModal('categories'));
    const btnDrawerBudget = document.getElementById('btn-drawer-budget');
    if (btnDrawerBudget) btnDrawerBudget.addEventListener('click', () => openSettingsModal('budget'));
    const btnDrawerNotifs = document.getElementById('btn-drawer-notifs');
    if (btnDrawerNotifs) btnDrawerNotifs.addEventListener('click', () => openSettingsModal('notifs'));
    const btnDrawerProfile = document.getElementById('btn-drawer-profile');
    if (btnDrawerProfile && btnDrawerProfile !== drawerUserSummary) {
        btnDrawerProfile.addEventListener('click', () => openSettingsModal('profile'));
    }
    const btnDrawerBackup = document.getElementById('btn-drawer-backup');
    if (btnDrawerBackup) btnDrawerBackup.addEventListener('click', () => openSettingsModal('backup'));
    const btnDrawerBug = document.getElementById('btn-drawer-bug-report');
    if (btnDrawerBug) btnDrawerBug.addEventListener('click', () => openSettingsModal('bug_report'));
    const btnDrawerTutorial = document.getElementById('btn-drawer-tutorial');
    if (btnDrawerTutorial) {
        btnDrawerTutorial.addEventListener('click', () => {
            closeSideDrawer();
            triggerHaptic(8);
            openTutorialModal(0);
        });
    }

    initTutorialModalBindings();
    initNotifConsentBindings();
    initAnnouncementsBindings();
    initAnnualWrappedBindings();
    if (state.user.onboardingCompleted) {
        maybeShowNotifConsentModal(() => {
            setTimeout(() => {
                if (!maybeAutoPopupUnreadAnnouncements()) {
                    fetchAnnouncements({ autoPopup: true, showStatusInModal: false });
                }
            }, 350);
        });
        setTimeout(() => {
            fetchAnnouncements({ autoPopup: true, showStatusInModal: false });
        }, 1200);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && state && state.user && state.user.onboardingCompleted) {
            if (Date.now() - lastAnnouncementsFetchMs >= 60000) {
                fetchAnnouncements({ autoPopup: true, showStatusInModal: false });
            }
        }
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            const backdrop = btn.closest('.modal-backdrop');
            if (backdrop && backdrop.id === 'smart-alert-modal') {
                closeActiveSmartAlertAndFlush(true);
            } else if (backdrop) {
                backdrop.classList.add('hidden');
            }
        });
    });
    document.getElementById('btn-smart-alert-ok').addEventListener('click', () => {
        closeActiveSmartAlertAndFlush(true);
    });
});