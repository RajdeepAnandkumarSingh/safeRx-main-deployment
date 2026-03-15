import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, Mail, Lock, Loader2, ArrowRight, UserPlus, LogIn } from 'lucide-react';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { data, error: authError } = isSignUp 
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
    } else {
      if (isSignUp) {
        setMessage('Check your email for the confirmation link!');
      } else {
        navigate('/dashboard');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] flex items-center justify-center p-6 relative overflow-hidden font-sans antialiased">
      {}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-100/50 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-100/50 rounded-full blur-[120px]"></div>

        {}
        <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.03)] z-10"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {}
        <div className="flex flex-col items-center mb-10 animate-fade-in-up">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/10 mb-6 border border-white/50">
            <Activity className="w-8 h-8 text-blue-500" />
          </div>
          <h1 className="text-4xl font-extrabold text-[#064e3b] tracking-tighter">
            SafeRx <span className="text-blue-500 drop-shadow-sm">Auth</span>
          </h1>
          <p className="text-[#059669] mt-3 text-center text-sm font-medium opacity-80 uppercase tracking-widest">
            Clinical Environment Login
          </p>
        </div>

        {}
        <div className="bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[40px] p-10 shadow-[0_20px_50px_rgba(6,78,59,0.08)] animate-fade-in-up animation-delay-100">
          <form onSubmit={handleAuth} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#064e3b]/60 uppercase tracking-[0.2em] px-1">Email Terminal</label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#059669]/40 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@health.org" 
                  className="w-full bg-white/50 border border-slate-200/60 rounded-2xl py-5 pl-14 pr-5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#064e3b]/60 uppercase tracking-[0.2em] px-1">Access Token</label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#059669]/40 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full bg-white/50 border border-slate-200/60 rounded-2xl py-5 pl-14 pr-5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-semibold border border-red-100 animate-shake text-center">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-xs font-semibold border border-emerald-100 text-center">
                {message}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#064e3b] hover:bg-[#065f46] text-white font-bold py-5 rounded-2xl shadow-xl shadow-emerald-900/10 hover:shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 transform hover:-translate-y-0.5"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span className="tracking-tight">{isSignUp ? 'Create New Profile' : 'Confirm Identity'}</span>
                  {isSignUp ? <UserPlus className="w-5 h-5 transition-transform group-hover:scale-110" /> : <LogIn className="w-5 h-5 transition-transform group-hover:scale-110" />}
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-200/50 flex flex-col items-center gap-6">
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs font-bold text-[#064e3b]/70 hover:text-blue-600 transition-colors tracking-tight"
            >
              {isSignUp ? 'Existing user? Secure Login' : "Institutional Enrollment? Request Access"}
            </button>

            <Link to="/" className="text-[10px] text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-[0.25em] font-bold flex items-center gap-2 px-6 py-2 rounded-full border border-slate-200/40 hover:bg-slate-50">
              Return to Landing
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {}
        <p className="mt-12 text-center text-[#064e3b]/40 text-[10px] font-bold uppercase tracking-[0.1em]">
          &copy; 2026 SafeRx Clinical Network &bull; v4.0.2
        </p>
      </div>
    </div>
  );
};

export default Login;
