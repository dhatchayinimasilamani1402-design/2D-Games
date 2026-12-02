/**
 * Global namespace and configuration constants for Hyphae Rush: The Underground Race.
 */
window.HyphaeRush = window.HyphaeRush || {};

window.HyphaeRush.CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 600,
  MAX_DT: 0.05,
  STATES: {
    MENU: 'menu',
    INTRO: 'intro',
    PLAYING: 'playing',
    PAUSED: 'paused',
    COMPLETING: 'completing',
    WON: 'won',
    LOST: 'lost'
  },
  INTRO_DURATION: 1.85,
  COMPLETION_DURATION: 1.45,
  FINAL_COMPLETION_DURATION: 2.3,
  PLAYER: {
    RADIUS: 14,
    ACCEL: 1150,
    MAX_SPEED: 340,
    FRICTION: 0.91,
    TRAIL_MAX: 26,
    MAX_VITALITY: 3,
    INVULN_DURATION: 1.15
  },
  WATER: {
    SIPHON_INTERACT_RADIUS: 82,
    FLOW_STEP: 0.1,
    FLOW_HOLD_RATE: 0.45,
    MAX_INFLOW_RATE: 0.16,
    VESSEL_DRAIN_RATE: 0.055,
    TARGET_TOLERANCE: 0.05,
    DISPLAY_SMOOTH_SPEED: 7.5
  },
  COLORS: {
    BG_TOP: '#04070e',
    BG_MID: '#091321',
    BG_BOTTOM: '#111d2e',
    SOIL_DARK: '#090f18',
    SOIL_RIM: '#162738',
    ROOT_DARK: 'rgba(28, 55, 74, 0.72)',
    ROOT_VEIN: 'rgba(59, 244, 213, 0.16)',
    HYPHA_GLOW: '#3bf4d5',
    HYPHA_CORE: '#a7fff0',
    WATER_TOP: '#6be5ff',
    WATER_DEEP: '#1a88c7',
    VESSEL_GLASS: 'rgba(170, 240, 255, 0.14)',
    VESSEL_RIM: 'rgba(110, 231, 255, 0.55)',
    TARGET_MARKER: '#ffbe4d',
    MATCHED_GLOW: '#4ade80',
    GATE_LOCKED: '#f59e0b',
    GATE_OPEN: '#4ade80',
    SPORE_HAZARD: '#f43f5e',
    SPORE_DORMANT: '#9f1239',
    PLAYER_CORE: '#e9fff9',
    PLAYER_GLOW: '#3bf4d5',
    PLAYER_RING: '#ffbe4d',
    SPORE_MOTE: '#72f7b8',
    MUSHROOM_CYAN: '#3bf4d5',
    MUSHROOM_AMBER: '#ffbe4d',
    MUSHROOM_VIOLET: '#a78bfa'
  }
};
