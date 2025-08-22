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
  Avatar,
  IconButton,
  Menu,
  Chip,
  Searchbar,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing } from '../../utils/theme';

const AdminUsersScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [menuVisible, setMenuVisible] = useState({});

  // Mock data - replace with actual API call
  const mockUsers = [
    {
      id: 1,
      username: 'john_doe',
      email: 'john@example.com',
      role: 'user',
      isActive: true,
      createdAt: '2024-01-15T10:30:00Z',
      fantasyTeams: 5,
      totalPoints: 1250,
      lastLogin: '2024-01-20T15:45:00Z',
    },
    {
      id: 2,
      username: 'jane_smith',
      email: 'jane@example.com',
      role: 'user',
      isActive: true,
      createdAt: '2024-01-12T09:15:00Z',
      fantasyTeams: 3,
      totalPoints: 980,
      lastLogin: '2024-01-19T14:20:00Z',
    },
    {
      id: 3,
      username: 'admin_user',
      email: 'admin@npl.com',
      role: 'admin',
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      fantasyTeams: 0,
      totalPoints: 0,
      lastLogin: '2024-01-20T16:00:00Z',
    },
    {
      id: 4,
      username: 'cricket_fan',
      email: 'fan@example.com',
      role: 'user',
      isActive: false,
      createdAt: '2024-01-10T12:00:00Z',
      fantasyTeams: 2,
      totalPoints: 500,
      lastLogin: '2024-01-15T10:00:00Z',
    },
  ];

  const fetchUsers = async () => {
    try {
      // Replace with actual API call
      // const data = await userService.getUsers();
      setUsers(mockUsers);
      filterUsers(mockUsers, selectedRole, searchQuery);
    } catch (error) {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const filterUsers = (usersData, role, query) => {
    let filtered = usersData;

    // Filter by role
    if (role !== 'all') {
      filtered = filtered.filter(user => user.role === role);
    }

    // Filter by search query
    if (query) {
      filtered = filtered.filter(user =>
        user.username.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleRoleFilter = (role) => {
    setSelectedRole(role);
    filterUsers(users, role, searchQuery);
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    filterUsers(users, selectedRole, query);
  };

  const toggleMenu = (userId) => {
    setMenuVisible(prev => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleViewUser = (user) => {
    setMenuVisible({});
    Alert.alert('User Details', `View details for: ${user.username}`);
  };

  const handleToggleUserStatus = (user) => {
    setMenuVisible({});
    const newStatus = !user.isActive;
    Alert.alert(
      `${newStatus ? 'Activate' : 'Deactivate'} User`,
      `${newStatus ? 'Activate' : 'Deactivate'} ${user.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: newStatus ? 'Activate' : 'Deactivate',
          onPress: () => {
            Alert.alert('Success', `User ${newStatus ? 'activated' : 'deactivated'} successfully`);
          }
        },
      ]
    );
  };

  const handleDeleteUser = (user) => {
    setMenuVisible({});
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${user.username}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Success', 'User deleted successfully');
          }
        },
      ]
    );
  };

  const getInitials = (username) => {
    return username
      .split('_')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatLastLogin = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return `${Math.round(diffInHours)}h ago`;
    } else {
      const diffInDays = diffInHours / 24;
      return `${Math.round(diffInDays)}d ago`;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading Users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search users..."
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
          { key: 'all', label: 'All Users' },
          { key: 'user', label: 'Regular Users' },
          { key: 'admin', label: 'Administrators' },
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
            <Text style={styles.statNumber}>{users.length}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {users.filter(u => u.isActive).length}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <Text style={styles.statNumber}>
              {users.filter(u => u.role === 'admin').length}
            </Text>
            <Text style={styles.statLabel}>Admins</Text>
          </Card.Content>
        </Card>
      </View>

      <ScrollView
        style={styles.usersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredUsers.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="people-outline" size={48} color={colors.gray[400]} />
              <Text style={styles.emptyText}>No users found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || selectedRole !== 'all'
                  ? 'Try adjusting your search or filter'
                  : 'Users will appear here as they register'
                }
              </Text>
            </Card.Content>
          </Card>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.id} style={styles.userCard}>
              <Card.Content style={styles.userContent}>
                <View style={styles.userInfo}>
                  <Avatar.Text 
                    size={50} 
                    label={getInitials(user.username)} 
                    style={[
                      styles.userAvatar,
                      { backgroundColor: user.role === 'admin' ? colors.purple[600] : colors.primary[600] }
                    ]}
                  />
                  <View style={styles.userDetails}>
                    <View style={styles.userHeader}>
                      <Text style={styles.username}>{user.username}</Text>
                      <View style={styles.userBadges}>
                        <Chip 
                          style={{ 
                            backgroundColor: user.role === 'admin' 
                              ? colors.purple[100] 
                              : colors.blue[100] 
                          }}
                          textStyle={{ 
                            color: user.role === 'admin' 
                              ? colors.purple[700] 
                              : colors.blue[700],
                            fontSize: 10 
                          }}
                          compact
                        >
                          {user.role}
                        </Chip>
                        {!user.isActive && (
                          <Chip 
                            style={{ backgroundColor: colors.red[100] }}
                            textStyle={{ color: colors.red[700], fontSize: 10 }}
                            compact
                          >
                            Inactive
                          </Chip>
                        )}
                      </View>
                    </View>
                    
                    <Text style={styles.userEmail}>{user.email}</Text>
                    
                    <View style={styles.userStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="trophy" size={14} color={colors.gray[600]} />
                        <Text style={styles.statText}>
                          {user.fantasyTeams} teams
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="star" size={14} color={colors.gray[600]} />
                        <Text style={styles.statText}>
                          {user.totalPoints} points
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.userMeta}>
                      <Text style={styles.metaText}>
                        Joined: {formatDate(user.createdAt)}
                      </Text>
                      <Text style={styles.metaText}>
                        Last login: {formatLastLogin(user.lastLogin)}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.userActions}>
                  <Menu
                    visible={menuVisible[user.id]}
                    onDismiss={() => toggleMenu(user.id)}
                    anchor={
                      <IconButton
                        icon="dots-vertical"
                        onPress={() => toggleMenu(user.id)}
                      />
                    }
                  >
                    <Menu.Item
                      onPress={() => handleViewUser(user)}
                      title="View Details"
                      leadingIcon="eye"
                    />
                    <Menu.Item
                      onPress={() => handleToggleUserStatus(user)}
                      title={user.isActive ? 'Deactivate' : 'Activate'}
                      leadingIcon={user.isActive ? 'pause' : 'play'}
                    />
                    <Divider />
                    <Menu.Item
                      onPress={() => handleDeleteUser(user)}
                      title="Delete"
                      leadingIcon="delete"
                    />
                  </Menu>
                </View>
              </Card.Content>
            </Card>
          ))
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
  usersList: {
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
  userCard: {
    marginBottom: spacing.md,
  },
  userContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  userAvatar: {
    marginRight: spacing.md,
  },
  userDetails: {
    flex: 1,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  username: {
    fontWeight: 'bold',
    fontSize: 16,
    color: colors.gray[800],
    flex: 1,
  },
  userBadges: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  userEmail: {
    color: colors.gray[600],
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  userStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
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
  userMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 11,
    color: colors.gray[500],
  },
  userActions: {
    justifyContent: 'flex-start',
  },
});

export default AdminUsersScreen;
