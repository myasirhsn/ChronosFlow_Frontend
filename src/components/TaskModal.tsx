import React, { useState } from 'react';
import { Modal } from './Modal';
import { Task, User, Comment } from '../types';
import { useAppContext } from '../AppContext';
import { Button } from './Button';
import { Input } from './Input';
import { Badge } from './Badge';
import { RichTextEditor } from './RichTextEditor';
import { TimeEstimatePicker } from './TimeEstimatePicker';
import { Calendar, Clock, User as UserIcon, MessageSquare, Trash2, Plus, Send, FileText, CheckSquare, Bug, Zap, ChevronDown, UserPlus } from 'lucide-react';
import { cn } from '../lib/utils';

interface TaskModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
}

const TASK_TYPES: { id: Task['type']; label: string; icon: any; color: string }[] = [
  { id: 'task', label: 'Task', icon: CheckSquare, color: 'text-blue-500' },
  { id: 'story', label: 'Story', icon: FileText, color: 'text-emerald-500' },
  { id: 'bug', label: 'Bug', icon: Bug, color: 'text-rose-500' },
  { id: 'feature', label: 'Feature', icon: Zap, color: 'text-amber-500' },
];

export const TaskModal: React.FC<TaskModalProps> = ({ task, isOpen, onClose }) => {
  if (!task) return null;
  
  const { 
    updateTask, 
    deleteTask, 
    addComment,
    addTimeLog, 
    toggleReaction, 
    projectMembers, 
    currentUser,
    updateTaskStatus,
    activeProject,
    sendInvite,
    users,
    joinMember,
    formatRole,
    isStatusTransitionAllowed
  } = useAppContext();
  
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'timelog'>('details');
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [newTimeLog, setNewTimeLog] = useState({ duration: '', description: '' });
  const [localTask, setLocalTask] = useState<Task>(task);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync localTask when the main task prop changes
  React.useEffect(() => {
    setLocalTask(task);
  }, [task]);

  const isDirty = React.useMemo(() => {
    // Stringify is okay for simple shallow objects, but let's be careful with fields we care about
    const fieldsToCompare: (keyof Task)[] = ['title', 'description', 'type', 'priority', 'status', 'originalEstimate', 'startDate', 'dueDate', 'acceptanceCriteria'];
    return fieldsToCompare.some(key => JSON.stringify(localTask[key]) !== JSON.stringify(task[key])) || 
           JSON.stringify(localTask.assignees.map(u => u.id).sort()) !== JSON.stringify(task.assignees.map(u => u.id).sort()) ||
           localTask.reporter?.id !== task.reporter?.id ||
           localTask.sqa?.id !== task.sqa?.id;
  }, [localTask, task]);

  const myMember = projectMembers.find(m => m.userId === currentUser?.id);
  const myRole = myMember?.role;

  const handleLocalUpdate = (updates: Partial<Task>) => {
    setLocalTask(prev => ({ ...prev, ...updates }));
  };

  const handleSave = async () => {
    if (!isDirty) return;
    setIsSaving(true);
    try {
      const updates: Partial<Task> = {};
      const fields: (keyof Task)[] = ['title', 'description', 'type', 'priority', 'status', 'originalEstimate', 'startDate', 'dueDate', 'acceptanceCriteria', 'assignees', 'reporter', 'sqa'];
      
      fields.forEach(key => {
        if (JSON.stringify(localTask[key]) !== JSON.stringify(task[key])) {
          (updates as any)[key] = localTask[key];
        }
      });
      
      await updateTask(task.id, updates);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addComment(task.id, newComment.trim());
    setNewComment('');
  };

  const handleAddReply = (parentId: string) => {
    if (!replyContent.trim()) return;
    addComment(task.id, replyContent.trim(), parentId);
    setReplyContent('');
    setReplyingTo(null);
  };

  const commentTree = React.useMemo(() => {
    const comments = task.comments || [];
    const map = new Map<string, (Comment & { children: any[] })>();
    const roots: any[] = [];

    comments.forEach(c => map.set(c.id, { ...c, children: [] }));
    comments.forEach(c => {
      if (c.parentId && map.has(c.parentId)) {
        map.get(c.parentId)!.children.push(map.get(c.id));
      } else {
        roots.push(map.get(c.id));
      }
    });

    return roots;
  }, [task?.comments]);

  const handleAddTimeLog = async () => {
    if (!newTimeLog.duration.trim() || !currentUser) return;
    await addTimeLog(task.id, newTimeLog.duration, newTimeLog.description);
    setNewTimeLog({ duration: '', description: '' });
  };

  const parseToMinutes = (duration: string | null) => {
    if (!duration) return 0;
    let total = 0;
    const parts = duration.toLowerCase().split(' ');
    parts.forEach(part => {
      if (part.endsWith('h')) total += parseInt(part) * 60;
      else if (part.endsWith('m')) total += parseInt(part);
      else if (!isNaN(parseInt(part))) total += parseInt(part);
    });
    return total;
  };

  const totalSpentTime = React.useMemo(() => {
    if (!task.timeLogs || task.timeLogs.length === 0) return '0h';
    let totalMinutes = 0;
    task.timeLogs.forEach(log => {
      totalMinutes += parseToMinutes(log.duration);
    });
    
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }, [task.timeLogs]);

  const calculateRemainingTime = () => {
    const original = parseToMinutes(localTask.originalEstimate);
    const tracked = parseToMinutes(totalSpentTime);
    const diff = original - tracked;
    
    if (diff <= 0) return '0h';
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const taskType = TASK_TYPES.find(t => t.id === localTask.type) || TASK_TYPES[0];
  const TypeIcon = taskType.icon;

  const formatDateForInput = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const memberMap = React.useMemo(() => {
    const map = new Map<string, string>();
    projectMembers.forEach(m => map.set(m.userId, m.role));
    return map;
  }, [projectMembers]);

  const handleDateUpdate = (field: 'startDate' | 'dueDate', value: string) => {
    const d = new Date(value);
    const isoString = isNaN(d.getTime()) ? undefined : d.toISOString();
    handleLocalUpdate({ [field]: isoString });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3 pr-8 w-full">
          <div className={cn("p-1.5 rounded-lg bg-surface-container-high", taskType.color)}>
            <TypeIcon className="h-4 w-4" />
          </div>
          <span className="text-outline font-mono text-sm">{localTask.id}</span>
          <span>{localTask.title}</span>
          {isDirty && (
            <Button size="sm" onClick={handleSave} isLoading={isSaving} className="ml-auto h-8 px-3 text-[10px] animate-in fade-in zoom-in-95">
              UPDATE TASK
            </Button>
          )}
        </div>
      }
      size="lg"
    >
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="flex border-b border-outline-variant/10">
            {(['details', 'comments', 'timelog'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
                  activeTab === tab 
                    ? "border-primary text-primary" 
                    : "border-transparent text-outline hover:text-on-surface-variant"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'details' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <div className="flex gap-4 items-start">
                <div className="flex-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Task Title</label>
                  <Input
                    value={localTask.title}
                    onChange={(e) => handleLocalUpdate({ title: e.target.value })}
                    className="h-10 text-lg font-bold"
                  />
                </div>
                <div className="w-32">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Type</label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary/50"
                    value={localTask.type}
                    onChange={(e) => handleLocalUpdate({ type: e.target.value as any })}
                  >
                    {TASK_TYPES.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Description</label>
                <RichTextEditor
                  value={localTask.description || ''}
                  onChange={(val) => handleLocalUpdate({ description: val })}
                  placeholder="Add a more detailed description..."
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Acceptance Criteria</label>
                <RichTextEditor
                  value={localTask.acceptanceCriteria || ''}
                  onChange={(val) => handleLocalUpdate({ acceptanceCriteria: val })}
                  placeholder="What defines success for this task?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Priority</label>
                  <select
                    className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary/50"
                    value={localTask.priority}
                    onChange={(e) => handleLocalUpdate({ priority: e.target.value as any })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <TimeEstimatePicker
                  label="Original Estimate"
                  value={localTask.originalEstimate || '0h'}
                  onChange={(val) => handleLocalUpdate({ originalEstimate: val })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Start Date</label>
                  <Input
                    type="date"
                    value={formatDateForInput(localTask.startDate)}
                    onChange={(e) => handleLocalUpdate({ startDate: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Due Date</label>
                  <Input
                    type="date"
                    value={formatDateForInput(localTask.dueDate)}
                    onChange={(e) => handleLocalUpdate({ dueDate: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <div className="flex gap-3">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleAddComment}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                {commentTree.map((comment) => (
                  <CommentItem 
                    key={comment.id} 
                    comment={comment} 
                    onReply={(id) => setReplyingTo(id)}
                    replyingTo={replyingTo}
                    replyContent={replyContent}
                    onReplyChange={(val) => setReplyContent(val)}
                    onReplySubmit={handleAddReply}
                    onToggleReaction={toggleReaction}
                    currentUser={currentUser}
                  />
                ))}
                {(!task.comments || task.comments.length === 0) && (
                  <div className="text-center py-8 text-outline italic text-sm">No comments yet.</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'timelog' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/10">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-1 block">Original Estimate</label>
                  <div className="text-xl font-bold text-on-surface">{localTask.originalEstimate || '0h'}</div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/10">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-1 block">Spent Time</label>
                  <div className="text-xl font-bold text-primary">{totalSpentTime}</div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/10">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-1 block">Remaining</label>
                  <div className={cn("text-xl font-bold", parseToMinutes(localTask.originalEstimate) - parseToMinutes(totalSpentTime) < 0 ? "text-error" : "text-emerald-500")}>
                    {calculateRemainingTime()}
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-low rounded-2xl p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Duration"
                    placeholder="e.g. 1h 30m"
                    value={newTimeLog.duration}
                    onChange={(e) => setNewTimeLog({ ...newTimeLog, duration: e.target.value })}
                  />
                  <div className="flex items-end">
                    <Button className="w-full" onClick={handleAddTimeLog}>
                      <Plus className="h-4 w-4 mr-2" /> Log Time
                    </Button>
                  </div>
                </div>
                <Input
                  label="Work Description"
                  placeholder="What did you work on?"
                  value={newTimeLog.description}
                  onChange={(e) => setNewTimeLog({ ...newTimeLog, description: e.target.value })}
                />
              </div>

              <div className="space-y-3">
                {(task.timeLogs || []).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-surface-container-high/30 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-primary" />
                      <div>
                        <div className="text-sm font-bold text-on-surface">{log.duration}</div>
                        <div className="text-[10px] text-outline uppercase font-bold tracking-widest">{log.date} • {log.user?.name}</div>
                      </div>
                    </div>
                    {log.description && <div className="text-xs text-on-surface-variant italic">{log.description}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-full md:w-64 space-y-6">
          <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <label className="text-[10px] font-bold uppercase tracking-widest text-outline">Status</label>
              {localTask.status === 'done' && <Badge variant="tertiary" className="text-[9px]">LOCKED</Badge>}
            </div>
            <div className="relative">
              <button
                onClick={() => localTask.status !== 'done' && setIsUpdating(!isUpdating)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-2.5 bg-surface-container-high rounded-xl text-sm font-bold border border-outline-variant/20 transition-all",
                  localTask.status === 'done' ? "cursor-not-allowed opacity-80" : "hover:border-primary/30"
                )}
              >
                <span className="capitalize">{localTask.status.replace('-', ' ')}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", isUpdating && "rotate-180")} />
              </button>

              {isUpdating && (
                <div className="absolute top-full left-0 right-0 mt-2 py-2 bg-surface-container-highest border border-outline-variant/20 rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95">
                  {['backlog', 'todo', 'in-progress', 'review', 'staging', 'done'].map((s) => {
                    const allowed = isStatusTransitionAllowed(localTask, s);
                    return (
                      <button
                        key={s}
                        disabled={!allowed}
                        onClick={() => {
                          updateTaskStatus(localTask.id, s as any);
                          setIsUpdating(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2 text-xs capitalize transition-colors flex items-center justify-between",
                          localTask.status === s ? "text-primary font-bold bg-primary/5" : "text-on-surface hover:bg-surface-container-high",
                          !allowed && "opacity-30 cursor-not-allowed grayscale"
                        )}
                      >
                        {s.replace('-', ' ')}
                        {!allowed && <Clock className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {isDirty && (
            <Button className="w-full bg-primary py-3 font-bold text-xs animate-in slide-in-from-top-2" onClick={handleSave} isLoading={isSaving}>
              SAVE CHANGES
            </Button>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block flex items-center gap-2">
                <UserIcon className="h-3 w-3" /> Assignees
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {localTask.assignees.map(user => (
                  <Badge key={user.id} variant="secondary" className="pl-1 py-1 pr-2 flex items-center gap-2">
                    <img src={user.avatar} className="w-4 h-4 rounded-full" alt="" />
                    {user.name}
                    <button 
                      onClick={() => handleLocalUpdate({ assignees: localTask.assignees.filter(u => u.id !== user.id) })}
                      className="hover:text-error transition-colors"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <select
                className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/50"
                onChange={async (e) => {
                  const selectedUser = users.find(u => u.id === e.target.value);
                  if (selectedUser && activeProject) {
                    if (!memberMap.has(selectedUser.id)) {
                      await joinMember(selectedUser.id, activeProject.id, 'DEVELOPER');
                    }
                    if (!localTask.assignees.find(u => u.id === selectedUser.id)) {
                      handleLocalUpdate({ assignees: [...localTask.assignees, selectedUser] });
                    }
                  }
                  e.target.value = "";
                }}
                value=""
              >
                <option value="" disabled>Add Assignee...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} {memberMap.has(u.id) ? `(${formatRole(memberMap.get(u.id)!)})` : '(Not in project)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">Reporter</label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/50"
                value={localTask.reporter?.id || ''}
                onChange={async (e) => {
                  const selectedUser = users.find(u => u.id === e.target.value);
                  if (selectedUser && activeProject) {
                    if (!memberMap.has(selectedUser.id)) {
                      await joinMember(selectedUser.id, activeProject.id, 'TEAM_LEAD');
                    }
                    handleLocalUpdate({ reporter: selectedUser });
                  }
                }}
              >
                <option value="" disabled>Select Reporter...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} {memberMap.has(u.id) ? `(${formatRole(memberMap.get(u.id)!)})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-outline mb-2 block">SQA</label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/50"
                value={localTask.sqa?.id || ''}
                onChange={async (e) => {
                  const selectedUser = users.find(u => u.id === e.target.value);
                  if (selectedUser && activeProject) {
                    if (!memberMap.has(selectedUser.id)) {
                      await joinMember(selectedUser.id, activeProject.id, 'SQA');
                    }
                    handleLocalUpdate({ sqa: selectedUser });
                  }
                }}
              >
                <option value="" disabled>Select SQA...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} {memberMap.has(u.id) ? `(${formatRole(memberMap.get(u.id)!)})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-6 border-t border-outline-variant/10 space-y-3">
            {activeProject?.creatorId === currentUser?.id && (
              <Button 
                variant="secondary" 
                className="w-full border-primary/20 hover:bg-primary/5 text-primary"
                onClick={() => {
                  const email = prompt("Enter email to invite:");
                  const role = prompt("Enter role (DEVELOPER, TEAM_LEAD, SQA):", "DEVELOPER");
                  if (email && role) {
                    sendInvite(email, role.toUpperCase()).then(() => alert("Invite sent!")).catch(e => alert(e.message));
                  }
                }}
              >
                <UserPlus className="h-4 w-4 mr-2" /> Invite Member
              </Button>
            )}
            <Button 
              variant="secondary" 
              className="w-full text-error hover:bg-error/10 hover:text-error border-error/20"
              onClick={() => {
                if (confirm('Are you sure you want to delete this task?')) {
                  deleteTask(task.id);
                  onClose();
                }
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete Task
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

const CommentItem: React.FC<{
  comment: any;
  onReply: (id: string) => void;
  replyingTo: string | null;
  replyContent: string;
  onReplyChange: (val: string) => void;
  onReplySubmit: (id: string) => void;
  onToggleReaction: (id: string, emoji: string) => void;
  currentUser: User | null;
  depth?: number;
}> = ({ comment, onReply, replyingTo, replyContent, onReplyChange, onReplySubmit, onToggleReaction, currentUser, depth = 0 }) => {
  const REACTIONS = ['👍', '❤️', '🔥', '🚀', '👀', '🎉'];
  
  const groupedReactions = React.useMemo(() => {
    const groups: Record<string, { emoji: string, count: number, users: string[], hasReacted: boolean }> = {};
    (comment.reactions || []).forEach((r: any) => {
      if (!groups[r.emoji]) {
        groups[r.emoji] = { emoji: r.emoji, count: 0, users: [], hasReacted: false };
      }
      groups[r.emoji].count++;
      groups[r.emoji].users.push(r.user.name);
      if (r.user.id === currentUser?.id) groups[r.emoji].hasReacted = true;
    });
    return Object.values(groups);
  }, [comment.reactions, currentUser]);

  return (
    <div className={cn("space-y-3", depth > 0 && "ml-8 border-l border-outline-variant/10 pl-4")}>
      <div className="flex gap-3 group/item">
        <img src={comment.user?.avatar || `https://ui-avatars.com/api/?name=${comment.user?.name}`} className="w-8 h-8 rounded-full object-cover shrink-0" alt="" />
        <div className="flex-1 bg-surface-container-low rounded-2xl p-3 hover:bg-surface-container transition-colors">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-on-surface">{comment.user?.name}</span>
            <span className="text-[10px] text-outline">{comment.timestamp}</span>
          </div>
          <p className="text-sm text-on-surface-variant mb-2">{comment.content}</p>
          
          <div className="flex flex-wrap gap-1.5 items-center">
            {groupedReactions.map(group => (
              <button
                key={group.emoji}
                onClick={() => onToggleReaction(comment.id, group.emoji)}
                className={cn(
                  "flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] border transition-all",
                  group.hasReacted 
                    ? "bg-primary/10 border-primary/30 text-primary" 
                    : "bg-surface-container-high border-outline-variant/10 text-outline hover:border-outline-variant/40"
                )}
                title={group.users.join(', ')}
              >
                <span>{group.emoji}</span>
                <span className="font-bold">{group.count}</span>
              </button>
            ))}
            
            <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity ml-auto">
              {REACTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => onToggleReaction(comment.id, emoji)}
                  className="text-xs hover:scale-125 transition-transform grayscale hover:grayscale-0"
                >
                  {emoji}
                </button>
              ))}
              <button 
                onClick={() => onReply(comment.id)}
                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:text-primary-variant transition-colors pl-2 border-l border-outline-variant/20"
              >
                Reply
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {replyingTo === comment.id && (
        <div className="ml-11 flex gap-2 animate-in slide-in-from-top-2">
          <Input 
            placeholder="Write a reply..."
            value={replyContent}
            onChange={(e) => onReplyChange(e.target.value)}
            className="flex-1"
            autoFocus
          />
          <Button size="sm" onClick={() => onReplySubmit(comment.id)}>
            <Send className="h-3 w-3" />
          </Button>
        </div>
      )}

      {comment.children && comment.children.length > 0 && (
        <div className="space-y-3">
          {comment.children.map((child: any) => (
            <CommentItem 
              key={child.id} 
              comment={child} 
              onReply={onReply}
              replyingTo={replyingTo}
              replyContent={replyContent}
              onReplyChange={onReplyChange}
              onReplySubmit={onReplySubmit}
              onToggleReaction={onToggleReaction}
              currentUser={currentUser}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
