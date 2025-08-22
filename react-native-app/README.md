# Fantasy Cricket Pro Mobile App

A React Native mobile application for Fantasy Cricket supporting international matches including IPL, World Cup, T20 leagues, Test series, and domestic tournaments using Expo framework.

## Features

### User Features

- **Authentication**: Secure login and registration with JWT tokens
- **Dashboard**: Overview of user stats, upcoming matches, and fantasy teams
- **Matches**: View all matches with filtering and search capabilities
- **Team Creation**: Create fantasy teams with player selection, captain/vice-captain assignment
- **Leaderboard**: View rankings and points system
- **Profile**: Manage user profile, view statistics, and app settings

### Admin Features

- **Admin Dashboard**: Comprehensive overview of system statistics
- **Match Management**: Add, edit, delete matches and add results
- **Player Management**: Manage players across different teams and roles
- **Team Management**: Oversee NPL teams and their player compositions
- **User Management**: Monitor user accounts, activity, and permissions

## Tech Stack

- **Framework**: React Native with Expo
- **UI Library**: React Native Paper
- **Navigation**: React Navigation v6
- **State Management**: React Context API
- **Storage**: Expo SecureStore for authentication
- **Icons**: Ionicons
- **HTTP Client**: Axios

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Android Studio (for Android development) or Xcode (for iOS development)

## Installation

1. **Navigate to the React Native app directory:**

   ```bash
   cd react-native-app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment:**
   - Update the API base URL in `src/services/api.js` to point to your backend server
   - Default is set to `http://localhost:3000/api`

## Running the App

### Development Mode

1. **Start the Expo development server:**

   ```bash
   npm start
   ```

2. **Run on different platforms:**

   ```bash
   # Android
   npm run android

   # iOS (macOS only)
   npm run ios

   # Web
   npm run web
   ```

### Using Expo Go App

1. Install Expo Go on your mobile device from App Store or Google Play Store
2. Scan the QR code from the terminal or browser after running `npm start`

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context providers
│   └── AuthContext.js  # Authentication state management
├── navigation/         # Navigation configuration
│   └── AppNavigator.js # Main navigation setup
├── screens/           # Screen components
│   ├── auth/          # Authentication screens
│   ├── user/          # User interface screens
│   ├── admin/         # Admin interface screens
│   └── common/        # Shared screens
├── services/          # API services and utilities
│   ├── api.js         # Axios configuration
│   └── apiServices.js # API service functions
└── utils/             # Utility functions and constants
    └── theme.js       # Theme and styling configuration
```

## Key Components

### Authentication

- JWT token-based authentication
- Secure storage using Expo SecureStore
- Role-based access control (user/admin)
- Auto-logout on token expiry

### Navigation

- Stack navigation for authentication flow
- Tab navigation for user interface
- Drawer navigation for admin interface
- Role-based navigation switching

### API Integration

- RESTful API communication
- Request/response interceptors
- Error handling and retry logic
- Automatic token refresh

## Configuration

### Backend Integration

Update the API base URL in `src/services/api.js`:

```javascript
const API_BASE_URL = "https://your-backend-url.com/api";
```

### Theme Customization

Modify theme settings in `src/utils/theme.js`:

```javascript
export const colors = {
  primary: {
    /* your color palette */
  },
  // ... other color configurations
};
```

## API Endpoints Used

The app integrates with the following backend endpoints:

- **Authentication**: `/auth/login`, `/auth/register`
- **Matches**: `/matches`, `/matches/:id`
- **Teams**: `/teams`, `/teams/:id`
- **Players**: `/players`, `/players/match/:matchId`
- **Fantasy Teams**: `/fantasy-teams`, `/fantasy-teams/user`
- **Leaderboard**: `/leaderboard`

## Screenshots

### User Interface

- Login/Register screens with form validation
- Dashboard with match overview and statistics
- Match listing with status indicators
- Team creation with player selection interface
- Leaderboard with ranking system
- Profile management with settings

### Admin Interface

- Admin dashboard with system overview
- Match management with CRUD operations
- Player management with role filtering
- Team management with detailed statistics
- User management with status controls

## Development Guidelines

### Code Style

- Use ES6+ JavaScript features
- Follow React Native best practices
- Implement proper error handling
- Use TypeScript-style prop validation where applicable

### Performance

- Optimize image loading and caching
- Implement proper list rendering with FlatList where needed
- Use React.memo for expensive components
- Minimize re-renders with proper state management

### Security

- Never store sensitive data in plain text
- Use HTTPS for all API communications
- Implement proper input validation
- Handle authentication tokens securely

## Testing

Run tests using:

```bash
npm test
```

## Building for Production

### Android APK

```bash
expo build:android
```

### iOS IPA

```bash
expo build:ios
```

### App Store Deployment

```bash
expo submit:android
expo submit:ios
```

## Troubleshooting

### Common Issues

1. **Metro bundler issues:**

   ```bash
   npx expo start --clear
   ```

2. **Node modules issues:**

   ```bash
   rm -rf node_modules
   npm install
   ```

3. **Expo cache issues:**
   ```bash
   npx expo install --fix
   ```

### Platform-specific Issues

#### Android

- Ensure Android Studio is properly configured
- Check USB debugging is enabled
- Verify device is connected with `adb devices`

#### iOS

- Ensure Xcode is installed (macOS only)
- Check iOS Simulator is available
- Verify iOS device is trusted

## Support

For issues and questions:

1. Check the Expo documentation
2. Review React Native Paper documentation
3. Check React Navigation documentation
4. Create an issue in the project repository

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

**Note**: Make sure your backend server is running and accessible before starting the mobile app. The app requires a working API connection for full functionality.
