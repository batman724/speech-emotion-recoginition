import { Upload } from 'lucide-react';
import { useRef } from 'react';

interface AudioUploaderProps {
  onFileSelected: (file: File) => void;
}

export function AudioUploader({ onFileSelected }: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('audio/')) {
        onFileSelected(file);
      } else {
        alert('Please select a valid audio file');
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={handleClick}
        className="flex items-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all transform hover:scale-105 shadow-lg"
      >
        <Upload className="w-5 h-5" />
        <span>Upload Audio File</span>
      </button>
      <p className="mt-2 text-sm text-gray-500">Supported formats: MP3, WAV, OGG, WEBM</p>
    </div>
  );
}
