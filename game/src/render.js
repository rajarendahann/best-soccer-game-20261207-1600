// render.js - HUD, scoreboard, overlays, shot charge meter, commentary, and goal effects

export function renderHUD(ctx, rules, canvasWidth) {
  // Scoreboard background panel (large, high contrast, readable at a glance)
  ctx.fillStyle = 'rgba(10, 16, 26, 0.95)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2.5;
  const panelWidth = 420;
  const panelHeight = 64;
  const panelX = (canvasWidth - panelWidth) / 2;
  const panelY = 12;

  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelWidth, panelHeight, 10);
  ctx.fill();
  ctx.stroke();

  // Team Names
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SELATAN', panelX + 110, panelY + 28);

  ctx.textAlign = 'left';
  ctx.fillText('UTARA', panelX + panelWidth - 110, panelY + 28);

  // Score
  ctx.fillStyle = '#ffeb3b';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${rules.selatanScore}  -  ${rules.utaraScore}`, panelX + panelWidth / 2, panelY + 32);

  // Match Clock
  ctx.fillStyle = '#4caf50';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${rules.matchMinute}'`, panelX + panelWidth / 2, panelY + 54);

  // Commentary banner at bottom
  ctx.fillStyle = 'rgba(10, 16, 26, 0.9)';
  ctx.fillRect(panelX - 80, ctx.canvas.height - 46, panelWidth + 160, 36);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.strokeRect(panelX - 80, ctx.canvas.height - 46, panelWidth + 160, 36);

  ctx.fillStyle = '#ffeb3b';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(rules.commentary, canvasWidth / 2, ctx.canvas.height - 23);
}

export function renderChargeMeter(ctx, player, chargePower) {
  if (chargePower <= 0) return;
  const radius = player.radius + 10;
  const angle = (chargePower / 25) * Math.PI * 2;

  // Outer glow ring
  ctx.strokeStyle = 'rgba(255, 235, 59, 0.4)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Active charge arc
  ctx.strokeStyle = '#ffeb3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(player.x, player.y, radius, -Math.PI / 2, -Math.PI / 2 + angle);
  ctx.stroke();
}

export function renderOverlays(ctx, rules, canvasWidth, canvasHeight) {
  if (rules.state === 'kickoff') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GELORA SENJA', canvasWidth / 2, canvasHeight / 2 - 45);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Press SPACE or Click anywhere to Kickoff', canvasWidth / 2, canvasHeight / 2 + 15);
  } else if (rules.state === 'goal') {
    ctx.fillStyle = 'rgba(211, 47, 47, 0.45)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOAL!', canvasWidth / 2, canvasHeight / 2 - 25);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(rules.goalScorerName, canvasWidth / 2, canvasHeight / 2 + 30);
  } else if (rules.state === 'fulltime') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FINAL WHISTLE', canvasWidth / 2, canvasHeight / 2 - 60);

    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffeb3b';
    ctx.fillText(`Result: Selatan ${rules.selatanScore} - ${rules.utaraScore} Utara`, canvasWidth / 2, canvasHeight / 2 - 10);

    // Rematch Button box
    const btnW = 200;
    const btnH = 54;
    const btnX = (canvasWidth - btnW) / 2;
    const btnY = canvasHeight / 2 + 35;

    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('REMATCH', canvasWidth / 2, btnY + 33);
  }
}
