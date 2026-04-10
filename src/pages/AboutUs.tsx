import { ChevronLeft, Target, Users, Heart, Globe, Rocket, ArrowRight, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';

const ValueCard = ({ icon: Icon, title, description, index }: { icon: any, title: string, description: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="p-8 h-full border-outline-variant/10 hover:border-primary/30 transition-all group">
      <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-bold text-on-surface mb-3">{title}</h3>
      <p className="text-on-surface-variant leading-relaxed">{description}</p>
    </Card>
  </motion.div>
);

export const AboutUs = () => {
  const values = [
    {
      icon: Target,
      title: "Intentional Design",
      description: "We believe that every pixel and interaction should serve a purpose. Our tools are crafted to minimize noise and maximize clarity."
    },
    {
      icon: Heart,
      title: "Human-Centric",
      description: "Technology should empower people, not overwhelm them. We build for the human experience of work and creativity."
    },
    {
      icon: Globe,
      title: "Global Perspective",
      description: "Our team and community span the globe. We embrace diverse perspectives to build a truly universal workspace."
    }
  ];

  const team = [
    { name: "Julian Wright", role: "Founder & CEO", avatar: "https://picsum.photos/seed/julian/200/200" },
    { name: "Elena Chen", role: "Head of Design", avatar: "https://picsum.photos/seed/elena/200/200" },
    { name: "Marcus Thorne", role: "CTO", avatar: "https://picsum.photos/seed/marcus/200/200" },
    { name: "Sarah Miller", role: "Product Strategy", avatar: "https://picsum.photos/seed/sarah/200/200" }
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
            We build for the <span className="text-primary">Engineers</span> of tomorrow.
          </h1>
          <p className="text-xl text-on-surface-variant leading-relaxed font-medium">
            Chronos Flow was born from a simple observation: the modern developer workspace is too loud. We're on a mission to build the quietest, most powerful engineering management platform on the planet.
          </p>
        </div>

        <section className="mb-32">
          <div className="flex items-center gap-4 mb-12">
            <div className="h-px flex-1 bg-outline-variant/20" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-outline">Our Core Values</h2>
            <div className="h-px flex-1 bg-outline-variant/20" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, i) => (
              <ValueCard key={i} {...value} index={i} />
            ))}
          </div>
        </section>

        <section className="mb-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=2070" 
                  alt="Our Team"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-8 -right-8 p-8 rounded-3xl bg-primary text-white shadow-xl max-w-xs hidden md:block">
                <p className="text-lg font-bold mb-2">"Focus is not just about saying yes to one thing, it's about saying no to a thousand others."</p>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">— Julian Wright</p>
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-black text-on-surface mb-6 tracking-tight">Our Story</h2>
              <div className="space-y-6 text-on-surface-variant leading-relaxed font-medium">
                <p>
                  Founded in 2024, Chronos Flow started as a small internal tool for a high-growth engineering team. We needed a way to manage complex software projects without the bloat of traditional project management software.
                </p>
                <p>
                  What started as a side project quickly grew into a movement. Developers from all over the world began asking for access, and we realized that the need for a focused, modular engineering workspace was universal.
                </p>
                <p>
                  Today, Chronos Flow is used by over 12,000 developers, engineering leads, and technical teams who value precision and high-velocity delivery above all else.
                </p>
              </div>
              <div className="mt-10 flex gap-4">
                <Button className="flex items-center gap-2">
                  Join the Team
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <div className="flex gap-2">
                  <Button variant="secondary" size="icon"><Twitter className="h-4 w-4" /></Button>
                  <Button variant="secondary" size="icon"><Linkedin className="h-4 w-4" /></Button>
                  <Button variant="secondary" size="icon"><Github className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-32">
          <h2 className="text-3xl font-black text-on-surface mb-12 tracking-tight text-center">Meet the Engineers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {team.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="aspect-square rounded-3xl overflow-hidden mb-4 border-4 border-surface shadow-lg group-hover:scale-105 transition-transform duration-300">
                  <img 
                    src={member.avatar} 
                    alt={member.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="font-bold text-on-surface">{member.name}</h4>
                <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
