import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { RichTextEditor } from '../components/RichTextEditor';
import { TimeEstimatePicker } from '../components/TimeEstimatePicker';
import { useAppContext } from '../AppContext';
import { format, addDays, startOfWeek, eachDayOfInterval, isSameDay, differenceInDays } from 'date-fns';
import { cn } from '../lib/utils';
import { Task, User } from '../types';

export const Timeline = () => {
  const { 
    tasks, 
    projects, 
    currentUser, 
    addTask, 
    projectMembers 
  } = useAppContext();
  
  const [viewStartDate, setViewStartDate] = useState(startOfWeek(new Date()));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Task Modal State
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

  const days = useMemo(() => eachDayOfInterval({
    start: viewStartDate,
    end: addDays(viewStartDate, 13), // 2 Week View
  }), [viewStartDate]);

  const upcomingMilestone = useMemo(() => {
    const futureTasks = tasks
      .filter(t => t.dueDate && new Date(t.dueDate) > new Date())
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    
    if (futureTasks.length === 0) return null;
    
    const target = futureTasks[0];
    const diff = differenceInDays(new Date(target.dueDate!), new Date());
    
    return {
      title: target.title,
      daysLeft: diff === 0 ? 'Due Today' : `In ${diff} days`,
      date: format(new Date(target.dueDate!), 'MMM d')
    };
  }, [tasks]);

  const totalEstimatedMinutes = useMemo(() => {
    return tasks.reduce((acc, task) => {
      const parts = (task.originalEstimate || '0h').toLowerCase().split(' ');
      let taskMins = 0;
      parts.forEach(part => {
        if (part.endsWith('h')) taskMins += parseInt(part) * 60;
        else if (part.endsWith('m')) taskMins += parseInt(part);
      });
      return acc + taskMins;
    }, 0);
  }, [tasks]);

  const confirmAddTask = async () => {
    if (newTask.title.trim() && currentUser) {
      const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? undefined : d.toISOString();
      };

      await addTask({
        ...newTask,
        title: newTask.title.trim(),
        dueDate: formatDate(newTask.dueDate),
        startDate: formatDate(newTask.startDate),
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
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">Architectural Roadmap</h1>
          <p className="text-on-surface-variant font-medium">Visualization of your live project schedule and dependencies.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center bg-surface-container-low rounded-lg p-1 border border-outline-variant/10">
            <button 
              onClick={() => setViewStartDate(prev => addDays(prev, -7))}
              className="p-1.5 hover:bg-surface-container-high rounded-md transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant min-w-[120px] text-center">
              {format(viewStartDate, 'MMM d')} - {format(addDays(viewStartDate, 13), 'MMM d, yyyy')}
            </span>
            <button 
              onClick={() => setViewStartDate(prev => addDays(prev, 7))}
              className="p-1.5 hover:bg-surface-container-high rounded-md transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Button className="flex items-center gap-2" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Schedule Task
          </Button>
        </div>
      </header>

      <Card className="overflow-hidden border-outline-variant/10">
        <div className="overflow-x-auto">
          <div className="min-w-[1200px]">
            {/* Timeline Header */}
            <div className="grid grid-cols-[240px_1fr] border-b border-outline-variant/10">
              <div className="p-4 border-r border-outline-variant/10 bg-surface-container-low/50">
                <span className="text-[10px] font-bold uppercase tracking-widest text-outline">Projects & Live Tasks</span>
              </div>
              <div className="flex">
                {days.map((day, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex-1 min-w-[80px] p-4 text-center border-r border-outline-variant/10 last:border-r-0",
                      isSameDay(day, new Date()) && "bg-primary/5"
                    )}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-outline mb-1">
                      {format(day, 'EEE')}
                    </p>
                    <p className={cn(
                      "text-sm font-bold",
                      isSameDay(day, new Date()) ? "text-primary" : "text-on-surface"
                    )}>
                      {format(day, 'd')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline Body */}
            <div className="divide-y divide-outline-variant/10">
              {projects.length > 0 ? projects.map((project) => (
                <div key={project.id} className="grid grid-cols-[240px_1fr]">
                  <div className="p-4 border-r border-outline-variant/10 bg-surface-container-low/30 flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-sm font-bold text-on-surface truncate pr-2">{project.name}</span>
                  </div>
                  <div className="relative flex flex-col min-h-[100px] py-4">
                    {/* Grid Lines */}
                    <div className="absolute inset-0 flex pointer-events-none">
                      {days.map((_, i) => (
                        <div key={i} className="flex-1 border-r border-outline-variant/5 last:border-r-0" />
                      ))}
                    </div>
                    
                    {/* Live Task Bars */}
                    <div className="relative space-y-3 px-1">
                      {tasks.filter(t => t.projectId === project.id).map((task) => {
                        // FIX: Use creation date or current day if startDate/dueDate missing
                        const taskStart = task.startDate ? new Date(task.startDate) : new Date();
                        const taskEnd = task.dueDate ? new Date(task.dueDate) : addDays(taskStart, 1);
                        
                        // Calculate positions relative to viewStartDate
                        const startOffset = differenceInDays(taskStart, viewStartDate);
                        const duration = Math.max(1, differenceInDays(taskEnd, taskStart) + 1);
                        
                        // Check if visible in current 14-day range
                        if (startOffset + duration < 0 || startOffset > 13) return null;
                        
                        const leftPos = Math.max(0, startOffset) * (100 / 14);
                        const width = Math.min(14 - Math.max(0, startOffset), duration + Math.min(0, startOffset)) * (100 / 14);

                        return (
                          <div 
                            key={task.id}
                            className="relative h-10 rounded-xl primary-gradient p-3 shadow-lg shadow-primary/20 flex items-center gap-2 cursor-pointer hover:scale-[1.01] transition-all z-10 overflow-hidden group mb-1"
                            style={{ 
                              marginLeft: `${leftPos}%`, 
                              width: `${width}%`,
                              minWidth: '120px'
                            }}
                          >
                            <Clock className="h-3 w-3 text-white/70 shrink-0" />
                            <span className="text-[11px] font-bold text-white truncate">{task.title}</span>
                            <Badge className="ml-auto bg-white/20 text-white border-none text-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                              {task.status.toUpperCase()}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-20 text-center opacity-30">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-4" />
                  <p className="font-bold uppercase tracking-widest text-xs">No active projects found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <CalendarIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Upcoming Milestone</p>
            {upcomingMilestone ? (
              <>
                <p className="text-sm font-bold text-on-surface truncate max-w-[200px]">{upcomingMilestone.title}</p>
                <p className="text-xs text-on-surface-variant font-medium">{upcomingMilestone.daysLeft} • {upcomingMilestone.date}</p>
              </>
            ) : (
              <p className="text-sm font-bold text-on-surface-variant">No pending deadlines</p>
            )}
          </div>
        </Card>
        <Card className="p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-secondary-container flex items-center justify-center text-primary">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Total Estimated Time</p>
            <p className="text-sm font-bold text-on-surface">{Math.floor(totalEstimatedMinutes / 60)}h {totalEstimatedMinutes % 60}m</p>
            <p className="text-xs text-on-surface-variant font-medium">Across {tasks.length} live tasks</p>
          </div>
        </Card>
        <Card 
          className="p-6 flex items-center justify-center border-dashed border-2 border-outline-variant/30 hover:bg-surface-container-low transition-colors cursor-pointer group"
          onClick={() => setIsAddModalOpen(true)}
        >
          <Plus className="h-5 w-5 text-outline mr-2 group-hover:text-primary transition-colors" />
          <span className="text-xs font-bold uppercase tracking-widest text-outline group-hover:text-primary transition-colors">Add New Milestone</span>
        </Card>
      </div>

      {/* Add Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule New Roadmap Task"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={confirmAddTask}>Schedule Task</Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 scrollbar-none">
          <Input 
            label="Task Title" 
            placeholder="Roadmap milestone title..." 
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            autoFocus
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Description</label>
                <RichTextEditor
                  value={newTask.description}
                  onChange={(val) => setNewTask({ ...newTask, description: val })}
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

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Assignees</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newTask.assignees.map(user => (
                    <Badge key={user.id} variant="secondary" className="pl-1 py-1 pr-2 flex items-center gap-2">
                      <img src={user.avatar} className="w-4 h-4 rounded-full" alt="" />
                      {user.name}
                      <button 
                        onClick={() => setNewTask({ ...newTask, assignees: newTask.assignees.filter(u => u.id !== user.id) })}
                        className="hover:text-error transition-colors text-xs"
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
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
