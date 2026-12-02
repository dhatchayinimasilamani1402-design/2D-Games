/**
 * Level 5 definition: The Ancient Clepsydra (Final Championship Temple Environment).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[5] = {
  id: 5,
  name: 'The Ancient Clepsydra',
  subtitle: 'Level 5 · Final Championship',
  difficulty: 'Championship',
  bgTheme: 'ancient_temple',
  hasIntro: true,
  timeLimit: 140,
  parTime: 90,
  targetTolerance: 0.044,
  dripSpeedMultiplier: 1.45,
  surgeThreshold: 40,
  surgeMaxBoost: 0.25,
  playerStart: { x: 480, y: 162 },
  // Carved ancient fungal temple colonnades & sanctum walkways
  laneWalls: [
    { id: 'temple-col-nw', x: 265, y: 98, width: 28, height: 142, style: 'temple' },
    { id: 'temple-col-ne', x: 667, y: 98, width: 28, height: 142, style: 'temple' },
    { id: 'temple-arch-w', x: 24, y: 205, width: 165, height: 22, style: 'temple' },
    { id: 'temple-arch-e', x: 771, y: 205, width: 165, height: 22, style: 'temple' },
    { id: 'temple-altar-mid', x: 410, y: 256, width: 140, height: 22, style: 'temple' },
    { id: 'temple-step-w', x: 205, y: 312, width: 145, height: 22, style: 'temple' },
    { id: 'temple-step-e', x: 610, y: 312, width: 145, height: 22, style: 'temple' }
  ],
  // Three ancient sanctum siphons
  siphons: [
    { id: 'siphon-temple-w', label: 'Siphon W', x: 130, y: 118, radius: 25, active: true, flowRate: 0.45 },
    { id: 'siphon-temple-c', label: 'Siphon S', x: 480, y: 92, radius: 26, active: true, flowRate: 0.36 },
    { id: 'siphon-temple-e', label: 'Siphon E', x: 830, y: 118, radius: 25, active: true, flowRate: 0.48 }
  ],
  // Nine temple network junctions including 3 interactive ancient diverter valves
  junctions: [
    { id: 't-j-nw', x: 220, y: 185, radius: 16, diverter: true, label: 'West Altar', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-nc', x: 480, y: 196, radius: 15 },
    { id: 't-j-ne', x: 740, y: 185, radius: 16, diverter: true, label: 'East Altar', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-mw', x: 120, y: 295, radius: 13 },
    { id: 't-j-mc-w', x: 385, y: 220, radius: 12 },
    { id: 't-j-mc-e', x: 575, y: 220, radius: 12 },
    { id: 't-j-me', x: 840, y: 295, radius: 13 },
    { id: 't-j-core', x: 480, y: 332, radius: 18, diverter: true, label: 'Clepsydra Core', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-lower', x: 480, y: 392, radius: 15 }
  ],
  // Four ornate ancient water vessels (Clepsydras)
  vessels: [
    {
      id: 'clepsydra-1',
      label: 'Clepsydra I',
      shortLabel: 'I',
      style: 'clepsydra',
      x: 145,
      y: 438,
      width: 62,
      height: 92,
      fill: 0.34,
      target: 0.70,
      drainRate: 0.080,
      maxInflowRate: 0.19
    },
    {
      id: 'clepsydra-2',
      label: 'Clepsydra II',
      shortLabel: 'II',
      style: 'clepsydra',
      x: 340,
      y: 438,
      width: 62,
      height: 92,
      fill: 0.66,
      target: 0.46,
      drainRate: 0.072,
      maxInflowRate: 0.19
    },
    {
      id: 'clepsydra-3',
      label: 'Clepsydra III',
      shortLabel: 'III',
      style: 'clepsydra',
      x: 620,
      y: 438,
      width: 62,
      height: 92,
      fill: 0.32,
      target: 0.60,
      drainRate: 0.074,
      maxInflowRate: 0.19
    },
    {
      id: 'clepsydra-4',
      label: 'Clepsydra IV',
      shortLabel: 'IV',
      style: 'clepsydra',
      x: 815,
      y: 438,
      width: 62,
      height: 92,
      fill: 0.36,
      target: 0.76,
      drainRate: 0.084,
      maxInflowRate: 0.19
    }
  ],
  // Massive 26-link temple hyphae web
  hyphaeDefs: [
    // Primary siphon aqueducts
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 175, cpY: 145, phase: 0.0, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 3, cpX: 78, cpY: 205, phase: 0.35, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 1, cpX: 480, cpY: 142, phase: 0.15, siphonIndex: 1, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 2, cpX: 785, cpY: 145, phase: 0.55, siphonIndex: 2, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 6, cpX: 882, cpY: 205, phase: 0.8, siphonIndex: 2, weight: 1.0, channel: true },

    // Upper sanctum cross-links
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 4, cpX: 300, cpY: 185, phase: 0.25, siphonIndex: 0, weight: 0.7 },
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 1, cpX: 430, cpY: 195, phase: 0.65, siphonIndex: 0, weight: 0.6 },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 5, cpX: 530, cpY: 195, phase: 0.1, siphonIndex: 1, weight: 0.6 },
    { fromType: 'junction', fromIdx: 5, toType: 'junction', toIdx: 2, cpX: 660, cpY: 185, phase: 0.5, siphonIndex: 2, weight: 0.7 },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 4, cpX: 430, cpY: 222, phase: 0.85, siphonIndex: 1, weight: 0.6 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 5, cpX: 660, cpY: 222, phase: 0.4, siphonIndex: 2, weight: 0.6 },

    // Mid-temple cascade web
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 7, cpX: 410, cpY: 285, phase: 0.2, siphonIndex: 1, weight: 0.85, channel: true },
    { fromType: 'junction', fromIdx: 5, toType: 'junction', toIdx: 7, cpX: 550, cpY: 285, phase: 0.7, siphonIndex: 1, weight: 0.85, channel: true },
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 7, cpX: 330, cpY: 275, phase: 0.45, siphonIndex: 0, weight: 0.55 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 7, cpX: 630, cpY: 275, phase: 0.9, siphonIndex: 2, weight: 0.55 },
    { fromType: 'junction', fromIdx: 3, toType: 'junction', toIdx: 7, cpX: 285, cpY: 335, phase: 0.3, siphonIndex: 0, weight: 0.45 },
    { fromType: 'junction', fromIdx: 6, toType: 'junction', toIdx: 7, cpX: 675, cpY: 335, phase: 0.6, siphonIndex: 2, weight: 0.45 },
    { fromType: 'junction', fromIdx: 7, toType: 'junction', toIdx: 8, cpX: 480, cpY: 362, phase: 0.15, siphonIndex: 1, weight: 0.95, channel: true },

    // Feeds into the 4 Ancient Clepsydras
    { fromType: 'junction', fromIdx: 3, toType: 'vessel', toIdx: 0, cpX: 112, cpY: 362, phase: 0.1, siphonIndex: 0, vesselIndex: 0, weight: 1.0, channel: true, diverterIdx: 0, branch: 'left' },
    { fromType: 'junction', fromIdx: 7, toType: 'vessel', toIdx: 0, cpX: 285, cpY: 375, phase: 0.55, siphonIndex: 1, vesselIndex: 0, weight: 0.35 },
    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 1, cpX: 408, cpY: 392, phase: 0.75, siphonIndex: 1, vesselIndex: 1, weight: 0.75, channel: true, diverterIdx: 7, branch: 'left' },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 1, cpX: 260, cpY: 330, phase: 0.35, siphonIndex: 0, vesselIndex: 1, weight: 0.35, diverterIdx: 0, branch: 'right' },
    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 2, cpX: 552, cpY: 392, phase: 0.25, siphonIndex: 1, vesselIndex: 2, weight: 0.75, channel: true, diverterIdx: 7, branch: 'right' },
    { fromType: 'junction', fromIdx: 2, toType: 'vessel', toIdx: 2, cpX: 700, cpY: 330, phase: 0.85, siphonIndex: 2, vesselIndex: 2, weight: 0.35, diverterIdx: 2, branch: 'left' },
    { fromType: 'junction', fromIdx: 6, toType: 'vessel', toIdx: 3, cpX: 848, cpY: 362, phase: 0.45, siphonIndex: 2, vesselIndex: 3, weight: 1.0, channel: true, diverterIdx: 2, branch: 'right' },
    { fromType: 'junction', fromIdx: 7, toType: 'vessel', toIdx: 3, cpX: 675, cpY: 375, phase: 0.95, siphonIndex: 1, vesselIndex: 3, weight: 0.35 }
  ],
  gate: {
    x: 480,
    y: 492,
    width: 102,
    height: 52,
    label: 'GRAND CLEPSYDRA GATE'
  },
  deadEnds: [
    { id: 'deadend-temple-w', x: 235, y: 262, radius: 18, pulse: 0.4 },
    { id: 'deadend-temple-e', x: 725, y: 262, radius: 18, pulse: 2.1 }
  ]
};
