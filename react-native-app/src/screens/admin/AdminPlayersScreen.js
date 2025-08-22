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
  Avatar,
  IconButton,
  Menu,
  Searchbar,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { playerService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const AdminPlayersScreen = ({ navigation }) => {
  const [players, setPlayers] = useState([]);
  const [filteredPlayers, setFilteredPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [menuVisible, setMenuVisible] = useState({});

  const fetchPlayers = async () => {
    try {
      const data = await playerService.getPlayers();
      setPlayers(data);
      filterPlayers(data, selectedRole, searchQuery);
    } catch (error) {
      Alert.alert('Error', 'Failed to load players');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPlayers();
  };

  const filterPlayers = (playersData, role, query) => {
    let filtered = playersData;

    // Filter by role
    if (role !== 'all') {
      filtered = filtered.filter(player => player.role === role);
    }

    // Filter by search query
    if (query) {
      filtered = filtered.filter(player =>
        player.name.toLowerCase().includes(query.toLowerCase()) ||
        player.team.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredPlayers(filtered);
  };

  const handleRoleFilter = (role) => {
    setSelectedRole(role);
    filterPlayers(players, role, searchQuery);
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    filterPlayers(players, selectedRole, query);
  };

  const toggleMenu = (playerId) => {
    setMenuVisible(prev => ({
      ...prev,
      [playerId]: !prev[playerId],
    }));
  };

  const handleEditPlayer = (player) => {
    setMenuVisible({});
    Alert.alert('Edit Player', `Edit player: ${player.name}`);
  };

  const handleDeletePlayer = (player) => {
    setMenuVisible({});
    Alert.alert(
      'Delete Player',
      `Are you sure you want to delete ${player.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Success', 'Player deleted successfully');
          }
        },
      ]
    );
  };

  const handleToggleStatus = (player) => {
    setMenuVisible({});
    const newStatus = !player.isActive;
    Alert.alert(
      `${newStatus ? 'Activate' : 'Deactivate'} Player`,
      `${newStatus ? 'Activate' : 'Deactivate'} ${player.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: newStatus ? 'Activate' : 'Deactivate',
          onPress: () => {
            Alert.alert('Success', `Player ${newStatus ? 'activated' : 'deactivated'} successfully`);
          }
        },
      ]
    );
  };

  const getRoleIcon = (role) => {
    const icons = {
      wicketkeeper: 'shield',
      batsman: 'baseball',
      allrounder: 'star',
      bowler: 'tennis',
    };
    return icons[role] || 'person';
  };

  const getRoleColor = (role) => {
    const colors_map = {
      wicketkeeper: colors.blue[600],
      batsman: colors.green[600],
      allrounder: colors.purple[600],
      bowler: colors.red[600],
    };
    return colors_map[role] || colors.gray[600];
  };

  const getPlayersByRole = (role) => {
    return filteredPlayers.filter(player => player.role === role);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Players...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search players or teams..."
          onChangeText={handleSearchChange}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      {/* Role Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {[
          { key: 'all', label: 'All Players' },
          { key: 'wicketkeeper', label: 'Wicketkeepers' },
          { key: 'batsman', label: 'Batsmen' },
          { key: 'allrounder', label: 'All-rounders' },
          { key: 'bowler', label: 'Bowlers' },
        ].map((filter) => (
          <Chip
            key={filter.key}
            mode={selectedRole === filter.key ? 'flat' : 'outlined'}
            selected={selectedRole === filter.key}
            onPress={() => handleRoleFilter(filter.key)}
            style={[
              styles.filterChip,
              selectedRole === filter.key && styles.selectedFilterChip,
            ]}
          >
            {filter.label}
          </Chip>
        ))}
      </ScrollView>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>{players.length}</Text>
            <Text style={styles.statLabel}>Total Players</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {players.filter(p => p.isActive !== false).length}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {new Set(players.map(p => p.team?.name)).size}
            </Text>
            <Text style={styles.statLabel}>Teams</Text>
          </Card.Content>
        </Card>
      </View>

      <ScrollView
        style={styles.playersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredPlayers.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="people-outline" size={48} color={colors.gray[400]} />
              <Text style={styles.emptyText}>No players found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || selectedRole !== 'all'
                  ? 'Try adjusting your search or filter'
                  : 'Add your first player to get started'
                }
              </Text>
            </Card.Content>
          </Card>
        ) : (
          ['wicketkeeper', 'batsman', 'allrounder', 'bowler'].map((role) => {
            const rolePlayers = getPlayersByRole(role);
            if (rolePlayers.length === 0 && selectedRole === 'all') return null;
            if (selectedRole !== 'all' && selectedRole !== role) return null;
            
            return (
              <View key={role} style={styles.roleSection}>
                {selectedRole === 'all' && (
                  <Text variant="titleMedium" style={styles.roleTitle}>
                    <Ionicons 
                      name={getRoleIcon(role)} 
                      size={20} 
                      color={getRoleColor(role)} 
                    />
                    {' '}{role.charAt(0).toUpperCase() + role.slice(1)}s ({rolePlayers.length})
                  </Text>
                )}
                
                {rolePlayers.map((player) => (
                  <Card key={player.id} style={styles.playerCard}>
                    <Card.Content style={styles.playerContent}>
                      <View style={styles.playerInfo}>
                        <Avatar.Text 
                          size={50} 
                          label={player.name.split(' ').map(n => n[0]).join('')} 
                          style={{ backgroundColor: getRoleColor(player.role) }}
                        />
                        <View style={styles.playerDetails}>
                          <Text style={styles.playerName}>{player.name}</Text>
                          <Text style={styles.playerTeam}>{player.team?.name || 'No Team'}</Text>
                          <View style={styles.playerMeta}>
                            <Chip 
                              style={{ backgroundColor: getRoleColor(player.role) + '20' }}
                              textStyle={{ color: getRoleColor(player.role), fontSize: 10 }}
                              compact
                            >
                              {player.role}
                            </Chip>
                            <Text style={styles.playerCredits}>
                              ₹{player.credits || '8.5'}
                            </Text>
                          </View>
                        </View>
                      </View>
                      
                      <View style={styles.playerActions}>
                        {player.isActive === false && (
                          <Chip 
                            style={{ backgroundColor: colors.red[100] }}
                            textStyle={{ color: colors.red[700] }}
                            compact
                          >
                            Inactive
                          </Chip>
                        )}
                        
                        <Menu
                          visible={menuVisible[player.id]}
                          onDismiss={() => toggleMenu(player.id)}
                          anchor={
                            <IconButton
                              icon="dots-vertical"
                              onPress={() => toggleMenu(player.id)}
                            />
                          }
                        >
                          <Menu.Item
                            onPress={() => handleEditPlayer(player)}
                            title="Edit Player"
                            leadingIcon="pencil"
                          />
                          <Menu.Item
                            onPress={() => handleToggleStatus(player)}
                            title={player.isActive === false ? 'Activate' : 'Deactivate'}
                            leadingIcon={player.isActive === false ? 'play' : 'pause'}
                          />
                          <Divider />
                          <Menu.Item
                            onPress={() => handleDeletePlayer(player)}
                            title="Delete"
                            leadingIcon="delete"
                          />
                        </Menu>
                      </View>
                    </Card.Content>
                  </Card>
                ))}
              </View>
            );
          })
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => Alert.alert('Add Player', 'Navigate to add player form')}
        label="Add Player"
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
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
  playersList: {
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
  roleSection: {
    marginBottom: spacing.lg,
  },
  roleTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.md,
    color: colors.gray[800],
  },
  playerCard: {
    marginBottom: spacing.sm,
  },
  playerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  playerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerDetails: {
    flex: 1,
    marginLeft: spacing.md,
  },
  playerName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  playerTeam: {
    color: colors.gray[600],
    fontSize: 14,
    marginTop: 2,
  },
  playerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  playerCredits: {
    fontSize: 12,
    color: colors.primary[600],
    fontWeight: 'bold',
  },
  playerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary[600],
  },
});

export default AdminPlayersScreen;
