// ball.js - Ball physics, friction, bouncing, shadow elevation, and motion trail.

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
    const currentSpeed = Math.hypot(this.vx, this.vy);
    if (currentSpeed > 2.5) {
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

    const pitch = PITCH;
    const goalOpeningY = pitch.y + (pitch.height - pitch.goalWidth) / 2;

    // Top touchline bounce
    if (this.y - this.radius <= pitch.y) {
      this.y = pitch.y + this.radius;
      this.vy *= -0.7;
    }
    // Bottom touchline bounce
    if (this.y + this.radius >= pitch.y + pitch.height) {
      this.y = pitch.y + pitch.height - this.radius;
      this.vy *= -0.7;
    }

    // Left boundary and goal checks
    if (this.x - this.radius <= pitch.x) {
      if (this.y >= goalOpeningY && this.y <= goalOpeningY + pitch.goalWidth) {
        if (this.x < pitch.x - pitch.goalDepth + 5) {
          this.vx = 0;
          this.vy = 0;
          this.z = 0;
          this.x = pitch.x - pitch.goalDepth + 5;
        }
      } else {
        if (this.y < goalOpeningY) {
          if (Math.abs(this.y - goalOpeningY) < 10) {
            this.y = goalOpeningY - 10;
            this.vy *= -0.8;
          }
        } else if (this.y > goalOpeningY + pitch.goalWidth) {
          if (Math.abs(this.y - (goalOpeningY + pitch.goalWidth)) < 10) {
            this.y = goalOpeningY + pitch.goalWidth + 10;
            this.vy *= -0.8;
          }
        }
        this.x = pitch.x + this.radius;
        this.vx *= -0.7;
      }
    }

    // Right boundary and goal checks
    if (this.x + this.radius >= pitch.x + pitch.width) {
      if (this.y >= goalOpeningY && this.y <= goalOpeningY + pitch.goalWidth) {
        if (this.x > pitch.x + pitch.width + pitch.goalDepth - 5) {
          this.vx = 0;
          this.vy = 0;
          this.z = 0;
          this.x = pitch.x + pitch.width + pitch.goalDepth - 5;
        }
      } else {
        if (this.y < goalOpeningY) {
          if (Math.abs(this.y - goalOpeningY) < 10) {
            this.y = goalOpeningY - 10;
            this.vy *= -0.8;
          }
        } else if (this.y > goalOpeningY + pitch.goalWidth) {
          if (Math.abs(this.y - (goalOpeningY + pitch.goalWidth)) < 10) {
            this.y = goalOpeningY + pitch.goalWidth + 10;
            this.vy *= -0.8;
          }
        }
        this.x = pitch.x + pitch.width - this.radius;
        this.vx *= -0.7;
      }
    }
  }

  isScored() {
    const pitch = PITCH;
    const goalOpeningY = pitch.y + (pitch.height - pitch.goalWidth) / 2;
    if (this.y >= goalOpeningY + 5 && this.y <= goalOpeningY + pitch.goalWidth - 5) {
      if (this.x < pitch.x) return 'utara';
      if (this.x > pitch.x + pitch.width) return 'selatan';
    }
    return null;
  }

  draw(ctx) {
    // Render motion trail circles
    this.trail.forEach((point, idx) => {
      const alphaVal = (idx + 1) / (this.trail.length + 1) * 0.35;
      ctx.fillStyle = `rgba(255, 255, 255, ${alphaVal})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, this.radius * 0.75, 0, Math.PI * 2);
      ctx.fill();
    });

    // Render ball shadow offset by height (z)
    const shadowOffsetY = 4 + this.z * 0.5;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.arc(this.x + 2, this.y + shadowOffsetY, this.radius * (1 - this.z * 0.02), 0, Math.PI * 2);
    ctx.fill();

    // Render ball body at vertical offset (y - z)
    const renderY = this.y - this.z;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, renderY, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Render central pattern dot on ball
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(this.x, renderY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
