import { useState } from 'react';
import { Upload, X, File, Image, Video } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  className?: string;
}

export default function FileUpload({ onFileSelect, selectedFile, className = '' }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file: File) => {
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    // Check file type
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/webm', 'video/quicktime',
      'application/pdf', 'text/plain', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('File type not supported');
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image size={16} />;
    } else if (file.type.startsWith('video/')) {
      return <Video size={16} />;
    } else {
      return <File size={16} />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (selectedFile) {
    return (
      <div className={`flex items-center space-x-2 bg-black/60 border border-amber-400/30 rounded-lg p-3 ${className}`}>
        <div className="text-amber-400">
          {getFileIcon(selectedFile)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-amber-200 font-cinzel text-sm truncate">{selectedFile.name}</p>
          <p className="text-amber-200/60 text-xs">{formatFileSize(selectedFile.size)}</p>
        </div>
        <button
          onClick={() => onFileSelect(null)}
          className="text-amber-200/60 hover:text-red-400 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`border-2 border-dashed ${
        isDragging ? 'border-amber-400' : 'border-amber-400/30'
      } rounded-lg p-4 text-center cursor-pointer hover:border-amber-400/60 transition-colors ${className}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,video/*,.pdf,.txt,.doc,.docx';
        input.onchange = (e) => {
          const target = e.target as HTMLInputElement;
          if (target.files && target.files.length > 0) {
            handleFileSelect(target.files[0]);
          }
        };
        input.click();
      }}
    >
      <div className="flex flex-col items-center space-y-2">
        <Upload className="text-amber-400/60" size={24} />
        <p className="text-amber-200/60 font-cinzel text-sm">
          {isDragging ? 'Drop file here' : 'Click or drag to upload'}
        </p>
        <p className="text-amber-200/40 font-cinzel text-xs">
          Images, videos, PDFs, docs (max 10MB)
        </p>
      </div>
    </div>
  );
}
