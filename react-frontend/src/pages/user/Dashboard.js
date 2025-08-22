import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Trophy, 
  Calendar, 
  Users, 
  Target, 
  TrendingUp,
  Clock,
  Star
} from 'lucide-react';
import { matchService, fantasyTeamService, leaderboardService } from '../../services/apiServices';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    matches: [],
    userTeams: [],
    leaderboard: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [matchesRes, teamsRes, leaderboardRes] = await Promise.allSettled([
        matchService.getMatches(),
        fantasyTeamService.getFantasyTeams(),
        leaderboardService.getGlobalLeaderboard()
      ]);

      setData({
        matches: matchesRes.status === 'fulfilled' ? matchesRes.value.matches || [] : [],
        userTeams: teamsRes.status === 'fulfilled' ? teamsRes.value.teams || [] : [],
        leaderboard: leaderboardRes.status === 'fulfilled' ? leaderboardRes.value.leaderboard || [] : []
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const upcomingMatches = data.matches.filter(match => 
    new Date(match.startTime) > new Date()
  ).slice(0, 3);

  const userRank = data.leaderboard.findIndex(entry => entry.userId === user.id) + 1;
  const totalTeams = data.userTeams.length;
  const totalPoints = data.userTeams.reduce((sum, team) => sum + (team.totalPoints || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-cricket-600 rounded-xl p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user.name}! 🏏
        </h1>
        <p className="text-primary-100">
          Ready to dominate NPL 2024? Check your teams and upcoming matches.
        </p>
      </div>

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Teams Created</p>
              <p className="text-2xl font-bold text-gray-900">{totalTeams}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Points</p>
              <p className="text-2xl font-bold text-gray-900">{totalPoints.toFixed(1)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Trophy className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Global Rank</p>
              <p className="text-2xl font-bold text-gray-900">
                {userRank > 0 ? `#${userRank}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Points</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalTeams > 0 ? (totalPoints / totalTeams).toFixed(1) : '0.0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Matches */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-primary-600" />
                Upcoming Matches
              </h2>
              <Link 
                to="/matches" 
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {upcomingMatches.length > 0 ? (
              <div className="space-y-4">
                {upcomingMatches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        {match.team1?.name} vs {match.team2?.name}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center mt-1">
                        <Clock className="w-4 h-4 mr-1" />
                        {new Date(match.startTime).toLocaleDateString()} at{' '}
                        {new Date(match.startTime).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    <Link
                      to={`/create-team/${match.id}`}
                      className="btn-primary text-sm"
                    >
                      Create Team
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No upcoming matches found
              </p>
            )}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Star className="w-5 h-5 mr-2 text-yellow-600" />
                Top Performers
              </h2>
              <Link 
                to="/leaderboard" 
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {data.leaderboard.length > 0 ? (
              <div className="space-y-3">
                {data.leaderboard.slice(0, 5).map((entry, index) => (
                  <div key={entry.userId} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        index === 2 ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-gray-900">{entry.username}</p>
                        <p className="text-sm text-gray-600">{entry.totalPoints} points</p>
                      </div>
                    </div>
                    {entry.userId === user.id && (
                      <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                        You
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No leaderboard data available
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/matches"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Calendar className="w-8 h-8 text-primary-600 group-hover:text-primary-700" />
            <div className="ml-4">
              <p className="font-medium text-gray-900">Browse Matches</p>
              <p className="text-sm text-gray-600">Find upcoming matches</p>
            </div>
          </Link>

          <Link
            to="/leaderboard"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Trophy className="w-8 h-8 text-primary-600 group-hover:text-primary-700" />
            <div className="ml-4">
              <p className="font-medium text-gray-900">Leaderboard</p>
              <p className="text-sm text-gray-600">Check your ranking</p>
            </div>
          </Link>

          <Link
            to="/profile"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Users className="w-8 h-8 text-primary-600 group-hover:text-primary-700" />
            <div className="ml-4">
              <p className="font-medium text-gray-900">Profile</p>
              <p className="text-sm text-gray-600">Manage your account</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
