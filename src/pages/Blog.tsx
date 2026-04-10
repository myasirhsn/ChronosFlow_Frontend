import { ChevronLeft, Calendar, User, ArrowRight, Search, Tag, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const BlogCard = ({ title, excerpt, date, author, category, image, index }: { title: string, excerpt: string, date: string, author: string, category: string, image: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="h-full border-outline-variant/10 hover:border-primary/30 transition-all group overflow-hidden flex flex-col">
      <div className="aspect-video overflow-hidden relative">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/20">
            {category}
          </span>
        </div>
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <div className="flex items-center gap-4 text-[10px] font-bold text-outline uppercase tracking-widest mb-4">
          <div className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {date}</div>
          <div className="flex items-center gap-1.5"><User className="h-3 w-3" /> {author}</div>
        </div>
        <h3 className="text-2xl font-bold text-on-surface mb-4 group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-8 flex-1">{excerpt}</p>
        <Button variant="ghost" className="w-fit p-0 h-auto text-primary font-bold uppercase tracking-widest text-xs flex items-center gap-2 group-hover:translate-x-2 transition-transform">
          Read Article
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  </motion.div>
);

export const Blog = () => {
  const posts = [
    {
      title: "The Science of Deep Work: How to Master Your Focus",
      excerpt: "Understanding the neurological basis of focus and how to build a workspace that supports your brain's natural flow state.",
      date: "April 2, 2026",
      author: "Julian Wright",
      category: "Productivity",
      image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=2070",
    },
    {
      title: "Designing Modular Workflows for Complex Software Projects",
      excerpt: "How to break down massive engineering projects into manageable, modular tasks without losing sight of the big picture.",
      date: "March 28, 2026",
      author: "Elena Chen",
      category: "Engineering",
      image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=2070",
    },
    {
      title: "The Future of Remote Collaboration in 2026",
      excerpt: "Exploring the new tools and methodologies that are defining how distributed teams coordinate and build together.",
      date: "March 15, 2026",
      author: "Marcus Thorne",
      category: "Future of Work",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=2070",
    },
    {
      title: "Building a Culture of Intentional Productivity",
      excerpt: "Why output isn't everything, and how to focus on high-impact work that actually moves the needle for your team.",
      date: "March 5, 2026",
      author: "Sarah Miller",
      category: "Culture",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=2070",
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

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-20">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-on-surface mb-6">
              Insights on <span className="text-primary">Flow.</span>
            </h1>
            <p className="text-xl text-on-surface-variant leading-relaxed font-medium">
              Explore our latest articles on productivity, engineering, and the future of developer work.
            </p>
          </div>
          <div className="w-full lg:w-80">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-outline group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search articles..." 
                className="w-full bg-surface-container-low border-none rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {posts.map((post, i) => (
            <BlogCard key={i} {...post} index={i} />
          ))}
        </div>

        <section className="p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold text-on-surface mb-4">Subscribe to our newsletter</h2>
            <p className="text-on-surface-variant font-medium">Get the latest insights on productivity and deep work delivered directly to your inbox every week.</p>
          </div>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
            <Input placeholder="name@company.com" className="min-w-[300px]" />
            <Button className="px-8">Subscribe</Button>
          </div>
        </section>
      </div>
    </div>
  );
};
