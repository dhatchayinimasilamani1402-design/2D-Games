/**
 * Level 2 definition: Split Mycelium (Dual-Lane Environment & Cross-Lane Hyphae).
 */
window.HyphaeRush = window.HyphaeRush || {};
window.HyphaeRush.LEVELS = window.HyphaeRush.LEVELS || {};

window.HyphaeRush.LEVELS[2] = {
  id: 2,
  name: 'Split Mycelium',
  subtitle: 'Level 2 · Dual-Lane Hyphae Cavern',
  bgTheme: 'split_mycelium',
  timeLimit: 110,
  playerStart: { x: 480, y: 84 },
  // Solid fungal rock/root dividers forming two distinct racing lanes with asymmetric layouts
  laneWalls: [
    // Central Split-Mycelium Spine dividing Left Lane & Right Lane (crossover open at top y < 128 and bottom y > 402)
    { id: 'central-spine', x: 458, y: 128, width: 44, height: 274, style: 'spine', label: 'SPLIT SPINE' },
    // Left Lane ("Emerald Cascade"): alternating horizontal root shelves creating S-curve slalom
    { id: 'left-shelf-1', x: 20, y: 215, width: 255, height: 26, style: 'shelf' },
    { id: 'left-shelf-2', x: 205, y: 325, width: 253, height: 26, style: 'shelf' },
    // Right Lane ("Amber Vault"): staggered vertical crystal-fungal pillars
    { id: 'right-pillar-1', x: 600, y: 190, width: 30, height: 150, style: 'pillar' },
    { id: 'right-pillar-2', x: 745, y: 95, width: 30, height: 165, style: 'pillar' },
    { id: 'right-ledge-3', x: 695, y: 325, width: 155, height: 24, style: 'shelf' }
  ],
  siphons: [
    { id: 'siphon-left', label: 'Siphon L', x: 135, y: 132, radius: 24, active: true, flowRate: 0.34 },
    { id: 'siphon-mid-r', label: 'Siphon R1', x: 665, y: 122, radius: 24, active: true, flowRate: 0.34 },
    { id: 'siphon-far-r', label: 'Siphon R2', x: 862, y: 145, radius: 24, active: true, flowRate: 0.34 }
  ],
  junctions: [
    { id: 'j-left-upper', x: 345, y: 175, radius: 13 },
    { id: 'j-left-lower', x: 135, y: 295, radius: 13 },
    { id: 'j-bridge-top', x: 480, y: 225, radius: 15 },
    { id: 'j-bridge-bot', x: 480, y: 360, radius: 15 },
    { id: 'j-right-mid', x: 675, y: 270, radius: 13 },
    { id: 'j-right-east', x: 862, y: 275, radius: 13 }
  ],
  vessels: [
    { id: 'vessel-a', label: 'Vessel A', shortLabel: 'A', x: 145, y: 445, width: 64, height: 92, fill: 0.30, target: 0.70 },
    { id: 'vessel-b', label: 'Vessel B', shortLabel: 'B', x: 615, y: 445, width: 64, height: 92, fill: 0.34, target: 0.45 },
    { id: 'vessel-c', label: 'Vessel C', shortLabel: 'C', x: 830, y: 445, width: 64, height: 92, fill: 0.26, target: 0.62 }
  ],
  // Hyphae strands connecting both lanes across the central fungal spine
  hyphaeDefs: [
    // Left lane internal conduits
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 0, cpX: 240, cpY: 135, phase: 0.0, siphonIndex: 0, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 0, toType: 'junction', toIdx: 1, cpX: 90, cpY: 215, phase: 0.4, siphonIndex: 0, weight: 1.0 },
    { fromType: 'junction', fromIdx: 1, toType: 'vessel', toIdx: 0, cpX: 115, cpY: 360, phase: 0.2, siphonIndex: 0, vesselIndex: 0, weight: 1.0 },
    // Cross-lane hyphae bridges passing through the central spine
    { fromType: 'junction', fromIdx: 0, toType: 'junction', toIdx: 2, cpX: 415, cpY: 195, phase: 0.5, siphonIndex: 0, weight: 0.65 },
    { fromType: 'junction', fromIdx: 2, toType: 'junction', toIdx: 4, cpX: 575, cpY: 235, phase: 0.15, siphonIndex: 0, weight: 0.45 },
    { fromType: 'junction', fromIdx: 4, toType: 'junction', toIdx: 3, cpX: 580, cpY: 335, phase: 0.75, siphonIndex: 1, weight: 0.55 },
    { fromType: 'junction', fromIdx: 3, toType: 'vessel', toIdx: 0, cpX: 330, cpY: 395, phase: 0.3, siphonIndex: 1, vesselIndex: 0, weight: 0.25 },
    { fromType: 'junction', fromIdx: 3, toType: 'vessel', toIdx: 1, cpX: 545, cpY: 395, phase: 0.6, siphonIndex: 0, vesselIndex: 1, weight: 0.25 },
    // Right lane internal conduits
    { fromType: 'siphon', fromIdx: 1, toType: 'junction', toIdx: 4, cpX: 675, cpY: 195, phase: 0.1, siphonIndex: 1, weight: 1.0 },
    { fromType: 'junction', fromIdx: 4, toType: 'vessel', toIdx: 1, cpX: 645, cpY: 345, phase: 0.55, siphonIndex: 1, vesselIndex: 1, weight: 1.0 },
    { fromType: 'siphon', fromIdx: 2, toType: 'junction', toIdx: 5, cpX: 878, cpY: 210, phase: 0.35, siphonIndex: 2, weight: 1.0 },
    { fromType: 'junction', fromIdx: 5, toType: 'vessel', toIdx: 2, cpX: 855, cpY: 350, phase: 0.85, siphonIndex: 2, vesselIndex: 2, weight: 1.0 },
    // Cross-feed between R1 & R2
    { fromType: 'junction', fromIdx: 5, toType: 'vessel', toIdx: 1, cpX: 745, cpY: 365, phase: 0.45, siphonIndex: 2, vesselIndex: 1, weight: 0.22 },
    { fromType: 'junction', fromIdx: 4, toType: 'vessel', toIdx: 2, cpX: 755, cpY: 345, phase: 0.7, siphonIndex: 1, vesselIndex: 2, weight: 0.22 }
  ],
  gate: {
    x: 480,
    y: 486,
    width: 96,
    height: 54
  },
  deadEnds: [
    { id: 'deadend-l-pocket', x: 355, y: 283, radius: 20, pulse: 0.4 },
    { id: 'deadend-r-pocket', x: 722, y: 425, radius: 20, pulse: 2.1 }
  ]
};
