import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Pickaxe, ShieldAlert } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        if (!username.trim()) throw new Error('Minecraft Username is required');
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: username.trim() } },
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#1e1f22] bg-[radial-gradient(#2b2d31_1px,transparent_1px)] [background-size:16px_16px]">
      <div className="w-full max-w-md bg-[#313338] p-8 rounded-lg shadow-2xl border border-[#1e1f22]">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-[#3ba55c] rounded-2xl flex items-center justify-center mb-3 shadow-lg">
            <Pickaxe className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome to MineDM</h1>
          <p className="text-sm text-[#b5bac1]">
            {isLogin ? 'We’re so excited to see you again!' : 'Create your Minecraft community account'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[#da373c]/20 border border-[#da373c] rounded text-sm text-[#f23f43] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">
                Minecraft Username
              </label>
              <input
                type="text"
                required
             placeholder="Enter your Minecraft username"

                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#1e1f22] text-white p-2.5 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1e1f22] text-white p-2.5 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#1e1f22] text-white p-2.5 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-semibold py-2.5 rounded transition disabled:opacity-50"
          >
            {loading ? 'Loading...' : isLogin ? 'Log In' : 'Register'}
          </button>
        </form>

        <div className="mt-4 text-sm text-[#949ba4]">
          {isLogin ? 'Need an account? ' : 'Already have an account? '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#00a8fc] hover:underline font-medium"
          >
            {isLogin ? 'Register' : 'Log In'}
          </button>
        </div>
      </div>
    </div>
  );
};
