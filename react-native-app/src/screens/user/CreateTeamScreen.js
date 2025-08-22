import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  Chip,
  ActivityIndicator,
  TextInput,
  RadioButton,
  Snackbar,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { matchService, playerService, fantasyTeamService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const CreateTeamScreen = ({ route, navigation }) => {
  const { matchId } = route.params;
  
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [captain, setCaptain] = useState(null);
  const [viceCaptain, setViceCaptain] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const TEAM_REQUIREMENTS = {
    total: 11,
    wicketkeepers: { min: 1, max: 4 },
    batsmen: { min: 3, max: 6 },
    allrounders: { min: 1, max: 4 },
    bowlers: { min: 3, max: 6 },
  };

  useEffect(() => {
    fetchMatchAndPlayers();
  }, [matchId]);

  const fetchMatchAndPlayers = async () => {
    try {
      const [matchData, playersData] = await Promise.all([
        matchService.getMatchById(matchId),
        playerService.getPlayersByMatch(matchId),
      ]);
      
      setMatch(matchData);
      setPlayers(playersData);
      setTeamName(`Team ${matchData.team1.shortName} vs ${matchData.team2.shortName}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to load match data');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const togglePlayerSelection = (player) => {
    if (selectedPlayers.find(p => p.id === player.id)) {
      // Remove player
      setSelectedPlayers(prev => prev.filter(p => p.id !== player.id));
      if (captain?.id === player.id) setCaptain(null);
      if (viceCaptain?.id === player.id) setViceCaptain(null);
    } else {
      // Add player (if under limit)
      if (selectedPlayers.length < TEAM_REQUIREMENTS.total) {
        setSelectedPlayers(prev => [...prev, player]);
      } else {
        showSnackbar('You can only select 11 players');
      }
    }
  };

  const getPlayersByRole = (role) => {
    return selectedPlayers.filter(player => player.role === role);
  };

  const validateTeam = () => {
    const roleCount = {
      wicketkeeper: getPlayersByRole('wicketkeeper').length,
      batsman: getPlayersByRole('batsman').length,
      allrounder: getPlayersByRole('allrounder').length,
      bowler: getPlayersByRole('bowler').length,
    };

    const errors = [];

    if (selectedPlayers.length !== TEAM_REQUIREMENTS.total) {
      errors.push(`Select exactly ${TEAM_REQUIREMENTS.total} players`);
    }

    Object.entries(TEAM_REQUIREMENTS).forEach(([role, limits]) => {
      if (role === 'total') return;
      
      const count = roleCount[role === 'wicketkeepers' ? 'wicketkeeper' : 
                             role === 'batsmen' ? 'batsman' :
                             role === 'allrounders' ? 'allrounder' : 'bowler'] || 0;
      
      if (count < limits.min || count > limits.max) {
        errors.push(`${role}: ${count}/${limits.min}-${limits.max}`);
      }
    });

    if (!captain) errors.push('Select a captain');
    if (!viceCaptain) errors.push('Select a vice-captain');
    if (captain?.id === viceCaptain?.id) errors.push('Captain and vice-captain must be different');
    if (!teamName.trim()) errors.push('Enter a team name');

    return errors;
  };

  const createTeam = async () => {
    const errors = validateTeam();
    if (errors.length > 0) {
      Alert.alert('Validation Error', errors.join('\n'));
      return;
    }

    setCreating(true);
    try {
      const teamData = {
        name: teamName.trim(),
        matchId: parseInt(matchId),
        players: selectedPlayers.map(player => ({
          playerId: player.id,
          isCaptain: player.id === captain.id,
          isViceCaptain: player.id === viceCaptain.id,
        })),
      };

      await fantasyTeamService.createTeam(teamData);
      
      Alert.alert(
        'Success!',
        'Your fantasy team has been created successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create team');
    } finally {
      setCreating(false);
    }
  };

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Match Data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button
          icon="arrow-left"
          mode="text"
          onPress={() => navigation.goBack()}
          textColor="white"
        >
          Back
        </Button>
        <View style={styles.headerContent}>
          <Text variant="titleLarge" style={styles.headerTitle}>
            Create Team
          </Text>
          <Text style={styles.headerSubtitle}>
            {match?.team1.name} vs {match?.team2.name}
          </Text>
        </View>
      </View>

      {/* Team Name Input */}
      <View style={styles.teamNameContainer}>
        <TextInput
          label="Team Name"
          value={teamName}
          onChangeText={setTeamName}
          mode="outlined"
          style={styles.teamNameInput}
          maxLength={50}
        />
      </View>

      {/* Selection Summary */}
      <Card style={styles.summaryCard}>
        <Card.Content>
          <View style={styles.summaryHeader}>
            <Text variant="titleMedium" style={styles.summaryTitle}>
              Players Selected: {selectedPlayers.length}/{TEAM_REQUIREMENTS.total}
            </Text>
          </View>
          
          <View style={styles.roleBreakdown}>
            {Object.entries(TEAM_REQUIREMENTS).map(([role, limits]) => {
              if (role === 'total') return null;
              
              const count = getPlayersByRole(
                role === 'wicketkeepers' ? 'wicketkeeper' : 
                role === 'batsmen' ? 'batsman' :
                role === 'allrounders' ? 'allrounder' : 'bowler'
              ).length;
              
              return (
                <Chip
                  key={role}
                  style={[
                    styles.roleChip,
                    count >= limits.min && count <= limits.max 
                      ? { backgroundColor: colors.green[100] }
                      : { backgroundColor: colors.red[100] }
                  ]}
                  textStyle={{
                    color: count >= limits.min && count <= limits.max 
                      ? colors.green[700] 
                      : colors.red[700]
                  }}
                  compact
                >
                  {role}: {count}/{limits.min}-{limits.max}
                </Chip>
              );
            })}
          </View>
        </Card.Content>
      </Card>

      {/* Players List */}
      <ScrollView style={styles.playersList}>
        {['wicketkeeper', 'batsman', 'allrounder', 'bowler'].map((role) => {
          const rolePlayers = players.filter(player => player.role === role);
          
          return (
            <View key={role} style={styles.roleSection}>
              <Text variant="titleMedium" style={styles.roleTitle}>
                <Ionicons 
                  name={getRoleIcon(role)} 
                  size={20} 
                  color={getRoleColor(role)} 
                />
                {' '}{role.charAt(0).toUpperCase() + role.slice(1)}s ({rolePlayers.length})
              </Text>
              
              {rolePlayers.map((player) => {
                const isSelected = selectedPlayers.find(p => p.id === player.id);
                const isCaptain = captain?.id === player.id;
                const isViceCaptain = viceCaptain?.id === player.id;
                
                return (
                  <Card 
                    key={player.id} 
                    style={[
                      styles.playerCard,
                      isSelected && styles.selectedPlayerCard
                    ]}
                  >
                    <Card.Content style={styles.playerContent}>
                      <View style={styles.playerInfo}>
                        <Text style={styles.playerName}>{player.name}</Text>
                        <Text style={styles.playerTeam}>{player.team.name}</Text>
                        <Text style={styles.playerCredits}>
                          Credits: {player.credits || 8.5}
                        </Text>
                      </View>
                      
                      <View style={styles.playerActions}>
                        {isSelected && (
                          <View style={styles.captainOptions}>
                            <RadioButton.Group
                              onValueChange={(value) => {
                                if (value === 'captain') {
                                  setCaptain(player);
                                  if (viceCaptain?.id === player.id) {
                                    setViceCaptain(null);
                                  }
                                } else if (value === 'viceCaptain') {
                                  setViceCaptain(player);
                                  if (captain?.id === player.id) {
                                    setCaptain(null);
                                  }
                                }
                              }}
                              value={isCaptain ? 'captain' : isViceCaptain ? 'viceCaptain' : ''}
                            >
                              <View style={styles.captainOption}>
                                <RadioButton value="captain" />
                                <Text style={styles.captainLabel}>C</Text>
                              </View>
                              <View style={styles.captainOption}>
                                <RadioButton value="viceCaptain" />
                                <Text style={styles.captainLabel}>VC</Text>
                              </View>
                            </RadioButton.Group>
                          </View>
                        )}
                        
                        <Button
                          mode={isSelected ? 'contained' : 'outlined'}
                          onPress={() => togglePlayerSelection(player)}
                          compact
                          style={styles.selectButton}
                        >
                          {isSelected ? 'Remove' : 'Add'}
                        </Button>
                      </View>
                    </Card.Content>
                  </Card>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Create Team Button */}
      <View style={styles.createButtonContainer}>
        <Button
          mode="contained"
          onPress={createTeam}
          loading={creating}
          disabled={creating || validateTeam().length > 0}
          style={styles.createButton}
          contentStyle={styles.createButtonContent}
        >
          {creating ? 'Creating Team...' : 'Create Team'}
        </Button>
      </View>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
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
    backgroundColor: colors.primary[600],
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  headerTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: colors.primary[100],
    marginTop: spacing.xs,
  },
  teamNameContainer: {
    padding: spacing.lg,
  },
  teamNameInput: {
    backgroundColor: 'white',
  },
  summaryCard: {
    margin: spacing.lg,
    marginTop: 0,
  },
  summaryHeader: {
    marginBottom: spacing.md,
  },
  summaryTitle: {
    fontWeight: 'bold',
  },
  roleBreakdown: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  roleChip: {
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  playersList: {
    flex: 1,
    paddingHorizontal: spacing.lg,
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
  selectedPlayerCard: {
    borderColor: colors.primary[600],
    borderWidth: 2,
  },
  playerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  playerInfo: {
    flex: 1,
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
  playerCredits: {
    color: colors.primary[600],
    fontSize: 12,
    marginTop: 2,
  },
  playerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  captainOptions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  captainOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  captainLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: -spacing.xs,
  },
  selectButton: {
    minWidth: 80,
  },
  createButtonContainer: {
    padding: spacing.lg,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
  createButton: {
    backgroundColor: colors.primary[600],
  },
  createButtonContent: {
    paddingVertical: spacing.sm,
  },
});

export default CreateTeamScreen;
