// Sunset Strikers — render.js
// One job: draw the whole match on the canvas — sunset pitch, stands and
// crowd, players, ball, scoreboard, banners — from the world state alone.

import {
  BALL_R, CANVAS_H, CANVAS_W, COLORS, FOXES, GOAL_DEPTH, GOAL_HALF,
  PITCH, PLAYER_R, SHARKS,
} from './config.js';
import { clamp } from './random.js';
import { formatClock } from './world.js';

const CENTER_X = PITCH.x + PITCH.w / 2;
const CENTER_Y = PITCH.y + PITCH.h / 2;
const LEFT_GOAL_X = PITCH.x;
const RIGHT_GOAL_X = PITCH.x + PITCH.w;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyAndStands(ctx, world, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.28, COLORS.skyMid);
  sky.addColorStop(0.55, COLORS.skyLow);
  sky.addColorStop(0.75, COLORS.horizon);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // A low sun sinking behind the far stand.
  const sun = ctx.createRadialGradient(1020, 66, 6, 1020, 66, 90);
  sun.addColorStop(0, 'rgba(255, 217, 138, 0.95)');
  sun.addColorStop(0.5, 'rgba(255, 150, 80, 0.45)');
  sun.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(900, 0, 240, 180);
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(1020, 62, 26, 0, Math.PI * 2);
  ctx.fill();

  // Stands: dark bands top and bottom, edged in purple.
  ctx.fillStyle = COLORS.stand;
  ctx.fillRect(0, 0, CANVAS_W, 72);
  ctx.fillRect(0, CANVAS_H - 72, CANVAS_W, 72);
  ctx.fillStyle = COLORS.standEdge;
  ctx.fillRect(0, 70, CANVAS_W, 3);
  ctx.fillRect(0, CANVAS_H - 73, CANVAS_W, 3);

  // The crowd: dots that bounce when the excitement rises.
  const excitement = world.crowd.excitement;
  for (const dot of world.crowd.dots) {
    const jump = excitement > 0.05
      ? -Math.abs(Math.sin(time * 5 + dot.phase)) * 12 * excitement
      : 0;
    ctx.fillStyle = dot.color;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(dot.x, dot.baseY + jump, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPitch(ctx) {
  // Warm sunset turf with mowing stripes, not flat generic green.
  const turf = ctx.createLinearGradient(PITCH.x, PITCH.y, PITCH.x, PITCH.y + PITCH.h);
  turf.addColorStop(0, COLORS.pitchA);
  turf.addColorStop(1, COLORS.pitchB);
  ctx.fillStyle = turf;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  const stripeW = PITCH.w / 10;
  for (let i = 0; i < 10; i += 2) {
    ctx.fillRect(PITCH.x + i * stripeW, PITCH.y, stripeW, PITCH.h);
  }

  ctx.strokeStyle = COLORS.pitchLine;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);

  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(CENTER_X, PITCH.y);
  ctx.lineTo(CENTER_X, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.pitchLine;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes, six-yard boxes and spots, both ends.
  for (const side of [-1, 1]) {
    const gx = side === -1 ? LEFT_GOAL_X : RIGHT_GOAL_X;
    const bx = side === -1 ? gx : gx - 150;
    ctx.strokeRect(bx, CENTER_Y - 130, 150, 260);
    const sx = side === -1 ? gx : gx - 64;
    ctx.strokeRect(sx, CENTER_Y - 74, 64, 148);
    ctx.beginPath();
    ctx.arc(gx + side * 104, CENTER_Y, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    ctx.beginPath();
    ctx.arc(gx, PITCH.y, 18, 0, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx, PITCH.y + PITCH.h, 18, -Math.PI / 2, 0);
    ctx.stroke();
  }
}

function drawGoal(ctx, side) {
  const gx = side === -1 ? LEFT_GOAL_X : RIGHT_GOAL_X;
  const x0 = side === -1 ? gx - GOAL_DEPTH : gx;
  const y0 = CENTER_Y - GOAL_HALF;
  // Net, drawn as a pale grid so the ball reads inside it.
  ctx.fillStyle = 'rgba(255, 248, 236, 0.16)';
  ctx.fillRect(x0, y0, GOAL_DEPTH, GOAL_HALF * 2);
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.75)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x0 + (i * GOAL_DEPTH) / 4, y0);
    ctx.lineTo(x0 + (i * GOAL_DEPTH) / 4, y0 + GOAL_HALF * 2);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x0, y0 + (i * GOAL_HALF * 2) / 6);
    ctx.lineTo(x0 + GOAL_DEPTH, y0 + (i * GOAL_HALF * 2) / 6);
    ctx.stroke();
  }
  // Posts and crossbar, thick white.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(gx, y0);
  ctx.lineTo(gx, y0 + GOAL_HALF * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx, y0);
  ctx.lineTo(x0 + (side === -1 ? 0 : GOAL_DEPTH), y0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx, y0 + GOAL_HALF * 2);
  ctx.lineTo(x0 + (side === -1 ? 0 : GOAL_DEPTH), y0 + GOAL_HALF * 2);
  ctx.stroke();
}

function drawBall(ctx, world) {
  const ball = world.ball;
  // Trail: the pass that travels, drawn fading behind the ball.
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const alpha = (i / ball.trail.length) * 0.35;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, BALL_R * (0.4 + 0.6 * (i / ball.trail.length)), 0, Math.PI * 2);
    ctx.fill();
  }
  // Ground shadow: it shrinks and fades as the shot rises.
  const heightFactor = clamp(1 - ball.z / 260, 0.35, 1);
  ctx.fillStyle = `rgba(20, 8, 30, ${0.35 * heightFactor})`;
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 8, BALL_R * 1.3 * heightFactor, BALL_R * 0.55 * heightFactor, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball itself, lifted by its height above the ground.
  const by = ball.y - ball.z;
  ctx.fillStyle = COLORS.ball;
  ctx.strokeStyle = COLORS.ballPatch;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ball.x, by, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.ballPatch;
  ctx.beginPath();
  ctx.arc(ball.x - 2, by - 1, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 5, by + 4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - 5, by + 5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, world, p, isControlled, time) {
  const team = p.team === 'foxes' ? FOXES : SHARKS;
  const jump = p.celebrate ? -Math.abs(Math.sin(time * 7 + p.jumpPhase)) * 14 : 0;
  const y = p.y + jump;
  // Shadow.
  ctx.fillStyle = 'rgba(20, 8, 30, 0.3)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 12, PLAYER_R * 1.05, PLAYER_R * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Controlled-player ring, so the eye always finds its own player.
  if (isControlled) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, y, PLAYER_R + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(p.x, y - PLAYER_R - 16);
    ctx.lineTo(p.x - 7, y - PLAYER_R - 26);
    ctx.lineTo(p.x + 7, y - PLAYER_R - 26);
    ctx.closePath();
    ctx.fill();
  }
  // Body: team colour, dark ring, shirt number.
  ctx.fillStyle = team.color;
  ctx.strokeStyle = team.dark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, y, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Facing tick: where the player is looking.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x, y);
  ctx.lineTo(p.x + p.faceX * (PLAYER_R + 5), y + p.faceY * (PLAYER_R + 5));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, y + 0.5);
  // Diving keeper leans hard toward the dive.
  if (p.diving) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, y);
    ctx.lineTo(p.x + p.vx * 0.06, y + p.vy * 0.06);
    ctx.stroke();
  }
  // Stamina bar under the controlled player only — readable, not clutter.
  if (isControlled) {
    const w = 44;
    const pct = clamp(p.stamina / 100, 0, 1);
    ctx.fillStyle = 'rgba(10, 5, 20, 0.65)';
    roundRect(ctx, p.x - w / 2, y + PLAYER_R + 8, w, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 0.35 ? '#7dff8a' : '#ff5e5e';
    roundRect(ctx, p.x - w / 2, y + PLAYER_R + 8, w * pct, 6, 3);
    ctx.fill();
  }
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    const alpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.z - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
}

function drawScoreboard(ctx, world) {
  const w = 460;
  const h = 58;
  const x = (CANVAS_W - w) / 2;
  const y = 6;
  ctx.fillStyle = 'rgba(23, 16, 42, 0.92)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.boardEdge;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(FOXES.name, x + 148, y + 21);
  ctx.textAlign = 'left';
  ctx.fillText(SHARKS.name, x + w - 148, y + 21);

  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${world.score.foxes}  -  ${world.score.sharks}`, x + w / 2, y + 22);

  // Kit dots: orange vs teal, so the scoreboard reads even shrunk small.
  ctx.fillStyle = FOXES.color;
  ctx.beginPath();
  ctx.arc(x + 162, y + 21, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHARKS.color;
  ctx.beginPath();
  ctx.arc(x + w - 162, y + 21, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(
    `${formatClock(world.timeLeft)}  •  LAPANGAN SENJA  •  5v5`,
    x + w / 2, y + 46,
  );
}

function drawCheerMeter(ctx, world) {
  const x = 60;
  const y = CANVAS_H - 58;
  const w = 240;
  const h = 40;
  ctx.fillStyle = 'rgba(23, 16, 42, 0.85)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SORAK PENONTON', x + 12, y + 12);
  const pct = clamp(world.crowd.excitement, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x + 12, y + 24, w - 24, 8, 4);
  ctx.fill();
  const grad = ctx.createLinearGradient(x + 12, 0, x + w - 12, 0);
  grad.addColorStop(0, '#ffb347');
  grad.addColorStop(1, '#ff5e7a');
  ctx.fillStyle = grad;
  roundRect(ctx, x + 12, y + 24, (w - 24) * pct, 8, 4);
  ctx.fill();
}

function drawHints(ctx, world) {
  ctx.fillStyle = 'rgba(23, 16, 42, 0.85)';
  roundRect(ctx, CANVAS_W - 480, CANVAS_H - 58, 420, 40, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const controlled = world.players[world.controlledIndex];
  const stamina = controlled ? Math.round(controlled.stamina) : 100;
  ctx.fillText(
    `WASD gerak  •  SPACE umpan  •  X tembak  •  SHIFT sprint  •  stamina ${stamina}%`,
    CANVAS_W - 270, CANVAS_H - 38,
  );
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 8, 34, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('SUNSET STRIKERS', CANVAS_W / 2, 250);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('LAPANGAN SENJA  •  EMBER FOXES vs TIDE SHARKS', CANVAS_W / 2, 316);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('Street soccer 5 lawan 5 di bawah langit senja — umpan, pressing, tembak, dan jaga stamina.', CANVAS_W / 2, 352);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(world.stateT * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('TEKAN ENTER ATAU KLIK UNTUK MULAI', CANVAS_W / 2, 420);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '16px sans-serif';
  ctx.fillText('Pertandingan 2 menit — gol terbanyak menang. Klik di lapangan untuk mengumpan ke arah itu.', CANVAS_W / 2, 458);
}

function drawGoalBanner(ctx, world) {
  const t = clamp(world.stateT / 0.35, 0, 1);
  const w = 640 * t;
  const h = 84;
  const x = (CANVAS_W - w) / 2;
  const y = 150;
  ctx.fillStyle = 'rgba(255, 122, 26, 0.95)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  if (t > 0.6) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOOOL!', CANVAS_W / 2, y + h / 2);
  }
}

function drawFullTime(ctx, world) {
  ctx.fillStyle = 'rgba(20, 8, 34, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 620;
  const h = 200;
  const x = (CANVAS_W - w) / 2;
  const y = 190;
  ctx.fillStyle = 'rgba(23, 16, 42, 0.96)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.boardEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('FULL TIME', CANVAS_W / 2, y + 48);
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(
    `${FOXES.short}  ${world.score.foxes}  -  ${world.score.sharks}  ${SHARKS.short}`,
    CANVAS_W / 2, y + 106,
  );
  const winner = world.score.foxes === world.score.sharks
    ? 'HASIL IMBANG — SERI DI LAPANGAN SENJA!'
    : world.score.foxes > world.score.sharks
      ? 'EMBER FOXES MENANG DI LAPANGAN SENJA!'
      : 'TIDE SHARKS MENANG DI LAPANGAN SENJA!';
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(winner, CANVAS_W / 2, y + 146);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(world.stateT * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('TEKAN R UNTUK MAIN LAGI', CANVAS_W / 2, y + 176);
  ctx.globalAlpha = 1;
}

// Draw one frame. `time` is a monotonically increasing clock in seconds,
// used only for crowd bounce and blinking — never for game logic.
export function renderWorld(ctx, world, time) {
  ctx.save();
  if (world.shake > 0.2) {
    const s = world.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSkyAndStands(ctx, world, time);
  drawPitch(ctx);
  drawGoal(ctx, -1);
  drawGoal(ctx, 1);
  // Players sorted by y so nearer ones draw on top.
  const order = [...world.players].sort((a, b) => a.y - b.y);
  for (const p of order) {
    const isControlled = world.players.indexOf(p) === world.controlledIndex
      && world.state === 'playing';
    drawPlayer(ctx, world, p, isControlled, time);
  }
  drawBall(ctx, world);
  drawParticles(ctx, world);
  drawScoreboard(ctx, world);
  drawCheerMeter(ctx, world);
  if (world.state === 'playing' || world.state === 'goal') drawHints(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'goal') drawGoalBanner(ctx, world);
  if (world.state === 'fulltime') drawFullTime(ctx, world);
  ctx.restore();
}
