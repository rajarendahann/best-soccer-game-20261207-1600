// pitch.js - Pitch layout dimensions, grass stripes with mown-texture grain, lattice goal nets, crowd dots, and day-to-dusk lighting tint.

export const PITCH = {
  x: 50,
  y: 50,
  width: 1000,
  height: 600,
  goalWidth: 160,
  goalDepth: 35
};

export function drawPitch(ctx, matchProgress = 0, isGoal = false) {
  const pitch = PITCH;

  // Outer background representing stadium stands & spectator apron
  ctx.fillStyle = '#0b1d12';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Stadium touchline crowd dots in aprons
  const crowdDotSpacing = 16;
  const crowdJitter = isGoal ? (Math.random() * 6 - 3) : 0;
  ctx.fillStyle = '#ffeb3b';
  for (let posX = 10; posX < ctx.canvas.width; posX += crowdDotSpacing) {
    ctx.globalAlpha = 0.6 + Math.sin(posX + crowdJitter) * 0.3;
    ctx.fillRect(posX + crowdJitter, 15, 4, 4);
    ctx.fillRect(posX - crowdJitter, ctx.canvas.height - 18, 4, 4);
  }
  for (let posY = 10; posY < ctx.canvas.height; posY += crowdDotSpacing) {
    ctx.fillRect(15, posY + crowdJitter, 4, 4);
    ctx.fillRect(ctx.canvas.width - 18, posY - crowdJitter, 4, 4);
  }
  ctx.globalAlpha = 1.0;

  // Alternating grass stripes with mown-texture variance grain
  const stripeWidth = 50;
  const totalStripes = Math.ceil(pitch.width / stripeWidth);
  for (let idx = 0; idx < totalStripes; idx++) {
    ctx.fillStyle = idx % 2 === 0 ? '#1f7d37' : '#175e2a';
    ctx.fillRect(pitch.x + idx * stripeWidth, pitch.y, stripeWidth, pitch.height);

    // Mown-texture speckles for grass realism
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.04)';
    for (let speckleY = pitch.y + 10; speckleY < pitch.y + pitch.height; speckleY += 30) {
      ctx.fillRect(pitch.x + idx * stripeWidth + (idx % 2 === 0 ? 10 : 25), speckleY, 12, 4);
    }
  }

  // Pitch perimeter touchlines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pitch.x, pitch.y, pitch.width, pitch.height);

  // Halfway dividing line
  ctx.beginPath();
  ctx.moveTo(pitch.x + pitch.width / 2, pitch.y);
  ctx.lineTo(pitch.x + pitch.width / 2, pitch.y + pitch.height);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(pitch.x + pitch.width / 2, pitch.y + pitch.height / 2, 80, 0, Math.PI * 2);
  ctx.stroke();

  // Center kickoff spot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(pitch.x + pitch.width / 2, pitch.y + pitch.height / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes
  const penaltyBoxWidth = 160;
  const penaltyBoxHeight = 360;
  const penaltyBoxY = pitch.y + (pitch.height - penaltyBoxHeight) / 2;

  ctx.strokeRect(pitch.x, penaltyBoxY, penaltyBoxWidth, penaltyBoxHeight);
  ctx.strokeRect(pitch.x + pitch.width - penaltyBoxWidth, penaltyBoxY, penaltyBoxWidth, penaltyBoxHeight);

  // Goal areas (6-yard boxes)
  const goalAreaWidth = 60;
  const goalAreaHeight = 180;
  const goalAreaY = pitch.y + (pitch.height - goalAreaHeight) / 2;
  ctx.strokeRect(pitch.x, goalAreaY, goalAreaWidth, goalAreaHeight);
  ctx.strokeRect(pitch.x + pitch.width - goalAreaWidth, goalAreaY, goalAreaWidth, goalAreaHeight);

  // Penalty spots
  ctx.beginPath();
  ctx.arc(pitch.x + 120, pitch.y + pitch.height / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(pitch.x + pitch.width - 120, pitch.y + pitch.height / 2, 3, 0, Math.PI * 2);
  ctx.fill();

  // Corner quadrant arcs
  const cornerRadius = 20;
  ctx.beginPath();
  ctx.arc(pitch.x, pitch.y, cornerRadius, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pitch.x, pitch.y + pitch.height, cornerRadius, -Math.PI / 2, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pitch.x + pitch.width, pitch.y, cornerRadius, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pitch.x + pitch.width, pitch.y + pitch.height, cornerRadius, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  // Goals & Lattice Nets
  const goalOpeningY = pitch.y + (pitch.height - pitch.goalWidth) / 2;

  // Left Net Lattice filling
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(pitch.x - pitch.goalDepth, goalOpeningY, pitch.goalDepth, pitch.goalWidth);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1;
  for (let netX = pitch.x - pitch.goalDepth; netX < pitch.x; netX += 8) {
    ctx.beginPath();
    ctx.moveTo(netX, goalOpeningY);
    ctx.lineTo(netX, goalOpeningY + pitch.goalWidth);
    ctx.stroke();
  }
  for (let netY = goalOpeningY; netY <= goalOpeningY + pitch.goalWidth; netY += 10) {
    ctx.beginPath();
    ctx.moveTo(pitch.x - pitch.goalDepth, netY);
    ctx.lineTo(pitch.x, netY);
    ctx.stroke();
  }

  // Right Net Lattice filling
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(pitch.x + pitch.width, goalOpeningY, pitch.goalDepth, pitch.goalWidth);
  for (let netX = pitch.x + pitch.width; netX <= pitch.x + pitch.width + pitch.goalDepth; netX += 8) {
    ctx.beginPath();
    ctx.moveTo(netX, goalOpeningY);
    ctx.lineTo(netX, goalOpeningY + pitch.goalWidth);
    ctx.stroke();
  }
  for (let netY = goalOpeningY; netY <= goalOpeningY + pitch.goalWidth; netY += 10) {
    ctx.beginPath();
    ctx.moveTo(pitch.x + pitch.width, netY);
    ctx.lineTo(pitch.x + pitch.width + pitch.goalDepth, netY);
    ctx.stroke();
  }

  // Rigid Goal Frames
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;

  // Left goal frame
  ctx.beginPath();
  ctx.moveTo(pitch.x, goalOpeningY);
  ctx.lineTo(pitch.x - pitch.goalDepth, goalOpeningY);
  ctx.lineTo(pitch.x - pitch.goalDepth, goalOpeningY + pitch.goalWidth);
  ctx.lineTo(pitch.x, goalOpeningY + pitch.goalWidth);
  ctx.stroke();

  // Right goal frame
  ctx.beginPath();
  ctx.moveTo(pitch.x + pitch.width, goalOpeningY);
  ctx.lineTo(pitch.x + pitch.width + pitch.goalDepth, goalOpeningY);
  ctx.lineTo(pitch.x + pitch.width + pitch.goalDepth, goalOpeningY + pitch.goalWidth);
  ctx.lineTo(pitch.x + pitch.width, goalOpeningY + pitch.goalWidth);
  ctx.stroke();

  // Day-to-dusk dynamic lighting tint overlay
  const duskTintAlpha = Math.min(0.42, matchProgress * 0.42);
  if (duskTintAlpha > 0.01) {
    ctx.fillStyle = `rgba(15, 12, 32, ${duskTintAlpha})`;
    ctx.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);

    // Warm golden hour / floodlight stadium glow at dusk
    ctx.fillStyle = `rgba(255, 180, 80, ${duskTintAlpha * 0.25})`;
    ctx.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);
  }
}
