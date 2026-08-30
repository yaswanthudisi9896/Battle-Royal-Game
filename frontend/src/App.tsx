import React, { useEffect, useState } from 'react';
import { User } from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { LobbyPage } from './pages/LobbyPage';
import { MatchmakingPage } from './pages/MatchmakingPage';
import { GamePage } from './pages/GamePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'landing' | 'auth' | 'lobby' | 'matchmaking' | 'game' | 'leaderboard' | 'profile'>('landing');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  useEffect(() => {
    const token = api.getToken();
    if (token) {
      api.getMe()
        .then((u) => {
          setUser(u);
          setActiveTab('lobby');
        })
        .catch(() => {
          api.setToken(null);
          setActiveTab('landing');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    api.setToken(null);
    setUser(null);
    setActiveTab('landing');
  };

  const handleAuthSuccess = (u: User) => {
    setUser(u);
    setActiveTab('lobby');
  };

  const handleMatchFound = (roomId: string) => {
    setActiveRoomId(roomId);
    setActiveTab('game');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-400 font-bold">
        LOADING ARENARUSH...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cyber-dark text-slate-100">
      {/* Hide Navbar during active gameplay for full screen immersion */}
      {activeTab !== 'game' && (
        <Navbar
          user={user}
          activeTab={activeTab === 'leaderboard' || activeTab === 'profile' ? activeTab : 'lobby'}
          setActiveTab={(tab) => setActiveTab(tab)}
          onLogout={handleLogout}
        />
      )}

      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingPage onStart={() => setActiveTab(user ? 'lobby' : 'auth')} />
        )}

        {activeTab === 'auth' && (
          <AuthPage onSuccess={handleAuthSuccess} />
        )}

        {activeTab === 'lobby' && user && (
          <LobbyPage
            user={user}
            onFindMatch={() => setActiveTab('matchmaking')}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'matchmaking' && user && (
          <MatchmakingPage
            onMatchFound={handleMatchFound}
            onCancel={() => setActiveTab('lobby')}
          />
        )}

        {activeTab === 'game' && user && activeRoomId && (
          <GamePage
            user={user}
            roomId={activeRoomId}
            onBackToLobby={() => {
              setActiveRoomId(null);
              // Refresh user profile after match
              api.getMe().then(setUser).catch(console.error);
              setActiveTab('lobby');
            }}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardPage />
        )}

        {activeTab === 'profile' && user && (
          <ProfilePage user={user} />
        )}
      </main>
    </div>
  );
};

export default App;
