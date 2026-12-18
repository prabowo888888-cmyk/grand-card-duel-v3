// Rendering the duel table: heroes with relics, Madame's face-up hand, both
// boards over their labelled zones, your hand, and her announced intent.
import { SUITS, effectiveAtk } from "./cards.js";
import { characterArt, heroPortrait } from "./card-art.js";
import { KEYWORDS, RELICS, ZONES } from "./keywords-zones-relics.js";

export function renderCard(card, opts = {}) {
  const suit = SUITS[card.suit];
  const keyword = KEYWORDS[card.keyword];
  const sizeClass = opts.foe ? "card-foe" : opts.small ? "card-hand" : "card-board";
  const classes = ["card", sizeClass,
    opts.selected ? "selected" : "", opts.ready ? "ready" : "",
    opts.hit ? "hit" : "",
    opts.affordable === false ? "unaffordable" : ""].join(" ");
  const bonus = card.bonusAtk ? `<span class="bonus">+${card.bonusAtk}</span>` : "";
  return `<button type="button" class="${classes}" data-uid="${card.uid}" data-zone="${opts.zone || ""}"
      style="--suit:${suit.color};--suit-dark:${suit.dark}" aria-label="${card.name}, ${keyword.label}">
    <span class="cost-gem">${card.cost}</span>
    <span class="suit-badge" title="${suit.name}">${suit.symbol}</span>
    <span class="card-name">${card.name}</span>
    ${characterArt(card)}
    <span class="keyword" style="background:${keyword.color}">${keyword.icon} ${keyword.label}</span>
    <span class="card-stats">
      <span class="stat atk">⚔ ${effectiveAtk(card)}${bonus}</span>
      <span class="stat hp">♥ ${card.hpNow}</span>
    </span></button>`;
}

function heroPanel(who, name, life, mana, maxMana, deckCount) {
  const relic = RELICS[who];
  const pips = Array.from({ length: maxMana }, (_, i) =>
    `<span class="mana-pip ${i < mana ? "full" : ""}"></span>`).join("");
  return `<div class="hero hero-${who}" data-hero="${who}">
    ${heroPortrait(who)}
    <div class="hero-info">
      <div class="hero-name">${name}</div>
      <div class="hero-life">♥ ${life}</div>
      <div class="mana-row">${pips}<span class="mana-num">${mana}/${maxMana}</span>
        <span class="deck-count">🂠 ${deckCount}</span></div>
      <div class="relic">${relic.icon} ${relic.name} · ${relic.text}</div>
    </div></div>`;
}

function boardRow(cards, zone, state) {
  const slots = [0, 1, 2].map((i) => {
    const card = cards[i];
    if (!card) return `<div class="empty-slot">${ZONES[i].symbol} open slot</div>`;
    return renderCard(card, { zone, ready: card.ready && zone === "player",
      selected: state.selectedUid === card.uid, hit: state.lastHitUid === card.uid });
  }).join("");
  return `<div class="board-row board-${zone}">${slots}</div>`;
}

// One shared strip of zone labels between the boards: the three columns are
// the same zones on both sides, so a single readable row names them all.
function zoneStrip() {
  const labels = ZONES.map((z) =>
    `<span class="zone-label" style="background:${z.color}">${z.symbol} ${z.name} · ${z.suit} +1</span>`).join("");
  return `<div class="zone-strip" aria-label="Counter zones">${labels}</div>`;
}

export function renderTable(state) {
  const foeHand = state.enemyHand.map((c) => renderCard(c, { foe: true })).join("");
  const hand = state.playerHand.map((c) =>
    renderCard(c, { small: true, zone: "hand", affordable: c.cost <= state.playerMana })).join("");
  const combo = state.comboText ? `<div class="combo-banner">${state.comboText}</div>` : "";
  return `
  <section class="table">
    <div class="top-strip">
      ${heroPanel("enemy", "Madame Meringue", state.enemyLife, state.enemyMana, state.maxMana, state.enemyDeck.length)}
      <div class="foe-hand-wrap">
        <div class="foe-hand-label">HER HAND — FACE-UP</div>
        <div class="enemy-hand" aria-label="Opponent hand, face up">${foeHand}</div>
      </div>
      <div class="turn-badge">TURN ${state.turn}</div>
    </div>
    ${boardRow(state.enemyBoard, "enemy", state)}
    ${zoneStrip()}
    <div class="intent-banner">⚠ ${state.intent ? state.intent.text : ""}</div>
    ${combo}
    ${boardRow(state.playerBoard, "player", state)}
    <div class="bottom-strip">
      ${heroPanel("player", "You · Dragon Baker", state.playerLife, state.playerMana, state.maxMana, state.playerDeck.length)}
      <div class="player-hand">${hand}</div>
      <div class="controls">
        <div class="message">${state.message}</div>
        <button type="button" class="end-turn" id="end-turn">END TURN ▶</button>
      </div>
    </div>
  </section>`;
}
