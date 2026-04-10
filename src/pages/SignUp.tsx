import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAppContext } from '../AppContext';
import { api } from '../lib/api';

export const SignUp = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { setCurrentUser } = useAppContext();
  const navigate = useNavigate();
  
  const passwordValidation = useMemo(() => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[@#]/.test(password);
    const hasMinLength = password.length >= 8;

    const criteriaCount = [hasUppercase, hasLowercase, hasNumber, hasSymbol, hasMinLength].filter(Boolean).length;
    
    // Each bar represents one of the 5 criteria being met
    const score = criteriaCount;

    // Strength label and color logic
    let strength = 'WEAK';
    let color = 'bg-error'; // Use bg-error as defined in index.css
    
    if (score >= 5) {
      strength = 'STRONG';
      color = 'bg-emerald-500';
    } else if (score >= 3) {
      strength = 'MEDIUM';
      color = 'bg-amber-500';
    }

    return {
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSymbol,
      hasMinLength,
      score,
      strength,
      color
    };
  }, [password]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = await api.post('/auth/signup', { email, password, name });
      
      if (data.session?.access_token) {
        localStorage.setItem('chronos-flow-token', data.session.access_token);
      }
      
      // Merge with a simulated avatar and role since the backend strictly handles essential data now
      setCurrentUser({
        ...data.user,
        avatar: data.user.avatar || `https://picsum.photos/seed/${data.user.id}/100/100`,
        role: data.user.role || 'Product Designer'
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side: Immersive Brand Canvas */}
      <section className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-primary items-center justify-center p-12">
        <div className="absolute inset-0 opacity-40 mix-blend-overlay">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTQg6kkwPNP_yR8Q5e4fREcQWUeq1d16Bxe9gfe1bIXpKwmWPUKMZ6SXJ2zeuB6AWmIowTu8a531XbFSDh4i6FSdIPEzh9qqOY5U9EM5x11dpkNMf8_cONswfbwqlxm4I1I9kZCj9rhqhXKLybyycpM7nvZcCUEOrNXlsJYPObAROIScc9cpiam2T6Xn57UHEbHcKIyYSSGnDABtzZx6GfCR700h0tFJKPGJ4Bv927eQlNt1FoB8TQyZ9u5cMN2A-Pidz4BD7msd3N" 
            className="object-cover w-full h-full"
            alt="Brand"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 max-w-lg text-center">
          <div className="flex items-center justify-center mb-8">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
              <div className="w-8 h-8 bg-white rounded-full" />
            </div>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-white mb-6">
            Master your schedule, define your future.
          </h1>
          <p className="text-white/80 text-xl leading-relaxed font-light">
            Join Chronos Flow to orchestrate your tasks with editorial precision and architectural clarity.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="block text-3xl font-bold text-white mb-1">99%</span>
              <span className="text-[10px] uppercase tracking-widest text-white/60 font-bold">User Focus Rate</span>
            </div>
            <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="block text-3xl font-bold text-white mb-1">12k+</span>
              <span className="text-[10px] uppercase tracking-widest text-white/60 font-bold">Fluid Teams</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-12 left-12 right-12 flex justify-between items-center text-white/40 text-xs font-bold uppercase tracking-widest">
          <span>© 2024 Chronos Flow Inc.</span>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <a href="#" className="hover:text-white transition-colors">Security</a>
          </div>
        </div>
      </section>

      {/* Right Side: Registration Form */}
      <main className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12 lg:p-24 bg-surface">
        <div className="w-full max-w-md">
          <header className="mb-10">
            <h2 className="text-3xl font-bold text-on-surface tracking-tight mb-2">Create Account</h2>
            <p className="text-on-surface-variant font-medium">Start your journey into high-performance focus.</p>
          </header>

          <form className="space-y-6" onSubmit={handleSignUp}>
            {error && (
              <div className="p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm font-medium">
                {error}
              </div>
            )}
            <Input 
              label="Full Name"
              placeholder="Alexander Wright"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              rightElement={<CheckCircle2 className="h-5 w-5 text-primary" />}
            />
            <Input 
              label="Email Address"
              placeholder="name@company.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Input 
                  label="Password"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  rightElement={
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-on-surface-variant hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  }
                />
                <div className="flex gap-1.5 mt-2">
                  <div className={`h-1 flex-1 rounded-full transition-colors ${passwordValidation.score >= 1 ? passwordValidation.color : 'bg-outline-variant/30'}`} />
                  <div className={`h-1 flex-1 rounded-full transition-colors ${passwordValidation.score >= 2 ? passwordValidation.color : 'bg-outline-variant/30'}`} />
                  <div className={`h-1 flex-1 rounded-full transition-colors ${passwordValidation.score >= 3 ? passwordValidation.color : 'bg-outline-variant/30'}`} />
                  <div className={`h-1 flex-1 rounded-full transition-colors ${passwordValidation.score >= 4 ? passwordValidation.color : 'bg-outline-variant/30'}`} />
                  <div className={`h-1 flex-1 rounded-full transition-colors ${passwordValidation.score >= 5 ? passwordValidation.color : 'bg-outline-variant/30'}`} />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
                    Strength: <span className={passwordValidation.score > 0 ? (passwordValidation.strength === 'STRONG' ? 'text-emerald-500' : passwordValidation.strength === 'MEDIUM' ? 'text-amber-500' : 'text-error') : 'text-on-surface-variant'}>
                      {passwordValidation.score > 0 ? passwordValidation.strength : 'NONE'}
                    </span>
                  </p>
                  <div className="flex gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${passwordValidation.hasUppercase ? 'bg-emerald-500' : 'bg-outline-variant/30'}`} title="Uppercase" />
                    <div className={`w-1.5 h-1.5 rounded-full ${passwordValidation.hasLowercase ? 'bg-emerald-500' : 'bg-outline-variant/30'}`} title="Lowercase" />
                    <div className={`w-1.5 h-1.5 rounded-full ${passwordValidation.hasNumber ? 'bg-emerald-500' : 'bg-outline-variant/30'}`} title="Number" />
                    <div className={`w-1.5 h-1.5 rounded-full ${passwordValidation.hasSymbol ? 'bg-emerald-500' : 'bg-outline-variant/30'}`} title="Symbol (@ or #)" />
                    <div className={`w-1.5 h-1.5 rounded-full ${passwordValidation.hasMinLength ? 'bg-emerald-500' : 'bg-outline-variant/30'}`} title="Min 8 chars" />
                  </div>
                </div>
              </div>
              <Input 
                label="Confirm Password"
                placeholder="••••••••"
                type="password"
                required
              />
            </div>

            <div className="flex items-start gap-3 pt-2">
              <input type="checkbox" id="terms" required className="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary/20 bg-surface-container-low" />
              <label htmlFor="terms" className="text-sm text-on-surface-variant leading-tight cursor-pointer">
                I agree to the <Link to="/terms" className="text-primary font-semibold hover:underline underline-offset-4">Terms of Service</Link> and <Link to="/privacy" className="text-primary font-semibold hover:underline underline-offset-4">Privacy Policy</Link>.
              </label>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full py-4 mt-4 flex justify-center items-center gap-2">
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create Account'}
            </Button>
          </form>

          <footer className="mt-12 text-center">
            <p className="text-sm text-on-surface-variant font-medium">
              Already have an account? 
              <Link to="/login" className="text-primary font-bold hover:underline underline-offset-4 ml-1">Log in</Link>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
};
