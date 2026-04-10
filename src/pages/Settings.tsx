import React, { useState } from 'react';
import { 
  User, Bell, Shield, Globe, Palette, LogOut, ChevronRight, Camera, Mail, Phone, MapPin, 
  Smartphone, Laptop, Github, Slack, Figma, Calendar, Sun, Moon, Monitor,
  Check
} from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAppContext } from '../AppContext';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { api } from '../lib/api';

const Toggle = ({ enabled, onChange, label, description }: { enabled: boolean, onChange: () => void, label: string, description?: string }) => (
  <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low border border-outline-variant/10">
    <div className="flex-1 pr-4">
      <p className="text-sm font-bold text-on-surface">{label}</p>
      {description && <p className="text-xs text-on-surface-variant font-medium">{description}</p>}
    </div>
    <button 
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
        enabled ? "bg-primary" : "bg-outline-variant"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
          enabled ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  </div>
);

export const Settings = () => {
  const { currentUser, setCurrentUser, appearance, setAppearance, currentUserRole, formatRole } = useAppContext();
  const [activeTab, setActiveTab] = useState('Profile');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  
  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    firstName: currentUser?.name.split(' ')[0] || '',
    lastName: currentUser?.name.split(' ')[1] || '',
    email: currentUser?.email || '',
    phoneNumber: currentUser?.phoneNumber || '',
    location: currentUser?.location || '',
    title: formatRole(currentUserRole)
  });

  // Update form if currentUser changes (e.g. on mount or after external update)
  React.useEffect(() => {
    if (currentUser) {
      setProfileForm(prev => ({
        ...prev,
        firstName: currentUser.name.split(' ')[0] || '',
        lastName: currentUser.name.split(' ')[1] || '',
        email: currentUser.email || '',
        phoneNumber: currentUser.phoneNumber || '',
        location: currentUser.location || ''
      }));
    }
  }, [currentUser]);

  // State for various settings (simulated)
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    slack: true,
    digest: true
  });

  const [security, setSecurity] = useState({
    twoFactor: true
  });

  const TABS = [
    { icon: User, label: 'Profile' },
    { icon: Bell, label: 'Notifications' },
    { icon: Shield, label: 'Security' },
    { icon: Globe, label: 'Integrations' },
    { icon: Palette, label: 'Appearance' },
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser) {
      setIsSavingProfile(true);
      try {
        const updatedUser = await api.patch(`/users/${currentUser.id}`, {
          name: `${profileForm.firstName} ${profileForm.lastName}`,
          email: profileForm.email,
          phoneNumber: profileForm.phoneNumber,
          location: profileForm.location
        });
        
        setCurrentUser(updatedUser);
        toast.success('Profile updated successfully');
      } catch (err) {
        console.error("Failed to update profile", err);
        toast.error('Failed to update profile');
      } finally {
        setIsSavingProfile(false);
      }
    }
  };

  const handleSave = () => {
    toast.success('Settings saved successfully', {
      description: 'Your workspace configuration has been updated.'
    });
  };

  const handleReset = () => {
    toast.info('Settings reset to defaults');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">Workspace Settings</h1>
          <p className="text-on-surface-variant font-medium">Configure your architectural environment.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex items-center gap-2" onClick={handleReset}>
            Reset Defaults
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Settings Navigation */}
        <div className="lg:col-span-1 space-y-2">
          {TABS.map((item, i) => (
            <button 
              key={i}
              onClick={() => setActiveTab(item.label)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                activeTab === item.label 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              )}
            >
              <item.icon className={cn("h-5 w-5", activeTab === item.label ? "text-white" : "text-outline group-hover:text-primary")} />
              <span className="text-xs font-bold uppercase tracking-widest">{item.label}</span>
              {activeTab === item.label && <ChevronRight className="ml-auto h-4 w-4" />}
            </button>
          ))}
          
          <div className="pt-8">
            <Link to="/login" onClick={() => setCurrentUser(null)}>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-error hover:bg-error/5 transition-all group">
                <LogOut className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-widest">Logout Session</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'Profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* Profile Section */}
                <Card className="p-8">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-8 mb-10">
                    <div className="relative group">
                      <div className="h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center border-4 border-surface shadow-xl">
                        <span className="text-3xl font-extrabold text-primary uppercase">
                          {currentUser?.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <button className="absolute -bottom-2 -right-2 h-8 w-8 rounded-lg bg-primary text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                        <Camera className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-on-surface mb-1">{currentUser?.name}</h3>
                      <p className="text-sm text-on-surface-variant font-medium mb-4">{profileForm.title}</p>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-outline lowercase tracking-widest">
                          <Mail className="h-3 w-3" /> {currentUser?.email?.toLowerCase()}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-outline uppercase tracking-widest">
                          <Phone className="h-3 w-3" /> {currentUser?.phoneNumber || '+1 (555) 000-0000'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-outline uppercase tracking-widest">
                          <MapPin className="h-3 w-3" /> {currentUser?.location || 'San Francisco, CA'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input 
                        label="First Name" 
                        value={profileForm.firstName} 
                        onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                      />
                      <Input 
                        label="Last Name" 
                        value={profileForm.lastName} 
                        onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                      />
                      <Input 
                        label="Email Address" 
                        value={profileForm.email} 
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        disabled
                        className="opacity-60 cursor-not-allowed"
                      />
                      <Input 
                        label="Phone Number" 
                        value={profileForm.phoneNumber} 
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                        placeholder="+1 (555) 000-0000"
                      />
                      <Input 
                        label="Location" 
                        value={profileForm.location} 
                        onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="San Francisco, CA"
                      />
                      <div className="w-full space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                          Professional Title
                        </label>
                        <select
                          className="w-full bg-surface-container-low border-none rounded-lg py-3.5 px-4 text-on-surface outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer"
                          value={profileForm.title}
                          onChange={(e) => setProfileForm(prev => ({ ...prev, title: e.target.value }))}
                        >
                          <option value="Team Lead">Team Lead</option>
                          <option value="Senior Architect">Senior Architect</option>
                          <option value="Product Manager">Product Manager</option>
                          <option value="Lead Developer">Lead Developer</option>
                          <option value="System Designer">System Designer</option>
                          <option value="QA Engineering Manager">QA Engineering Manager</option>
                        </select>
                      </div>
                    </div>
                    <Button type="submit" className="w-fit" isLoading={isSavingProfile}>
                      {isSavingProfile ? 'Saving...' : 'Update Profile'}
                    </Button>
                  </form>
                </Card>

                {/* Workspace Section */}
                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Workspace Configuration</h3>
                  <div className="space-y-6">
                    <Toggle 
                      label="Public Profile" 
                      description="Allow others to see your productivity score and active projects."
                      enabled={true}
                      onChange={() => {}}
                    />
                    <Toggle 
                      label="Team Visibility" 
                      description="Show your current status to team members."
                      enabled={true}
                      onChange={() => {}}
                    />
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'Notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Notification Channels</h3>
                  <div className="space-y-4">
                    <Toggle 
                      label="Email Notifications" 
                      description="Receive daily summaries and important project updates via email."
                      enabled={notifications.email}
                      onChange={() => setNotifications(prev => ({ ...prev, email: !prev.email }))}
                    />
                    <Toggle 
                      label="Push Notifications" 
                      description="Get real-time alerts on your desktop or mobile device."
                      enabled={notifications.push}
                      onChange={() => setNotifications(prev => ({ ...prev, push: !prev.push }))}
                    />
                    <Toggle 
                      label="Slack Integration Alerts" 
                      description="Sync project notifications directly to your Slack workspace."
                      enabled={notifications.slack}
                      onChange={() => setNotifications(prev => ({ ...prev, slack: !prev.slack }))}
                    />
                  </div>
                </Card>

                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Subscription Preferences</h3>
                  <div className="space-y-4">
                    <Toggle 
                      label="Weekly Performance Digest" 
                      description="A detailed report of your team's productivity and completed milestones."
                      enabled={notifications.digest}
                      onChange={() => setNotifications(prev => ({ ...prev, digest: !prev.digest }))}
                    />
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'Security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Authentication</h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Current Password" type="password" placeholder="••••••••" />
                      <div className="hidden md:block" />
                      <Input label="New Password" type="password" placeholder="••••••••" />
                      <Input label="Confirm New Password" type="password" placeholder="••••••••" />
                    </div>
                    <Button className="w-fit">Update Password</Button>
                  </div>
                </Card>

                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Two-Factor Authentication</h3>
                  <Toggle 
                    label="Enable 2FA" 
                    description="Secure your account with an additional layer of protection."
                    enabled={security.twoFactor}
                    onChange={() => setSecurity(prev => ({ ...prev, twoFactor: !prev.twoFactor }))}
                  />
                </Card>

                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Active Sessions</h3>
                  <div className="space-y-4">
                    {[
                      { device: 'MacBook Pro 16"', location: 'San Francisco, USA', current: true, icon: Laptop },
                      { device: 'iPhone 15 Pro', location: 'San Francisco, USA', current: false, icon: Smartphone },
                    ].map((session, i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low border border-outline-variant/10">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                            <session.icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-on-surface">
                              {session.device}
                              {session.current && <span className="ml-2 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-wider">Current</span>}
                            </p>
                            <p className="text-xs text-on-surface-variant font-medium">{session.location}</p>
                          </div>
                        </div>
                        {!session.current && (
                          <button className="text-xs font-bold text-error uppercase tracking-widest hover:underline">Revoke</button>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'Integrations' && (
              <motion.div
                key="integrations"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {[
                  { name: 'Slack', description: 'Communication & alerts', icon: Slack, connected: true, color: 'bg-[#4A154B]' },
                  { name: 'GitHub', description: 'Code & deployments', icon: Github, connected: true, color: 'bg-[#24292F]' },
                  { name: 'Figma', description: 'Design & prototyping', icon: Figma, connected: false, color: 'bg-[#F24E1E]' },
                  { name: 'Google Calendar', description: 'Scheduling & events', icon: Calendar, connected: false, color: 'bg-[#4285F4]' },
                ].map((app, i) => (
                  <Card key={i} className="p-6 flex flex-col justify-between">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-lg", app.color)}>
                          <app.icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-on-surface">{app.name}</h4>
                          <p className="text-xs text-on-surface-variant font-medium">{app.description}</p>
                        </div>
                      </div>
                      {app.connected ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                          <Check className="h-3 w-3" /> Connected
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-outline uppercase tracking-widest">Not Connected</span>
                      )}
                    </div>
                    <Button variant={app.connected ? "secondary" : "primary"} className="w-full">
                      {app.connected ? 'Configure' : 'Connect'}
                    </Button>
                  </Card>
                ))}
              </motion.div>
            )}

            {activeTab === 'Appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Interface Theme</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'light', label: 'Light', icon: Sun },
                      { id: 'dark', label: 'Dark', icon: Moon },
                      { id: 'system', label: 'System', icon: Monitor },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setAppearance(prev => ({ ...prev, theme: t.id }))}
                        className={cn(
                          "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all",
                          appearance.theme === t.id 
                            ? "border-primary bg-primary/5 text-primary" 
                            : "border-outline-variant/10 hover:border-outline-variant/30 text-on-surface-variant"
                        )}
                      >
                        <t.icon className="h-6 w-6" />
                        <span className="text-xs font-bold uppercase tracking-widest">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </Card>

                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Accent Color</h3>
                  <div className="flex flex-wrap gap-4">
                    {['blue', 'purple', 'emerald', 'rose', 'amber', 'slate'].map((color) => (
                      <button
                        key={color}
                        onClick={() => setAppearance(prev => ({ ...prev, accent: color }))}
                        className={cn(
                          "h-10 w-10 rounded-full border-4 transition-all flex items-center justify-center",
                          appearance.accent === color ? "border-on-surface scale-110" : "border-transparent hover:scale-105",
                          color === 'blue' && "bg-blue-500",
                          color === 'purple' && "bg-purple-500",
                          color === 'emerald' && "bg-emerald-500",
                          color === 'rose' && "bg-rose-500",
                          color === 'amber' && "bg-amber-500",
                          color === 'slate' && "bg-slate-500",
                        )}
                      >
                        {appearance.accent === color && <Check className="h-4 w-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </Card>

                <Card className="p-8">
                  <h3 className="text-lg font-bold text-on-surface mb-6">Layout Preferences</h3>
                  <Toggle 
                    label="Compact Sidebar" 
                    description="Minimize the sidebar to show only icons for more workspace."
                    enabled={appearance.compactMode}
                    onChange={() => setAppearance(prev => ({ ...prev, compactMode: !prev.compactMode }))}
                  />
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
