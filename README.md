# NebulaVault - Live Multiverse Dashboard

A real-time dashboard for managing multiple universes (Artifacts, Creatures, and Logs) with Firebase Realtime Database integration.

![NebulaVault Screenshot](https://via.placeholder.com/800x500/0f0c29/ffffff?text=NebulaVault+Dashboard)

## Features

- **Three Parallel Universes**: Manage Artifacts, Creatures, and Logs in separate tabs
- **Real-time Updates**: Live synchronization with Firebase Realtime Database
- **Temporal Freeze**: Pause updates with the Temporal Freeze switch
- **Offline Support**: Work offline with automatic sync when back online
- **Responsive Design**: Works on desktop and mobile devices
- **State Persistence**: Remembers your position, filters, and settings
- **Activity Pulse**: Visual indicator for real-time updates

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Firebase account and project

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/nebulavault.git
   cd nebulavault
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn
   ```

3. Set up Firebase:
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Realtime Database
   - Update the Firebase configuration in `src/firebase.ts` with your project's credentials

4. Start the development server:
   ```bash
   npm start
   # or
   yarn start
   ```

5. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (advanced)

## Tech Stack

- **Frontend**: React with TypeScript
- **UI Components**: Material-UI
- **State Management**: React Hooks (useState, useEffect, useRef)
- **Real-time Database**: Firebase Realtime Database
- **Styling**: CSS with custom theming

## Project Structure

```
src/
├── components/           # Reusable UI components
│   └── UniverseTab.tsx   # Main tab component for each universe
├── firebase.ts          # Firebase configuration
├── types.ts             # TypeScript type definitions
├── App.tsx              # Main application component
└── App.css              # Global styles
```

## Configuration

Create a `.env` file in the root directory with your Firebase configuration:

```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Create React App](https://create-react-app.dev/)
- Styled with [Material-UI](https://mui.com/)
- Real-time functionality powered by [Firebase](https://firebase.google.com/)
