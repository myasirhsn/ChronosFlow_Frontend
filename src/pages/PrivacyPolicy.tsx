import { ChevronLeft, Shield, Lock, Eye, Share2, Database, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </Button>
        </Link>
        
        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 rounded-2xl primary-gradient flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">Privacy Policy</h1>
            <p className="text-on-surface-variant font-medium">Last updated: April 8, 2026</p>
          </div>
        </div>
        
        <Card className="p-8 md:p-12 space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Database className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold text-on-surface">1. Information We Collect</h2>
            </div>
            <div className="space-y-4 text-on-surface-variant leading-relaxed">
              <p>
                At Architect Flow, we take your privacy seriously. We collect information that you provide directly to us, including:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Account Information:</strong> Name, email address, and authentication credentials.</li>
                <li><strong>Profile Information:</strong> Job title, department, and profile picture.</li>
                <li><strong>Project Data:</strong> Tasks, boards, timelines, and team interactions created within the platform.</li>
                <li><strong>Communication Data:</strong> Feedback, support requests, and messages sent to our team.</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Eye className="h-5 w-5 text-emerald-500" />
              <h2 className="text-2xl font-bold text-on-surface">2. How We Use Your Information</h2>
            </div>
            <div className="space-y-4 text-on-surface-variant leading-relaxed">
              <p>
                We use the collected information for the following industrial purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To provide and maintain our architectural project management services.</li>
                <li>To notify you about changes to our service or security updates.</li>
                <li>To provide customer support and gather feedback for platform optimization.</li>
                <li>To monitor usage patterns and improve the overall user experience.</li>
                <li>To detect, prevent, and address technical issues or security vulnerabilities.</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Share2 className="h-5 w-5 text-amber-500" />
              <h2 className="text-2xl font-bold text-on-surface">3. Data Sharing and Disclosure</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              We do not sell your personal data. We may share information with third-party service providers who perform services on our behalf, such as cloud hosting (Google Cloud), analytics, and payment processing. These providers are strictly bound by confidentiality agreements and are prohibited from using your data for any other purpose.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="h-5 w-5 text-rose-500" />
              <h2 className="text-2xl font-bold text-on-surface">4. Security Standards</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              Architect Flow employs enterprise-grade security measures, including AES-256 encryption at rest and TLS 1.3 for data in transit. We conduct regular security audits and penetration testing to ensure the highest level of protection for your architectural data.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Bell className="h-5 w-5 text-purple-500" />
              <h2 className="text-2xl font-bold text-on-surface">5. Your Rights and Choices</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              Under GDPR and CCPA, you have the right to access, correct, or delete your personal information. You can manage your communication preferences through your account settings or by contacting our Data Protection Officer at privacy@architectflow.com.
            </p>
          </section>
        </Card>

        <div className="mt-12 text-center text-sm text-on-surface-variant">
          <p>© 2026 Architect Flow Inc. All rights reserved.</p>
          <p className="mt-2">Questions? Contact our legal team at legal@architectflow.com</p>
        </div>
      </div>
    </div>
  );
};
