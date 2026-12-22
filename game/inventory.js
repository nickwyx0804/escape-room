// Inventory: six slots, click to select, click a room object to use.
"use strict";
const ITEMS = {
  screwdriver: { icon: "🪛", name: "Screwdriver" },
  note:        { icon: "✉️", name: "Torn note" },
  fuse:        { icon: "🔋", name: "Brass fuse" },
  clueCard:    { icon: "🃏", name: "Clue card" },
  ironKey:     { icon: "🗝️", name: "Iron key" },
};
const Inventory = (() => {
  const held = [];
  let selected = null;
  const bar = () => document.getElementById("inventory");
  const label = () => document.getElementById("selected-label");
  function render() {
    const el = bar(); el.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const slot = document.createElement("div");
      const id = held[i];
      slot.className = "inv-slot" + (id ? " filled" : "") + (id && id === selected ? " selected" : "");
      if (id) {
        slot.innerHTML = `<span class="inv-icon">${ITEMS[id].icon}</span>` +
                         `<span class="inv-name">${ITEMS[id].name}</span>`;
        slot.title = ITEMS[id].name;
        slot.addEventListener("click", () => {
          selected = selected === id ? null : id;
          SoundKit.click(); render();
          label().textContent = selected
            ? `${ITEMS[id].name} selected — now click where to use it.`
            : "Click objects to inspect. Select an item, then click where to use it.";
        });
      }
      el.appendChild(slot);
    }
  }
  return {
    add(id) { if (!held.includes(id)) { held.push(id); render(); } },
    has: (id) => held.includes(id),
    selected: () => selected,
    clearSelection() { selected = null; render(); },
    reset() { held.length = 0; selected = null; render(); },
    render,
  };
})();
