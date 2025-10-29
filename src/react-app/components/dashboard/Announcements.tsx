import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { Megaphone, Plus, Calendar } from 'lucide-react';

interface AnnouncementsProps {
  isRp?: boolean;
}

interface Announcement {
  id: number;
  title: string;
  content: string;
  author_user_id: string;
  rp_name?: string;
  created_at: string;
}

export default function Announcements({ isRp = false }: AnnouncementsProps) {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const userProfile = (user as any)?.profile;

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch('/api/announcements');
      if (response.ok) {
        const data = await response.json();
        setAnnouncements(data);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });

      if (response.ok) {
        setNewTitle('');
        setNewContent('');
        setShowCreateForm(false);
        fetchAnnouncements();
      }
    } catch (error) {
      console.error('Error creating announcement:', error);
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString([], {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-amber-400/30 bg-black/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Megaphone className="text-amber-400" size={20} />
            <h2 className="text-xl font-cinzel text-amber-400">
              {isRp ? 'Syndicate News' : 'Announcements'}
            </h2>
          </div>
          {userProfile?.is_admin && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black px-4 py-2 rounded-lg font-cinzel transition-all duration-200"
            >
              <Plus size={16} />
              <span>New Announcement</span>
            </button>
          )}
        </div>
        <p className="text-amber-200/60 text-sm font-cinzel mt-1">
          {isRp ? 'Official syndicate communications and updates' : 'Important updates and information'}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full"></div>
          </div>
        ) : announcements.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-amber-200/60 font-cinzel">
              No announcements yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="bg-black/60 border border-amber-400/30 rounded-lg p-6 shadow-gold"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-playfair-display font-bold text-amber-400">
                    {announcement.title}
                  </h3>
                  <div className="flex items-center space-x-2 text-amber-200/60 text-sm">
                    <Calendar size={16} />
                    <span className="font-cinzel">{formatDate(announcement.created_at)}</span>
                  </div>
                </div>
                <p className="text-amber-200 font-cinzel leading-relaxed mb-4">
                  {announcement.content}
                </p>
                <div className="text-amber-200/60 text-sm font-cinzel">
                  — {announcement.rp_name || 'Administration'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowCreateForm(false)}
          />
          
          <div className="relative bg-black border-2 border-amber-400/50 rounded-lg p-6 shadow-gold-lg max-w-2xl w-full mx-4">
            <h3 className="text-2xl font-playfair-display font-bold text-amber-400 mb-6">
              Create New Announcement
            </h3>
            
            <form onSubmit={createAnnouncement} className="space-y-4">
              <div>
                <label className="block text-amber-200 font-cinzel mb-2">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
                  placeholder="Announcement title..."
                />
              </div>
              
              <div>
                <label className="block text-amber-200 font-cinzel mb-2">Content</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={4}
                  className="w-full bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
                  placeholder="Announcement content..."
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={!newTitle.trim() || !newContent.trim()}
                  className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-amber-600/50 disabled:to-amber-500/50 text-black font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel disabled:cursor-not-allowed"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-transparent border border-amber-400/50 text-amber-400 hover:bg-amber-400/10 font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
