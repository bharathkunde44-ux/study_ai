import React from 'react';
import { useAuth } from './hooks/useAuth';
import { AuthPage } from './components/auth/AuthPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const {
    user,
    isAuthenticated,
    isLoading,
    authError,
    login,
    signup,
    sendOtp,
    verifyOtp,
    loginAsGuest,
    logout,
  } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[var(--color-base)] text-slate-100 flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
        {/* Ambient background glow */}
        <div
          className="absolute w-[500px] h-[500px] rounded-full pointer-events-none animate-breathe"
          style={{
            background: 'radial-gradient(ellipse, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
            filter: 'blur(100px)',
          }}
        />

        {/* Neural pulse loader */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <span
            className="absolute inset-0 rounded-full animate-neural-pulse"
            style={{ border: '1.5px solid rgba(99, 102, 241, 0.2)' }}
          />
          <span
            className="absolute inset-0 rounded-full animate-neural-pulse"
            style={{
              border: '1.5px solid rgba(99, 102, 241, 0.15)',
              animationDelay: '0.5s',
            }}
          />
          <span
            className="absolute inset-0 rounded-full animate-neural-pulse"
            style={{
              border: '1.5px solid rgba(99, 102, 241, 0.1)',
              animationDelay: '1s',
            }}
          />
          {/* Center core */}
          <div className="w-4 h-4 rounded-full bg-indigo-500/60 animate-pulse shadow-lg shadow-indigo-500/20" />
        </div>

        {/* Loading text */}
        <p className="text-xs text-slate-500 font-mono tracking-widest animate-pulse relative z-10">
          INITIALIZING NEURAL ENVIRONMENT
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthPage
        onLogin={login}
        onSignup={signup}
        onSendOtp={sendOtp}
        onVerifyOtp={verifyOtp}
        onGuestLogin={loginAsGuest}
        isLoading={false}
        error={authError}
      />
    );
  }

  return <HomePage user={user} onLogout={logout} />;
}

export default App;
