import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { User, Save, X } from 'lucide-react';

interface ProfileSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileSettings({ isOpen, onClose }: ProfileSettingsProps) {
  const { user, fetchUser } = useAuth();
  const [rpName, setRpName] = useState('');
  const [characterOrigin, setCharacterOrigin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const userProfile = (user as any)?.profile;

  useEffect(() => {
    if (userProfile) {
      setRpName(userProfile.rp_name || '');
      setCharacterOrigin(userProfile.character_origin || '');
    }
  }, [userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rpName: rpName.trim(),
          characterOrigin: characterOrigin.trim(),
        }),
      });

      if (response.ok) {
        await fetchUser(); // Refresh user data
        onClose();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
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
      
      <div className="relative bg-black border-2 border-amber-400/50 rounded-lg p-6 shadow-gold-lg max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <User className="text-amber-400" size={24} />
            <h3 className="text-2xl font-playfair-display font-bold text-amber-400">
              Profile Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-amber-400 hover:text-amber-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-amber-200 font-cinzel mb-2">
              RP Name
            </label>
            <input
              type="text"
              value={rpName}
              onChange={(e) => setRpName(e.target.value)}
              className="w-full bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
              placeholder="Your character's name..."
            />
            <p className="text-amber-200/60 text-xs font-cinzel mt-1">
              This name will be displayed in RP sections
            </p>
          </div>
          
          <div>
            <label className="block text-amber-200 font-cinzel mb-2">
              Character Origin
            </label>
            <textarea
              value={characterOrigin}
              onChange={(e) => setCharacterOrigin(e.target.value)}
              rows={3}
              className="w-full bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
              placeholder="Your character's background story..."
            />
            <p className="text-amber-200/60 text-xs font-cinzel mt-1">
              Tell us about your character's history and background
            </p>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-amber-600/50 disabled:to-amber-500/50 text-black font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="animate-spin w-4 h-4 border-2 border-black border-t-transparent rounded-full"></div>
              ) : (
                <Save size={16} />
              )}
              <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-transparent border border-amber-400/50 text-amber-400 hover:bg-amber-400/10 font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel"
            >
              Cancel
            </button>
          </div>
        </form>
        
        {/* Account Info */}
        <div className="mt-6 pt-4 border-t border-amber-400/30">
          <h4 className="text-amber-400 font-cinzel font-bold mb-2">Account Information</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-amber-200/60 font-cinzel">Email:</span>
              <span className="text-amber-200 font-cinzel">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-200/60 font-cinzel">Member Since:</span>
              <span className="text-amber-200 font-cinzel">
                {userProfile?.created_at ? new Date(userProfile.created_at).toLocaleDateString() : 'Unknown'}
              </span>
            </div>
            {userProfile?.is_admin && (
              <div className="flex justify-between">
                <span className="text-amber-200/60 font-cinzel">Role:</span>
                <span className="text-amber-400 font-cinzel font-bold">Don</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
