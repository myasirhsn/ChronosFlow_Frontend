import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { MOCK_USERS } from './constants';
import { Task, User, Project, ProjectMember, Activity, DashboardStat } from './types';
import { api } from './lib/api';

interface AppContextType {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  projects: Project[];
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  projectMembers: ProjectMember[];
  isTimerRunning: boolean;
  setIsTimerRunning: (isRunning: boolean) => void;
  timerSeconds: number;
  setTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
  addTask: (task: Omit<Task, 'id' | 'comments' | 'timeLogs' | 'attachments'>) => Promise<void>;
  addComment: (taskId: string, content: string, parentId?: string) => Promise<void>;
  addTimeLog: (taskId: string, duration: string, description: string) => Promise<void>;
  toggleReaction: (commentId: string, emoji: string) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => void;
  updateTaskStatus: (taskId: string, status: Task['status']) => void;
  sendInvite: (email: string, role: string) => Promise<void>;
  acceptInvite: (token: string) => Promise<void>;
  appearance: {
    theme: string;
    accent: string;
    compactMode: boolean;
  };
  setAppearance: React.Dispatch<React.SetStateAction<{
    theme: string;
    accent: string;
    compactMode: boolean;
  }>>;
  joinMember: (userId: string, projectId: string, role: string) => Promise<void>;
  createProject: (name: string, description: string) => Promise<void>;
  updateMemberStatus: (userId: string, isActive: boolean) => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
  currentUserRole: string | null;
  currentUserMembership: ProjectMember | null;
  formatRole: (role: string | null) => string;
  isStatusTransitionAllowed: (task: Task, newStatus: string) => boolean;
  activities: Activity[];
  dashboardStats: DashboardStat[];
  refreshDashboardData: () => Promise<void>;
  resetTimer: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStat[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('chronos-flow-session');
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState<User[]>([]);
  const [isTimerRunning, setIsTimerRunning] = useState(() => {
    const saved = localStorage.getItem('chronos-flow-timer-running');
    return saved === 'true';
  });
  const [timerSeconds, setTimerSeconds] = useState(() => {
    const saved = localStorage.getItem('chronos-flow-timer-seconds');
    return saved ? parseInt(saved) : 0;
  });
  const [appearance, setAppearance] = useState(() => {
    const saved = localStorage.getItem('fluid-architect-appearance');
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      accent: 'blue',
      compactMode: false
    };
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('chronos-flow-session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('chronos-flow-session');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('fluid-architect-appearance', JSON.stringify(appearance));
  }, [appearance]);

  useEffect(() => {
    localStorage.setItem('chronos-flow-timer-running', isTimerRunning.toString());
  }, [isTimerRunning]);

  useEffect(() => {
    localStorage.setItem('chronos-flow-timer-seconds', timerSeconds.toString());
  }, [timerSeconds]);

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(0);
    localStorage.removeItem('chronos-flow-timer-running');
    localStorage.setItem('chronos-flow-timer-seconds', '0');
  };

  const refreshDashboardData = async () => {
    if (!currentUser) return;
    try {
      const [acts, stats] = await Promise.all([
        api.get(`/activities?userId=${currentUser.id}`),
        api.get(`/time-tracking/stats?userId=${currentUser.id}`)
      ]);
      setActivities(acts);
      setDashboardStats(stats);
    } catch (err) {
      console.error("Failed to refresh dashboard data", err);
    }
  };

  // Establish WebSockets and INITIAL Fetch
  useEffect(() => {
    // Scaffold Default Project if none exists
    const initData = async () => {
      try {
        let projs = await api.get(`/projects${currentUser ? `?userId=${currentUser.id}&email=${currentUser.email}` : ''}`);
        if (projs.length === 0 && currentUser) {
          await api.post('/projects', { name: "Architecture & System Design", description: "Main default sprint", creatorId: currentUser.id });
          projs = await api.get(`/projects?userId=${currentUser.id}&email=${currentUser.email}`);
        }
        setProjects(projs);
        if (projs.length > 0) setActiveProject(projs[0]);
        
        const allUsers = await api.get('/users');
        setUsers(allUsers);

        const allTasks = await api.get(`/tasks${projs.length > 0 ? `?projectId=${projs[0].id}` : ''}`);
        setTasks(allTasks.map((t: any) => ({ ...t, timeTracked: calculateTotalTime(t.timeLogs || []) })));

        await refreshDashboardData();
      } catch (err) {
        console.error("Failed to hydrate Kanban data", err);
      }
    };
    initData();
  }, [currentUser?.id]);

  useEffect(() => {
    // Connect to WebSocket using the environment URL or fallback
    const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
    const newSocket = io(socketUrl);
    
    newSocket.on('connect', () => {
      console.log('Connected to Kanban Socket');
    });

    newSocket.on('taskMoved', (updatedTask: Task) => {
      setTasks((prev) => 
        prev.map(t => t.id === updatedTask.id ? { ...t, status: updatedTask.status, timeTracked: calculateTotalTime(t.timeLogs || []) } : t)
      );
    });

    newSocket.on('commentAdded', (payload: { taskId: string, comment: any }) => {
      setTasks((prev) => 
        prev.map(t => t.id === payload.taskId ? { ...t, comments: [payload.comment, ...(t.comments || [])] } : t)
      );
    });

    newSocket.on('reactionUpdated', (payload: { action: 'added' | 'removed', reaction?: any, emoji: string, commentId: string }) => {
      setTasks((prev) => prev.map(task => ({
        ...task,
        comments: task.comments?.map(comment => {
          if (comment.id !== payload.commentId) return comment;
          if (payload.action === 'added') {
            return { ...comment, reactions: [...(comment.reactions || []), payload.reaction] };
          } else {
            return { ...comment, reactions: (comment.reactions || []).filter(r => !(r.emoji === payload.emoji && r.user.id === currentUser?.id)) };
          }
        })
      })));
    });

    // Real-time member status change - updates state for ALL connected clients
    newSocket.on('memberStatusChanged', (payload: { projectId: string; userId: string; isActive: boolean }) => {
      setProjectMembers((prev) =>
        prev.map((m) =>
          m.userId === payload.userId && m.projectId === payload.projectId
            ? { ...m, isActive: payload.isActive }
            : m
        )
      );
    });

    setSocket(newSocket);
    return () => { newSocket.close(); };
  }, []);

  // Fetch tasks when active project changes
  useEffect(() => {
    if (!activeProject) return;
    const fetchTasks = async () => {
      try {
        const projectTasks = await api.get(`/tasks?projectId=${activeProject.id}`);
        setTasks(projectTasks.map((t: any) => ({ ...t, timeTracked: calculateTotalTime(t.timeLogs || []) })));
      } catch (err) {
        console.error("Failed to fetch project tasks", err);
      }
    };
    fetchTasks();
  }, [activeProject?.id]);

  // Fetch project members when active project changes
  useEffect(() => {
    if (!activeProject) return;
    const fetchMembers = async () => {
      try {
        const members = await api.get(`/invites/project/${activeProject.id}/members`);
        setProjectMembers(members);
      } catch (err) {
        console.error("Failed to fetch project members", err);
      }
    };
    fetchMembers();
  }, [activeProject]);

  useEffect(() => {
    const root = document.documentElement;
    
    // 1. Apply Theme
    const applyTheme = (theme: string) => {
      let isDark = false;
      if (theme === 'dark') {
        isDark = true;
      } else if (theme === 'light') {
        isDark = false;
      } else {
        isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      root.classList.toggle('dark', isDark);
      return isDark;
    };

    const isDark = applyTheme(appearance.theme);

    // 2. Apply Accent Color
    const colors: Record<string, { main: string, container: string, onContainer: string, darkMain: string, darkContainer: string }> = {
      blue: { main: '#3B82F6', container: '#DBEAFE', onContainer: '#1E40AF', darkMain: '#60A5FA', darkContainer: '#1E3A8A' },
      purple: { main: '#8B5CF6', container: '#EDE9FE', onContainer: '#5B21B6', darkMain: '#A78BFA', darkContainer: '#4C1D95' },
      emerald: { main: '#10B981', container: '#D1FAE5', onContainer: '#065F46', darkMain: '#34D399', darkContainer: '#064E3B' },
      rose: { main: '#F43F5E', container: '#FFE4E6', onContainer: '#9F1239', darkMain: '#FB7185', darkContainer: '#881337' },
      amber: { main: '#F59E0B', container: '#FEF3C7', onContainer: '#92400E', darkMain: '#FBBF24', darkContainer: '#78350F' },
      slate: { main: '#64748B', container: '#F1F5F9', onContainer: '#1E293B', darkMain: '#94A3B8', darkContainer: '#334155' }
    };
    
    const selected = colors[appearance.accent] || colors.blue;
    const mainColor = isDark ? selected.darkMain : selected.main;
    const containerColor = isDark ? selected.darkContainer : selected.container;

    root.style.setProperty('--primary', mainColor);
    root.style.setProperty('--primary-container', containerColor);

    // 3. System Theme Listener
    if (appearance.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => {
        const newIsDark = mediaQuery.matches;
        root.classList.toggle('dark', newIsDark);
        const newMain = newIsDark ? selected.darkMain : selected.main;
        const newContainer = newIsDark ? selected.darkContainer : selected.container;
        root.style.setProperty('--primary', newMain);
        root.style.setProperty('--primary-container', newContainer);
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [appearance.theme, appearance.accent]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const addTask = async (taskData: Omit<Task, 'id' | 'comments' | 'timeLogs' | 'attachments'>) => {
    try {
      // Optioanlly enforce activeProject
      const payload = { ...taskData, projectId: activeProject?.id };
      const createdTask = await api.post('/tasks', payload);
      setTasks((prev) => [...prev, createdTask]);
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  const addComment = async (taskId: string, content: string, parentId?: string) => {
    if (socket && currentUser) {
      socket.emit('postComment', { taskId, content, userId: currentUser.id, parentId });
    }
  };

  const toggleReaction = (commentId: string, emoji: string) => {
    if (socket && currentUser) {
      socket.emit('toggleReaction', { commentId, emoji, userId: currentUser.id });
    }
  };

  const addTimeLog = async (taskId: string, duration: string, description: string) => {
    if (!currentUser) return;
    try {
      const updatedLogs = await api.post('/time-tracking', {
        taskId,
        userId: currentUser.id,
        duration,
        description,
        date: new Date().toISOString()
      });

      setTasks(prev => prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            timeLogs: updatedLogs,
            timeTracked: calculateTotalTime(updatedLogs)
          };
        }
        return t;
      }));
    } catch (err) {
      console.error("Failed to add time log", err);
    }
  };

  const calculateTotalTime = (logs: any[]) => {
    let totalMinutes = 0;
    logs.forEach(log => {
      const parts = log.duration.split(' ');
      parts.forEach((part: string) => {
        if (part.endsWith('h')) totalMinutes += parseInt(part) * 60;
        else if (part.endsWith('m')) totalMinutes += parseInt(part);
        else if (!isNaN(parseInt(part))) totalMinutes += parseInt(part);
      });
    });
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      // 1. Optimistic Update
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
      );

      // 2. Persist to Backend
      const updatedTask = await api.patch(`/tasks/${taskId}`, updates);

      // 3. Final State Sync
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? { 
          ...task, 
          ...updatedTask, 
          timeTracked: calculateTotalTime(updatedTask.timeLogs || []) 
        } : task))
      );
    } catch (err) {
      console.error("Failed to update task", err);
    }
  };

  const deleteTask = (taskId: string) => {
    // Stub
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    // 1. Optimistic UI Update locally
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status } : task))
    );
    
    // 2. Fire to backend via socket with userId for RBAC check
    if (socket && currentUser) {
      socket.emit('moveTask', { taskId, newStatus: status, userId: currentUser.id });
    } else {
      // Fallback
      api.patch(`/tasks/${taskId}/status`, { status, userId: currentUser?.id }).catch(console.error);
    }
  };

  const sendInvite = async (email: string, role: string) => {
    if (!activeProject || !currentUser) return;
    try {
      await api.post('/invites/send', {
        email,
        projectId: activeProject.id,
        role,
        creatorId: currentUser.id,
      });
    } catch (err) {
      console.error("Failed to send invite", err);
      throw err;
    }
  };

  const acceptInvite = async (token: string) => {
    if (!currentUser) throw new Error("Must be logged in to accept invite");
    try {
      await api.post('/invites/accept', { token, userId: currentUser.id });
      // Refresh projects to see the new one
      const projs = await api.get(`/projects?userId=${currentUser.id}&email=${currentUser.email}`);
      setProjects(projs);
    } catch (err) {
      console.error("Failed to accept invite", err);
      throw err;
    }
  };

  const createProject = async (name: string, description: string) => {
    if (!currentUser) throw new Error("Must be logged in to create project");
    try {
      const newProj = await api.post('/projects', { name, description, creatorId: currentUser.id });
      setProjects((prev) => [...prev, newProj]);
      setActiveProject(newProj);
    } catch (err) {
      console.error("Failed to create project", err);
      throw err;
    }
  };

  const joinMember = async (userId: string, projectId: string, role: string) => {
    try {
      await api.post(`/invites/project/${projectId}/join-direct`, { userId, role });
      // Refresh members if this is the active project
      if (activeProject?.id === projectId) {
        const members = await api.get(`/invites/project/${projectId}/members`);
        setProjectMembers(members);
      }
    } catch (err) {
      console.error("Failed to join member direct", err);
      throw err;
    }
  };

  const updateMemberStatus = async (userId: string, isActive: boolean) => {
    if (!activeProject || !currentUser) return;
    try {
      if (socket) {
        // Use socket for real-time broadcast to ALL clients (admin + affected user)
        socket.emit('updateMemberStatus', {
          projectId: activeProject.id,
          userId,
          requesterId: currentUser.id,
          isActive
        });
        // Optimistic local update (the socket event will also update everyone)
        setProjectMembers(prev => prev.map(m => m.userId === userId ? { ...m, isActive } : m));
      } else {
        // REST fallback
        await api.patch(`/invites/project/${activeProject.id}/members/${userId}/status`, {
          requesterId: currentUser.id,
          isActive
        });
        setProjectMembers(prev => prev.map(m => m.userId === userId ? { ...m, isActive } : m));
      }
    } catch (err) {
      console.error("Failed to update member status", err);
      throw err;
    }
  };

  const removeMember = async (userId: string) => {
    if (!activeProject || !currentUser) return;
    try {
      await api.delete(`/invites/project/${activeProject.id}/members/${userId}`, {
        requesterId: currentUser.id
      });
      setProjectMembers(prev => prev.filter(m => m.userId !== userId));
    } catch (err) {
      console.error("Failed to remove member", err);
      throw err;
    }
  };

  const isStatusTransitionAllowed = (task: Task, newStatus: string): boolean => {
    if (activeProject?.creatorId === currentUser?.id) return true;
    
    // Read-only check for disabled members
    if (currentUserMembership && !currentUserMembership.isActive) return false;

    const role = currentUserRole;
    if (!role) return false;
    
    // Status lockdown for COMPLETED tasks
    if (task.status === 'done' && newStatus !== 'done') return false; 

    const statusIdx: Record<string, number> = {
      'backlog': 0,
      'todo': 1,
      'in-progress': 2,
      'review': 3,
      'staging': 4,
      'done': 5,
    };

    const targetIdx = statusIdx[newStatus];
    if (targetIdx === undefined) return true;

    // Developer: up to Review (3)
    if (role === 'DEVELOPER') {
      return targetIdx <= 3;
    }

    // Team Lead: up to Staging (4)
    if (role === 'TEAM_LEAD') {
      return targetIdx <= 4;
    }

    // SQA: can move to Completed (5)
    if (role === 'SQA') {
      return true;
    }

    return false;
  };

  const currentUserMembership = useMemo(() => {
    if (!activeProject || !currentUser) return null;
    return projectMembers.find(m => m.userId === currentUser.id) || null;
  }, [activeProject?.id, currentUser?.id, projectMembers]);

  const currentUserRole = useMemo(() => {
    if (activeProject?.creatorId === currentUser?.id) return 'TEAM_LEAD';
    return currentUserMembership?.role || null;
  }, [activeProject?.creatorId, currentUser?.id, currentUserMembership]);

  const formatRole = (role: string | null) => {
    if (!role) return 'Non-Member';
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        setTasks,
        projects,
        activeProject,
        setActiveProject,
        currentUser,
        setCurrentUser,
        users,
        setUsers,
        projectMembers,
        isTimerRunning,
        setIsTimerRunning,
        timerSeconds,
        setTimerSeconds,
        addTask,
        addComment,
        addTimeLog,
        toggleReaction,
        updateTask,
        deleteTask,
        updateTaskStatus,
        sendInvite,
        acceptInvite,
        appearance,
        setAppearance,
        createProject,
        joinMember,
        updateMemberStatus,
        removeMember,
        currentUserRole,
        currentUserMembership,
        formatRole,
        isStatusTransitionAllowed,
        activities,
        dashboardStats,
        refreshDashboardData,
        resetTimer
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
