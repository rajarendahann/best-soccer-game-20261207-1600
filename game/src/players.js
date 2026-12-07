// players.js - player objects, control, AI, goalkeepers, formations, and slide-tackle dust puff

import { PITCH } from './pitch.js';
import { playKick, playWhistle } from './audio.js';

export class Player {
  constructor(team, number, isGK, homeX, homeY) {
    this.team = team; // 'selatan' or 'utara'
    this.number = number; // 1 to 5 (1 is GK)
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

    if (this.tackleCooldown > 0) this.tackleCooldown--;

    const p = PITCH;

    if (this.team === 'selatan' && isControlled) {
      // Human control for Selatan controlled player
      let dx = 0;
      let dy = 0;
      if (input.keys.KeyW || input.keys.ArrowUp) dy -= 1;
      if (input.keys.KeyS || input.keys.ArrowDown) dy += 1;
      if (input.keys.KeyA || input.keys.ArrowLeft) dx -= 1;
      if (input.keys.KeyD || input.keys.ArrowRight) dx += 1;

      // Mouse click movement support
      if (input.mouseDown && input.mouseX && input.mouseY) {
        const mdx = input.mouseX - this.x;
        const mdy = input.mouseY - this.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist > 10) {
          dx = mdx / mdist;
          dy = mdy / mdist;
        }
      }

      if (dx !== 0 && dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
      }

      // Slide tackle
      if ((input.keys.ShiftLeft || input.keys.ShiftRight) && !this.tackling && this.tackleCooldown === 0) {
        this.tackling = true;
        this.tackleCooldown = 60;
        const tLen = Math.hypot(dx, dy);
        if (tLen > 0) {
          this.vx = (dx / tLen) * 9;
          this.vy = (dy / tLen) * 9;
        } else {
          this.vx = 7; // forward lunge towards opponent goal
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
        const currentSpeed = this.speed;
        this.vx = dx * currentSpeed;
        this.vy = dy * currentSpeed;
        this.x += this.vx;
        this.y += this.vy;
      }

    } else {
      // AI behavior for teammates and opponents
      if (this.isGK) {
        // Goalkeeper tracks ball y on goal line
        const targetX = this.team === 'selatan' ? p.x + 25 : p.x + p.width - 25;
        const targetY = Math.max(p.y + 220, Math.min(p.y + p.height - 220, ball.y));
        this.x += (targetX - this.x) * 0.08;
        this.y += (targetY - this.y) * 0.08;
      } else {
        // Field AI: chase ball loosely while holding formation offset
        const targetX = (ball.x + this.homeX * 2) / 3;
        const targetY = (ball.y + this.homeY * 2) / 3;
        const adx = targetX - this.x;
        const ady = targetY - this.y;
        const dist = Math.hypot(adx, ady);
        if (dist > 5) {
          const spd = this.speed * 0.85;
          this.x += (adx / dist) * spd;
          this.y += (ady / dist) * spd;
        }
      }
    }

    // Keep within pitch bounds
    this.x = Math.max(p.x + this.radius, Math.min(p.x + p.width - this.radius, this.x));
    this.y = Math.max(p.y + this.radius, Math.min(p.y + p.height - this.radius, this.y));
  }

  draw(ctx, isControlled) {
    // Slide tackle dust puff effect (drawn behind player)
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

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.arc(this.x + 2, this.y + 5, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Kit colors: Selatan = Red/White (#d32f2f), Utara = Blue (#1976d2)
    const baseColor = this.team === 'selatan' ? '#d32f2f' : '#1976d2';
    const accentColor = this.team === 'selatan' ? '#ffffff' : '#ffeb3b';

    // Body circle
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Jersey collar / accent
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Kit number
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.number, this.x, this.y);

    // Indicator ring for controlled player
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
  const p = PITCH;
  const midX = p.x + p.width / 2;
  const midY = p.y + p.height / 2;

  // Selatan FC (Red/White) - attacking right
  const selatan = [
    new Player('selatan', 1, true, p.x + 30, midY), // GK
    new Player('selatan', 2, false, midX - 220, midY - 120), // DF
    new Player('selatan', 3, false, midX - 220, midY + 120), // DF
    new Player('selatan', 4, false, midX - 120, midY), // MF
    new Player('selatan', 5, false, midX - 60, midY - 80), // FW
  ];

  // Utara United (Blue) - attacking left
  const utara = [
    new Player('utara', 1, true, p.x + p.width - 30, midY), // GK
    new Player('utara', 2, false, midX + 220, midY - 120), // DF
    new Player('utara', 3, false, midX + 220, midY + 120), // DF
    new Player('utara', 4, false, midX + 120, midY), // MF
    new Player('utara', 5, false, midX + 60, midY + 80), // FW
  ];

  return { selatan, utara };
}
