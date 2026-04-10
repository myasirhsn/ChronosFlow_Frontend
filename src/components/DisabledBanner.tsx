import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiAlertCircle, FiX } from 'react-icons/fi';
import { useAppContext } from '../AppContext';

export const DisabledBanner: React.FC = () => {
  const { currentUserMembership, activeProject } = useAppContext();

  // Only show if user is disabled in the active project
  if (!activeProject || !currentUserMembership || currentUserMembership.isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="fixed top-24 left-1/2 z-[100] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 overflow-hidden rounded-2xl border border-red-500/30 bg-black/40 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-500 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <FiAlertCircle className="h-5 w-5" />
          </div>
          
          <div className="flex-1">
            <h4 className="font-bold text-white">Access Restricted</h4>
            <p className="text-sm text-zinc-400">
              Your account is being <span className="text-red-400 font-medium">disabled</span> for this project ({activeProject.name}). Your view is currently <span className="text-zinc-300 font-semibold italic">read-only</span>. Contact the administrator for further queries.
            </p>
          </div>
        </div>
        
        {/* Progress Bar (Visual Decor) */}
        <div className="h-0.5 w-full bg-red-500/20">
          <motion.div 
            className="h-full bg-red-500 shadow-[0_0_10px_#ef4444]" 
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
