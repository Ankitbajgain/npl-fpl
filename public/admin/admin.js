// Admin Panel JavaScript
let authToken = localStorage.getItem('adminToken');
const API_BASE = '/api/admin';

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    if (!authToken) {
        showLoginModal();
    } else {
        initializeAdminPanel();
    }
});

// Show login modal
function showLoginModal() {
    const loginModal = `
        <div class="modal fade" id="loginModal" data-bs-backdrop="static" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Admin Login</h5>
                    </div>
                    <div class="modal-body">
                        <form id="loginForm">
                            <div class="mb-3">
                                <label for="email" class="form-label">Email</label>
                                <input type="email" class="form-control" id="email" required>
                            </div>
                            <div class="mb-3">
                                <label for="password" class="form-label">Password</label>
                                <input type="password" class="form-control" id="password" required>
                            </div>
                            <div id="login-error" class="alert alert-danger" style="display: none;"></div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-primary" onclick="login()">Login</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loginModal);
    new bootstrap.Modal(document.getElementById('loginModal')).show();
}

// Login function
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Check if user is admin
            if (data.user && data.user.role !== 'admin') {
                errorDiv.textContent = 'Admin privileges required';
                errorDiv.style.display = 'block';
                return;
            }

            authToken = data.token;
            localStorage.setItem('adminToken', authToken);
            localStorage.setItem('adminName', data.user.name);
            
            bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
            initializeAdminPanel();
        } else {
            errorDiv.textContent = data.message || 'Login failed';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
        errorDiv.style.display = 'block';
    }
}

// Initialize admin panel
function initializeAdminPanel() {
    const adminName = localStorage.getItem('adminName') || 'Admin';
    document.getElementById('admin-name').textContent = adminName;
    
    // Set up navigation
    setupNavigation();
    
    // Load dashboard data
    loadDashboardStats();
}

// Setup navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    const sections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section') + '-section';
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
                
                // Load section data
                loadSectionData(this.getAttribute('data-section'));
            }
        });
    });
}

// Load section data based on section name
async function loadSectionData(section) {
    switch (section) {
        case 'dashboard':
            await loadDashboardStats();
            break;
        case 'users':
            await loadUsers();
            break;
        case 'matches':
            await loadMatches();
            break;
        case 'players':
            await loadPlayers();
            break;
        case 'logs':
            await loadSystemLogs();
            break;
    }
}

// API request helper
async function apiRequest(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        }
    };

    const response = await fetch(API_BASE + endpoint, {
        ...defaultOptions,
        ...options,
        headers: { ...defaultOptions.headers, ...options.headers }
    });

    if (response.status === 401) {
        logout();
        return null;
    }

    return response.json();
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const data = await apiRequest('/dashboard/stats');
        
        if (data && data.success) {
            document.getElementById('total-users').textContent = data.stats.totalUsers;
            document.getElementById('total-matches').textContent = data.stats.totalMatches;
            document.getElementById('total-players').textContent = data.stats.totalPlayers;
            document.getElementById('fantasy-teams').textContent = data.stats.activeFantasyTeams;
            
            // Load recent activity
            const activityTable = document.getElementById('recent-activity');
            if (data.recentActivity && data.recentActivity.length > 0) {
                activityTable.innerHTML = data.recentActivity.map(activity => `
                    <tr>
                        <td>${activity.user.name}</td>
                        <td>${activity.match.team1.name} vs ${activity.match.team2.name}</td>
                        <td>${new Date(activity.createdAt).toLocaleDateString()}</td>
                    </tr>
                `).join('');
            } else {
                activityTable.innerHTML = '<tr><td colspan="3" class="text-center">No recent activity</td></tr>';
            }
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load users
async function loadUsers() {
    try {
        const data = await apiRequest('/users');
        
        if (data && data.success) {
            const usersTable = document.getElementById('users-table');
            usersTable.innerHTML = data.users.map(user => `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>
                        <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-primary'}">${user.role}</span>
                    </td>
                    <td>${user.fantasyTeamsCount}</td>
                    <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                        <select class="form-select form-select-sm" onchange="updateUserRole('${user.id}', this.value)">
                            <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
                            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                        </select>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Update user role
async function updateUserRole(userId, newRole) {
    try {
        const data = await apiRequest(`/users/${userId}/role`, {
            method: 'PUT',
            body: JSON.stringify({ role: newRole })
        });
        
        if (data && data.success) {
            showAlert('User role updated successfully', 'success');
        } else {
            showAlert('Failed to update user role', 'danger');
        }
    } catch (error) {
        console.error('Error updating user role:', error);
        showAlert('Error updating user role', 'danger');
    }
}

// Load matches
async function loadMatches() {
    try {
        const data = await apiRequest('/matches');
        
        if (data && data.success) {
            const matchesTable = document.getElementById('matches-table');
            matchesTable.innerHTML = data.matches.map(match => `
                <tr>
                    <td>${match.team1} vs ${match.team2}</td>
                    <td>${match.league}</td>
                    <td>${new Date(match.startTime).toLocaleString()}</td>
                    <td>
                        <span class="badge ${getStatusBadgeClass(match.status)}">${match.status}</span>
                    </td>
                    <td>${match.stage}</td>
                    <td>${match.fantasyTeamsCount}</td>
                    <td>
                        <span class="badge ${match.playerStatsEntered ? 'bg-success' : 'bg-warning'}">
                            ${match.playerStatsEntered ? 'Entered' : 'Pending'}
                        </span>
                    </td>
                    <td>
                        <select class="form-select form-select-sm" onchange="updateMatchStatus('${match.id}', this.value)">
                            <option value="scheduled" ${match.status === 'scheduled' ? 'selected' : ''}>Scheduled</option>
                            <option value="live" ${match.status === 'live' ? 'selected' : ''}>Live</option>
                            <option value="completed" ${match.status === 'completed' ? 'selected' : ''}>Completed</option>
                            <option value="cancelled" ${match.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading matches:', error);
    }
}

// Get status badge class
function getStatusBadgeClass(status) {
    switch (status) {
        case 'scheduled': return 'bg-primary';
        case 'live': return 'bg-warning';
        case 'completed': return 'bg-success';
        case 'cancelled': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

// Update match status
async function updateMatchStatus(matchId, newStatus) {
    try {
        const data = await apiRequest(`/matches/${matchId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
        });
        
        if (data && data.success) {
            showAlert('Match status updated successfully', 'success');
        } else {
            showAlert('Failed to update match status', 'danger');
        }
    } catch (error) {
        console.error('Error updating match status:', error);
        showAlert('Error updating match status', 'danger');
    }
}

// Load players
async function loadPlayers() {
    try {
        const data = await apiRequest('/players');
        
        if (data && data.success) {
            const playersTable = document.getElementById('players-table');
            playersTable.innerHTML = data.players.map(player => `
                <tr>
                    <td>${player.name}</td>
                    <td>${player.role}</td>
                    <td>${player.team}</td>
                    <td>
                        <input type="number" class="form-control form-control-sm" 
                               value="${player.creditValue}" 
                               min="5" max="15" step="0.5"
                               onchange="updatePlayerCredit('${player.id}', this.value)">
                    </td>
                    <td>${player.totalMatches}</td>
                    <td>${player.totalRuns}</td>
                    <td>${player.totalFantasyPoints}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="viewPlayerStats('${player.id}')">
                            <i class="bi bi-graph-up"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading players:', error);
    }
}

// Update player credit value
async function updatePlayerCredit(playerId, creditValue) {
    try {
        const data = await apiRequest(`/players/${playerId}/credit-value`, {
            method: 'PUT',
            body: JSON.stringify({ creditValue: parseFloat(creditValue) })
        });
        
        if (data && data.success) {
            showAlert('Player credit value updated successfully', 'success');
        } else {
            showAlert('Failed to update player credit value', 'danger');
        }
    } catch (error) {
        console.error('Error updating player credit:', error);
        showAlert('Error updating player credit value', 'danger');
    }
}

// Load system logs
async function loadSystemLogs() {
    try {
        const data = await apiRequest('/logs');
        
        if (data && data.success) {
            const logsTable = document.getElementById('logs-table');
            logsTable.innerHTML = data.logs.map(log => `
                <tr>
                    <td>
                        <span class="badge ${getLogTypeBadgeClass(log.type)}">${log.type.replace('_', ' ')}</span>
                    </td>
                    <td>${log.description}</td>
                    <td>${new Date(log.timestamp).toLocaleString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-info" onclick="showLogDetails('${JSON.stringify(log.details).replace(/'/g, '\\&apos;')}')">
                            <i class="bi bi-info-circle"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading system logs:', error);
    }
}

// Get log type badge class
function getLogTypeBadgeClass(type) {
    switch (type) {
        case 'user_registration': return 'bg-success';
        case 'fantasy_team_created': return 'bg-primary';
        case 'player_stats_updated': return 'bg-info';
        default: return 'bg-secondary';
    }
}

// Sync data
async function syncData(type) {
    const statusDiv = document.getElementById('sync-status');
    statusDiv.style.display = 'block';
    statusDiv.className = 'alert alert-info';
    statusDiv.textContent = `Starting ${type} sync...`;

    try {
        const endpoint = type === 'full' ? '/sync/full' : `/sync/${type}`;
        const data = await apiRequest(endpoint, { method: 'POST' });
        
        if (data && data.success) {
            statusDiv.className = 'alert alert-success';
            statusDiv.textContent = `${type} sync completed successfully`;
        } else {
            statusDiv.className = 'alert alert-danger';
            statusDiv.textContent = `${type} sync failed: ${data.message}`;
        }
    } catch (error) {
        statusDiv.className = 'alert alert-danger';
        statusDiv.textContent = `${type} sync failed: ${error.message}`;
    }
}

// Utility functions
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

function refreshData() {
    const activeSection = document.querySelector('.sidebar .nav-link.active').getAttribute('data-section');
    loadSectionData(activeSection);
}

function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    authToken = null;
    location.reload();
}

function viewPlayerStats(playerId) {
    // Placeholder for player stats modal
    showAlert('Player stats view coming soon!', 'info');
}

function showLogDetails(details) {
    try {
        const parsedDetails = JSON.parse(details);
        alert(JSON.stringify(parsedDetails, null, 2));
    } catch (error) {
        alert('Unable to parse log details');
    }
}
