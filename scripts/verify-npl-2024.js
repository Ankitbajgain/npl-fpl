// NPL 2024 Data Verification Script
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyNPL2024Data() {
  console.log('🔍 Verifying NPL 2024 database seeding...\n');

  try {
    // Check teams
    console.log('🏟️ NPL 2024 Teams:');
    const teams = await prisma.team.findMany({
      select: {
        name: true,
        shortCode: true,
        espnId: true,
        _count: {
          select: {
            players: true,
            favouriteUsers: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    teams.forEach((team, index) => {
      console.log(`${index + 1}. ${team.name} (${team.shortCode})`);
      console.log(`   Players: ${team._count.players} | Fans: ${team._count.favouriteUsers}`);
      console.log(`   ESPN ID: ${team.espnId}\n`);
    });

    // Check players by team
    console.log('👥 NPL 2024 Players by Team:');
    for (const team of teams) {
      const players = await prisma.player.findMany({
        where: { teamId: team.id },
        select: {
          name: true,
          role: true,
          creditValue: true,
          age: true,
          experience: true,
          jersey: true
        },
        orderBy: { creditValue: 'desc' }
      });

      console.log(`\n📋 ${team.name} (${players.length} players):`);
      players.forEach(player => {
        console.log(`   • ${player.name} - ${player.role} - ${player.creditValue} credits`);
        console.log(`     Age: ${player.age || 'N/A'} | Experience: ${player.experience || 'N/A'} years | Jersey: #${player.jersey || 'N/A'}`);
      });
    }

    // Check users
    console.log('\n\n👤 NPL 2024 Users:');
    const users = await prisma.user.findMany({
      select: {
        username: true,
        email: true,
        role: true,
        favouriteTeam: {
          select: { name: true }
        },
        _count: {
          select: { fantasyTeams: true }
        }
      }
    });

    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.username} (${user.role})`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Favourite Team: ${user.favouriteTeam?.name || 'None'}`);
      console.log(`   Fantasy Teams: ${user._count.fantasyTeams}\n`);
    });

    // Check leagues
    console.log('🏆 NPL 2024 League:');
    const leagues = await prisma.league.findMany({
      select: {
        name: true,
        startDate: true,
        endDate: true,
        _count: {
          select: { matches: true }
        }
      }
    });

    leagues.forEach(league => {
      console.log(`• ${league.name}`);
      console.log(`  Duration: ${league.startDate.toDateString()} - ${league.endDate.toDateString()}`);
      console.log(`  Matches: ${league._count.matches}\n`);
    });

    // Check matches
    console.log('⚽ NPL 2024 Matches:');
    const matches = await prisma.match.findMany({
      select: {
        team1: { select: { name: true, shortCode: true } },
        team2: { select: { name: true, shortCode: true } },
        matchDate: true,
        stage: true,
        status: true,
        espnId: true,
        _count: {
          select: { 
            fantasyTeams: true,
            playerMatchStats: true 
          }
        }
      },
      orderBy: { matchDate: 'asc' }
    });

    matches.forEach((match, index) => {
      console.log(`${index + 1}. ${match.team1.name} vs ${match.team2.name}`);
      console.log(`   Date: ${match.matchDate.toDateString()}`);
      console.log(`   Stage: ${match.stage} | Status: ${match.status}`);
      console.log(`   Fantasy Teams: ${match._count.fantasyTeams} | Match Stats: ${match._count.playerMatchStats}`);
      console.log(`   ESPN ID: ${match.espnId}\n`);
    });

    // Check fantasy teams
    console.log('🏏 NPL 2024 Fantasy Teams:');
    const fantasyTeams = await prisma.fantasyTeam.findMany({
      select: {
        name: true,
        totalCreditsUsed: true,
        maxCreditsAllowed: true,
        user: { select: { username: true } },
        match: { 
          select: { 
            team1: { select: { name: true } },
            team2: { select: { name: true } }
          } 
        },
        favouriteTeam: { select: { name: true } },
        _count: {
          select: { fantasyTeamPlayers: true }
        }
      }
    });

    fantasyTeams.forEach((team, index) => {
      console.log(`${index + 1}. ${team.name} by ${team.user.username}`);
      console.log(`   Match: ${team.match.team1.name} vs ${team.match.team2.name}`);
      console.log(`   Players: ${team._count.fantasyTeamPlayers}`);
      console.log(`   Credits: ${team.totalCreditsUsed}/${team.maxCreditsAllowed}`);
      console.log(`   Favourite Team: ${team.favouriteTeam?.name || 'None'} (1.25x multiplier)`);
    });

    // Check fantasy team players
    console.log('\n\n🌟 Fantasy Team Squad:');
    const fantasyTeamPlayers = await prisma.fantasyTeamPlayer.findMany({
      select: {
        player: { 
          select: { 
            name: true, 
            role: true, 
            creditValue: true,
            team: { select: { shortCode: true } }
          } 
        },
        isCaptain: true,
        isViceCaptain: true
      }
    });

    fantasyTeamPlayers.forEach(ftp => {
      const captaincy = ftp.isCaptain ? ' (C) 2x' : ftp.isViceCaptain ? ' (VC) 1.5x' : '';
      console.log(`• ${ftp.player.name} - ${ftp.player.role} - ${ftp.player.team.shortCode} - ${ftp.player.creditValue} credits${captaincy}`);
    });

    // Check player match stats
    console.log('\n\n📊 Sample Player Match Statistics:');
    const playerStats = await prisma.playerMatchStats.findMany({
      select: {
        player: { 
          select: { 
            name: true,
            team: { select: { shortCode: true } }
          } 
        },
        runs: true,
        ballsFaced: true,
        strikeRate: true,
        wickets: true,
        oversBowled: true,
        economyRate: true,
        catches: true,
        fantasyPoints: true,
        isInPlayingEleven: true
      },
      where: {
        isInPlayingEleven: true
      },
      orderBy: { fantasyPoints: 'desc' },
      take: 5
    });

    console.log('Top 5 Fantasy Performers:');
    playerStats.forEach((stat, index) => {
      console.log(`${index + 1}. ${stat.player.name} (${stat.player.team.shortCode}) - ${stat.fantasyPoints} points`);
      if (stat.runs > 0) {
        console.log(`   Batting: ${stat.runs} runs, ${stat.ballsFaced} balls, SR: ${stat.strikeRate}`);
      }
      if (stat.wickets > 0) {
        console.log(`   Bowling: ${stat.wickets} wickets, ${stat.oversBowled} overs, ER: ${stat.economyRate}`);
      }
      if (stat.catches > 0) {
        console.log(`   Fielding: ${stat.catches} catches`);
      }
    });

    // Summary statistics
    console.log('\n\n📈 NPL 2024 Database Summary:');
    const summary = await Promise.all([
      prisma.team.count(),
      prisma.player.count(),
      prisma.user.count(),
      prisma.league.count(),
      prisma.match.count(),
      prisma.fantasyTeam.count(),
      prisma.fantasyTeamPlayer.count(),
      prisma.playerMatchStats.count()
    ]);

    const [teamCount, playerCount, userCount, leagueCount, matchCount, fantasyTeamCount, fantasyPlayerCount, statsCount] = summary;

    console.log(`🏟️ Teams: ${teamCount}`);
    console.log(`👥 Players: ${playerCount}`);
    console.log(`👤 Users: ${userCount}`);
    console.log(`🏆 Leagues: ${leagueCount}`);
    console.log(`⚽ Matches: ${matchCount}`);
    console.log(`🏏 Fantasy Teams: ${fantasyTeamCount}`);
    console.log(`🌟 Fantasy Team Players: ${fantasyPlayerCount}`);
    console.log(`📊 Player Match Stats: ${statsCount}`);

    // ESPN Integration Check
    console.log('\n\n🌐 ESPN Integration Status:');
    const espnStats = await Promise.all([
      prisma.team.count({ where: { espnId: { not: null } } }),
      prisma.player.count({ where: { espnId: { not: null } } }),
      prisma.match.count({ where: { espnId: { not: null } } })
    ]);

    const [espnTeams, espnPlayers, espnMatches] = espnStats;
    
    console.log(`📡 Teams with ESPN ID: ${espnTeams}/${teamCount} (${Math.round((espnTeams/teamCount)*100)}%)`);
    console.log(`📡 Players with ESPN ID: ${espnPlayers}/${playerCount} (${Math.round((espnPlayers/playerCount)*100)}%)`);
    console.log(`📡 Matches with ESPN ID: ${espnMatches}/${matchCount} (${Math.round((espnMatches/matchCount)*100)}%)`);

    console.log('\n✅ NPL 2024 verification completed successfully!');
    console.log('\n🔗 Access Prisma Studio: http://localhost:5555');
    console.log('🚀 Start the server: npm run dev');
    console.log('📱 Demo Login: npl_fan / password123');
    console.log('🔑 Admin Login: admin_npl / password123');

  } catch (error) {
    console.error('❌ Error verifying NPL 2024 data:', error);
  }
}

// Run verification
if (require.main === module) {
  verifyNPL2024Data()
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = verifyNPL2024Data;
