import { 
  Rocket, 
  Shield, 
  Zap, 
  Trello, 
  ChevronRight, 
  CheckCircle2, 
  ArrowRight, 
  Play, 
  Star, 
  Globe, 
  Layers, 
  Cpu, 
  MousePointer2,
  Clock,
  BarChart3,
  Users,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { motion, useScroll, useTransform, useMotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

const MouseSpotlight = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-30 opacity-30 transition-opacity duration-300"
      style={{
        background: useTransform(
          [mouseX, mouseY],
          ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(59, 130, 246, 0.15), transparent 80%)`
        )
      }}
    />
  );
};

const FloatingShape = ({ className, delay = 0 }: { className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0 }}
    animate={{ 
      opacity: [0.1, 0.3, 0.1],
      scale: [1, 1.1, 1],
      rotate: [0, 10, 0],
      y: [0, -20, 0]
    }}
    transition={{ 
      duration: 8, 
      repeat: Infinity, 
      delay,
      ease: "easeInOut" 
    }}
    className={cn("absolute rounded-full blur-3xl", className)}
  />
);

const BentoCard = ({ title, description, icon: Icon, className, index }: { title: string, description: string, icon: any, className?: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className={cn(
      "group relative overflow-hidden rounded-[2.5rem] border border-outline-variant/10 bg-surface-container-lowest p-8 hover:border-primary/30 transition-all duration-500",
      className
    )}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10">
      <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mb-3 text-2xl font-bold text-on-surface">{title}</h3>
      <p className="text-on-surface-variant leading-relaxed">{description}</p>
    </div>
  </motion.div>
);

export const LandingPage = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.15], [1, 0.9]);

  return (
    <div ref={containerRef} className="relative min-h-screen overflow-hidden bg-surface selection:bg-primary/20">
      <MouseSpotlight />
      
      {/* Background Elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <FloatingShape className="top-[10%] left-[5%] w-[40rem] h-[40rem] bg-primary/20" />
        <FloatingShape className="bottom-[10%] right-[5%] w-[35rem] h-[35rem] bg-secondary/20" delay={2} />
        <FloatingShape className="top-[40%] left-[40%] w-[25rem] h-[25rem] bg-tertiary/10" delay={4} />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <motion.div 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="mx-auto max-w-7xl"
        >
          <div className="glass-effect flex items-center justify-between rounded-full px-8 py-3 shadow-2xl shadow-primary/5">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="primary-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg group-hover:rotate-12 transition-transform duration-500">
                <Trello className="h-6 w-6" />
              </div>
              <span className="text-xl font-black tracking-tighter text-on-surface">CHRONOS FLOW</span>
            </Link>
            
            <div className="hidden items-center gap-8 md:flex">
              {['Features', 'Workflow', 'Security', 'Pricing'].map((item) => (
                <Link 
                  key={item} 
                  to={`/${item.toLowerCase()}`} 
                  className="text-sm font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors"
                >
                  {item}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="hidden sm:flex">Login</Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="rounded-full px-6">Get Started</Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pt-20 text-center lg:pt-32">
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity, scale }}
          className="max-w-5xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-primary"
          >
            <Sparkles className="h-4 w-4" />
            <span>Next-Gen Engineering Workspace</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-8 text-6xl font-black leading-[1.1] tracking-tight text-on-surface md:text-8xl lg:text-9xl"
          >
            Master the <span className="text-gradient">Flow</span> of Development.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mx-auto mb-12 max-w-2xl text-lg font-medium leading-relaxed text-on-surface-variant md:text-xl"
          >
            Chronos Flow is the modular workspace engineered for high-velocity developer teams. 
            Built for focus, designed for scale, and crafted for modern engineering cultures.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col items-center justify-center gap-6 sm:flex-row"
          >
            <Link to="/signup">
              <Button className="h-16 rounded-full px-10 text-lg shadow-2xl shadow-primary/20 group">
                Start Building Free
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" className="h-16 rounded-full px-10 text-lg group">
                <Play className="mr-2 h-5 w-5 fill-current" />
                Watch Demo
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Hero Image/Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-20 w-full max-w-6xl px-4"
        >
          <div className="relative rounded-[3rem] bg-surface-container-lowest p-4 shadow-2xl shadow-primary/10 ring-1 ring-outline-variant/10">
            <div className="overflow-hidden rounded-[2.5rem] bg-surface-container border border-outline-variant/20 aspect-[16/9] relative group">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2070" 
                alt="Dashboard Preview" 
                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-60" />
              
              {/* Floating UI Elements */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-10 right-10 glass-effect p-6 rounded-3xl shadow-2xl hidden md:block"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-10 w-10 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-outline">Task Completed</p>
                    <p className="font-bold text-on-surface">Design System V2</p>
                  </div>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2, delay: 1.5 }}
                    className="h-full bg-emerald-500"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Bento Grid */}
      <section className="relative z-10 py-32 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-20 text-center">
            <h2 className="mb-6 text-4xl font-black tracking-tight text-on-surface md:text-6xl">
              Built for <span className="text-gradient">High-Velocity Teams.</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg font-medium text-on-surface-variant">
              Every feature in Chronos Flow is designed to eliminate developer friction and accelerate your shipping cycle.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <BentoCard 
              index={0}
              title="Deep Work Timer"
              description="Integrated Pomodoro and flow-state timers that help you stay focused on a single task without distractions."
              icon={Clock}
              className="md:col-span-2"
            />
            <BentoCard 
              index={1}
              title="Modular Kanban"
              description="Customizable boards designed for both high-level strategy and granular task execution."
              icon={Trello}
            />
            <BentoCard 
              index={2}
              title="Advanced Analytics"
              description="Gain deep insights into your productivity patterns with detailed reports."
              icon={BarChart3}
            />
            <BentoCard 
              index={3}
              title="Team Coordination"
              description="Real-time updates and communication tools built directly into your workspace."
              icon={Users}
              className="md:col-span-2"
            />
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="relative z-10 py-32 bg-surface-container-low/50">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="mb-12 text-xs font-black uppercase tracking-[0.4em] text-outline">Trusted by Engineering Teams at</p>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
            {['Apple', 'Samsung', 'Google', 'Meta', 'Stripe', 'Airbnb'].map((brand) => (
              <span key={brand} className="text-2xl font-black tracking-tighter text-on-surface">{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-32 px-6 overflow-hidden">
        <div className="mx-auto max-w-5xl rounded-[4rem] primary-gradient p-12 md:p-24 text-center text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative z-10"
          >
            <Rocket className="mx-auto mb-8 h-20 w-20 animate-bounce" />
            <h2 className="mb-8 text-4xl font-black tracking-tight md:text-7xl">Ready to ship faster?</h2>
            <p className="mx-auto mb-12 max-w-xl text-lg font-medium opacity-90">
              Join 12,000+ developers and engineering leads who are already mastering their workflow with Chronos Flow.
            </p>
            <Link to="/signup">
              <Button variant="secondary" className="h-16 rounded-full px-12 text-xl font-black shadow-2xl hover:scale-105 transition-transform">
                Get Started for Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-outline-variant/10 bg-surface-container-lowest py-20 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-3 mb-8">
                <div className="primary-gradient flex h-8 w-8 items-center justify-center rounded-lg text-white">
                  <Trello className="h-5 w-5" />
                </div>
                <span className="text-lg font-black tracking-tighter text-on-surface">CHRONOS</span>
              </Link>
              <p className="text-sm font-medium text-on-surface-variant leading-relaxed">
                The modular workspace for high-performing developer teams.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Product</h4>
              <ul className="space-y-4">
                <li><Link to="/features" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Features</Link></li>
                <li><Link to="/integrations" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Integrations</Link></li>
                <li><Link to="/pricing" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Pricing</Link></li>
                <li><Link to="/changelog" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Changelog</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Company</h4>
              <ul className="space-y-4">
                <li><Link to="/about" className="text-sm text-on-surface-variant hover:text-primary transition-colors">About Us</Link></li>
                <li><Link to="/careers" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Careers</Link></li>
                <li><Link to="/blog" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Blog</Link></li>
                <li><Link to="/support" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Support</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Legal</h4>
              <ul className="space-y-4">
                <li><Link to="/privacy" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link to="/cookies" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-outline-variant/10 gap-6">
            <p className="text-xs font-bold text-outline uppercase tracking-widest">© 2026 Chronos Flow. Built for developers.</p>
            <div className="flex gap-8">
              <Globe className="h-4 w-4 text-outline hover:text-primary cursor-pointer transition-colors" />
              <Layers className="h-4 w-4 text-outline hover:text-primary cursor-pointer transition-colors" />
              <Cpu className="h-4 w-4 text-outline hover:text-primary cursor-pointer transition-colors" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
