// shots.js - screenshot harness for automated test image generation via ?shot= params

export function setupShot(shotName, rules, ball, teams) {
  if (!shotName) return;

  if (shotName === '1-kickoff' || shotName === 'kickoff' || shotName === 'start') {
    rules.state = 'kickoff';
    rules.selatanScore = 0;
    rules.utaraScore = 0;
    rules.matchMinute = 1;
    rules.commentary = 'Kickoff! Match underway at Gelora Senja.';
    ball.reset();
    teams.selatan.forEach(player => player.reset());
    teams.utara.forEach(player => player.reset());
  } else if (shotName === '2-action' || shotName === 'action' || shotName === 'play') {
    rules.state = 'playing';
    rules.selatanScore = 1;
    rules.utaraScore = 1;
    rules.matchMinute = 34;
    rules.commentary = 'Selatan pressing hard near the box!';
    ball.x = 880;
    ball.y = 350;
    ball.vx = 4;
    ball.vy = -1;
    rules.initialCharge = 18;
    teams.selatan[4].x = 830;
    teams.selatan[4].y = 350;
  } else if (shotName === '3-goal' || shotName === 'goal' || shotName === 'end') {
    rules.state = 'goal';
    rules.selatanScore = 2;
    rules.utaraScore = 1;
    rules.matchMinute = 78;
    rules.goalScorerName = "Selatan strike in the 78'!";
    rules.commentary = "GOAL! Selatan lead 2-1!";
    ball.x = 1050;
    ball.y = 350;
    ball.vx = 0;
    ball.vy = 0;
  }
}
