(() => {
  "use strict";
  if (window.__waveModsGuiLoaded) return;
  window.__waveModsGuiLoaded = true;

  const state = window.__waveMods = {
    jumpHeight: 2.47,
    walkSpeed: null,
    flight: false,
    flightSpeed: 12,
    flightVertical: 0
  };

  const style = document.createElement("style");
  style.textContent = `
    #wave-mods-panel{position:fixed;z-index:2147483647;top:14px;right:14px;width:min(290px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;box-sizing:border-box;padding:15px;border:1px solid #34445a;border-radius:13px;background:rgba(13,19,30,.96);color:#f3f6fb;font:14px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 12px 38px #0008;pointer-events:auto;touch-action:pan-y}
    #wave-mods-panel *{box-sizing:border-box}
    #wave-mods-panel .wm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;font-weight:800;letter-spacing:.08em}
    #wave-mods-panel .wm-sub{color:#9eacc0;font-size:11px;font-weight:600;letter-spacing:.12em;margin:13px 0 7px}
    #wave-mods-panel .wm-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}
    #wave-mods-panel label{font-weight:600}
    #wave-mods-panel input[type=number]{width:105px;min-width:0;padding:8px 9px;border:1px solid #46566e;border-radius:7px;background:#0a101a;color:#fff;font:600 14px system-ui;text-align:right;outline:none}
    #wave-mods-panel input:focus{border-color:#69b6ff;box-shadow:0 0 0 2px #268bff33}
    #wave-mods-panel button{border:1px solid #40516b;border-radius:8px;background:#1b2a40;color:#fff;padding:9px 11px;font:700 13px system-ui;touch-action:none;user-select:none;-webkit-user-select:none}
    #wave-mods-panel button:active{background:#28517a}
    #wave-mods-panel .wm-toggle{width:100%;display:flex;justify-content:space-between;align-items:center}
    #wave-mods-panel .wm-toggle[aria-pressed=true]{border-color:#268bff;background:#12365a}
    #wave-mods-panel .wm-flight{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #wave-mods-panel .wm-status{color:#8fc6ff;font-size:11px;margin-top:9px}
    #wave-mods-panel .wm-hide{background:transparent;border:0;color:#aebbd0;padding:2px 5px;font-size:18px}
    #wave-mods-panel.wm-collapsed{width:auto;padding:9px 12px}
    #wave-mods-panel.wm-collapsed .wm-content{display:none}
  `;
  document.head.appendChild(style);

  const panel = document.createElement("section");
  panel.id = "wave-mods-panel";
  panel.innerHTML = `
    <div class="wm-head"><span>MODIFICATIONS</span><button class="wm-hide" type="button" aria-label="Collapse">−</button></div>
    <div class="wm-content">
      <div class="wm-sub">MOVEMENT</div>
      <div class="wm-row"><label for="wm-jump">Jump Height</label><input id="wm-jump" type="number" inputmode="decimal" min="0.1" max="100" step="0.1" value="2.47"></div>
      <div class="wm-row"><label for="wm-walk">Walk Speed</label><input id="wm-walk" type="number" inputmode="decimal" min="0.1" max="200" step="0.1" placeholder="Game default"></div>
      <div class="wm-sub">FLIGHT</div>
      <button class="wm-toggle" id="wm-flight" type="button" aria-pressed="false"><span>Flight Mode</span><span id="wm-flight-state">OFF</span></button>
      <div class="wm-row"><label for="wm-flight-speed">Flight Speed</label><input id="wm-flight-speed" type="number" inputmode="decimal" min="0.1" max="200" step="0.1" value="12"></div>
      <div class="wm-flight"><button id="wm-up" type="button">▲ Ascend</button><button id="wm-down" type="button">▼ Descend</button></div>
      <div class="wm-status" id="wm-status">Waiting for game physics…</div>
    </div>
  `;
  document.body.appendChild(panel);

  const $ = id => panel.querySelector("#" + id);
  const number = (id, fallback, min, max) => {
    const n = Number($(id).value);
    return Number.isFinite(n) && $(id).value.trim() !== "" ? Math.min(max, Math.max(min, n)) : fallback;
  };
  function apply() {
    state.jumpHeight = number("wm-jump", 2.47, 0.1, 100);
    state.walkSpeed = $("wm-walk").value.trim() === "" ? null : number("wm-walk", null, 0.1, 200);
    state.flightSpeed = number("wm-flight-speed", 12, 0.1, 200);
    const physics = window.__waveModsPhysics;
    if (physics) physics.JUMP_HEIGHT = state.jumpHeight;
    $("wm-status").textContent = physics ? "Settings applied locally" : "Waiting for game physics…";
  }
  ["wm-jump","wm-walk","wm-flight-speed"].forEach(id => {
    $(id).addEventListener("change", apply);
    $(id).addEventListener("input", apply);
  });
  $("wm-flight").addEventListener("click", () => {
    state.flight = !state.flight;
    $("wm-flight").setAttribute("aria-pressed", String(state.flight));
    $("wm-flight-state").textContent = state.flight ? "ON" : "OFF";
    if (!state.flight) state.flightVertical = 0;
    apply();
  });
  function hold(button, direction) {
    const start = e => { e.preventDefault(); if (state.flight) state.flightVertical = direction; };
    const stop = () => { if (state.flightVertical === direction) state.flightVertical = 0; };
    button.addEventListener("pointerdown", start);
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
    button.addEventListener("contextmenu", e => e.preventDefault());
  }
  hold($("wm-up"), 1);
  hold($("wm-down"), -1);
  $("wm-hide").addEventListener("click", () => panel.classList.toggle("wm-collapsed"));
  apply();
  let tries = 0;
  (function waitForPhysics() {
    if (window.__waveModsPhysics) { apply(); return; }
    if (++tries < 600) requestAnimationFrame(waitForPhysics);
    else $("wm-status").textContent = "Game physics hook was not found.";
  })();
})();
