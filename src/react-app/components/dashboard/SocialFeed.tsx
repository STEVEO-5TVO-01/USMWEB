import { useState, useEffect } from 'react';
import { Users, Plus, Heart, MessageCircle, Share, Camera, Clock, Paperclip } from 'lucide-react';
import FileUpload from '../FileUpload';

interface SocialPost {
  id: number;
  content: string;
  author_user_id: string;
  rp_name?: string;
  created_at: string;
  type?: 'text' | 'image' | 'video';
  file_url?: string;
  file_name?: string;
  file_type?: string;
}

export default function SocialFeed() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts?rp=true');
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim() && !selectedFile) return;

    try {
      let fileUrl = '';
      let fileName = '';
      let fileType = '';

      // Upload file if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          fileUrl = uploadData.url;
          fileName = uploadData.fileName;
          fileType = uploadData.fileType;
        } else {
          console.error('File upload failed');
          return;
        }
      }

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: newContent, 
          isRp: true,
          fileUrl,
          fileName,
          fileType
        }),
      });

      if (response.ok) {
        setNewContent('');
        setSelectedFile(null);
        setShowCreateForm(false);
        fetchPosts();
      }
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getDisplayName = (post: SocialPost) => {
    return post.rp_name || 'Anonymous Member';
  };

  const SocialPostComponent = ({ post }: { post: SocialPost }) => (
    <div className="bg-black/60 border border-amber-400/30 rounded-lg shadow-gold hover:shadow-gold-lg transition-all duration-200">
      {/* Post Header */}
      <div className="p-4 flex items-start space-x-3">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center shadow-gold flex-shrink-0">
          <span className="text-black font-bold">
            {getDisplayName(post).charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="font-cinzel font-bold text-amber-400">
              {getDisplayName(post)}
            </span>
            <div className="flex items-center space-x-1 text-amber-200/40 text-sm">
              <Clock size={14} />
              <span>{formatTimeAgo(post.created_at)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-4">
        <p className="text-amber-200 font-cinzel leading-relaxed">
          {post.content}
        </p>
        {post.file_url && (
          <div className="mt-3">
            {post.file_type?.startsWith('image/') ? (
              <img 
                src={post.file_url} 
                alt={post.file_name}
                className="w-full rounded-lg border border-amber-400/30 shadow-gold"
              />
            ) : post.file_type?.startsWith('video/') ? (
              <video 
                src={post.file_url}
                controls
                className="w-full rounded-lg border border-amber-400/30 shadow-gold"
              />
            ) : (
              <a 
                href={post.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-400 px-3 py-2 rounded-lg hover:bg-amber-400/30 transition-colors"
              >
                <Paperclip size={16} />
                <span className="font-cinzel text-sm">{post.file_name}</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="px-4 pb-4 flex items-center space-x-6 border-t border-amber-400/20 pt-3">
        <button className="flex items-center space-x-2 text-amber-200/60 hover:text-red-400 transition-colors">
          <Heart size={18} />
          <span className="font-cinzel text-sm">Like</span>
        </button>
        <button className="flex items-center space-x-2 text-amber-200/60 hover:text-amber-400 transition-colors">
          <MessageCircle size={18} />
          <span className="font-cinzel text-sm">Comment</span>
        </button>
        <button className="flex items-center space-x-2 text-amber-200/60 hover:text-amber-400 transition-colors">
          <Share size={18} />
          <span className="font-cinzel text-sm">Share</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-amber-400/30 bg-black/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="text-amber-400" size={20} />
            <h2 className="text-xl font-cinzel text-amber-400">
              Social Feed
            </h2>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black px-4 py-2 rounded-lg font-cinzel transition-all duration-200"
          >
            <Plus size={16} />
            <span>New Post</span>
          </button>
        </div>
        <p className="text-amber-200/60 text-sm font-cinzel mt-1">
          Share moments from your character's life
        </p>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-amber-200/60 font-cinzel">
              No posts yet. Share the first moment from your character's world.
            </p>
          </div>
        ) : (
          <div className="space-y-6 max-w-2xl mx-auto">
            {posts.map((post) => (
              <SocialPostComponent key={post.id} post={post} />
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
              Share a Moment
            </h3>
            
            <form onSubmit={createPost} className="space-y-4">
              <div>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={4}
                  className="w-full bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
                  placeholder="What's happening in your character's world?"
                />
              </div>
              
              <div>
                <label className="block text-amber-200 font-cinzel mb-2">Attachment</label>
                <FileUpload 
                  onFileSelect={setSelectedFile}
                  selectedFile={selectedFile}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="flex items-center space-x-1 text-amber-200/60 hover:text-amber-400 transition-colors p-2 rounded-lg hover:bg-amber-400/10"
                  >
                    <Camera size={18} />
                    <span className="font-cinzel text-sm">Clear</span>
                  </button>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={!newContent.trim() && !selectedFile}
                    className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-amber-600/50 disabled:to-amber-500/50 text-black font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel disabled:cursor-not-allowed"
                  >
                    Share
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewContent('');
                      setSelectedFile(null);
                    }}
                    className="bg-transparent border border-amber-400/50 text-amber-400 hover:bg-amber-400/10 font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
