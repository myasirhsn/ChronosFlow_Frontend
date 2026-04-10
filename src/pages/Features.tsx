import { ChevronLeft, Zap, Trello, Clock, BarChart3, Users, Shield, Rocket, Layout, Target, Smartphone, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';

const FeatureDetail = ({ icon: Icon, title, description, index }: { icon: any, title: string, description: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="p-8 h-full border-outline-variant/10 hover:border-primary/30 transition-all group">
      <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-xl font-bold text-on-surface mb-4">{title}</h3>
      <p className="text-on-surface-variant leading-relaxed">{description}</p>
    </Card>
  </motion.div>
);

export const Features = () => {
  const features = [
    {
      icon: Zap,
      title: "Deep Work Timer",
      description: "Integrated Pomodoro and flow-state timers that help you stay focused on a single task without distractions. Track your focus sessions with precision."
    },
    {
      icon: Trello,
      title: "Modular Kanban Boards",
      description: "Customizable boards designed for both high-level strategy and granular task execution. Drag, drop, and organize your engineering sprints."
    },
    {
      icon: Clock,
      title: "Visual Timeline",
      description: "Plan your roadmap with an intuitive timeline view. Manage dependencies, milestones, and deadlines with a clear temporal perspective."
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Gain deep insights into your productivity patterns. Detailed reports on time allocation, completion rates, and team efficiency."
    },
    {
      icon: Users,
      title: "Team Coordination",
      description: "Real-time updates and communication tools built directly into your workflow. Keep everyone synced without leaving your workspace."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Your data is encrypted and protected with industry-standard security protocols. AES-256 encryption and granular access controls."
    },
    {
      icon: Layout,
      title: "Custom Workspaces",
      description: "Create multiple workspaces for different projects or clients. Each with its own set of members, boards, and settings."
    },
    {
      icon: Target,
      title: "Goal Tracking",
      description: "Set high-level objectives and track progress through key results. Align your daily tasks with your long-term engineering goals."
    },
    {
      icon: Smartphone,
      title: "Mobile Sync",
      description: "Access your workspace from anywhere. Our mobile-responsive design ensures you stay productive on the go."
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

        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Engineered for <span className="text-primary">Velocity.</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            Chronos Flow provides a comprehensive suite of tools designed to help developer teams master their productivity and ship excellence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <FeatureDetail key={i} {...feature} index={i} />
          ))}
        </div>

        <section className="mt-32 p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10 text-center">
          <Rocket className="h-16 w-16 text-primary mx-auto mb-8 animate-bounce" />
          <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Ready to transform your workflow?</h2>
          <p className="text-on-surface-variant mb-10 max-w-xl mx-auto">
            Join the thousands of professionals who have already optimized their deep work with Chronos Flow.
          </p>
          <Link to="/signup">
            <Button className="px-10 py-4 text-lg">Get Started for Free</Button>
          </Link>
        </section>
      </div>
    </div>
  );
};
