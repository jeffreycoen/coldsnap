import React, { useEffect, useRef, useState } from "react";
import { COLORS, FONT, btn, detectTouch } from "./theme.js";
import { MK } from "../version.js";
import { probeFront, burnFront, OUTBREAK_SAVE_KEY } from "../depot/save.js";
import { captureStartView } from "./startview.js";

// THE FRONT DOOR (P6 T7, mk1.14). The site opens on WINTER FRONT — one
// identity, one dominant action, three true laws — and the tech demos this
// war was built on live one quiet link away (DemosScreen).
// THE MENU MAP (Task 7, re-dressed Task 8 mk2.46): the valley as the war
// actually shows it — the real heightfield under the renderer's own snow
// shading (syncTerrain's formula), features in the game's hues, the sky
// beyond the rim. makeMap bumps a fouled seed; the number returned — shown
// and handed on — is ALWAYS the installed MAP_SEED. Every hue here is a
// design choice (provisional); the owner's live look is the acceptance.
export default function StartScreen({ onDepot, onDepotResume, onOutbreak, onOutbreakResume, onDrop, onDemos, onDevSandbox, onControls }) {
  const [isTouch] = useState(detectTouch);
  // THE SAVED FRONT (P1 Task 3). null until the async probe lands — the menu
  // renders its normal self meanwhile and RESUME FRONT simply appears when
  // (and only when) there is something to resume. Never the other way round:
  // a button that flashes and vanishes reads as a bug.
  const [front, setFront] = useState(null);
  // Starting a NEW front over a saved one is destructive, so it is a two-tap
  // decision — the campaign's own arm/disarm, five seconds of silence disarms.
  const [burnArmed, setBurnArmed] = useState(false);
  useEffect(() => {
    if (!burnArmed) return;
    const t = setTimeout(() => setBurnArmed(false), 5000);
    return () => clearTimeout(t);
  }, [burnArmed]);

  // THE OUTBREAK's saved run (0.6.1): its own key, its own probe, its own
  // two-tap burn — the front's shape, one key over. The menu map is the
  // front's; the outbreak paints nothing of its own.
  const [ob, setOb] = useState(null);
  const [obArmed, setObArmed] = useState(false);
  useEffect(() => {
    if (!obArmed) return;
    const t = setTimeout(() => setObArmed(false), 5000);
    return () => clearTimeout(t);
  }, [obArmed]);
  useEffect(() => {
    let live = true;
    (async () => { const f = await probeFront(OUTBREAK_SAVE_KEY); if (live) setOb(f); })();
    return () => { live = false; };
  }, []);

  // THE MENU MAP's state: the canvas, the rolled seed (installed value),
  // and the FIELD ORDER # on display. Resume shows the SAVE's map; arming
  // the burn previews the fresh valley; disarming restores the save's.
  const mapCvRef = useRef(null);
  const newSeedRef = useRef(null);
  const [ord, setOrd] = useState(null);
  const paint = (s) => {
    const cv = mapCvRef.current;
    if (cv == null || s == null) return null;
    const inst = captureStartView(cv, s);
    setOrd(inst);
    return inst;
  };
  useEffect(() => {
    const url = parseInt(new URLSearchParams(window.location.search).get("seed"), 10);
    const s = Number.isFinite(url) ? url : Math.floor(Date.now() % 1000000);
    const inst = paint(s);
    newSeedRef.current = inst != null ? inst : s;
  }, []);
  useEffect(() => { if (front && front.has && !burnArmed) paint(front.data.map.seed); }, [front]);
  useEffect(() => {
    if (burnArmed) paint(newSeedRef.current);
    else if (front && front.has) paint(front.data.map.seed);
  }, [burnArmed]);

  useEffect(() => {
    let live = true;
    // probeFront burns a save from another mark itself and reports it gone —
    // this era runs no migration machinery, so a stale front is simply told.
    (async () => { const f = await probeFront(); if (live) setFront(f); })();
    return () => { live = false; };
  }, []);

  const hasFront = !!(front && front.has);
  const startNewFront = () => {
    if (!hasFront) { onDepot(newSeedRef.current); return; }
    if (!burnArmed) { setBurnArmed(true); return; }
    setBurnArmed(false);
    burnFront();
    setFront({ has: false });
    onDepot(newSeedRef.current);
  };
  const hasOb = !!(ob && ob.has);
  const startNewOutbreak = () => {
    if (!hasOb) { onOutbreak(newSeedRef.current); return; }
    if (!obArmed) { setObArmed(true); return; }
    setObArmed(false);
    burnFront(OUTBREAK_SAVE_KEY);
    setOb({ has: false });
    onOutbreak(newSeedRef.current);
  };

  const option = (extra) => ({
    ...btn,
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "14px 16px",
    marginTop: 12,
    ...extra,
  });

  return (
    <div style={{ position: "fixed", inset: 0, background: COLORS.bg, fontFamily: FONT, color: COLORS.text, display: "flex", overflow: "auto", userSelect: "none", WebkitUserSelect: "none" }}>
      <canvas ref={mapCvRef} data-menu-map style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div style={{ width: "min(420px, 92vw)", margin: "auto", position: "relative", zIndex: 1, background: "rgba(10,13,18,0.78)", borderRadius: 10, padding: "24px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 34, color: COLORS.red, letterSpacing: 8 }}>COLDSNAP</div>
          <div style={{ fontSize: 13, letterSpacing: 8, color: COLORS.gold, marginTop: 2 }}>WINTER FRONT</div>
          <div data-mk style={{ opacity: 0.85, letterSpacing: 2, fontSize: 12, marginTop: 4 }}>{MK}</div>
          <div data-field-order style={{ fontSize: 12, opacity: 0.85, letterSpacing: 2, marginTop: 6 }}>FIELD ORDER #{ord ?? "—"}</div>
        </div>

        {hasFront && (
          <button data-menu="depot-resume" style={option({ borderColor: "#c9a04e", background: "rgba(201,160,78,0.10)" })}
            onClick={() => onDepotResume && onDepotResume(front.data)}>
            <div style={{ color: COLORS.gold, fontSize: 15, letterSpacing: 2 }}>▶ RESUME FRONT</div>
            <div style={{ fontSize: 12, opacity: 0.92, marginTop: 4 }}>
              The front as you left it, at bell {front.bell}. Same ground, same craters, same men.
            </div>
          </button>
        )}

        {/* background must never be `undefined` here: spreading it over btn's
            background DELETES the property and the UA's light-grey default
            button shows through (mk0.43 regression, Jeff's screenshot) */}
        <button data-menu="depot" style={option({ borderColor: burnArmed ? "#a63c3c" : "#6a8a9a", background: burnArmed ? "rgba(92,33,27,0.85)" : COLORS.btnBg })} onClick={startNewFront}>
          <div style={{ color: burnArmed ? "#ff6b5e" : "#9fd4e4", fontSize: 15, letterSpacing: 2 }}>
            {burnArmed ? "THE FRONT BURNS — CONFIRM" : "▶ NEW FRONT — TAKE COMMAND"}
          </div>
          <div style={{ fontSize: 12, opacity: 0.92, marginTop: 4 }}>
            {burnArmed
              ? "Tap again and the saved front is gone for good."
              : hasFront
                ? "A fresh valley. The saved front is burned when you start one."
                : "Two depots, one frozen valley, a river with one crossing. Break theirs before they break yours."}
          </div>
        </button>

        {hasOb && (
          <button data-menu="outbreak-resume" style={option({ borderColor: "#c9a04e", background: "rgba(201,160,78,0.10)" })}
            onClick={() => onOutbreakResume && onOutbreakResume(ob.data)}>
            <div style={{ color: COLORS.gold, fontSize: 15, letterSpacing: 2 }}>▶ RESUME THE OUTBREAK</div>
            <div style={{ fontSize: 12, opacity: 0.92, marginTop: 4 }}>
              The outbreak as you left it, at bell {ob.bell}.
            </div>
          </button>
        )}

        <button data-menu="outbreak" style={option({ borderColor: obArmed ? "#a63c3c" : "#7a9a6a", background: obArmed ? "rgba(92,33,27,0.85)" : COLORS.btnBg })} onClick={startNewOutbreak}>
          <div style={{ color: obArmed ? "#ff6b5e" : "#b9d49f", fontSize: 15, letterSpacing: 2 }}>
            {obArmed ? "THE OUTBREAK BURNS — CONFIRM" : "▶ THE OUTBREAK — TAKE COMMAND"}
          </div>
          <div style={{ fontSize: 12, opacity: 0.92, marginTop: 4 }}>
            {obArmed ? "Tap again and the saved outbreak is gone for good." : "Both armies, one valley, and the dead loose in the towns."}
          </div>
        </button>

        <button data-menu="drop" style={option({ borderColor: "#7fd7ff" })} onClick={() => onDrop && onDrop(newSeedRef.current)}>
          <div style={{ color: "#9fdcff", fontSize: 15, letterSpacing: 2 }}>▶ WALKER DROP — ONE MACHINE</div>
          <div style={{ fontSize: 12, opacity: 0.92, marginTop: 4 }}>
            One walker against the valley. No army, no depot, no purse.
          </div>
        </button>

        {front && front.stale && (
          <div data-front-stale style={{ fontSize: 12, opacity: 0.85, marginTop: 8, letterSpacing: 1 }}>
            THE FRONT HAS MOVED ON — a save from an older mark was discarded.
          </div>
        )}

        <button data-menu="demos" style={{ ...option(), marginTop: 22, opacity: 0.92, fontSize: 13 }} onClick={onDemos}>
          THE PROVING RANGE — tech demos this war was built on →
        </button>

        <button data-menu="controls" style={{ ...option(), marginTop: 8, opacity: 0.92, fontSize: 13 }} onClick={onControls}>
          CONTROLS — keys and remapping →
        </button>

        <button data-menu="devsandbox" style={{ ...option(), marginTop: 8, opacity: 0.92, fontSize: 13 }} onClick={onDevSandbox}>
          SANDBOX — test any weapon on a fresh valley →
        </button>

        <div style={{ textAlign: "center", marginTop: 18, fontSize: 12, opacity: 0.8 }}>
          {isTouch ? "left stick drives · right stick or tap aims · ⏏ MENU returns here" : "ESC in-game returns to this menu"}
        </div>
      </div>
    </div>
  );
}
