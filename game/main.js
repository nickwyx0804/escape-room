// Room wiring: hotspots, modals, timer, hints and the win screen.
// URL hash states (#demo, #keypad, #dials, #win) stage the room for screenshots.
"use strict";
const $ = (id) => document.getElementById(id);
const S = Puzzles.state;
let startedAt = Date.now(), timerId = null, lastActionAt = Date.now(), hintsUsed = 0, moves = 0;

function toast(msg, ms) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._hide); t._hide = setTimeout(() => t.classList.remove("show"), ms || 3400);
}
function objective(msg) { $("objective").textContent = msg; }
function act() { moves++; lastActionAt = Date.now(); }
function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
function startTimer() {
  clearInterval(timerId); startedAt = Date.now();
  timerId = setInterval(() => { $("timer").textContent = fmtTime(Date.now() - startedAt); }, 500);
}
function openModal(title, bodyHtml) {
  $("modal-title").textContent = title;
  $("modal-body").innerHTML = bodyHtml;
  $("modal-backdrop").hidden = false;
}
function closeModal() { $("modal-backdrop").hidden = true; }
function noteModal(title, text) {
  openModal(title, `<p class="modal-text">${text}</p>`);
}
function syncDialPreview() {
  S.dials.forEach((s, i) => { $("dial-preview-" + i).textContent = s; });
}

/* ---------------- keypad safe (lock 1) ---------------- */
function openKeypad() {
  S.keypad = "";
  const keys = ["1","2","3","4","5","6","7","8","9","C","0","⏎"];
  openModal("LOCK 1 · KEYPAD SAFE",
    `<div class="keypad-display" id="kp-display">····</div>
     <div class="keypad-grid">${keys.map(k =>
       `<button type="button" data-key="${k}">${k}</button>`).join("")}</div>
     <p class="modal-text" style="margin-top:14px">Four digits. The keeper's leaving time.</p>`);
  document.querySelectorAll("[data-key]").forEach(btn =>
    btn.addEventListener("click", () => pressKeypad(btn.dataset.key)));
}
function pressKeypad(k) {
  act();
  if (k === "C") { S.keypad = ""; SoundKit.click(); }
  else if (k === "⏎") return trySafe();
  else { Puzzles.pressKey(k); SoundKit.keyBeep(); }
  $("kp-display").textContent = (S.keypad + "····").slice(0, 4);
  if (S.keypad.length === 4) setTimeout(trySafe, 260);
}
function trySafe() {
  if (Puzzles.keypadSolved()) {
    S.safeOpen = true; $("safe").classList.add("open");
    Inventory.add("clueCard"); Inventory.add("fuse");
    SoundKit.unlock(); closeModal();
    objective("The safe held a clue card and a brass fuse. The cabinet dials are next.");
    toast("Clunk. Inside: a clue card — “shelf order, marked spines” — and a brass fuse.");
  } else {
    SoundKit.denied();
    const m = $("modal"); m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake");
    S.keypad = ""; $("kp-display").textContent = "····";
    toast("The safe buzzes. Wrong code.");
  }
}

/* ---------------- symbol dials (lock 2) ---------------- */
function openDials() {
  openModal("LOCK 2 · SYMBOL DIALS",
    `<div class="dial-row">${S.dials.map((s, i) => `
      <div class="dial">
        <button type="button" data-dial="${i}" data-dir="1" aria-label="Turn dial ${i + 1} forward">▲</button>
        <div class="dial-face" id="dial-face-${i}">${s}</div>
        <button type="button" data-dial="${i}" data-dir="-1" aria-label="Turn dial ${i + 1} back">▼</button>
      </div>`).join("")}</div>
     <button class="modal-action" id="dial-try" type="button">Pull the handle</button>
     <p class="modal-text" style="margin-top:14px">Three symbols, in the order the shelf remembers them.</p>`);
  document.querySelectorAll("[data-dial]").forEach(btn =>
    btn.addEventListener("click", () => {
      act(); SoundKit.dialTurn();
      const i = +btn.dataset.dial;
      $("dial-face-" + i).textContent = Puzzles.turnDial(i, +btn.dataset.dir);
      syncDialPreview();
    }));
  $("dial-try").addEventListener("click", tryCabinet);
}
function tryCabinet() {
  act();
  if (Puzzles.dialsSolved()) {
    S.cabinetOpen = true; $("cabinet").classList.add("open");
    SoundKit.creak(); setTimeout(() => SoundKit.clunk(), 350); closeModal();
    objective("The cabinet sighs open. Something iron glints inside — click it to take it.");
    toast("Moon, key, star. The cabinet doors swing open.");
  } else {
    SoundKit.denied();
    const m = $("modal"); m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake");
    toast("The handle refuses. The symbols are wrong.");
  }
}

/* ---------------- room hotspots ---------------- */
function onPainting() {
  act(); SoundKit.click();
  noteModal("THE PAINTING",
    "A lighthouse at dusk, beam sweeping a black sea.\n" +
    "Engraved on the frame: “The keeper leaves at twelve.”\n" +
    "A clue in plain sight — but twelve what, exactly?");
}
function onClock() {
  act(); SoundKit.click();
  noteModal("THE STOPPED CLOCK",
    "The hands froze at 11:47. No tick, no tock —\n" +
    "the archive has been holding its breath since then.");
}
function onBookshelf() {
  act(); SoundKit.click();
  noteModal("THE BOOKSHELF",
    "Hundreds of ledgers. Three spines are marked in gold,\n" +
    "left to right:  ☾ moon · 🔑 key · ★ star.\n" +
    "Someone wanted these three remembered, in this order.");
}
function onDesk() {
  act();
  if (!S.drawerOpen) {
    S.drawerOpen = true; $("desk").classList.add("drawer-open"); SoundKit.creak();
    objective("A screwdriver in the drawer. Take it — click the desk again.");
    toast("The drawer slides open: a screwdriver, and the smell of old paper.");
  } else if (!Inventory.has("screwdriver")) {
    Inventory.add("screwdriver"); SoundKit.pickup();
    objective("Screwdriver in hand. Four screws on the vent are asking for it.");
    toast("Taken: screwdriver.");
  } else {
    SoundKit.click();
    toast("Cold tea, a stack of ledgers, nothing else of use.");
  }
}
function onVent() {
  act();
  if (S.ventOpen) { SoundKit.click(); return toast("The vent hangs open. Nothing more inside."); }
  if (Inventory.selected() === "screwdriver") {
    S.ventOpen = true; $("vent").classList.add("open");
    Inventory.add("note"); Inventory.clearSelection(); SoundKit.clunk();
    objective("A torn note behind the vent. The safe wants four digits.");
    toast("Screws out. Behind the vent: a torn note — “I leave 13 minutes after the clock stops. — N.A.”");
  } else {
    SoundKit.denied();
    toast("The vent is screwed shut. Four screws, cross-head.");
  }
}
function onSafe() {
  act();
  if (S.safeOpen) { SoundKit.click(); return toast("The safe stands open and empty. The clue card is in your pocket."); }
  SoundKit.click(); openKeypad();
}
function onCabinet() {
  act();
  if (!S.cabinetOpen) { SoundKit.click(); return openDials(); }
  if (!Inventory.has("ironKey")) {
    Inventory.add("ironKey"); SoundKit.pickup();
    objective("The iron key. One lock left — the archive door.");
    toast("Taken: a heavy iron key, cold as the room.");
  } else { SoundKit.click(); toast("Empty shelves, dust, and the ghost of a key."); }
}
function onDoor() {
  act();
  if (S.doorOpen) return;
  if (Inventory.selected() === "ironKey") {
    S.doorOpen = true; $("door").classList.add("open");
    Inventory.clearSelection(); SoundKit.unlock(); SoundKit.creak();
    objective("Dawn air. You are out.");
    setTimeout(win, 1100);
  } else {
    SoundKit.denied();
    toast("Locked fast. The keyhole is iron, and patient.");
  }
}
function win() {
  clearInterval(timerId); SoundKit.win();
  const mins = fmtTime(Date.now() - startedAt);
  $("win-stats").textContent =
    `Escaped in ${mins} · ${moves} moves · ${hintsUsed} hint${hintsUsed === 1 ? "" : "s"}`;
  $("win-screen").hidden = false;
}
function restart() {
  Puzzles.reset(); Inventory.reset(); moves = 0; hintsUsed = 0;
  ["safe", "cabinet", "door", "vent"].forEach(id => $(id).classList.remove("open"));
  $("desk").classList.remove("drawer-open");
  $("win-screen").hidden = true; closeModal(); syncDialPreview();
  objective("Find a way out before the archive seals at dawn.");
  $("selected-label").textContent =
    "Click objects to inspect. Select an item, then click where to use it.";
  startTimer(); toast("The archive resets. The clock still says 11:47.");
}

/* ---------------- staged states for screenshots ---------------- */
function stageDemo() {
  S.drawerOpen = true; $("desk").classList.add("drawer-open");
  S.ventOpen = true; $("vent").classList.add("open");
  S.safeOpen = true; $("safe").classList.add("open");
  ["screwdriver", "note", "fuse", "clueCard"].forEach(id => Inventory.add(id));
  S.dials = ["☾", "🔑", "★"]; syncDialPreview();
  objective("Moon, key, star — the cabinet dials are set. Pull the handle.");
  $("timer").textContent = "04:37";
  toast("Moon, key, star. The cabinet handle waits.");
}
function init() {
  Inventory.render(); syncDialPreview(); startTimer();
  $("painting").addEventListener("click", onPainting);
  $("clock").addEventListener("click", onClock);
  $("bookshelf").addEventListener("click", onBookshelf);
  $("desk").addEventListener("click", onDesk);
  $("vent").addEventListener("click", onVent);
  $("safe").addEventListener("click", onSafe);
  $("cabinet").addEventListener("click", onCabinet);
  $("door").addEventListener("click", onDoor);
  $("modal-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", (e) => {
    if (e.target === $("modal-backdrop")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (!$("modal-backdrop").hidden && /^[0-9]$/.test(e.key) && $("kp-display"))
      pressKeypad(e.key);
  });
  $("hint-btn").addEventListener("click", () => {
    const stalled = Date.now() - lastActionAt > 45000;
    hintsUsed++; SoundKit.click();
    toast((stalled ? "A whisper from the stacks: " : "Hint: ") + Puzzles.nextHint(), 5200);
  });
  $("restart-btn").addEventListener("click", restart);
  $("win-restart").addEventListener("click", restart);
  const hash = location.hash;
  if (hash === "#demo") stageDemo();
  if (hash === "#keypad") { stageDemo(); S.safeOpen = false; $("safe").classList.remove("open");
    openKeypad(); ["1", "2", "0"].forEach(k => pressKeypad(k)); }
  if (hash === "#dials") { stageDemo(); openDials(); }
  if (hash === "#win") { stageDemo(); S.cabinetOpen = true; $("cabinet").classList.add("open");
    Inventory.add("ironKey"); S.doorOpen = true; $("door").classList.add("open");
    $("timer").textContent = "06:12"; setTimeout(win, 350); }
}
document.addEventListener("DOMContentLoaded", init);
