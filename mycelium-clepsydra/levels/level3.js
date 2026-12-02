/**
 * Level 3 definition: Sporestorm Passage (Color-Coded Red, Amber & Cyan Barrier Challenges).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[3] = {
  id: 3,
  name: 'Sporestorm Passage',
  subtitle: 'Level 3 · Color-Coded Barrier Challenges',
  difficulty: 'Hard',
  bgTheme: 'sporestorm',
  timeLimit: 100,
  parTime: 62,
  targetTolerance: 0.045,
  surgeThreshold: 30,
  surgeMaxBoost: 0.25,
  playerStart: { x: 480, y: 120 },
  colorPhases: {
    enabled: true,
    startPhase: 'red',
    order: ['red', 'amber', 'cyan'],
    durations: {
      red: 3.5,
      amber: 2.2,
      cyan: 5.0
    }
  },
  laneWalls: [
    // Upper passage frame funneling into color-coded barrier chambers
    { id: 'storm-wall-w', x: 265, y: 36, width: 26, height: 175, style: 'pillar' },
    { id: 'storm-wall-e', x: 669, y: 36, width: 26, height: 175, style: 'pillar' },
    // Lower cavern anchor shelves framing the exit gate
    { id: 'storm-shelf-w', x: 18, y: 345, width: 175, height: 24, style: 'shelf' },
    { id: 'storm-shelf-e', x: 767, y: 345, width: 175, height: 24, style: 'shelf' }
  ],
  // Color-coded cycling barriers: Cyan, Amber, and Red
  barriers: [
    // Cyan barriers guarding West & East upper siphon wings (alternating rhythm)
    { id: 'b-cyan-w', type: 'cyan', x: 268, y: 218, width: 20, height: 118, cycleDuration: 4.8, activeRatio: 0.50, phaseOffset: 0.0 },
    { id: 'b-cyan-e', type: 'cyan', x: 672, y: 218, width: 20, height: 118, cycleDuration: 4.8, activeRatio: 0.50, phaseOffset: 0.5 },
    // Amber barriers across the mid-lateral siphon corridors
    { id: 'b-amber-w', type: 'amber', x: 34, y: 242, width: 195, height: 18, cycleDuration: 5.2, activeRatio: 0.48, phaseOffset: 0.25 },
    { id: 'b-amber-e', type: 'amber', x: 731, y: 242, width: 195, height: 18, cycleDuration: 5.2, activeRatio: 0.48, phaseOffset: 0.75 },
    // Red barrier across central Sporestorm Gate approach (spans between Vessel A & Vessel B)
    { id: 'b-red-center', type: 'red', x: 335, y: 365, width: 290, height: 18, cycleDuration: 5.6, activeRatio: 0.46, phaseOffset: 0.1 }
  ],
  siphons: [
    { id: 'siphon-storm-w', label: 'Siphon W', x: 145, y: 128, radius: 25, active: true, flowRate: 0.36 },
    { id: 'siphon-storm-e', label: 'Siphon E', x: 815, y: 128, radius: 25, active: true, flowRate: 0.36 }
  ],
  junctions: [
    { id: 'j-storm-w', x: 225, y: 280, radius: 13 },
    { id: 'j-storm-c', x: 480, y: 245, radius: 16 },
    { id: 'j-storm-e', x: 735, y: 280, radius: 13 }
  ],
  vessels: [
    {
      id: 'vessel-storm-a',
      label: 'Vessel A',
      shortLabel: 'A',
      x: 295,
      y: 448,
      width: 66,
      height: 92,
      fill: 0.28,
      target: 0.68,
      drainRate: 0.060,
      maxInflowRate: 0.165
    },
    {
      id: 'vessel-storm-b',
      label: 'Vessel B',
      shortLabel: 'B',
      x: 665,
      y: 448,
      width: 66,
      height: 92,
      fill: 0.74,
      target: 0.46,
      drainRate: 0.052,
      maxInflowRate: 0.155
    }
  ],
  hyphaeDefs: [
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 165, cpY: 215, phase: 0.0, siphonIndex: 0, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 2, cpX: 795, cpY: 215, phase: 0.3, siphonIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 1, cpX: 350, cpY: 235, phase: 0.5, siphonIndex: 0, weight: 0.8 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 1, cpX: 610, cpY: 235, phase: 0.8, siphonIndex: 1, weight: 0.8 },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 0, cpX: 255, cpY: 360, phase: 0.2, siphonIndex: 0, vesselIndex: 0, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 0, cpX: 395, cpY: 345, phase: 0.6, siphonIndex: 1, vesselIndex: 0, weight: 0.20 },
    { fromType: 'junction', fromIdx: 2, toType: 'vessel', toIdx: 1, cpX: 705, cpY: 360, phase: 0.4, siphonIndex: 1, vesselIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 1, cpX: 565, cpY: 345, phase: 0.9, siphonIndex: 0, vesselIndex: 1, weight: 0.20 }
  ],
  gate: {
    x: 480,
    y: 486,
    width: 96,
    height: 54
  },
  deadEnds: [
    { id: 'deadend-storm-1', x: 480, y: 285, radius: 19, pulse: 0.5 },
    { id: 'deadend-storm-2', x: 110, y: 435, radius: 22, pulse: 1.9 },
    { id: 'deadend-storm-3', x: 850, y: 435, radius: 22, pulse: 3.1 }
  ]
};
