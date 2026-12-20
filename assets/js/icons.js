/* ==========================================================================
   سَكينة — الأيقونات والزخارف
   مكتبة واحدة: Lucide (24×24، خط 1.5). لا خلط، ولا إيموجي.
   ========================================================================== */

const ICONS = {
  "book-open":  '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  "moon":       '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  "sun":        '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>',
  "sunrise":    '<path d="M12 2v8"/><path d="m4.9 10.9 1.4 1.4"/><path d="m17.7 12.3 1.4-1.4"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M6.3 22 8 20.3"/><path d="m17.7 22-1.7-1.7"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  "sunset":     '<path d="M12 10V2"/><path d="m4.9 10.9 1.4 1.4"/><path d="m17.7 12.3 1.4-1.4"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M6.3 22 8 20.3"/><path d="m17.7 22-1.7-1.7"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  "clock":      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  "map-pin":    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  "compass":    '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  "volume":     '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/>',
  "play":       '<path d="m6 3 14 9-14 9z"/>',
  "pause":      '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  "next":       '<path d="m6 3 12 9-12 9z"/><path d="M20 4v16"/>',
  "prev":       '<path d="M18 3 6 12l12 9z"/><path d="M4 4v16"/>',
  "search":     '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-left":  '<path d="m15 18-6-6 6-6"/>',
  "menu":       '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  "close":      '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "alert":      '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  "inbox":      '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1"/>',
  "refresh":    '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  "bookmark":   '<path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  "type":       '<path d="M4 7V5h16v2"/><path d="M9 19h6"/><path d="M12 5v14"/>',
  "check":      '<path d="M20 6 9 17l-5-5"/>',
  "layers":     '<path d="m12 2 9 5-9 5-9-5 9-5"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  "info":       '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  "headphones": '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M18 19a2 2 0 0 1-2 2h-1"/><rect x="2" y="14" width="4" height="7" rx="2"/><rect x="18" y="14" width="4" height="7" rx="2"/>',
  "prayer":     '<path d="M12 3v6"/><path d="M8 21v-4a4 4 0 0 1 8 0v4"/><path d="M5 9h14"/>',
  "mosque":     '<path d="M12 2c2 2.5 4 4 4 6a4 4 0 0 1-8 0c0-2 2-3.5 4-6Z"/><path d="M4 21v-7a8 8 0 0 1 16 0v7"/><path d="M4 21h16"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>'
};

const ICON_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

function icon(name, cls) {
  const p = ICONS[name];
  if (!p) return "";
  return '<svg ' + ICON_ATTRS + (cls ? ' class="' + cls + '"' : "") + ">" + p + "</svg>";
}

function hydrateIcons(root) {
  (root || document).querySelectorAll("[data-icon]").forEach(function (el) {
    if (el.dataset.iconDone === "1") return;
    el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
    el.dataset.iconDone = "1";
  });
}

/* --- زخرفة: نجمة ثمانية داخل دائرة، تُبنى بالكود بلا صور ------------------ */
function ornamentStar(size) {
  const s = size || 26;
  return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
    'stroke-width="1.2" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="12" y="12" width="24" height="24"/>' +
    '<rect x="12" y="12" width="24" height="24" transform="rotate(45 24 24)"/>' +
    '<circle cx="24" cy="24" r="6"/>' +
    "</svg>";
}

/* زاوية زخرفية للبطاقة */
function ornamentCorner(size) {
  const s = size || 26;
  return '<svg viewBox="0 0 40 40" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
    'stroke-width="1.1" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M2 14V2h12"/><path d="M6 22V6h16"/><path d="M10 10h6v6h-6z"/>' +
    "</svg>";
}

window.SAKINA_ICONS = { icon: icon, hydrateIcons: hydrateIcons, ornamentStar: ornamentStar, ornamentCorner: ornamentCorner };
