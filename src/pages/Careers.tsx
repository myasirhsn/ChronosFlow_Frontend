import { ChevronLeft, Briefcase, MapPin, Clock, ArrowRight, Heart, Zap, Shield, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const JobCard = ({ title, department, location, type, index }: { title: string, department: string, location: string, type: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="p-8 h-full border-outline-variant/10 hover:border-primary/30 transition-all group flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-xl font-bold text-on-surface">{title}</h3>
          <span className="text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full">{type}</span>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-bold text-on-surface-variant uppercase tracking-widest">
          <div className="flex items-center gap-1.5"><Briefcase className="h-3 w-3" /> {department}</div>
          <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {location}</div>
        </div>
      </div>
      <Button className="w-full md:w-auto flex items-center gap-2">
        Apply Now
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Card>
  </motion.div>
);

export const Careers = () => {
  const jobs = [
    { title: "Senior Product Designer", department: "Design", location: "Remote / SF", type: "Full-time" },
    { title: "Full Stack Engineer (React/Node)", department: "Engineering", location: "Remote", type: "Full-time" },
    { title: "Growth Marketing Manager", department: "Marketing", location: "Remote / NY", type: "Full-time" },
    { title: "Customer Success Engineer", department: "Support", location: "Remote", type: "Full-time" },
    { title: "DevOps Engineer", department: "Engineering", location: "Remote", type: "Full-time" },
    { title: "Product Manager", department: "Product", location: "Remote / SF", type: "Full-time" }
  ];

  const benefits = [
    { icon: Heart, title: "Health & Wellness", desc: "Comprehensive health, dental, and vision insurance for you and your family." },
    { icon: Zap, title: "Deep Work Culture", desc: "A work environment designed for focus, with flexible hours and minimal meetings." },
    { icon: Shield, title: "Equity & Growth", desc: "Competitive salary, equity options, and a generous professional development budget." },
    { icon: Rocket, title: "Remote-First", desc: "Work from anywhere in the world. We provide a stipend for your home office setup." }
  ];

  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Button>
        </Link>

        <div className="max-w-3xl mb-32">
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-on-surface mb-8 leading-tight">
            Build the <span className="text-primary">Future</span> of Flow.
          </h1>
          <p className="text-xl text-on-surface-variant leading-relaxed font-medium">
            We're looking for engineers, designers, and product thinkers who are passionate about building tools that empower developer teams and intentional productivity.
          </p>
        </div>

        <section className="mb-32">
          <h2 className="text-3xl font-black text-on-surface mb-12 tracking-tight">Why Chronos Flow?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, i) => (
              <div key={i} className="p-8 rounded-3xl bg-surface-container-low border border-outline-variant/10 hover:border-primary/30 transition-all group">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <benefit.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-on-surface mb-3">{benefit.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed font-medium">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-32">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-black text-on-surface tracking-tight">Open Positions</h2>
            <div className="hidden md:flex gap-4">
              <Button variant="secondary" size="sm">All Departments</Button>
              <Button variant="secondary" size="sm">All Locations</Button>
            </div>
          </div>
          <div className="space-y-4">
            {jobs.map((job, i) => (
              <JobCard key={i} {...job} index={i} />
            ))}
          </div>
        </section>

        <section className="p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Don't see a role that fits?</h2>
          <p className="text-on-surface-variant mb-10 max-w-xl mx-auto">
            We're always looking for talented individuals who share our vision. Send us an open application and tell us how you can help us build the future of focus.
          </p>
          <Button variant="secondary" className="px-10 py-4 text-lg">Send Open Application</Button>
        </section>
      </div>
    </div>
  );
};
