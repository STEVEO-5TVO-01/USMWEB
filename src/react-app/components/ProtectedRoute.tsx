import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { useEffect } from 'react';
import CrownBackground from '@/react-app/components/CrownBackground';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/');
    }
  }, [user, isPending, navigate]);

  if (isPending) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden">
        <CrownBackground />
        
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-8">
          <div className="bg-black/80 backdrop-blur-sm border border-amber-400/30 rounded-lg p-8 shadow-gold">
            <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-amber-200 font-cinzel text-lg">
              Verifying access privileges...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
