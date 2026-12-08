// Sunset Strikers — main.js
// One job: boot the game, run the loop, and own the match states — title,
// playing, goal celebration, full time — plus the frozen screenshot mode
// (?shot=title|action|goal|fulltime) that renders one posed frame.

import { CANVAS_H, CANVAS_W, MATCH_SECONDS } from './config.js';
import { clearEdges, consumeClick, createInput, moveVector, wasPressed } from './input.js';
import { renderWorld } from './render.js';
import { setupShot } from './shots.js';
import { createWorld, formatClock, resetKickoff, updateWorld } from './world.js';
import {
  playCheer, playClick, playKick, playWhistle, toggleMute, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = shotName ? 7 : (Date.now() % 2147483647);
const world = createWorld(seed);
const input = createInput(canvas);

let lastTime = performance.now();
let animTime = 0;

function startMatch() {
  world.state = 'playing';
  world.stateT = 0;
  world.timeLeft = MATCH_SECONDS;
  world.score = { foxes: 0, sharks: 0 };
  resetKickoff(world, null);
  unlockAudio();
  playWhistle(2);
}

function restartMatch() {
  startMatch();
}

if (shotName) {
  // Screenshot mode: pose the scene, render exactly one frame, stop.
  setupShot(world, shotName);
  animTime = 1.2;
  renderWorld(ctx, world, animTime);
  document.title = `Sunset Strikers — ${shotName}`;
} else {
  requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  animTime += dt;

  const click = consumeClick(input);
  if (click) unlockAudio();

  if (wasPressed(input, 'mute')) {
    toggleMute();
  }

  if (world.state === 'title') {
    if (wasPressed(input, 'start') || click) {
      playClick();
      startMatch();
    }
  } else if (world.state === 'fulltime') {
    if (wasPressed(input, 'restart') || click) {
      playClick();
      restartMatch();
    }
  } else if (world.state === 'playing' || world.state === 'goal') {
    const move = moveVector(input);
    const controlled = world.players[world.controlledIndex];
    const drive = {
      mx: move.x,
      my: move.y,
      sprint: input.keys.has('sprint'),
      passDir: null,
      shoot: false,
      passTo: null,
    };
    if (wasPressed(input, 'pass') && controlled) {
      // Pass upfield in the direction of movement, or toward the goal.
      const dir = (move.x !== 0 || move.y !== 0)
        ? { x: move.x, y: move.y }
        : { x: controlled.team === 'foxes' ? 1 : -1, y: 0 };
      drive.passDir = dir;
    }
    if (wasPressed(input, 'shoot')) drive.shoot = true;
    if (click) drive.passTo = { x: click.x, y: click.y };

    const beforeScore = world.score.foxes + world.score.sharks;
    const beforeState = world.state;
    updateWorld(world, drive, dt);
    if (world.state === 'goal' && beforeState !== 'goal') {
      playCheer();
      playWhistle(1);
    }
    if (world.state === 'fulltime' && beforeState !== 'fulltime') {
      playWhistle(3);
    }
    if (world.score.foxes + world.score.sharks === beforeScore
      && (drive.passDir || drive.passTo || drive.shoot)) {
      playKick(drive.shoot ? 1 : 0.5);
    }
  }

  clearEdges(input);
  renderWorld(ctx, world, animTime);
  requestAnimationFrame(frame);
}

// Keep the tab title honest about the match for screen readers and tabs.
document.title = `Sunset Strikers — ${formatClock(world.timeLeft)}`;
