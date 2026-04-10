import { ChevronLeft, Check, Zap, Rocket, Shield, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useState } from 'react';

const PricingCard = ({ plan, price, description, features, highlighted, index, yearly }: { plan: string, price: string, description: string, features: string[], highlighted?: boolean, index: number, yearly: boolean }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="h-full"
  >
    <Card className={cn(
      "p-8 h-full flex flex-col transition-all duration-300 relative overflow-hidden",
      highlighted ? "border-primary border-2 shadow-2xl shadow-primary/10 scale-105 z-10" : "border-outline-variant/10 hover:border-primary/30"
    )}>
      {highlighted && (
        <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-bl-xl">
          Most Popular
        </div>
      )}
      
      <div className="mb-8">
        <h3 className="text-xl font-bold text-on-surface mb-2">{plan}</h3>
        <p className="text-on-surface-variant text-sm font-medium mb-6">{description}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-black text-on-surface">${price}</span>
          <span className="text-on-surface-variant text-sm font-bold uppercase tracking-widest">/ {yearly ? 'year' : 'month'}</span>
        </div>
      </div>

      <div className="flex-1 space-y-4 mb-10">
        {features.map((feature, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <Check className="h-3 w-3" />
            </div>
            <span className="text-sm text-on-surface-variant font-medium">{feature}</span>
          </div>
        ))}
      </div>

      <Link to="/signup">
        <Button variant={highlighted ? "primary" : "secondary"} className="w-full py-4 text-sm font-bold uppercase tracking-widest">
          {plan === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
        </Button>
      </Link>
    </Card>
  </motion.div>
);

export const Pricing = () => {
  const [yearly, setYearly] = useState(false);

  const plans = [
    {
      plan: "Starter",
      price: yearly ? "0" : "0",
      description: "Perfect for individual developers.",
      features: [
        "Up to 3 active projects",
        "Basic Kanban boards",
        "Deep Work Timer",
        "Standard analytics",
        "Community support"
      ]
    },
    {
      plan: "Professional",
      price: yearly ? "120" : "12",
      description: "For engineers who need more power.",
      highlighted: true,
      features: [
        "Unlimited active projects",
        "Advanced Kanban & Timeline",
        "Custom workspace themes",
        "Detailed productivity reports",
        "Priority email support",
        "Slack & GitHub integrations"
      ]
    },
    {
      plan: "Enterprise",
      price: yearly ? "480" : "48",
      description: "The ultimate tool for high-performing teams.",
      features: [
        "Everything in Professional",
        "SSO & Advanced Security",
        "Custom API access",
        "Dedicated account manager",
        "Team performance analytics",
        "99.9% Uptime SLA"
      ]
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

        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Simple, Transparent <span className="text-primary">Pricing.</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mb-10">
            Choose the plan that fits your engineering needs. No hidden fees, no complex contracts.
          </p>

          <div className="flex items-center justify-center gap-4 mb-12">
            <span className={cn("text-sm font-bold transition-colors", !yearly ? "text-on-surface" : "text-on-surface-variant")}>Monthly</span>
            <button 
              onClick={() => setYearly(!yearly)}
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out bg-primary focus:outline-none"
            >
              <span className={cn(
                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                yearly ? "translate-x-5" : "translate-x-0"
              )} />
            </button>
            <span className={cn("text-sm font-bold transition-colors", yearly ? "text-on-surface" : "text-on-surface-variant")}>
              Yearly <span className="text-emerald-500 text-[10px] ml-1 uppercase tracking-widest">Save 20%</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
          {plans.map((plan, i) => (
            <PricingCard key={i} {...plan} index={i} yearly={yearly} />
          ))}
        </div>

        <section className="grid lg:grid-cols-2 gap-12 items-center p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Need a custom plan?</h2>
            <p className="text-on-surface-variant mb-8 leading-relaxed">
              We understand that every engineering organization has unique requirements. Contact our sales team for a tailored solution that fits your specific needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button className="px-8 py-3">Talk to Sales</Button>
              <Button variant="secondary" className="px-8 py-3">View Enterprise Features</Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Shield, title: "Secure", desc: "Enterprise-grade security" },
              { icon: Users, title: "Scalable", desc: "Grows with your team" },
              { icon: Zap, title: "Fast", desc: "Optimized for speed" },
              { icon: Rocket, title: "Modern", desc: "Cutting-edge tools" },
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/5">
                <item.icon className="h-6 w-6 text-primary mb-3" />
                <h4 className="font-bold text-on-surface text-sm mb-1">{item.title}</h4>
                <p className="text-xs text-on-surface-variant font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
