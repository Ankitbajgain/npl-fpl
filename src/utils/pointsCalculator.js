// Calculate fantasy points for a player in a match based on Dream11 rules
// Supports T20, OD, and Test formats
function calculateFantasyPoints(playerStats, matchFormat = 'T20', favouriteTeamId = null, isCaptain = false, isViceCaptain = false) {
  const {
    runs = 0,
    fours = 0,
    sixes = 0,
    wickets = 0,
    dotBalls = 0,
    maidenOvers = 0,
    catches = 0,
    runOuts = 0,
    runOutsDirect = 0,
    stumpings = 0,
    isDuck = false,
    bowlType = '', // 'bowled', 'lbw', 'caught', etc.
    economyRate = 0,
    strikeRate = 0,
    ballsFaced = 0,
    oversBowled = 0,
    teamId,
    isInPlayingEleven = false
  } = playerStats;
  
  let points = 0;
  
  // Starting lineup bonus
  if (isInPlayingEleven) {
    points += 4;
  }
  
  // === BATTING POINTS ===
  // Base points: 1 point per run
  points += runs;
  
  // Boundary bonuses
  points += fours * 4;  // +4 bonus for each four
  points += sixes * 6;  // +6 bonus for each six
  
  // Batting milestone bonuses (Dream11 rules - century overrides all others)
  if (runs >= 100) {
    points += 16;  // Century bonus only
  } else if (runs >= 75) {
    points += 12;  // 75 run bonus
  } else if (runs >= 50) {
    points += 8;   // Half-century bonus
  } else if (runs >= 25) {
    points += 4;   // 25 run bonus
  }
  
  // Duck penalty (for batsmen, wicket-keepers, all-rounders)
  if (isDuck && runs === 0) {
    points -= 2;
  }
  
  // === BOWLING POINTS ===
  // Dot balls
  points += dotBalls * 1;
  
  // Wickets (excluding run outs)
  points += wickets * 30;
  
  // Bowling method bonus
  if (bowlType === 'bowled' || bowlType === 'lbw') {
    points += 8;
  }
  
  // Wicket milestone bonuses
  if (wickets >= 5) {
    points += 12;  // 5 wicket bonus
  } else if (wickets >= 4) {
    points += 8;   // 4 wicket bonus
  } else if (wickets >= 3) {
    points += 4;   // 3 wicket bonus
  }
  
  // Maiden overs
  points += maidenOvers * 12;
  
  // === FIELDING POINTS ===
  // Catches
  points += catches * 8;
  if (catches >= 3) {
    points += 4;  // 3 catch bonus
  }
  
  // Run outs
  points += runOutsDirect * 12;      // Direct hit run out
  points += (runOuts - runOutsDirect) * 6;  // Indirect run out
  
  // Stumpings
  points += stumpings * 12;
  
  // === PERFORMANCE BONUSES/PENALTIES ===
  // Economy rate points (format-specific)
  if (oversBowled >= getMinOversForEconomy(matchFormat)) {
    points += calculateEconomyPoints(economyRate, matchFormat);
  }
  
  // Strike rate points (format-specific, except bowlers)
  if (ballsFaced >= getMinBallsForStrike(matchFormat)) {
    points += calculateStrikeRatePoints(strikeRate, matchFormat);
  }
  
  // Favourite team multiplier (applied before captain multiplier)
  if (favouriteTeamId && teamId === favouriteTeamId) {
    points *= 1.25;
  }
  
  // Captain/Vice-captain multipliers (applied last)
  if (isCaptain) {
    points *= 2;
  } else if (isViceCaptain) {
    points *= 1.5;
  }
  
  return Math.round(points * 100) / 100;  // Round to 2 decimal places
}

// Helper functions for format-specific rules
function getMinOversForEconomy(format) {
  switch (format) {
    case 'T20': return 2;
    case 'OD': return 5;
    case 'Test': return 0; // No economy points in Test
    default: return 2;
  }
}

function getMinBallsForStrike(format) {
  switch (format) {
    case 'T20': return 10;
    case 'OD': return 20;
    case 'Test': return 0; // No negative strike rate points in Test
    default: return 10;
  }
}

function calculateEconomyPoints(economyRate, format) {
  if (format === 'Test') return 0;
  
  if (format === 'T20') {
    if (economyRate < 5) return 6;
    if (economyRate >= 5 && economyRate < 6) return 4;
    if (economyRate >= 6 && economyRate <= 7) return 2;
    if (economyRate >= 10 && economyRate <= 11) return -2;
    if (economyRate > 11 && economyRate <= 12) return -4;
    if (economyRate > 12) return -6;
  } else if (format === 'OD') {
    if (economyRate < 2.5) return 6;
    if (economyRate >= 2.5 && economyRate < 3.5) return 4;
    if (economyRate >= 3.5 && economyRate <= 4.5) return 2;
    if (economyRate >= 7 && economyRate <= 8) return -2;
    if (economyRate > 8 && economyRate <= 9) return -4;
    if (economyRate > 9) return -6;
  }
  
  return 0;
}

function calculateStrikeRatePoints(strikeRate, format) {
  if (format === 'Test') return 0;
  
  if (format === 'T20') {
    if (strikeRate > 170) return 6;
    if (strikeRate > 150 && strikeRate <= 170) return 4;
    if (strikeRate >= 130 && strikeRate <= 150) return 2;
    if (strikeRate >= 60 && strikeRate <= 70) return -2;
    if (strikeRate >= 50 && strikeRate < 60) return -4;
    if (strikeRate < 50) return -6;
  } else if (format === 'OD') {
    if (strikeRate > 140) return 6;
    if (strikeRate > 120 && strikeRate <= 140) return 4;
    if (strikeRate >= 100 && strikeRate <= 120) return 2;
    if (strikeRate >= 40 && strikeRate <= 50) return -2;
    if (strikeRate >= 30 && strikeRate < 40) return -4;
    if (strikeRate < 30) return -6;
  }
  
  return 0;
}

module.exports = {
  calculateFantasyPoints,
  getMinOversForEconomy,
  getMinBallsForStrike,
  calculateEconomyPoints,
  calculateStrikeRatePoints
};
