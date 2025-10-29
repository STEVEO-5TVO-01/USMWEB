import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router';
import { Send, Hash, Paperclip } from 'lucide-react';
import FileUpload from '../FileUpload';

interface ChatProps {
  isRp?: boolean;
}

interface ChatMessage {
  id: number;
  content: string;
  author_user_id: string;
  rp_name?: string;
  created_at: string;
  file_url?: string;
  file_name?: string;
  file_type?: string;
}

export default function Chat({ isRp = false }: ChatProps) {
  const { channel } = useParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const channelName = channel || 'general';
  const actualChannel = isRp ? `rp-${channelName}` : channelName;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchMessages();
  }, [actualChannel]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/chat/${actualChannel}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedFile) return;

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

      const response = await fetch(`/api/chat/${actualChannel}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: newMessage || (selectedFile ? `Shared ${selectedFile.name}` : ''),
          fileUrl,
          fileName,
          fileType
        }),
      });

      if (response.ok) {
        setNewMessage('');
        setSelectedFile(null);
        setShowFileUpload(false);
        fetchMessages();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getDisplayName = (message: ChatMessage) => {
    return message.rp_name || 'Member';
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-amber-400/30 bg-black/50">
        <div className="flex items-center space-x-2">
          <Hash className="text-amber-400" size={20} />
          <h2 className="text-xl font-cinzel text-amber-400 capitalize">
            {isRp ? `IC ${channelName}` : channelName}
          </h2>
        </div>
        <p className="text-amber-200/60 text-sm font-cinzel mt-1">
          {isRp ? 'In-character communications only' : 'General syndicate communications'}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-amber-200/60 font-cinzel">
              No messages yet. Start the conversation.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="group">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center shadow-gold">
                  <span className="text-black font-bold text-sm">
                    {getDisplayName(message).charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-cinzel font-bold text-amber-400">
                      {getDisplayName(message)}
                    </span>
                    <span className="text-amber-200/40 text-xs">
                      {formatTime(message.created_at)}
                    </span>
                  </div>
                  <p className="text-amber-200 font-cinzel leading-relaxed">
                    {message.content}
                  </p>
                  {message.file_url && (
                    <div className="mt-2">
                      {message.file_type?.startsWith('image/') ? (
                        <img 
                          src={message.file_url} 
                          alt={message.file_name}
                          className="max-w-xs rounded-lg border border-amber-400/30 shadow-gold"
                        />
                      ) : message.file_type?.startsWith('video/') ? (
                        <video 
                          src={message.file_url}
                          controls
                          className="max-w-xs rounded-lg border border-amber-400/30 shadow-gold"
                        />
                      ) : (
                        <a 
                          href={message.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-400 px-3 py-2 rounded-lg hover:bg-amber-400/30 transition-colors"
                        >
                          <Paperclip size={16} />
                          <span className="font-cinzel text-sm">{message.file_name}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={sendMessage} className="p-4 border-t border-amber-400/30 bg-black/50">
        {showFileUpload && (
          <div className="mb-3">
            <FileUpload 
              onFileSelect={setSelectedFile}
              selectedFile={selectedFile}
            />
          </div>
        )}
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setShowFileUpload(!showFileUpload)}
            className={`p-2 rounded-lg transition-all duration-200 ${
              showFileUpload 
                ? 'bg-amber-400/20 text-amber-400' 
                : 'text-amber-200/60 hover:text-amber-400 hover:bg-amber-400/10'
            }`}
          >
            <Paperclip size={20} />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Message ${isRp ? 'IC' : ''} #${channelName}...`}
            className="flex-1 bg-black/80 border border-amber-400/30 rounded-lg px-4 py-2 text-amber-200 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 font-cinzel"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() && !selectedFile}
            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-amber-600/50 disabled:to-amber-500/50 text-black p-2 rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}
