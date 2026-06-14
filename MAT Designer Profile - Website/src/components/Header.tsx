import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronDown, Award } from 'lucide-react';
import { ProjectCategory } from '../types';

interface HeaderProps {
  currentCategory: string;
  onFilterChange: (category: string) => void;
}

export default function Header({
  currentCategory,
  onFilterChange
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  
  const [isImagesHovered, setIsImagesHovered] = useState(false);
  const [isVideosHovered, setIsVideosHovered] = useState(false);
  const [isMusicHovered, setIsMusicHovered] = useState(false);

  const [imagesTimeout, setImagesTimeout] = useState<NodeJS.Timeout | null>(null);
  const [videosTimeout, setVideosTimeout] = useState<NodeJS.Timeout | null>(null);
  const [musicTimeout, setMusicTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleImagesEnter = () => {
    if (imagesTimeout) clearTimeout(imagesTimeout);
    setIsImagesHovered(true);
  };
  const handleImagesLeave = () => {
    const timer = setTimeout(() => {
      setIsImagesHovered(false);
    }, 250); // 250ms buffer keeping it open during motion
    setImagesTimeout(timer);
  };

  const handleVideosEnter = () => {
    if (videosTimeout) clearTimeout(videosTimeout);
    setIsVideosHovered(true);
  };
  const handleVideosLeave = () => {
    const timer = setTimeout(() => {
      setIsVideosHovered(false);
    }, 250);
    setVideosTimeout(timer);
  };

  const handleMusicEnter = () => {
    if (musicTimeout) clearTimeout(musicTimeout);
    setIsMusicHovered(true);
  };
  const handleMusicLeave = () => {
    const timer = setTimeout(() => {
      setIsMusicHovered(false);
    }, 250);
    setMusicTimeout(timer);
  };

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (imagesTimeout) clearTimeout(imagesTimeout);
      if (videosTimeout) clearTimeout(videosTimeout);
      if (musicTimeout) clearTimeout(musicTimeout);
    };
  }, [imagesTimeout, videosTimeout, musicTimeout]);

  // Scroll listener to toggle minimal mode
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCategorySelect = (category: string) => {
    onFilterChange(category);
    setIsMobileOpen(false);
  };

  const isImagesActive = ['images', 'guitar', 'misc'].includes(currentCategory);
  const isVideosActive = currentCategory === 'videos';
  const isMusicActive = currentCategory === 'music';

  return (
    <header 
      className={`fixed top-0 left-0 w-full z-[1000] border-b border-[#2a2a32] bg-[#121216]/95 backdrop-blur-md transition-all duration-300 ${
        isScrolled 
          ? 'py-3' 
          : 'py-5'
      }`}
    >
      <div className="flex justify-between items-center px-6 md:px-12">
        {/* BRANDING LOGO */}
        <div 
          className="logo-container cursor-pointer select-none transition-all duration-300" 
          onClick={() => handleCategorySelect('all')}
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
            <span className="text-xl md:text-2xl font-bold tracking-[0.2em] font-sans text-white uppercase hover:text-cyan-400 transition-colors">
              Mark Truax
            </span>
            <span className="text-xs md:text-sm font-sans tracking-wider text-blue-400 font-medium">
              Designer Portfolio
            </span>
          </div>
        </div>

        {/* MOBILE CONTROLLER HAMBURGER BUTTON */}
        <button 
          className="menu-toggle md:hidden p-2 text-white hover:text-cyan-400 transition-colors z-[1010] cursor-pointer"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle Navigation menu"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* DESKTOP & MOBILE NAVIGATION RAIL */}
        <nav 
          className={`fixed top-0 md:relative h-screen md:h-auto w-[75vw] md:w-auto bg-[#0d0d11] md:bg-transparent border-l border-[#2a2a32] md:border-none flex items-center justify-center transition-all duration-300 z-[1005] ${
            isMobileOpen ? 'right-0' : '-right-full md:right-0'
          }`}
        >
          <ul className="flex flex-col md:flex-row list-none gap-6 md:gap-8 items-center font-sans">
            
            {/* FEATURED / ALL */}
            <li>
               <button
                onClick={() => handleCategorySelect('all')}
                className={`text-[16.5px] font-bold tracking-[3px] uppercase pb-1 border-b-2 cursor-pointer transition-all ${
                  currentCategory === 'all' 
                    ? 'border-blue-400 text-blue-400 shadow-[0_4px_10px_rgba(96,165,250,0.2)]' 
                    : 'border-transparent text-blue-400/50 hover:text-blue-300'
                }`}
              >
                Featured
              </button>
            </li>

            {/* DYNAMIC IMAGES DROPDOWN CONTAINER */}
            <li 
              className="relative"
              onMouseEnter={handleImagesEnter}
              onMouseLeave={handleImagesLeave}
            >
              <button
                onClick={() => handleCategorySelect('images')}
                className={`text-[16.5px] font-bold tracking-[3px] uppercase pb-1 border-b-2 cursor-pointer transition-all flex items-center gap-1.5 ${
                  isImagesActive 
                    ? 'border-blue-400 text-blue-400 shadow-[0_4px_10px_rgba(96,165,250,0.2)]' 
                    : 'border-transparent text-blue-400/50 hover:text-blue-300'
                }`}
              >
                Images
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isImagesHovered ? 'rotate-180' : 'rotate-0'}`} />
              </button>

              {/* NESTED SUBMENU ITEMS */}
              <ul 
                className={`md:absolute md:top-full md:left-1/2 md:-translate-x-1/2 bg-[#121216]/95 backdrop-blur-md border border-[#2a2a32] p-1.5 list-none flex flex-col gap-0.5 w-48 shadow-2xl transition-all duration-200 rounded z-50 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 ${
                  isImagesHovered 
                    ? 'opacity-100 visible translate-y-2' 
                    : 'opacity-0 invisible translate-y-3 pointer-events-none md:flex hidden'
                }`}
              >
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('images')}
                    className={`w-full text-center px-4 py-2 text-[15px] font-bold tracking-widest uppercase transition-colors rounded ${
                      currentCategory === 'images' ? 'bg-[#1e1e26] text-blue-400' : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                    }`}
                  >
                    All Images
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('guitar')}
                    className={`w-full text-center px-4 py-2 text-[15px] font-bold tracking-widest uppercase transition-colors rounded ${
                      currentCategory === 'guitar' ? 'bg-[#1e1e26] text-blue-400' : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                    }`}
                  >
                    Guitar
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('misc')}
                    className={`w-full text-center px-4 py-2 text-[15px] font-bold tracking-widest uppercase transition-colors rounded ${
                      currentCategory === 'misc' ? 'bg-[#1e1e26] text-blue-400' : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                    }`}
                  >
                    Misc
                  </button>
                </li>
              </ul>
            </li>

            {/* VIDEOS */}
            <li 
              className="relative"
              onMouseEnter={handleVideosEnter}
              onMouseLeave={handleVideosLeave}
            >
              <button
                onClick={() => handleCategorySelect('videos')}
                className={`text-[16.5px] font-bold tracking-[3px] uppercase pb-1 border-b-2 cursor-pointer transition-all flex items-center gap-1.5 ${
                  isVideosActive 
                    ? 'border-blue-400 text-blue-400 shadow-[0_4px_10px_rgba(96,165,250,0.2)]' 
                    : 'border-transparent text-blue-400/50 hover:text-blue-300'
                }`}
              >
                Videos
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isVideosHovered ? 'rotate-180' : 'rotate-0'}`} />
              </button>

              {/* NESTED SUBMENU ITEMS */}
              <ul 
                className={`md:absolute md:top-full md:left-1/2 md:-translate-x-1/2 bg-[#121216]/95 backdrop-blur-md border border-[#2a2a32] p-1.5 list-none flex flex-col gap-0.5 w-48 shadow-2xl transition-all duration-200 rounded z-50 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 ${
                  isVideosHovered 
                    ? 'opacity-100 visible translate-y-2' 
                    : 'opacity-0 invisible translate-y-3 pointer-events-none md:flex hidden'
                }`}
              >
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('videos')}
                    className={`w-full text-center px-4 py-2 text-[15px] font-bold tracking-widest uppercase transition-colors rounded ${
                      currentCategory === 'videos' ? 'bg-[#1e1e26] text-blue-400' : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                    }`}
                  >
                    All Videos
                  </button>
                </li>
              </ul>
            </li>

            {/* MUSIC */}
            <li 
              className="relative"
              onMouseEnter={handleMusicEnter}
              onMouseLeave={handleMusicLeave}
            >
              <button
                onClick={() => handleCategorySelect('music')}
                className={`text-[16.5px] font-bold tracking-[3px] uppercase pb-1 border-b-2 cursor-pointer transition-all flex items-center gap-1.5 ${
                  isMusicActive 
                    ? 'border-blue-400 text-blue-400 shadow-[0_4px_10px_rgba(96,165,250,0.2)]' 
                    : 'border-transparent text-blue-400/50 hover:text-blue-300'
                }`}
              >
                Music
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMusicHovered ? 'rotate-180' : 'rotate-0'}`} />
              </button>

              {/* NESTED SUBMENU ITEMS */}
              <ul 
                className={`md:absolute md:top-full md:left-1/2 md:-translate-x-1/2 bg-[#121216]/95 backdrop-blur-md border border-[#2a2a32] p-1.5 list-none flex flex-col gap-0.5 w-48 shadow-2xl transition-all duration-200 rounded z-50 before:content-[''] before:absolute before:-top-4 before:left-0 before:right-0 before:h-4 ${
                  isMusicHovered 
                    ? 'opacity-100 visible translate-y-2' 
                    : 'opacity-0 invisible translate-y-3 pointer-events-none md:flex hidden'
                }`}
              >
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('music')}
                    className={`w-full text-center px-4 py-2 text-[15px] font-bold tracking-widest uppercase transition-colors rounded ${
                      currentCategory === 'music' ? 'bg-[#1e1e26] text-blue-400' : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                    }`}
                  >
                    All Music
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
