# NPL 2024 Fantasy Cricket - React Frontend

This is the React frontend application for the NPL 2024 Fantasy Cricket system. It provides both user and admin interfaces for managing fantasy cricket teams.

## Features

### User Features

- **Authentication**: Login/Register with JWT tokens
- **Dashboard**: Overview of teams, points, and rankings
- **Matches**: Browse upcoming and completed matches
- **Team Creation**: Create fantasy teams with captain/vice-captain selection
- **Leaderboard**: View global and match-specific rankings
- **Profile Management**: Manage user account settings

### Admin Features

- **Admin Dashboard**: System overview and statistics
- **Match Management**: Manage matches and player statistics
- **Player Management**: Handle player data and credit values
- **Team Management**: Oversee fantasy teams and leagues
- **User Management**: Manage user roles and permissions
- **ESPN Integration**: Import and sync data from ESPN

## Tech Stack

- **React 18** - Frontend framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **React Hot Toast** - Toast notifications
- **Lucide React** - Icon library
- **Recharts** - Charts and data visualization

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Running NPL 2024 API backend (on port 3000)

### Installation

1. **Navigate to the frontend directory**:

   ```bash
   cd react-frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**:

   ```bash
   npm start
   # or
   yarn start
   ```

4. **Open your browser** and visit `http://localhost:3001`

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3000/api
```

## Project Structure

```
src/
├── components/          # Reusable components
│   └── common/         # Common UI components
├── context/            # React Context for state management
├── pages/              # Page components
│   ├── auth/          # Authentication pages
│   ├── user/          # User interface pages
│   └── admin/         # Admin interface pages
├── services/           # API service functions
├── App.js              # Main App component
├── index.js            # Entry point
└── index.css           # Global styles
```

## API Integration

The frontend integrates with the NPL 2024 API backend through service functions:

- **authService**: User authentication
- **matchService**: Match data and operations
- **teamService**: Team management
- **playerService**: Player data
- **fantasyTeamService**: Fantasy team operations
- **leaderboardService**: Rankings and statistics
- **adminService**: Administrative functions

## Authentication

The app uses JWT tokens for authentication:

- Tokens are stored in localStorage
- API requests automatically include auth headers
- Protected routes redirect to login when unauthorized
- Admin routes require admin role

## Demo Credentials

For testing purposes:

**Admin Account:**

- Email: admin@npl2024.com
- Password: admin123

**Regular User:**

- Email: user@npl2024.com
- Password: user123

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Building for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files ready for deployment.

## Deployment

The built files can be deployed to any static hosting service:

- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code structure
2. Use Tailwind CSS for styling
3. Implement proper error handling
4. Add loading states for async operations
5. Keep components focused and reusable

## License

This project is part of the NPL 2024 Fantasy Cricket system.
