import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/theme';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// User Screens
import DashboardScreen from '../screens/user/DashboardScreen';
import MatchesScreen from '../screens/user/MatchesScreen';
import CreateTeamScreen from '../screens/user/CreateTeamScreen';
import LeaderboardScreen from '../screens/user/LeaderboardScreen';
import ProfileScreen from '../screens/user/ProfileScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminMatchesScreen from '../screens/admin/AdminMatchesScreen';
import AdminPlayersScreen from '../screens/admin/AdminPlayersScreen';
import AdminTeamsScreen from '../screens/admin/AdminTeamsScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';

// Common Screens
import LoadingScreen from '../screens/common/LoadingScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Auth Stack Navigator
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// User Tab Navigator
const UserTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'Dashboard') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Matches') {
          iconName = focused ? 'calendar' : 'calendar-outline';
        } else if (route.name === 'Leaderboard') {
          iconName = focused ? 'trophy' : 'trophy-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: colors.primary[600],
      tabBarInactiveTintColor: colors.gray[400],
      tabBarStyle: {
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: colors.gray[200],
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Matches" component={MatchesScreen} />
    <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

// User Stack Navigator
const UserStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="UserTabs" component={UserTabs} />
    <Stack.Screen name="CreateTeam" component={CreateTeamScreen} />
  </Stack.Navigator>
);

// Admin Drawer Navigator
const AdminDrawer = () => (
  <Drawer.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary[600],
      },
      headerTintColor: 'white',
      drawerActiveTintColor: colors.primary[600],
      drawerInactiveTintColor: colors.gray[600],
    }}
  >
    <Drawer.Screen 
      name="AdminDashboard" 
      component={AdminDashboardScreen}
      options={{
        title: 'Dashboard',
        drawerIcon: ({ color }) => (
          <Ionicons name="grid-outline" size={22} color={color} />
        ),
      }}
    />
    <Drawer.Screen 
      name="AdminMatches" 
      component={AdminMatchesScreen}
      options={{
        title: 'Manage Matches',
        drawerIcon: ({ color }) => (
          <Ionicons name="calendar-outline" size={22} color={color} />
        ),
      }}
    />
    <Drawer.Screen 
      name="AdminPlayers" 
      component={AdminPlayersScreen}
      options={{
        title: 'Manage Players',
        drawerIcon: ({ color }) => (
          <Ionicons name="people-outline" size={22} color={color} />
        ),
      }}
    />
    <Drawer.Screen 
      name="AdminTeams" 
      component={AdminTeamsScreen}
      options={{
        title: 'Manage Teams',
        drawerIcon: ({ color }) => (
          <Ionicons name="trophy-outline" size={22} color={color} />
        ),
      }}
    />
    <Drawer.Screen 
      name="AdminUsers" 
      component={AdminUsersScreen}
      options={{
        title: 'Manage Users',
        drawerIcon: ({ color }) => (
          <Ionicons name="person-outline" size={22} color={color} />
        ),
      }}
    />
  </Drawer.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        user.role === 'admin' ? (
          <Stack.Screen name="Admin" component={AdminDrawer} />
        ) : (
          <Stack.Screen name="User" component={UserStack} />
        )
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
