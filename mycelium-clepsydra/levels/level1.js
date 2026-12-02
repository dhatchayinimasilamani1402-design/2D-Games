/**
 * Level 1 definition: Fungal Awakening (Tutorial & Introductory Level).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[1] = {
  id: 1,
  name: 'Fungal Awakening',
  subtitle: 'Level 1 · Basic Water & Gate Timing',
  difficulty: 'Intro',
  bgTheme: 'awakening',
  timeLimit: 90,
  parTime: 45,
  targetTolerance: 0.05,
  surgeThreshold: 20,
  surgeMaxBoost: 0.12,
  playerStart: { x: 480, y: 200 },
  laneWalls: [],
  siphons: [
    { id: 'siphon-west', label: 'Siphon W', x: 185, y: 150, radius: 25, active: true, flowRate: 0.34 },
    { id: 'siphon-east', label: 'Siphon E', x: 775, y: 150, radius: 25, active: true, flowRate: 0.34 }
  ],
  junctions: [
    { id: 'node-w1', x: 325, y: 240, radius: 13 },
    { id: 'node-center', x: 480, y: 295, radius: 16 },
    { id: 'node-e1', x: 635, y: 240, radius: 13 }
  ],
  vessels: [
    { id: 'vessel-left', label: 'Vessel A', shortLabel: 'A', x: 325, y: 430, width: 68, height: 96, fill: 0.32, target: 0.65 },
    { id: 'vessel-right', label: 'Vessel B', shortLabel: 'B', x: 635, y: 430, width: 68, height: 96, fill: 0.28, target: 0.50 }
  ],
  hyphaeDefs: [
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 235, cpY: 220, phase: 0.0, siphonIndex: 0, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 2, cpX: 725, cpY: 220, phase: 0.35, siphonIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 1, cpX: 405, cpY: 235, phase: 0.6, siphonIndex: 0, weight: 1.0 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 1, cpX: 555, cpY: 235, phase: 0.15, siphonIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 0, cpX: 295, cpY: 325, phase: 0.45, siphonIndex: 0, vesselIndex: 0, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 0, cpX: 410, cpY: 360, phase: 0.8, siphonIndex: 1, vesselIndex: 0, weight: 0.28 },
    { fromType: 'junction', fromIdx: 2, toType: 'vessel', toIdx: 1, cpX: 665, cpY: 325, phase: 0.25, siphonIndex: 1, vesselIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 1, cpX: 550, cpY: 360, phase: 0.7, siphonIndex: 0, vesselIndex: 1, weight: 0.28 }
  ],
  gate: {
    x: 480,
    y: 478,
    width: 96,
    height: 54
  },
  deadEnds: [
    { id: 'deadend-west', x: 105, y: 320, radius: 26, pulse: 0.0 },
    { id: 'deadend-east', x: 855, y: 320, radius: 26, pulse: 1.7 },
    { id: 'deadend-top', x: 480, y: 92, radius: 24, pulse: 3.1 }
  ]
};
