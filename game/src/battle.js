// Battle state and rules: mana, summoning, combos, keywords, zones, relics,
// attacks, win and loss. Madame's announced plan is executed as announced
// unless the player counters it (kills the attacker, plays a Guard, …).
import { cardById, effectiveAtk, makeCardInstance } from "./cards.js";
import { buildDeck, drawCards } from "./deck.js";
import { planOpponentIntent, chooseOpponentTarget } from "./ai-opponent.js";
import { MEND_HEAL, guardCardsOn, hasKeyword, opponentCardCost,
         relicBonusFor, zoneBonusFor, zoneNameFor } from "./keywords-zones-relics.js";

export function createBattle(seed = 7) {
  const state = {
    screen: "title", turn: 1, phase: "player",
    playerLife: 20, enemyLife: 20, playerMana: 1, enemyMana: 1, maxMana: 1,
    playerDeck: buildDeck(seed), enemyDeck: buildDeck(seed + 99),
    playerHand: [], enemyHand: [], playerBoard: [], enemyBoard: [],
    selectedUid: null, message: "Your move — play a card or attack!",
    intent: null, comboText: "", winner: null, lastHitUid: null, log: [],
    stats: { damageDealt: 0, combos: 0, cardsPlayed: 0 },
  };
  drawCards(state.playerDeck, state.playerHand, 4);
  drawCards(state.enemyDeck, state.enemyHand, 4);
  state.intent = planOpponentIntent(state);
  return state;
}

export function startDuel(state) { state.screen = "battle"; return state; }

export function refreshBoardBonuses(board, owner) {
  // One visible +N on the card, three stacking reasons: two or more monsters
  // sharing a suit (+2 combo), standing in your suit's zone (+1), and the
  // Golden Oven relic (+1 for your flame cards). Slots shift when a monster
  // falls, so this runs after every board change.
  const counts = {};
  for (const c of board) counts[c.suit] = (counts[c.suit] || 0) + 1;
  let comboSuit = null;
  board.forEach((c, slot) => {
    c.bonusAtk = (counts[c.suit] >= 2 ? 2 : 0) + zoneBonusFor(c, slot) + relicBonusFor(c, owner);
    if (counts[c.suit] >= 2) comboSuit = c.suit;
  });
  return comboSuit;
}

export function checkCostSequence(board) {
  // Costs 1-2-3 together heal your hero for 4: a second way cards combine.
  const costs = new Set(board.map((c) => c.cost));
  return costs.has(1) && costs.has(2) && costs.has(3);
}

function summonOntoBoard(state, card, owner) {
  const board = owner === "player" ? state.playerBoard : state.enemyBoard;
  const slot = board.length;
  card.ready = hasKeyword(card, "surge"); // Surge attacks the turn it lands
  board.push(card);
  if (hasKeyword(card, "mend")) { // Mend heals its hero when played
    if (owner === "player") state.playerLife = Math.min(24, state.playerLife + MEND_HEAL);
    else state.enemyLife = Math.min(24, state.enemyLife + MEND_HEAL);
  }
  refreshBoardBonuses(board, owner);
  return slot;
}

export function playCardFromHand(state, uid) {
  const i = state.playerHand.findIndex((c) => c.uid === uid);
  if (i < 0 || state.phase !== "player") return false;
  const card = state.playerHand[i];
  if (card.cost > state.playerMana) { state.message = "Not enough mana for that card!"; return false; }
  if (state.playerBoard.length >= 3) { state.message = "Your counter is full — 3 monsters max!"; return false; }
  state.playerMana -= card.cost;
  state.playerHand.splice(i, 1);
  const slot = summonOntoBoard(state, card, "player");
  state.stats.cardsPlayed += 1;
  const combo = refreshBoardBonuses(state.playerBoard, "player");
  const suitMates = state.playerBoard.filter((c) => c.suit === card.suit).length;
  if (suitMates >= 2) state.stats.combos += 1;
  if (checkCostSequence(state.playerBoard) && !card.sequencePaid) {
    card.sequencePaid = true;
    state.playerLife = Math.min(24, state.playerLife + 4);
    state.stats.combos += 1;
    state.comboText = "1-2-3 SEQUENCE! +4 LIFE";
  } else state.comboText = combo ? "SUIT COMBO! +2 ATK" : "";
  const zoneNote = zoneBonusFor(card, slot) ? ` in the ${zoneNameFor(slot)} (+1 ATK)` : "";
  const mendNote = hasKeyword(card, "mend") ? ` MEND +${MEND_HEAL} life!` : "";
  const surgeNote = hasKeyword(card, "surge") ? " SURGE — it can attack now!" : "";
  state.message = `${card.name} joins your counter${zoneNote}!${mendNote}${surgeNote}`;
  return true;
}

function removeDead(state) {
  state.playerBoard = state.playerBoard.filter((c) => c.hpNow > 0);
  state.enemyBoard = state.enemyBoard.filter((c) => c.hpNow > 0);
  refreshBoardBonuses(state.playerBoard, "player");
  refreshBoardBonuses(state.enemyBoard, "enemy");
}
export function checkWinner(state) {
  if (state.enemyLife <= 0) { state.winner = "player"; state.screen = "victory"; }
  else if (state.playerLife <= 0) { state.winner = "enemy"; state.screen = "defeat"; }
  return state.winner;
}

// One clash: attacker and target trade damage; Pierce spills the excess
// over the target's remaining health onto the defending hero.
function resolveClash(state, attacker, target, defender) {
  const power = effectiveAtk(attacker);
  const excess = power - target.hpNow;
  target.hpNow -= power;
  attacker.hpNow -= effectiveAtk(target);
  state.lastHitUid = target.uid;
  let pierced = 0;
  if (hasKeyword(attacker, "pierce") && excess > 0) {
    pierced = excess;
    if (defender === "enemy") state.enemyLife -= excess;
    else state.playerLife -= excess;
  }
  attacker.ready = false;
  return { power, pierced };
}

export function attackWithCard(state, attackerUid, targetUid) {
  const attacker = state.playerBoard.find((c) => c.uid === attackerUid);
  if (!attacker || !attacker.ready || state.phase !== "player") return false;
  const guards = guardCardsOn(state.enemyBoard);
  if (targetUid === "hero") {
    if (guards.length) { state.message = `${guards[0].name} has GUARD — attack it first!`; return false; }
    if (state.enemyBoard.length) { state.message = "Clear her monsters before hitting Madame!"; return false; }
    state.enemyLife -= effectiveAtk(attacker);
    state.stats.damageDealt += effectiveAtk(attacker);
    state.message = `${attacker.name} bites Madame for ${effectiveAtk(attacker)}!`;
    attacker.ready = false;
  } else {
    const target = state.enemyBoard.find((c) => c.uid === targetUid);
    if (!target) return false;
    if (guards.length && !hasKeyword(target, "guard")) {
      state.message = `${guards[0].name} has GUARD — attack it first!`;
      return false;
    }
    const { power, pierced } = resolveClash(state, attacker, target, "enemy");
    state.stats.damageDealt += power;
    state.message = pierced
      ? `${attacker.name} PIERCES ${target.name} — ${pierced} spills onto Madame!`
      : `${attacker.name} clashes with ${target.name}!`;
  }
  state.selectedUid = null;
  removeDead(state); checkWinner(state);
  return true;
}

export function endPlayerTurn(state) {
  if (state.phase !== "player" || state.winner) return state;
  state.phase = "enemy";
  runOpponentTurn(state);
  if (state.winner) return state;
  state.turn += 1;
  state.maxMana = Math.min(6, state.maxMana + 1);
  state.playerMana = state.maxMana; state.enemyMana = state.maxMana;
  drawCards(state.playerDeck, state.playerHand, 1);
  drawCards(state.enemyDeck, state.enemyHand, 1);
  for (const c of state.playerBoard) c.ready = true;
  state.phase = "player";
  state.intent = planOpponentIntent(state);
  state.message = "Your move — play a card or attack!";
  return state;
}

export function runOpponentTurn(state) {
  const plan = state.intent && state.intent.playUids ? state.intent : planOpponentIntent(state);
  let played = 0;
  for (const uid of plan.playUids) { // the exact cards the banner named
    const card = state.enemyHand.find((c) => c.uid === uid);
    if (!card || state.enemyBoard.length >= 3) continue;
    const cost = opponentCardCost(card, played === 0); // Sugar Bell relic
    if (cost > state.enemyMana) continue;
    state.enemyMana -= cost;
    state.enemyHand = state.enemyHand.filter((c) => c.uid !== uid);
    summonOntoBoard(state, card, "enemy");
    played += 1;
  }
  refreshBoardBonuses(state.enemyBoard, "enemy");
  const strike = (attacker, plannedTargetUid) => {
    let target = plannedTargetUid === "hero" ? null
      : state.playerBoard.find((c) => c.uid === plannedTargetUid) || null;
    const guards = guardCardsOn(state.playerBoard);
    // A Guard played after the announcement counters the plan: she must
    // strike the Guard instead. A dead target likewise forces a new pick.
    if ((target && guards.length && !hasKeyword(target, "guard")) ||
        (!target && state.playerBoard.length))
      target = chooseOpponentTarget(state, attacker);
    if (target) resolveClash(state, attacker, target, "player");
    else { state.playerLife -= effectiveAtk(attacker); attacker.ready = false; }
    removeDead(state); checkWinner(state);
  };
  for (const step of plan.attacks) { // the exact strikes the banner named
    if (state.winner) break;
    const attacker = state.enemyBoard.find((c) => c.uid === step.attackerUid);
    if (attacker && attacker.ready) strike(attacker, step.targetUid);
  }
  for (const attacker of [...state.enemyBoard]) { // any ready monster left over
    if (state.winner) break;
    if (attacker.ready) strike(attacker, "hero");
  }
  for (const c of state.enemyBoard) c.ready = true;
  return state;
}

// Deterministic mid-duel scene for the cover screenshot: honest game state.
// Her board has one free slot (the Star Display), her hand is face-up, and
// the banner names the Nova Cupcake she will play there and the Guard her
// Furnace Maw will strike — all computed by the real planner, not typed in.
export function setupCoverScene(state) {
  const put = (id, uid, hpNow, ready) => {
    const c = makeCardInstance(cardById(id), uid);
    c.hpNow = hpNow; c.ready = ready; return c;
  };
  state.screen = "battle"; state.turn = 5; state.phase = "player";
  state.playerLife = 16; state.enemyLife = 13;
  state.playerMana = 4; state.maxMana = 5; state.enemyMana = 5;
  state.enemyBoard = [put("furnace", 902, 4, true), put("glacier", 901, 6, true)];
  state.playerBoard = [put("ember", 911, 3, true), put("pepper", 912, 3, true), put("mint", 913, 5, true)];
  state.playerHand = [put("astro", 921, 7, false), put("muffin", 923, 5, false),
                      put("sprout", 924, 4, false), put("comet", 925, 4, false), put("sorbet", 926, 2, false)];
  state.enemyHand = [put("nova", 934, 3, false), put("chili", 931, 2, false),
                     put("vanilla", 932, 3, false), put("scone", 933, 4, false)];
  refreshBoardBonuses(state.playerBoard, "player");
  refreshBoardBonuses(state.enemyBoard, "enemy");
  state.selectedUid = 912;
  state.comboText = "FLAME COMBO! +2 ATK";
  state.message = "Pepper Phoenix is ready — pick a target!";
  state.stats = { damageDealt: 14, combos: 2, cardsPlayed: 7 };
  state.intent = planOpponentIntent(state);
  return state;
}
export function setupEndScene(state, won) {
  setupCoverScene(state);
  state.screen = won ? "victory" : "defeat";
  state.winner = won ? "player" : "enemy";
  state.turn = won ? 8 : 7;
  state.enemyLife = won ? 0 : 9;
  state.playerLife = won ? 11 : 0;
  state.stats = won
    ? { damageDealt: 31, combos: 4, cardsPlayed: 12 }
    : { damageDealt: 19, combos: 2, cardsPlayed: 10 };
  return state;
}
