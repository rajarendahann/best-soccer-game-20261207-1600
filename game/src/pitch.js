// pitch.js - pitch painting, grass stripes with mown-texture variance, lattice goal nets, crowd dots, and day-to-dusk tint

export const PITCH = {
  x: 50,
  y: 50,
  width: 1000,
  height: 600,
  goalWidth: 160,
  goalDepth: 35
};

export function drawPitch(ctx, matchProgress = 0, isGoal = false) {
  const p = PITCH;

  // Outer background (stadium apron & stands)
  ctx.fillStyle = '#0b1d12';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Stadium touchline crowd dots in apron
  const dotSpacing = 16;
  const jitter = isGoal ? (Math.random() * 6 - 3) : 0;
  ctx.fillStyle = '#ffeb3b';
  for (let x = 10; x < ctx.canvas.width; x += dotSpacing) {
    // Top stand crowd
    ctx.globalAlpha = 0.6 + Math.sin(x + jitter) * 0.3;
    ctx.fillRect(x + jitter, 15, 4, 4);
    ctx.fillRect(x - jitter, ctx.canvas.height - 18, 4, 4);
  }
  for (let y = 10; y < ctx.canvas.height; y += dotSpacing) {
    ctx.fillRect(15, y + jitter, 4, 4);
    ctx.fillRect(ctx.canvas.width - 18, y - jitter, 4, 4);
  }
  ctx.globalAlpha = 1.0;

  // Grass stripes with mown-texture variance
  const stripeWidth = 50;
  const numStripes = Math.ceil(p.width / stripeWidth);
  for (let i = 0; i < numStripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1f7d37' : '#175e2a';
    ctx.fillRect(p.x + i * stripeWidth, p.y, stripeWidth, p.height);

    // Mown-texture variance speckles / fine grain
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.04)';
    for (let sy = p.y + 10; sy < p.y + p.height; sy += 30) {
      ctx.fillRect(p.x + i * stripeWidth + (i % 2 === 0 ? 10 : 25), sy, 12, 4);
    }
  }

  // Pitch boundary lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.width, p.height);

  // Halfway line
  ctx.beginPath();
  ctx.moveTo(p.x + p.width / 2, p.y);
  ctx.lineTo(p.x + p.width / 2, p.y + p.height);
  ctx.stroke();

  // Centre circle
  ctx.beginPath();
  ctx.arc(p.x + p.width / 2, p.y + p.height / 2, 80, 0, Math.PI * 2);
  ctx.stroke();

  // Centre spot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.x + p.width / 2, p.y + p.height / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes
  const boxWidth = 160;
  const boxHeight = 360;
  const boxY = p.y + (p.height - boxHeight) / 2;

  ctx.strokeRect(p.x, boxY, boxWidth, boxHeight);
  ctx.strokeRect(p.x + p.width - boxWidth, boxY, boxWidth, boxHeight);

  // Goal areas (6-yard boxes)
  const goalAreaWidth = 60;
  const goalAreaHeight = 180;
  const goalAreaY = p.y + (p.height - goalAreaHeight) / 2;
  ctx.strokeRect(p.x, goalAreaY, goalAreaWidth, goalAreaHeight);
  ctx.strokeRect(p.x + p.width - goalAreaWidth, goalAreaY, goalAreaWidth, goalAreaHeight);

  // Penalty spots
  ctx.beginPath();
  ctx.arc(p.x + 120, p.y + p.height / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x + p.width - 120, p.y + p.height / 2, 3, 0, Math.PI * 2);
  ctx.fill();

  // Corner arcs
  const cornerRadius = 20;
  ctx.beginPath();
  ctx.arc(p.x, p.y, cornerRadius, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x, p.y + p.height, cornerRadius, -Math.PI / 2, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + p.width, p.y, cornerRadius, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + p.width, p.y + p.height, cornerRadius, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  // Goals & Lattice Nets
  const goalY = p.y + (p.height - p.goalWidth) / 2;

  // Left Net Lattice
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(p.x - p.goalDepth, goalY, p.goalDepth, p.goalWidth);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1;
  for (let nx = p.x - p.goalDepth; nx < p.x; nx += 8) {
    ctx.beginPath();
    ctx.moveTo(nx, goalY);
    ctx.lineTo(nx, goalY + p.goalWidth);
    ctx.stroke();
  }
  for (let ny = goalY; ny <= goalY + p.goalWidth; ny += 10) {
    ctx.beginPath();
    ctx.moveTo(p.x - p.goalDepth, ny);
    ctx.lineTo(p.x, ny);
    ctx.stroke();
  }

  // Right Net Lattice
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(p.x + p.width, goalY, p.goalDepth, p.goalWidth);
  for (let nx = p.x + p.width; nx <= p.x + p.width + p.goalDepth; nx += 8) {
    ctx.beginPath();
    ctx.moveTo(nx, goalY);
    ctx.lineTo(nx, goalY + p.goalWidth);
    ctx.stroke();
  }
  for (let ny = goalY; ny <= goalY + p.goalWidth; ny += 10) {
    ctx.beginPath();
    ctx.moveTo(p.x + p.width, ny);
    ctx.lineTo(p.x + p.width + p.goalDepth, ny);
    ctx.stroke();
  }

  // Goal frames
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;

  // Left goal frame
  ctx.beginPath();
  ctx.moveTo(p.x, goalY);
  ctx.lineTo(p.x - p.goalDepth, goalY);
  ctx.lineTo(p.x - p.goalDepth, goalY + p.goalWidth);
  ctx.lineTo(p.x, goalY + p.goalWidth);
  ctx.stroke();

  // Right goal frame
  ctx.beginPath();
  ctx.moveTo(p.x + p.width, goalY);
  ctx.lineTo(p.x + p.width + p.goalDepth, goalY);
  ctx.lineTo(p.x + p.width + p.goalDepth, goalY + p.goalWidth);
  ctx.lineTo(p.x + p.width, goalY + p.goalWidth);
  ctx.stroke();

  // Day-to-dusk tint over the match clock & pitch as specified in the spec
  // matchProgress ranges from 0 (min 1) to 1 (min 90)
  const duskAlpha = Math.min(0.42, matchProgress * 0.42);
  if (duskAlpha > 0.01) {
    ctx.fillStyle = `rgba(15, 12, 32, ${duskAlpha})`;
    ctx.fillRect(p.x, p.y, p.width, p.height);

    // Warm golden hour / floodlight glow at dusk
    ctx.fillStyle = `rgba(255, 180, 80, ${duskAlpha * 0.25})`;
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }
}
