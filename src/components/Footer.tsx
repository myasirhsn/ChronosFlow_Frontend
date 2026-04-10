import { useAppContext } from '../AppContext';
import { cn } from '../lib/utils';
import { Github, Twitter, Linkedin, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  const { appearance } = useAppContext();
  const isCompact = appearance.compactMode;

  return (
    <footer className={cn(
      "border-t border-outline-variant/10 py-8 px-8 transition-all duration-300 bg-surface-container-lowest/30",
      isCompact ? "lg:ml-20" : "lg:ml-64"
    )}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg primary-gradient flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
              AF
            </div>
            <span className="text-sm font-bold text-on-surface tracking-tight">Architect Flow</span>
          </div>
          <p className="text-xs text-on-surface-variant font-medium">
            © 2026 Architect Flow. All rights reserved.
          </p>
        </div>

        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-6">
            <Link to="/privacy" className="text-xs font-bold text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest">Privacy</Link>
            <Link to="/terms" className="text-xs font-bold text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest">Terms</Link>
            <Link to="/support" className="text-xs font-bold text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest">Support</Link>
          </nav>
          
          <div className="h-4 w-px bg-outline-variant/20 hidden md:block" />
          
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-all">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-all">
              <Github className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-all">
              <Linkedin className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-all">
              <Globe className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
