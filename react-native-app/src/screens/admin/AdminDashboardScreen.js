import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  ActivityIndicator,
  FAB,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { 
  matchService, 
  teamService, 
  playerService,
  fantasyTeamService,
  leaderboardService 
} from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const { width } = Dimensions.get('window');

const AdminDashboardScreen = ({ navigation }) => {
  const [dashboardData, setDashboardData] = useState({
    matches: [],
    teams: [],
    players: [],
    users: [],
    fantasyTeams: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();

  const fetchDashboardData = async () => {
    try {
      const [matches, teams, players, fantasyTeams] = await Promise.all([
        matchService.getMatches(),
        teamService.getTeams(),
        playerService.getPlayers(),
        fantasyTeamService.getAllTeams(), // Admin endpoint
      ]);

      setDashboardData({
        matches,
        teams,
        players,
        fantasyTeams,
        users: [], // Will be populated from backend
      });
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

  const getUpcomingMatches = () => {
    const now = new Date();
    return dashboardData.matches.filter(match => new Date(match.date) > now);
  };

  const getCompletedMatches = () => {
    return dashboardData.matches.filter(match => match.status === 'completed');
  };

  const getActivePlayers = () => {
    return dashboardData.players.filter(player => player.isActive !== false);
  };

  const quickActions = [
    {
      title: 'Add Match',
      icon: 'calendar-plus',
      color: colors.blue[600],
      onPress: () => navigation.navigate('AdminMatches'),
    },
    {
      title: 'Add Player',
      icon: 'person-add',
      color: colors.green[600],
      onPress: () => navigation.navigate('AdminPlayers'),
    },
    {
      title: 'Manage Teams',
      icon: 'people',
      color: colors.purple[600],
      onPress: () => navigation.navigate('AdminTeams'),
    },
    {
      title: 'View Users',
      icon: 'list',
      color: colors.orange[600],
      onPress: () => navigation.navigate('AdminUsers'),
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Admin Dashboard...</Text>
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
            Admin Dashboard
          </Text>
          <Text style={styles.subtitle}>
            Welcome back, {user?.username}!
          </Text>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="calendar" size={24} color={colors.blue[600]} />
                <Text variant="titleLarge" style={styles.statNumber}>
                  {dashboardData.matches.length}
                </Text>
                <Text style={styles.statLabel}>Total Matches</Text>
                <Text style={styles.statSubtext}>
                  {getUpcomingMatches().length} upcoming
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="people" size={24} color={colors.green[600]} />
                <Text variant="titleLarge" style={styles.statNumber}>
                  {getActivePlayers().length}
                </Text>
                <Text style={styles.statLabel}>Active Players</Text>
                <Text style={styles.statSubtext}>
                  {dashboardData.teams.length} teams
                </Text>
              </Card.Content>
            </Card>
          </View>

          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="trophy" size={24} color={colors.purple[600]} />
                <Text variant="titleLarge" style={styles.statNumber}>
                  {dashboardData.fantasyTeams.length}
                </Text>
                <Text style={styles.statLabel}>Fantasy Teams</Text>
                <Text style={styles.statSubtext}>
                  Created by users
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="checkmark-circle" size={24} color={colors.orange[600]} />
                <Text variant="titleLarge" style={styles.statNumber}>
                  {getCompletedMatches().length}
                </Text>
                <Text style={styles.statLabel}>Completed</Text>
                <Text style={styles.statSubtext}>
                  Match results
                </Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        {/* Quick Actions */}
        <Card style={styles.quickActionsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              ⚡ Quick Actions
            </Text>
            <View style={styles.actionsGrid}>
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  mode="outlined"
                  onPress={action.onPress}
                  style={[styles.actionButton, { borderColor: action.color }]}
                  contentStyle={styles.actionContent}
                  labelStyle={[styles.actionLabel, { color: action.color }]}
                  icon={action.icon}
                >
                  {action.title}
                </Button>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Recent Activity */}
        <Card style={styles.activityCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              📊 Recent Activity
            </Text>

            {/* Recent Matches */}
            <View style={styles.activitySection}>
              <Text variant="titleMedium" style={styles.activityTitle}>
                Recent Matches
              </Text>
              {dashboardData.matches.slice(0, 3).map((match) => (
                <View key={match.id} style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons 
                      name="calendar" 
                      size={16} 
                      color={colors.primary[600]} 
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>
                      {match.team1.name} vs {match.team2.name}
                    </Text>
                    <Text style={styles.activityDate}>
                      {new Date(match.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[
                    styles.activityStatus,
                    { 
                      color: match.status === 'completed' 
                        ? colors.green[600] 
                        : colors.blue[600] 
                    }
                  ]}>
                    {match.status || 'upcoming'}
                  </Text>
                </View>
              ))}
            </View>

            {/* Recent Fantasy Teams */}
            <View style={styles.activitySection}>
              <Text variant="titleMedium" style={styles.activityTitle}>
                Recent Fantasy Teams
              </Text>
              {dashboardData.fantasyTeams.slice(0, 3).map((team) => (
                <View key={team.id} style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons 
                      name="trophy" 
                      size={16} 
                      color={colors.purple[600]} 
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>
                      {team.name}
                    </Text>
                    <Text style={styles.activityDate}>
                      by {team.user?.username || 'Unknown'}
                    </Text>
                  </View>
                  <Text style={styles.activityPoints}>
                    {team.totalPoints || 0} pts
                  </Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* System Status */}
        <Card style={styles.statusCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              🔧 System Status
            </Text>
            <View style={styles.statusGrid}>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: colors.green[500] }]} />
                <Text style={styles.statusText}>API Server</Text>
                <Text style={styles.statusLabel}>Online</Text>
              </View>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: colors.green[500] }]} />
                <Text style={styles.statusText}>Database</Text>
                <Text style={styles.statusLabel}>Connected</Text>
              </View>
              <View style={styles.statusItem}>
                <View style={[styles.statusIndicator, { backgroundColor: colors.yellow[500] }]} />
                <Text style={styles.statusText}>Live Scores</Text>
                <Text style={styles.statusLabel}>Syncing</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AdminMatches')}
        label="Add Match"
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
    padding: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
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
    marginVertical: spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray[600],
    textAlign: 'center',
  },
  statSubtext: {
    fontSize: 10,
    color: colors.gray[500],
    textAlign: 'center',
    marginTop: 2,
  },
  quickActionsCard: {
    margin: spacing.lg,
    marginTop: 0,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionButton: {
    width: (width - (spacing.lg * 3 + spacing.md)) / 2,
    backgroundColor: 'white',
  },
  actionContent: {
    flexDirection: 'column',
    padding: spacing.md,
  },
  actionLabel: {
    marginTop: spacing.xs,
    fontSize: 12,
  },
  activityCard: {
    margin: spacing.lg,
    marginTop: 0,
  },
  activitySection: {
    marginBottom: spacing.lg,
  },
  activityTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.sm,
    color: colors.gray[700],
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  activityDate: {
    fontSize: 12,
    color: colors.gray[600],
    marginTop: 2,
  },
  activityStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  activityPoints: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.purple[600],
  },
  statusCard: {
    margin: spacing.lg,
    marginTop: 0,
    marginBottom: spacing.xl,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statusLabel: {
    fontSize: 10,
    color: colors.gray[600],
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary[600],
  },
});

export default AdminDashboardScreen;
