import React, { useState } from 'react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';
import { useAppContext } from '../AppContext';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose }) => {
  const { createProject } = useAppContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createProject(name, description);
      onClose();
      setName('');
      setDescription('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Initialize New Project">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-on-surface-variant uppercase tracking-widest">
            Project Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Lunar Gateway Module"
            required
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-on-surface-variant uppercase tracking-widest">
            Description
          </label>
          <textarea
            className="w-full bg-surface-container border border-outline rounded-xl p-4 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary min-h-[120px] transition-all placeholder:text-outline"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Architecture specifications and system goals..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-outline/10">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !name.trim()}>
            {isSubmitting ? 'Creating...' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
