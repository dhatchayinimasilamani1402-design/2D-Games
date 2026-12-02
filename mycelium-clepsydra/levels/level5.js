/**
 * Level 5 definition: The Ancient Clepsydra (Phase 23 – Ultimate Barrier & Hazard Challenge).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[5] = {
  id: 5,
  name: 'The Ancient Clepsydra',
  subtitle: 'Level 5 · Ultimate Temple Gauntlet',
  difficulty: 'Championship',
  bgTheme: 'ancient_temple',
  hasIntro: true,
  isFinalLevel: true,
  timeLimit: 115,
  parTime: 75,
  targetTolerance: 0.04,
  dripSpeedMultiplier: 1.55,
  surgeThreshold: 32,
  surgeMaxBoost: 0.28,
  maxMistakes: 5,
  extremeTimePenalty: 3.0,
  // Faster Red -> Amber -> Cyan gate resonance phase cycling
  colorPhases: {
    enabled: true,
    startPhase: 'amber',
    order: ['red', 'amber', 'cyan'],
    durations: {
      red: 2.1,
      amber: 1.3,
      cyan: 3.2
    }
  },
  // Fast-cycling combined Red (damaging), Amber (penalty), and Cyan barrier hazards
  barriers: [
    {
      id: 'b5-red-arch',
      type: 'red',
      x: 420,
      y: 184,
      width: 120,
      height: 13,
      cycleDuration: 2.5,
      activeRatio: 0.44,
      phaseOffset: 0.10,
      transitionWindow: 0.16
    },
    {
      id: 'b5-amber-w',
      type: 'amber',
      x: 162,
      y: 244,
      width: 14,
      height: 64,
      cycleDuration: 2.7,
      activeRatio: 0.46,
      phaseOffset: 0.35,
      transitionWindow: 0.16
    },
    {
      id: 'b5-amber-e',
      type: 'amber',
      x: 784,
      y: 244,
      width: 14,
      height: 64,
      cycleDuration: 2.7,
      activeRatio: 0.46,
      phaseOffset: 0.72,
      transitionWindow: 0.16
    },
    {
      id: 'b5-cyan-mid-w',
      type: 'cyan',
      x: 344,
      y: 316,
      width: 14,
      height: 74,
      cycleDuration: 2.4,
      activeRatio: 0.48,
      phaseOffset: 0.18,
      transitionWindow: 0.16
    },
    {
      id: 'b5-cyan-mid-e',
      type: 'cyan',
      x: 602,
      y: 316,
      width: 14,
      height: 74,
      cycleDuration: 2.4,
      activeRatio: 0.48,
      phaseOffset: 0.62,
      transitionWindow: 0.16
    },
    {
      id: 'b5-red-gate',
      type: 'red',
      x: 424,
      y: 454,
      width: 112,
      height: 13,
      cycleDuration: 2.3,
      activeRatio: 0.42,
      phaseOffset: 0.48,
      transitionWindow: 0.16
    }
  ],
  playerStart: { x: 480, y: 156 },
  // Carved ancient fungal temple colonnades & sanctum walkways
  laneWalls: [
    { id: 'temple-col-nw', x: 265, y: 98, width: 26, height: 136, style: 'temple' },
    { id: 'temple-col-ne', x: 669, y: 98, width: 26, height: 136, style: 'temple' },
    { id: 'temple-arch-w', x: 24, y: 205, width: 140, height: 20, style: 'temple' },
    { id: 'temple-arch-e', x: 796, y: 205, width: 140, height: 20, style: 'temple' },
    { id: 'temple-altar-mid', x: 415, y: 238, width: 130, height: 20, style: 'temple' },
    { id: 'temple-step-w', x: 205, y: 292, width: 130, height: 20, style: 'temple' },
    { id: 'temple-step-e', x: 625, y: 292, width: 130, height: 20, style: 'temple' }
  ],
  // Four independently controllable sanctum siphons
  siphons: [
    { id: 'siphon-temple-1', label: 'Siphon 1', x: 110, y: 112, radius: 24, active: true, flowRate: 0.44 },
    { id: 'siphon-temple-2', label: 'Siphon 2', x: 345, y: 92, radius: 24, active: true, flowRate: 0.42 },
    { id: 'siphon-temple-3', label: 'Siphon 3', x: 615, y: 92, radius: 24, active: true, flowRate: 0.36 },
    { id: 'siphon-temple-4', label: 'Siphon 4', x: 850, y: 112, radius: 24, active: true, flowRate: 0.46 }
  ],
  // Eleven temple network junctions including 4 interactive diverter valves
  junctions: [
    { id: 't-j-nw', x: 195, y: 178, radius: 16, diverter: true, label: 'West Altar', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-cw-top', x: 345, y: 158, radius: 13 },
    { id: 't-j-ne', x: 765, y: 178, radius: 16, diverter: true, label: 'East Altar', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-mw', x: 112, y: 295, radius: 13 },
    { id: 't-j-cw', x: 382, y: 224, radius: 16, diverter: true, label: 'Inner West', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-ce', x: 578, y: 224, radius: 16, diverter: true, label: 'Inner East', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 't-j-me', x: 848, y: 295, radius: 13 },
    { id: 't-j-low-w', x: 274, y: 348, radius: 13 },
    { id: 't-j-core', x: 480, y: 290, radius: 15 },
    { id: 't-j-low-e', x: 686, y: 348, radius: 13 },
    { id: 't-j-ce-top', x: 615, y: 158, radius: 13 }
  ],
  // Five ornate ancient Clepsydras with varied capacities (60L – 150L) and targets
  vessels: [
    {
      id: 'clepsydra-1',
      label: 'Clepsydra I',
      shortLabel: 'I',
      style: 'clepsydra',
      capacity: 0.75,
      x: 112,
      y: 448,
      width: 50,
      height: 96,
      fill: 0.30,
      target: 0.74,
      drainRate: 0.068,
      maxInflowRate: 0.175
    },
    {
      id: 'clepsydra-2',
      label: 'Clepsydra II',
      shortLabel: 'II',
      style: 'clepsydra',
      capacity: 1.0,
      x: 274,
      y: 448,
      width: 60,
      height: 88,
      fill: 0.68,
      target: 0.46,
      drainRate: 0.064,
      maxInflowRate: 0.175
    },
    {
      id: 'clepsydra-3',
      label: 'Clepsydra III',
      shortLabel: 'III',
      style: 'clepsydra',
      capacity: 1.50,
      x: 480,
      y: 374,
      width: 78,
      height: 84,
      fill: 0.34,
      target: 0.62,
      drainRate: 0.066,
      maxInflowRate: 0.185
    },
    {
      id: 'clepsydra-4',
      label: 'Clepsydra IV',
      shortLabel: 'IV',
      style: 'clepsydra',
      capacity: 1.25,
      x: 686,
      y: 448,
      width: 68,
      height: 84,
      fill: 0.28,
      target: 0.56,
      drainRate: 0.065,
      maxInflowRate: 0.180
    },
    {
      id: 'clepsydra-5',
      label: 'Clepsydra V',
      shortLabel: 'V',
      style: 'clepsydra',
      capacity: 0.60,
      x: 848,
      y: 448,
      width: 46,
      height: 80,
      fill: 0.42,
      target: 0.80,
      drainRate: 0.068,
      maxInflowRate: 0.175
    }
  ],
  // Complex multi-siphon, multi-diverter temple hyphae web (30 tendrils)
  hyphaeDefs: [
    // Primary siphon aqueducts
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 155, cpY: 140, phase: 0.0, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 3, cpX: 66, cpY: 205, phase: 0.3, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 1, cpX: 345, cpY: 126, phase: 0.15, siphonIndex: 1, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 10, cpX: 615, cpY: 126, phase: 0.55, siphonIndex: 2, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 3, toType: 'junction', toIdx: 2, cpX: 805, cpY: 140, phase: 0.25, siphonIndex: 3, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 3, toType: 'junction', toIdx: 6, cpX: 894, cpY: 205, phase: 0.75, siphonIndex: 3, weight: 1.0, channel: true },

    // Upper cross-temple conduits
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 4, cpX: 295, cpY: 185, phase: 0.2, siphonIndex: 0, weight: 0.7, diverterIdx: 0, branch: 'right' },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 4, cpX: 365, cpY: 192, phase: 0.5, siphonIndex: 1, weight: 0.9, channel: true },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 0, cpX: 270, cpY: 155, phase: 0.8, siphonIndex: 1, weight: 0.45 },
    { fromType: 'junction', fromIdx: 10, toType: 'junction', toIdx: 5, cpX: 595, cpY: 192, phase: 0.35, siphonIndex: 2, weight: 0.9, channel: true },
    { fromType: 'junction', fromIdx: 10, toType: 'junction', toIdx: 2, cpX: 690, cpY: 155, phase: 0.65, siphonIndex: 2, weight: 0.45 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 5, cpX: 665, cpY: 185, phase: 0.9, siphonIndex: 3, weight: 0.7, diverterIdx: 2, branch: 'left' },

    // Mid-sanctum distribution relays
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 7, cpX: 332, cpY: 278, phase: 0.15, siphonIndex: 1, weight: 0.85, channel: true, diverterIdx: 4, branch: 'left' },
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 8, cpX: 428, cpY: 266, phase: 0.6, siphonIndex: 1, weight: 0.75, channel: true, diverterIdx: 4, branch: 'right' },
    { fromType: 'junction', fromIdx: 5, toType: 'junction', toIdx: 8, cpX: 532, cpY: 266, phase: 0.25, siphonIndex: 2, weight: 0.75, channel: true, diverterIdx: 5, branch: 'left' },
    { fromType: 'junction', fromIdx: 5, toType: 'junction', toIdx: 9, cpX: 628, cpY: 278, phase: 0.7, siphonIndex: 2, weight: 0.85, channel: true, diverterIdx: 5, branch: 'right' },
    { fromType: 'junction', fromIdx: 3, toType: 'junction', toIdx: 7, cpX: 192, cpY: 325, phase: 0.4, siphonIndex: 0, weight: 0.5 },
    { fromType: 'junction', fromIdx: 6, toType: 'junction', toIdx: 9, cpX: 768, cpY: 325, phase: 0.85, siphonIndex: 3, weight: 0.5 },

    // Complex coupled feeds into all 5 Ancient Clepsydras (60L – 150L)
    { fromType: 'junction', fromIdx: 3, toType: 'vessel', toIdx: 0, cpX: 92, cpY: 372, phase: 0.1, siphonIndex: 0, vesselIndex: 0, weight: 0.90, channel: true, diverterIdx: 0, branch: 'left' },
    { fromType: 'junction', fromIdx: 7, toType: 'vessel', toIdx: 0, cpX: 192, cpY: 382, phase: 0.55, siphonIndex: 1, vesselIndex: 0, weight: 0.25, diverterIdx: 4, branch: 'left' },

    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 1, cpX: 215, cpY: 315, phase: 0.35, siphonIndex: 0, vesselIndex: 1, weight: 0.35, barrierId: 'b5-amber-w', diverterIdx: 0, branch: 'right', diverterIdx2: 4, branch2: 'left' },
    { fromType: 'junction', fromIdx: 7, toType: 'vessel', toIdx: 1, cpX: 274, cpY: 378, phase: 0.75, siphonIndex: 1, vesselIndex: 1, weight: 0.85, channel: true, diverterIdx: 4, branch: 'left' },
    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 1, cpX: 385, cpY: 365, phase: 0.2, siphonIndex: 2, vesselIndex: 1, weight: 0.20, barrierId: 'b5-cyan-mid-w', diverterIdx: 5, branch: 'left' },

    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 2, cpX: 460, cpY: 318, phase: 0.12, siphonIndex: 1, vesselIndex: 2, weight: 0.65, channel: true, diverterIdx: 4, branch: 'right' },
    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 2, cpX: 500, cpY: 318, phase: 0.62, siphonIndex: 2, vesselIndex: 2, weight: 0.65, channel: true, diverterIdx: 5, branch: 'left' },
    { fromType: 'junction', fromIdx: 4, toType: 'vessel', toIdx: 2, cpX: 416, cpY: 302, phase: 0.42, siphonIndex: 0, vesselIndex: 2, weight: 0.15, diverterIdx: 0, branch: 'right' },
    { fromType: 'junction', fromIdx: 5, toType: 'vessel', toIdx: 2, cpX: 544, cpY: 302, phase: 0.88, siphonIndex: 3, vesselIndex: 2, weight: 0.15, diverterIdx: 2, branch: 'left' },

    { fromType: 'junction', fromIdx: 8, toType: 'vessel', toIdx: 3, cpX: 575, cpY: 365, phase: 0.3, siphonIndex: 1, vesselIndex: 3, weight: 0.20, barrierId: 'b5-cyan-mid-e', diverterIdx: 4, branch: 'right' },
    { fromType: 'junction', fromIdx: 9, toType: 'vessel', toIdx: 3, cpX: 686, cpY: 378, phase: 0.68, siphonIndex: 2, vesselIndex: 3, weight: 0.85, channel: true, diverterIdx: 5, branch: 'right' },
    { fromType: 'junction', fromIdx: 2, toType: 'vessel', toIdx: 3, cpX: 745, cpY: 315, phase: 0.92, siphonIndex: 3, vesselIndex: 3, weight: 0.35, barrierId: 'b5-amber-e', diverterIdx: 2, branch: 'left', diverterIdx2: 5, branch2: 'right' },

    { fromType: 'junction', fromIdx: 9, toType: 'vessel', toIdx: 4, cpX: 768, cpY: 382, phase: 0.48, siphonIndex: 2, vesselIndex: 4, weight: 0.25, diverterIdx: 5, branch: 'right' },
    { fromType: 'junction', fromIdx: 6, toType: 'vessel', toIdx: 4, cpX: 868, cpY: 372, phase: 0.82, siphonIndex: 3, vesselIndex: 4, weight: 0.90, channel: true, diverterIdx: 2, branch: 'right' }
  ],
  // Three sequential and synchronized temple gates with Cyan phase lock
  gateSyncWindow: 22,
  gates: [
    {
      id: 'gate-temple-west',
      label: 'WEST ALTAR SEAL',
      shortLabel: '1:W',
      sequenceOrder: 1,
      requiresGateIds: [],
      x: 193,
      y: 496,
      width: 80,
      height: 44,
      vesselIndices: [0, 1]
    },
    {
      id: 'gate-temple-east',
      label: 'EAST ALTAR SEAL',
      shortLabel: '2:E',
      sequenceOrder: 2,
      requiresGateIds: ['gate-temple-west'],
      x: 767,
      y: 496,
      width: 80,
      height: 44,
      vesselIndices: [3, 4]
    },
    {
      id: 'gate-temple-grand',
      label: 'GRAND CLEPSYDRA GATE',
      shortLabel: '3:G',
      sequenceOrder: 3,
      requiresGateIds: ['gate-temple-west', 'gate-temple-east'],
      x: 480,
      y: 506,
      width: 102,
      height: 48,
      vesselIndices: [0, 1, 2, 3, 4]
    }
  ],
  // Ancient Fungal Guardian final multi-stage boss obstacle
  guardian: {
    id: 'ancient-fungal-guardian',
    label: 'ANCIENT GUARDIAN',
    x: 480,
    y: 432,
    radius: 25,
    stages: [
      { stage: 1, title: 'STAGE 1 · AWAKENING', rangeX: 82, rangeY: 6, speed: 1.55 },
      { stage: 2, title: 'STAGE 2 · ESCALATION', rangeX: 148, rangeY: 10, speed: 2.25 },
      { stage: 3, title: 'STAGE 3 · GUARDIAN FURY', rangeX: 112, rangeY: 16, speed: 2.8 }
    ]
  },
  // Five spore dead-ends & patrolling hazards across temple vaults
  deadEnds: [
    { id: 'deadend-t-nw', x: 68, y: 266, radius: 17, pulse: 0.4 },
    { id: 'deadend-t-ne', x: 892, y: 266, radius: 17, pulse: 2.1 },
    { id: 'deadend-t-pw', x: 226, y: 248, radius: 16, pulse: 0.8, patrol: { axis: 'x', range: 34, speed: 2.25, phase: 0 } },
    { id: 'deadend-t-pe', x: 734, y: 248, radius: 16, pulse: 1.9, patrol: { axis: 'x', range: 34, speed: 2.25, phase: 3.14 } },
    { id: 'deadend-t-top', x: 480, y: 108, radius: 16, pulse: 2.7, patrol: { axis: 'x', range: 46, speed: 2.0, phase: 0.7 } }
  ]
};
