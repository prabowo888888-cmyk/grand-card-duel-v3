// Big character artwork for every card kind, drawn as bold inline SVG shapes.
export function characterArt(card) {
  const h = card.hue;
  const eye = `<circle cx="42" cy="46" r="5" fill="#222"/><circle cx="62" cy="46" r="5" fill="#222"/>
               <circle cx="44" cy="44" r="1.8" fill="#fff"/><circle cx="64" cy="44" r="1.8" fill="#fff"/>`;
  const art = {
    dragon: `<path d="M78 30 L102 8 L96 44 Z" fill="${h}" opacity=".65"/>
      <ellipse cx="52" cy="62" rx="34" ry="30" fill="${h}"/>
      <ellipse cx="52" cy="72" rx="18" ry="17" fill="#fff3d6"/>
      <circle cx="52" cy="38" r="24" fill="${h}"/>
      <path d="M34 20 L28 2 L46 14 Z M70 20 L76 2 L58 14 Z" fill="#ffd166"/>
      <ellipse cx="52" cy="50" rx="13" ry="9" fill="#fff3d6"/>
      <circle cx="47" cy="48" r="2.4" fill="#222"/><circle cx="57" cy="48" r="2.4" fill="#222"/>${eye}
      <path d="M18 78 Q2 70 8 52 Q16 66 26 66 Z" fill="${h}"/>`,
    cupcake: `<path d="M24 58 L80 58 L72 96 L32 96 Z" fill="#b08968"/>
      <path d="M34 58 L38 96 M52 58 L52 96 M70 58 L66 96" stroke="#7f5539" stroke-width="4"/>
      <circle cx="34" cy="48" r="16" fill="${h}"/><circle cx="52" cy="36" r="19" fill="${h}"/>
      <circle cx="70" cy="48" r="16" fill="${h}"/>
      <circle cx="52" cy="14" r="9" fill="#e63946"/><path d="M52 8 Q60 -2 68 2" stroke="#2a9d4a" stroke-width="4" fill="none"/>${eye}`,
    knight: `<path d="M52 6 L86 18 L86 52 Q86 84 52 98 Q18 84 18 52 L18 18 Z" fill="${h}"/>
      <path d="M52 14 L78 23 L78 52 Q78 78 52 90 Q26 78 26 52 L26 23 Z" fill="#fff3d6"/>
      <rect x="34" y="34" width="36" height="10" rx="5" fill="#343a40"/>${eye}
      <path d="M52 58 L52 82 M40 70 L64 70" stroke="#e63946" stroke-width="7" stroke-linecap="round"/>`,
    oven: `<rect x="16" y="24" width="72" height="72" rx="12" fill="${h}"/>
      <rect x="66" y="2" width="14" height="26" rx="4" fill="#6c757d"/>
      <circle cx="30" cy="38" r="6" fill="#ffd166"/><circle cx="74" cy="38" r="6" fill="#ffd166"/>
      <path d="M28 88 L28 62 Q52 44 76 62 L76 88 Z" fill="#2b2d42"/>
      <path d="M52 88 Q36 72 46 58 Q50 68 54 60 Q66 74 52 88Z" fill="#ff8500"/>
      <path d="M52 88 Q44 78 52 68 Q60 78 52 88Z" fill="#ffd166"/>`,
    imp: `<circle cx="52" cy="56" r="36" fill="${h}"/>
      <path d="M26 34 L14 8 L40 24 Z M78 34 L90 8 L64 24 Z" fill="#ffd166"/>
      <ellipse cx="52" cy="74" rx="19" ry="14" fill="#fff3d6"/>${eye}
      <path d="M38 62 Q52 74 66 62" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M44 66 L48 74 L52 66 M54 66 L58 74 L62 66" fill="#fff"/>`,
    teapot: `<ellipse cx="52" cy="62" rx="36" ry="30" fill="${h}"/>
      <path d="M84 52 L104 36 L100 62 Q92 70 84 64 Z" fill="${h}"/>
      <path d="M18 52 Q2 58 12 76 Q20 86 28 78" stroke="${h}" stroke-width="9" fill="none"/>
      <rect x="38" y="26" width="28" height="10" rx="5" fill="#343a40"/>
      <circle cx="52" cy="20" r="8" fill="#e63946"/>
      <ellipse cx="52" cy="76" rx="20" ry="12" fill="#fff3d6"/>${eye}`,
  };
  return `<svg viewBox="0 0 104 100" class="card-art" aria-hidden="true">${art[card.kind] || art.dragon}</svg>`;
}

export function heroPortrait(who) {
  if (who === "enemy") return `<svg viewBox="0 0 104 100" class="hero-art" aria-hidden="true">
    <circle cx="52" cy="54" r="38" fill="#ff8fab"/>
    <path d="M22 34 Q52 -8 82 34 Q66 22 52 34 Q38 22 22 34Z" fill="#fff"/>
    <circle cx="52" cy="12" r="10" fill="#e63946"/>
    <circle cx="38" cy="52" r="5" fill="#222"/><circle cx="66" cy="52" r="5" fill="#222"/>
    <path d="M36 70 Q52 58 68 70" stroke="#8f1d2c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="28" cy="66" r="7" fill="#ffc2d1"/><circle cx="76" cy="66" r="7" fill="#ffc2d1"/></svg>`;
  return `<svg viewBox="0 0 104 100" class="hero-art" aria-hidden="true">
    <ellipse cx="52" cy="60" rx="38" ry="34" fill="#57cc99"/>
    <circle cx="52" cy="36" r="26" fill="#57cc99"/>
    <path d="M32 18 L24 0 L44 12 Z M72 18 L80 0 L60 12 Z" fill="#ffd166"/>
    <path d="M30 22 Q52 2 74 22 L74 30 L30 30Z" fill="#fff"/>
    <circle cx="42" cy="40" r="5" fill="#222"/><circle cx="62" cy="40" r="5" fill="#222"/>
    <ellipse cx="52" cy="54" rx="14" ry="9" fill="#fff3d6"/>
    <path d="M42 54 Q52 62 62 54" stroke="#145c2a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
