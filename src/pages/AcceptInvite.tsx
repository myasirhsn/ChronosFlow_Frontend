import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../AppContext';
import { Button } from '../components/Button';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export const AcceptInvite: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { acceptInvite, currentUser } = useAppContext();
  const navigate = useNavigate();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setError('Invalid or missing invitation token.');
      return;
    }

    if (!currentUser) {
      // Wait for login or redirect to login with return URL
      return;
    }

    const processInvite = async () => {
      try {
        await acceptInvite(token);
        setStatus('success');
      } catch (err: any) {
        setStatus('error');
        setError(err.message || 'Failed to accept invitation.');
      }
    };

    processInvite();
  }, [token, currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-surface">
        <div className="max-w-md w-full bg-surface-container rounded-3xl p-8 border border-outline-variant/10 text-center space-y-6">
          <h2 className="text-2xl font-bold text-on-surface">Join the Team</h2>
          <p className="text-on-surface-variant">You've been invited to join a project. Please log in or sign up to accept the invitation.</p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => navigate(`/login?returnTo=${window.location.pathname}${window.location.search}`)}>
              Log In
            </Button>
            <Button variant="secondary" onClick={() => navigate('/signup')}>
              Create Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-surface">
      <div className="max-w-md w-full bg-surface-container rounded-3xl p-8 border border-outline-variant/10 text-center space-y-6">
        {status === 'loading' && (
          <div className="space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
            <h2 className="text-2xl font-bold text-on-surface">Joining Project...</h2>
            <p className="text-on-surface-variant italic">Validating your invitation token</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 animate-in zoom-in-95">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
            <h2 className="text-2xl font-bold text-on-surface">Welcome Aboard!</h2>
            <p className="text-on-surface-variant">You have successfully joined the project team.</p>
            <Button className="w-full" onClick={() => navigate('/boards')}>
              Go to Project Board
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 animate-in zoom-in-95">
            <XCircle className="h-12 w-12 text-rose-500 mx-auto" />
            <h2 className="text-2xl font-bold text-on-surface">Invitation Error</h2>
            <p className="text-rose-500 font-medium">{error}</p>
            <Button variant="secondary" className="w-full" onClick={() => navigate('/')}>
              Return to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
