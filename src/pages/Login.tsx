import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ChevronRight, Loader2 } from 'lucide-react';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAppContext } from '../AppContext';
import { api } from '../lib/api';

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { setCurrentUser } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const data = await api.post('/auth/login', { email, password });
      
      if (data.session?.access_token) {
        localStorage.setItem('chronos-flow-token', data.session.access_token);
      }
      
      setCurrentUser(data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side: Branded Area */}
      <section className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 bg-primary-container">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDegHyocaxjPOzCAbiqEwGwVQVEI5-1VUX0w5TMcWwHFJHnfTohYYHDoGwwfPVq2omCE363Ww0rsYWavVbLV_Qg4OnMrGD4SMMmbgQCJF8BaEr8CaSgad_YChge9-99MSlH7Q6XRjSNJ2ljQMee1DlYXFxFq6eu9ax6V8hiO794sUvhlXaPpIdJNaBxKouo_5HwX5kmDmd34TaPlAiaSc-Mmtrxe-AS40RpMtIev5BEKP-famIuOdyq3y4m6f-VIDUFsb5lmZx22sdM" 
            className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
            alt="Workspace"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-transparent" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20">
              <div className="w-5 h-5 bg-white rounded-full" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-white">Chronos Flow</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-5xl text-white font-bold leading-tight mb-6">Master the art of deep work.</h1>
          <p className="text-white/80 text-lg leading-relaxed">
            A workspace designed for the architect of their own time. Quiet, modular, and focused.
          </p>
        </div>

        <div className="relative z-10 flex items-center space-x-6 text-white/60 text-sm font-medium">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-primary bg-slate-400" />
            ))}
          </div>
          <span>Join 12,000+ architects of focus.</span>
        </div>
      </section>

      {/* Right Side: Login Form */}
      <section className="w-full lg:w-1/2 bg-surface-container-lowest flex items-center justify-center p-8 md:p-16 lg:p-24">
        <div className="w-full max-w-[440px] flex flex-col">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-on-surface tracking-tight mb-2">Welcome Back</h2>
            <p className="text-on-surface-variant">Log in to your workspace to continue.</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm font-medium">
                {error}
              </div>
            )}
            
            <Input 
              label="Email Address"
              placeholder="name@company.com"
              type="email"
              icon={<Mail className="h-5 w-5" />}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-bold tracking-widest text-on-surface-variant uppercase">Password</label>
                <a href="#" className="text-xs font-semibold text-primary hover:underline underline-offset-4">Forgot Password?</a>
              </div>
              <Input 
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                icon={<Lock className="h-5 w-5" />}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            </div>

            <div className="flex items-center">
              <input type="checkbox" id="remember" className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary/20 bg-surface-container-low" />
              <label htmlFor="remember" className="ml-3 text-sm font-medium text-on-surface-variant cursor-pointer">Stay logged in</label>
            </div>

            <div className="space-y-4 pt-2">
              <Button type="submit" disabled={isLoading} className="w-full py-4 flex items-center justify-center gap-2">
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Login <ChevronRight className="h-5 w-5" /></>}
              </Button>
            </div>
          </form>

          <div className="mt-12 text-center">
            <p className="text-on-surface-variant font-medium">
              Don't have an account? 
              <Link to="/signup" className="text-primary font-bold hover:underline underline-offset-4 ml-1">Create an account</Link>
            </p>
          </div>

          <div className="mt-auto pt-12 flex justify-center space-x-6 text-[10px] font-bold tracking-widest text-outline uppercase">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </section>
    </div>
  );
};
