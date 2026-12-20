// MONSOON POST content tables: 9 sorties over Raja Ampat, 4 seaplanes,
// 18 hangar refits and 20 career feats. Every number in the title is a
// real, playable system defined here.
export const SORTIES = [
  { id: 1, name: "First Light Mail", from: "Waisai Lagoon", to: "Arborek Jetty", goal: "rings", rings: 6, cargo: "mail sacks", wind: 6, front: 0, pay: 120, brief: "Thread 6 dawn rings, splash down at Arborek." },
  { id: 2, name: "Kri Island Clinic Run", from: "Arborek Jetty", to: "Kri Clinic Strip", goal: "drop", rings: 5, cargo: "medicine crates", wind: 9, front: 0, pay: 160, brief: "Drop the crates on the clinic raft, then land." },
  { id: 3, name: "Piaynemo Winch Rescue", from: "Kri Clinic Strip", to: "Piaynemo Karsts", goal: "winch", rings: 5, cargo: "rescue winch", wind: 12, front: 1, pay: 220, brief: "Hover-slow over the raft and winch the fisher up." },
  { id: 4, name: "Wayag Survey Sweep", from: "Piaynemo Karsts", to: "Wayag Viewpoint", goal: "photo", rings: 8, cargo: "survey camera", wind: 14, front: 1, pay: 260, brief: "Photograph 8 karst gates before the squall line." },
  { id: 5, name: "Misool Night Ferry", from: "Wayag Viewpoint", to: "Misool Harbour", goal: "rings", rings: 7, cargo: "ferry passengers", wind: 16, front: 1, pay: 320, brief: "Dusk run: follow the lit buoys through the channel." },
  { id: 6, name: "Batanta Storm Post", from: "Misool Harbour", to: "Batanta Strip", goal: "drop", rings: 6, cargo: "storm post", wind: 20, front: 2, pay: 400, brief: "Front Two is closing Batanta. Push or divert?" },
  { id: 7, name: "Salawati Medevac", from: "Batanta Strip", to: "Salawati Clinic", goal: "winch", rings: 6, cargo: "stretcher + medic", wind: 22, front: 2, pay: 480, brief: "Winch pickup in rain, gentle hands on the descent." },
  { id: 8, name: "Fam Islands Lifeline", from: "Salawati Clinic", to: "Fam Islands", goal: "photo", rings: 9, cargo: "lifeline supplies", wind: 25, front: 2, pay: 560, brief: "Nine gates inside the monsoon wall's shadow." },
  { id: 9, name: "The Wet-Season Wall", from: "Fam Islands", to: "Waisai Lagoon", goal: "rings", rings: 10, cargo: "everyone's post", wind: 28, front: 3, pay: 800, brief: "Beat the wall home. Every strip closes behind you." },
];
export const AIRCRAFT = [
  { id: "kakatua", name: "Kakatua K-2", role: "mail runabout", speed: 118, climb: 9, turn: 1.0, hull: 100, fuel: 100, color: "#ffb703", accent: "#0b5563", price: 0 },
  { id: "cenderawasih", name: "Cenderawasih C-4", role: "clinic twin-float", speed: 132, climb: 11, turn: 0.92, hull: 120, fuel: 120, color: "#fb7185", accent: "#123c69", price: 900 },
  { id: "kasuari", name: "Kasuari K-9", role: "storm hauler", speed: 126, climb: 10, turn: 0.85, hull: 160, fuel: 150, color: "#34d399", accent: "#713f12", price: 1800 },
  { id: "rajawali", name: "Rajawali R-1", role: "survey racer", speed: 152, climb: 14, turn: 1.18, hull: 85, fuel: 90, color: "#e0f2fe", accent: "#b91c1c", price: 3000 },
];
export const REFITS = [
  ["reinforced-floats", "Reinforced floats", "hull", 60], ["storm-seals", "Storm door seals", "hull", 80],
  ["long-range-tank", "Long-range tank", "fuel", 90], ["lean-mixture", "Lean mixture kit", "fuel", 140],
  ["big-prop", "Climb prop", "climb", 110], ["turbo-charger", "Turbo charger", "climb", 260],
  ["slotted-flaps", "Slotted flaps", "turn", 120], ["spoilerons", "Spoilerons", "turn", 240],
  ["rain-shield", "Rain shield glass", "vision", 70], ["squall-radar", "Squall radar", "vision", 220],
  ["papi-receiver", "PAPI receiver", "landing", 100], ["glass-keel", "Glass keel window", "landing", 180],
  ["winch-motor", "Fast winch motor", "winch", 130], ["cargo-rack", "Cargo rack", "pay", 150],
  ["mail-sorter", "Mail sorter", "pay", 280], ["ice-lights", "Wing ice lights", "vision", 160],
  ["feathering-hub", "Feathering hub", "fuel", 300], ["monsoon-kit", "Full monsoon kit", "hull", 420],
].map(([id, name, stat, price]) => ({ id, name, stat, price }));
export const FEATS = [
  "First splashdown", "Six-ring dawn", "Clinic angel", "Winch wizard", "Karst photographer",
  "Night ferry captain", "Diverted and proud", "Pushed through Front Two", "Feather landing (S)",
  "Crosswind crab master", "Stall recovered low", "Fuel fumes finish", "No scratch season",
  "All four aircraft flown", "Hangar full: 18 refits", "Monsoon wall beaten", "Ten rings, one breath",
  "Medevac gentle hands", "Photo sweep perfect", "Postmaster of Raja Ampat",
];
export const STRIPS = ["Waisai Lagoon", "Arborek Jetty", "Kri Clinic Strip", "Piaynemo Karsts", "Wayag Viewpoint", "Misool Harbour", "Batanta Strip", "Salawati Clinic", "Fam Islands"];
