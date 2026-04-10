import { Bell, Search, HelpCircle, X, CheckCircle2, MessageSquare, AlertCircle, Settings, LogOut } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../AppContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const NOTIFICATIONS = [
  { id: 1, type: 'success', text: 'Project "System Architecture" completed.', time: '2m ago', icon: CheckCircle2 },
  { id: 2, type: 'message', text: 'New comment from Sarah on "UI Design".', time: '15m ago', icon: MessageSquare },
  { id: 3, type: 'alert', text: 'Deadline approaching for "API Integration".', time: '1h ago', icon: AlertCircle },
];

export const TopBar = () => {
  const { currentUser, currentUserRole, formatRole, setCurrentUser } = useAppContext();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setShowHelp(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 glass-effect z-40 border-b border-outline-variant/10">
      <div className="flex justify-between items-center px-8 h-full">
        <div className="flex items-center gap-8 flex-1">
          <div className="relative group max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-outline group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search tasks, docs..."
              className="w-full bg-surface-container-low border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all outline-none"
            />
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={cn(
                "text-sm font-bold transition-all",
                location.pathname === '/' ? "text-primary border-b-2 border-primary pb-5 translate-y-[10px]" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Overview
            </Link>
            <Link
              to="/team"
              className={cn(
                "text-sm font-bold transition-all",
                location.pathname === '/team' ? "text-primary border-b-2 border-primary pb-5 translate-y-[10px]" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Team
            </Link>
            <Link
              to="/reports"
              className={cn(
                "text-sm font-bold transition-all",
                location.pathname === '/reports' ? "text-primary border-b-2 border-primary pb-5 translate-y-[10px]" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Reports
            </Link>
            <Link
              to="/conversations"
              className={cn(
                "text-sm font-bold transition-all",
                location.pathname === '/conversations' ? "text-primary border-b-2 border-primary pb-5 translate-y-[10px]" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Conversations
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                "p-2 rounded-lg transition-colors relative",
                showNotifications ? "bg-primary/10 text-primary" : "text-on-surface-variant hover:text-primary"
              )}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface-container-lowest" />
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/10 overflow-hidden"
                >
                  <div className="p-4 border-b border-outline-variant/10 flex justify-between items-center">
                    <h3 className="font-bold text-sm text-on-surface">Notifications</h3>
                    <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">Mark all read</button>
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-outline-variant/5">
                    {NOTIFICATIONS.map((n) => (
                      <div key={n.id} className="p-4 hover:bg-surface-container-low transition-colors flex gap-3">
                        <div className={cn(
                          "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                          n.type === 'success' && "bg-emerald-500/10 text-emerald-500",
                          n.type === 'message' && "bg-blue-500/10 text-blue-500",
                          n.type === 'alert' && "bg-error/10 text-error"
                        )}>
                          <n.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs text-on-surface leading-snug">{n.text}</p>
                          <p className="text-[10px] text-outline mt-1 font-bold uppercase">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 bg-surface-container-low/50 text-center">
                    <button className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest hover:text-primary transition-colors">View All Activity</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Help */}
          <div className="relative" ref={helpRef}>
            <button
              onClick={() => setShowHelp(!showHelp)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                showHelp ? "bg-primary/10 text-primary" : "text-on-surface-variant hover:text-primary"
              )}
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <AnimatePresence>
              {showHelp && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/10 p-4"
                >
                  <h3 className="font-bold text-sm text-on-surface mb-4">Architect Support</h3>
                  <div className="space-y-2">
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-container-low text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all">Documentation</button>
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-container-low text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all">Keyboard Shortcuts</button>
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-container-low text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all">Report an Issue</button>
                    <div className="h-px bg-outline-variant/10 my-2" />
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-container-low text-xs font-bold text-primary transition-all">Contact Support</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="h-8 w-px bg-outline-variant/20 mx-2" />

          <div className="relative" ref={userRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 group transition-all"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">{currentUser?.name}</p>
                <p className="text-[10px] text-on-surface-variant font-medium">{formatRole(currentUserRole)}</p>
              </div>
              <div className="h-10 w-10 rounded-full border-2 border-surface-container-lowest shadow-sm bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden">
                <span className="text-sm font-extrabold text-primary uppercase">
                  {currentUser?.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/10 overflow-hidden py-2"
                >
                  <div className="px-4 py-3 border-b border-outline-variant/10 mb-2">
                    <p className="text-xs font-bold text-on-surface truncate">{currentUser?.name}</p>
                    <p className="text-[10px] text-on-surface-variant truncate lowercase">{currentUser?.email}</p>
                  </div>

                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-bold text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-all"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Workspace Settings</span>
                  </Link>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      setCurrentUser(null);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-error hover:bg-error/5 transition-all mt-1"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout Session</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};
