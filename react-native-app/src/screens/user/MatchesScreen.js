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
  Chip,
  ActivityIndicator,
  Searchbar,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { matchService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const MatchesScreen = ({ navigation }) => {
  const [matches, setMatches] = useState([]);
  const [filteredMatches, setFilteredMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const fetchMatches = async () => {
    try {
      const data = await matchService.getMatches();
      setMatches(data);
      filterMatches(data, selectedFilter, searchQuery);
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

  const filterMatches = (matchesData, filter, query) => {
    let filtered = matchesData;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter(match => getMatchStatus(match) === filter);
    }

    // Filter by search query
    if (query) {
      filtered = filtered.filter(match =>
        match.team1.name.toLowerCase().includes(query.toLowerCase()) ||
        match.team2.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredMatches(filtered);
  };

  const handleFilterChange = (filter) => {
    setSelectedFilter(filter);
    filterMatches(matches, filter, searchQuery);
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    filterMatches(matches, selectedFilter, query);
  };

  const getStatusChip = (status) => {
    const config = {
      upcoming: { color: colors.blue[600], text: 'Upcoming', icon: 'clock-outline' },
      live: { color: colors.red[600], text: 'Live', icon: 'radio' },
      completed: { color: colors.green[600], text: 'Completed', icon: 'checkmark-circle' },
    };
    
    return (
      <Chip
        style={{ backgroundColor: config[status].color }}
        textStyle={{ color: 'white' }}
        icon={config[status].icon}
        compact
      >
        {config[status].text}
      </Chip>
    );
  };

  const formatMatchDate = (date) => {
    const matchDate = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (matchDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (matchDate.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return matchDate.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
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
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Cricket Matches
        </Text>
        <Text style={styles.subtitle}>
          Create fantasy teams for upcoming matches
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search teams..."
          onChangeText={handleSearchChange}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      {/* Filter Chips */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {[
          { key: 'all', label: 'All Matches' },
          { key: 'upcoming', label: 'Upcoming' },
          { key: 'live', label: 'Live' },
          { key: 'completed', label: 'Completed' },
        ].map((filter) => (
          <Chip
            key={filter.key}
            mode={selectedFilter === filter.key ? 'flat' : 'outlined'}
            selected={selectedFilter === filter.key}
            onPress={() => handleFilterChange(filter.key)}
            style={[
              styles.filterChip,
              selectedFilter === filter.key && styles.selectedFilterChip,
            ]}
          >
            {filter.label}
          </Chip>
        ))}
      </ScrollView>

      {/* Matches List */}
      <ScrollView
        style={styles.matchesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredMatches.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="calendar-outline" size={48} color={colors.gray[400]} />
              <Text style={styles.emptyText}>No matches found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || selectedFilter !== 'all'
                  ? 'Try adjusting your search or filter'
                  : 'Check back later for upcoming matches'
                }
              </Text>
            </Card.Content>
          </Card>
        ) : (
          filteredMatches.map((match) => {
            const status = getMatchStatus(match);
            return (
              <Card key={match.id} style={styles.matchCard}>
                <Card.Content>
                  <View style={styles.matchHeader}>
                    <View style={styles.matchInfo}>
                      <Text style={styles.matchDate}>
                        {formatMatchDate(match.date)}
                      </Text>
                      <Text style={styles.matchTime}>
                        {new Date(match.date).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </Text>
                    </View>
                    {getStatusChip(status)}
                  </View>

                  <View style={styles.teamsContainer}>
                    <View style={styles.team}>
                      <Text style={styles.teamName}>{match.team1.name}</Text>
                      <Text style={styles.teamShort}>{match.team1.shortName}</Text>
                    </View>

                    <View style={styles.vsContainer}>
                      <Text style={styles.vsText}>VS</Text>
                    </View>

                    <View style={styles.team}>
                      <Text style={styles.teamName}>{match.team2.name}</Text>
                      <Text style={styles.teamShort}>{match.team2.shortName}</Text>
                    </View>
                  </View>

                  {status === 'completed' && match.result && (
                    <View style={styles.resultContainer}>
                      <Text style={styles.resultText}>
                        🏆 Winner: {match.result.winner?.name || 'TBD'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.actionContainer}>
                    {status === 'upcoming' ? (
                      <Button
                        mode="contained"
                        onPress={() => navigation.navigate('CreateTeam', { matchId: match.id })}
                        style={styles.actionButton}
                        icon="trophy"
                      >
                        Create Team
                      </Button>
                    ) : status === 'live' ? (
                      <Button
                        mode="outlined"
                        style={styles.actionButton}
                        icon="eye"
                      >
                        Watch Live
                      </Button>
                    ) : (
                      <Button
                        mode="outlined"
                        style={styles.actionButton}
                        icon="chart-box"
                      >
                        View Results
                      </Button>
                    )}
                  </View>
                </Card.Content>
              </Card>
            );
          })
        )}
      </ScrollView>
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
  searchContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  searchbar: {
    backgroundColor: 'white',
  },
  filterContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterContent: {
    gap: spacing.sm,
  },
  filterChip: {
    backgroundColor: 'white',
  },
  selectedFilterChip: {
    backgroundColor: colors.primary[100],
  },
  matchesList: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  emptyCard: {
    marginTop: spacing.xl,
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
  },
  matchCard: {
    marginBottom: spacing.md,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  matchInfo: {
    flex: 1,
  },
  matchDate: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  matchTime: {
    color: colors.gray[600],
    fontSize: 14,
    marginTop: 2,
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  team: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  teamShort: {
    color: colors.gray[600],
    fontSize: 12,
    marginTop: 2,
  },
  vsContainer: {
    paddingHorizontal: spacing.md,
  },
  vsText: {
    fontWeight: 'bold',
    color: colors.primary[600],
    fontSize: 14,
  },
  resultContainer: {
    backgroundColor: colors.green[50],
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  resultText: {
    color: colors.green[700],
    textAlign: 'center',
    fontWeight: 'bold',
  },
  actionContainer: {
    marginTop: spacing.sm,
  },
  actionButton: {
    backgroundColor: colors.primary[600],
  },
});

export default MatchesScreen;
