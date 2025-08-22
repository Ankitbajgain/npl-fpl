// NPL 2024 (Nepal Premier League) Clean Seed Data
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function seedNPL2024() {
  console.log('🏏 Seeding NPL 2024 (Nepal Premier League) data...');

  // First, clear existing data
  console.log('🧹 Clearing existing data...');
  await prisma.fantasyTeamPlayer.deleteMany();
  await prisma.fantasyTeam.deleteMany();
  await prisma.playerMatchStats.deleteMany();
  await prisma.player.deleteMany();
  await prisma.match.deleteMany();
  await prisma.league.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  // Create NPL 2024 teams
  console.log('🏟️ Creating NPL 2024 teams...');
  const teams = [
    { name: 'Kathmandu Gurkhas', shortCode: 'KTG', espnId: 'npl-kathmandu-gurkhas' },
    { name: 'Chitwan Rhinos', shortCode: 'CTR', espnId: 'npl-chitwan-rhinos' },
    { name: 'Pokhara Avengers', shortCode: 'PKA', espnId: 'npl-pokhara-avengers' },
    { name: 'Lumbini Lions', shortCode: 'LLI', espnId: 'npl-lumbini-lions' },
    { name: 'Biratnagar Kings', shortCode: 'BKG', espnId: 'npl-biratnagar-kings' },
    { name: 'Sudurpaschim Royals', shortCode: 'SPR', espnId: 'npl-sudurpaschim-royals' },
    { name: 'Karnali Yaks', shortCode: 'KYK', espnId: 'npl-karnali-yaks' },
    { name: 'Janakpur Bolts', shortCode: 'JBL', espnId: 'npl-janakpur-bolts' }
  ];

  const createdTeams = [];
  for (const team of teams) {
    const createdTeam = await prisma.team.create({
      data: {
        name: team.name,
        shortCode: team.shortCode,
        logoUrl: `https://www.npl.com.np/teams/${team.shortCode.toLowerCase()}-logo.png`,
        espnId: team.espnId
      }
    });
    createdTeams.push(createdTeam);
  }

  console.log('✅ NPL teams created');

  // Create players for each team
  console.log('👥 Creating NPL 2024 players...');
  
  const allPlayers = [];

  // Kathmandu Gurkhas Players
  const ktgPlayers = [
    { name: 'Karan KC', role: 'BOWLER', credits: 9.5, age: 33, exp: 12, jersey: '99' },
    { name: 'Dipendra Singh Airee', role: 'ALL_ROUNDER', credits: 10.0, age: 24, exp: 6, jersey: '7' },
    { name: 'Aasif Sheikh', role: 'WICKET_KEEPER', credits: 9.0, age: 27, exp: 8, jersey: '1' },
    { name: 'Stephen Eskinazi', role: 'BATSMAN', credits: 10.5, age: 29, exp: 11, jersey: '10' },
    { name: 'Gerhard Erasmus', role: 'ALL_ROUNDER', credits: 9.5, age: 29, exp: 10, jersey: '8' }
  ];

  for (const player of ktgPlayers) {
    const createdPlayer = await prisma.player.create({
      data: {
        name: player.name,
        teamId: createdTeams[0].id,
        role: player.role,
        creditValue: player.credits,
        espnId: `npl-${player.name.toLowerCase().replace(/\s+/g, '-')}`,
        age: player.age,
        experience: player.exp,
        jersey: player.jersey
      }
    });
    allPlayers.push(createdPlayer);
  }

  // Chitwan Rhinos Players  
  const ctrPlayers = [
    { name: 'Kushal Bhurtel', role: 'WICKET_KEEPER', credits: 9.5, age: 25, exp: 6, jersey: '1' },
    { name: 'Ravi Bopara', role: 'ALL_ROUNDER', credits: 11.0, age: 39, exp: 20, jersey: '9' },
    { name: 'Hassan Eisakhil', role: 'ALL_ROUNDER', credits: 8.5, age: 23, exp: 4, jersey: '11' },
    { name: 'Shaun Marsh', role: 'BATSMAN', credits: 10.5, age: 41, exp: 22, jersey: '6' },
    { name: 'Sohail Tanvir', role: 'BOWLER', credits: 9.0, age: 39, exp: 18, jersey: '14' }
  ];

  for (const player of ctrPlayers) {
    const createdPlayer = await prisma.player.create({
      data: {
        name: player.name,
        teamId: createdTeams[1].id,
        role: player.role,
        creditValue: player.credits,
        espnId: `npl-${player.name.toLowerCase().replace(/\s+/g, '-')}`,
        age: player.age,
        experience: player.exp,
        jersey: player.jersey
      }
    });
    allPlayers.push(createdPlayer);
  }

  // Pokhara Avengers Players
  const pkaPlayers = [
    { name: 'Andries Gous', role: 'WICKET_KEEPER', credits: 9.5, age: 27, exp: 6, jersey: '1' },
    { name: 'Dinesh Kharel', role: 'ALL_ROUNDER', credits: 8.5, age: 25, exp: 6, jersey: '7' },
    { name: 'Raymon Reifer', role: 'ALL_ROUNDER', credits: 10.0, age: 32, exp: 12, jersey: '9' }
  ];

  for (const player of pkaPlayers) {
    const createdPlayer = await prisma.player.create({
      data: {
        name: player.name,
        teamId: createdTeams[2].id,
        role: player.role,
        creditValue: player.credits,
        espnId: `npl-${player.name.toLowerCase().replace(/\s+/g, '-')}`,
        age: player.age,
        experience: player.exp,
        jersey: player.jersey
      }
    });
    allPlayers.push(createdPlayer);
  }

  // Add remaining teams with key players
  const otherTeamPlayers = [
    // Lumbini Lions
    { teamIndex: 3, name: 'Tom Moores', role: 'WICKET_KEEPER', credits: 9.0, age: 29, exp: 8, jersey: '1' },
    { teamIndex: 3, name: 'Rohit Kumar Paudel', role: 'BATSMAN', credits: 9.5, age: 21, exp: 5, jersey: '18' },
    
    // Biratnagar Kings
    { teamIndex: 4, name: 'Martin Guptill', role: 'BATSMAN', credits: 10.5, age: 38, exp: 19, jersey: '31' },
    { teamIndex: 4, name: 'Chris Sole', role: 'BOWLER', credits: 9.0, age: 27, exp: 6, jersey: '23' },
    
    // Sudurpaschim Royals
    { teamIndex: 5, name: 'Brandon McMullen', role: 'ALL_ROUNDER', credits: 9.5, age: 25, exp: 5, jersey: '17' },
    { teamIndex: 5, name: 'Saif Zaib', role: 'ALL_ROUNDER', credits: 8.5, age: 25, exp: 6, jersey: '4' },
    
    // Karnali Yaks
    { teamIndex: 6, name: 'William Bosisto', role: 'BATSMAN', credits: 9.0, age: 32, exp: 12, jersey: '6' },
    { teamIndex: 6, name: 'Dev Khanal', role: 'ALL_ROUNDER', credits: 8.0, age: 24, exp: 4, jersey: '8' },
    
    // Janakpur Bolts
    { teamIndex: 7, name: 'James Neesham', role: 'ALL_ROUNDER', credits: 10.0, age: 34, exp: 14, jersey: '25' },
    { teamIndex: 7, name: 'Lahiru Milantha', role: 'ALL_ROUNDER', credits: 9.0, age: 27, exp: 8, jersey: '12' }
  ];

  for (const player of otherTeamPlayers) {
    const createdPlayer = await prisma.player.create({
      data: {
        name: player.name,
        teamId: createdTeams[player.teamIndex].id,
        role: player.role,
        creditValue: player.credits,
        espnId: `npl-${player.name.toLowerCase().replace(/\s+/g, '-')}`,
        age: player.age,
        experience: player.exp,
        jersey: player.jersey
      }
    });
    allPlayers.push(createdPlayer);
  }

  console.log('✅ NPL players created');

  // Create demo users
  console.log('👤 Creating demo users...');
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const users = await Promise.all([
    prisma.user.create({
      data: {
        username: 'npl_fan',
        email: 'npl@example.com',
        passwordHash: hashedPassword,
        favouriteTeamId: createdTeams[0].id, // Kathmandu Gurkhas
        role: 'user'
      }
    }),
    prisma.user.create({
      data: {
        username: 'admin_npl',
        email: 'admin@npl.com',
        passwordHash: hashedPassword,
        favouriteTeamId: createdTeams[1].id, // Chitwan Rhinos
        role: 'admin'
      }
    }),
    prisma.user.create({
      data: {
        username: 'cricket_lover',
        email: 'cricket@example.com',
        passwordHash: hashedPassword,
        favouriteTeamId: createdTeams[2].id, // Pokhara Avengers
        role: 'user'
      }
    })
  ]);

  console.log('✅ Demo users created');

  // Create NPL 2024 league
  console.log('🏆 Creating NPL 2024 league...');
  const nplLeague = await prisma.league.create({
    data: {
      name: 'Nepal Premier League 2024',
      startDate: new Date('2024-11-30'),
      endDate: new Date('2024-12-21')
    }
  });

  console.log('✅ NPL 2024 league created');

  // Create NPL 2024 matches
  console.log('⚽ Creating NPL 2024 matches...');
  const matches = await Promise.all([
    // League Stage Matches
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[0].id, // Kathmandu Gurkhas
        team2Id: createdTeams[1].id, // Chitwan Rhinos
        matchDate: new Date('2024-11-30T08:30:00Z'),
        stage: 'league',
        format: 'T20',
        status: 'completed',
        espnId: 'npl-2024-match-1'
      }
    }),
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[2].id, // Pokhara Avengers
        team2Id: createdTeams[3].id, // Lumbini Lions
        matchDate: new Date('2024-12-01T08:30:00Z'),
        stage: 'league',
        format: 'T20',
        status: 'completed',
        espnId: 'npl-2024-match-2'
      }
    }),
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[4].id, // Biratnagar Kings
        team2Id: createdTeams[5].id, // Sudurpaschim Royals
        matchDate: new Date('2024-12-02T08:30:00Z'),
        stage: 'league',
        format: 'T20',
        status: 'completed',
        espnId: 'npl-2024-match-3'
      }
    }),
    // Semi-finals and Final
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[0].id, // Kathmandu Gurkhas
        team2Id: createdTeams[2].id, // Pokhara Avengers
        matchDate: new Date('2024-12-15T08:30:00Z'),
        stage: 'semi',
        format: 'T20',
        status: 'upcoming',
        espnId: 'npl-2024-semi-1'
      }
    }),
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[1].id, // Chitwan Rhinos
        team2Id: createdTeams[4].id, // Biratnagar Kings
        matchDate: new Date('2024-12-16T08:30:00Z'),
        stage: 'semi',
        format: 'T20',
        status: 'upcoming',
        espnId: 'npl-2024-semi-2'
      }
    }),
    prisma.match.create({
      data: {
        leagueId: nplLeague.id,
        team1Id: createdTeams[0].id, // TBD
        team2Id: createdTeams[1].id, // TBD
        matchDate: new Date('2024-12-21T08:30:00Z'),
        stage: 'final',
        format: 'T20',
        status: 'upcoming',
        espnId: 'npl-2024-final'
      }
    })
  ]);

  console.log('✅ NPL 2024 matches created');

  // Create sample fantasy team
  console.log('🏏 Creating sample fantasy team...');
  const fantasyTeam = await prisma.fantasyTeam.create({
    data: {
      userId: users[0].id,
      matchId: matches[0].id,
      name: 'Gurkhas vs Rhinos Dream Team',
      favouriteTeamId: createdTeams[0].id, // Kathmandu Gurkhas (1.25x multiplier)
      totalCreditsUsed: 100,
      maxCreditsAllowed: 100
    }
  });

  // Add 11 players to fantasy team (mix from both teams)
  const fantasyPlayers = allPlayers.slice(0, 11); // First 11 players
  for (let i = 0; i < fantasyPlayers.length; i++) {
    await prisma.fantasyTeamPlayer.create({
      data: {
        fantasyTeamId: fantasyTeam.id,
        playerId: fantasyPlayers[i].id,
        isCaptain: i === 0, // First player is captain
        isViceCaptain: i === 1 // Second player is vice-captain
      }
    });
  }

  console.log('✅ Fantasy team created');

  // Create sample player match stats
  console.log('📊 Creating player match statistics...');
  await Promise.all([
    prisma.playerMatchStats.create({
      data: {
        playerId: allPlayers[0].id, // Karan KC
        matchId: matches[0].id,
        wickets: 3,
        oversBowled: 4.0,
        runsConceded: 28,
        economyRate: 7.0,
        fantasyPoints: 32.0,
        isInPlayingEleven: true
      }
    }),
    prisma.playerMatchStats.create({
      data: {
        playerId: allPlayers[1].id, // Dipendra Singh Airee
        matchId: matches[0].id,
        runs: 67,
        ballsFaced: 45,
        fours: 6,
        sixes: 2,
        strikeRate: 148.89,
        wickets: 1,
        oversBowled: 2.0,
        runsConceded: 15,
        fantasyPoints: 85.5,
        isInPlayingEleven: true
      }
    }),
    prisma.playerMatchStats.create({
      data: {
        playerId: allPlayers[6].id, // Ravi Bopara
        matchId: matches[0].id,
        runs: 78,
        ballsFaced: 52,
        fours: 8,
        sixes: 3,
        strikeRate: 150.0,
        wickets: 2,
        oversBowled: 3.0,
        runsConceded: 22,
        fantasyPoints: 112.0,
        isInPlayingEleven: true
      }
    })
  ]);

  console.log('✅ Player match statistics created');

  console.log('🎉 NPL 2024 database seeded successfully!');
  console.log('\n📊 NPL 2024 Data Summary:');
  console.log(`🏟️ Teams: ${createdTeams.length}`);
  console.log(`👥 Players: ${allPlayers.length}`);
  console.log(`👤 Users: ${users.length}`);
  console.log(`🏆 Leagues: 1 (NPL 2024)`);
  console.log(`⚽ Matches: ${matches.length}`);
  console.log(`🏏 Fantasy Teams: 1`);
  console.log('\n🔗 Access Prisma Studio: http://localhost:5555');
  console.log('📱 Demo Login: npl_fan / password123');
  console.log('🔑 Admin Login: admin_npl / password123');
}

// Run the seed function
if (require.main === module) {
  seedNPL2024()
    .catch((e) => {
      console.error('❌ Error seeding NPL 2024 data:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = seedNPL2024;
