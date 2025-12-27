import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline, AppBar, Tabs, Tab, Box, IconButton, Tooltip, Switch, FormControlLabel } from '@mui/material';
import { FlashOn, Settings } from '@mui/icons-material';
import { db } from './firebase';
import { ref, push, set } from 'firebase/database';
import { Universe, UniverseState } from './types';
import { UniverseTab } from './components';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7c4dff',
    },
    secondary: {
      main: '#ff4081',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
});

const UNIVERSE_TABS: { value: Universe; label: string }[] = [
  { value: 'artifacts', label: 'Artifacts' },
  { value: 'creatures', label: 'Creatures' },
  { value: 'logs', label: 'Logs' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Universe>('artifacts');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [activityPulse, setActivityPulse] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [universeStates, setUniverseStates] = useState<Record<Universe, UniverseState>>(
    UNIVERSE_TABS.reduce((acc, { value }) => ({
      ...acc,
      [value]: {
        currentPage: 1,
        searchQuery: '',
        scrollPosition: 0,
        isFrozen: false,
        lastUpdated: null,
      },
    }), {} as Record<Universe, UniverseState>)
  );

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load saved states from localStorage
    const savedStates = localStorage.getItem('nebulavault_states');
    if (savedStates) {
      try {
        const parsedStates = JSON.parse(savedStates);
        setUniverseStates(prev => ({
          ...prev,
          ...parsedStates,
        }));
      } catch (error) {
        console.error('Failed to parse saved states:', error);
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save states to localStorage when they change
  useEffect(() => {
    localStorage.setItem('nebulavault_states', JSON.stringify(universeStates));
  }, [universeStates]);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: Universe) => {
    setActiveTab(newValue);
  };

  // Handle freeze toggle
  const handleFreezeToggle = () => {
    setIsFrozen(!isFrozen);
    setUniverseStates(prev => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        isFrozen: !isFrozen,
      },
    }));
  };

  // Add a new item to the active universe
  const handleAddItem = async (title: string, description: string) => {
    if (!db) {
      console.error('Firebase not initialized');
      return;
    }

    const newItem = {
      title,
      description,
      universe: activeTab,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    try {
      const newItemRef = push(ref(db, `universes/${activeTab}`));
      await set(newItemRef, newItem);
      setActivityPulse(true);
      setTimeout(() => setActivityPulse(false), 1000);
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="App">
        <AppBar position="static" color="primary" elevation={0}>
          <Box display="flex" alignItems="center" p={2}>
            <Box flexGrow={1} display="flex" alignItems="center">
              <FlashOn sx={{ mr: 1, color: activityPulse ? '#ffeb3b' : 'inherit' }} />
              <h1 className="app-title">NebulaVault</h1>
              <Box ml={2} display="flex" alignItems="center">
                <Box
                  width={8}
                  height={8}
                  borderRadius="50%"
                  bgcolor={isOnline ? '#4caf50' : '#f44336'}
                  mr={1}
                />
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </Box>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={isFrozen}
                  onChange={handleFreezeToggle}
                  color="secondary"
                />
              }
              label="Temporal Freeze"
              labelPlacement="start"
            />
            <Tooltip title="Settings">
              <IconButton color="inherit">
                <Settings />
              </IconButton>
            </Tooltip>
          </Box>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            indicatorColor="secondary"
            textColor="inherit"
            variant="fullWidth"
          >
            {UNIVERSE_TABS.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={
                  <Box display="flex" alignItems="center">
                    {tab.label}
                    {universeStates[tab.value].lastUpdated && (
                      <Box
                        component="span"
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: 'secondary.main',
                          ml: 1,
                          opacity: universeStates[tab.value].isFrozen ? 0.5 : 1,
                        }}
                      />
                    )}
                  </Box>
                }
              />
            ))}
          </Tabs>
        </AppBar>

        <Box p={3}>
          {UNIVERSE_TABS.map((tab) => (
            <Box
              key={tab.value}
              role="tabpanel"
              hidden={activeTab !== tab.value}
              id={`universe-tabpanel-${tab.value}`}
              aria-labelledby={`universe-tab-${tab.value}`}
            >
              <UniverseTab
                universe={tab.value}
                isActive={activeTab === tab.value}
                isFrozen={universeStates[tab.value].isFrozen}
                onUpdateState={(newState: Partial<UniverseState>) =>
                  setUniverseStates(prev => ({
                    ...prev,
                    [tab.value]: {
                      ...prev[tab.value],
                      ...newState,
                      lastUpdated: Date.now(),
                    },
                  }))
                }
                onAddItem={handleAddItem}
              />
            </Box>
          ))}
        </Box>
      </div>
    </ThemeProvider>
  );
};

export default App;
