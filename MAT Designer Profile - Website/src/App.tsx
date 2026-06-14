import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import PortfolioGrid from './components/PortfolioGrid';
import Lightbox from './components/Lightbox';
import ImageDrawer from './components/ImageDrawer';
import AddProjectDrawer from './components/AddProjectDrawer';
import AdminControls from './components/AdminControls';
import ConfirmModal from './components/ConfirmModal';
import { ProjectItem, ProjectCategory } from './types';
import { defaultProjects } from './data';
import { CheckCircle2, Info, AlertOctagon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getStoredProjects, saveAllProjects, clearStoredProjects } from './lib/db';

export default function App() {
  // Main local database memory state
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [currentCategory, setCurrentCategory] = useState('all');

  // Interactive overlay systems states
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const [projectForCover, setProjectForCover] = useState<ProjectItem | null>(null);
  const [isCoverDrawerOpen, setIsCoverDrawerOpen] = useState(false);

  const [isAddSquareOpen, setIsAddSquareOpen] = useState(false);
  const [addSquareCategory, setAddSquareCategory] = useState<ProjectCategory | undefined>(undefined);

  // Custom Toast feedback notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Custom confirmation modal trigger states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: '',
    message: '',
    confirmText: '',
    isDestructive: false,
    action: () => {}
  });

  // Load state from IndexedDB for robust browser storage
  useEffect(() => {
    async function initDB() {
      try {
        const stored = await getStoredProjects();
        if (stored && stored.length > 0) {
          setProjects(stored);
        } else {
          setProjects(defaultProjects);
          await saveAllProjects(defaultProjects);
        }
      } catch (err) {
        console.error("Local database load error:", err);
        setProjects(defaultProjects);
      }
    }
    initDB();
  }, []);

  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  // Automatically dismiss toasts after 3.5s
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Persists local projects state asynchronously to IndexedDB
  const saveProjectsToStorage = async (newProjects: ProjectItem[]) => {
    setProjects(newProjects);
    try {
      await saveAllProjects(newProjects);
    } catch (err) {
      console.error("Failed to store database:", err);
      triggerToast("Failed to sync storage locally.", "error");
    }
  };

  // Card triggers lightbox expanded displays
  const handleCardClick = (project: ProjectItem) => {
    setSelectedProject(project);
    setIsLightboxOpen(true);
  };

  // Card triggers image cover changer setup
  const handleChangeCoverClick = (project: ProjectItem) => {
    setProjectForCover(project);
    setIsCoverDrawerOpen(true);
  };

  const handleCoverSubmit = (newSrc: string) => {
    if (!projectForCover) return;
    const updated = projects.map(p => {
      if (p.id === projectForCover.id) {
        // Update cover and sync audio/video references if needed
        return {
          ...p,
          src: newSrc,
          mediaSrc: p.mediaSrc === p.src ? newSrc : p.mediaSrc
        };
      }
      return p;
    });
    saveProjectsToStorage(updated);
    setIsCoverDrawerOpen(false);
    triggerToast(`Cover updated for "${projectForCover.title}" successfully.`);
  };

  // Card triggers remove actions
  const handleDeleteClick = (project: ProjectItem) => {
    setConfirmConfig({
      title: "Remove Project",
      message: `Are you absolutely sure you want to permanently delete the "${project.title}" square? This operation is irreversible.`,
      confirmText: "Delete Project",
      isDestructive: true,
      action: () => {
        const filtered = projects.filter(p => p.id !== project.id);
        saveProjectsToStorage(filtered);
        setIsConfirmOpen(false);
        triggerToast(`"${project.title}" removed from catalog.`);
      }
    });
    setIsConfirmOpen(true);
  };

  // Admin resets entire canvas back to mock template preset data
  const handleResetGallery = () => {
    setConfirmConfig({
      title: "Restore Factory Setup",
      message: "This will clean all custom entries, restored mock categories, and reload original default catalogs. Are you sure you wish to restart?",
      confirmText: "Reset Portfolio",
      isDestructive: true,
      action: async () => {
        try {
          await clearStoredProjects();
          await saveAllProjects(defaultProjects);
          setProjects(defaultProjects);
          setCurrentCategory('all');
          setIsConfirmOpen(false);
          triggerToast("Gallery successfully restored back to factory defaults.");
        } catch (err) {
          console.error("Failed to reset storage:", err);
          setProjects(defaultProjects);
          setCurrentCategory('all');
          setIsConfirmOpen(false);
          triggerToast("Factory settings restored (Local State only).", "info");
        }
      }
    });
    setIsConfirmOpen(true);
  };

  // Admin appends new projects securely
  const handleAddProjectSubmit = (newProj: Omit<ProjectItem, 'id'>) => {
    const appended: ProjectItem = {
      ...newProj,
      id: Date.now().toString()
    };
    const updated = [...projects, appended];
    saveProjectsToStorage(updated);
    triggerToast(`Created new square "${newProj.title}" successfully!`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#e2e8f0] flex flex-col justify-between selection:bg-cyan-400 selection:text-black font-sans">
      
      {/* 1. FIXED GLASS NAVIGATION BAR BAR */}
      <Header 
        currentCategory={currentCategory} 
        onFilterChange={setCurrentCategory} 
      />

      {/* 2. MAIN PORTFOLIO BODY */}
      <main className="flex-grow pt-24 md:pt-28 lg:pt-32">
        {/* Dynamic sliding grid container */}
        <PortfolioGrid 
          projects={projects}
          currentCategory={currentCategory}
          onCardClick={handleCardClick}
          onChangeCoverClick={handleChangeCoverClick}
          onDeleteClick={handleDeleteClick}
        />

        {/* 3. ADMINISTRATION ACTIONS BENCH */}
        <AdminControls 
          onAddSquareClick={(cat) => {
            setAddSquareCategory(cat);
            setIsAddSquareOpen(true);
          }}
          onResetClick={handleResetGallery}
        />
      </main>

      {/* 5. GORGEOUS INTERACTIVE OVERLAY LIGHTBOX */}
      <Lightbox 
        isOpen={isLightboxOpen}
        project={selectedProject}
        onClose={() => setIsLightboxOpen(false)}
      />

      {/* 6. PROJECT COVER SLIDERS */}
      <ImageDrawer 
        isOpen={isCoverDrawerOpen}
        projectTitle={projectForCover?.title || ''}
        onClose={() => setIsCoverDrawerOpen(false)}
        onSubmit={handleCoverSubmit}
      />

      {/* 7. NEW SQUARES REGISTER */}
      <AddProjectDrawer 
        isOpen={isAddSquareOpen}
        preselectedCategory={addSquareCategory}
        onClose={() => {
          setIsAddSquareOpen(false);
          setAddSquareCategory(undefined);
        }}
        onSubmit={handleAddProjectSubmit}
      />

      {/* 8. ELITE CUSTOM CONFIRMATION ACTION DRAWERMODAL */}
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        isDestructive={confirmConfig.isDestructive}
        onConfirm={confirmConfig.action}
        onCancel={() => setIsConfirmOpen(false)}
      />

      {/* 9. FLOATING TOASTER SYSTEMS (Restyled into Immersive Suggested Fix card look-and-feel!) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-[4000] flex items-center gap-3 bg-[#1e1e26] border border-[#22d3ee]/30 px-5 py-4 shadow-[0_4px_25px_rgba(0,0,0,0.6)] rounded-sm"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            {toast.type === 'error' && <AlertOctagon className="w-4 h-4 text-red-400 shrink-0" />}
            <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-[#22d3ee] leading-none">
              SYSTEM_NOTIFICATION // {toast.message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
