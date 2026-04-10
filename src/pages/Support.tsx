import React, { useState } from 'react';
import { ChevronLeft, Mail, MessageSquare, LifeBuoy, Search, ExternalLink, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card } from '../components/Card';
import { motion } from 'framer-motion';

export const Support = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      question: "How do I reset my password?",
      answer: "You can reset your password by clicking the 'Forgot Password' link on the login page. We'll send you an email with instructions."
    },
    {
      question: "Can I use Architect Flow with my team?",
      answer: "Yes! Architect Flow is built for collaboration. You can invite team members via the Team page and assign them to specific projects."
    },
    {
      question: "What are the keyboard shortcuts?",
      answer: "Press '?' anywhere in the app to see a full list of available keyboard shortcuts for faster navigation."
    },
    {
      question: "How do I export my data?",
      answer: "Go to Settings > Data Management to export your tasks and projects in JSON or CSV format."
    }
  ];

  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </Button>
        </Link>

        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-4">
            How can we help you?
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            Search our knowledge base or get in touch with our support team.
          </p>
          
          <div className="mt-8 max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-outline" />
            <input
              type="text"
              placeholder="Search for articles, guides, and more..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/20 rounded-2xl pl-12 pr-4 py-4 text-on-surface focus:outline-none focus:border-primary/50 shadow-sm transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <Card className="p-6 flex flex-col items-center text-center hover:border-primary/30 transition-colors group cursor-pointer">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
              <LifeBuoy className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-on-surface mb-2">Knowledge Base</h3>
            <p className="text-sm text-on-surface-variant mb-4">Detailed guides and documentation for every feature.</p>
            <Button variant="ghost" size="sm" className="mt-auto text-primary">
              Browse Articles <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Card>

          <Card className="p-6 flex flex-col items-center text-center hover:border-primary/30 transition-colors group cursor-pointer">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4 group-hover:scale-110 transition-transform">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-on-surface mb-2">Community Forum</h3>
            <p className="text-sm text-on-surface-variant mb-4">Connect with other users and share best practices.</p>
            <Button variant="ghost" size="sm" className="mt-auto text-emerald-500">
              Join Discussion <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Card>

          <Card className="p-6 flex flex-col items-center text-center hover:border-primary/30 transition-colors group cursor-pointer">
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4 group-hover:scale-110 transition-transform">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-on-surface mb-2">Direct Support</h3>
            <p className="text-sm text-on-surface-variant mb-4">Can't find what you need? Our team is here to help.</p>
            <Button variant="ghost" size="sm" className="mt-auto text-amber-500">
              Contact Us <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <section>
            <h2 className="text-2xl font-bold text-on-surface mb-8">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqs.map((faq, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-surface-container-low border border-outline-variant/10"
                >
                  <h4 className="font-bold text-on-surface mb-2">{faq.question}</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="bg-surface-container-high/30 rounded-3xl p-8 border border-outline-variant/10">
            <h2 className="text-2xl font-bold text-on-surface mb-2">Send us a message</h2>
            <p className="text-on-surface-variant text-sm mb-8">We typically respond within 24 hours.</p>
            
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <Input label="First Name" placeholder="John" />
                <Input label="Last Name" placeholder="Doe" />
              </div>
              <Input label="Email Address" type="email" placeholder="john@example.com" />
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline block">Subject</label>
                <select className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary/50 transition-all">
                  <option>Technical Issue</option>
                  <option>Billing Question</option>
                  <option>Feature Request</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline block">Message</label>
                <textarea 
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary/50 min-h-[120px] transition-all resize-none"
                  placeholder="Tell us more about your inquiry..."
                />
              </div>
              <Button className="w-full py-4 text-base">Send Message</Button>
            </form>
          </section>
        </div>

        <footer className="mt-20 pt-8 border-t border-outline-variant/20 text-center">
          <p className="text-sm text-on-surface-variant">
            Architect Flow Support Center • Version 2.4.0 • <a href="#" className="text-primary hover:underline inline-flex items-center gap-1">System Status <ExternalLink className="h-3 w-3" /></a>
          </p>
        </footer>
      </div>
    </div>
  );
};
