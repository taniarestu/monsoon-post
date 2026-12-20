// Chase-view HUD: altitude / speed / heading tapes, sortie banner,
// fuel and per-surface damage bars, front clock, objective arrow.
import { frontLabel, frontClockText } from "./monsoon-fronts.js";
export function panel(ctx, x, y, w, h, fill = "rgba(8,25,38,0.78)") {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
}
export function drawHudTapes(ctx, w, h, f) {
  // speed tape left, altitude tape right, heading ribbon top-centre
  panel(ctx, 18, h * 0.30, 92, 250);
  panel(ctx, w - 110, h * 0.30, 92, 250);
  ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  for (let i = -4; i <= 4; i++) {
    const yy = h * 0.30 + 125 + i * 27;
    ctx.fillStyle = i === 0 ? "#ffd166" : "#cbd5e1";
    ctx.fillText(String(Math.round(f.speed / 10) * 10 + i * 10), 64, yy + 5);
    ctx.fillText(String(Math.round(f.alt / 100) * 100 + i * 100), w - 64, yy + 5);
  }
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 12px system-ui";
  ctx.fillText("KT", 64, h * 0.30 + 22); ctx.fillText("FT", w - 64, h * 0.30 + 22);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 21px system-ui";
  ctx.fillText(String(Math.round(f.speed)), 64, h * 0.30 + 272);
  ctx.fillText(String(Math.round(f.alt)), w - 64, h * 0.30 + 272);
  panel(ctx, w / 2 - 190, 16, 380, 46);
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  ctx.font = "bold 16px system-ui";
  for (let i = -3; i <= 3; i++) {
    const deg = ((Math.round(f.heading / 45) + i) % 8 + 8) % 8;
    ctx.fillStyle = i === 0 ? "#ffd166" : "#cbd5e1";
    ctx.fillText(dirs[deg], w / 2 + i * 52, 45);
  }
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.moveTo(w / 2 - 8, 64); ctx.lineTo(w / 2 + 8, 64); ctx.lineTo(w / 2, 76); ctx.fill();
  ctx.textAlign = "left";
}
export function bar(ctx, x, y, w, frac, color, label, value) {
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, Math.min(1, frac)) * w, 13, 6); ctx.fill();
  ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 12px system-ui";
  ctx.fillText(label, x, y - 4);
  ctx.textAlign = "right"; ctx.fillText(value, x + w, y - 4); ctx.textAlign = "left";
}
export function drawSortieBanner(ctx, w, sortie, f, weather, gates) {
  panel(ctx, 18, 16, 470, 96);
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 21px system-ui";
  ctx.fillText(`SORTIE ${sortie.id}/9 · ${sortie.name}`, 34, 46);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "15px system-ui";
  ctx.fillText(`${sortie.from} → ${sortie.to} · ${sortie.cargo}`, 34, 70);
  ctx.fillText(`Rings ${f.ringsHit}/${gates.length} · Score ${f.score} · ${frontLabel(weather)}`, 34, 93);
  panel(ctx, w - 300, 16, 282, 96, weather.closed ? "rgba(90,20,20,0.85)" : "rgba(8,25,38,0.78)");
  ctx.fillStyle = weather.closed ? "#fecaca" : "#ffd166"; ctx.font = "bold 19px system-ui";
  ctx.fillText(weather.closed ? "STRIP CLOSED" : `FRONT IN ${frontClockText(weather)}`, w - 282, 46);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "14px system-ui";
  ctx.fillText(`Crosswind ${weather.crosswind} kt · vis ${Math.round(weather.visibility * 100)}%`, w - 282, 70);
  ctx.fillText(weather.closed ? "X divert · P push through" : "land before it closes", w - 282, 93);
}
export function drawDamageAndFuel(ctx, w, h, f, aircraft) {
  panel(ctx, 18, h - 248, 300, 196);
  bar(ctx, 34, h - 202, 268, f.fuel / aircraft.fuel, f.fuel < 22 ? "#ef4444" : "#38bdf8", "FUEL", `${Math.round(f.fuel)}`);
  const rows = [["ENGINE", f.damage.engine], ["WING", f.damage.wing], ["HULL", f.damage.hull], ["FLOATS", f.damage.floats]];
  rows.forEach(([label, dmg], i) => {
    bar(ctx, 34, h - 164 + i * 34, 268, 1 - dmg / 100, dmg > 55 ? "#ef4444" : dmg > 25 ? "#f59e0b" : "#34d399", label, `${Math.round(100 - dmg)}%`);
  });
}
export function drawObjectiveArrow(ctx, w, h, f, gates) {
  const gate = gates[f.ringsHit];
  if (!gate) return;
  const bearing = Math.atan2(gate.x - f.x, -(gate.y - f.y)) * 180 / Math.PI;
  const rel = ((bearing - f.heading + 540) % 360) - 180;
  ctx.save(); ctx.translate(w / 2, 128); ctx.rotate(rel * Math.PI / 180);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(13, 14); ctx.lineTo(0, 5); ctx.lineTo(-13, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fff7d6"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`RING ${f.ringsHit + 1}`, w / 2, 168); ctx.textAlign = "left";
}
export function drawMessage(ctx, w, h, f) {
  if (f.messageT <= 0 || !f.message) return;
  ctx.font = "bold 27px system-ui";
  const tw = ctx.measureText(f.message).width;
  panel(ctx, w / 2 - tw / 2 - 22, h * 0.20, tw + 44, 52, "rgba(8,25,38,0.88)");
  ctx.fillStyle = "#ffd166"; ctx.textAlign = "center";
  ctx.fillText(f.message, w / 2, h * 0.20 + 36); ctx.textAlign = "left";
}
export function drawControlsHint(ctx, w, h) {
  ctx.fillStyle = "rgba(8,25,38,0.72)";
  ctx.beginPath(); ctx.roundRect(w / 2 - 430, h - 40, 860, 30, 9); ctx.fill();
  ctx.fillStyle = "#e2e8f0"; ctx.font = "14px system-ui"; ctx.textAlign = "center";
  ctx.fillText("←→ bank · ↑↓ pitch · Shift/Ctrl throttle · F flaps · C camera · X divert · P push · M music · Esc hangar", w / 2, h - 20);
  ctx.textAlign = "left";
}
