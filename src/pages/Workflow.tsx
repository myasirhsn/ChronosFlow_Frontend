import { ChevronLeft, GitBranch, GitMerge, GitPullRequest, Terminal, Cpu, Zap, Layers, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';

const WorkflowStep = ({ icon: Icon, title, description, index }: { icon: any, title: string, description: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="relative flex items-start gap-8 pb-20 last:pb-0"
  >
    <div className="absolute left-7 top-14 bottom-0 w-px bg-outline-variant/20 hidden md:block" />
    
    <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 z-10 shadow-lg shadow-primary/5 group-hover:scale-110 transition-transform">
      <Icon className="h-7 w-7" />
    </div>
    
    <div className="flex-1 pt-2">
      <h3 className="text-2xl font-bold text-on-surface mb-3">{title}</h3>
      <p className="text-on-surface-variant leading-relaxed max-w-2xl">{description}</p>
    </div>
  </motion.div>
);

export const Workflow = () => {
  const steps = [
    {
      icon: GitBranch,
      title: "1. Branching & Planning",
      description: "Start every feature with a clear plan. Create modular tasks and link them to your engineering roadmap. Our Kanban boards allow you to visualize the entire sprint at a glance."
    },
    {
      icon: Terminal,
      title: "2. Deep Work Execution",
      description: "Enter the flow state with our integrated Deep Work Timer. Eliminate distractions and focus on high-impact coding sessions. Track your velocity in real-time."
    },
    {
      icon: GitPullRequest,
      title: "3. Collaborative Review",
      description: "Seamlessly transition from coding to review. Our integrations with GitHub and Slack keep your team in the loop, ensuring fast feedback cycles and high code quality."
    },
    {
      icon: GitMerge,
      title: "4. Continuous Delivery",
      description: "Ship with confidence. Monitor your deployment pipeline and track task completion. Chronos Flow ensures that nothing falls through the cracks as you merge to main."
    },
    {
      icon: RefreshCw,
      title: "5. Iterative Analytics",
      description: "Analyze your team's performance after every sprint. Use our advanced analytics to identify bottlenecks and optimize your engineering velocity for the next cycle."
    }
  ];

  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Button>
        </Link>

        <div className="max-w-3xl mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-primary"
          >
            <Layers className="h-4 w-4" />
            <span>Optimized Engineering Cycle</span>
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-on-surface mb-8 leading-tight">
            The High-Velocity <span className="text-primary">Workflow.</span>
          </h1>
          <p className="text-xl text-on-surface-variant leading-relaxed font-medium">
            Chronos Flow isn't just a task manager; it's a complete engineering operating system designed to accelerate your team's shipping cycle.
          </p>
        </div>

        <section className="mb-32">
          <div className="max-w-4xl">
            {steps.map((step, i) => (
              <WorkflowStep key={i} {...step} index={i} />
            ))}
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-12 items-center p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Built for Modern Teams</h2>
            <p className="text-on-surface-variant mb-8 leading-relaxed">
              Our workflow is inspired by the world's most efficient engineering organizations. We've removed the noise so you can focus on what matters: building great software.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-bold text-on-surface">Agile Ready</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-bold text-on-surface">CI/CD Integrated</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-bold text-on-surface">Remote-First</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-bold text-on-surface">SOC2 Compliant</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/10">
              <img 
                src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=2070" 
                alt="Code Workflow" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 glass-effect p-6 rounded-2xl shadow-xl hidden md:block">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <Cpu className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-outline">System Status</p>
                  <p className="font-bold text-on-surface">All Systems Nominal</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
