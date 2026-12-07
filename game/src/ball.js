// ball.js - ball physics, friction, bouncing, shadow offset by height, and speed trail

import { PITCH } from './pitch.js';

export class Ball {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PITCH.x + PITCH.width / 2;
    this.y = PITCH.y + PITCH.height / 2;
    this.z = 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = 9;
    this.friction = 0.985;
    this.trail = [];
  }

  update() {
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 2.5) {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 6) {
        this.trail.shift();
      }
    } else {
      if (this.trail.length > 0) this.trail.shift();
    }

    this.x += this.vx;
    this.y += this.vy;

    if (this.z > 0) {
      this.z -= 0.8;
      if (this.z < 0) this.z = 0;
    }

    this.vx *= this.friction;
    this.vy *= this.friction;

    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    if (Math.abs(this.vy) < 0.05) this.vy = 0;

    const p = PITCH;
    const goalY = p.y + (p.height - p.goalWidth) / 2;

    // Top touchline
    if (this.y - this.radius <= p.y) {
      this.y = p.y + this.radius;
      this.vy *= -0.7;
    }
    // Bottom touchline
    if (this.y + this.radius >= p.y + p.height) {
      this.y = p.y + p.height - this.radius;
      this.vy *= -0.7;
    }

    // Left and Right bounds (with goal check)
    if (this.x - this.radius <= p.x) {
      if (this.y >= goalY && this.y <= goalY + p.goalWidth) {
        if (this.x < p.x - p.goalDepth + 5) {
          this.vx = 0;
          this.vy = 0;
          this.z = 0;
          this.x = p.x - p.goalDepth + 5;
        }
      } else {
        if (this.y < goalY) {
          if (Math.abs(this.y - goalY) < 10) {
            this.y = goalY - 10;
            this.vy *= -0.8;
          }
        } else if (this.y > goalY + p.goalWidth) {
          if (Math.abs(this.y - (goalY + p.goalWidth)) < 10) {
            this.y = goalY + p.goalWidth + 10;
            this.vy *= -0.8;
          }
        }
        this.x = p.x + this.radius;
        this.vx *= -0.7;
      }
    }

    if (this.x + this.radius >= p.x + p.width) {
      if (this.y >= goalY && this.y <= goalY + p.goalWidth) {
        if (this.x > p.x + p.width + p.goalDepth - 5) {
          this.vx = 0;
          this.vy = 0;
          this.z = 0;
          this.x = p.x + p.width + p.goalDepth - 5;
        }
      } else {
        if (this.y < goalY) {
          if (Math.abs(this.y - goalY) < 10) {
            this.y = goalY - 10;
            this.vy *= -0.8;
          }
        } else if (this.y > goalY + p.goalWidth) {
          if (Math.abs(this.y - (goalY + p.goalWidth)) < 10) {
            this.y = goalY + p.goalWidth + 10;
            this.vy *= -0.8;
          }
        }
        this.x = p.x + p.width - this.radius;
        this.vx *= -0.7;
      }
    }
  }

  isScored() {
    const p = PITCH;
    const goalY = p.y + (p.height - p.goalWidth) / 2;
    if (this.y >= goalY + 5 && this.y <= goalY + p.goalWidth - 5) {
      if (this.x < p.x) return 'utara';
      if (this.x > p.x + p.width) return 'selatan';
    }
    return null;
  }

  draw(ctx) {
    // Draw motion trail
    this.trail.forEach((pt, idx) => {
      const alpha = (idx + 1) / (this.trail.length + 1) * 0.35;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, this.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball shadow offset by height (z)
    const shadowOffset = 4 + this.z * 0.5;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.arc(this.x + 2, this.y + shadowOffset, this.radius * (1 - this.z * 0.02), 0, Math.PI * 2);
    ctx.fill();

    // Ball body (rendered at y - z)
    const drawY = this.y - this.z;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, drawY, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pattern dots on ball
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(this.x, drawY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
