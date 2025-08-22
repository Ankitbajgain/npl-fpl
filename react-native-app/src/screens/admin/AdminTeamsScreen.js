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
  ActivityIndicator,
  FAB,
  Avatar,
  IconButton,
  Menu,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { teamService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const AdminTeamsScreen = ({ navigation }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState({});

  const fetchTeams = async () => {
    try {
      const data = await teamService.getTeams();
      setTeams(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load teams');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTeams();
  };

  const toggleMenu = (teamId) => {
    setMenuVisible(prev => ({
      ...prev,
      [teamId]: !prev[teamId],
    }));
  };

  const handleEditTeam = (team) => {
    setMenuVisible({});
    Alert.alert('Edit Team', `Edit team: ${team.name}`);
  };

  const handleDeleteTeam = (team) => {
    setMenuVisible({});
    Alert.alert(
      'Delete Team',
      `Are you sure you want to delete ${team.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Success', 'Team deleted successfully');
          }
        },
      ]
    );
  };

  const handleViewPlayers = (team) => {
    setMenuVisible({});
    Alert.alert('View Players', `View players for: ${team.name}`);
  };

  const getTeamInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Teams...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>{teams.length}</Text>
            <Text style={styles.statLabel}>Total Teams</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {teams.reduce((total, team) => total + (team.players?.length || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Total Players</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {Math.round(teams.reduce((total, team) => total + (team.players?.length || 0), 0) / teams.length) || 0}
            </Text>
            <Text style={styles.statLabel}>Avg Players</Text>
          </Card.Content>
        </Card>
      </View>

      <ScrollView
        style={styles.teamsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Card style={styles.teamsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              NPL Teams
            </Text>

            {teams.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={48} color={colors.gray[400]} />
                <Text style={styles.emptyText}>No teams found</Text>
                <Text style={styles.emptySubtext}>
                  Add your first team to get started
                </Text>
              </View>
            ) : (
              teams.map((team) => (
                <Card key={team.id} style={styles.teamCard}>
                  <Card.Content style={styles.teamContent}>
                    <View style={styles.teamInfo}>
                      <Avatar.Text 
                        size={60} 
                        label={getTeamInitials(team.name)} 
                        style={[styles.teamAvatar, { backgroundColor: team.color || colors.primary[600] }]}
                      />
                      <View style={styles.teamDetails}>
                        <Text style={styles.teamName}>{team.name}</Text>
                        <Text style={styles.teamShortName}>{team.shortName}</Text>
                        <Text style={styles.teamLocation}>
                          📍 {team.city || 'Nepal'}
                        </Text>
                        <View style={styles.teamStats}>
                          <View style={styles.statItem}>
                            <Ionicons name="people" size={14} color={colors.gray[600]} />
                            <Text style={styles.statText}>
                              {team.players?.length || 0} players
                            </Text>
                          </View>
                          <View style={styles.statItem}>
                            <Ionicons name="trophy" size={14} color={colors.gray[600]} />
                            <Text style={styles.statText}>
                              {team.matches?.length || 0} matches
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.teamActions}>
                      <Menu
                        visible={menuVisible[team.id]}
                        onDismiss={() => toggleMenu(team.id)}
                        anchor={
                          <IconButton
                            icon="dots-vertical"
                            onPress={() => toggleMenu(team.id)}
                          />
                        }
                      >
                        <Menu.Item
                          onPress={() => handleViewPlayers(team)}
                          title="View Players"
                          leadingIcon="people"
                        />
                        <Menu.Item
                          onPress={() => handleEditTeam(team)}
                          title="Edit Team"
                          leadingIcon="pencil"
                        />
                        <Divider />
                        <Menu.Item
                          onPress={() => handleDeleteTeam(team)}
                          title="Delete"
                          leadingIcon="delete"
                        />
                      </Menu>
                    </View>
                  </Card.Content>

                  {/* Team Quick Stats */}
                  <View style={styles.teamQuickStats}>
                    <View style={styles.quickStat}>
                      <Text style={styles.quickStatLabel}>Batsmen</Text>
                      <Text style={styles.quickStatValue}>
                        {team.players?.filter(p => p.role === 'batsman').length || 0}
                      </Text>
                    </View>
                    <View style={styles.quickStat}>
                      <Text style={styles.quickStatLabel}>Bowlers</Text>
                      <Text style={styles.quickStatValue}>
                        {team.players?.filter(p => p.role === 'bowler').length || 0}
                      </Text>
                    </View>
                    <View style={styles.quickStat}>
                      <Text style={styles.quickStatLabel}>All-rounders</Text>
                      <Text style={styles.quickStatValue}>
                        {team.players?.filter(p => p.role === 'allrounder').length || 0}
                      </Text>
                    </View>
                    <View style={styles.quickStat}>
                      <Text style={styles.quickStatLabel}>WK</Text>
                      <Text style={styles.quickStatValue}>
                        {team.players?.filter(p => p.role === 'wicketkeeper').length || 0}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => Alert.alert('Add Team', 'Navigate to add team form')}
        label="Add Team"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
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
    paddingVertical: spacing.sm,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary[600],
  },
  statLabel: {
    fontSize: 11,
    color: colors.gray[600],
    marginTop: 2,
  },
  teamsList: {
    flex: 1,
  },
  teamsCard: {
    margin: spacing.lg,
    marginTop: 0,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  emptyContainer: {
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
  },
  teamCard: {
    marginBottom: spacing.md,
  },
  teamContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  teamInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  teamAvatar: {
    marginRight: spacing.md,
  },
  teamDetails: {
    flex: 1,
  },
  teamName: {
    fontWeight: 'bold',
    fontSize: 18,
    color: colors.gray[800],
  },
  teamShortName: {
    fontSize: 14,
    color: colors.primary[600],
    fontWeight: 'bold',
    marginTop: 2,
  },
  teamLocation: {
    fontSize: 12,
    color: colors.gray[600],
    marginTop: spacing.xs,
  },
  teamStats: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statText: {
    fontSize: 12,
    color: colors.gray[600],
  },
  teamActions: {
    justifyContent: 'flex-start',
  },
  teamQuickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  quickStat: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  quickStatLabel: {
    fontSize: 10,
    color: colors.gray[600],
    marginBottom: 2,
  },
  quickStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary[600],
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary[600],
  },
});

export default AdminTeamsScreen;
