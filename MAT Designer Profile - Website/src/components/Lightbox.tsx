import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Pause, Volume2, PlayCircle, Loader2 } from 'lucide-react';
import { ProjectItem } from '../types';

interface LightboxProps {
  isOpen: boolean;
  project: ProjectItem | null;
  onClose: () => void;
}

export default function Lightbox({
  isOpen,
  project,
  onClose
}: LightboxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Reset media player state each time lightbox opens/closes or project changes
  useEffect(() => {
    setIsPlaying(false);
    setDuration(0);
    setCurrentTime(0);
    setIsLoading(true);
  }, [isOpen, project]);

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(err => console.error(err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => console.error(err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatAudioTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Prevent background scroll when lightbox is active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!project) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          {/* Immersive deep carbon backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#040404]/98 backdrop-blur-xl"
          />

          {/* Close trigger button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-white transition-all text-xl cursor-pointer z-50 p-2"
            aria-label="Close Lightbox"
          >
            <X className="w-8 h-8" />
          </button>

          {/* Media Content Wrapper */}
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
            className="relative z-10 w-full max-w-5xl max-h-[85vh] flex items-center justify-center"
          >
            {/* 1. VIDEOS ELEMENT */}
            {project.category === 'videos' && (
              <div className="w-full relative group">
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
                <video
                  ref={videoRef}
                  src={project.mediaSrc}
                  className="w-full max-h-[75vh] object-contain shadow-2xl bg-black outline-none"
                  controls
                  playsInline
                  autoPlay
                  onLoadStart={() => setIsLoading(true)}
                  onCanPlay={() => {
                    setIsLoading(false);
                    setIsPlaying(true);
                  }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
              </div>
            )}

            {/* 2. AUDIO MUSIC ELEMENT */}
            {project.category === 'music' && (
              <div className="w-full max-w-md bg-[#121216] border border-[#2a2a32] p-10 text-center shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col items-center rounded-sm">
                
                {/* Custom Disc/Cover design */}
                <div className="relative w-44 h-44 mb-8">
                  {/* Rotating sleeve placeholder */}
                  <div className={`absolute inset-0 border border-[#2a2a32] bg-gradient-to-br from-neutral-900 to-black rounded overflow-hidden flex items-center justify-center transition-transform duration-1000 ${isPlaying ? 'rotate-12 scale-98' : ''}`}>
                    <img 
                      src={project.src} 
                      alt="" 
                      className="absolute inset-0 w-full h-full object-cover opacity-25 filter grayscale"
                    />
                    
                    {/* Pulsing visual waves in cyan flavor */}
                    <div className="flex items-end gap-1.5 h-12 z-10">
                      <span className={`w-1 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all ${isPlaying ? 'animate-[bounceWave_1.2s_infinite_ease-in-out_alternate_0.1s]' : 'h-3'}`} />
                      <span className={`w-1 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all ${isPlaying ? 'animate-[bounceWave_1.2s_infinite_ease-in-out_alternate_0.3s]' : 'h-6'}`} />
                      <span className={`w-1 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all ${isPlaying ? 'animate-[bounceWave_1.2s_infinite_ease-in-out_alternate_0.5s]' : 'h-8'}`} />
                      <span className={`w-1 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all ${isPlaying ? 'animate-[bounceWave_1.2s_infinite_ease-in-out_alternate_0.2s]' : 'h-4'}`} />
                    </div>
                  </div>

                  {/* Tiny record center hole decorative dot */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black border border-[#2a2a32] flex items-center justify-center z-20">
                    <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  </div>
                </div>

                {/* Track Details */}
                <h3 className="text-sm font-mono font-bold uppercase tracking-[2px] text-white my-1 px-4 truncate max-w-full">
                  {project.title}
                </h3>
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-8">
                  // {project.subtitle}
                </p>

                {/* Hidden Audio element & custom interface */}
                <audio
                  ref={audioRef}
                  src={project.mediaSrc}
                  className="hidden"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onLoadedMetadata={(e) => {
                    setDuration(e.currentTarget.duration);
                    setIsLoading(false);
                  }}
                  onTimeUpdate={(e) => {
                    setCurrentTime(e.currentTarget.currentTime);
                  }}
                  onEnded={() => {
                    setIsPlaying(false);
                    setCurrentTime(0);
                  }}
                  autoPlay
                />

                {/* Time slider */}
                <div className="w-full flex items-center justify-between gap-3 mb-6 text-[9px] font-mono tracking-wider text-gray-400">
                  <span>{formatAudioTime(currentTime)}</span>
                  <div className="flex-1 bg-neutral-800 h-1 relative overflow-hidden group cursor-pointer rounded-sm" onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const percent = (e.clientX - rect.left) / rect.width;
                    if (audioRef.current) {
                      audioRef.current.currentTime = percent * duration;
                    }
                  }}>
                    <div 
                      className="bg-cyan-400 h-full absolute left-0 top-0 transition-all duration-75 shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                      style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                    />
                  </div>
                  <span>{formatAudioTime(duration)}</span>
                </div>

                {/* Master Player Controls bar */}
                <div className="flex items-center gap-6">
                  <button 
                    onClick={toggleAudioPlayback}
                    className="w-12 h-12 bg-[#1e1e26] text-cyan-400 border border-[#22d3ee]/30 hover:bg-cyan-500 hover:text-black hover:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.4)] flex items-center justify-center transition-all cursor-pointer shadow-lg rounded-full"
                    aria-label={isPlaying ? "Pause music" : "Play music"}
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 translate-x-0.5 fill-current" />}
                  </button>
                </div>
              </div>
            )}

            {/* 3. IMAGES / GUITARS / MISCELLANEOUS ELEMENT */}
            {project.category !== 'videos' && project.category !== 'music' && (
              <div className="relative group max-h-[85vh] flex items-center justify-center">
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                  </div>
                )}
                <img
                  src={project.mediaSrc || project.src}
                  alt={project.title}
                  className="max-h-[80vh] max-w-full object-contain shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-[#2a2a32] selection:bg-transparent rounded-sm"
                  onLoad={() => setIsLoading(false)}
                />
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
