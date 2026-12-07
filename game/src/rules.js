// rules.js - score, match clock, kickoff reset, and full-time management

export class Rules {
  constructor() {
    this.reset();
  }

  reset() {
    this.selatanScore = 0;
    this.utaraScore = 0;
    this.matchMinute = 1;
    this.state = 'kickoff'; // 'kickoff', 'playing', 'goal', 'fulltime'
    this.goalScorerName = '';
    this.commentary = 'Kickoff! Match underway at Gelora Senja.';
    this.timer = 0;
  }

  update(deltaFrames) {
    if (this.state === 'playing') {
      // 90 simulated minutes in ~3 real minutes (180 seconds @ 60fps = 10800 frames)
      // 90 / 10800 = 0.008333 minutes per frame
      this.timer += deltaFrames;
      this.matchMinute = Math.min(90, Math.floor(1 + (this.timer / 120)));

      if (this.matchMinute >= 90 && this.state !== 'fulltime') {
        this.state = 'fulltime';
        this.commentary = 'Full Time! The final whistle blows.';
      }
    }
  }

  scoreGoal(team) {
    if (team === 'selatan') {
      this.selatanScore++;
      this.goalScorerName = `Selatan strike in the ${this.matchMinute}'!`;
      this.commentary = `GOAL! Selatan lead ${this.selatanScore}-${this.utaraScore}!`;
    } else {
      this.utaraScore++;
      this.goalScorerName = `Utara strike in the ${this.matchMinute}'!`;
      this.commentary = `GOAL! Utara score! ${this.selatanScore}-${this.utaraScore}.`;
    }
    this.state = 'goal';
  }

  resumeKickoff() {
    this.state = 'playing';
    this.commentary = 'Play resumes.';
  }
}
