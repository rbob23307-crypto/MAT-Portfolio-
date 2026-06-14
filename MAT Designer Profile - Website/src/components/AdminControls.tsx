import React from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { ProjectCategory } from '../types';

interface AdminControlsProps {
  onAddSquareClick: (category: ProjectCategory) => void;
  onResetClick: () => void;
}

export default function AdminControls({
  onAddSquareClick,
  onResetClick
}: AdminControlsProps) {
  return (
    <div className="py-12 px-6 md:px-12 bg-[#0d0d11] border-t border-[#2a2a32] font-sans">
      {/* Footer Administration Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 w-full">
        
        {/* Row of Add Buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-center lg:justify-start">
          <button
            onClick={() => onAddSquareClick('images')}
            className="bg-[#1e1e26] hover:bg-cyan-500 text-cyan-400 hover:text-[#0b0b0b] py-2 px-4 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center gap-1.5 border border-[#22d3ee]/20 hover:border-cyan-400 rounded-sm"
          >
            <Plus className="w-3 h-3 stroke-[3px]" />
            Add Image
          </button>
          
          <button
            onClick={() => onAddSquareClick('guitar')}
            className="bg-[#1e1e26] hover:bg-cyan-500 text-cyan-400 hover:text-[#0b0b0b] py-2 px-4 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center gap-1.5 border border-[#22d3ee]/20 hover:border-cyan-400 rounded-sm"
          >
            <Plus className="w-3 h-3 stroke-[3px]" />
            Add Guitar
          </button>

          <button
            onClick={() => onAddSquareClick('misc')}
            className="bg-[#1e1e26] hover:bg-cyan-500 text-cyan-400 hover:text-[#0b0b0b] py-2 px-4 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center gap-1.5 border border-[#22d3ee]/20 hover:border-cyan-400 rounded-sm"
          >
            <Plus className="w-3 h-3 stroke-[3px]" />
            Add Misc
          </button>

          <button
            onClick={() => onAddSquareClick('videos')}
            className="bg-[#1e1e26] hover:bg-cyan-500 text-cyan-400 hover:text-[#0b0b0b] py-2 px-4 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center gap-1.5 border border-[#22d3ee]/20 hover:border-cyan-400 rounded-sm"
          >
            <Plus className="w-3 h-3 stroke-[3px]" />
            Add Video
          </button>

          <button
            onClick={() => onAddSquareClick('music')}
            className="bg-[#1e1e26] hover:bg-cyan-500 text-cyan-400 hover:text-[#0b0b0b] py-2 px-4 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center gap-1.5 border border-[#22d3ee]/20 hover:border-cyan-400 rounded-sm"
          >
            <Plus className="w-3 h-3 stroke-[3px]" />
            Add Music
          </button>
        </div>

        {/* Reset parameters action button */}
        <button
          onClick={onResetClick}
          className="w-full sm:w-auto bg-transparent text-red-400 hover:bg-red-500 hover:text-white border border-red-500/20 hover:border-red-500 py-2 px-5 text-[9px] uppercase font-bold font-mono tracking-[1.5px] transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 rounded-sm shrink-0"
          aria-label="Reset to Defaults"
        >
          <RotateCcw className="w-3 h-3 stroke-[2.5px]" />
          Reset to Defaults
        </button>

      </div>
    </div>
  );
}
