// players.js - Player objects, movement control, AI logic, goalkeeper tracking, formations, and slide-tackle dust effects.

import { PITCH } from './pitch.js';
import { playKick, playWhistle } from './audio.js';

export class Player {
  constructor(team, number, isGK, homeX, homeY) {
    this.team = team; // 'selatan' or 'utara'
    this.number = number; // 1 to 5 (1 is goalkeeper)
    this.isGK = isGK;
    this.homeX = homeX;
    this.homeY = homeY;
    this.x = homeX;
    this.y = homeY;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.speed = isGK ? 2.2 : 3.2;
    this.tackling = false;
    this.tackleCooldown = 0;
    this.stunned = 0;
  }

  reset() {
    this.x = this.homeX;
    this.y = this.homeY;
    this.vx = 0;
    this.vy = 0;
    this.tackling = false;
    this.tackleCooldown = 0;
    this.stunned = 0;
  }

  update(ball, input, isControlled, chargePower, onShoot) {
    if (this.stunned > 0) {
      this.stunned--;
      return;
    }

    if (this.tackleCooldown > 0) {
      this.tackleCooldown--;
    }

    const pitch = PITCH;

    if (this.team === 'selatan' && isControlled) {
      // Human control logic for active Selatan player
      let moveDirX = 0;
      let moveDirY = 0;
      if (input.keys.KeyW || input.keys.ArrowUp) moveDirY -= 1;
      if (input.keys.KeyS || input.keys.ArrowDown) moveDirY += 1;
      if (input.keys.KeyA || input.keys.ArrowLeft) moveDirX -= 1;
      if (input.keys.KeyD || input.keys.ArrowRight) moveDirX += 1;

      // Mouse click movement navigation support
      if (input.mouseDown && input.mouseX && input.mouseY) {
        const mouseDeltaX = input.mouseX - this.x;
        const mouseDeltaY = input.mouseY - this.y;
        const mouseDistance = Math.hypot(mouseDeltaX, mouseDeltaY);
        if (mouseDistance > 10) {
          moveDirX = mouseDeltaX / mouseDistance;
          moveDirY = mouseDeltaY / mouseDistance;
        }
      }

      if (moveDirX !== 0 && moveDirY !== 0) {
        const magnitude = Math.hypot(moveDirX, moveDirY);
        moveDirX /= magnitude;
        moveDirY /= magnitude;
      }

      // Slide tackle trigger
      if ((input.keys.ShiftLeft || input.keys.ShiftRight) && !this.tackling && this.tackleCooldown === 0) {
        this.tackling = true;
        this.tackleCooldown = 60;
        const tackleLen = Math.hypot(moveDirX, moveDirY);
        if (tackleLen > 0) {
          this.vx = (moveDirX / tackleLen) * 9;
          this.vy = (moveDirY / tackleLen) * 9;
        } else {
          this.vx = 7; // default forward lunge towards opposing goal
          this.vy = 0;
        }
      }

      if (this.tackling) {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.88;
        this.vy *= 0.88;
        if (Math.hypot(this.vx, this.vy) < 0.5) {
          this.tackling = false;
        }
      } else {
        const activeSpeed = this.speed;
        this.vx = moveDirX * activeSpeed;
        this.vy = moveDirY * activeSpeed;
        this.x += this.vx;
        this.y += this.vy;
      }

    } else {
      // Autonomous AI behavior for teammates and opponents
      if (this.isGK) {
        // Goalkeeper tracks ball vertically along the goal line
        const goalTargetX = this.team === 'selatan' ? pitch.x + 25 : pitch.x + pitch.width - 25;
        const goalTargetY = Math.max(pitch.y + 220, Math.min(pitch.y + pitch.height - 220, ball.y));
        this.x += (goalTargetX - this.x) * 0.08;
        this.y += (goalTargetY - this.y) * 0.08;
      } else {
        // Field AI: pursue ball loosely while anchoring to home formation offset
        const targetAnchorX = (ball.x + this.homeX * 2) / 3;
        const targetAnchorY = (ball.y + this.homeY * 2) / 3;
        const diffX = targetAnchorX - this.x;
        const diffY = targetAnchorY - this.y;
        const distanceToAnchor = Math.hypot(diffX, diffY);
        if (distanceToAnchor > 5) {
          const aiSpeed = this.speed * 0.85;
          this.x += (diffX / distanceToAnchor) * aiSpeed;
          this.y += (diffY / distanceToAnchor) * aiSpeed;
        }
      }
    }

    // Keep player within pitch boundaries
    this.x = Math.max(pitch.x + this.radius, Math.min(pitch.x + pitch.width - this.radius, this.x));
    this.y = Math.max(pitch.y + this.radius, Math.min(pitch.y + pitch.height - this.radius, this.y));
  }

  draw(ctx, isControlled) {
    // Slide tackle dust puff visual effect (rendered behind player)
    if (this.tackling) {
      ctx.fillStyle = 'rgba(235, 235, 235, 0.55)';
      ctx.beginPath();
      ctx.arc(this.x - this.vx * 3, this.y - this.vy * 3, this.radius * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200, 200, 200, 0.35)';
      ctx.beginPath();
      ctx.arc(this.x - this.vx * 6, this.y - this.vy * 6, this.radius * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.arc(this.x + 2, this.y + 5, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Kit color themes: Selatan = Red/White (#d32f2f), Utara = Blue (#1976d2)
    const primaryKitColor = this.team === 'selatan' ? '#d32f2f' : '#1976d2';
    const accentKitColor = this.team === 'selatan' ? '#ffffff' : '#ffeb3b';

    // Player body circle
    ctx.fillStyle = primaryKitColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Jersey collar / border accent
    ctx.strokeStyle = accentKitColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Kit number label
    ctx.fillStyle = accentKitColor;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.number, this.x, this.y);

    // Highlight indicator ring for currently active controlled player
    if (this.team === 'selatan' && isControlled) {
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function createTeams() {
  const pitch = PITCH;
  const centerX = pitch.x + pitch.width / 2;
  const centerY = pitch.y + pitch.height / 2;

  // Selatan FC (Red/White kit) - attacking right side
  const selatan = [
    new Player('selatan', 1, true, pitch.x + 30, centerY), // Goalkeeper
    new Player('selatan', 2, false, centerX - 220, centerY - 120), // Defender
    new Player('selatan', 3, false, centerX - 220, centerY + 120), // Defender
    new Player('selatan', 4, false, centerX - 120, centerY), // Midfielder
    new Player('selatan', 5, false, centerX - 60, centerY - 80), // Forward
  ];

  // Utara United (Blue kit) - attacking left side
  const utara = [
    new Player('utara', 1, true, pitch.x + pitch.width - 30, centerY), // Goalkeeper
    new Player('utara', 2, false, centerX + 220, centerY - 120), // Defender
    new Player('utara', 3, false, centerX + 220, centerY + 120), // Defender
    new Player('utara', 4, false, centerX + 120, centerY), // Midfielder
    new Player('utara', 5, false, centerX + 60, centerY + 80), // Forward
  ];

  return { selatan, utara };
}
