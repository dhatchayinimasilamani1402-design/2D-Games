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
    PLAYING: 'playing',
    PAUSED: 'paused'
  },
  PLAYER: {
    RADIUS: 14,
    ACCEL: 1150,
    MAX_SPEED: 340,
    FRICTION: 0.91,
    TRAIL_MAX: 26
  },
  SIPHON: {
    RADIUS: 24,
    INTERACT_DISTANCE: 56
  },
  COLORS: {
    BG_TOP: '#060a12',
    BG_MID: '#0d1624',
    BG_BOTTOM: '#131d2b',
    GRID_VEIN: 'rgba(59, 244, 213, 0.09)',
    HYPHA_DORMANT: 'rgba(84, 134, 152, 0.45)',
    HYPHA_ACTIVE: '#3bf4d5',
    WATER_DROP: '#54d8ff',
    PLAYER_CORE: '#e9fff9',
    PLAYER_GLOW: '#3bf4d5',
    PLAYER_RING: '#ffbe4d',
    SPORE_MOTE: '#72f7b8',
    MUSHROOM_CYAN: '#3bf4d5',
    MUSHROOM_AMBER: '#ffbe4d',
    MUSHROOM_VIOLET: '#9f7aea'
  }
};
