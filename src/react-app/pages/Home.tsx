import { useEffect, useState } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import CrownBackground from '@/react-app/components/CrownBackground';
import LoginModal from '@/react-app/components/LoginModal';

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Add some loading delay for dramatic effect
    const timer = setTimeout(() => setLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <CrownBackground />
      
      {/* Subtle texture overlay */}
      <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-transparent via-amber-900/5 to-transparent" />
      
      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-8">
        <div className={`transition-all duration-2000 ease-out transform ${
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          {/* Main Title */}
          <h1 className="text-8xl md:text-9xl font-black mb-6 tracking-wider select-none">
            <span className="bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-600 bg-clip-text text-transparent drop-shadow-2xl filter font-playfair-display"
                  style={{
                    textShadow: '0 0 30px rgba(212, 162, 34, 0.5), 0 0 60px rgba(212, 162, 34, 0.3)',
                    fontFamily: "'Playfair Display', serif"
                  }}>
              USM
            </span>
          </h1>
          
          {/* Subtitle */}
          <div className={`transition-all duration-2000 ease-out delay-500 transform ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <p className="text-2xl md:text-3xl text-amber-200/90 mb-8 tracking-[0.3em] font-cinzel">
              UNIDENTIFIED. SECRET. MAFIA.
            </p>
          </div>
          
          {/* Catchphrase */}
          <div className={`transition-all duration-2000 ease-out delay-1000 transform ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <p className="text-xl md:text-2xl text-amber-100/80 max-w-4xl mx-auto leading-relaxed font-playfair-display italic"
               style={{
                 textShadow: '0 0 20px rgba(212, 162, 34, 0.3)',
                 fontFamily: "'Playfair Display', serif"
               }}>
              "Loyalty Builds Empires But USM Runs Them."
            </p>
          </div>
          
          {/* Get Started Button */}
          <div className={`transition-all duration-2000 ease-out delay-1500 transform ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}>
            <div className="mt-12">
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-gold font-cinzel text-lg tracking-wide"
              >
                Get Started
              </button>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className={`transition-all duration-2000 ease-out delay-2000 transform ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}>
            <div className="mt-16 flex items-center justify-center">
              <div className="w-24 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
              <div className="mx-6 w-3 h-3 bg-amber-400 rotate-45 shadow-lg shadow-amber-400/50" />
              <div className="w-24 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Subtle bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />
      
      {/* Mouse trail effect */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-gradient-radial from-amber-900/10 via-transparent to-transparent opacity-50" />
      </div>
      
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
