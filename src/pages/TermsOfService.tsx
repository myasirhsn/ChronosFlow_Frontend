import { ChevronLeft, Scale, Gavel, FileText, AlertTriangle, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-surface animate-in fade-in duration-700">
      <div className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-8 -ml-4 group">
            <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </Button>
        </Link>
        
        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/10">
            <Scale className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">Terms of Service</h1>
            <p className="text-on-surface-variant font-medium">Last updated: April 8, 2026</p>
          </div>
        </div>
        
        <Card className="p-8 md:p-12 space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Gavel className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold text-on-surface">1. Acceptance of Terms</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              By accessing and using Architect Flow, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site. The materials contained in this website are protected by applicable copyright and trademark law.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-5 w-5 text-emerald-500" />
              <h2 className="text-2xl font-bold text-on-surface">2. Use License</h2>
            </div>
            <div className="space-y-4 text-on-surface-variant leading-relaxed">
              <p>
                Permission is granted to temporarily download one copy of the materials (information or software) on Architect Flow's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Modify or copy the materials;</li>
                <li>Use the materials for any commercial purpose, or for any public display (commercial or non-commercial);</li>
                <li>Attempt to decompile or reverse engineer any software contained on Architect Flow's website;</li>
                <li>Remove any copyright or other proprietary notations from the materials; or</li>
                <li>Transfer the materials to another person or "mirror" the materials on any other server.</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h2 className="text-2xl font-bold text-on-surface">3. Disclaimer</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              The materials on Architect Flow's website are provided on an 'as is' basis. Architect Flow makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <HelpCircle className="h-5 w-5 text-rose-500" />
              <h2 className="text-2xl font-bold text-on-surface">4. Limitations</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              In no event shall Architect Flow or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Architect Flow's website, even if Architect Flow or an Architect Flow authorized representative has been notified orally or in writing of the possibility of such damage.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Scale className="h-5 w-5 text-purple-500" />
              <h2 className="text-2xl font-bold text-on-surface">5. Governing Law</h2>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              These terms and conditions are governed by and construed in accordance with the laws of the State of California and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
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
