import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = false,
  onConfirm,
  onCancel
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4">
          {/* Backdrop wrapper */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-[#000000]! bg-opacity-85! backdrop-blur-md"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative z-10 w-full max-w-md border border-[#2a2a32] bg-[#121216] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded"
          >
            {/* Close Button */}
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 text-gray-500 hover:text-cyan-400 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon & Title block */}
            <div className="flex items-start gap-4 mb-4 mt-2">
              <div className={`p-2.5 rounded ${isDestructive ? 'bg-[#ef4444]/10 text-red-400 border border-red-500/20' : 'bg-[#f59e0b]/10 text-amber-400 border border-amber-500/20'}`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white mt-1">
                  SYSTEM_ALERT // {title.toUpperCase()}
                </h3>
                <p className="text-xs text-gray-400 mt-2 font-mono leading-relaxed">
                  // {message}
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#2a2a32]">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 text-[10px] font-mono font-extrabold uppercase tracking-widest text-gray-400 bg-transparent border border-[#2a2a32] hover:border-gray-500 hover:text-white transition-all cursor-pointer rounded-sm"
              >
                {cancelText.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`px-5 py-2.5 text-[10px] font-mono font-extrabold uppercase tracking-widest transition-all cursor-pointer rounded-sm ${
                  isDestructive 
                    ? 'bg-[#ef4444]/10 hover:bg-[#ef4444] text-[#f87171] hover:text-white border border-[#ef4444]/20 hover:border-[#ef4444]' 
                    : 'bg-[#1e1e26] text-cyan-400 hover:bg-cyan-500 hover:text-black hover:border-cyan-400 border border-[#22d3ee]/30'
                }`}
              >
                {confirmText.toUpperCase()}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
