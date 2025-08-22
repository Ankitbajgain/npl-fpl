import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  FAB,
  Chip,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { matchService, fantasyTeamService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const DashboardScreen = ({ navigation }) => {
  const [matches, setMatches] = useState([]);
  const [userTeams, setUserTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();

  const fetchDashboardData = async () => {
    try {
      const [matchesData, teamsData] = await Promise.all([
        matchService.getMatches(),
        fantasyTeamService.getUserTeams(),
      ]);
      
      setMatches(matchesData.slice(0, 3)); // Show only next 3 matches
      setUserTeams(teamsData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const getMatchStatus = (match) => {
    const now = new Date();
    const matchDate = new Date(match.date);
    
    if (matchDate > now) return 'upcoming';
    if (match.status === 'completed') return 'completed';
    return 'live';
  };

  const getStatusChip = (status) => {
    const config = {
      upcoming: { color: colors.blue[600], text: 'Upcoming' },
      live: { color: colors.red[600], text: 'Live' },
      completed: { color: colors.green[600], text: 'Completed' },
    };
    
    return (
      <Chip
        style={{ backgroundColor: config[status].color }}
        textStyle={{ color: 'white' }}
        compact
      >
        {config[status].text}
      </Chip>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.welcome}>
            Welcome back, {user?.username}!
          </Text>
          <Text style={styles.subtitle}>
            Fantasy Cricket Pro Dashboard
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Ionicons name="trophy" size={24} color={colors.primary[600]} />
              <Text variant="titleMedium" style={styles.statNumber}>
                {userTeams.length}
              </Text>
              <Text style={styles.statLabel}>Teams Created</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Ionicons name="calendar" size={24} color={colors.green[600]} />
              <Text variant="titleMedium" style={styles.statNumber}>
                {matches.filter(m => getMatchStatus(m) === 'upcoming').length}
              </Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Next Matches */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Upcoming Matches
            </Text>
            <Button
              mode="text"
              onPress={() => navigation.navigate('Matches')}
              compact
            >
              View All
            </Button>
          </View>

          {matches.map((match) => (
            <Card key={match.id} style={styles.matchCard}>
              <Card.Content>
                <View style={styles.matchHeader}>
                  <Text variant="titleMedium" style={styles.matchTitle}>
                    {match.team1.name} vs {match.team2.name}
                  </Text>
                  {getStatusChip(getMatchStatus(match))}
                </View>
                
                <View style={styles.matchDetails}>
                  <View style={styles.matchInfo}>
                    <Ionicons name="calendar-outline" size={16} color={colors.gray[600]} />
                    <Text style={styles.matchDate}>
                      {new Date(match.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.matchInfo}>
                    <Ionicons name="time-outline" size={16} color={colors.gray[600]} />
                    <Text style={styles.matchTime}>
                      {new Date(match.date).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Text>
                  </View>
                </View>

                {getMatchStatus(match) === 'upcoming' && (
                  <Button
                    mode="contained"
                    onPress={() => navigation.navigate('CreateTeam', { matchId: match.id })}
                    style={styles.createTeamButton}
                    compact
                  >
                    Create Team
                  </Button>
                )}
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* My Teams */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              My Teams
            </Text>
          </View>

          {userTeams.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <Ionicons name="trophy-outline" size={48} color={colors.gray[400]} />
                <Text style={styles.emptyText}>No teams created yet</Text>
                <Text style={styles.emptySubtext}>
                  Create your first fantasy team for upcoming matches
                </Text>
              </Card.Content>
            </Card>
          ) : (
            userTeams.slice(0, 3).map((team) => (
              <Card key={team.id} style={styles.teamCard}>
                <Card.Content>
                  <View style={styles.teamHeader}>
                    <Text variant="titleMedium" style={styles.teamName}>
                      {team.name}
                    </Text>
                    <Text style={styles.teamPoints}>
                      {team.totalPoints || 0} pts
                    </Text>
                  </View>
                  <Text style={styles.teamMatch}>
                    {team.match?.team1?.name} vs {team.match?.team2?.name}
                  </Text>
                </Card.Content>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('Matches')}
        label="Create Team"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.gray[600],
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.primary[600],
  },
  welcome: {
    color: 'white',
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.primary[100],
    marginTop: spacing.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
  },
  statContent: {
    alignItems: 'center',
    padding: spacing.md,
  },
  statNumber: {
    fontWeight: 'bold',
    marginTop: spacing.xs,
  },
  statLabel: {
    color: colors.gray[600],
    fontSize: 12,
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: colors.gray[800],
  },
  matchCard: {
    marginBottom: spacing.md,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  matchTitle: {
    flex: 1,
    fontWeight: 'bold',
  },
  matchDetails: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  matchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  matchDate: {
    color: colors.gray[600],
    fontSize: 14,
  },
  matchTime: {
    color: colors.gray[600],
    fontSize: 14,
  },
  createTeamButton: {
    backgroundColor: colors.primary[600],
  },
  teamCard: {
    marginBottom: spacing.md,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  teamName: {
    fontWeight: 'bold',
  },
  teamPoints: {
    color: colors.green[600],
    fontWeight: 'bold',
  },
  teamMatch: {
    color: colors.gray[600],
    fontSize: 14,
  },
  emptyCard: {
    marginBottom: spacing.md,
  },
  emptyContent: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontWeight: 'bold',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    color: colors.gray[600],
    textAlign: 'center',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary[600],
  },
});

export default DashboardScreen;
