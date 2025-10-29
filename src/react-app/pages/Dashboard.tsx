import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import CrownBackground from '@/react-app/components/CrownBackground';
import Sidebar from '@/react-app/components/dashboard/Sidebar';
import Chat from '@/react-app/components/dashboard/Chat';
import Announcements from '@/react-app/components/dashboard/Announcements';
import Posts from '@/react-app/components/dashboard/Posts';
import SocialFeed from '@/react-app/components/dashboard/SocialFeed';
import AdminPanel from '@/react-app/components/dashboard/AdminPanel';
import ProfileSettings from '@/react-app/components/dashboard/ProfileSettings';
import { LogOut, Settings } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileSettings, setShowProfileSettings] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const currentPath = location.pathname.split('/dashboard')[1] || '/chat/general';

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <CrownBackground />
      
      <div className="relative z-10 flex h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-black/90 backdrop-blur-sm border-r border-amber-400/30 flex flex-col">
          <div className="p-4 border-b border-amber-400/30">
            <h1 className="text-2xl font-playfair-display font-bold text-amber-400">
              USM Syndicate
            </h1>
            <p className="text-amber-200/60 text-sm font-cinzel mt-1">
              Welcome, {(user as any)?.profile?.rp_name || user?.google_user_data?.given_name || 'Member'}
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <Sidebar currentPath={currentPath} userProfile={(user as any)?.profile} />
          </div>
          
          <div className="p-4 border-t border-amber-400/30 space-y-2">
            <button
              onClick={() => setShowProfileSettings(true)}
              className="w-full flex items-center space-x-2 text-amber-200 hover:text-amber-400 transition-colors p-2 rounded-lg hover:bg-amber-400/10"
            >
              <Settings size={16} />
              <span className="font-cinzel text-sm">Profile Settings</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2 text-amber-200 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-400/10"
            >
              <LogOut size={16} />
              <span className="font-cinzel text-sm">Exit Syndicate</span>
            </button>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col bg-black/80 backdrop-blur-sm">
          <Routes>
            <Route path="/chat/:channel" element={<Chat />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/posts" element={<Posts isRp={false} />} />
            <Route path="/rp/chat/:channel" element={<Chat isRp={true} />} />
            <Route path="/rp/news" element={<Announcements isRp={true} />} />
            <Route path="/rp/social" element={<SocialFeed />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/" element={<Chat />} />
          </Routes>
        </div>
      </div>
      
      {showProfileSettings && (
        <ProfileSettings 
          isOpen={showProfileSettings} 
          onClose={() => setShowProfileSettings(false)} 
        />
      )}
    </div>
  );
}
