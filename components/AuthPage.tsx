import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, Truck, Package, Box, UserPlus } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AuthPage: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password, displayName);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      const errorMessage = err.message || (isSignUp ? 'Failed to sign up' : 'Failed to sign in');
      setError(errorMessage.replace('Firebase: ', '').replace(/\(auth\/.*?\)\.?/, ''));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = () => {
    setEmail('demo@example.com');
    setPassword('demo123');
    setConfirmPassword('');
    setDisplayName('');
    setError('');
    setIsSignUp(false);
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-neutral-700/5 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-neutral-600/5 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-neutral-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-neutral-800 overflow-hidden">
          <div className="p-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="flex justify-center mb-6"
            >
              <div className="p-4 bg-neutral-700 rounded-2xl">
                <Truck size={48} className="text-white" />
              </div>
            </motion.div>

            <h1 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-neutral-200 to-neutral-400 bg-clip-text text-transparent">
              Logistics Optimizer
            </h1>
            <p className="text-neutral-400 text-center mb-8 text-sm">
              {isSignUp ? 'Create your account' : '3D Load Planning & Optimization System'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait">
                {isSignUp && (
                  <motion.div
                    key="displayName"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <label className="block text-sm font-medium text-neutral-300 mb-2">
                      Display Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-700 rounded-lg focus:ring-2 focus:ring-neutral-500 focus:border-transparent text-white placeholder-neutral-500 transition-all"
                      placeholder="John Doe"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-700 rounded-lg focus:ring-2 focus:ring-neutral-500 focus:border-transparent text-white placeholder-neutral-500 transition-all"
                  placeholder="you@company.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-700 rounded-lg focus:ring-2 focus:ring-neutral-500 focus:border-transparent text-white placeholder-neutral-500 transition-all"
                  placeholder="••••••••"
                  required
                />
                {isSignUp && (
                  <p className="text-xs text-neutral-500 mt-1">Minimum 6 characters</p>
                )}
              </div>

              <AnimatePresence mode="wait">
                {isSignUp && (
                  <motion.div
                    key="confirmPassword"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <label className="block text-sm font-medium text-neutral-300 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-700 rounded-lg focus:ring-2 focus:ring-neutral-500 focus:border-transparent text-white placeholder-neutral-500 transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-900/50 border border-red-500/50 rounded-lg text-red-200 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-neutral-700 hover:bg-neutral-600 disabled:bg-neutral-800 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all shadow-lg"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Package size={20} />
                  </motion.div>
                ) : isSignUp ? (
                  <>
                    <UserPlus size={20} />
                    Create Account
                  </>
                ) : (
                  <>
                    <LogIn size={20} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 space-y-3">
              <div className="text-center">
                <button
                  onClick={toggleMode}
                  className="text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  {isSignUp ? (
                    <>Already have an account? <span className="underline">Sign in</span></>
                  ) : (
                    <>Don't have an account? <span className="underline">Sign up</span></>
                  )}
                </button>
              </div>
              
              {!isSignUp && (
                <div className="text-center">
                  <button
                    onClick={handleDemoAccess}
                    className="text-sm text-neutral-500 hover:text-neutral-300 underline transition-colors"
                  >
                    Use Demo Credentials
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="px-8 py-4 bg-neutral-950/50 border-t border-neutral-800">
            <div className="flex items-center justify-center gap-6 text-xs text-neutral-500">
              <div className="flex items-center gap-2">
                <Box size={14} />
                <span>3D Visualization</span>
              </div>
              <div className="flex items-center gap-2">
                <Package size={14} />
                <span>Smart Packing</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-neutral-500 text-xs mt-6">
          Enterprise logistics optimization powered by AI
        </p>
      </motion.div>
    </div>
  );
};

export default AuthPage;
