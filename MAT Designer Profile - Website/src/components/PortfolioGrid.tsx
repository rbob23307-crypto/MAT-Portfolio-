import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Music, Trash2, Edit } from 'lucide-react';
import { ProjectItem } from '../types';

interface PortfolioGridProps {
  projects: ProjectItem[];
  currentCategory: string;
  onCardClick: (project: ProjectItem) => void;
  onChangeCoverClick: (project: ProjectItem) => void;
  onDeleteClick: (project: ProjectItem) => void;
}

export default function PortfolioGrid({
  projects,
  currentCategory,
  onCardClick,
  onChangeCoverClick,
  onDeleteClick
}: PortfolioGridProps) {
  
  // Filter items in memory
  const filteredProjects = projects.filter(project => {
    if (currentCategory === 'all') {
      return true;
    }
    // Deep nested image category matching
    if (currentCategory === 'images') {
      return ['images', 'guitar', 'misc'].includes(project.category);
    }
    return project.category === currentCategory;
  });

  return (
    <div className="bg-[#0a0a0c] min-h-[40vh] w-full px-0">
      <motion.div 
        layout 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[2px] bg-[#2a2a32]/30"
      >
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => {
            const isVideo = project.category === 'videos';
            const isAudio = project.category === 'music';

            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                onClick={() => onCardClick(project)}
                className="group relative aspect-video overflow-hidden cursor-pointer bg-[#0d0d11] select-none border border-[#2a2a32]/20 hover:border-[#22d3ee]/50 transition-all duration-350"
              >
                {/* Custom glowing cyan border on active grid hover (Design Theme) */}
                <div className="absolute inset-0 border border-transparent group-hover:border-[#22d3ee]/40 transition-colors z-20 pointer-events-none" />

                {/* Master Thumbnail Cover */}
                <img
                  src={project.src}
                  alt={project.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-85 group-hover:opacity-100"
                />

                {/* Hover Matte Dark Overlay Gradient */}
                <div className="absolute inset-0 bg-[#0a0a0c]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-1" />

                {/* Master Hover Overlay with Lower-Right aligned Cover/Delete buttons */}
                <div className="absolute inset-0 bg-[#0a0a0c]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-end justify-end p-4 gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // Block from opening the full lightbox preview!
                      onChangeCoverClick(project);
                    }}
                    className="bg-[#1e1e26] hover:bg-cyan-500 border border-[#3a3a45] hover:border-cyan-400 text-gray-300 hover:text-black py-2 px-4 text-[10px] font-bold font-mono uppercase tracking-widest transition-all duration-200 cursor-pointer flex items-center gap-1.5 rounded-sm"
                    aria-label="Change Cover Image"
                  >
                    <Edit className="w-3 h-3" />
                    Cover
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // Block from opening the full lightbox preview!
                      onDeleteClick(project);
                    }}
                    className="bg-red-500/10 hover:bg-red-600 border border-red-500/20 hover:border-red-600 text-red-400 hover:text-white py-2 px-4 text-[10px] font-bold font-mono uppercase tracking-widest transition-all duration-200 cursor-pointer flex items-center gap-1.5 rounded-sm"
                    aria-label="Delete Square"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Empty State Banner */}
      {filteredProjects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-xs font-mono uppercase tracking-[3px] text-[#22d3ee]">EMPTY_RESULT_SET_EXCR</p>
          <p className="text-[10px] font-mono uppercase tracking-widest text-gray-600 mt-2">// No project items found in this section. Plus click '+ Add New Square' to expand.</p>
        </div>
      )}
    </div>
  );
}
