import { useAuth } from '@getmocha/users-service/react';
import { useState } from 'react';
import { X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { redirectToLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await redirectToLogin();
    } catch (error) {
      console.error('Login failed:', error);
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-black border-2 border-amber-400/50 rounded-lg p-8 shadow-gold-lg max-w-md w-full mx-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-amber-400 hover:text-amber-300 transition-colors"
        >
          <X size={24} />
        </button>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-playfair-display font-bold text-amber-400 mb-2">
            Enter the Syndicate
          </h2>
          <p className="text-amber-200/80 font-cinzel">
            Authenticate your identity to access USM
          </p>
        </div>
        
        <div className="space-y-6">
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-gold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full"></div>
                <span>Authenticating...</span>
              </div>
            ) : (
              'Continue with Google'
            )}
          </button>
          
          <div className="text-center">
            <p className="text-amber-200/60 text-sm font-cinzel">
              Secure authentication powered by Google OAuth
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
