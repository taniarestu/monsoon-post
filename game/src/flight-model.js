// Arcade flight model: throttle, bank-to-turn, stall, flaps, crosswind
// drift, squall turbulence, fuel burn and per-surface damage. Controls
// answer at every speed; slow flight is a decision, not a punishment.
export function newFlight(aircraft, sortie, refitStats) {
  return {
    x: 0, y: 0, alt: 420, heading: 38, speed: 92, vspeed: 0, bank: 0, pitch: 0,
    throttle: 0.72, flaps: 0, gearFloats: true, fuel: aircraft.fuel + (refitStats.fuel || 0) * 8,
    damage: { engine: 0, wing: 0, hull: 0, floats: 0 }, stalled: false, splashed: false,
    ringsHit: 0, score: 0, time: 0, diverted: false, gust: 0, message: "", messageT: 0,
  };
}
export function stallSpeed(aircraft, flaps) { return 52 - flaps * 7 - (aircraft.climb - 9); }
export function stepFlight(f, input, aircraft, weather, dt) {
  f.time += dt;
  if (input.throttleUp) f.throttle = Math.min(1, f.throttle + dt * 0.55);
  if (input.throttleDown) f.throttle = Math.max(0, f.throttle - dt * 0.55);
  const targetBank = (input.left ? -38 : 0) + (input.right ? 38 : 0) + (input.mouseBank || 0);
  f.bank += (targetBank - f.bank) * Math.min(1, dt * 3.2);
  const targetPitch = (input.up ? 14 : 0) + (input.down ? -16 : 0) + (input.mousePitch || 0);
  f.pitch += (targetPitch - f.pitch) * Math.min(1, dt * 2.6);
  const maxSpeed = aircraft.speed * (0.55 + f.throttle * 0.65) - f.flaps * 9 - Math.max(0, f.pitch) * 0.9;
  f.speed += (maxSpeed - f.speed) * Math.min(1, dt * 0.7);
  f.stalled = f.speed < stallSpeed(aircraft, f.flaps);
  const turnRate = Math.sin(f.bank * Math.PI / 180) * 26 * aircraft.turn * Math.min(1.25, f.speed / 95);
  f.heading = (f.heading + turnRate * dt + 360) % 360;
  f.vspeed = f.pitch * (aircraft.climb / 9) * 2.1 - (f.stalled ? 26 : 0) + (f.throttle - 0.55) * 7;
  f.alt += f.vspeed * dt * 3.2;
  f.gust = weather.turbulence * Math.sin(f.time * 2.7) + weather.turbulence * 0.6 * Math.sin(f.time * 6.1);
  f.alt += f.gust * dt * 14;
  const rad = f.heading * Math.PI / 180;
  const drift = weather.crosswind * 0.011;
  f.x += (Math.sin(rad) * f.speed * 0.016 + drift) * dt * 10;
  f.y += (-Math.cos(rad) * f.speed * 0.016) * dt * 10;
  f.fuel = Math.max(0, f.fuel - dt * (0.55 + f.throttle * 1.15));
  if (f.fuel <= 0) { f.throttle = 0; f.message = "TANK DRY — glide for the lagoon!"; f.messageT = 3; }
  if (weather.inSquall) {
    f.damage.engine = Math.min(100, f.damage.engine + dt * 1.1);
    f.damage.wing = Math.min(100, f.damage.wing + dt * 0.7);
  }
  if (f.alt <= 0) { f.alt = 0; f.splashed = true; }
  if (f.messageT > 0) f.messageT -= dt;
  return f;
}
export function ringGatePositions(sortie) {
  const gates = [];
  for (let i = 0; i < sortie.rings; i++) {
    gates.push({ x: Math.sin(i * 1.35 + sortie.id) * 260, y: -420 - i * 330, alt: 330 + ((i * 137) % 320), hit: false });
  }
  return gates;
}
export function checkRingPass(f, gates) {
  const gate = gates[f.ringsHit];
  if (!gate) return null;
  const dx = f.x - gate.x, dy = f.y - gate.y, da = (f.alt - gate.alt) / 3;
  if (Math.hypot(dx, dy) < 95 && Math.abs(da) < 85) {
    gate.hit = true; f.ringsHit++; f.score += 150;
    f.message = `RING ${f.ringsHit}/${gates.length} +150`; f.messageT = 2.2;
    return gate;
  }
  return null;
}
export function applyCrashDamage(f, severity) {
  f.damage.floats = Math.min(100, f.damage.floats + severity * 1.4);
  f.damage.hull = Math.min(100, f.damage.hull + severity);
  f.damage.wing = Math.min(100, f.damage.wing + severity * 0.5);
  return f.damage;
}
