import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, Lock, User, Sparkles, Smartphone, Fingerprint } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginStep, setLoginStep] = useState('');

  const triggerLoginSimulation = () => {
    setIsLoggingIn(true);
    setLoginStep('Establishing connection to high-security enclave...');
    
    setTimeout(() => {
      setLoginStep('Decrypting cryptographic private key pairs...');
    }, 600);

    setTimeout(() => {
      setLoginStep('Synchronizing ledgers with FDIC nodes...');
    }, 1200);

    setTimeout(() => {
      onLoginSuccess();
    }, 1800);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username.toLowerCase() === 'alex.morgan' && password === 'password123') {
      triggerLoginSimulation();
    } else if (!username || !password) {
      setError('Please fill in all security fields.');
    } else {
      setError('Invalid passcode or digital identity.');
    }
  };

  const handleQuickDemo = () => {
    setUsername('alex.morgan');
    setPassword('password123');
    setError('');
    
    // Simulate keyboard typing effect and auto-submit
    setTimeout(() => {
      triggerLoginSimulation();
    }, 400);
  };

  const startBiometricScan = () => {
    setIsBiometricScanning(true);
    setBiometricStatus('Activating Secure Enclave...');
    
    setTimeout(() => {
      setBiometricStatus('Scanning facial structures...');
    }, 1000);

    setTimeout(() => {
      setBiometricStatus('Identity authenticated.');
      setTimeout(() => {
        setIsBiometricScanning(false);
        triggerLoginSimulation();
      }, 500);
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-white p-4 space-y-4 overflow-y-auto scrollbar-none relative">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-48 h-48 bg-slate-800/20 rounded-full blur-2xl pointer-events-none" />

      {/* Brand Header - Bento Widget A */}
      <div className="flex flex-col items-center justify-center py-6 bg-slate-900/40 border border-slate-800/80 rounded-[2rem] relative z-10 text-center shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-600/30 mb-2 border border-blue-500/30">
          TS
        </div>
        <h2 className="text-base font-extrabold tracking-tight text-white font-sans">TrustStone Portal</h2>
        <p className="text-[9px] text-slate-400 mt-0.5 tracking-widest uppercase font-black">Secured Mobile Gateway</p>
      </div>

      {/* Main Login Form - Bento Widget B (High-contrast white card) */}
      <div className="relative z-10 bg-white rounded-[2rem] border border-slate-200/90 p-5 text-slate-900 shadow-xl flex flex-col space-y-4">
        <form onSubmit={handleLogin} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Digital ID</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alex.morgan"
                className="w-full bg-slate-50 border border-slate-200/80 hover:border-slate-300 focus:border-blue-500 text-slate-900 text-xs py-3 pl-10 pr-4 rounded-xl outline-none transition font-medium"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Secret Passcode</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200/80 hover:border-slate-300 focus:border-blue-500 text-slate-900 text-xs py-3 pl-10 pr-10 rounded-xl outline-none transition font-mono tracking-widest font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-50 border border-red-200 text-red-700 text-[10px] rounded-xl text-center font-bold"
            >
              {error}
            </motion.div>
          )}

          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
            <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
              <input type="checkbox" className="accent-blue-900 rounded border-slate-200" defaultChecked />
              Remember My ID
            </label>
            <span className="text-blue-900 font-extrabold hover:underline cursor-pointer">Forgot Access?</span>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-900 hover:bg-blue-800 active:scale-[0.98] transition text-white text-xs font-bold py-3.5 rounded-xl shadow-md shadow-blue-900/10 cursor-pointer"
          >
            Authorize Connection
          </button>
        </form>

        {/* Quick Access Demo Block */}
        <div className="pt-4 border-t border-slate-100">
          <button
            onClick={handleQuickDemo}
            className="w-full py-3 bg-slate-50 hover:bg-slate-100/80 transition text-slate-800 border border-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/25" />
            Quick Demo Auto-Login
          </button>
          <p className="text-[8px] text-slate-400 text-center mt-2 font-medium">
            One-tap sandbox simulation. Pre-loads Alex Morgan's financial vault.
          </p>
        </div>
      </div>

      {/* Biometric Link - Bento Widget C */}
      <div className="bg-slate-900/50 border border-slate-800/80 rounded-[2rem] p-4 text-center flex flex-col items-center justify-center relative z-10 shrink-0">
        <button
          onClick={startBiometricScan}
          disabled={isBiometricScanning}
          className="p-3 bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-blue-400 hover:text-blue-300 rounded-2xl border border-slate-700/60 transition shadow-md cursor-pointer"
        >
          <Fingerprint className="w-6 h-6" />
        </button>
        <span className="text-[9px] text-slate-400 mt-2 uppercase tracking-wider font-bold">Tap for Biometric Login (Simulated)</span>
      </div>

      {/* Biometric scanning modal overlay */}
      <AnimatePresence>
        {isBiometricScanning && (
          <motion.div
            key="biometricScan"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            {/* Biometric Scanning Radar wave */}
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping scale-150" />
              <div className="w-20 h-20 bg-slate-900 rounded-full border border-blue-500 flex items-center justify-center relative z-10">
                <Fingerprint className="w-10 h-10 text-blue-400 animate-pulse" />
              </div>
            </div>
            <h3 className="text-sm font-bold tracking-tight text-white">TrustStone Biometric Link</h3>
            <p className="text-xs text-blue-300 mt-1 animate-pulse font-mono">{biometricStatus}</p>
            <p className="text-[10px] text-slate-500 mt-8">Keep your eyes level with the front-facing lens.</p>
          </motion.div>
        )}

        {isLoggingIn && (
          <motion.div
            key="secureLoginDecryption"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/98 z-50 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping scale-150 opacity-75" />
              <div className="w-20 h-20 bg-slate-900 rounded-full border-2 border-blue-900 flex items-center justify-center relative z-10 overflow-hidden">
                <div className="absolute inset-0 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" />
                <ShieldCheck className="w-8 h-8 text-blue-400" />
              </div>
            </div>
            <h3 className="text-sm font-bold tracking-tight text-white font-sans">Decrypting Portfolio Credentials</h3>
            <p className="text-xs text-blue-300 mt-2.5 animate-pulse font-mono h-8">{loginStep}</p>
            <p className="text-[9px] text-slate-500 mt-12 uppercase tracking-widest font-bold">Encrypted via RSA-4096 & Quantum-Shield</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
