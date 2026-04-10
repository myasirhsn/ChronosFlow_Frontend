import { Users, Mail, MessageSquare, MoreVertical, Plus, Search, Filter, ChevronDown, Check, UserMinus, UserX, UserCheck } from 'lucide-react';
import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useAppContext } from '../AppContext';
import { InviteModal } from '../components/InviteModal';
import { ProjectMember } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { DisabledBanner } from '../components/DisabledBanner';
import { ConfirmModal } from '../components/ConfirmModal';

export const Team = () => {
  const { 
    projectMembers, 
    activeProject, 
    setActiveProject, 
    projects, 
    currentUserRole, 
    formatRole, 
    currentUser,
    updateMemberStatus,
    removeMember
  } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [activeMemberMenu, setActiveMemberMenu] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; userId: string; name: string } | null>(null);
  
  const projectRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleChatWithMember = async (memberId: string) => {
    if (!currentUser) return;
    try {
      await api.post('/chat/conversations', {
        participantIds: [currentUser.id, memberId],
        projectId: activeProject?.id,
      });
      navigate('/conversations');
    } catch (err) {
      console.error('Failed to start chat', err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (projectRef.current && !projectRef.current.contains(event.target as Node)) {
        setIsProjectDropdownOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMemberMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAdmin = activeProject?.creatorId === currentUser?.id;

  const filteredMembers = useMemo(() => {
    return projectMembers.filter(member => {
      const formattedRole = formatRole(member.role).toLowerCase();
      const matchesSearch = member.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        formattedRole.includes(searchQuery.toLowerCase());
      const matchesRole = !roleFilter || member.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [projectMembers, searchQuery, roleFilter, formatRole]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">Team Directory</h1>
          <p className="text-on-surface-variant font-medium">Manage your architectural collective for <span className="text-primary">{activeProject?.name}</span>.</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <Button variant="secondary" className="flex items-center gap-2" onClick={() => setIsInviteOpen(true)}>
              <Mail className="h-4 w-4" />
              Invite Member
            </Button>
          )}
          <Button className="flex items-center gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" />
            New Team
          </Button>
        </div>
      </header>

      {/* Project Selector & Search Bar */}
      <Card className="p-3 flex flex-col md:flex-row gap-4 items-center border-none shadow-sm bg-surface-container-high/40">
        <div className="relative w-full md:w-auto" ref={projectRef}>
          <button
            onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
            className="flex items-center gap-3 w-full md:w-auto min-w-[220px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high transition-all border border-outline-variant/10 group"
          >
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Users className="h-4 w-4" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-[10px] uppercase tracking-widest font-extrabold text-outline leading-none mb-1">Current Workspace</p>
              <p className="text-sm font-bold text-on-surface truncate">{activeProject?.name}</p>
            </div>
            <ChevronDown className={cn("h-4 w-4 text-outline transition-transform", isProjectDropdownOpen && "rotate-180")} />
          </button>

          <AnimatePresence>
            {isProjectDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full left-0 mt-2 w-full min-w-[260px] bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/20 z-50 overflow-hidden py-2"
              >
                <div className="px-4 py-2 mb-1 border-b border-outline-variant/10">
                  <p className="text-[10px] uppercase tracking-widest font-extrabold text-outline">Select Project</p>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {projects.map(p => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setActiveProject(p);
                        setIsProjectDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-all text-left group",
                        activeProject?.id === p.id ? "bg-primary/10" : ""
                      )}
                    >
                      <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs",
                        activeProject?.id === p.id ? "bg-primary text-white" : "bg-surface-container-high text-outline group-hover:bg-primary/20 group-hover:text-primary"
                      )}>
                        {p.name[0]}
                      </div>
                      <span className={cn(
                        "text-xs font-bold flex-1 truncate",
                        activeProject?.id === p.id ? "text-primary" : "text-on-surface-variant group-hover:text-on-surface"
                      )}>{p.name}</span>
                      {activeProject?.id === p.id && <Check className="h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative flex-1 w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-outline group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search members by name, role, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low/50 border-none rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-outline/50 font-medium"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto h-full">
          <div className="relative h-full flex items-center" ref={roleRef}>
            <button 
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-3 bg-surface-container-low/50 border border-outline-variant/10 rounded-xl px-4 py-2 hover:bg-surface-container-high transition-all group min-w-[140px]"
            >
              <Filter className={cn("h-3.5 w-3.5 text-outline transition-colors group-hover:text-primary", roleFilter && "text-primary")} />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface flex-1 text-left">
                {roleFilter ? formatRole(roleFilter) : 'Role: All'}
              </span>
              <ChevronDown className={cn("h-3 w-3 text-outline transition-transform", isRoleDropdownOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {isRoleDropdownOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-2 w-48 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/20 z-50 overflow-hidden py-2"
                >
                  {[
                    { label: 'All Members', value: null },
                    { label: 'Team Leads', value: 'TEAM_LEAD' },
                    { label: 'Developers', value: 'DEVELOPER' },
                    { label: 'SQA', value: 'SQA' }
                  ].map((option) => (
                    <button
                      key={option.label}
                      onClick={() => {
                        setRoleFilter(option.value);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 hover:bg-primary/5 transition-all text-left group",
                        roleFilter === option.value ? "bg-primary/5" : ""
                      )}
                    >
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        roleFilter === option.value ? "text-primary" : "text-on-surface-variant group-hover:text-on-surface"
                      )}>
                        {option.label}
                      </span>
                      {roleFilter === option.value && <Check className="h-3 w-3 text-primary" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Card>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMembers.map((member) => (
          <Card 
            key={member.userId} 
            className={cn(
              "p-6 group relative overflow-hidden border-none shadow-sm transition-all duration-300",
              !member.isActive && "bg-neutral-900/40 opacity-70 grayscale-[0.8]"
            )} 
            isHoverable
          >
            {isAdmin && member.userId !== currentUser?.id && (
              <div className="absolute top-0 right-0 p-4" ref={activeMemberMenu === member.userId ? menuRef : null}>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMemberMenu(activeMemberMenu === member.userId ? null : member.userId);
                  }}
                  className="text-outline hover:text-on-surface transition-colors p-1 rounded-lg hover:bg-surface-container-high"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>

                <AnimatePresence>
                  {activeMemberMenu === member.userId && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute top-full right-4 mt-1 w-48 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/20 z-50 overflow-hidden py-2"
                    >
                      <button
                        onClick={() => {
                          updateMemberStatus(member.userId, !member.isActive);
                          setActiveMemberMenu(null);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-all text-left group"
                      >
                        {member.isActive ? (
                          <>
                            <UserX className="h-4 w-4 text-amber-500" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-amber-500 transition-colors">Disable</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-4 w-4 text-emerald-500" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-emerald-500 transition-colors">Enable</span>
                          </>
                        )}
                      </button>

                      <div className="h-px bg-outline-variant/10 my-1 mx-2" />

                      <button
                        onClick={() => {
                          setConfirmModal({ isOpen: true, userId: member.userId, name: member.user.name });
                          setActiveMemberMenu(null);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/5 transition-all text-left group"
                      >
                        <UserMinus className="h-4 w-4 text-red-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-red-500 transition-colors">Remove</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border-2 border-surface shadow-md overflow-hidden">
                <span className="text-xl font-extrabold text-primary uppercase">
                  {member.user.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-on-surface">{member.user.name}</h3>
                <p className="text-xs text-on-surface-variant font-medium">{formatRole(member.role)}</p>
                <div className="flex gap-1 mt-2">
                  <Badge variant={member.isActive ? "primary" : "tertiary"} className="text-[8px] px-1.5 py-0">
                    {member.isActive ? 'Project Member' : 'Disabled'}
                  </Badge>
                  {member.role === 'TEAM_LEAD' && <Badge variant="secondary" className="text-[8px] px-1.5 py-0">Lead</Badge>}
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
                <span className="text-outline font-bold">Email</span>
                <span className="text-on-surface font-bold lowercase">{member.user.email}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
                <span className="text-outline font-bold">Project</span>
                <span className="text-on-surface font-bold truncate max-w-[150px]">{activeProject?.name}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
                <span className="text-outline font-bold">Joined</span>
                <span className="text-emerald-500 font-bold">{new Date(member.joinedAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-outline-variant/10">
              <Button
                variant="secondary"
                size="sm"
                className="flex-1 flex items-center justify-center gap-2 py-2"
                onClick={() => handleChatWithMember(member.userId)}
              >
                <MessageSquare className="h-4 w-4" /> <span className="text-[10px] font-bold uppercase tracking-widest">Chat</span>
              </Button>
              <Button variant="tertiary" size="sm" className="flex-1 flex items-center justify-center gap-2 py-2">
                <Mail className="h-4 w-4" /> <span className="text-[10px] font-bold uppercase tracking-widest">Email</span>
              </Button>
            </div>
          </Card>
        ))}

        {/* Add Member Card */}
        {isAdmin && (
          <Card
            onClick={() => setIsInviteOpen(true)}
            className="p-6 border-dashed border-2 border-outline-variant/30 flex flex-col items-center justify-center gap-4 hover:bg-surface-container-low hover:border-primary/50 transition-all cursor-pointer group shadow-none h-full min-h-[200px]"
          >
            <div className="h-16 w-16 rounded-2xl bg-surface-container-high flex items-center justify-center text-outline group-hover:text-primary group-hover:scale-110 transition-all">
              <Plus className="h-8 w-8" />
            </div>
            <div className="text-center">
              <p className="font-bold text-on-surface">Add Team Member</p>
              <p className="text-xs text-on-surface-variant font-medium">Expand your collective</p>
            </div>
          </Card>
        )}
      </div>

      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />

      <ConfirmModal
        isOpen={!!confirmModal?.isOpen}
        onClose={() => setConfirmModal(null)}
        onConfirm={() => confirmModal && removeMember(confirmModal.userId)}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${confirmModal?.name} from this project? This action cannot be undone and they will lose all access.`}
        confirmText="Remove Member"
      />
    </div>
  );
};
