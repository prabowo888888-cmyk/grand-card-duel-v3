// Depth rules: card keywords, counter zones with suit affinity, hero relics.
// Every rule here is shown on the table as a big pill, label or panel line,
// and every one of them changes the combat maths in battle.js / ai-opponent.js.

export const KEYWORDS = {
  guard:  { label: "GUARD",  icon: "🛡", color: "#1d6fb8", rule: "must be attacked first" },
  pierce: { label: "PIERCE", icon: "➤",  color: "#b3001b", rule: "excess damage hits the hero" },
  surge:  { label: "SURGE",  icon: "⚡", color: "#e76f00", rule: "attacks the turn it is played" },
  mend:   { label: "MEND",   icon: "✚",  color: "#1e8a49", rule: "heals its hero for 3 when played" },
};
export const MEND_HEAL = 3;

// The three counter slots are zones; a monster standing in its suit's zone
// gains +1 ATK. Slot order is the same on both sides of the counter, so one
// shared label strip between the boards describes both rows.
export const ZONES = [
  { name: "EMBER SHELF",  suit: "flame", symbol: "▲", color: "#e63946" },
  { name: "FROST COUNTER", suit: "frost", symbol: "◆", color: "#1d9bf0" },
  { name: "STAR DISPLAY", suit: "star",  symbol: "★", color: "#8b3fd9" },
];
export function zoneBonusFor(card, slotIndex) {
  return ZONES[slotIndex] && ZONES[slotIndex].suit === card.suit ? 1 : 0;
}
export function zoneNameFor(slotIndex) {
  return ZONES[slotIndex] ? ZONES[slotIndex].name : "counter";
}

// One passive relic per hero, printed in the hero panel and always on.
export const RELICS = {
  player: { icon: "🔥", name: "Golden Oven", text: "flame +1 ATK" },
  enemy:  { icon: "🔔", name: "Sugar Bell",  text: "1st card −1 cost" },
};
export function relicBonusFor(card, owner) {
  return owner === "player" && card.suit === "flame" ? 1 : 0;
}
// Sugar Bell: Madame's first card each of her turns costs 1 less (min 0).
export function opponentCardCost(card, isFirstPlayThisTurn) {
  return Math.max(0, card.cost - (isFirstPlayThisTurn ? 1 : 0));
}
export function hasKeyword(card, keyword) { return card.keyword === keyword; }
export function guardCardsOn(board) { return board.filter((c) => hasKeyword(c, "guard")); }
