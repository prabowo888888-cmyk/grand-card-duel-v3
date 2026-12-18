// Entry point: wires screens, clicks and keys to the battle rules.
import { createBattle, startDuel, playCardFromHand, attackWithCard, endPlayerTurn,
         setupCoverScene, setupEndScene } from "./battle.js";
import { renderTable } from "./render-table.js";
import { renderTitleScreen, renderVictoryScreen, renderDefeatScreen } from "./screens.js";
import { animateDealtHand, animateAttackLunge, animateDamageShake, celebrateVictory } from "./animations.js";
import { playCardSound, playAttackSound, playWinSound, playLoseSound } from "./audio.js";

const root = document.getElementById("stage");
const shot = new URLSearchParams(location.search).get("shot");
let state = createBattle(7);
if (shot === "battle") setupCoverScene(state);
else if (shot === "victory") setupEndScene(state, true);
else if (shot === "defeat") setupEndScene(state, false);
else state.screen = "title"; // normal play opens on the title screen

export function renderGame(deal = false) {
  if (state.screen === "title") root.innerHTML = renderTitleScreen();
  else if (state.screen === "victory") { root.innerHTML = renderVictoryScreen(state); celebrateVictory(root); }
  else if (state.screen === "defeat") root.innerHTML = renderDefeatScreen(state);
  else root.innerHTML = renderTable(state);
  if (deal) animateDealtHand(root);
  bindControls();
}
function bindControls() {
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
  on("start-duel", () => { startDuel(state); renderGame(true); playCardSound(); });
  on("play-again", () => { state = createBattle(Date.now() % 100000); startDuel(state); renderGame(true); });
  on("end-turn", () => {
    endPlayerTurn(state);
    if (state.screen === "defeat") playLoseSound();
    renderGame(true);
    if (state.lastHitUid) animateDamageShake(root, state.lastHitUid);
  });
  root.querySelectorAll(".card[data-zone]").forEach((el) =>
    el.addEventListener("click", () => handleCardClick(el.dataset.zone, Number(el.dataset.uid))));
  const enemyHero = root.querySelector('[data-hero="enemy"]');
  if (enemyHero) enemyHero.addEventListener("click", () => {
    if (state.selectedUid && attackWithCard(state, state.selectedUid, "hero")) {
      playAttackSound(); if (state.screen === "victory") playWinSound(); renderGame();
    } else if (state.selectedUid) renderGame();
  });
}
export function handleCardClick(zone, uid) {
  if (zone === "hand") {
    if (playCardFromHand(state, uid)) playCardSound();
    renderGame();
  } else if (zone === "player") {
    const card = state.playerBoard.find((c) => c.uid === uid);
    state.selectedUid = card && card.ready ? uid : null;
    state.message = card && card.ready ? `${card.name} is ready — pick a target!`
      : "That monster just arrived — it attacks next turn.";
    renderGame();
  } else if (zone === "enemy" && state.selectedUid) {
    const attacker = state.selectedUid;
    if (attackWithCard(state, attacker, uid)) {
      playAttackSound(); renderGame();
      animateAttackLunge(root, attacker); animateDamageShake(root, uid);
      if (state.screen === "victory") playWinSound();
    } else renderGame();
  }
}
document.addEventListener("keydown", (event) => {
  if (state.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    startDuel(state); renderGame(true); return;
  }
  if (state.screen !== "battle") return;
  if (event.key === " ") { event.preventDefault(); document.getElementById("end-turn")?.click(); }
  const n = Number(event.key);
  if (n >= 1 && n <= state.playerHand.length) handleCardClick("hand", state.playerHand[n - 1].uid);
});
renderGame(shot === "battle");
