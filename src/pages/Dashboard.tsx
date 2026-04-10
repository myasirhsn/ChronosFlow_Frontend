import { Timer, Plus, TrendingUp, CheckCircle2, Folder, MessageSquare, Archive, ChevronRight, LayoutGrid, FileText, CheckSquare, Bug, Zap } from 'lucide-react';
import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { RichTextEditor } from '../components/RichTextEditor';
import { TimeEstimatePicker } from '../components/TimeEstimatePicker';
import { cn } from '../lib/utils';
import { useAppContext } from '../AppContext';
import { Task, User } from '../types';

const TASK_TYPES: { id: Task['type']; label: string; icon: any; color: string }[] = [
  { id: 'task', label: 'Task', icon: CheckSquare, color: 'text-blue-500' },
  { id: 'story', label: 'Story', icon: FileText, color: 'text-emerald-500' },
  { id: 'bug', label: 'Bug', icon: Bug, color: 'text-rose-500' },
  { id: 'feature', label: 'Feature', icon: Zap, color: 'text-amber-500' },
];

export const Dashboard = () => {
  const { 
    tasks, 
    projects,
    activities,
    dashboardStats,
    isTimerRunning, 
    setIsTimerRunning, 
    timerSeconds,
    resetTimer,
    currentUser,
    addTask,
    projectMembers
  } = useAppContext();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    acceptanceCriteria: '',
    priority: 'medium' as Task['priority'],
    status: 'todo' as Task['status'],
    type: 'task' as Task['type'],
    dueDate: '',
    startDate: '',
    originalEstimate: '0h',
    assignees: [] as User[],
    reporter: currentUser || undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeTasksCount = tasks.filter(t => t.status === 'in-progress').length;
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;

  const calculateTotalMinutes = () => {
    let total = 0;
    tasks.forEach(task => {
      task.timeLogs?.forEach(log => {
        const parts = log.duration.toLowerCase().split(' ');
        parts.forEach(part => {
          if (part.endsWith('h')) total += parseInt(part) * 60;
          else if (part.endsWith('m')) total += parseInt(part);
          else if (!isNaN(parseInt(part))) total += parseInt(part);
        });
      });
    });
    return total;
  };

  const totalHours = Math.floor(calculateTotalMinutes() / 60);
  const maxMinutes = Math.max(...dashboardStats.map(s => s.minutes), 1);

  const formatDistanceToNow = (timestamp: string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffInMs = now.getTime() - then.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMins < 60) return `${diffInMins} MINS AGO`;
    if (diffInHours < 24) return `${diffInHours} HOURS AGO`;
    if (diffInDays === 1) return 'YESTERDAY';
    return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  };

  const formatTimer = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const validateTask = () => {
    const newErrors: Record<string, string> = {};
    if (!newTask.title.trim()) newErrors.title = 'Title is required';
    if (!newTask.reporter) newErrors.reporter = 'Reporter is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const confirmAddTask = async () => {
    if (validateTask() && currentUser) {
      const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? undefined : d.toISOString();
      };

      await addTask({
        title: newTask.title.trim(),
        description: newTask.description.trim(),
        acceptanceCriteria: newTask.acceptanceCriteria.trim(),
        status: newTask.status,
        priority: newTask.priority,
        type: newTask.type,
        dueDate: formatDate(newTask.dueDate),
        startDate: formatDate(newTask.startDate),
        originalEstimate: newTask.originalEstimate || '0h',
        timeTracked: '0h',
        assignees: newTask.assignees,
        reporter: newTask.reporter,
      });
      setIsAddModalOpen(false);
      setNewTask({
        title: '',
        description: '',
        acceptanceCriteria: '',
        priority: 'medium',
        status: 'todo',
        type: 'task',
        dueDate: '',
        startDate: '',
        originalEstimate: '0h',
        assignees: currentUser ? [currentUser] : [],
        reporter: currentUser || undefined,
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">Chronos Flow Overview</h1>
          <p className="text-on-surface-variant font-medium">Good morning, {currentUser?.name.split(' ')[0]}. Here’s your architect dashboard.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-surface-container-high rounded-xl p-1 gap-1">
            <Button 
              variant={isTimerRunning ? "primary" : "ghost"} 
              className={cn("flex items-center gap-2 min-w-[140px]", isTimerRunning && "shadow-none")}
              onClick={() => setIsTimerRunning(!isTimerRunning)}
            >
              <Timer className={cn("h-4 w-4", isTimerRunning && "animate-spin-slow")} />
              {isTimerRunning ? formatTimer(timerSeconds) : "Start Timer"}
            </Button>
            {timerSeconds > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-error hover:bg-error/10"
                onClick={resetTimer}
              >
                Reset
              </Button>
            )}
          </div>
          <Button className="flex items-center gap-2" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Task
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6" isHoverable>
          <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Total Projects</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-on-surface">{projects.length}</span>
            <Badge variant="primary">Active</Badge>
          </div>
        </Card>
        <Card className="p-6" isHoverable>
          <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Active Tasks</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-on-surface">{activeTasksCount}</span>
            <Badge variant="secondary">In Progress</Badge>
          </div>
        </Card>
        <Card className="p-6" isHoverable>
          <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Completed Tasks</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-on-surface">{completedTasksCount.toString().padStart(2, '0')}</span>
            <Badge variant="success">Finalized</Badge>
          </div>
        </Card>
        <Card className="p-6" isHoverable>
          <p className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Total Time Tracked</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-on-surface">{totalHours}h</span>
            <Badge variant="tertiary">Billable</Badge>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card variant="low" className="lg:col-span-2 p-8 relative overflow-hidden">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h3 className="font-bold text-lg text-on-surface">Productivity Trends</h3>
              <p className="text-sm text-on-surface-variant">Time spent over the last 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Focus Hours</span>
            </div>
          </div>
          <div className="flex items-end justify-between h-48 gap-4 px-2">
            {dashboardStats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center gap-3 flex-1">
                <div 
                  className={cn(
                    "w-full rounded-t-lg transition-all duration-500 cursor-pointer",
                    i === dashboardStats.length - 1 ? "bg-primary" : "bg-primary/20 hover:bg-primary/40"
                  )}
                  style={{ height: `${Math.max((stat.minutes / maxMinutes) * 150, 4)}px` }}
                  title={`${Math.floor(stat.minutes / 60)}h ${stat.minutes % 60}m`}
                />
                <span className="text-[10px] font-bold text-outline uppercase">{stat.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-on-surface">Recent Activity</h3>
            <button className="text-primary text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="space-y-6 flex-1 overflow-y-auto max-h-[400px] pr-2 scrollbar-none">
            {activities.length > 0 ? activities.map((activity) => (
              <div key={activity.id} className="flex gap-4 group">
                <div className="relative shrink-0">
                  <img 
                    src={activity.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(activity.user.name)}&background=random`} 
                    alt={activity.user.name} 
                    className="h-8 w-8 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className={cn(
                    "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-surface flex items-center justify-center text-white",
                    activity.type === 'complete' && 'bg-emerald-500',
                    activity.type === 'comment' && 'bg-blue-500',
                    activity.type === 'archive' && 'bg-slate-400',
                    activity.type === 'create' && 'bg-primary',
                    activity.type === 'update' && 'bg-amber-500'
                  )}>
                    {activity.type === 'complete' && <CheckCircle2 className="h-2 w-2" />}
                    {activity.type === 'comment' && <MessageSquare className="h-2 w-2" />}
                    {activity.type === 'archive' && <Archive className="h-2 w-2" />}
                    {activity.type === 'create' && <Plus className="h-2 w-2" />}
                    {activity.type === 'update' && <TrendingUp className="h-2 w-2" />}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-on-surface">
                    <span className="font-bold">{activity.user.name.split(' ')[0]}</span> {activity.action} <span className="text-primary font-medium">{activity.target}</span>
                  </p>
                  <p className="text-[10px] text-outline mt-1 uppercase font-bold tracking-tight">
                    {formatDistanceToNow(activity.timestamp)}
                  </p>
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-10">
                <LayoutGrid className="h-12 w-12 text-outline/20 mb-4" />
                <p className="text-xs font-bold uppercase tracking-widest text-outline">No recent events</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Add Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Task"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={confirmAddTask}>Create Task</Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 scrollbar-none">
          <div className="flex gap-4 items-start">
            <div className="flex-1">
              <Input 
                label="Task Title" 
                placeholder="What needs to be done?" 
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                error={errors.title}
                autoFocus
              />
            </div>
            <div className="w-32">
              <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Type</label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary/50"
                value={newTask.type}
                onChange={(e) => setNewTask({ ...newTask, type: e.target.value as any })}
              >
                {TASK_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Description</label>
                <RichTextEditor
                  value={newTask.description}
                  onChange={(val) => setNewTask({ ...newTask, description: val })}
                  placeholder="Task details..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Acceptance Criteria</label>
                <RichTextEditor
                  value={newTask.acceptanceCriteria}
                  onChange={(val) => setNewTask({ ...newTask, acceptanceCriteria: val })}
                  placeholder="What defines success?"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Priority</label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary/50"
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <TimeEstimatePicker 
                  label="Original Estimate"
                  value={newTask.originalEstimate}
                  onChange={(val) => setNewTask({ ...newTask, originalEstimate: val })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Start Date"
                  type="date"
                  value={newTask.startDate}
                  onChange={(e) => setNewTask({ ...newTask, startDate: e.target.value })}
                />
                <Input 
                  label="Due Date"
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Assignees</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newTask.assignees.map(user => (
                    <Badge key={user.id} variant="secondary" className="pl-1 py-1 pr-2 flex items-center gap-2">
                      <img src={user.avatar} className="w-4 h-4 rounded-full" alt="" />
                      {user.name}
                      <button 
                        onClick={() => setNewTask({ ...newTask, assignees: newTask.assignees.filter(u => u.id !== user.id) })}
                        className="hover:text-error transition-colors"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
                <select
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/50"
                  onChange={(e) => {
                    const member = projectMembers.find(m => m.user.id === e.target.value);
                    if (member && !newTask.assignees.find(u => u.id === member.user.id)) {
                      setNewTask({ ...newTask, assignees: [...newTask.assignees, member.user] });
                    }
                    e.target.value = "";
                  }}
                  value=""
                >
                  <option value="" disabled>Add Assignee...</option>
                  {projectMembers.map(m => (
                    <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Report To</label>
                <select
                  className={cn(
                    "w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/50",
                    errors.reporter && "border-error/50"
                  )}
                  value={newTask.reporter?.id || ''}
                  onChange={(e) => {
                    const member = projectMembers.find(m => m.user.id === e.target.value);
                    setNewTask({ ...newTask, reporter: member?.user });
                  }}
                >
                  <option value="" disabled>Select Reporter...</option>
                  {projectMembers.map(m => (
                    <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                  ))}
                </select>
                {errors.reporter && <p className="text-[10px] text-error mt-1">{errors.reporter}</p>}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-8 flex items-center gap-8">
          <div className="h-16 w-16 rounded-2xl primary-gradient flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/20">
            <TrendingUp className="h-8 w-8" />
          </div>
          <div>
            <h4 className="font-bold text-on-surface text-lg">Deep Work Sprint</h4>
            <p className="text-sm text-on-surface-variant mb-4">You have a clear schedule today. Start a focused sprint now.</p>
            <button className="text-primary font-bold text-sm flex items-center gap-1 group">
              Initialize Session 
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Card>

        <Card variant="low" className="p-8 flex items-center gap-8 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-opacity-5">
          <div className="h-16 w-16 rounded-2xl bg-secondary-container flex items-center justify-center text-primary shrink-0">
            <LayoutGrid className="h-8 w-8" />
          </div>
          <div>
            <h4 className="font-bold text-on-surface text-lg">System Health</h4>
            <p className="text-sm text-on-surface-variant mb-4">All workspace integrations are synced and active.</p>
            <div className="flex -space-x-2">
              {[Folder, MessageSquare, Timer].map((Icon, i) => (
                <div key={i} className="h-6 w-6 rounded-full bg-surface-container-high border-2 border-surface flex items-center justify-center text-outline">
                  <Icon className="h-3 w-3" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
