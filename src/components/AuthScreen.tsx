import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Pickaxe, Mail, Lock, User, Github } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        if (!username.trim()) throw new Error('Minecraft Username is required.');
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username: username.trim() },
          },
        });
        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubLogin = async () => {
    setError('');
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: window.location.origin + window.location.pathname,
      },
    });
    if (oauthError) setError(oauthError.message);
  };

  return (
    <div className="min-h-screen w-screen bg-[#1e1f22] flex items-center justify-center p-4">
      <div className="bg-[#313338] w-full max-w-md rounded-xl shadow-2xl p-8 border border-[#1e1f22]">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#3ba55c] flex items-center justify-center mb-3 shadow-lg">
            <Pickaxe className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            {isSignUp ? 'Create a MineDM Account' : 'Welcome back to MineDM!'}
          </h1>
          <p className="text-sm text-[#b5bac1] mt-1">
            The Minecraft community chat platform
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-[#f23f43]/15 border border-[#f23f43] text-[#f23f43] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1.5">
                Minecraft Username
              </label>
              <div className="flex items-center bg-[#1e1f22] rounded px-3 py-2.5 border border-black/30">
                <User className="w-4 h-4 text-[#949ba4] mr-2" />
                <input
                  type="text"
                  required
                  placeholder="Enter your Minecraft username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-transparent text-white text-sm w-full focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1.5">
              Email
            </label>
            <div className="flex items-center bg-[#1e1f22] rounded px-3 py-2.5 border border-black/30">
              <Mail className="w-4 h-4 text-[#949ba4] mr-2" />
              <input
                type="email"
                required
                placeholder="player@minecraft.net"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent text-white text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1.5">
              Password
            </label>
            <div className="flex items-center bg-[#1e1f22] rounded px-3 py-2.5 border border-black/30">
              <Lock className="w-4 h-4 text-[#949ba4] mr-2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent text-white text-sm w-full focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-semibold py-2.5 rounded transition text-sm"
          >
            {loading ? 'Connecting...' : isSignUp ? 'Register' : 'Log In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#1e1f22]">
          <div className="text-center text-[11px] font-bold uppercase text-[#949ba4] mb-3">
            Or continue with
          </div>
          <button
            type="button"
            onClick={handleGitHubLogin}
            className="w-full bg-[#24292e] hover:bg-[#1b1f23] text-white font-bold py-2.5 rounded border border-white/10 flex items-center justify-center gap-2 transition text-sm shadow-md"
          >
            <Github className="w-4 h-4" />
            Continue with GitHub
          </button>
        </div>

        <div className="mt-4 text-xs text-[#949ba4]">
          {isSignUp ? 'Already have an account?' : 'Need a MineDM account?'}{' '}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#00a8fc] hover:underline font-medium"
          >
            {isSignUp ? 'Log In' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
};
