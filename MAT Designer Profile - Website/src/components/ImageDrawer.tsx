import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Upload, Image as ImageIcon } from 'lucide-react';

interface ImageDrawerProps {
  isOpen: boolean;
  projectTitle: string;
  onClose: () => void;
  onSubmit: (newSrc: string) => void;
}

export default function ImageDrawer({
  isOpen,
  projectTitle,
  onClose,
  onSubmit
}: ImageDrawerProps) {
  const [imgUrl, setImgUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [localBase64, setLocalBase64] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear inputs when opening/closing
  useEffect(() => {
    if (isOpen) {
      setImgUrl('');
      setFileName('');
      setLocalBase64('');
    }
  }, [isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setImgUrl(''); // Clear url input when uploading a file
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLocalBase64(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApply = () => {
    if (imgUrl.trim()) {
      onSubmit(imgUrl.trim());
    } else if (localBase64) {
      onSubmit(localBase64);
    } else {
      // Trigger a fallback warning or simply close
      alert("Please enter a URL or select an image file.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2500] flex items-center justify-center p-4">
          {/* Dark overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Slide-over Card */}
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            className="relative z-10 w-full max-w-md border border-[#2a2a32] bg-[#121216] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#2a2a32]">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-[2px] text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
                  COVER_PATCH // UPDATE
                </h2>
                {projectTitle && (
                  <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-1">
                    TARGET: ID_SQUARE // {projectTitle.toUpperCase()}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-1 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Option 1: URL */}
            <div className="mb-6">
              <label htmlFor="imgUrlVal" className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#22d3ee] mb-2 flex items-center gap-1.5">
                <Globe className="w-3 h-3 text-cyan-400" />
                // METHOD_01 // REMOTE_SOURCE_URL
              </label>
              <input
                id="imgUrlVal"
                type="text"
                value={imgUrl}
                onChange={(e) => {
                  setImgUrl(e.target.value);
                  if (e.target.value) {
                    setFileName('');
                    setLocalBase64('');
                  }
                }}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-[#1a1a22] border border-[#2a2a32] p-3 text-xs tracking-wide text-white placeholder-gray-600 focus:outline-none focus:focus:border-cyan-400 focus:shadow-[0_0_10px_rgba(34,211,238,0.2)] transition-all font-mono rounded-sm"
              />
            </div>

            {/* Separator Divider */}
            <div className="relative my-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#2a2a32]/60"></div>
              </div>
              <span className="relative bg-[#121216] px-3 text-[9px] font-mono uppercase tracking-widest text-gray-500">
                OR
              </span>
            </div>

            {/* Option 2: Upload */}
            <div className="mb-6">
              <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#22d3ee] mb-2 flex items-center gap-1.5">
                <Upload className="w-3 h-3 text-cyan-400" />
                // METHOD_02 // LOCAL_FILE_UPLOAD
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`group border-2 border-dashed p-6 text-center cursor-pointer transition-all rounded-sm ${
                  localBase64 
                    ? 'border-emerald-500/50 bg-emerald-500/[0.03]' 
                    : 'border-[#2a2a32] hover:border-cyan-400/50 bg-[#1a1a22]/50 hover:bg-[#1a1a22]'
                }`}
              >
                <input
                  type="file"
                  id="imgFileInput"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2">
                  <ImageIcon className={`w-6 h-6 ${localBase64 ? 'text-emerald-400' : 'text-gray-500 group-hover:text-cyan-400'}`} />
                  <span className={`text-[10px] font-mono uppercase font-bold tracking-widest ${localBase64 ? 'text-emerald-400' : 'text-gray-400 group-hover:text-white'}`}>
                    {fileName ? 'PATCH_FILE_LKG' : 'CHOOSE_COVER_IMAGE'}
                  </span>
                  <span className="text-[9px] text-gray-600 font-mono tracking-wide">
                    {fileName ? fileName : 'Supports PNG, JPG, WEBP, SVG'}
                  </span>
                </div>
              </div>
            </div>

            {/* Preview image slot */}
            {(imgUrl.trim() || localBase64) && (
              <div className="mb-6 border border-[#2a2a32] bg-[#0d0d11] p-2 flex justify-center rounded">
                <img
                  src={imgUrl.trim() || localBase64}
                  alt="Thumbnail Live Preview"
                  className="max-h-24 object-contain opacity-85"
                  onError={(e) => {
                    // Fail gracefully
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-[#2a2a32]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-[#2a2a32] hover:border-[#3a3a45] text-gray-400 hover:text-white text-[10px] font-mono font-bold uppercase tracking-widest transition-all cursor-pointer rounded-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={!imgUrl.trim() && !localBase64}
                className="px-5 py-2.5 bg-[#1e1e26] border border-[#2a2a32] hover:bg-cyan-500 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:border-[#2a2a32] text-cyan-400 hover:text-black hover:border-cyan-400 text-[10px] font-mono font-bold uppercase tracking-widest transition-all cursor-pointer rounded-sm"
              >
                Apply patch
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
