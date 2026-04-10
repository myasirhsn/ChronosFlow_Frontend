import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutGrid, 
  Trello, 
  Clock, 
  BarChart3, 
  Settings, 
  Rocket,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../AppContext';

const NAV_ITEMS = [
  { icon: LayoutGrid, label: 'Dashboard', path: '/' },
  { icon: Trello, label: 'Boards', path: '/boards' },
  { icon: Clock, label: 'Timeline', path: '/timeline' },
  { icon: BarChart3, label: 'Reports', path: '/reports' },
  { icon: MessageSquare, label: 'Messages', path: '/conversations' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export const Sidebar = () => {
  const location = useLocation();
  const { timerSeconds, isTimerRunning, currentUser, appearance, currentUserRole, formatRole } = useAppContext();
  const isCompact = appearance.compactMode;

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <aside className={cn(
      "hidden lg:flex flex-col fixed left-0 top-0 h-screen bg-surface-container-low/50 border-r border-outline-variant/10 z-50 pt-20 p-4 transition-all duration-300",
      isCompact ? "w-20" : "w-64"
    )}>
      <div className={cn("mb-8 flex items-center gap-3", isCompact ? "justify-center" : "px-4")}>
        <div className="h-10 w-10 rounded-xl primary-gradient flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20 shrink-0">
          {currentUser?.name?.split(' ').map(n => n[0]).join('') || '??'}
        </div>
        {!isCompact && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-on-surface truncate">{currentUser?.name}</p>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold truncate">{formatRole(currentUserRole)}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              title={isCompact ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg transition-all duration-200 group',
                isCompact ? 'p-3 justify-center' : 'px-4 py-3',
                isActive 
                  ? 'bg-surface-container-lowest text-primary shadow-sm' 
                  : 'text-on-surface-variant hover:text-on-surface hover:translate-x-1'
              )}
            >
              <item.icon className={cn('h-5 w-5 shrink-0', isActive ? 'text-primary' : 'text-outline')} />
              {!isCompact && (
                <>
                  <span className="text-xs font-bold uppercase tracking-widest truncate">{item.label}</span>
                  {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={cn(
        "mt-auto rounded-xl border transition-all duration-300 overflow-hidden",
        isCompact ? "p-3" : "p-4",
        isTimerRunning ? "bg-primary/10 border-primary/30" : "bg-surface-container-high border-outline-variant/20"
      )}>
        <div className={cn("flex items-center gap-2", !isCompact && "mb-1")}>
          <Rocket className={cn("h-4 w-4 shrink-0", isTimerRunning ? "text-primary animate-pulse" : "text-outline")} />
          {!isCompact && (
            <p className={cn("text-[10px] uppercase tracking-widest font-bold truncate", isTimerRunning ? "text-primary" : "text-outline")}>
              {isTimerRunning ? "Deep Work Session" : "Session Idle"}
            </p>
          )}
        </div>
        {!isCompact && (
          <p className="text-lg font-bold text-on-surface font-mono">{formatTime(timerSeconds)}</p>
        )}
      </div>
    </aside>
  );
};
