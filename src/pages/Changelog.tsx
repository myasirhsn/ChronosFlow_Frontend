import { ChevronLeft, GitCommit, Zap, Bug, Sparkles, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const ChangeLogItem = ({ version, date, type, title, description, changes, index }: { version: string, date: string, type: 'major' | 'minor' | 'patch', title: string, description: string, changes: string[], index: number }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="relative pl-12 pb-16 last:pb-0"
  >
    {/* Timeline Line */}
    <div className="absolute left-[19px] top-0 bottom-0 w-px bg-outline-variant/20" />
    
    {/* Timeline Dot */}
    <div className={cn(
      "absolute left-0 top-0 h-10 w-10 rounded-full border-4 border-surface flex items-center justify-center z-10",
      type === 'major' ? "bg-primary text-white" : "bg-surface-container-high text-on-surface-variant"
    )}>
      <GitCommit className="h-5 w-5" />
    </div>

    <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
      <div className="flex items-center gap-3">
        <span className="text-xl font-black text-on-surface">v{version}</span>
        <span className={cn(
          "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
          type === 'major' ? "bg-primary/10 text-primary" : "bg-surface-container-high text-on-surface-variant"
        )}>
          {type}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs font-bold text-outline uppercase tracking-widest">
        <Calendar className="h-3 w-3" /> {date}
      </div>
    </div>

    <Card className="p-8 border-outline-variant/10 hover:border-primary/20 transition-all">
      <h3 className="text-2xl font-bold text-on-surface mb-4">{title}</h3>
      <p className="text-on-surface-variant leading-relaxed mb-8">{description}</p>
      
      <div className="space-y-4">
        {changes.map((change, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span className="text-sm text-on-surface-variant font-medium leading-relaxed">{change}</span>
          </div>
        ))}
      </div>
    </Card>
  </motion.div>
);

export const Changelog = () => {
  const updates = [
    {
      version: "2.4.0",
      date: "April 5, 2026",
      type: "major" as const,
      title: "The Velocity Update",
      description: "A complete overhaul of the core workspace engine, introducing modular boards and a new visual timeline for engineering sprints.",
      changes: [
        "Introduced Modular Kanban Boards with customizable columns and metadata.",
        "New Visual Timeline view for long-term project planning and dependency tracking.",
        "Redesigned Navigation Sidebar with compact mode support.",
        "Enhanced Deep Work Timer with session history and productivity scoring.",
        "Significant performance improvements in large project rendering."
      ]
    },
    {
      version: "2.3.5",
      date: "March 20, 2026",
      type: "minor" as const,
      title: "Integration Expansion",
      description: "Connecting Chronos Flow with more of your favorite tools.",
      changes: [
        "New Slack integration for real-time project alerts.",
        "Enhanced GitHub sync for pull request tracking.",
        "Added support for Figma file embedding in task descriptions.",
        "Improved Google Calendar sync with two-way updates."
      ]
    },
    {
      version: "2.3.2",
      date: "March 10, 2026",
      type: "patch" as const,
      title: "Stability & Polish",
      description: "Addressing community feedback and squashing bugs.",
      changes: [
        "Fixed a bug where the timer would reset on page refresh.",
        "Improved accessibility for screen readers in the board view.",
        "Updated UI components for better contrast in dark mode.",
        "Optimized mobile responsiveness for the settings page."
      ]
    },
    {
      version: "2.3.0",
      date: "February 28, 2026",
      type: "minor" as const,
      title: "Analytics Suite",
      description: "Deep insights into your productivity patterns.",
      changes: [
        "New Reports dashboard with interactive charts and data visualization.",
        "Export reports as PDF or CSV for team meetings.",
        "Custom date range selection for performance analysis.",
        "Team-wide productivity benchmarks and comparisons."
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Button>
        </Link>

        <div className="mb-20">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Evolution of <span className="text-primary">Velocity.</span>
          </h1>
          <p className="text-on-surface-variant text-lg font-medium">
            Stay up to date with the latest features, improvements, and fixes in Chronos Flow.
          </p>
        </div>

        <div className="space-y-4">
          {updates.map((update, i) => (
            <ChangeLogItem key={i} {...update} index={i} />
          ))}
        </div>

        <section className="mt-32 p-12 rounded-3xl bg-surface-container-low border border-outline-variant/10 text-center">
          <Sparkles className="h-10 w-10 text-primary mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-on-surface mb-4">Want to influence our roadmap?</h2>
          <p className="text-on-surface-variant mb-8 max-w-lg mx-auto">
            We build Chronos Flow for you. Join our community to request features and vote on what we build next.
          </p>
          <Button variant="secondary" className="flex items-center gap-2 mx-auto">
            Join Community Roadmap
            <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      </div>
    </div>
  );
};
