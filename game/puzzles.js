// The three locks and the clue chain that links them.
// Chain: desk drawer -> screwdriver -> vent -> note (clock + 13 min)
//        -> keypad safe (1200) -> clue card -> symbol dials (moon, key, star)
//        -> iron key -> archive door.
"use strict";
const SAFE_CODE = "1200";              // clock stopped 11:47, keeper leaves 13 min later
const DIAL_SYMBOLS = ["☀", "☾", "🔑", "★", "♜", "⚓"];
const DIAL_ANSWER = ["☾", "🔑", "★"];  // the three marked spines, left to right
const Puzzles = (() => {
  const state = {
    drawerOpen: false, ventOpen: false, safeOpen: false,
    cabinetOpen: false, doorOpen: false,
    dials: ["☀", "♜", "⚓"], keypad: "",
  };
  function reset() {
    Object.assign(state, { drawerOpen: false, ventOpen: false, safeOpen: false,
      cabinetOpen: false, doorOpen: false, dials: ["☀", "♜", "⚓"], keypad: "" });
  }
  function turnDial(i, dir) {
    const cur = DIAL_SYMBOLS.indexOf(state.dials[i]);
    state.dials[i] = DIAL_SYMBOLS[(cur + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length];
    return state.dials[i];
  }
  const dialsSolved = () => state.dials.every((s, i) => s === DIAL_ANSWER[i]);
  function pressKey(d) {
    if (state.keypad.length < 4) state.keypad += d;
    return state.keypad;
  }
  const keypadSolved = () => state.keypad === SAFE_CODE;
  // A hint only once the room has stalled: the next unsolved step, nothing more.
  function nextHint() {
    if (!state.drawerOpen) return "The archivist's desk drawer looks like a good first search.";
    if (!Inventory.has("screwdriver")) return "Take what the drawer was hiding.";
    if (!state.ventOpen) return "Four screws hold the vent. You are carrying exactly the tool for them — select it, then click the vent.";
    if (!state.safeOpen) return "The clock stopped at 11:47 and the note says the keeper leaves thirteen minutes after it stops. Four digits…";
    if (!state.cabinetOpen) return "The clue card names three marked book spines, in shelf order. Turn the cabinet dials to match.";
    if (!Inventory.has("ironKey")) return "The cabinet is open. Take what is inside.";
    return "Iron key, iron lock. Select the key and click the door.";
  }
  return { state, reset, turnDial, dialsSolved, pressKey, keypadSolved, nextHint };
})();
