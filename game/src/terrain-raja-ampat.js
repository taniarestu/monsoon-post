// Raja Ampat from the chase camera: turquoise lagoon, shaded karst
// islets with jungle caps, dawn sky, squall wall and rain. One palette,
// drawn in depth layers so speed reads in the water sparkle lanes.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function drawSkyAndSea(ctx, w, h, t, weather) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, "#123c69"); sky.addColorStop(0.45, "#2a9d8f");
  sky.addColorStop(0.78, "#f4a261"); sky.addColorStop(1, "#ffd9a0");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.62);
  // sun + glow
  const sx = w * 0.78, sy = h * 0.30;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 190);
  glow.addColorStop(0, "rgba(255,236,180,0.95)"); glow.addColorStop(1, "rgba(255,236,180,0)");
  ctx.fillStyle = glow; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, 7); ctx.fill();
  // clouds
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 211 + t * (4 + i)) % (w + 260)) - 130, cy = 38 + (i % 4) * 44;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  const sea = ctx.createLinearGradient(0, h * 0.58, 0, h);
  sea.addColorStop(0, "#7fd8c9"); sea.addColorStop(0.35, "#17a398"); sea.addColorStop(1, "#075e63");
  ctx.fillStyle = sea; ctx.fillRect(0, h * 0.58, w, h * 0.42);
  // sun glitter lane + moving sparkle
  ctx.fillStyle = "rgba(255,240,190,0.5)";
  for (let i = 0; i < 70; i++) {
    const yy = h * 0.60 + (i / 70) * h * 0.38;
    const spread = 26 + (yy - h * 0.6) * 0.55;
    const xx = sx + Math.sin(i * 12.9 + t * 2) * spread;
    ctx.fillRect(xx, yy, 14 + (i % 5) * 7, 2.4);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const yy = h * 0.62 + ((i * 53 + t * 46) % (h * 0.36));
    const xx = (i * 173) % w;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 44, yy); ctx.stroke();
  }
  if (weather && weather.front > 0) drawSquallWall(ctx, w, h, t, weather);
}
export function drawSquallWall(ctx, w, h, t, weather) {
  const wallX = w * (0.06 + weather.front * 0.05);
  const g = ctx.createLinearGradient(0, 0, wallX + 220, 0);
  g.addColorStop(0, "rgba(15,35,55,0.92)"); g.addColorStop(1, "rgba(15,35,55,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, wallX + 220, h * 0.66);
  ctx.fillStyle = "rgba(30,55,80,0.9)";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(wallX * 0.55 + Math.sin(t + i) * 8, 52 + i * 52, 120 - i * 8, 42, 0, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(190,225,255,0.55)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const xx = (i * 37 + t * 260) % (wallX + 180), yy = (i * 61 + t * 420) % (h * 0.66);
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 7, yy + 22); ctx.stroke();
  }
  ctx.fillStyle = "#e0f2fe"; ctx.font = "bold 15px system-ui";
  ctx.save(); ctx.translate(26, h * 0.52); ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center"; ctx.fillText("MONSOON WALL", 0, 0); ctx.restore(); ctx.textAlign = "left";
}
export function drawKarstIslet(ctx, x, baseY, scale, seed, tone) {
  const rnd = seededRandom(seed);
  const peaks = 5 + Math.floor(rnd() * 3);
  ctx.beginPath(); ctx.moveTo(x - 120 * scale, baseY);
  const tops = [];
  for (let i = 0; i <= peaks; i++) {
    const px = x - 120 * scale + (240 * scale * i) / peaks;
    const py = baseY - (52 + rnd() * 128) * scale;
    if (i > 0) ctx.lineTo(px - 120 * scale / peaks, py + (34 + rnd() * 30) * scale);
    tops.push([px, py]); ctx.lineTo(px, py);
  }
  ctx.lineTo(x + 120 * scale, baseY); ctx.closePath();
  const g = ctx.createLinearGradient(x - 120 * scale, baseY - 160 * scale, x + 120 * scale, baseY);
  g.addColorStop(0, tone[0]); g.addColorStop(1, tone[1]);
  ctx.fillStyle = g; ctx.fill();
  // jungle caps + rock strata
  ctx.fillStyle = "#1d7a4f";
  for (const [px, py] of tops) { ctx.beginPath(); ctx.ellipse(px, py + 3 * scale, 17 * scale, 8 * scale, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(255,255,255,0.20)"; ctx.lineWidth = Math.max(1, 2 * scale);
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 105 * scale, baseY - i * 30 * scale);
    ctx.quadraticCurveTo(x, baseY - i * 38 * scale, x + 105 * scale, baseY - i * 30 * scale); ctx.stroke();
  }
  // foam ring
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, baseY + 3, 126 * scale, 12 * scale, 0, 0, 7); ctx.stroke();
}
export function drawArchipelago(ctx, w, h, camX, t) {
  const layers = [
    { y: 0.60, s: 0.55, tone: ["#5b8e7d", "#38685a"], n: 6, par: 0.12 },
    { y: 0.66, s: 0.85, tone: ["#3f7d5c", "#24513e"], n: 5, par: 0.3 },
    { y: 0.76, s: 1.25, tone: ["#2e6b4f", "#173d2c"], n: 4, par: 0.62 },
  ];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) {
      const span = w + 420;
      const x = (((i * (span / L.n) + li * 190 - camX * L.par) % span) + span) % span - 210;
      drawKarstIslet(ctx, x, h * L.y + 26, L.s, 1000 * li + i * 77 + 13, L.tone);
    }
  });
  // stilt village + jetty, recognisable Raja Ampat foreground
  const vx = w * 0.86 - (camX * 0.05 % 60), vy = h * 0.80;
  ctx.fillStyle = "#6b4226";
  for (let i = 0; i < 5; i++) {
    const hx = vx + i * 44, hy = vy - (i % 2) * 10;
    ctx.fillRect(hx, hy, 34, 22);
    ctx.fillStyle = "#8a3324"; ctx.beginPath();
    ctx.moveTo(hx - 4, hy); ctx.lineTo(hx + 17, hy - 16); ctx.lineTo(hx + 38, hy); ctx.fill();
    ctx.fillStyle = "#3b2a1a"; ctx.fillRect(hx + 4, hy + 22, 4, 18); ctx.fillRect(hx + 26, hy + 22, 4, 18);
    ctx.fillStyle = "#6b4226";
  }
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 13px system-ui";
  ctx.fillText("Arborek village", vx + 6, vy + 58);
}
export function drawWaterRunway(ctx, w, h, t, closed) {
  // perspective buoy lane converging ahead, PAPI lights on the left
  const cx = w * 0.52, horizon = h * 0.60;
  ctx.fillStyle = "rgba(6,60,70,0.55)";
  ctx.beginPath();
  ctx.moveTo(cx - 26, horizon); ctx.lineTo(cx + 26, horizon);
  ctx.lineTo(cx + 250, h); ctx.lineTo(cx - 250, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3; ctx.setLineDash([18, 16]);
  ctx.beginPath(); ctx.moveTo(cx, horizon + 6); ctx.lineTo(cx, h); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const p = i / 7, yy = horizon + Math.pow(p, 1.7) * (h - horizon);
    const half = 28 + p * 222, r = 3 + p * 9;
    for (const side of [-1, 1]) {
      ctx.fillStyle = (Math.floor(t * 2) + i) % 2 ? "#ffd166" : "#fff7d6";
      ctx.beginPath(); ctx.arc(cx + side * half, yy, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(cx + side * half - r, yy + r * 0.4, r * 2, r * 0.7);
    }
  }
  // PAPI: two white two red = on glidepath
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < 2 ? "#ffffff" : "#ef4444";
    ctx.beginPath(); ctx.arc(cx - 310 + i * 30, h * 0.70, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = "#0f172a"; ctx.stroke();
  }
  ctx.fillStyle = "#e0f2fe"; ctx.font = "bold 14px system-ui";
  ctx.fillText(closed ? "STRIP CLOSED — FRONT" : "PAPI  ●● on glidepath", cx - 322, h * 0.70 - 22);
}
export function drawTargetRing(ctx, x, y, r, active, t, label) {
  ctx.save();
  ctx.lineWidth = Math.max(5, r * 0.10);
  ctx.strokeStyle = active ? "#ffd166" : "rgba(255,255,255,0.45)";
  ctx.shadowColor = active ? "#ffb703" : "transparent"; ctx.shadowBlur = active ? 24 : 0;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = active ? "#fff7d6" : "rgba(255,255,255,0.25)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r * 0.70, 0, 0, 7); ctx.stroke();
  if (active) {
    ctx.fillStyle = "#fff7d6"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center";
    ctx.fillText(label, x, y - r - 14 + Math.sin(t * 3) * 3); ctx.textAlign = "left";
  }
  ctx.restore();
}
