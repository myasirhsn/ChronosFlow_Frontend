import { ChevronLeft, Shield, Info, Settings, Eye, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';

const PolicySection = ({ icon: Icon, title, content, index }: { icon: any, title: string, content: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="mb-12 last:mb-0"
  >
    <div className="flex items-center gap-4 mb-6">
      <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="text-2xl font-bold text-on-surface">{title}</h2>
    </div>
    <div className="prose prose-sm max-w-none text-on-surface-variant leading-relaxed space-y-4 font-medium">
      {content.split('\n\n').map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </div>
  </motion.div>
);

export const CookiePolicy = () => {
  const sections = [
    {
      icon: Info,
      title: "What are cookies?",
      content: "Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work, or work more efficiently, as well as to provide information to the owners of the site.\n\nAt Chronos Flow, we use cookies to enhance your experience, understand how you interact with our workspace, and improve our services."
    },
    {
      icon: Settings,
      title: "How we use cookies",
      content: "We use cookies for several reasons. Some cookies are required for technical reasons in order for our website to operate, and we refer to these as 'essential' or 'strictly necessary' cookies. Other cookies also enable us to track and target the interests of our users to enhance the experience on our Online Properties.\n\nSpecifically, we use cookies to keep you logged in, remember your workspace preferences (like theme and accent color), and analyze our traffic to optimize performance."
    },
    {
      icon: Eye,
      title: "Types of cookies we use",
      content: "Essential Cookies: These are strictly necessary to provide you with services available through our website and to use some of its features, such as access to secure areas.\n\nPerformance and Functionality Cookies: These cookies are used to enhance the performance and functionality of our website but are non-essential to their use.\n\nAnalytics and Customization Cookies: These cookies collect information that is used either in aggregate form to help us understand how our website is being used or how effective our marketing campaigns are."
    },
    {
      icon: Lock,
      title: "How can I control cookies?",
      content: "You have the right to decide whether to accept or reject cookies. You can set or amend your web browser controls to accept or refuse cookies. If you choose to reject cookies, you may still use our website though your access to some functionality and areas of our website may be restricted.\n\nMost web browsers allow some control of most cookies through the browser settings. To find out more about cookies, including how to see what cookies have been set, visit www.aboutcookies.org or www.allaboutcookies.org."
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
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-6 w-6 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">Legal Documentation</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Cookie <span className="text-primary">Policy.</span>
          </h1>
          <p className="text-on-surface-variant text-lg font-medium">
            Last updated: April 8, 2026
          </p>
        </div>

        <Card className="p-8 md:p-12 border-outline-variant/10">
          {sections.map((section, i) => (
            <PolicySection key={i} {...section} index={i} />
          ))}
        </Card>

        <footer className="mt-20 pt-8 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-outline font-bold uppercase tracking-widest">
            © 2026 Chronos Flow. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-xs text-outline font-bold uppercase tracking-widest hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-xs text-outline font-bold uppercase tracking-widest hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </footer>
      </div>
    </div>
  );
};
