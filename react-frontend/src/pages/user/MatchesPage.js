import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Users, Plus } from 'lucide-react';
import { matchService } from '../../services/apiServices';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';

const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, upcoming, completed

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      setLoading(true);
      const response = await matchService.getMatches();
      setMatches(response.matches || []);
    } catch (err) {
      setError('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading matches..." />;
  }

  const filteredMatches = matches.filter(match => {
    const now = new Date();
    const matchTime = new Date(match.startTime);
    
    if (filter === 'upcoming') return matchTime > now;
    if (filter === 'completed') return matchTime <= now;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">NPL 2024 Matches</h1>
          <p className="mt-1 text-gray-600">Create your fantasy teams and compete!</p>
        </div>
        
        {/* Filter Buttons */}
        <div className="mt-4 sm:mt-0 flex space-x-2">
          {['all', 'upcoming', 'completed'].map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === filterType
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMatches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>

      {filteredMatches.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
          <p className="text-gray-600">
            {filter === 'upcoming' ? 'No upcoming matches available' :
             filter === 'completed' ? 'No completed matches yet' :
             'No matches available at the moment'}
          </p>
        </div>
      )}
    </div>
  );
};

const MatchCard = ({ match }) => {
  const isUpcoming = new Date(match.startTime) > new Date();
  const matchDate = new Date(match.startTime);

  return (
    <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* Match Status */}
        <div className="flex items-center justify-between mb-4">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isUpcoming 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {isUpcoming ? 'Upcoming' : 'Completed'}
          </span>
          <span className="text-xs text-gray-500 uppercase tracking-wide">
            {match.stage || 'League'}
          </span>
        </div>

        {/* Teams */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center space-x-4">
            <div className="text-center flex-1">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-blue-600 font-bold">
                  {match.team1?.name?.substring(0, 2).toUpperCase() || 'T1'}
                </span>
              </div>
              <p className="font-medium text-gray-900 text-sm">
                {match.team1?.name || 'Team 1'}
              </p>
            </div>
            
            <div className="text-gray-400 font-bold">VS</div>
            
            <div className="text-center flex-1">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-red-600 font-bold">
                  {match.team2?.name?.substring(0, 2).toUpperCase() || 'T2'}
                </span>
              </div>
              <p className="font-medium text-gray-900 text-sm">
                {match.team2?.name || 'Team 2'}
              </p>
            </div>
          </div>
        </div>

        {/* Match Time */}
        <div className="flex items-center justify-center text-sm text-gray-600 mb-4">
          <Clock className="w-4 h-4 mr-1" />
          <span>
            {matchDate.toLocaleDateString()} at{' '}
            {matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Action Button */}
        <div className="space-y-2">
          {isUpcoming ? (
            <Link
              to={`/create-team/${match.id}`}
              className="w-full btn-primary flex items-center justify-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Team
            </Link>
          ) : (
            <Link
              to={`/matches/${match.id}/leaderboard`}
              className="w-full btn-secondary flex items-center justify-center"
            >
              <Users className="w-4 h-4 mr-2" />
              View Results
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchesPage;
