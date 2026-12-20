// The seaplane, drawn as a built machine: twin floats with struts,
// high wing with flaps and nav lights, radial cowling, spinning prop
// disc, livery stripe, tail fin and spray. Bank and pitch pose it.
export function drawSeaplaneChase(ctx, x, y, scale, bankDeg, pitchDeg, aircraft, t, throttle) {
  ctx.save(); ctx.translate(x, y);
  ctx.rotate(bankDeg * Math.PI / 180 * 0.85);
  ctx.scale(scale, scale * (1 - Math.abs(pitchDeg) * 0.004));
  const body = aircraft.color, accent = aircraft.accent;
  // wing (behind fuselage top)
  const wingGrad = ctx.createLinearGradient(-230, 0, 230, 0);
  wingGrad.addColorStop(0, accent); wingGrad.addColorStop(0.5, body); wingGrad.addColorStop(1, accent);
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-238, -34); ctx.quadraticCurveTo(-120, -52, 0, -46);
  ctx.quadraticCurveTo(120, -52, 238, -34); ctx.lineTo(228, -14);
  ctx.quadraticCurveTo(0, -30, -228, -14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.55)"; ctx.lineWidth = 2; ctx.stroke();
  // flaps + aileron lines, nav lights
  ctx.strokeStyle = "rgba(15,23,42,0.4)";
  for (const fx of [-190, -110, 110, 190]) { ctx.beginPath(); ctx.moveTo(fx, -38); ctx.lineTo(fx, -16); ctx.stroke(); }
  ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(-236, -26, 7, 0, 7); ctx.fill();
  ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(236, -26, 7, 0, 7); ctx.fill();
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, -52, 5, 0, 7); ctx.fill(); }
  // tail fin + stabiliser
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.moveTo(-16, -38); ctx.quadraticCurveTo(0, -108, 26, -104);
  ctx.quadraticCurveTo(30, -60, 20, -36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 17px system-ui"; ctx.fillText("MP", -4, -72);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-92, 18); ctx.quadraticCurveTo(0, 6, 92, 18);
  ctx.lineTo(84, 32); ctx.quadraticCurveTo(0, 22, -84, 32); ctx.closePath(); ctx.fill();
  // fuselage: rounded hull with step, windows, livery
  const hull = ctx.createLinearGradient(0, -46, 0, 66);
  hull.addColorStop(0, "#ffffff"); hull.addColorStop(0.35, body); hull.addColorStop(1, accent);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-52, -30); ctx.quadraticCurveTo(-58, 34, -26, 58);
  ctx.quadraticCurveTo(0, 70, 26, 58); ctx.quadraticCurveTo(58, 34, 52, -30);
  ctx.quadraticCurveTo(0, -50, -52, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.6)"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = accent; ctx.fillRect(-54, 22, 108, 13);
  ctx.fillStyle = "#0ea5e9";
  for (const wx of [-34, -12, 12, 34]) { ctx.beginPath(); ctx.roundRect(wx - 8, -22, 16, 20, 5); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (const wx of [-34, -12, 12, 34]) ctx.fillRect(wx - 6, -20, 5, 16);
  ctx.fillStyle = "#0f172a"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText(aircraft.name.split(" ")[0].toUpperCase(), 0, 52); ctx.textAlign = "left";
  // float struts + twin floats with spray rails
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 6;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 34, 46); ctx.lineTo(side * 92, 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 12, 56); ctx.lineTo(side * 92, 96); ctx.stroke();
    const fg = ctx.createLinearGradient(0, 92, 0, 128);
    fg.addColorStop(0, "#f8fafc"); fg.addColorStop(1, accent);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(side * 92 - 62, 104); ctx.quadraticCurveTo(side * 92, 88, side * 92 + 62, 104);
    ctx.quadraticCurveTo(side * 92 + 40, 126, side * 92, 128);
    ctx.quadraticCurveTo(side * 92 - 40, 126, side * 92 - 62, 104); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(15,23,42,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
export function drawPropWash(ctx, x, y, scale, t, throttle) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = `rgba(255,255,255,${0.16 + throttle * 0.2})`; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const yy = 96 + i * 17, spread = 70 + i * 42 + Math.sin(t * 9 + i) * 9;
    ctx.beginPath(); ctx.moveTo(-spread, yy); ctx.quadraticCurveTo(0, yy + 13, spread, yy); ctx.stroke();
  }
  ctx.restore();
}
