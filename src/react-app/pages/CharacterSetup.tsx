import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import CrownBackground from '@/react-app/components/CrownBackground';
import { User } from 'lucide-react';

export default function CharacterSetup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    rpName: '',
    characterOrigin: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.rpName.trim() || !formData.characterOrigin.trim() || !formData.password.trim()) {
      setError('All fields are required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          rpName: formData.rpName.trim(),
          characterOrigin: formData.characterOrigin.trim(),
          password: formData.password
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create character');
      }

      navigate('/dashboard');
    } catch (err) {
      console.error('Character setup failed:', err);
      setError('Failed to create character. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <CrownBackground />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-8">
        <div className="bg-black/90 backdrop-blur-sm border-2 border-amber-400/50 rounded-lg p-8 shadow-gold-lg max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-gold">
              <User className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-playfair-display font-bold text-amber-400 mb-2">
              Create Your Identity
            </h1>
            <p className="text-amber-200/80 font-cinzel">
              Welcome to USM, {user?.email}. Establish your character in the syndicate.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-amber-200 font-cinzel text-sm font-medium mb-2">
                Character Name *
              </label>
              <input
                type="text"
                name="rpName"
                value={formData.rpName}
                onChange={handleChange}
                placeholder="Enter your character's name"
                className="w-full px-4 py-3 bg-black/50 border border-amber-400/30 rounded-lg text-amber-100 placeholder-amber-200/50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all font-cinzel"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-amber-200 font-cinzel text-sm font-medium mb-2">
                Character Origin & Backstory *
              </label>
              <textarea
                name="characterOrigin"
                value={formData.characterOrigin}
                onChange={handleChange}
                placeholder="Describe your character's background, origin, and role in the syndicate..."
                rows={4}
                className="w-full px-4 py-3 bg-black/50 border border-amber-400/30 rounded-lg text-amber-100 placeholder-amber-200/50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all font-cinzel resize-none"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-amber-200 font-cinzel text-sm font-medium mb-2">
                Syndicate Password *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a secure password for USM access"
                className="w-full px-4 py-3 bg-black/50 border border-amber-400/30 rounded-lg text-amber-100 placeholder-amber-200/50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all font-cinzel"
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="bg-red-900/50 border border-red-400/50 rounded-lg p-3">
                <p className="text-red-300 text-sm font-cinzel">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-gold disabled:opacity-50 disabled:cursor-not-allowed font-cinzel"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full"></div>
                  <span>Creating Identity...</span>
                </div>
              ) : (
                'Enter the Syndicate'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-amber-200/60 text-xs font-cinzel">
              Your character information will be used throughout USM for roleplay and identification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
