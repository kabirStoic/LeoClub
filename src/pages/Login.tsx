import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect to profile immediately
  useEffect(() => {
    if (!loading && user) {
      navigate('/profile');
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw new Error(authError.message);
      navigate('/profile');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-black border-t-[#D4FF00] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full py-6 flex items-center justify-center relative overflow-hidden">


      <motion.div
        initial={{ opacity: 0, y: 20, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: -1 }}
        whileHover={{ rotate: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xl card-neo bg-white relative z-10 flex flex-col mx-6"
      >
        <div className="bg-black border-b-4 border-black p-4 md:p-6">
          <h1 className="text-3xl md:text-4xl font-display font-black uppercase tracking-wider text-[#D4FF00]" style={{ WebkitTextStroke: '1px black' }}>
            WELCOME BACK
          </h1>
        </div>

        <div className="p-6 md:p-8">
          <p className="font-bold text-sm md:text-base mb-6 border-l-8 border-black pl-4">
            Sign in to your LEO account to access your orders and exclusive drops.
          </p>

          {error && (
            <div className="mb-4 bg-[#FF5722] border-4 border-black p-3 font-display font-black text-white text-sm shadow-neo-sm">
              ⚠ {error}
            </div>
          )}

          <form className="space-y-4 pr-2 pb-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label className="text-xs font-display font-black uppercase tracking-widest">Email Address</label>
              <input
                id="login-email"
                type="email" placeholder="HELLO@EXAMPLE.COM" value={email}
                onChange={e => setEmail(e.target.value)} required
                className="w-full border-4 border-black px-4 py-3 text-base font-bold focus:outline-none focus:bg-[#D4FF00]/10 transition-colors shadow-neo-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-display font-black uppercase tracking-widest">Password</label>
              <input
                id="login-password"
                type="password" placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} required
                className="w-full border-4 border-black px-4 py-3 text-base font-bold focus:outline-none focus:bg-[#D4FF00]/10 transition-colors shadow-neo-sm"
              />
            </div>
            <button
              id="login-submit"
              type="submit" disabled={submitting}
              className="w-full btn-neo bg-black text-white h-14 mt-6 text-lg hover:bg-[#D4FF00] hover:text-black flex items-center justify-center disabled:opacity-60"
            >
              {submitting ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-6 text-center border-t-4 border-black pt-6">
            <p className="font-bold text-sm">
              New to LEO?{' '}
              <Link to="/signup" className="text-[#FF5722] hover:text-black underline uppercase font-display tracking-widest">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
