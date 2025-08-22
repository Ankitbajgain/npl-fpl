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
  List,
  Avatar,
  Divider,
  ActivityIndicator,
  TextInput,
  Switch,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { fantasyTeamService } from '../../services/apiServices';
import { colors, spacing } from '../../utils/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateProfile } = useAuth();
  const [userTeams, setUserTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    username: user?.username || '',
    email: user?.email || '',
  });
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    fetchUserTeams();
  }, []);

  const fetchUserTeams = async () => {
    try {
      const teams = await fantasyTeamService.getUserTeams();
      setUserTeams(teams);
    } catch (error) {
      console.error('Error fetching user teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: logout 
        },
      ]
    );
  };

  const handleUpdateProfile = async () => {
    if (!editData.username.trim()) {
      Alert.alert('Error', 'Username cannot be empty');
      return;
    }

    try {
      await updateProfile(editData);
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      : 'U';
  };

  const calculateTotalPoints = () => {
    return userTeams.reduce((total, team) => total + (team.totalPoints || 0), 0);
  };

  const getAveragePoints = () => {
    if (userTeams.length === 0) return 0;
    return Math.round(calculateTotalPoints() / userTeams.length);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <View style={styles.profileHeader}>
              <Avatar.Text 
                size={80} 
                label={getInitials(user?.username)} 
                style={styles.avatar}
              />
              <View style={styles.profileInfo}>
                {editing ? (
                  <View style={styles.editForm}>
                    <TextInput
                      label="Username"
                      value={editData.username}
                      onChangeText={(text) => setEditData(prev => ({ ...prev, username: text }))}
                      mode="outlined"
                      style={styles.editInput}
                    />
                    <TextInput
                      label="Email"
                      value={editData.email}
                      onChangeText={(text) => setEditData(prev => ({ ...prev, email: text }))}
                      mode="outlined"
                      style={styles.editInput}
                      keyboardType="email-address"
                    />
                    <View style={styles.editActions}>
                      <Button 
                        mode="outlined" 
                        onPress={() => setEditing(false)}
                        style={styles.editButton}
                      >
                        Cancel
                      </Button>
                      <Button 
                        mode="contained" 
                        onPress={handleUpdateProfile}
                        style={styles.editButton}
                      >
                        Save
                      </Button>
                    </View>
                  </View>
                ) : (
                  <>
                    <Text variant="headlineMedium" style={styles.username}>
                      {user?.username}
                    </Text>
                    <Text style={styles.email}>{user?.email}</Text>
                    <Text style={styles.joinDate}>
                      Joined {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                    </Text>
                    <Button 
                      mode="outlined" 
                      onPress={() => setEditing(true)}
                      style={styles.editProfileButton}
                      icon="pencil"
                      compact
                    >
                      Edit Profile
                    </Button>
                  </>
                )}
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Stats Card */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              📊 Statistics
            </Text>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userTeams.length}</Text>
                <Text style={styles.statLabel}>Teams Created</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{calculateTotalPoints()}</Text>
                <Text style={styles.statLabel}>Total Points</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{getAveragePoints()}</Text>
                <Text style={styles.statLabel}>Avg Points</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Teams */}
        <Card style={styles.teamsCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text variant="titleLarge" style={styles.sectionTitle}>
                🏏 My Teams
              </Text>
              {userTeams.length > 3 && (
                <Button mode="text" compact>
                  View All
                </Button>
              )}
            </View>

            {userTeams.length === 0 ? (
              <View style={styles.emptyTeams}>
                <Ionicons name="trophy-outline" size={48} color={colors.gray[400]} />
                <Text style={styles.emptyText}>No teams created yet</Text>
                <Text style={styles.emptySubtext}>
                  Start creating fantasy teams for upcoming matches
                </Text>
                <Button 
                  mode="contained" 
                  onPress={() => navigation.navigate('Matches')}
                  style={styles.createTeamButton}
                  icon="plus"
                >
                  Create Team
                </Button>
              </View>
            ) : (
              userTeams.slice(0, 3).map((team) => (
                <View key={team.id}>
                  <List.Item
                    title={team.name}
                    description={`${team.match?.team1?.name || 'Team 1'} vs ${team.match?.team2?.name || 'Team 2'}`}
                    left={() => (
                      <Avatar.Icon 
                        size={40} 
                        icon="trophy" 
                        style={{ backgroundColor: colors.primary[600] }}
                      />
                    )}
                    right={() => (
                      <View style={styles.teamPoints}>
                        <Text style={styles.pointsText}>
                          {team.totalPoints || 0} pts
                        </Text>
                      </View>
                    )}
                  />
                  <Divider />
                </View>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Settings */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              ⚙️ Settings
            </Text>

            <List.Item
              title="Notifications"
              description="Get updates about matches and results"
              left={() => <List.Icon icon="bell" />}
              right={() => (
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                />
              )}
            />
            <Divider />

            <List.Item
              title="Dark Mode"
              description="Switch to dark theme"
              left={() => <List.Icon icon="theme-light-dark" />}
              right={() => (
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                />
              )}
            />
            <Divider />

            <List.Item
              title="Privacy Policy"
              description="Read our privacy policy"
              left={() => <List.Icon icon="shield-account" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => {}}
            />
            <Divider />

            <List.Item
              title="Terms of Service"
              description="Read our terms of service"
              left={() => <List.Icon icon="file-document" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => {}}
            />
            <Divider />

            <List.Item
              title="Help & Support"
              description="Get help or contact support"
              left={() => <List.Icon icon="help-circle" />}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => {}}
            />
          </Card.Content>
        </Card>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <Button
            mode="outlined"
            onPress={handleLogout}
            style={styles.logoutButton}
            textColor={colors.red[600]}
            icon="logout"
          >
            Logout
          </Button>
        </View>
      </ScrollView>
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
  profileCard: {
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  profileContent: {
    padding: spacing.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: colors.primary[600],
    marginRight: spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  username: {
    fontWeight: 'bold',
    color: colors.gray[800],
  },
  email: {
    color: colors.gray[600],
    marginTop: spacing.xs,
  },
  joinDate: {
    color: colors.gray[500],
    fontSize: 12,
    marginTop: spacing.xs,
  },
  editProfileButton: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  editForm: {
    flex: 1,
  },
  editInput: {
    marginBottom: spacing.md,
    backgroundColor: 'white',
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  editButton: {
    flex: 1,
  },
  statsCard: {
    margin: spacing.lg,
    marginTop: 0,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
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
  teamsCard: {
    margin: spacing.lg,
    marginTop: 0,
    marginBottom: spacing.md,
  },
  emptyTeams: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  emptyText: {
    fontWeight: 'bold',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    color: colors.gray[600],
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  createTeamButton: {
    backgroundColor: colors.primary[600],
  },
  teamPoints: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointsText: {
    fontWeight: 'bold',
    color: colors.primary[600],
  },
  settingsCard: {
    margin: spacing.lg,
    marginTop: 0,
    marginBottom: spacing.md,
  },
  logoutContainer: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  logoutButton: {
    borderColor: colors.red[600],
  },
});

export default ProfileScreen;
