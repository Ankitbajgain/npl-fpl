// Game rules configuration



module.exports = gameRules;
export const gameRules = {
  maxPlayersPerTeam: {
    league: 3,
    semi: 4,
    final: 6,
  },
  scoring: {
    run: 1,
    fourBonus: 1,
    sixBonus: 2,
    fiftyBonus: 10,
    centuryBonus: 20,
  },
  favouriteTeamMultiplier: 1.25,
};
