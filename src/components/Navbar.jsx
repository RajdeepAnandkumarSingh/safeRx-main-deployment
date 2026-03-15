import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Loader2, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-black/70 backdrop-blur-md py-4 shadow-lg' : 'bg-transparent py-6'
      }`}
    >

      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <div className="flex flex-col items-start cursor-pointer group">
          <span className="text-2xl md:text-3xl font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
            SafeRx
          </span>
          <div className="h-0.5 w-0 bg-blue-400 group-hover:w-full transition-all duration-300"></div>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <Loader2 className="w-5 h-5 text-white animate-spin opacity-50" />
          ) : session ? (
            <div className="flex items-center gap-3">
              <Link to="/dashboard" className="text-white hover:text-blue-400 font-semibold px-4 transition-colors">
                Dashboard
              </Link>
              <button 
                onClick={handleSignOut}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-6 rounded-full border border-white/20 transition-all flex items-center gap-2 group backdrop-blur-sm"
              >
                <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="bg-white text-black font-semibold py-2 px-6 rounded-full hover:bg-gray-200 transition-transform transform hover:scale-105 shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.6)] text-center">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
