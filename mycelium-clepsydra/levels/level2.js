/**
 * Level 2 definition: Split Mycelium (Dual-Lane Environment & Dual Water Management).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[2] = {
  id: 2,
  name: 'Split Mycelium',
  subtitle: 'Level 2 · Dual Water & Gate Timing',
  difficulty: 'Challenging',
  bgTheme: 'split_mycelium',
  timeLimit: 95,
  parTime: 58,
  targetTolerance: 0.045,
  surgeThreshold: 35,
  surgeMaxBoost: 0.25,
  playerStart: { x: 480, y: 84 },
  // Solid fungal rock/root dividers forming two distinct racing lanes with asymmetric layouts
  laneWalls: [
    // Central Split-Mycelium Spine dividing Left Lane & Right Lane (crossover open at top y < 128 and bottom y > 402)
    { id: 'central-spine', x: 458, y: 128, width: 44, height: 274, style: 'spine', label: 'SPLIT SPINE' },
    // Left Lane ("Emerald Cascade"): alternating horizontal root shelves creating S-curve slalom
    { id: 'left-shelf-1', x: 20, y: 215, width: 255, height: 26, style: 'shelf' },
    { id: 'left-shelf-2', x: 205, y: 325, width: 253, height: 26, style: 'shelf' },
    // Right Lane ("Amber Vault"): staggered vertical crystal-fungal pillars & ledge
    { id: 'right-pillar-1', x: 600, y: 190, width: 30, height: 150, style: 'pillar' },
    { id: 'right-pillar-2', x: 745, y: 95, width: 30, height: 165, style: 'pillar' },
    { id: 'right-ledge-3', x: 695, y: 325, width: 155, height: 24, style: 'shelf' }
  ],
  // Two player-controlled water-drip siphons (one per racing lane)
  siphons: [
    { id: 'siphon-left', label: 'Siphon L', x: 135, y: 132, radius: 25, active: true, flowRate: 0.39 },
    { id: 'siphon-right', label: 'Siphon R', x: 845, y: 140, radius: 25, active: true, flowRate: 0.31 }
  ],
  junctions: [
    { id: 'j-left-upper', x: 345, y: 175, radius: 13 },
    { id: 'j-left-lower', x: 135, y: 295, radius: 13 },
    { id: 'j-bridge-top', x: 480, y: 225, radius: 15 },
    { id: 'j-bridge-bot', x: 480, y: 358, radius: 15 },
    { id: 'j-right-mid', x: 675, y: 265, radius: 13 },
    { id: 'j-right-east', x: 860, y: 275, radius: 13 }
  ],
  // Two independent target vessels with distinct seepage and inflow profiles
  vessels: [
    {
      id: 'vessel-a',
      label: 'Vessel A',
      shortLabel: 'A',
      x: 145,
      y: 440,
      width: 68,
      height: 94,
      fill: 0.30,
      target: 0.72,
      drainRate: 0.068,
      maxInflowRate: 0.175
    },
    {
      id: 'vessel-b',
      label: 'Vessel B',
      shortLabel: 'B',
      x: 815,
      y: 440,
      width: 68,
      height: 94,
      fill: 0.68,
      target: 0.42,
      drainRate: 0.045,
      maxInflowRate: 0.145
    }
  ],
  // Hyphae network connects both lanes across the central spine while keeping vessel tracking independent
  hyphaeDefs: [
    // Left lane active water feed -> Vessel A
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 240, cpY: 135, phase: 0.0, siphonIndex: 0, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 1, cpX: 90, cpY: 215, phase: 0.4, siphonIndex: 0, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 0, cpX: 115, cpY: 365, phase: 0.2, siphonIndex: 0, vesselIndex: 0, weight: 1.0 },
    // Cross-lane hyphae bridge (connects Left & Right networks visually/energetically through the spine)
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 2, cpX: 415, cpY: 195, phase: 0.5, siphonIndex: 0, weight: 0.75 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 4, cpX: 575, cpY: 235, phase: 0.15, siphonIndex: 0, weight: 0.6 },
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 3, cpX: 580, cpY: 335, phase: 0.75, siphonIndex: 1, weight: 0.6 },
    { fromType: 'junction', fromIdx: 3, toType: 'junction', toIdx: 1, cpX: 300, cpY: 350, phase: 0.3, siphonIndex: 1, weight: 0.55 },
    // Right lane active water feed -> Vessel B
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 5, cpX: 870, cpY: 210, phase: 0.35, siphonIndex: 1, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 4, cpX: 750, cpY: 185, phase: 0.65, siphonIndex: 1, weight: 0.8 },
    { fromType: 'junction', fromIdx: 5, toType: 'vessel', toIdx: 1, cpX: 845, cpY: 365, phase: 0.85, siphonIndex: 1, vesselIndex: 1, weight: 1.0 }
  ],
  // Independent gates for Lane 1 (Emerald) and Lane 2 (Amber) with a 12s Dual-Gate Sync Window
  gateSyncWindow: 12,
  gates: [
    {
      id: 'gate-left',
      label: 'EMERALD GATE',
      shortLabel: 'L',
      x: 295,
      y: 492,
      width: 88,
      height: 50,
      vesselIndices: [0]
    },
    {
      id: 'gate-right',
      label: 'AMBER GATE',
      shortLabel: 'R',
      x: 665,
      y: 492,
      width: 88,
      height: 50,
      vesselIndices: [1]
    }
  ],
  deadEnds: [
    { id: 'deadend-l-pocket', x: 355, y: 283, radius: 20, pulse: 0.4 },
    { id: 'deadend-r-pocket', x: 688, y: 220, radius: 18, pulse: 2.1 }
  ]
};
