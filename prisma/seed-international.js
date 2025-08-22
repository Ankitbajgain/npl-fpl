const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌍 Seeding international cricket data...');

  // Create International Leagues
  const leagues = [
    {
      name: 'Indian Premier League',
      shortName: 'IPL',
      country: 'India',
      leagueType: 'T20',
      season: '2024',
      description: 'The most popular T20 cricket league in the world',
      startDate: new Date('2024-03-22'),
      endDate: new Date('2024-05-26'),
    },
    {
      name: 'ICC T20 World Cup',
      shortName: 'T20 WC',
      country: 'International',
      leagueType: 'T20',
      season: '2024',
      description: 'ICC T20 World Cup 2024',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-06-29'),
    },
    {
      name: 'Big Bash League',
      shortName: 'BBL',
      country: 'Australia',
      leagueType: 'T20',
      season: '2024-25',
      description: 'Australia\'s premier T20 competition',
      startDate: new Date('2024-12-15'),
      endDate: new Date('2025-01-27'),
    },
    {
      name: 'Caribbean Premier League',
      shortName: 'CPL',
      country: 'West Indies',
      leagueType: 'T20',
      season: '2024',
      description: 'Caribbean Premier League T20',
      startDate: new Date('2024-08-29'),
      endDate: new Date('2024-10-07'),
    },
    {
      name: 'Pakistan Super League',
      shortName: 'PSL',
      country: 'Pakistan',
      leagueType: 'T20',
      season: '2024',
      description: 'Pakistan Super League',
      startDate: new Date('2024-02-17'),
      endDate: new Date('2024-03-18'),
    },
    {
      name: 'Nepal Premier League',
      shortName: 'NPL',
      country: 'Nepal',
      leagueType: 'T20',
      season: '2024',
      description: 'Nepal Premier League',
      startDate: new Date('2024-11-30'),
      endDate: new Date('2024-12-21'),
    },
  ];

  const createdLeagues = {};
  for (const league of leagues) {
    const existing = await prisma.league.findFirst({
      where: { name: league.name }
    });

    if (existing) {
      createdLeagues[league.shortName] = existing;
      console.log(`⚡ League exists: ${league.name}`);
    } else {
      const created = await prisma.league.create({
        data: league
      });
      createdLeagues[league.shortName] = created;
      console.log(`✅ Created league: ${league.name}`);
    }
  }

  // Create International Teams
  const teams = [
    // IPL Teams
    { name: 'Mumbai Indians', shortCode: 'MI', country: 'India', city: 'Mumbai', teamType: 'Franchise' },
    { name: 'Chennai Super Kings', shortCode: 'CSK', country: 'India', city: 'Chennai', teamType: 'Franchise' },
    { name: 'Royal Challengers Bangalore', shortCode: 'RCB', country: 'India', city: 'Bangalore', teamType: 'Franchise' },
    { name: 'Kolkata Knight Riders', shortCode: 'KKR', country: 'India', city: 'Kolkata', teamType: 'Franchise' },
    { name: 'Delhi Capitals', shortCode: 'DC', country: 'India', city: 'Delhi', teamType: 'Franchise' },
    { name: 'Punjab Kings', shortCode: 'PBKS', country: 'India', city: 'Punjab', teamType: 'Franchise' },
    { name: 'Rajasthan Royals', shortCode: 'RR', country: 'India', city: 'Jaipur', teamType: 'Franchise' },
    { name: 'Sunrisers Hyderabad', shortCode: 'SRH', country: 'India', city: 'Hyderabad', teamType: 'Franchise' },
    
    // International Teams
    { name: 'India', shortCode: 'IND', country: 'India', teamType: 'National' },
    { name: 'Australia', shortCode: 'AUS', country: 'Australia', teamType: 'National' },
    { name: 'England', shortCode: 'ENG', country: 'England', teamType: 'National' },
    { name: 'South Africa', shortCode: 'SA', country: 'South Africa', teamType: 'National' },
    { name: 'New Zealand', shortCode: 'NZ', country: 'New Zealand', teamType: 'National' },
    { name: 'Pakistan', shortCode: 'PAK', country: 'Pakistan', teamType: 'National' },
    { name: 'West Indies', shortCode: 'WI', country: 'West Indies', teamType: 'National' },
    { name: 'Sri Lanka', shortCode: 'SL', country: 'Sri Lanka', teamType: 'National' },
    { name: 'Bangladesh', shortCode: 'BAN', country: 'Bangladesh', teamType: 'National' },
    { name: 'Afghanistan', shortCode: 'AFG', country: 'Afghanistan', teamType: 'National' },
    { name: 'Nepal', shortCode: 'NEP', country: 'Nepal', teamType: 'National' },
    
    // NPL Teams
    { name: 'Kathmandu Gurkhas', shortCode: 'KTG', country: 'Nepal', city: 'Kathmandu', teamType: 'Club' },
    { name: 'Pokhara Avengers', shortCode: 'PKR', country: 'Nepal', city: 'Pokhara', teamType: 'Club' },
    { name: 'Chitwan Rhinos', shortCode: 'CTW', country: 'Nepal', city: 'Chitwan', teamType: 'Club' },
    { name: 'Biratnagar Kings', shortCode: 'BRT', country: 'Nepal', city: 'Biratnagar', teamType: 'Club' },
    { name: 'Janakpur Bolts', shortCode: 'JNK', country: 'Nepal', city: 'Janakpur', teamType: 'Club' },
    { name: 'Lumbini Lions', shortCode: 'LMB', country: 'Nepal', city: 'Lumbini', teamType: 'Club' },
    { name: 'Sudurpaschim Royals', shortCode: 'SPR', country: 'Nepal', city: 'Dhangadhi', teamType: 'Club' },
    { name: 'Karnali Yaks', shortCode: 'KRN', country: 'Nepal', city: 'Surkhet', teamType: 'Club' },
  ];

  const createdTeams = {};
  for (const team of teams) {
    const existing = await prisma.team.findFirst({
      where: { name: team.name }
    });

    if (existing) {
      createdTeams[team.shortCode] = existing;
      console.log(`⚡ Team exists: ${team.name}`);
    } else {
      // Create team with shortName instead of shortCode
      const teamData = { ...team };
      teamData.shortName = team.shortCode;
      delete teamData.shortCode;
      
      const created = await prisma.team.create({
        data: teamData
      });
      createdTeams[team.shortCode] = created;
      console.log(`✅ Created team: ${team.name}`);
    }
  }

  // Create sample international players
  const internationalPlayers = [
    // India players
    { name: 'Virat Kohli', role: 'Batsman', teamCode: 'IND', nationality: 'India', battingStyle: 'right-hand', creditValue: 11 },
    { name: 'Rohit Sharma', role: 'Batsman', teamCode: 'IND', nationality: 'India', battingStyle: 'right-hand', creditValue: 10 },
    { name: 'MS Dhoni', role: 'Wicket-keeper', teamCode: 'IND', nationality: 'India', battingStyle: 'right-hand', creditValue: 10 },
    { name: 'Jasprit Bumrah', role: 'Bowler', teamCode: 'IND', nationality: 'India', bowlingStyle: 'right-arm-fast', creditValue: 9 },
    { name: 'Hardik Pandya', role: 'All-rounder', teamCode: 'IND', nationality: 'India', battingStyle: 'right-hand', bowlingStyle: 'right-arm-medium', creditValue: 9 },
    
    // Australia players
    { name: 'Steve Smith', role: 'Batsman', teamCode: 'AUS', nationality: 'Australia', battingStyle: 'right-hand', creditValue: 10 },
    { name: 'David Warner', role: 'Batsman', teamCode: 'AUS', nationality: 'Australia', battingStyle: 'left-hand', creditValue: 9 },
    { name: 'Glenn Maxwell', role: 'All-rounder', teamCode: 'AUS', nationality: 'Australia', battingStyle: 'right-hand', bowlingStyle: 'right-arm-offbreak', creditValue: 9 },
    { name: 'Pat Cummins', role: 'Bowler', teamCode: 'AUS', nationality: 'Australia', bowlingStyle: 'right-arm-fast', creditValue: 9 },
    { name: 'Alex Carey', role: 'Wicket-keeper', teamCode: 'AUS', nationality: 'Australia', battingStyle: 'left-hand', creditValue: 8 },
    
    // England players
    { name: 'Jos Buttler', role: 'Wicket-keeper', teamCode: 'ENG', nationality: 'England', battingStyle: 'right-hand', creditValue: 9 },
    { name: 'Harry Brook', role: 'Batsman', teamCode: 'ENG', nationality: 'England', battingStyle: 'right-hand', creditValue: 9 },
    { name: 'Ben Stokes', role: 'All-rounder', teamCode: 'ENG', nationality: 'England', battingStyle: 'left-hand', bowlingStyle: 'right-arm-medium', creditValue: 10 },
    { name: 'Jofra Archer', role: 'Bowler', teamCode: 'ENG', nationality: 'England', bowlingStyle: 'right-arm-fast', creditValue: 8 },
    
    // Nepal players
    { name: 'Paras Khadka', role: 'All-rounder', teamCode: 'NEP', nationality: 'Nepal', battingStyle: 'right-hand', bowlingStyle: 'right-arm-medium', creditValue: 8 },
    { name: 'Sandeep Lamichhane', role: 'Bowler', teamCode: 'NEP', nationality: 'Nepal', bowlingStyle: 'right-arm-legbreak', creditValue: 8 },
    { name: 'Gyanendra Malla', role: 'Batsman', teamCode: 'NEP', nationality: 'Nepal', battingStyle: 'right-hand', creditValue: 7 },
    { name: 'Dipendra Singh Airee', role: 'All-rounder', teamCode: 'NEP', nationality: 'Nepal', battingStyle: 'right-hand', bowlingStyle: 'right-arm-offbreak', creditValue: 7 },
    { name: 'Aasif Sheikh', role: 'Wicket-keeper', teamCode: 'NEP', nationality: 'Nepal', battingStyle: 'right-hand', creditValue: 7 },
  ];

  // Create international players
  console.log('👥 Creating international players...');
  for (const player of internationalPlayers) {
    const team = createdTeams[player.teamCode];
    if (team) {
      const existing = await prisma.player.findFirst({
        where: { 
          name: player.name,
          teamId: team.id
        }
      });

      if (existing) {
        console.log(`⚡ Player exists: ${player.name}`);
      } else {
        await prisma.player.create({
          data: {
            name: player.name,
            role: player.role,
            teamId: team.id,
            nationality: player.nationality,
            battingStyle: player.battingStyle,
            bowlingStyle: player.bowlingStyle,
            creditValue: player.creditValue,
          }
        });
        console.log(`✅ Created player: ${player.name}`);
      }
    }
  }

  // Create sample matches for different leagues
  const sampleMatches = [
    {
      league: 'IPL',
      team1: 'MI',
      team2: 'CSK',
      matchDate: new Date('2024-03-22T19:30:00Z'),
      venue: 'Wankhede Stadium',
      city: 'Mumbai',
      country: 'India',
      stage: 'League',
      format: 'T20',
    },
    {
      league: 'T20 WC',
      team1: 'IND',
      team2: 'PAK',
      matchDate: new Date('2024-06-09T14:30:00Z'),
      venue: 'Nassau County International Cricket Stadium',
      city: 'New York',
      country: 'USA',
      stage: 'Group',
      format: 'T20',
    },
    {
      league: 'NPL',
      team1: 'KTG',
      team2: 'PKR',
      matchDate: new Date('2024-11-30T13:00:00Z'),
      venue: 'Tribhuvan University International Cricket Ground',
      city: 'Kirtipur',
      country: 'Nepal',
      stage: 'League',
      format: 'T20',
    },
  ];

  for (const match of sampleMatches) {
    const league = createdLeagues[match.league];
    const team1 = createdTeams[match.team1];
    const team2 = createdTeams[match.team2];
    
    if (league && team1 && team2) {
      await prisma.match.create({
        data: {
          leagueId: league.id,
          team1Id: team1.id,
          team2Id: team2.id,
          startTime: match.matchDate,
          venue: match.venue,
          tournament: match.tournament || null,
          stage: match.stage,
          format: match.format,
        },
      });
      console.log(`✅ Created match: ${team1.name} vs ${team2.name}`);
    }
  }

  console.log('🎉 International cricket seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
