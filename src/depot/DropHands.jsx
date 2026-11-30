// COLDSNAP — DropHands.jsx (0.7.6): WALKER DROP's hands.
// The walker's controls are the war's own. This file holds what the mode
// changes about them: where the phone's buttons sit once RELEASE is gone,
// the desktop's extra keys, and the desktop's key card.
import React from "react";

// phone: FIRE takes RELEASE's corner; the four buttons stand in a column
// beside the range slider, above the right stick, clear of both sticks.
export const HANDS = {
  fire: { right: 16, bottom: 16 },
  punt: { right: 64, bottom: 292 },
  msl: { right: 64, bottom: 344 },
  brg: { right: 64, bottom: 396 },
  leap: { right: 64, bottom: 448 },
  aim: { bottom: 8 }, // the two aim arrows sit a little lower, clear of the left stick
};

// desktop: the mode's extra keys, beside the war's own (V B C T L stay).
// Returns the want a key names, or null.
export function dropKey(k) {
  if (k === " ") return "leap";
  if (k === "f") return "punt";
  return null;
}

const ROWS = [
  ["W A S D", "walk"],
  ["MOUSE", "aim"],
  ["LEFT BUTTON", "fire"],
  ["RIGHT BUTTON", "missiles"],
  ["B", "barrage"],
  ["SPACE", "leap: drag the mark, press again"],
  ["F", "kick"],
  ["T", "about face"],
  ["Q E", "turn the view"],
];

export function DropKeys() {
  return (
    <div data-drop-keys style={{ position: "absolute", left: 12, bottom: 12, zIndex: 6, background: "rgba(14,18,24,0.78)", border: "1px solid #48515f", borderRadius: 6, padding: "8px 12px", fontSize: 11, lineHeight: "17px", letterSpacing: 1, color: "#c9d3df", pointerEvents: "none" }}>
      {ROWS.map(([k, v]) => (
        <div key={k}><span style={{ color: "#7dffa8", display: "inline-block", minWidth: 104 }}>{k}</span>{v}</div>
      ))}
    </div>
  );
}
