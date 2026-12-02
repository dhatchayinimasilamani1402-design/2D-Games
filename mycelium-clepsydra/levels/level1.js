/**
 * Level 1 definition: Fungal Awakening (Tutorial & Introductory Level).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[1] = {
  id: 1,
  name: 'Fungal Awakening',
  subtitle: 'Tutorial · Basic Water & Gate Timing',
  timeLimit: 90,
  playerStart: { x: 480, y: 200 },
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
