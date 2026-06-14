import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Folder, UploadCloud, Link as LinkIcon, Music, Film, Image as ImageIcon, ChevronDown, Loader2 } from 'lucide-react';
import { ProjectCategory, ProjectItem } from '../types';

// Client-side video frame capture helper
function captureVideoFrame(videoDataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = videoDataUrl;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    
    // Timeout backup so we don't hang indefinitely if browser refuses to load the video
    const timeoutTimer = setTimeout(() => {
      video.onerror = null;
      video.onseeked = null;
      video.onloadeddata = null;
      reject(new Error("Timeout loading video frame"));
    }, 4500);

    video.onloadeddata = () => {
      video.currentTime = 0.5; // Seek past start blackout frame
    };
    
    video.onseeked = () => {
      clearTimeout(timeoutTimer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 360;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumb = canvas.toDataURL('image/jpeg', 0.85);
          resolve(thumb);
        } else {
          reject(new Error('Canvas context could not be acquired'));
        }
      } catch (err) {
        reject(err);
      }
    };
    
    video.onerror = (e) => {
      clearTimeout(timeoutTimer);
      reject(new Error("Failed to load video source for thumbnail extraction"));
    };
  });
}

interface AddProjectDrawerProps {
  isOpen: boolean;
  preselectedCategory?: ProjectCategory;
  onClose: () => void;
  onSubmit: (newProject: Omit<ProjectItem, 'id'>) => void;
}

export default function AddProjectDrawer({
  isOpen,
  preselectedCategory,
  onClose,
  onSubmit
}: AddProjectDrawerProps) {
  const [title, setTitle] = useState('');
  const [subDescription, setSubDescription] = useState('');
  const [webUrl, setWebUrl] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('images');
  
  // File upload state variables
  const [dragOver, setDragOver] = useState(false);
  const [fileRawData, setFileRawData] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'images' | 'videos' | 'music' | null>(null);
  const [fileName, setFileName] = useState('');

  // Custom thumbnail states
  const [customThumb, setCustomThumb] = useState<string | null>(null);
  const [capturedFrame, setCapturedFrame] = useState<string | null>(null);
  const [videoFrameLoading, setVideoFrameLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  // Clear state when opened/closed
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setSubDescription('');
      setWebUrl('');
      setFileRawData(null);
      setFileType(null);
      setFileName('');
      setSelectedCategory(preselectedCategory || 'images');
      setCustomThumb(null);
      setCapturedFrame(null);
      setVideoFrameLoading(false);
    }
  }, [isOpen, preselectedCategory]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const processFile = (file: File) => {
    const originalName = file.name;
    setFileName(originalName);
    setWebUrl(''); // Reset web url

    let matchedType: 'images' | 'videos' | 'music' = 'images';
    if (file.type.startsWith('image/')) {
      matchedType = 'images';
    } else if (file.type.startsWith('video/')) {
      matchedType = 'videos';
    } else if (file.type.startsWith('audio/')) {
      matchedType = 'music';
    }

    // Auto-derive clean, capital title without file extension
    const baseName = originalName.replace(/\.[^/.]+$/, "");
    const cleanTitle = baseName
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    setTitle(cleanTitle);

    // Auto-derive final target category based on file type and preselected menu
    let finalCategory: ProjectCategory = preselectedCategory || matchedType;
    if (matchedType === 'music') {
      finalCategory = 'music';
    } else if (matchedType === 'videos') {
      finalCategory = 'videos';
    } else if (matchedType === 'images') {
      if (!['images', 'guitar', 'misc'].includes(finalCategory)) {
        finalCategory = 'images';
      }
    }
    setSelectedCategory(finalCategory);

    if (matchedType === 'videos') {
      setVideoFrameLoading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const vData = e.target.result as string;
          setFileRawData(vData);
          setFileType('videos');
          captureVideoFrame(vData)
            .then((frame) => {
              setCapturedFrame(frame);
              setVideoFrameLoading(false);
            })
            .catch((err) => {
              console.error("Frame capture failed:", err);
              // Fallback to random photo
              const videoKeywords = ['motion', 'cyberpunk', 'abstract', 'neon', 'lights', 'futuristic'];
              const kw = videoKeywords[Math.floor(Math.random() * videoKeywords.length)];
              setCapturedFrame(`https://images.unsplash.com/featured/800x600/?${kw}&sig=${Math.floor(Math.random() * 10000)}`);
              setVideoFrameLoading(false);
            });
        }
      };
      reader.readAsDataURL(file);
    } else if (matchedType === 'music') {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFileRawData(e.target.result as string);
          setFileType('music');
          // Pre-generate random music cover art frame
          const musicKeywords = ['synthesizer', 'sound', 'cassette', 'vinyl', 'instrument', 'ambient'];
          const kw = musicKeywords[Math.floor(Math.random() * musicKeywords.length)];
          setCapturedFrame(`https://images.unsplash.com/featured/800x600/?${kw}&sig=${Math.floor(Math.random() * 10000)}`);
        }
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setFileType('images');
          setFileRawData(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleThumbChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (el) => {
        if (el.target?.result) {
          setCustomThumb(el.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileRawData) {
      alert("Please upload a media file.");
      return;
    }

    let finalCategory: ProjectCategory = selectedCategory;
    let finalMediaSrc = fileRawData;
    let finalCoverThumb = '';

    if (['images', 'guitar', 'misc'].includes(finalCategory)) {
      finalCoverThumb = customThumb || fileRawData;
    } else {
      if (customThumb) {
        finalCoverThumb = customThumb;
      } else if (capturedFrame) {
        finalCoverThumb = capturedFrame;
      } else {
        const kwList = finalCategory === 'videos' 
          ? ['motion', 'cyberpunk', 'abstract', 'neon']
          : ['synthesizer', 'sound', 'cassette', 'ambient'];
        const kw = kwList[Math.floor(Math.random() * kwList.length)];
        finalCoverThumb = `https://images.unsplash.com/featured/800x600/?${kw}&sig=${Math.floor(Math.random() * 10000)}`;
      }
    }

    let resolvedSubtitle = subDescription.trim();
    if (!resolvedSubtitle) {
      if (finalCategory === 'images') resolvedSubtitle = 'Images / Graphic Layout';
      else if (finalCategory === 'videos') resolvedSubtitle = 'Videos / Visual Assets';
      else if (finalCategory === 'music') resolvedSubtitle = 'Music / Custom Track';
      else if (finalCategory === 'guitar') resolvedSubtitle = 'Images / Guitar Design';
      else resolvedSubtitle = 'Images / Miscellaneous';
    }

    onSubmit({
      category: finalCategory,
      title: title.trim() || 'Untitled Square',
      subtitle: resolvedSubtitle,
      src: finalCoverThumb,
      mediaSrc: finalMediaSrc
    });

    onClose();
  };

  // Icon visualizer helper
  const getDetectedIcon = () => {
    if (!fileType) return <UploadCloud className="w-8 h-8 text-gray-500" />;
    switch (fileType) {
      case 'images':
        return <ImageIcon className="w-8 h-8 text-green-400" />;
      case 'videos':
        return <Film className="w-8 h-8 text-blue-400" />;
      case 'music':
        return <Music className="w-8 h-8 text-amber-400" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2500] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            className="relative z-10 w-full max-w-md border border-[#2a2a32] bg-[#121216] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] rounded"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#2a2a32]">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-[2px] text-white flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                  NEW_SQUARE // REGISTER
                </h2>
                <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-1">Expanding the portfolio engine database</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
                aria-label="Close drawing panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Drag/Drop Box */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#22d3ee] mb-3 text-center">
                  UPLOAD NEW PORTFOLIO SQUARE SOURCE FILE
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group border-2 border-dashed p-10 text-center cursor-pointer transition-all rounded-sm ${
                    dragOver 
                      ? 'border-cyan-400 bg-cyan-400/[0.03]'
                      : fileRawData 
                        ? 'border-emerald-500/50 bg-emerald-500/[0.03]' 
                        : 'border-[#2a2a32] hover:border-cyan-400/50 bg-[#1a1a22]/50'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,video/*,audio/*"
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className="mb-2 p-3 bg-[#121216]/80 rounded-full border border-white/[0.03] shadow-inner">{getDetectedIcon()}</div>
                    <span className={`text-[11px] font-mono uppercase font-bold tracking-widest ${fileRawData ? 'text-emerald-400' : 'text-gray-400 group-hover:text-cyan-400'}`}>
                      {fileRawData ? 'FILE_PROCESSED_SUCCESS' : 'CHOOSE_OR_DROP_ANY_MEDIA'}
                    </span>
                    <span className="text-[9px] text-gray-500 font-mono tracking-wide max-w-xs leading-relaxed">
                      {fileName ? `File: "${fileName}"` : 'Supports Images, Audio Synth files, and Motion loops'}
                    </span>
                  </div>
                </div>
              </div>

              {/* OPTIONAL CUSTOM COVER OVERRIDE BLOCK */}
              {fileRawData && (selectedCategory === 'videos' || selectedCategory === 'music') && (
                <div className="p-4 border border-[#2a2a32] bg-[#1a1a23]/40 space-y-3.5 rounded-sm animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Thumbnail Settings
                    </span>
                    <span className="text-[8px] font-mono text-gray-500 uppercase">// OPTIONAL_OVERRIDE</span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Thumbnail preview */}
                    <div className="relative w-20 h-16 bg-black border border-[#2a2a32] overflow-hidden rounded flex items-center justify-center shrink-0">
                      {videoFrameLoading ? (
                        <div className="flex flex-col items-center justify-center gap-1 text-[8px] font-mono text-gray-500">
                          <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                          <span>EXTRACTING...</span>
                        </div>
                      ) : customThumb ? (
                        <img src={customThumb} alt="Custom Cover" className="w-full h-full object-cover" />
                      ) : capturedFrame ? (
                        <img src={capturedFrame} alt="Auto Cover" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-[8px] font-mono text-gray-500 uppercase">NO COVER</div>
                      )}

                      {customThumb && (
                        <button 
                          type="button" 
                          onClick={() => setCustomThumb(null)}
                          className="absolute top-0 right-0 bg-red-600 hover:bg-red-700 p-0.5 text-white transition-colors"
                          title="Remove custom thumbnail"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Description & upload triggers */}
                    <div className="space-y-1.5 flex-1">
                      <p className="text-[9px] font-mono text-gray-400 leading-normal">
                        {selectedCategory === 'videos' 
                          ? (videoFrameLoading ? 'Attempting to extract video frame as cover thumbnail' : 'Extracted video frame. Upload a custom cover to override.')
                          : 'Generated random appropriate visual cover. Upload a custom cover to override.'
                        }
                      </p>
                      
                      <button
                        type="button"
                        onClick={() => thumbInputRef.current?.click()}
                        className="px-2.5 py-1 bg-[#1e1e26] hover:bg-cyan-500 hover:text-black border border-[#2a2a32] hover:border-cyan-400 text-cyan-400 text-[8px] font-mono uppercase font-bold tracking-wider rounded-sm transition-all"
                      >
                        Upload custom thumbnail
                      </button>
                      
                      <input 
                        type="file"
                        ref={thumbInputRef}
                        onChange={handleThumbChange}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* DETECTED META-INFO PREVIEW */}
              {fileRawData && (
                <div className="border border-[#2a2a32] bg-[#0d0d11] p-4 rounded-sm font-mono text-[10px] space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-[#2a2a32]/60 pb-1.5 text-gray-500">
                    <span>PROPERTY</span>
                    <span>METADATA_VALUE</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#22d3ee]">// DETECTED_TITLE:</span>
                    <span className="text-white font-bold">{title}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#22d3ee]">// DEST_CATEGORY:</span>
                    <span className="text-white font-bold uppercase">{selectedCategory}</span>
                  </div>
                  {/* Miniature Image Thumb if it is an image */}
                  {fileType === 'images' && (
                    <div className="mt-3 flex justify-center border-t border-[#2a2a32]/30 pt-3">
                      <img src={fileRawData} alt="Thumb" className="max-h-20 object-contain rounded border border-[#2a2a32]" />
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-[#2a2a32]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-[#2a2a32] hover:border-gray-500 text-gray-400 hover:text-white text-[10px] font-mono font-bold uppercase tracking-widest transition-all cursor-pointer rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!fileRawData}
                  className="px-5 py-2.5 bg-[#1e1e26] border border-[#2a2a32] hover:bg-cyan-500 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:border-[#2a2a32] text-cyan-400 hover:text-black hover:border-cyan-400 text-[10px] font-mono font-bold uppercase tracking-widest transition-all cursor-pointer rounded-sm"
                >
                  Compile Square
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
