// Lit cockpit: six-pack gauges with needles, attitude ball, compass
// card, throttle quadrant, warning lamps and the squall radar scope.
// Instruments that look flown, not drawn: bezels, ticks, glass glints.
function gauge(ctx, x, y, r, label, value, min, max, unit, redFrom) {
  ctx.save();
  ctx.fillStyle = "#0b1220"; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.fill();
  ctx.strokeStyle = "#475569"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#111c2e"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const red = redFrom !== undefined && min + (max - min) * i / 10 >= redFrom;
    ctx.strokeStyle = red ? "#ef4444" : "#e2e8f0"; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); ctx.stroke();
  }
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke();
  ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, 7); ctx.fill();
  ctx.font = "bold 11px system-ui"; ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8"; ctx.fillText(label, x, y + r * 0.52);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px system-ui";
  ctx.fillText(`${Math.round(value)}${unit}`, x, y + r * 0.52 + 17);
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.42, r * 0.42, r * 0.18, -0.6, 0, 7); ctx.fill();
  ctx.restore(); ctx.textAlign = "left";
}
export function drawAttitudeBall(ctx, x, y, r, bank, pitch) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-bank * Math.PI / 180); ctx.translate(0, pitch * 1.5);
  ctx.fillStyle = "#2a9d8f"; ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 1.6);
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-r * 1.6, 0, r * 3.2, r * 1.6);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  for (const p of [-20, -10, 10, 20]) {
    ctx.beginPath(); ctx.moveTo(-r * 0.34, p * 1.5); ctx.lineTo(r * 0.34, p * 1.5); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(x - r * 0.62, y); ctx.lineTo(x - 12, y); ctx.lineTo(x, y + 9);
  ctx.lineTo(x + 12, y); ctx.lineTo(x + r * 0.62, y); ctx.stroke();
  ctx.strokeStyle = "#475569"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
export function drawCockpitPanel(ctx, w, h, f, weather, aircraft) {
  const panelY = h * 0.60;
  const g = ctx.createLinearGradient(0, panelY, 0, h);
  g.addColorStop(0, "#1e293b"); g.addColorStop(1, "#0b1220");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, panelY + 46);
  ctx.quadraticCurveTo(w * 0.5, panelY - 34, w, panelY + 46);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f4a261"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, panelY + 46);
  ctx.quadraticCurveTo(w * 0.5, panelY - 34, w, panelY + 46); ctx.stroke();
  const cy = panelY + 118, r = 62;
  gauge(ctx, w * 0.16, cy, r, "AIRSPEED KT", f.speed, 0, 180, "", 158);
  drawAttitudeBall(ctx, w * 0.32, cy, r, f.bank, f.pitch);
  gauge(ctx, w * 0.48, cy, r, "ALTITUDE FT", f.alt, 0, 2000, "");
  gauge(ctx, w * 0.64, cy, r, "HEADING", f.heading, 0, 360, "°");
  gauge(ctx, w * 0.80, cy, r, "VERT SPEED", f.vspeed * 60, -900, 900, "");
  // throttle quadrant + fuel + lamps
  const qx = w * 0.905, qy = panelY + 56;
  ctx.fillStyle = "#0b1220"; ctx.beginPath(); ctx.roundRect(qx - 42, qy, 84, 168, 12); ctx.fill();
  ctx.strokeStyle = "#475569"; ctx.stroke();
  ctx.fillStyle = "#334155"; ctx.fillRect(qx - 5, qy + 22, 10, 104);
  const leverY = qy + 126 - f.throttle * 104;
  ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(qx, qy + 132); ctx.lineTo(qx, leverY); ctx.stroke();
  ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(qx, leverY, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#94a3b8"; ctx.font = "bold 11px system-ui"; ctx.textAlign = "center";
  ctx.fillText("THROTTLE", qx, qy + 156); ctx.textAlign = "left";
  const lamps = [
    ["STALL", f.stalled, "#ef4444"], ["SQUALL", weather.inSquall, "#f59e0b"],
    ["FUEL LOW", f.fuel < 22, "#ef4444"], ["STRIP CLOSED", weather.closed, "#f59e0b"],
    ["FLAPS " + f.flaps, f.flaps > 0, "#22c55e"], ["FLOATS DN", f.gearFloats, "#22c55e"],
  ];
  lamps.forEach(([label, on, color], i) => {
    const lx = w * 0.055 + i * 118, ly = panelY + 30;
    ctx.fillStyle = on ? color : "#1e293b";
    ctx.beginPath(); ctx.roundRect(lx, ly, 108, 26, 6); ctx.fill();
    ctx.fillStyle = on ? "#0f172a" : "#64748b"; ctx.font = "bold 12px system-ui";
    ctx.textAlign = "center"; ctx.fillText(label, lx + 54, ly + 18); ctx.textAlign = "left";
  });
  ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 15px system-ui";
  ctx.fillText(`${aircraft.name} · FUEL ${Math.round(f.fuel)} · ${weather.inSquall ? "IN SQUALL" : "clear of squall"}`, w * 0.055, h - 18);
}
export function drawSquallRadar(ctx, x, y, r, f, weather, gates) {
  ctx.save();
  ctx.fillStyle = "rgba(4,20,16,0.88)"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(52,211,153,0.4)";
  for (const rr of [0.33, 0.66]) { ctx.beginPath(); ctx.arc(x, y, r * rr, 0, 7); ctx.stroke(); }
  // monsoon front blob sweeping from the west
  const fx = x - r * 0.75 + weather.front * r * 0.22;
  const fg = ctx.createRadialGradient(fx, y, 2, fx, y, r * 0.72);
  fg.addColorStop(0, "rgba(239,68,68,0.85)"); fg.addColorStop(0.6, "rgba(245,158,11,0.55)"); fg.addColorStop(1, "rgba(245,158,11,0)");
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, y, r * 0.72, 0, 7); ctx.fill();
  gates.forEach((gate, i) => {
    const gx = x + Math.max(-r, Math.min(r, (gate.x - f.x) * 0.16));
    const gy = y + Math.max(-r, Math.min(r, (gate.y - f.y) * 0.045));
    ctx.fillStyle = gate.hit ? "#22c55e" : i === f.ringsHit ? "#ffd166" : "#e2e8f0";
    ctx.beginPath(); ctx.arc(gx, gy, i === f.ringsHit ? 5 : 3.4, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "#ffffff";
  ctx.save(); ctx.translate(x, y); ctx.rotate(f.heading * Math.PI / 180);
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7, 9); ctx.lineTo(0, 4); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#a7f3d0"; ctx.font = "bold 11px system-ui"; ctx.textAlign = "center";
  ctx.fillText("SQUALL RADAR", x, y + r + 16); ctx.textAlign = "left";
  ctx.restore();
}
