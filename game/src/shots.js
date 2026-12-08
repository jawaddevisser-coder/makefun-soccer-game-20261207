// Sunset Strikers — shots.js
// One job: the four deterministic screenshot scenes. Each one poses the
// world with the game's own state — same players, same ball, same renderer
// as live play — then freezes it for a single rendered frame.

import { PITCH } from './config.js';
import { resetKickoff, spawnGoalConfetti } from './world.js';

const CENTER_X = PITCH.x + PITCH.w / 2;
const CENTER_Y = PITCH.y + PITCH.h / 2;

function player(world, teamId, role, num) {
  return world.players.find((p) => p.team === teamId && p.role === role && (num === undefined || p.num === num));
}

function place(world, teamId, role, num, x, y, faceX, faceY) {
  const p = player(world, teamId, role, num);
  if (!p) return null;
  p.x = x;
  p.y = y;
  p.vx = 0;
  p.vy = 0;
  p.faceX = faceX;
  p.faceY = faceY === undefined ? 0 : faceY;
  return p;
}

// A loose ball mid-flight needs a visible trail; lay one down by hand.
function layTrail(world, fromX, fromY, toX, toY, steps) {
  world.ball.trail = [];
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    world.ball.trail.push({
      x: fromX + (toX - fromX) * t,
      y: fromY + (toY - fromY) * t,
    });
  }
}

export const SHOT_NAMES = ['title', 'action', 'goal', 'fulltime'];

export function setupShot(world, name) {
  world.frozen = true;
  world.particles = [];
  world.shake = 0;
  resetKickoff(world, null);

  if (name === 'title') {
    world.state = 'title';
    world.stateT = 1.2;
    world.timeLeft = 120;
    world.score = { foxes: 0, sharks: 0 };
    world.ball.x = CENTER_X;
    world.ball.y = CENTER_Y;
    world.crowd.excitement = 0.3;
    return;
  }

  if (name === 'action') {
    world.state = 'playing';
    world.stateT = 0;
    world.timeLeft = 72; // 01:12 on the clock
    world.score = { foxes: 0, sharks: 0 };
    world.crowd.excitement = 0.45;
    // Foxes build down the right: the midfielder carries, the winger runs.
    const carrier = place(world, 'foxes', 'MF', 8, 850, 300, 1, -0.2);
    carrier.hasBall = true;
    world.ball.owner = carrier;
    world.ball.x = 870;
    world.ball.y = 296;
    layTrail(world, 700, 330, 870, 296, 10);
    place(world, 'foxes', 'FW', 9, 1010, 250, 1, -0.3);
    place(world, 'foxes', 'DF', 4, 620, 210, 1, 0);
    place(world, 'foxes', 'DF', 5, 640, 500, 1, 0);
    place(world, 'foxes', 'GK', 1, 92, 350, 1, 0);
    // Sharks press: the nearest defender hunts the carrier.
    place(world, 'sharks', 'DF', 4, 892, 322, -1, 0.2);
    place(world, 'sharks', 'DF', 5, 1010, 500, -1, 0);
    place(world, 'sharks', 'MF', 8, 760, 420, -1, 0);
    place(world, 'sharks', 'FW', 9, 700, 330, -1, 0);
    place(world, 'sharks', 'GK', 1, 1188, 330, -1, 0);
    world.controlledIndex = world.players.indexOf(carrier);
    return;
  }

  if (name === 'goal') {
    world.state = 'goal';
    world.stateT = 0.9;
    world.timeLeft = 47; // 00:47 — the goal that breaks the deadlock
    world.score = { foxes: 1, sharks: 0 };
    world.goalBanner = 'GOOOL! EMBER FOXES CETAK GOL!';
    world.crowd.excitement = 1;
    world.cheer = 1;
    world.shake = 5;
    world.lastGoalTeam = 'foxes';
    // The ball is in the right-hand net; the keeper is mid-dive, beaten.
    world.ball.owner = null;
    world.ball.shot = false;
    world.ball.x = PITCH.x + PITCH.w - 8;
    world.ball.y = 352;
    world.ball.z = 10;
    layTrail(world, 980, 300, PITCH.x + PITCH.w - 8, 352, 12);
    const gk = place(world, 'sharks', 'GK', 1, 1150, 330, -1, 0);
    gk.diving = true;
    gk.diveT = 0.4;
    gk.vx = 420;
    gk.vy = 180;
    place(world, 'sharks', 'DF', 4, 1060, 300, -1, 0);
    place(world, 'sharks', 'DF', 5, 1080, 470, -1, 0);
    const scorer = place(world, 'foxes', 'FW', 9, 1010, 330, 1, 0);
    scorer.celebrate = true;
    place(world, 'foxes', 'MF', 8, 880, 300, 1, 0).celebrate = true;
    place(world, 'foxes', 'DF', 4, 700, 210, 1, 0);
    place(world, 'foxes', 'DF', 5, 720, 500, 1, 0);
    place(world, 'foxes', 'GK', 1, 92, 360, 1, 0);
    spawnGoalConfetti(world, world.ball.x, world.ball.y);
    return;
  }

  if (name === 'fulltime') {
    world.state = 'fulltime';
    world.stateT = 1.5;
    world.timeLeft = 0;
    world.score = { foxes: 2, sharks: 1 };
    world.goalBanner = '';
    world.crowd.excitement = 0.85;
    world.cheer = 0.6;
    world.ball.owner = null;
    world.ball.x = 1060;
    world.ball.y = 520;
    // Foxes celebrate the win; Sharks stand beaten around the pitch.
    // Everyone stays clear of the FULL TIME panel (x 330..950, y 190..390).
    const fw = place(world, 'foxes', 'FW', 9, 1030, 300, 1, 0);
    fw.celebrate = true;
    place(world, 'foxes', 'MF', 8, 1080, 470, 1, 0).celebrate = true;
    place(world, 'foxes', 'DF', 4, 250, 300, 1, 0).celebrate = true;
    place(world, 'foxes', 'DF', 5, 250, 500, 1, 0);
    place(world, 'foxes', 'GK', 1, 100, 360, 1, 0);
    place(world, 'sharks', 'FW', 9, 1130, 540, -1, 0);
    place(world, 'sharks', 'MF', 8, 1140, 180, -1, 0);
    place(world, 'sharks', 'DF', 4, 1020, 220, -1, 0);
    place(world, 'sharks', 'DF', 5, 1040, 500, -1, 0);
    place(world, 'sharks', 'GK', 1, 1180, 360, -1, 0);
    return;
  }

  throw new Error(`unknown shot: ${name}`);
}
