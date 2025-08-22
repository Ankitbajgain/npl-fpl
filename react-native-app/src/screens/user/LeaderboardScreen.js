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
  ActivityIndicator,
  Chip,
  DataTable,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { leaderboardService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const LeaderboardScreen = () => {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overall');

  const fetchLeaderboard = async () => {
    try {
      const data = await leaderboardService.getLeaderboard();
      setLeaderboardData(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load leaderboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaderboard();
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}`;
  };

  const getRankStyle = (rank) => {
    if (rank <= 3) {
      return {
        backgroundColor: rank === 1 ? colors.yellow[100] : 
                        rank === 2 ? colors.gray[100] : 
                        colors.orange[100],
        borderColor: rank === 1 ? colors.yellow[400] : 
                    rank === 2 ? colors.gray[400] : 
                    colors.orange[400],
        borderWidth: 1,
      };
    }
    return {};
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Leaderboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Leaderboard
        </Text>
        <Text style={styles.subtitle}>
          Fantasy Cricket Rankings
        </Text>
      </View>

      {/* Tab Selection */}
      <View style={styles.tabContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabContent}
        >
          {[
            { key: 'overall', label: 'Overall' },
            { key: 'weekly', label: 'This Week' },
            { key: 'monthly', label: 'This Month' },
          ].map((tab) => (
            <Chip
              key={tab.key}
              mode={selectedTab === tab.key ? 'flat' : 'outlined'}
              selected={selectedTab === tab.key}
              onPress={() => setSelectedTab(tab.key)}
              style={[
                styles.tabChip,
                selectedTab === tab.key && styles.selectedTabChip,
              ]}
            >
              {tab.label}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {/* Top 3 Podium */}
      {leaderboardData.length >= 3 && (
        <Card style={styles.podiumCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.podiumTitle}>
              🏆 Top Performers
            </Text>
            <View style={styles.podiumContainer}>
              {/* Second Place */}
              <View style={[styles.podiumPosition, styles.secondPlace]}>
                <View style={styles.podiumRank}>
                  <Text style={styles.podiumRankText}>🥈</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {leaderboardData[1]?.username}
                </Text>
                <Text style={styles.podiumPoints}>
                  {leaderboardData[1]?.totalPoints || 0} pts
                </Text>
              </View>

              {/* First Place */}
              <View style={[styles.podiumPosition, styles.firstPlace]}>
                <View style={styles.podiumRank}>
                  <Text style={styles.podiumRankText}>🥇</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {leaderboardData[0]?.username}
                </Text>
                <Text style={styles.podiumPoints}>
                  {leaderboardData[0]?.totalPoints || 0} pts
                </Text>
              </View>

              {/* Third Place */}
              <View style={[styles.podiumPosition, styles.thirdPlace]}>
                <View style={styles.podiumRank}>
                  <Text style={styles.podiumRankText}>🥉</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {leaderboardData[2]?.username}
                </Text>
                <Text style={styles.podiumPoints}>
                  {leaderboardData[2]?.totalPoints || 0} pts
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Leaderboard Table */}
      <Card style={styles.tableCard}>
        <Card.Content style={styles.tableContent}>
          <Text variant="titleMedium" style={styles.tableTitle}>
            Rankings
          </Text>
          
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <DataTable>
              <DataTable.Header>
                <DataTable.Title style={styles.rankColumn}>Rank</DataTable.Title>
                <DataTable.Title style={styles.nameColumn}>Player</DataTable.Title>
                <DataTable.Title style={styles.teamsColumn} numeric>Teams</DataTable.Title>
                <DataTable.Title style={styles.pointsColumn} numeric>Points</DataTable.Title>
              </DataTable.Header>

              {leaderboardData.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="trophy-outline" size={48} color={colors.gray[400]} />
                  <Text style={styles.emptyText}>No rankings available</Text>
                  <Text style={styles.emptySubtext}>
                    Rankings will appear once matches are completed
                  </Text>
                </View>
              ) : (
                leaderboardData.map((user, index) => {
                  const rank = index + 1;
                  return (
                    <DataTable.Row 
                      key={user.id || index} 
                      style={getRankStyle(rank)}
                    >
                      <DataTable.Cell style={styles.rankColumn}>
                        <View style={styles.rankCell}>
                          <Text style={styles.rankText}>
                            {getRankIcon(rank)}
                          </Text>
                        </View>
                      </DataTable.Cell>
                      
                      <DataTable.Cell style={styles.nameColumn}>
                        <View style={styles.nameCell}>
                          <Text style={styles.usernameText} numberOfLines={1}>
                            {user.username}
                          </Text>
                          {user.teamCount && (
                            <Text style={styles.teamCountText}>
                              {user.teamCount} teams
                            </Text>
                          )}
                        </View>
                      </DataTable.Cell>
                      
                      <DataTable.Cell style={styles.teamsColumn} numeric>
                        <Text style={styles.dataText}>
                          {user.fantasyTeams?.length || user.teamCount || 0}
                        </Text>
                      </DataTable.Cell>
                      
                      <DataTable.Cell style={styles.pointsColumn} numeric>
                        <Text style={[styles.dataText, styles.pointsText]}>
                          {user.totalPoints || 0}
                        </Text>
                      </DataTable.Cell>
                    </DataTable.Row>
                  );
                })
              )}
            </DataTable>
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Legend */}
      <Card style={styles.legendCard}>
        <Card.Content>
          <Text variant="titleSmall" style={styles.legendTitle}>
            Points System
          </Text>
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <Text style={styles.legendLabel}>Run:</Text>
              <Text style={styles.legendValue}>1 pt</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={styles.legendLabel}>4s/6s:</Text>
              <Text style={styles.legendValue}>1/2 pts</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={styles.legendLabel}>Wicket:</Text>
              <Text style={styles.legendValue}>25 pts</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={styles.legendLabel}>Captain:</Text>
              <Text style={styles.legendValue}>2x pts</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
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
  header: {
    padding: spacing.lg,
    backgroundColor: colors.primary[600],
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
  },
  subtitle: {
    color: colors.primary[100],
    marginTop: spacing.xs,
  },
  tabContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  tabContent: {
    gap: spacing.sm,
  },
  tabChip: {
    backgroundColor: 'white',
  },
  selectedTabChip: {
    backgroundColor: colors.primary[100],
  },
  podiumCard: {
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  podiumTitle: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: spacing.lg,
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    height: 120,
  },
  podiumPosition: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  firstPlace: {
    height: 100,
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  secondPlace: {
    height: 80,
    justifyContent: 'flex-end',
  },
  thirdPlace: {
    height: 60,
    justifyContent: 'flex-end',
  },
  podiumRank: {
    marginBottom: spacing.sm,
  },
  podiumRankText: {
    fontSize: 24,
  },
  podiumName: {
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  podiumPoints: {
    fontSize: 11,
    color: colors.primary[600],
    fontWeight: 'bold',
  },
  tableCard: {
    margin: spacing.lg,
    marginTop: 0,
    flex: 1,
  },
  tableContent: {
    padding: 0,
    flex: 1,
  },
  tableTitle: {
    fontWeight: 'bold',
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  rankColumn: {
    flex: 0.8,
  },
  nameColumn: {
    flex: 2,
  },
  teamsColumn: {
    flex: 1,
  },
  pointsColumn: {
    flex: 1.2,
  },
  rankCell: {
    alignItems: 'center',
  },
  rankText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  nameCell: {
    flex: 1,
  },
  usernameText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  teamCountText: {
    fontSize: 12,
    color: colors.gray[600],
    marginTop: 2,
  },
  dataText: {
    fontSize: 14,
  },
  pointsText: {
    fontWeight: 'bold',
    color: colors.primary[600],
  },
  emptyContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.lg,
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
  legendCard: {
    margin: spacing.lg,
    marginTop: 0,
  },
  legendTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.sm,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  legendLabel: {
    fontSize: 12,
    color: colors.gray[600],
    marginRight: spacing.xs,
  },
  legendValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary[600],
  },
});

export default LeaderboardScreen;
