// main.js - boot + main game loop for Gelora Senja Soccer

import { PITCH, drawPitch } from './pitch.js';
import { Ball } from './ball.js';
import { createTeams } from './players.js';
import { Rules } from './rules.js';
import { createInput } from './input.js';
import { renderHUD, renderChargeMeter, renderOverlays } from './render.js';
import { initAudio, playWhistle, playKick, playGoal, playClick, setAmbient } from './audio.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const input = createInput(canvas);
const ball = new Ball();
const teams = createTeams();
const rules = new Rules();

let chargePower = 0;

// Check URL query for screenshots (?shot=1-kickoff, etc.)
const urlParams = new URLSearchParams(window.location.search);
const shotParam = urlParams.get('shot');
if (shotParam) {
  setupShot(shotParam, rules, ball, teams);
  if (rules.initialCharge) {
    chargePower = rules.initialCharge;
  }
  window.__shotReady = true;
}

let controlledIndex = 0;

// Enable ambient crowd sound on first user interaction
window.addEventListener('pointerdown', () => {
  initAudio();
  setAmbient(true);
  if (rules.state === 'kickoff') {
    playWhistle();
    rules.resumeKickoff();
  } else if (rules.state === 'fulltime') {
    playClick();
    rules.reset();
    ball.reset();
    teams.selatan.forEach(t => t.reset());
    teams.utara.forEach(t => t.reset());
    playWhistle();
  }
}, { once: true });

function update() {
  if (rules.state === 'kickoff') {
    if (input.keys.Space || input.mouseDown) {
      playWhistle();
      rules.resumeKickoff();
      setAmbient(true);
    }
    return;
  }

  if (rules.state === 'goal') {
    if (input.keys.Space || input.mouseDown) {
      rules.state = 'playing';
      ball.reset();
      teams.selatan.forEach(t => t.reset());
      teams.utara.forEach(t => t.reset());
    }
    return;
  }

  if (rules.state === 'fulltime') {
    if (input.keys.Space || input.mouseDown) {
      rules.reset();
      ball.reset();
      teams.selatan.forEach(t => t.reset());
      teams.utara.forEach(t => t.reset());
      playWhistle();
    }
    return;
  }

  rules.update(1);

  // Auto-switch: Find closest Selatan field player to ball
  let minDist = Infinity;
  let closestIdx = 0;
  for (let i = 1; i < teams.selatan.length; i++) {
    const dist = Math.hypot(teams.selatan[i].x - ball.x, teams.selatan[i].y - ball.y);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = i;
    }
  }
  controlledIndex = closestIdx;

  if (input.spacePressed || input.mouseDown) {
    chargePower = Math.min(25, chargePower + 0.5);
  } else if (chargePower > 0) {
    const p = teams.selatan[controlledIndex];
    const distToBall = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (distToBall < p.radius + ball.radius + 15) {
      playKick();
      const targetX = PITCH.x + PITCH.width;
      const targetY = PITCH.y + PITCH.height / 2;
      const angle = Math.atan2(targetY - ball.y, targetX - ball.x);
      ball.vx = Math.cos(angle) * chargePower;
      ball.vy = Math.sin(angle) * chargePower;
      ball.z = Math.min(15, chargePower * 0.6); // launch ball into air on hard shot
    }
    chargePower = 0;
  }

  ball.update();

  const scoredTeam = ball.isScored();
  if (scoredTeam) {
    playGoal();
    rules.scoreGoal(scoredTeam === 'utara' ? 'utara' : 'selatan');
  }

  teams.selatan.forEach((player, idx) => {
    const isCtrl = (idx === controlledIndex);
    player.update(ball, input, isCtrl, chargePower, (pow) => {
      playKick();
      const targetX = PITCH.x + PITCH.width;
      const targetY = PITCH.y + PITCH.height / 2;
      const angle = Math.atan2(targetY - ball.y, targetX - ball.x);
      ball.vx = Math.cos(angle) * pow;
      ball.vy = Math.sin(angle) * pow;
      ball.z = Math.min(15, pow * 0.6);
    });

    const dist = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (dist < player.radius + ball.radius) {
      playKick();
      const angle = Math.atan2(ball.y - player.y, ball.x - player.x);
      const push = player.tackling ? 8 : 4;
      ball.vx = Math.cos(angle) * push + player.vx * 0.5;
      ball.vy = Math.sin(angle) * push + player.vy * 0.5;
    }
  });

  teams.utara.forEach((player) => {
    player.update(ball, input, false, 0, null);

    const dist = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (dist < player.radius + ball.radius) {
      playKick();
      const angle = Math.atan2(ball.y - player.y, ball.x - player.x);
      ball.vx = Math.cos(angle) * 4 + player.vx * 0.5;
      ball.vy = Math.sin(angle) * 4 + player.vy * 0.5;
    }
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  const scale = Math.min(canvas.width / (PITCH.width + 100), canvas.height / (PITCH.height + 100));
  ctx.translate((canvas.width - (PITCH.width + 100) * scale) / 2, (canvas.height - (PITCH.height + 100) * scale) / 2);
  ctx.scale(scale, scale);

  ctx.translate(50, 50);

  drawPitch(ctx, rules.matchMinute / 90, rules.state === 'goal');
  ball.draw(ctx);

  teams.selatan.forEach((player, idx) => {
    player.draw(ctx, idx === controlledIndex);
    if (idx === controlledIndex) {
      renderChargeMeter(ctx, player, chargePower);
    }
  });

  teams.utara.forEach((player) => {
    player.draw(ctx, false);
  });

  ctx.restore();

  renderHUD(ctx, rules, canvas.width);
  renderOverlays(ctx, rules, canvas.width, canvas.height);
}

function loop() {
  update();
  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
