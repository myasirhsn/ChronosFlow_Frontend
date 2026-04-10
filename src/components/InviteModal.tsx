import React, { useState, useMemo } from 'react';
import { Search, UserPlus, Mail, Check, User } from 'lucide-react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';
import { useAppContext } from '../AppContext';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose }) => {
  const { sendInvite, activeProject, users, joinMember, projectMembers, formatRole } = useAppContext();
  const [activeTab, setActiveTab] = useState<'new' | 'existing'>('new');
  const [email, setEmail] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [existingSearch, setExistingSearch] = useState('');
  const [role, setRole] = useState('DEVELOPER');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const availableUsers = useMemo(() => {
    // Filter out users who are already in the project
    const memberIds = new Set(projectMembers.map(m => m.userId));
    return users.filter(u => 
      !memberIds.has(u.id) && 
      (u.name.toLowerCase().includes(existingSearch.toLowerCase()) || 
       u.email.toLowerCase().includes(existingSearch.toLowerCase()))
    );
  }, [users, projectMembers, existingSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject) return;
    
    if (activeTab === 'new' && !email.trim()) return;
    if (activeTab === 'existing' && !selectedUserId) return;

    setIsSubmitting(true);
    try {
      if (activeTab === 'new') {
        await sendInvite(email, role);
      } else if (selectedUserId) {
        await joinMember(selectedUserId, activeProject.id, role);
      }
      
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setEmail('');
        setSelectedUserId(null);
        setSuccess(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invite to ${activeProject?.name}`}>
      {success ? (
        <div className="py-12 text-center space-y-4">
          <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
            <Check className="h-8 w-8" strokeWidth={3} />
          </div>
          <p className="text-lg font-bold text-on-surface">
            {activeTab === 'new' ? 'Invitation Sent!' : 'Member Added!'}
          </p>
          <p className="text-sm text-on-surface-variant">
            {activeTab === 'new' ? 'Link generated in backend console logs.' : 'Member is now part of the collective.'}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* View Toggle */}
          <div className="flex p-1 bg-surface-container-low rounded-xl border border-outline-variant/10">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all ${
                activeTab === 'new' ? 'bg-primary text-white shadow-lg' : 'text-outline hover:text-on-surface'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              New Invite
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('existing')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all ${
                activeTab === 'existing' ? 'bg-primary text-white shadow-lg' : 'text-outline hover:text-on-surface'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Existing User
            </button>
          </div>

          {activeTab === 'new' ? (
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant uppercase tracking-widest">
                Email Address
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collaborator@example.com"
                required
                autoFocus
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-outline group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Search existing workspace members..."
                  value={existingSearch}
                  onChange={(e) => setExistingSearch(e.target.value)}
                  className="w-full bg-surface-container border border-outline/10 rounded-xl pl-12 pr-4 py-3.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-outline/50"
                />
              </div>

              <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {availableUsers.length > 0 ? (
                  availableUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => setSelectedUserId(user.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                        selectedUserId === user.id 
                          ? 'bg-primary/10 border-primary' 
                          : 'bg-surface-container-low border-outline-variant/10 hover:border-outline'
                      }`}
                    >
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        selectedUserId === user.id ? 'bg-primary text-white' : 'bg-surface-container text-outline'
                      }`}>
                        {user.name[0]}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-bold text-on-surface truncate">{user.name}</p>
                        <p className="text-[10px] text-outline truncate">{user.email}</p>
                      </div>
                      {selectedUserId === user.id && <Check className="h-4 w-4 text-primary" />}
                    </button>
                  ))
                ) : (
                  <div className="py-8 text-center bg-surface-container-low rounded-xl border border-dashed border-outline-variant/30">
                    <User className="h-8 w-8 text-outline/30 mx-auto mb-2" />
                    <p className="text-xs font-bold text-outline">No matches found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-on-surface-variant uppercase tracking-widest">
              Assign Role
            </label>
            <select
              className="w-full bg-surface-container border border-outline/10 rounded-xl p-4 text-xs font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none cursor-pointer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="DEVELOPER">Developer (Architecture & Implementation)</option>
              <option value="TEAM_LEAD">Team Lead (System Orchestrator)</option>
              <option value="SQA">SQA (Quality Assurance & Validation)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-outline/10">
            <Button type="button" variant="secondary" onClick={onClose} className="w-full md:w-auto">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || (activeTab === 'new' ? !email.trim() : !selectedUserId)}
              className="w-full md:w-auto min-w-[140px]"
            >
              {isSubmitting ? 'Processing...' : activeTab === 'new' ? 'Send Invitation' : 'Add to Collective'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
