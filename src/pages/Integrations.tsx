import { ChevronLeft, Slack, Github, Figma, Calendar, Mail, Phone, MapPin, Smartphone, Laptop, Globe, Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const IntegrationCard = ({ icon: Icon, name, description, color, connected, index }: { icon: any, name: string, description: string, color: string, connected: boolean, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="p-8 h-full border-outline-variant/10 hover:border-primary/30 transition-all group flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-8">
          <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform", color)}>
            <Icon className="h-7 w-7" />
          </div>
          {connected ? (
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">
              <Check className="h-3 w-3" /> Connected
            </span>
          ) : (
            <span className="text-[10px] font-bold text-outline uppercase tracking-widest bg-surface-container-high px-3 py-1 rounded-full">Not Connected</span>
          )}
        </div>
        <h3 className="text-xl font-bold text-on-surface mb-2">{name}</h3>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-8">{description}</p>
      </div>
      <Button variant={connected ? "secondary" : "primary"} className="w-full">
        {connected ? 'Configure' : 'Connect'}
      </Button>
    </Card>
  </motion.div>
);

export const Integrations = () => {
  const integrations = [
    { name: 'Slack', description: 'Real-time communication and project alerts directly in your Slack channels.', icon: Slack, connected: true, color: 'bg-[#4A154B]' },
    { name: 'GitHub', description: 'Sync your code deployments and pull requests with your project timeline.', icon: Github, connected: true, color: 'bg-[#24292F]' },
    { name: 'Figma', description: 'Embed your design files and track design feedback within your workspace.', icon: Figma, connected: false, color: 'bg-[#F24E1E]' },
    { name: 'Google Calendar', description: 'Automatically sync your project deadlines and milestones with your calendar.', icon: Calendar, connected: false, color: 'bg-[#4285F4]' },
    { name: 'Notion', description: 'Connect your documentation and knowledge base for a unified experience.', icon: Globe, connected: false, color: 'bg-[#000000]' },
    { name: 'Microsoft Teams', description: 'Bring your team collaboration and meetings into your project workflow.', icon: Laptop, connected: false, color: 'bg-[#6264A7]' },
    { name: 'Discord', description: 'Integrate your community and developer discussions with your boards.', icon: Smartphone, connected: false, color: 'bg-[#5865F2]' },
    { name: 'Jira', description: 'Sync your enterprise issues and agile workflows with Chronos Flow.', icon: Globe, connected: false, color: 'bg-[#0052CC]' },
    { name: 'Trello', description: 'Import your existing boards and cards for a seamless transition.', icon: Globe, connected: false, color: 'bg-[#0079BF]' }
  ];

  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Button>
        </Link>

        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Unified <span className="text-primary">Ecosystem.</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            Connect Chronos Flow with the tools you already use. Build a seamless, automated workflow that keeps your team in sync.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {integrations.map((integration, i) => (
            <IntegrationCard key={i} {...integration} index={i} />
          ))}
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="p-8 rounded-3xl bg-surface-container-low border-2 border-dashed border-outline-variant/30 flex flex-col items-center justify-center text-center group hover:border-primary/50 transition-all cursor-pointer"
          >
            <div className="h-14 w-14 rounded-full bg-surface-container-high flex items-center justify-center text-outline group-hover:text-primary transition-colors mb-4">
              <Plus className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-2">Request Integration</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              Don't see the tool you need? Let us know and we'll build it.
            </p>
          </motion.div>
        </div>

        <section className="mt-32 p-12 md:p-20 rounded-[3rem] bg-primary-container/20 border border-primary/10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Developer API</h2>
          <p className="text-on-surface-variant mb-10 max-w-xl mx-auto">
            Build your own custom integrations with our robust, well-documented REST API and webhooks.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="px-10 py-4 text-lg">Read API Docs</Button>
            <Button variant="secondary" className="px-10 py-4 text-lg">Join Developer Community</Button>
          </div>
        </section>
      </div>
    </div>
  );
};
