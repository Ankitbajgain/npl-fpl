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
  Chip,
  List,
  IconButton,
  Menu,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { matchService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const AdminMatchesScreen = ({ navigation }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState({});

  const fetchMatches = async () => {
    try {
      const data = await matchService.getMatches();
      setMatches(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load matches');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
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

  const toggleMenu = (matchId) => {
    setMenuVisible(prev => ({
      ...prev,
      [matchId]: !prev[matchId],
    }));
  };

  const handleEditMatch = (match) => {
    setMenuVisible({});
    // Navigate to edit match screen
    Alert.alert('Edit Match', `Edit match: ${match.team1.name} vs ${match.team2.name}`);
  };

  const handleDeleteMatch = (match) => {
    setMenuVisible({});
    Alert.alert(
      'Delete Match',
      `Are you sure you want to delete the match: ${match.team1.name} vs ${match.team2.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            // Delete match logic
            Alert.alert('Success', 'Match deleted successfully');
          }
        },
      ]
    );
  };

  const handleAddResult = (match) => {
    setMenuVisible({});
    // Navigate to add result screen
    Alert.alert('Add Result', `Add result for: ${match.team1.name} vs ${match.team2.name}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Matches...</Text>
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
        {/* Header Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>
                {matches.filter(m => getMatchStatus(m) === 'upcoming').length}
              </Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>
                {matches.filter(m => getMatchStatus(m) === 'live').length}
              </Text>
              <Text style={styles.statLabel}>Live</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>
                {matches.filter(m => getMatchStatus(m) === 'completed').length}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Matches List */}
        <Card style={styles.matchesCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              All Matches
            </Text>

            {matches.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-outline" size={48} color={colors.gray[400]} />
                <Text style={styles.emptyText}>No matches found</Text>
                <Text style={styles.emptySubtext}>
                  Add your first match to get started
                </Text>
              </View>
            ) : (
              matches.map((match) => {
                const status = getMatchStatus(match);
                return (
                  <Card key={match.id} style={styles.matchCard}>
                    <Card.Content>
                      <View style={styles.matchHeader}>
                        <View style={styles.matchInfo}>
                          <Text style={styles.matchTitle}>
                            {match.team1.name} vs {match.team2.name}
                          </Text>
                          <Text style={styles.matchDate}>
                            {new Date(match.date).toLocaleDateString()} at{' '}
                            {new Date(match.date).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </Text>
                        </View>
                        <View style={styles.matchActions}>
                          {getStatusChip(status)}
                          <Menu
                            visible={menuVisible[match.id]}
                            onDismiss={() => toggleMenu(match.id)}
                            anchor={
                              <IconButton
                                icon="dots-vertical"
                                onPress={() => toggleMenu(match.id)}
                              />
                            }
                          >
                            <Menu.Item
                              onPress={() => handleEditMatch(match)}
                              title="Edit Match"
                              leadingIcon="pencil"
                            />
                            {status === 'completed' ? (
                              <Menu.Item
                                onPress={() => handleAddResult(match)}
                                title="Edit Result"
                                leadingIcon="trophy"
                              />
                            ) : status === 'live' ? (
                              <Menu.Item
                                onPress={() => handleAddResult(match)}
                                title="Add Result"
                                leadingIcon="trophy"
                              />
                            ) : null}
                            <Divider />
                            <Menu.Item
                              onPress={() => handleDeleteMatch(match)}
                              title="Delete"
                              leadingIcon="delete"
                            />
                          </Menu>
                        </View>
                      </View>

                      {match.result && (
                        <View style={styles.resultContainer}>
                          <Text style={styles.resultText}>
                            🏆 Winner: {match.result.winner?.name || 'TBD'}
                          </Text>
                          {match.result.margin && (
                            <Text style={styles.resultMargin}>
                              {match.result.margin}
                            </Text>
                          )}
                        </View>
                      )}

                      <View style={styles.matchStats}>
                        <View style={styles.statItem}>
                          <Ionicons name="people" size={16} color={colors.gray[600]} />
                          <Text style={styles.statText}>
                            Fantasy Teams: {match.fantasyTeams?.length || 0}
                          </Text>
                        </View>
                      </View>
                    </Card.Content>
                  </Card>
                );
              })
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => Alert.alert('Add Match', 'Navigate to add match form')}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary[600],
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray[600],
    marginTop: spacing.xs,
  },
  matchesCard: {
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
  matchCard: {
    marginBottom: spacing.md,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  matchInfo: {
    flex: 1,
  },
  matchTitle: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  matchDate: {
    color: colors.gray[600],
    fontSize: 14,
    marginTop: 4,
  },
  matchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  resultContainer: {
    backgroundColor: colors.green[50],
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  resultText: {
    color: colors.green[700],
    fontWeight: 'bold',
  },
  resultMargin: {
    color: colors.green[600],
    fontSize: 12,
    marginTop: 2,
  },
  matchStats: {
    marginTop: spacing.sm,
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
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary[600],
  },
});

export default AdminMatchesScreen;
