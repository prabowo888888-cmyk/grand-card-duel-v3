// Title, victory and defeat screens, each showing real cards from the game.
// End screens carry a match summary and a flourish that reads in a still:
// frozen confetti, the golden oven trophy, and the final numbers big.
import { cardById, makeCardInstance } from "./cards.js";
import { renderCard } from "./render-table.js";
import { heroPortrait } from "./card-art.js";
import { KEYWORDS } from "./keywords-zones-relics.js";

function showcase(ids) {
  return ids.map((id, i) => renderCard(makeCardInstance(cardById(id), 500 + i), {})).join("");
}

function keywordLegend() {
  const pills = Object.values(KEYWORDS).map((k) =>
    `<span class="keyword legend-pill" style="background:${k.color}">${k.icon} ${k.label} — ${k.rule}</span>`).join("");
  return `<div class="keyword-legend">${pills}</div>`;
}

export function renderTitleScreen() {
  return `<section class="screen title-screen">
    <div class="title-heroes">${heroPortrait("player")}<span class="versus">VS</span>${heroPortrait("enemy")}</div>
    <h1>DRAGON BAKERY<br>DUEL</h1>
    <p class="tagline">Madame's hand is face-up and she announces her exact play — counter it!<br>
    Match suits for +2 ATK, claim your zone for +1, and mind the keywords:</p>
    ${keywordLegend()}
    <div class="showcase">${showcase(["astro", "furnace", "glacier"])}</div>
    <button type="button" class="big-button" id="start-duel">▶ START DUEL</button>
    <p class="howto">Click a hand card to play it · click a ready monster, then a target · keys 1–6, Space = end turn</p>
  </section>`;
}

// The golden oven trophy: a big oven with a cup on top and sunburst rays.
function goldenOvenArt(dim) {
  const gold = dim ? "#8a7a5c" : "#ffb703", deep = dim ? "#5c5040" : "#e76f00";
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return `<line x1="${100 + 62 * Math.cos(a)}" y1="${92 + 62 * Math.sin(a)}"
      x2="${100 + 88 * Math.cos(a)}" y2="${92 + 88 * Math.sin(a)}"
      stroke="${gold}" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;
  }).join("");
  return `<svg viewBox="0 0 200 184" class="oven-art" aria-hidden="true">${rays}
    <path d="M78 8 h44 l-6 34 q-16 12 -32 0 Z" fill="${gold}"/>
    <path d="M78 14 q-26 -4 -20 16 q4 14 24 12 M122 14 q26 -4 20 16 q-4 14 -24 12"
      fill="none" stroke="${gold}" stroke-width="7"/>
    <rect x="94" y="52" width="12" height="14" fill="${deep}"/>
    <rect x="42" y="66" width="116" height="104" rx="16" fill="${gold}"/>
    <rect x="42" y="66" width="116" height="104" rx="16" fill="none" stroke="${deep}" stroke-width="6"/>
    <circle cx="62" cy="86" r="8" fill="#fff3d6"/><circle cx="138" cy="86" r="8" fill="#fff3d6"/>
    <path d="M64 156 L64 116 Q100 92 136 116 L136 156 Z" fill="#2b2d42"/>
    <path d="M100 156 Q78 132 92 110 Q98 124 104 112 Q120 132 100 156Z" fill="#ff8500"/>
    <path d="M100 156 Q88 142 100 128 Q112 142 100 156Z" fill="#ffd166"/></svg>`;
}

function frozenConfetti() {
  // Pieces hang mid-air (gentle sway only) so the flourish shows in a still.
  return Array.from({ length: 42 }, (_, i) =>
    `<span class="confetti" style="left:${(i * 37 + 11) % 98}%;top:${(i * 53 + 7) % 92}%;
      transform:rotate(${(i * 47) % 160 - 80}deg);animation-delay:${(i % 7) * 0.22}s;
      background:${["#ffd166", "#e63946", "#57cc99", "#4cc9f0", "#c77dff"][i % 5]}"></span>`).join("");
}

function matchSummary(state) {
  const box = (value, label) =>
    `<div class="stat-box"><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`;
  return `<div class="match-summary">
    ${box(state.turn, "TURNS")}${box(state.stats.damageDealt, "DAMAGE DEALT")}
    ${box(state.stats.combos, "COMBOS")}${box(state.stats.cardsPlayed, "CARDS PLAYED")}
  </div>`;
}

export function renderVictoryScreen(state) {
  return `<section class="screen end-screen victory">${frozenConfetti()}
    <div class="end-top">${goldenOvenArt(false)}<div class="end-hero">${heroPortrait("player")}</div></div>
    <h1>🏆 VICTORY!</h1>
    <p class="tagline">Madame Meringue's bakery — and the golden oven — are yours!<br>
    Final life — You ♥ ${state.playerLife} · Madame ♥ ${Math.max(0, state.enemyLife)}</p>
    ${matchSummary(state)}
    <div class="showcase">${showcase(["pepper", "astro", "mint"])}</div>
    <button type="button" class="big-button" id="play-again">↻ PLAY AGAIN</button>
  </section>`;
}

export function renderDefeatScreen(state) {
  return `<section class="screen end-screen defeat">
    <div class="end-top">${goldenOvenArt(true)}<div class="end-hero">${heroPortrait("enemy")}</div></div>
    <h1>💔 DEFEAT</h1>
    <p class="tagline">Madame Meringue keeps the golden oven… this time.<br>
    Final life — You ♥ 0 · Madame ♥ ${state.enemyLife}</p>
    ${matchSummary(state)}
    <div class="showcase dim">${showcase(["furnace", "glacier", "comet"])}</div>
    <button type="button" class="big-button" id="play-again">↻ TRY AGAIN</button>
  </section>`;
}
