/**
 * Level 3 definition: Sporestorm Passage (Color-Coded Barriers & Advanced Water Timing).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[3] = {
  id: 3,
  name: 'Sporestorm Passage',
  subtitle: 'Level 3 · Advanced Water & Barrier Timing',
  difficulty: 'Hard',
  bgTheme: 'sporestorm',
  timeLimit: 110,
  parTime: 68,
  targetTolerance: 0.042,
  dripSpeedMultiplier: 1.55,
  surgeThreshold: 30,
  surgeMaxBoost: 0.25,
  playerStart: { x: 480, y: 120 },
  colorPhases: {
    enabled: true,
    startPhase: 'red',
    order: ['red', 'amber', 'cyan'],
    durations: {
      red: 3.4,
      amber: 2.0,
      cyan: 5.2
    }
  },
  laneWalls: [
    // Upper passage frame funneling into color-coded barrier chambers
    { id: 'storm-wall-w', x: 265, y: 36, width: 26, height: 175, style: 'pillar' },
    { id: 'storm-wall-e', x: 669, y: 36, width: 26, height: 175, style: 'pillar' },
    // Upper chamber stalagmite baffles routing around central Vessel C
    { id: 'storm-rock-w', x: 365, y: 175, width: 32, height: 32, style: 'pillar' },
    { id: 'storm-rock-e', x: 563, y: 175, width: 32, height: 32, style: 'pillar' },
    // Lower cavern anchor shelves & gate chamber side walls (forces Red Barrier crossing)
    { id: 'storm-shelf-w', x: 18, y: 345, width: 175, height: 24, style: 'shelf' },
    { id: 'storm-shelf-e', x: 767, y: 345, width: 175, height: 24, style: 'shelf' },
    { id: 'storm-gate-wall-w', x: 318, y: 365, width: 22, height: 185, style: 'spine' },
    { id: 'storm-gate-wall-e', x: 620, y: 365, width: 22, height: 185, style: 'spine' }
  ],
  // Color-coded cycling barriers: Cyan, Amber, and Red
  barriers: [
    { id: 'b-cyan-w', type: 'cyan', x: 268, y: 218, width: 20, height: 118, cycleDuration: 4.8, activeRatio: 0.45, phaseOffset: 0.0 },
    { id: 'b-cyan-e', type: 'cyan', x: 672, y: 218, width: 20, height: 118, cycleDuration: 4.8, activeRatio: 0.45, phaseOffset: 0.5 },
    { id: 'b-amber-w', type: 'amber', x: 34, y: 242, width: 195, height: 18, cycleDuration: 5.2, activeRatio: 0.42, phaseOffset: 0.25 },
    { id: 'b-amber-e', type: 'amber', x: 731, y: 242, width: 195, height: 18, cycleDuration: 5.2, activeRatio: 0.42, phaseOffset: 0.75 },
    { id: 'b-red-center', type: 'red', x: 340, y: 365, width: 280, height: 18, cycleDuration: 5.6, activeRatio: 0.44, phaseOffset: 0.1 }
  ],
  siphons: [
    { id: 'siphon-storm-w', label: 'Siphon W', x: 145, y: 128, radius: 25, active: true, flowRate: 0.48 },
    { id: 'siphon-storm-e', label: 'Siphon E', x: 815, y: 128, radius: 25, active: true, flowRate: 0.36 }
  ],
  junctions: [
    { id: 'j-storm-w', x: 225, y: 285, radius: 13 },
    { id: 'j-storm-e', x: 735, y: 285, radius: 13 }
  ],
  // Three staggered complicated vessel targets with faster drip dynamics
  vessels: [
    {
      id: 'vessel-storm-a',
      label: 'Vessel A',
      shortLabel: 'A',
      x: 256,
      y: 448,
      width: 64,
      height: 92,
      fill: 0.28,
      target: 0.76,
      drainRate: 0.072,
      maxInflowRate: 0.22
    },
    {
      id: 'vessel-storm-c',
      label: 'Vessel C',
      shortLabel: 'C',
      x: 480,
      y: 260,
      width: 60,
      height: 84,
      fill: 0.55,
      target: 0.56,
      drainRate: 0.058,
      maxInflowRate: 0.22
    },
    {
      id: 'vessel-storm-b',
      label: 'Vessel B',
      shortLabel: 'B',
      x: 704,
      y: 448,
      width: 64,
      height: 92,
      fill: 0.78,
      target: 0.34,
      drainRate: 0.054,
      maxInflowRate: 0.22
    }
  ],
  // Hyphae conduits gated by color-coded barrier phases
  hyphaeDefs: [
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 165, cpY: 215, phase: 0.0, siphonIndex: 0, weight: 1.0, barrierId: 'b-amber-w' },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 1, cpX: 795, cpY: 215, phase: 0.3, siphonIndex: 1, weight: 1.0, barrierId: 'b-amber-e' },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 0, cpX: 245, cpY: 360, phase: 0.2, siphonIndex: 0, vesselIndex: 0, weight: 1.0, barrierId: 'b-amber-w' },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 1, cpX: 350, cpY: 235, phase: 0.5, siphonIndex: 0, vesselIndex: 1, weight: 0.5, barrierId: 'b-cyan-w' },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 1, cpX: 610, cpY: 235, phase: 0.8, siphonIndex: 1, vesselIndex: 1, weight: 0.5, barrierId: 'b-cyan-e' },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 2, cpX: 715, cpY: 360, phase: 0.4, siphonIndex: 1, vesselIndex: 2, weight: 1.0, barrierId: 'b-amber-e' }
  ],
  gate: {
    x: 480,
    y: 486,
    width: 96,
    height: 54
  },
  deadEndZones: [
    { id: 'alcove-west', x: 24, y: 374, width: 168, height: 158, label: 'DANGER · DEAD END' },
    { id: 'alcove-east', x: 768, y: 374, width: 168, height: 158, label: 'DANGER · DEAD END' }
  ],
  deadEnds: [
    // Moving spore patrols across mid & upper passages
    { id: 'moving-spore-w', x: 365, y: 295, radius: 17, pulse: 0.5, patrol: { axis: 'x', range: 46, speed: 1.7, phase: 0 } },
    { id: 'moving-spore-e', x: 595, y: 295, radius: 17, pulse: 2.2, patrol: { axis: 'x', range: 46, speed: 1.7, phase: 3.14 } },
    { id: 'moving-spore-top', x: 480, y: 74, radius: 16, pulse: 1.1, patrol: { axis: 'x', range: 110, speed: 1.4, phase: 0.7 } },
    // Lethal dead-end spore cores inside the West & East alcoves
    { id: 'lethal-deadend-w', x: 105, y: 455, radius: 24, pulse: 1.3, lethal: true },
    { id: 'lethal-deadend-e', x: 855, y: 455, radius: 24, pulse: 3.1, lethal: true }
  ]
};
