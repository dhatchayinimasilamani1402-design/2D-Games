/**
 * Level 4 definition: The Deep Hyphae (Complex Interconnected Network & Branching Paths).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[4] = {
  id: 4,
  name: 'The Deep Hyphae',
  subtitle: 'Level 4 · Interconnected Network Challenges',
  difficulty: 'Expert',
  bgTheme: 'deep_hyphae',
  timeLimit: 135,
  parTime: 85,
  targetTolerance: 0.045,
  dripSpeedMultiplier: 1.45,
  surgeThreshold: 35,
  surgeMaxBoost: 0.25,
  playerStart: { x: 480, y: 152 },
  // Faster Red-Amber-Cyan color phase cycles for Level 4 gates
  colorPhases: {
    enabled: true,
    startPhase: 'cyan',
    order: ['red', 'amber', 'cyan'],
    durations: {
      red: 2.2,
      amber: 1.3,
      cyan: 3.8
    }
  },
  // Faster challenging barrier combinations across branching channels & gate approaches
  barriers: [
    { id: 'b4-amber-nw', type: 'amber', x: 20, y: 245, width: 170, height: 16, cycleDuration: 3.8, activeRatio: 0.44, phaseOffset: 0.0 },
    { id: 'b4-cyan-ne', type: 'cyan', x: 770, y: 245, width: 170, height: 16, cycleDuration: 3.8, activeRatio: 0.44, phaseOffset: 0.5 },
    { id: 'b4-cyan-w', type: 'cyan', x: 362, y: 270, width: 18, height: 105, cycleDuration: 3.5, activeRatio: 0.46, phaseOffset: 0.2 },
    { id: 'b4-amber-e', type: 'amber', x: 580, y: 270, width: 18, height: 105, cycleDuration: 3.5, activeRatio: 0.46, phaseOffset: 0.7 },
    { id: 'b4-red-top', type: 'red', x: 380, y: 36, width: 18, height: 105, cycleDuration: 4.1, activeRatio: 0.40, phaseOffset: 0.4 },
    { id: 'b4-red-nexus', type: 'red', x: 395, y: 416, width: 170, height: 16, cycleDuration: 4.0, activeRatio: 0.42, phaseOffset: 0.15 }
  ],
  // Collapsing fungal pathways across upper branching shortcuts
  collapsingPaths: [
    { id: 'collapse-w-bridge', x: 235, y: 136, width: 68, height: 30, collapseDelay: 1.25, respawnTime: 3.2 },
    { id: 'collapse-e-bridge', x: 655, y: 136, width: 68, height: 30, collapseDelay: 1.25, respawnTime: 3.2 }
  ],
  // Temporary blocked routes (cyclic fungal root overgrowths)
  blockedRoutes: [
    { id: 'block-mid-w', x: 35, y: 318, width: 145, height: 20, cycleDuration: 6.2, blockRatio: 0.44, phaseOffset: 0.1 },
    { id: 'block-mid-e', x: 780, y: 318, width: 145, height: 20, cycleDuration: 6.2, blockRatio: 0.44, phaseOffset: 0.6 }
  ],
  // Branching subterranean root corridors & deep-cavern dividers
  laneWalls: [
    { id: 'deep-ledge-nw', x: 20, y: 182, width: 175, height: 22, style: 'shelf' },
    { id: 'deep-pillar-nw', x: 310, y: 105, width: 26, height: 145, style: 'pillar' },
    { id: 'deep-pillar-ne', x: 624, y: 105, width: 26, height: 145, style: 'pillar' },
    { id: 'deep-ledge-ne', x: 765, y: 182, width: 175, height: 22, style: 'shelf' },
    { id: 'deep-mid-shelf-w', x: 195, y: 298, width: 165, height: 22, style: 'shelf' },
    { id: 'deep-center-arch', x: 420, y: 245, width: 120, height: 22, style: 'spine' },
    { id: 'deep-mid-shelf-e', x: 600, y: 298, width: 165, height: 22, style: 'shelf' }
  ],
  // Three water-drip siphons feeding the interconnected web
  siphons: [
    { id: 'siphon-deep-w', label: 'Siphon W', x: 135, y: 112, radius: 24, active: true, flowRate: 0.45 },
    { id: 'siphon-deep-c', label: 'Siphon C', x: 480, y: 96, radius: 24, active: true, flowRate: 0.35 },
    { id: 'siphon-deep-e', label: 'Siphon E', x: 825, y: 112, radius: 24, active: true, flowRate: 0.48 }
  ],
  // Seven branching mycelial junction hubs (3 interactive water-redirection diverters)
  junctions: [
    { id: 'j-nw', x: 235, y: 200, radius: 16, diverter: true, label: 'West Valve', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 'j-nc', x: 480, y: 192, radius: 15 },
    { id: 'j-ne', x: 725, y: 200, radius: 16, diverter: true, label: 'East Valve', modeIndex: 1, modes: ['left', 'split', 'right'] },
    { id: 'j-mw', x: 130, y: 310, radius: 13 },
    { id: 'j-mc', x: 480, y: 302, radius: 16 },
    { id: 'j-me', x: 830, y: 310, radius: 13 },
    { id: 'j-hub', x: 480, y: 382, radius: 18, diverter: true, label: 'Nexus Valve', modeIndex: 1, modes: ['left', 'split', 'right'] }
  ],
  // Four interconnected vessels along the lower deep reservoir
  vessels: [
    {
      id: 'vessel-deep-a',
      label: 'Vessel A',
      shortLabel: 'A',
      x: 130,
      y: 438,
      width: 60,
      height: 88,
      fill: 0.34,
      target: 0.68,
      drainRate: 0.080,
      maxInflowRate: 0.19
    },
    {
      id: 'vessel-deep-b',
      label: 'Vessel B',
      shortLabel: 'B',
      x: 335,
      y: 438,
      width: 60,
      height: 88,
      fill: 0.66,
      target: 0.44,
      drainRate: 0.072,
      maxInflowRate: 0.19
    },
    {
      id: 'vessel-deep-c',
      label: 'Vessel C',
      shortLabel: 'C',
      x: 625,
      y: 438,
      width: 60,
      height: 88,
      fill: 0.32,
      target: 0.58,
      drainRate: 0.074,
      maxInflowRate: 0.19
    },
    {
      id: 'vessel-deep-d',
      label: 'Vessel D',
      shortLabel: 'D',
      x: 830,
      y: 438,
      width: 60,
      height: 88,
      fill: 0.36,
      target: 0.74,
      drainRate: 0.084,
      maxInflowRate: 0.19
    }
  ],
  // 18 interconnected hyphae strands & branching water channels
  hyphaeDefs: [
    // Primary siphon trunks
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 190, cpY: 145, phase: 0.0, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 3, cpX: 85, cpY: 225, phase: 0.4, siphonIndex: 0, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 1, cpX: 480, cpY: 145, phase: 0.2, siphonIndex: 1, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 2, cpX: 770, cpY: 145, phase: 0.6, siphonIndex: 2, weight: 1.0, channel: true },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 5, cpX: 875, cpY: 225, phase: 0.1, siphonIndex: 2, weight: 1.0, channel: true },

    // Upper horizontal cross-channels connecting all three branches
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 1, cpX: 355, cpY: 165, phase: 0.3, siphonIndex: 0, weight: 0.65 },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 0, cpX: 355, cpY: 225, phase: 0.75, siphonIndex: 1, weight: 0.65 },
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 2, cpX: 605, cpY: 165, phase: 0.15, siphonIndex: 1, weight: 0.65 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 1, cpX: 605, cpY: 225, phase: 0.55, siphonIndex: 2, weight: 0.65 },

    // Mid-cavern vertical & diagonal branches into central nexus
    { fromType: 'junction', fromIdx: 1, toType: 'junction', toIdx: 4, cpX: 455, cpY: 250, phase: 0.35, siphonIndex: 1, weight: 0.9, channel: true },
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 4, cpX: 345, cpY: 265, phase: 0.85, siphonIndex: 0, weight: 0.6 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 4, cpX: 615, cpY: 265, phase: 0.45, siphonIndex: 2, weight: 0.6 },
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 6, cpX: 480, cpY: 345, phase: 0.25, siphonIndex: 1, weight: 0.85, channel: true },

    // Interconnected channel feeds into all four vessels (tagged with diverter routing)
    { fromType: 'junction', fromIdx: 3, toType: 'vessel', toIdx: 0, cpX: 118, cpY: 358, phase: 0.15, siphonIndex: 0, vesselIndex: 0, weight: 1.0, channel: true, diverterIdx: 0, branch: 'left' },
    { fromType: 'junction', fromIdx: 4, toType: 'vessel', toIdx: 0, cpX: 280, cpY: 365, phase: 0.5, siphonIndex: 1, vesselIndex: 0, weight: 0.35 },
    { fromType: 'junction', fromIdx: 6, toType: 'vessel', toIdx: 1, cpX: 405, cpY: 382, phase: 0.65, siphonIndex: 1, vesselIndex: 1, weight: 0.75, channel: true, diverterIdx: 6, branch: 'left' },
    { fromType: 'junction', fromIdx: 0, toType: 'vessel', toIdx: 1, cpX: 255, cpY: 335, phase: 0.9, siphonIndex: 0, vesselIndex: 1, weight: 0.35, diverterIdx: 0, branch: 'right' },
    { fromType: 'junction', fromIdx: 6, toType: 'vessel', toIdx: 2, cpX: 555, cpY: 382, phase: 0.3, siphonIndex: 1, vesselIndex: 2, weight: 0.75, channel: true, diverterIdx: 6, branch: 'right' },
    { fromType: 'junction', fromIdx: 2, toType: 'vessel', toIdx: 2, cpX: 705, cpY: 335, phase: 0.7, siphonIndex: 2, vesselIndex: 2, weight: 0.35, diverterIdx: 2, branch: 'left' },
    { fromType: 'junction', fromIdx: 5, toType: 'vessel', toIdx: 3, cpX: 842, cpY: 358, phase: 0.4, siphonIndex: 2, vesselIndex: 3, weight: 1.0, channel: true, diverterIdx: 2, branch: 'right' },
    { fromType: 'junction', fromIdx: 4, toType: 'vessel', toIdx: 3, cpX: 680, cpY: 365, phase: 0.8, siphonIndex: 1, vesselIndex: 3, weight: 0.35 }
  ],
  // Three interconnected sequential gates with synchronized timing & distinct conditions
  gateSyncWindow: 18,
  gates: [
    {
      id: 'gate-west',
      label: 'WEST SEAL',
      shortLabel: '1:W',
      sequenceOrder: 1,
      requiresGateIds: [],
      x: 232,
      y: 492,
      width: 82,
      height: 46,
      vesselIndices: [0, 1]
    },
    {
      id: 'gate-east',
      label: 'EAST SEAL',
      shortLabel: '2:E',
      sequenceOrder: 2,
      requiresGateIds: ['gate-west'],
      x: 728,
      y: 492,
      width: 82,
      height: 46,
      vesselIndices: [2, 3]
    },
    {
      id: 'gate-abyss',
      label: 'ABYSSAL NEXUS',
      shortLabel: '3:N',
      sequenceOrder: 3,
      requiresGateIds: ['gate-west', 'gate-east'],
      x: 480,
      y: 492,
      width: 92,
      height: 50,
      vesselIndices: [0, 1, 2, 3]
    }
  ],
  deadEnds: [
    // Moving spore obstacles patrolling across West, East, and Central Abyssal branches
    { id: 'deadend-deep-w', x: 252, y: 242, radius: 17, pulse: 0.3, patrol: { axis: 'x', range: 44, speed: 1.9, phase: 0 } },
    { id: 'deadend-deep-e', x: 708, y: 242, radius: 17, pulse: 1.8, patrol: { axis: 'x', range: 44, speed: 1.9, phase: 3.14 } },
    { id: 'deadend-deep-c', x: 480, y: 342, radius: 16, pulse: 3.0, patrol: { axis: 'orbit', range: 48, rangeY: 18, speed: 1.65, phase: 0.8 } }
  ]
};
