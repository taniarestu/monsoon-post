// Three monsoon fronts advance across the archipelago on a clock.
// A front that reaches a strip closes it: the pilot must divert to the
// lagoon alternate or push through the squall and take the damage.
export function newWeather(sortie) {
  return {
    front: sortie.front, frontClock: 150 - sortie.front * 28, closed: false,
    crosswind: sortie.wind, turbulence: sortie.front * 0.55, inSquall: false,
    visibility: 1 - sortie.front * 0.16, divertOffered: false,
  };
}
export function advanceMonsoonFront(w, f, dt) {
  w.frontClock -= dt;
  w.inSquall = w.front > 0 && (f.time % 46) > 34;
  w.turbulence = w.front * 0.5 + (w.inSquall ? 1.5 : 0);
  w.visibility = Math.max(0.32, 1 - w.front * 0.15 - (w.inSquall ? 0.3 : 0));
  if (w.frontClock <= 0 && !w.closed) {
    w.closed = true; w.divertOffered = true;
    f.message = "FRONT CLOSED THE STRIP — X divert, or push through!";
    f.messageT = 5;
  }
  return w;
}
export function divertOrPushDecision(w, f, choice) {
  if (choice === "divert") {
    f.diverted = true; f.score += 80;
    f.message = "DIVERTED to lagoon alternate +80 — post stays dry";
  } else {
    f.score += 220; f.damage.wing = Math.min(100, f.damage.wing + 9);
    f.message = "PUSHED THROUGH THE WALL +220 — wing took a beating";
  }
  f.messageT = 4; w.divertOffered = false;
  return f;
}
export function frontLabel(w) {
  return ["clear dawn", "Front One: squall line", "Front Two: strip-closer", "Front Three: the wet-season wall"][w.front] || "monsoon";
}
export function frontClockText(w) {
  const s = Math.max(0, Math.ceil(w.frontClock));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
