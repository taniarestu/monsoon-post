// Graded splashdowns (S/A/B/C), the debrief report, career persistence,
// credits, refit ownership and the 20-feat tracker.
import { FEATS, REFITS } from "./sorties-aircraft-refits.js";
export function gradeSplashdown(f, weather, gates) {
  const descent = Math.abs(Math.min(0, f.vspeed));
  const speedErr = Math.abs(f.speed - 68);
  const bankErr = Math.abs(f.bank);
  let score = 100 - descent * 2.4 - speedErr * 0.55 - bankErr * 0.9
    - (weather.closed && !f.diverted ? 6 : 0) + f.ringsHit * 1.5;
  score = Math.max(0, Math.min(100, Math.round(score)));
  const grade = score >= 90 ? "S" : score >= 78 ? "A" : score >= 62 ? "B" : score >= 45 ? "C" : "D";
  const notes = [];
  notes.push(descent < 4 ? "Feather descent — floats kissed the lagoon" : descent < 9 ? "Firm arrival, spray over the bow" : "Heavy splash — check the float struts");
  notes.push(speedErr < 10 ? "Touchdown speed on the numbers" : f.speed > 68 ? "Hot approach, long float-out" : "Slow and mushing at the flare");
  notes.push(bankErr < 6 ? "Wings level at contact" : "One float dug in first");
  notes.push(f.ringsHit === gates.length ? `All ${gates.length} rings threaded` : `${f.ringsHit}/${gates.length} rings — the post still got through`);
  notes.push(f.diverted ? "Diverted ahead of the front: post dry, pilot proud" : weather.closed ? "Pushed through the wall and lived" : "Beat the front to the strip");
  return { score, grade, notes, descent: Math.round(descent * 10) / 10 };
}
export function loadCareer() {
  try {
    const raw = localStorage.getItem("monsoon-post-career");
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: fly without saving */ }
  return { credits: 250, sortie: 1, aircraft: "kakatua", owned: ["kakatua"], refits: [], feats: [], log: [], bestGrade: "-" };
}
export function saveCareer(career) {
  try { localStorage.setItem("monsoon-post-career", JSON.stringify(career)); } catch { /* ignore */ }
}
export function refitStats(career) {
  const stats = {};
  for (const id of career.refits) {
    const refit = REFITS.find((r) => r.id === id);
    if (refit) stats[refit.stat] = (stats[refit.stat] || 0) + 1;
  }
  return stats;
}
export function awardFeats(career, f, result, sortie, gates) {
  const earned = [];
  const give = (name) => { if (!career.feats.includes(name)) { career.feats.push(name); earned.push(name); } };
  give("First splashdown");
  if (f.ringsHit === gates.length && gates.length >= 6) give("Six-ring dawn");
  if (sortie.goal === "winch") give("Winch wizard");
  if (sortie.goal === "photo" && f.ringsHit === gates.length) give("Photo sweep perfect");
  if (f.diverted) give("Diverted and proud");
  if (result.grade === "S") give("Feather landing (S)");
  if (f.fuel < 6) give("Fuel fumes finish");
  if (career.refits.length >= REFITS.length) give("Hangar full: 18 refits");
  if (career.owned.length >= 4) give("All four aircraft flown");
  if (sortie.id === 9) { give("Monsoon wall beaten"); give("Postmaster of Raja Ampat"); }
  if (gates.length >= 10 && f.ringsHit === gates.length) give("Ten rings, one breath");
  return earned;
}
export { FEATS };
