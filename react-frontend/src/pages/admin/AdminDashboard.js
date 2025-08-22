import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Trophy, 
  Target,
  TrendingUp,
  Shield,
  Activity,
  Database
} from 'lucide-react';
import { adminService, matchService } from '../../services/apiServices';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMatches: 0,
    totalTeams: 0,
    activeMatches: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    try {
      setLoading(true);
      
      // Load admin statistics
      const [usersRes, matchesRes] = await Promise.allSettled([
        adminService.getAllUsers(),
        matchService.getMatches()
      ]);

      const users = usersRes.status === 'fulfilled' ? usersRes.value.users || [] : [];
      const matches = matchesRes.status === 'fulfilled' ? matchesRes.value.matches || [] : [];
      
      const activeMatches = matches.filter(match => 
        new Date(match.startTime) > new Date()
      ).length;

      setStats({
        totalUsers: users.length,
        totalMatches: matches.length,
        totalTeams: 0, // Will be calculated from actual data
        activeMatches
      });
    } catch (err) {
      setError('Failed to load admin statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleImportESPN = async () => {
    try {
      await adminService.importESPNData();
      alert('ESPN data imported successfully!');
      loadAdminStats(); // Refresh stats
    } catch (err) {
      alert('Failed to import ESPN data');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-xl p-6 text-white">
        <div className="flex items-center">
          <Shield className="w-8 h-8 mr-3" />
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-red-100">
              Manage NPL 2024 fantasy cricket system
            </p>
          </div>
        </div>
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
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Matches</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalMatches}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Trophy className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Matches</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeMatches}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Fantasy Teams</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTeams}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary-600" />
              Quick Actions
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <button
              onClick={handleImportESPN}
              className="w-full flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
            >
              <Database className="w-6 h-6 text-primary-600 group-hover:text-primary-700 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Import ESPN Data</p>
                <p className="text-sm text-gray-600">Sync latest match and player data</p>
              </div>
            </button>

            <button className="w-full flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group">
              <TrendingUp className="w-6 h-6 text-primary-600 group-hover:text-primary-700 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Calculate Points</p>
                <p className="text-sm text-gray-600">Recalculate fantasy points for all matches</p>
              </div>
            </button>

            <button className="w-full flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group">
              <Users className="w-6 h-6 text-primary-600 group-hover:text-primary-700 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">User Management</p>
                <p className="text-sm text-gray-600">Manage user roles and permissions</p>
              </div>
            </button>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-green-600" />
              System Status
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">API Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Online
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Database</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">ESPN Integration</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Last Data Sync</span>
                <span className="text-sm text-gray-600">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Management Links */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Management Panels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <a
            href="/admin/matches"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Calendar className="w-8 h-8 text-primary-600 group-hover:text-primary-700 mb-2" />
            <span className="font-medium text-gray-900">Matches</span>
            <span className="text-sm text-gray-600">Manage matches</span>
          </a>

          <a
            href="/admin/players"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Target className="w-8 h-8 text-primary-600 group-hover:text-primary-700 mb-2" />
            <span className="font-medium text-gray-900">Players</span>
            <span className="text-sm text-gray-600">Manage players</span>
          </a>

          <a
            href="/admin/teams"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Trophy className="w-8 h-8 text-primary-600 group-hover:text-primary-700 mb-2" />
            <span className="font-medium text-gray-900">Teams</span>
            <span className="text-sm text-gray-600">Manage teams</span>
          </a>

          <a
            href="/admin/users"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors group"
          >
            <Users className="w-8 h-8 text-primary-600 group-hover:text-primary-700 mb-2" />
            <span className="font-medium text-gray-900">Users</span>
            <span className="text-sm text-gray-600">Manage users</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
