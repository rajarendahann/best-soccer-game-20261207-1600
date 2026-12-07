// Main entry point and game loop for Gelora Senja Soccer arcade game.

import { PITCH, drawPitch } from './pitch.js';
import { Ball } from './ball.js';
import { createTeams } from './players.js';
import { Rules } from './rules.js';
import { createInput } from './input.js';
import { renderHUD, renderChargeMeter, renderOverlays } from './render.js';
import { initAudio, playWhistle, playKick, playGoal, playClick, setAmbient } from './audio.js';
import { setupShot } from './shots.js';

const canvasElement = document.getElementById('game');
const canvasContext = canvasElement.getContext('2d');

function resizeGameCanvas() {
  canvasElement.width = window.innerWidth;
  canvasElement.height = window.innerHeight;
}
window.addEventListener('resize', resizeGameCanvas);
resizeGameCanvas();

const inputController = createInput(canvasElement);
const soccerBall = new Ball();
const matchTeams = createTeams();
const matchRules = new Rules();

let shotChargePower = 0;

// Parse URL query parameters for predefined automated screenshot setups (?shot=...)
const urlParams = new URLSearchParams(window.location.search);
const activeShotParam = urlParams.get('shot');
if (activeShotParam) {
  setupShot(activeShotParam, matchRules, soccerBall, matchTeams);
  if (matchRules.initialCharge) {
    shotChargePower = matchRules.initialCharge;
  }
  window.__shotReady = true;
}

let activePlayerIndex = 0;

// Initialize audio context and ambient sound on first user interaction
window.addEventListener('pointerdown', () => {
  initAudio();
  setAmbient(true);
  if (matchRules.state === 'kickoff') {
    playWhistle();
    matchRules.resumeKickoff();
  } else if (matchRules.state === 'fulltime') {
    playClick();
    matchRules.reset();
    soccerBall.reset();
    matchTeams.selatan.forEach(player => player.reset());
    matchTeams.utara.forEach(player => player.reset());
    playWhistle();
  }
}, { once: true });

function updateGameLogic() {
  if (matchRules.state === 'kickoff') {
    if (inputController.keys.Space || inputController.mouseDown) {
      playWhistle();
      matchRules.resumeKickoff();
      setAmbient(true);
    }
    return;
  }

  if (matchRules.state === 'goal') {
    if (inputController.keys.Space || inputController.mouseDown) {
      matchRules.state = 'playing';
      soccerBall.reset();
      matchTeams.selatan.forEach(player => player.reset());
      matchTeams.utara.forEach(player => player.reset());
    }
    return;
  }

  if (matchRules.state === 'fulltime') {
    if (inputController.keys.Space || inputController.mouseDown) {
      matchRules.reset();
      soccerBall.reset();
      matchTeams.selatan.forEach(player => player.reset());
      matchTeams.utara.forEach(player => player.reset());
      playWhistle();
    }
    return;
  }

  matchRules.update(1);

  // Auto-switch: Find closest Selatan field player to ball
  let minimumDistance = Infinity;
  let closestPlayerIdx = 0;
  for (let i = 1; i < matchTeams.selatan.length; i++) {
    const distance = Math.hypot(matchTeams.selatan[i].x - soccerBall.x, matchTeams.selatan[i].y - soccerBall.y);
    if (distance < minimumDistance) {
      minimumDistance = distance;
      closestPlayerIdx = i;
    }
  }
  activePlayerIndex = closestPlayerIdx;

  if (inputController.spacePressed || inputController.mouseDown) {
    shotChargePower = Math.min(25, shotChargePower + 0.5);
  } else if (shotChargePower > 0) {
    const controlledPlayer = matchTeams.selatan[activePlayerIndex];
    const distanceToBall = Math.hypot(controlledPlayer.x - soccerBall.x, controlledPlayer.y - soccerBall.y);
    if (distanceToBall < controlledPlayer.radius + soccerBall.radius + 15) {
      playKick();
      const goalTargetX = PITCH.x + PITCH.width;
      const goalTargetY = PITCH.y + PITCH.height / 2;
      const shotAngle = Math.atan2(goalTargetY - soccerBall.y, goalTargetX - soccerBall.x);
      soccerBall.vx = Math.cos(shotAngle) * shotChargePower;
      soccerBall.vy = Math.sin(shotAngle) * shotChargePower;
      soccerBall.z = Math.min(15, shotChargePower * 0.6); // launch ball into air on powerful shot
    }
    shotChargePower = 0;
  }

  soccerBall.update();

  const scoredTeamResult = soccerBall.isScored();
  if (scoredTeamResult) {
    playGoal();
    matchRules.scoreGoal(scoredTeamResult === 'utara' ? 'utara' : 'selatan');
  }

  matchTeams.selatan.forEach((player, idx) => {
    const isCurrentlyControlled = (idx === activePlayerIndex);
    player.update(soccerBall, inputController, isCurrentlyControlled, shotChargePower, (powerVal) => {
      playKick();
      const goalTargetX = PITCH.x + PITCH.width;
      const goalTargetY = PITCH.y + PITCH.height / 2;
      const shotAngle = Math.atan2(goalTargetY - soccerBall.y, goalTargetX - soccerBall.x);
      soccerBall.vx = Math.cos(shotAngle) * powerVal;
      soccerBall.vy = Math.sin(shotAngle) * powerVal;
      soccerBall.z = Math.min(15, powerVal * 0.6);
    });

    const distToPlayer = Math.hypot(player.x - soccerBall.x, player.y - soccerBall.y);
    if (distToPlayer < player.radius + soccerBall.radius) {
      playKick();
      const collisionAngle = Math.atan2(soccerBall.y - player.y, soccerBall.x - player.x);
      const pushForce = player.tackling ? 8 : 4;
      soccerBall.vx = Math.cos(collisionAngle) * pushForce + player.vx * 0.5;
      soccerBall.vy = Math.sin(collisionAngle) * pushForce + player.vy * 0.5;
    }
  });

  matchTeams.utara.forEach((player) => {
    player.update(soccerBall, inputController, false, 0, null);

    const distToPlayer = Math.hypot(player.x - soccerBall.x, player.y - soccerBall.y);
    if (distToPlayer < player.radius + soccerBall.radius) {
      playKick();
      const collisionAngle = Math.atan2(soccerBall.y - player.y, soccerBall.x - player.x);
      soccerBall.vx = Math.cos(collisionAngle) * 4 + player.vx * 0.5;
      soccerBall.vy = Math.sin(collisionAngle) * 4 + player.vy * 0.5;
    }
  });
}

function renderGame() {
  canvasContext.clearRect(0, 0, canvasElement.width, canvasElement.height);

  canvasContext.save();
  const renderScale = Math.min(canvasElement.width / (PITCH.width + 100), canvasElement.height / (PITCH.height + 100));
  canvasContext.translate((canvasElement.width - (PITCH.width + 100) * renderScale) / 2, (canvasElement.height - (PITCH.height + 100) * renderScale) / 2);
  canvasContext.scale(renderScale, renderScale);

  canvasContext.translate(50, 50);

  drawPitch(canvasContext, matchRules.matchMinute / 90, matchRules.state === 'goal');
  soccerBall.draw(canvasContext);

  matchTeams.selatan.forEach((player, idx) => {
    player.draw(canvasContext, idx === activePlayerIndex);
    if (idx === activePlayerIndex) {
      renderChargeMeter(canvasContext, player, shotChargePower);
    }
  });

  matchTeams.utara.forEach((player) => {
    player.draw(canvasContext, false);
  });

  canvasContext.restore();

  renderHUD(canvasContext, matchRules, canvasElement.width);
  renderOverlays(canvasContext, matchRules, canvasElement.width, canvasElement.height);
}

function gameLoop() {
  updateGameLogic();
  renderGame();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
