// MONSOON POST — fly the mail over Raja Ampat before the wet-season
// wall closes every strip. 9 sorties, 4 aircraft, 3 monsoon fronts,
// 18 refits, 20 feats. Keyboard + mouse, offline, synthesised audio.
import { SORTIES, AIRCRAFT, REFITS, FEATS } from "./sorties-aircraft-refits.js";
import { newFlight, stepFlight, ringGatePositions, checkRingPass, applyCrashDamage } from "./flight-model.js";
import { newWeather, advanceMonsoonFront, divertOrPushDecision, frontLabel } from "./monsoon-fronts.js";
import { drawSkyAndSea, drawArchipelago, drawWaterRunway, drawTargetRing } from "./terrain-raja-ampat.js";
import { drawSeaplaneChase, drawPropWash } from "./seaplane-model.js";
import { drawCockpitPanel, drawSquallRadar } from "./cockpit-instruments.js";
import { panel, bar, drawHudTapes, drawSortieBanner, drawDamageAndFuel, drawObjectiveArrow, drawMessage, drawControlsHint } from "./hud-overlay.js";
import { gradeSplashdown, loadCareer, saveCareer, refitStats, awardFeats } from "./landing-grade-career.js";
import { SoundSynth } from "./sound-synth.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;
const sound = new SoundSynth();
let career = loadCareer();
let screen = "hangar"; // hangar | fly | debrief
let camera = "chase"; // chase | cockpit
let sortie = SORTIES[Math.min(8, career.sortie - 1)];
let aircraft = AIRCRAFT.find((a) => a.id === career.aircraft) || AIRCRAFT[0];
let flight = null, weather = null, gates = [], result = null, earnedFeats = [];
let hangarTab = "sorties";
const input = { left: false, right: false, up: false, down: false, throttleUp: false, throttleDown: false, mouseBank: 0, mousePitch: 0 };
const shot = new URLSearchParams(location.search).get("shot");

function startSortie(chosen) {
  sortie = chosen;
  flight = newFlight(aircraft, sortie, refitStats(career));
  weather = newWeather(sortie);
  gates = ringGatePositions(sortie);
  result = null; screen = "fly"; camera = "chase";
  flight.message = `${sortie.name} — ${sortie.brief}`; flight.messageT = 4.5;
  statusEl.textContent = `Sortie ${sortie.id}: ${sortie.name}. ${sortie.brief}`;
  sound.ensure(); sound.uiClick();
}
function finishSortie() {
  result = gradeSplashdown(flight, weather, gates);
  const severity = Math.max(0, (100 - result.score) * 0.35);
  applyCrashDamage(flight, severity);
  const pay = Math.round(sortie.pay * (0.5 + result.score / 100) + flight.score * 0.4);
  career.credits += pay;
  earnedFeats = awardFeats(career, flight, result, sortie, gates);
  career.log.unshift(`Sortie ${sortie.id} ${sortie.name}: grade ${result.grade} (${result.score}), +${pay} cr`);
  career.log = career.log.slice(0, 8);
  if (result.grade < career.bestGrade || career.bestGrade === "-") career.bestGrade = result.grade;
  if (sortie.id >= career.sortie && sortie.id < 9) career.sortie = sortie.id + 1;
  saveCareer(career);
  screen = "debrief";
  sound.splash(result.score >= 62);
  if (result.score >= 78) sound.fanfare();
  statusEl.textContent = `Splashdown grade ${result.grade}, score ${result.score}. Earned ${pay} credits.`;
}

// ---------- hangar / sortie board ----------
function drawHangar(t) {
  drawSkyAndSea(ctx, W, H, t, { front: 1 });
  drawArchipelago(ctx, W, H, t * 6, t);
  ctx.fillStyle = "rgba(6,24,38,0.45)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 64px system-ui";
  ctx.fillText("MONSOON POST", 48, 84);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px system-ui";
  ctx.fillText("9 sorties · 4 aircraft · 3 monsoon fronts · 18 refits · 20 feats", 50, 122);
  ctx.font = "18px system-ui"; ctx.fillStyle = "#dbeafe";
  ctx.fillText("Fly mail and medicine over Raja Ampat before the wet-season wall closes every strip.", 50, 150);
  panel(ctx, 48, 172, 760, 452);
  const tabs = [["sorties", "SORTIE BOARD"], ["aircraft", "AIRCRAFT"], ["refits", "REFITS"], ["feats", "FEATS"]];
  tabs.forEach(([id, label], i) => {
    const x = 68 + i * 182;
    ctx.fillStyle = hangarTab === id ? "#ffd166" : "rgba(255,255,255,0.14)";
    ctx.beginPath(); ctx.roundRect(x, 188, 168, 38, 9); ctx.fill();
    ctx.fillStyle = hangarTab === id ? "#0f172a" : "#e2e8f0";
    ctx.font = "bold 16px system-ui"; ctx.textAlign = "center";
    ctx.fillText(label, x + 84, 213); ctx.textAlign = "left";
  });
  if (hangarTab === "sorties") drawSortieBoard();
  else if (hangarTab === "aircraft") drawAircraftCards();
  else if (hangarTab === "refits") drawRefitGrid();
  else drawFeatList();
  // right rail: pilot card + chosen plane preview
  panel(ctx, 836, 172, 396, 452);
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 22px system-ui";
  ctx.fillText("PILOT CARD", 862, 208);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "17px system-ui";
  ctx.fillText(`Credits ${career.credits} · Best grade ${career.bestGrade}`, 862, 240);
  ctx.fillText(`Feats ${career.feats.length}/20 · Refits ${career.refits.length}/18`, 862, 268);
  ctx.fillText(`Next: Sortie ${Math.min(9, career.sortie)} — ${SORTIES[Math.min(8, career.sortie - 1)].name}`, 862, 296);
  drawSeaplaneChase(ctx, 1034, 408, 0.82, Math.sin(t * 0.8) * 5, 0, aircraft, t, 0.4);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 20px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`${aircraft.name} — ${aircraft.role}`, 1034, 566);
  ctx.font = "15px system-ui"; ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`speed ${aircraft.speed}kt · climb ${aircraft.climb} · hull ${aircraft.hull} · fuel ${aircraft.fuel}`, 1034, 592);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 19px system-ui";
  ctx.fillText("Click a sortie to fly · 1-9 quick launch · M music", 48, 668);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "15px system-ui";
  ctx.fillText("←→ bank · ↑↓ pitch · Shift/Ctrl throttle · F flaps · C cockpit · X divert · P push through front", 48, 696);
}
function drawSortieBoard() {
  SORTIES.forEach((s, i) => {
    const y = 244 + i * 41;
    const unlocked = s.id <= career.sortie;
    ctx.fillStyle = s.id === career.sortie ? "rgba(255,209,102,0.22)" : "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.roundRect(68, y - 24, 720, 37, 8); ctx.fill();
    ctx.fillStyle = unlocked ? "#ffffff" : "#7d8aa0"; ctx.font = "bold 16px system-ui";
    ctx.fillText(`${s.id}. ${s.name}`, 82, y);
    ctx.font = "14px system-ui"; ctx.fillStyle = unlocked ? "#cbd5e1" : "#64748b";
    ctx.fillText(`${s.from} → ${s.to} · ${s.rings} rings · ${s.wind}kt · ${s.front ? "Front " + s.front : "clear"} · ${s.pay}cr`, 372, y);
  });
}
function drawAircraftCards() {
  AIRCRAFT.forEach((a, i) => {
    const x = 68 + (i % 2) * 368, y = 244 + Math.floor(i / 2) * 186;
    const owned = career.owned.includes(a.id);
    ctx.fillStyle = a.id === aircraft.id ? "rgba(255,209,102,0.22)" : "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.roundRect(x, y, 352, 170, 12); ctx.fill();
    drawSeaplaneChase(ctx, x + 176, y + 72, 0.52, 0, 0, a, 1.2, 0.3);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px system-ui"; ctx.textAlign = "center";
    ctx.fillText(`${a.name} — ${a.role}`, x + 176, y + 140);
    ctx.font = "14px system-ui"; ctx.fillStyle = "#cbd5e1";
    ctx.fillText(owned ? `speed ${a.speed} · climb ${a.climb} · hull ${a.hull}` : `buy for ${a.price} credits (click)`, x + 176, y + 162);
    ctx.textAlign = "left";
  });
}
function drawRefitGrid() {
  REFITS.forEach((r, i) => {
    const x = 68 + (i % 3) * 244, y = 244 + Math.floor(i / 3) * 62;
    const owned = career.refits.includes(r.id);
    ctx.fillStyle = owned ? "rgba(52,211,153,0.25)" : "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.roundRect(x, y, 232, 52, 9); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px system-ui";
    ctx.fillText(r.name, x + 12, y + 22);
    ctx.font = "13px system-ui"; ctx.fillStyle = owned ? "#a7f3d0" : "#cbd5e1";
    ctx.fillText(owned ? `fitted · +${r.stat}` : `${r.price}cr · +${r.stat} (click)`, x + 12, y + 42);
  });
}
function drawFeatList() {
  FEATS.forEach((feat, i) => {
    const x = 68 + (i % 2) * 368, y = 252 + Math.floor(i / 2) * 37;
    const got = career.feats.includes(feat);
    ctx.fillStyle = got ? "#ffd166" : "#64748b"; ctx.font = "bold 16px system-ui";
    ctx.fillText(got ? "★" : "☆", x, y);
    ctx.fillStyle = got ? "#ffffff" : "#94a3b8"; ctx.font = "15px system-ui";
    ctx.fillText(feat, x + 28, y);
  });
}

// ---------- flying ----------
function drawFlightScene(t) {
  drawSkyAndSea(ctx, W, H, t, weather);
  drawArchipelago(ctx, W, H, flight.x * 2 + t * flight.speed * 0.35, t);
  const gate = gates[flight.ringsHit];
  if (gate) {
    const gx = W * 0.54 + (gate.x - flight.x) * 0.30;
    const gy = H * 0.37 - (gate.alt - flight.alt) * 0.10;
    drawTargetRing(ctx, gx, gy, 118, true, t, `RING ${flight.ringsHit + 1} · ${sortie.goal.toUpperCase()}`);
    const next = gates[flight.ringsHit + 1];
    if (next) drawTargetRing(ctx, gx + (next.x - gate.x) * 0.3, gy - 46, 52, false, t, "");
  }
  if (flight.ringsHit >= gates.length) drawWaterRunway(ctx, W, H, t, weather.closed && !flight.diverted);
  if (camera === "chase") {
    const px = W / 2 + flight.bank * 1.1, py = H * 0.56 - flight.pitch * 2.2 + Math.sin(t * 2.2) * 4;
    drawPropWash(ctx, px, py + 30, 1.05, t, flight.throttle);
    drawSeaplaneChase(ctx, px, py, 1.05, flight.bank, flight.pitch, aircraft, t, flight.throttle);
    drawHudTapes(ctx, W, H, flight);
    drawDamageAndFuel(ctx, W, H, flight, aircraft);
    drawSquallRadar(ctx, W - 128, H - 150, 86, flight, weather, gates);
  } else {
    // cockpit: nose + prop disc over the panel
    ctx.fillStyle = aircraft.accent;
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.62, 190, 66, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + flight.throttle * 0.3})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.52, 150, 150, t * 9 % 3.14, 0, 7); ctx.stroke();
    drawCockpitPanel(ctx, W, H, flight, weather, aircraft);
    drawSquallRadar(ctx, W - 112, 212, 70, flight, weather, gates);
  }
  drawSortieBanner(ctx, W, sortie, flight, weather, gates);
  drawObjectiveArrow(ctx, W, H, flight, gates);
  drawMessage(ctx, W, H, flight);
  if (flight.stalled) {
    ctx.fillStyle = "rgba(185,28,28,0.9)"; ctx.font = "bold 34px system-ui"; ctx.textAlign = "center";
    ctx.fillText("STALL — nose down, add throttle", W / 2, H * 0.34); ctx.textAlign = "left";
  }
  if (camera === "chase") drawControlsHint(ctx, W, H);
}

// ---------- debrief ----------
function drawDebrief(t) {
  drawSkyAndSea(ctx, W, H, t, weather);
  drawArchipelago(ctx, W, H, 300, t);
  drawWaterRunway(ctx, W, H, t, false);
  drawSeaplaneChase(ctx, W * 0.30, H * 0.66, 0.95, 2, 0, aircraft, t, 0.1);
  panel(ctx, 560, 54, 672, 612, "rgba(8,25,38,0.90)");
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 34px system-ui";
  ctx.fillText(`SPLASHDOWN — GRADE ${result.grade}`, 592, 108);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 64px system-ui";
  ctx.fillText(String(result.score), 592, 182);
  ctx.font = "17px system-ui"; ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`/ 100 · ${sortie.name} · ${sortie.from} → ${sortie.to}`, 700, 182);
  ctx.font = "16px system-ui"; ctx.fillStyle = "#e2e8f0";
  result.notes.forEach((note, i) => ctx.fillText(`• ${note}`, 592, 228 + i * 30));
  const rows = [["ENGINE", flight.damage.engine], ["WING", flight.damage.wing], ["HULL", flight.damage.hull], ["FLOATS", flight.damage.floats]];
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 19px system-ui";
  ctx.fillText("DAMAGE REPORT", 592, 398);
  rows.forEach(([label, dmg], i) => {
    bar(ctx, 592, 424 + i * 40, 380, 1 - dmg / 100, dmg > 55 ? "#ef4444" : dmg > 25 ? "#f59e0b" : "#34d399", label, `${Math.round(100 - dmg)}%`);
  });
  drawSquallRadar(ctx, 1108, 500, 82, flight, weather, gates);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "16px system-ui";
  ctx.fillText(`Rings ${flight.ringsHit}/${gates.length} · Score ${flight.score} · Fuel left ${Math.round(flight.fuel)} · Credits ${career.credits}`, 592, 606);
  if (earnedFeats.length) {
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 16px system-ui";
    ctx.fillText(`★ Feat${earnedFeats.length > 1 ? "s" : ""}: ${earnedFeats.join(" · ")}`, 592, 634);
  }
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px system-ui";
  ctx.fillText("Enter: hangar · N: next sortie", 48, 84);
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 26px system-ui";
  ctx.fillText("MONSOON POST", 48, 52);
}

// ---------- loop + input ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (screen === "fly" && !shot) {
    stepFlight(flight, input, aircraft, weather, dt);
    advanceMonsoonFront(weather, flight, dt);
    if (checkRingPass(flight, gates)) sound.ringChime(flight.ringsHit);
    sound.setEngine(flight.throttle, true);
    if (flight.splashed) {
      if (flight.ringsHit >= Math.ceil(gates.length * 0.5) || flight.alt <= 0) finishSortie();
    }
  } else sound.setEngine(0, false);
  if (screen === "hangar") drawHangar(t);
  else if (screen === "fly") drawFlightScene(t);
  else drawDebrief(t);
  requestAnimationFrame(frame);
}
function setKey(code, down) {
  const map = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ShiftLeft: "throttleUp", ShiftRight: "throttleUp", ControlLeft: "throttleDown", ControlRight: "throttleDown" };
  if (map[code]) input[map[code]] = down;
}
addEventListener("keydown", (e) => {
  sound.ensure(); setKey(e.code, true);
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
  if (e.code === "KeyM") { flight && (flight.message = sound.toggleMusic() ? "Music on" : "Music off"); if (flight) flight.messageT = 1.6; }
  if (screen === "hangar" && /^Digit[1-9]$/.test(e.code)) {
    const chosen = SORTIES[Number(e.code.slice(5)) - 1];
    if (chosen.id <= career.sortie) startSortie(chosen);
  }
  if (screen === "fly") {
    if (e.code === "KeyC") camera = camera === "chase" ? "cockpit" : "chase";
    if (e.code === "KeyF") { flight.flaps = (flight.flaps + 1) % 3; flight.message = `Flaps ${flight.flaps}`; flight.messageT = 1.4; }
    if (e.code === "KeyX" && weather.divertOffered) divertOrPushDecision(weather, flight, "divert");
    if (e.code === "KeyP" && weather.divertOffered) divertOrPushDecision(weather, flight, "push");
    if (e.code === "Escape") screen = "hangar";
    if (e.code === "Space" && flight.ringsHit >= gates.length) { flight.alt = Math.min(flight.alt, 6); flight.splashed = true; }
  }
  if (screen === "debrief") {
    if (e.code === "Enter" || e.code === "Escape") screen = "hangar";
    if (e.code === "KeyN") startSortie(SORTIES[Math.min(8, sortie.id)]);
  }
});
addEventListener("keyup", (e) => setKey(e.code, false));
canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  input.mouseBank = ((e.clientX - rect.left) / rect.width - 0.5) * 46;
  input.mousePitch = (0.5 - (e.clientY - rect.top) / rect.height) * 22;
});
canvas.addEventListener("pointerdown", (e) => {
  sound.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width * W;
  const y = (e.clientY - rect.top) / rect.height * H;
  if (screen !== "hangar") return;
  const tabs = ["sorties", "aircraft", "refits", "feats"];
  tabs.forEach((id, i) => { if (x > 68 + i * 182 && x < 236 + i * 182 && y > 188 && y < 226) { hangarTab = id; sound.uiClick(); } });
  if (hangarTab === "sorties") SORTIES.forEach((s, i) => {
    const ry = 244 + i * 41;
    if (x > 68 && x < 788 && y > ry - 24 && y < ry + 13 && s.id <= career.sortie) startSortie(s);
  });
  if (hangarTab === "aircraft") AIRCRAFT.forEach((a, i) => {
    const cx = 68 + (i % 2) * 368, cy = 244 + Math.floor(i / 2) * 186;
    if (x > cx && x < cx + 352 && y > cy && y < cy + 170) {
      if (career.owned.includes(a.id)) { aircraft = a; career.aircraft = a.id; }
      else if (career.credits >= a.price) { career.credits -= a.price; career.owned.push(a.id); aircraft = a; career.aircraft = a.id; }
      saveCareer(career); sound.uiClick();
    }
  });
  if (hangarTab === "refits") REFITS.forEach((r, i) => {
    const cx = 68 + (i % 3) * 244, cy = 244 + Math.floor(i / 3) * 62;
    if (x > cx && x < cx + 232 && y > cy && y < cy + 52 && !career.refits.includes(r.id) && career.credits >= r.price) {
      career.credits -= r.price; career.refits.push(r.id); saveCareer(career); sound.uiClick();
    }
  });
});

// ---------- deterministic screenshot states (real game code, posed) ----------
function poseShot(name) {
  career = { credits: 2840, sortie: 9, aircraft: "cenderawasih", owned: AIRCRAFT.map((a) => a.id), refits: REFITS.slice(0, 11).map((r) => r.id), feats: FEATS.slice(0, 13), log: [], bestGrade: "S" };
  aircraft = AIRCRAFT[1];
  if (name === "hangar") { screen = "hangar"; hangarTab = "sorties"; return; }
  sortie = SORTIES[5]; // Batanta Storm Post, Front Two
  flight = newFlight(aircraft, sortie, refitStats(career));
  weather = newWeather(sortie); gates = ringGatePositions(sortie);
  Object.assign(flight, { alt: 860, speed: 124, heading: 38, bank: -14, pitch: 4, throttle: 0.82, fuel: 74, ringsHit: 4, score: 840, time: 96 });
  gates.forEach((g, i) => { g.hit = i < 4; });
  flight.damage = { engine: 12, wing: 24, hull: 8, floats: 16 };
  if (name === "cover") { screen = "fly"; camera = "chase"; flight.message = "RING 4/6 +150 — Front Two closing Batanta"; flight.messageT = 9; }
  if (name === "cockpit") {
    screen = "fly"; camera = "cockpit"; flight.ringsHit = 6; gates.forEach((g) => { g.hit = true; });
    Object.assign(flight, { alt: 340, speed: 76, vspeed: -4.2, bank: 3, pitch: -3, flaps: 2, score: 1240 });
    flight.message = "All rings — PAPI two white two red, splash her gently"; flight.messageT = 9;
  }
  if (name === "debrief") {
    flight.ringsHit = 6; gates.forEach((g) => { g.hit = true; });
    Object.assign(flight, { speed: 69, vspeed: -3.1, bank: 2, score: 1420, fuel: 31 });
    result = gradeSplashdown(flight, weather, gates);
    earnedFeats = ["Pushed through Front Two"];
    screen = "debrief";
  }
}
if (shot) poseShot(shot);
requestAnimationFrame(frame);
