import { Filter, Plus, MoreHorizontal, Calendar, Clock, Edit3, Search, X, MessageSquare, FileText, CheckSquare, Bug, Zap, Users } from 'lucide-react';
import { useState, useMemo, useRef, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { TaskModal } from '../components/TaskModal';
import { ProjectModal } from '../components/ProjectModal';
import { InviteModal } from '../components/InviteModal';
import { RichTextEditor } from '../components/RichTextEditor';
import { TimeEstimatePicker } from '../components/TimeEstimatePicker';
import { cn } from '../lib/utils';
import { useAppContext } from '../AppContext';
import { Task, User } from '../types';
import { format } from 'date-fns';


const COLUMNS: { id: Task['status']; label: string; color: string }[] = [
  { id: 'backlog', label: 'Backlog', color: 'bg-slate-500' },
  { id: 'todo', label: 'To Do', color: 'bg-slate-300' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-blue-500' },
  { id: 'review', label: 'Review', color: 'bg-orange-400' },
  { id: 'staging', label: 'Staging', color: 'bg-indigo-500' },
  { id: 'done', label: 'Done', color: 'bg-emerald-500' },
];

const TASK_TYPES: { id: Task['type']; label: string; icon: any; color: string }[] = [
  { id: 'task', label: 'Task', icon: CheckSquare, color: 'text-blue-500' },
  { id: 'story', label: 'Story', icon: FileText, color: 'text-emerald-500' },
  { id: 'bug', label: 'Bug', icon: Bug, color: 'text-rose-500' },
  { id: 'feature', label: 'Feature', icon: Zap, color: 'text-amber-500' },
];

export const KanbanBoard = () => {
  const { tasks, setTasks, projects, activeProject, setActiveProject, addTask, updateTaskStatus, currentUser, projectMembers, currentUserRole, isStatusTransitionAllowed, currentUserMembership } = useAppContext();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const projectDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(event.target as Node)) {
        setIsProjectDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // A disabled member can VIEW the board in read-only mode but cannot interact
  const isDisabled = currentUserMembership !== null && currentUserMembership !== undefined && !currentUserMembership.isActive;
  // New Task States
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

  // Filtering state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Filter by Active Project ProjectId
      const matchesProject = activeProject ? task.projectId === activeProject.id : true;
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           task.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchesProject && matchesSearch && matchesPriority;
    });
  }, [tasks, searchQuery, priorityFilter, activeProject]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const task = tasks.find(t => t.id === draggableId);
    if (!task) return;

    const newStatus = destination.droppableId as Task['status'];

    if (!isStatusTransitionAllowed(task, newStatus)) {
      return;
    }

    updateTaskStatus(draggableId, newStatus);

    // Reorder tasks within the same column or across columns
    const reorderedTasks = Array.from(tasks);
    const [movedTask] = reorderedTasks.splice(
      reorderedTasks.findIndex(t => t.id === draggableId),
      1
    );
    movedTask.status = newStatus;
    
    // Find where to insert in the new column
    const columnTasks = reorderedTasks.filter(t => t.status === newStatus);
    const otherTasks = reorderedTasks.filter(t => t.status !== newStatus);
    
    columnTasks.splice(destination.index, 0, movedTask);
    setTasks([...otherTasks, ...columnTasks]);
  };

  const handleAddTask = (status: Task['status']) => {
    setNewTask({
      title: '',
      description: '',
      acceptanceCriteria: '',
      priority: 'medium',
      status: status,
      type: 'task',
      dueDate: '',
      startDate: '',
      originalEstimate: '0h',
      assignees: currentUser ? [currentUser] : [],
      reporter: currentUser || undefined,
    });
    setErrors({});
    setIsAddModalOpen(true);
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
      // Ensure we send valid ISO dates or undefined to the backend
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
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 h-full flex flex-col">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-on-surface">Chronos Flow Board</h2>
          {projects.length > 0 && (
            <div className="flex items-center gap-2 mt-1 relative" ref={projectDropdownRef}>
              <button
                onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                className="flex items-center gap-2 bg-surface-container-low/40 border border-outline-variant/10 px-3 py-1.5 rounded-xl text-on-surface-variant font-medium hover:bg-surface-container-low hover:border-primary/30 transition-all cursor-pointer group"
              >
                <span>{activeProject?.name || 'Select Project'}</span>
                <Filter className={cn("h-3 w-3 transition-transform duration-300", isProjectDropdownOpen ? "rotate-180" : "")} />
              </button>

              <AnimatePresence>
                {isProjectDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-72 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/20 z-50 overflow-hidden py-2"
                  >
                    <div className="px-4 py-2 border-b border-outline-variant/10 mb-2">
                       <p className="text-[10px] font-bold uppercase tracking-widest text-outline">Switch Workspace</p>
                    </div>
                    {projects.map(p => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActiveProject(p);
                          setIsProjectDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-4 py-3 hover:bg-primary/5 transition-all text-left group",
                          activeProject?.id === p.id ? "bg-primary/10" : ""
                        )}
                      >
                        <span className={cn(
                          "text-sm font-medium transition-colors",
                          activeProject?.id === p.id ? "text-primary" : "text-on-surface-variant group-hover:text-on-surface"
                        )}>
                          {p.name}
                        </span>
                        {activeProject?.id === p.id && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                      </button>
                    ))}
                    <div className="h-px bg-outline-variant/10 my-2 mx-2" />
                    <button
                      onClick={() => {
                        setIsProjectModalOpen(true);
                        setIsProjectDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-500/5 transition-all text-left group"
                    >
                      <Plus className="h-4 w-4 text-emerald-500" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-emerald-500 transition-colors">Create Brand New</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {currentUserRole === 'TEAM_LEAD' && (
            <Button 
              variant="secondary" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={() => setIsInviteModalOpen(true)}
              disabled={!activeProject}
            >
              <Users className="h-4 w-4" /> Invite
            </Button>
          )}
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-outline group-focus-within:text-primary transition-colors" />
            <input 
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-surface-container-low border border-outline-variant/20 rounded-xl pl-10 pr-4 py-2 text-sm text-on-surface focus:outline-none focus:border-primary/50 w-64 transition-all"
            />
          </div>
          <Button 
            variant={showFilters ? "primary" : "secondary"} 
            size="sm" 
            className="flex items-center gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" /> Filter
          </Button>
          {!isDisabled && (
            <Button size="sm" className="flex items-center gap-2" onClick={() => handleAddTask('todo')}>
              <Plus className="h-4 w-4" /> Add Task
            </Button>
          )}
        </div>
      </header>

      {showFilters && (
        <div className="bg-surface-container-low border border-outline-variant/10 rounded-2xl p-4 flex flex-wrap gap-4 animate-in slide-in-from-top-2">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-outline">Priority</label>
            <div className="flex gap-2">
              {['all', 'low', 'medium', 'high', 'urgent'].map(p => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                    priorityFilter === p 
                      ? "bg-primary text-on-primary" 
                      : "bg-surface-container-high text-outline hover:text-on-surface-variant"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <Button variant="secondary" size="sm" className="self-end ml-auto" onClick={() => {
            setSearchQuery('');
            setPriorityFilter('all');
          }}>
            Reset Filters
          </Button>
        </div>
      )}

      {/* Add Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={`Add Task to ${COLUMNS.find(c => c.id === newTask.status)?.label}`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={confirmAddTask}>Create Task</Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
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

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
      />

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide select-none flex-1">
          {COLUMNS.map((column) => {
            const columnTasks = filteredTasks.filter(t => t.status === column.id);
            return (
              <div key={column.id} className="flex-shrink-0 w-[320px] flex flex-col gap-4">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span className={cn("w-2 h-2 rounded-full", column.color)} />
                    <h3 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant">{column.label}</h3>
                    <span className="bg-surface-container-high text-on-surface-variant text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button className="text-outline hover:text-on-surface transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={cn(
                        "flex-1 space-y-4 min-h-[200px] rounded-2xl transition-colors p-1",
                        snapshot.isDraggingOver && "bg-surface-container-low/30"
                      )}
                    >
                      {columnTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index} isDragDisabled={isDisabled}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...(isDisabled ? {} : provided.dragHandleProps)}
                              onClick={() => !isDisabled && setSelectedTaskId(task.id)}
                              style={isDisabled ? { cursor: 'default' } : {}}
                            >
                              <Card 
                                className={cn(
                                  "p-4 group border-transparent hover:border-outline-variant/20 transition-all",
                                  !isDisabled && "cursor-pointer active:scale-[0.98]",
                                  task.status === 'in-progress' && "border-l-4 border-l-primary",
                                  snapshot.isDragging && "shadow-2xl ring-2 ring-primary/20 rotate-1",
                                  isDisabled && "opacity-80 grayscale-[0.3]"
                                )}
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <Badge 
                                    variant={
                                      task.priority === 'high' || task.priority === 'urgent' ? 'tertiary' : 
                                      task.priority === 'medium' ? 'warning' : 'secondary'
                                    }
                                  >
                                    {task.priority}
                                  </Badge>
                                  <div className="flex items-center gap-2">
                                    {task.comments.length > 0 && (
                                      <div className="flex items-center gap-1 text-outline text-[10px] font-bold">
                                        <MessageSquare className="h-3 w-3" />
                                        {task.comments.length}
                                      </div>
                                    )}
                                    <button className="text-outline opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                                <h4 className="font-semibold text-on-surface leading-tight mb-4">{task.title}</h4>
                                
                                <div className="flex items-center justify-between pt-4 border-t border-outline-variant/5">
                                  <div className="flex -space-x-2">
                                    {task.assignees?.map((user) => (
                                      <img 
                                        key={user.id}
                                        src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`} 
                                        alt={user.name}
                                        className="w-6 h-6 rounded-full border-2 border-surface object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    ))}
                                  </div>
                                  <div className="flex items-center gap-3 text-outline">
                                    <div className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      <span className="text-[10px] font-bold uppercase tracking-tighter">
                                        {task.dueDate ? format(new Date(task.dueDate), 'dd MMM') : 'No date'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className={cn("h-3 w-3", (task.priority === 'high' || task.priority === 'urgent') && "text-error")} />
                                      <span className={cn("text-[10px] font-bold uppercase tracking-tighter", (task.priority === 'high' || task.priority === 'urgent') && "text-error")}>
                                        {task.timeTracked}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}

                      {!isDisabled && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddTask(column.id);
                          }}
                          className="w-full py-3 rounded-xl border-2 border-dashed border-outline-variant/20 text-outline font-bold text-[10px] uppercase tracking-widest hover:bg-surface-container-low hover:text-on-surface-variant transition-all flex items-center justify-center gap-2"
                        >
                          <Plus className="h-3 w-3" /> Add Task
                        </button>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}

          <div className="flex-shrink-0 w-[320px] pr-8">
            <button className="w-full h-16 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low text-outline hover:text-on-surface transition-all flex items-center justify-center gap-3 font-bold text-xs uppercase tracking-widest group">
              <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform" /> Add Column
            </button>
          </div>
        </div>
      </DragDropContext>

      <ProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
      />

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
      />

      {selectedTaskId && tasks.find(t => t.id === selectedTaskId) && (
        <TaskModal 
          isOpen={!!selectedTaskId} 
          onClose={() => setSelectedTaskId(null)} 
          task={tasks.find(t => t.id === selectedTaskId)!} 
        />
      )}
    </div>
  );
};
