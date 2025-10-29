import { useNavigate } from 'react-router';
import { MessageCircle, Megaphone, FileText, Users, Crown, Newspaper, Hash } from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  userProfile: any;
}

export default function Sidebar({ currentPath, userProfile }: SidebarProps) {
  const navigate = useNavigate();

  const isActive = (path: string) => currentPath === path;

  const SidebarItem = ({ 
    icon: Icon, 
    label, 
    path, 
    onClick 
  }: { 
    icon: any; 
    label: string; 
    path?: string; 
    onClick?: () => void; 
  }) => (
    <button
      onClick={onClick || (() => navigate(`/dashboard${path}`))}
      className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
        path && isActive(path)
          ? 'bg-amber-400/20 text-amber-400 shadow-gold'
          : 'text-amber-200/80 hover:text-amber-400 hover:bg-amber-400/10'
      }`}
    >
      <Icon size={18} />
      <span className="font-cinzel text-sm">{label}</span>
    </button>
  );

  return (
    <div className="p-4 space-y-6">
      {/* Non-RP Section */}
      <div>
        <h3 className="text-amber-400 font-cinzel text-xs uppercase tracking-wider mb-3 px-2">
          Business Operations
        </h3>
        <div className="space-y-1">
          <SidebarItem icon={MessageCircle} label="General Chat" path="/chat/general" />
          <SidebarItem icon={Megaphone} label="Announcements" path="/announcements" />
          <SidebarItem icon={FileText} label="Posts" path="/posts" />
        </div>
      </div>

      {/* RP Section */}
      <div>
        <h3 className="text-amber-400 font-cinzel text-xs uppercase tracking-wider mb-3 px-2">
          Underworld Activities
        </h3>
        <div className="space-y-1">
          <SidebarItem icon={Hash} label="IC Chat" path="/rp/chat/ic" />
          <SidebarItem icon={Newspaper} label="Syndicate News" path="/rp/news" />
          <SidebarItem icon={Users} label="Social Feed" path="/rp/social" />
        </div>
      </div>

      {/* Admin Section */}
      {userProfile?.is_admin && (
        <div>
          <h3 className="text-amber-400 font-cinzel text-xs uppercase tracking-wider mb-3 px-2">
            Don's Orders
          </h3>
          <div className="space-y-1">
            <SidebarItem icon={Crown} label="Admin Panel" path="/admin" />
          </div>
        </div>
      )}
    </div>
  );
}
