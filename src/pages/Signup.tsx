import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      // 1. Create auth user in Supabase
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
        },
      });
      if (authError) throw new Error(authError.message);

      // 2. Insert into clients table
      if (data.user) {
        const { error: profileError } = await supabase.from('clients').insert({
          id: data.user.id,
          name,
          email,
        });
        if (profileError) console.warn('[Supabase] Profile insert error:', profileError.message);
      }

      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full py-6 flex items-center justify-center overflow-hidden">

      <div className="w-full max-w-xl card-neo bg-white relative z-10 flex flex-col transform rotate-1 hover:rotate-0 transition-transform duration-300 mx-6">
        <div className="bg-[#FF5722] border-b-4 border-black p-4 md:p-6">
          <h1 className="text-3xl md:text-4xl font-display font-black uppercase tracking-wider text-white" style={{ WebkitTextStroke: '1px black' }}>
            CREATE LEO ID
          </h1>
        </div>

        <div className="p-6 md:p-8">
          <p className="font-bold text-sm md:text-base mb-6 border-l-8 border-[#D4FF00] pl-4">
            Join the community. Get exclusive drops, kinetic gear, and 20% off your first order.
          </p>

          {error && (
            <div className="mb-4 bg-[#FF5722] border-4 border-black p-3 font-display font-black text-white text-sm shadow-neo-sm">
              ⚠ {error}
            </div>
          )}

          <form className="space-y-4 pr-2 pb-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label className="text-xs font-display font-black uppercase tracking-widest">Full Name</label>
              <input
                type="text" placeholder="JOHN DOE" value={name}
                onChange={e => setName(e.target.value)} required
                className="w-full border-4 border-black px-4 py-3 text-base font-bold focus:outline-none focus:bg-[#D4FF00]/10 transition-colors shadow-neo-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-display font-black uppercase tracking-widest">Email Address</label>
              <input
                type="email" placeholder="HELLO@EXAMPLE.COM" value={email}
                onChange={e => setEmail(e.target.value)} required
                className="w-full border-4 border-black px-4 py-3 text-base font-bold focus:outline-none focus:bg-[#D4FF00]/10 transition-colors shadow-neo-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-display font-black uppercase tracking-widest">Password</label>
              <input
                type="password" placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} required
                className="w-full border-4 border-black px-4 py-3 text-base font-bold focus:outline-none focus:bg-[#D4FF00]/10 transition-colors shadow-neo-sm"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full btn-neo bg-black text-white h-14 mt-6 text-lg hover:bg-[#D4FF00] hover:text-black flex items-center justify-center disabled:opacity-60"
            >
              {loading ? 'CREATING ACCOUNT...' : 'JOIN THE MOVEMENT'}
            </button>
          </form>

          <div className="mt-6 text-center border-t-4 border-black pt-6">
            <p className="font-bold text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-[#FF5722] hover:text-black underline uppercase font-display tracking-widest">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
