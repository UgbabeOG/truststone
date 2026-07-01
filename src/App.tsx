import { useState } from 'react';
import LandingView from './components/LandingView';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import { UserState } from './types';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_USER: UserState = {
  name: 'Alex Morgan',
  accountNumber: '* 4892', // Checking
  savingsAccountNumber: '* 9104', // Savings
  checkingBalance: 125028.00,
  savingsBalance: 288000.00,
  balance: 413028.00, // Combined
  avatar: '/src/assets/images/alex_morgan_avatar_1782901543827.jpg',
  username: 'alex.morgan',
  isLoggedIn: false,
};

export default function App() {
  const [currentView, setView] = useState<'landing' | 'login' | 'dashboard'>('landing');
  const [user, setUser] = useState<UserState>({ ...INITIAL_USER });

  const handleLoginSuccess = () => {
    setUser(prev => ({ ...prev, isLoggedIn: true }));
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 flex flex-col font-sans overflow-x-hidden selection:bg-blue-500 selection:text-white relative">
      {/* Main Responsive App Container */}
      <div className="flex-1 flex flex-col overflow-y-auto scrollbar-none">
        <AnimatePresence mode="wait">
          {currentView === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col"
            >
              <LandingView onGetStarted={() => setView('login')} />
            </motion.div>
          )}

          {currentView === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex-1 flex flex-col"
            >
              <LoginView onLoginSuccess={handleLoginSuccess} />
            </motion.div>
          )}

          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="flex-1 flex flex-col"
            >
              <DashboardView user={user} setUser={setUser} onLogout={handleLogout} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

