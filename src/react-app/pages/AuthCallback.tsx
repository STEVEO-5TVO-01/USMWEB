import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import CrownBackground from '@/react-app/components/CrownBackground';

export default function AuthCallback() {
  const { exchangeCodeForSessionToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuth = async () => {
      try {
        await exchangeCodeForSessionToken();
        
        // Check if user has completed character setup
        const response = await fetch('/api/users/me', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const userData = await response.json();
          const profile = userData.profile;
          
          // If user doesn't have character info, redirect to character setup
          if (!profile?.rp_name || !profile?.character_origin || !profile?.password_hash) {
            navigate('/character-setup');
          } else {
            navigate('/dashboard');
          }
        } else {
          navigate('/character-setup');
        }
      } catch (error) {
        console.error('Authentication failed:', error);
        navigate('/');
      }
    };

    handleAuth();
  }, [exchangeCodeForSessionToken, navigate]);

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <CrownBackground />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-8">
        <div className="bg-black/80 backdrop-blur-sm border border-amber-400/30 rounded-lg p-8 shadow-gold">
          <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-amber-200 font-cinzel text-lg">
            Authenticating your access...
          </p>
        </div>
      </div>
    </div>
  );
}
