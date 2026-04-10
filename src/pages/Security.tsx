import { ChevronLeft, Shield, Lock, Eye, Key, Server, FileCheck, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion } from 'motion/react';

const SecurityFeature = ({ icon: Icon, title, description, index }: { icon: any, title: string, description: string, index: number }) => (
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

export const Security = () => {
  const securityFeatures = [
    {
      icon: Lock,
      title: "End-to-End Encryption",
      description: "All your data is encrypted at rest and in transit using AES-256 and TLS 1.3 protocols. Your code and tasks are for your eyes only."
    },
    {
      icon: Eye,
      title: "Granular Access Control",
      description: "Define precise permissions for every team member. Role-based access control (RBAC) ensures everyone has exactly the access they need."
    },
    {
      icon: ShieldCheck,
      title: "Compliance Ready",
      description: "Chronos Flow is built to meet SOC2, GDPR, and HIPAA compliance standards, ensuring your engineering data stays protected."
    },
    {
      icon: Key,
      title: "SSO & SAML",
      description: "Integrate with your existing identity providers like Okta, Google Workspace, and Azure AD for secure, centralized authentication."
    },
    {
      icon: Server,
      title: "Infrastructure Security",
      description: "Hosted on world-class cloud infrastructure with multi-region redundancy and automated daily backups to prevent data loss."
    },
    {
      icon: FileCheck,
      title: "Audit Logs",
      description: "Keep track of every action within your workspace. Detailed audit trails provide transparency and accountability for all changes."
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
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-primary"
          >
            <Shield className="h-4 w-4" />
            <span>Enterprise-Grade Security</span>
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface mb-6">
            Your Code is <span className="text-primary">Safe</span> with Us.
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            We prioritize the security of your engineering workflows. Chronos Flow is built with a security-first mindset to protect your most valuable intellectual property.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {securityFeatures.map((feature, i) => (
            <SecurityFeature key={i} {...feature} index={i} />
          ))}
        </div>

        <section className="mt-32 p-12 md:p-20 rounded-[3rem] bg-surface-container-high border border-outline-variant/10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-on-surface mb-6">Security Incident Response</h2>
              <p className="text-on-surface-variant mb-8 leading-relaxed">
                Our dedicated security team monitors our infrastructure 24/7. In the rare event of an incident, we have a robust response plan to ensure minimal impact and maximum transparency.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="px-8 py-3">Report a Vulnerability</Button>
                <Button variant="secondary" className="px-8 py-3">Security Whitepaper</Button>
              </div>
            </div>
            <div className="bg-surface-container-lowest p-8 rounded-3xl border border-outline-variant/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-on-surface">Security Status</h4>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <span className="text-sm font-medium text-on-surface">Core Systems</span>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-500">Operational</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <span className="text-sm font-medium text-on-surface">Data Encryption</span>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-500">Active</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <span className="text-sm font-medium text-on-surface">API Gateway</span>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-500">Secure</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
