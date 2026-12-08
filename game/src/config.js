// Sunset Strikers — config.js
// One job: every tunable number of the game in one place.
// Canvas is a fixed 1280x720 stage; the page scales it to fit the window.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The pitch sits between the two stands.
export const PITCH = { x: 60, y: 92, w: 1160, h: 536 };
export const GOAL_HALF = 62; // half the height of a goal mouth, in pixels
export const GOAL_DEPTH = 26; // how deep the net sticks out past the line
export const CROSSBAR_Z = 64; // a shot higher than this flies over the bar

export const MATCH_SECONDS = 120; // a 2-minute match, shown counting down
export const PLAYER_R = 16;
export const BALL_R = 9;

export const WALK_SPEED = 235;
export const SPRINT_SPEED = 325;
export const CARRY_SPEED = 215; // a little slower while dribbling
export const PASS_SPEED = 540;
export const SHOT_SPEED = 660;
export const GK_DIVE_SPEED = 560;

export const STAMINA_MAX = 100;
export const STAMINA_DRAIN = 26; // per second of sprinting
export const STAMINA_REGEN = 14; // per second while not sprinting
export const STAMINA_SPRINT_FLOOR = 15; // below this, no sprint until recovered

export const STEAL_RADIUS = 24;
export const STEAL_HOLD = 0.35; // seconds pressed on the carrier before a steal
export const CONTROL_RADIUS = 26; // how close a player must be to trap a loose ball
export const CONTROL_MAX_SPEED = 430; // a ball faster than this cannot be trapped

export const GOAL_CELEBRATION = 2.8; // seconds the GOAL banner stays up

// Sunset palette: a street pitch at dusk, not flat generic green.
export const COLORS = {
  skyTop: '#33184f',
  skyMid: '#8a2f5e',
  skyLow: '#ff7e3d',
  horizon: '#ffc46b',
  sun: '#ffd98a',
  stand: '#241239',
  standEdge: '#4a2560',
  pitchA: '#c96a2c',
  pitchB: '#bc5e24',
  pitchLine: '#fff3d6',
  foxes: '#ff7a1a',
  foxesDark: '#b34d05',
  sharks: '#0fb5a6',
  sharksDark: '#067a6e',
  ball: '#ffffff',
  ballPatch: '#1c1c22',
  board: '#17102a',
  boardEdge: '#ffb347',
  ink: '#fff8ec',
  muted: '#ffd9a0',
};

export const FOXES = {
  id: 'foxes',
  name: 'EMBER FOXES',
  short: 'FOX',
  color: COLORS.foxes,
  dark: COLORS.foxesDark,
  attacks: 1, // attacks the right-hand goal
};

export const SHARKS = {
  id: 'sharks',
  name: 'TIDE SHARKS',
  short: 'SHK',
  color: COLORS.sharks,
  dark: COLORS.sharksDark,
  attacks: -1, // attacks the left-hand goal
};

// Kickoff formation for a 5-a-side team, given its attacking direction.
// Positions are fractions of the pitch, so the shape survives any resize.
export const FORMATION = [
  { role: 'GK', fx: 0.03, fy: 0.5 },
  { role: 'DF', fx: 0.22, fy: 0.26 },
  { role: 'DF', fx: 0.22, fy: 0.74 },
  { role: 'MF', fx: 0.45, fy: 0.5 },
  { role: 'FW', fx: 0.62, fy: 0.5 },
];

export const SHIRT_NUMBERS = [1, 4, 5, 8, 9];
