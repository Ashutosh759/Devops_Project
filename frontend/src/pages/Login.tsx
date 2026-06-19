import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Terminal, AlertTriangle } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const json = await res.json();
      if (json.success) {
        login(json.data.token, json.data.user);
        navigate('/');
      } else {
        setError(json.error?.message || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      setError('Cannot connect to network control tower server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-brand-bg font-sans text-brand-text">
      <div className="w-[380px] bg-brand-card border border-brand-border p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6 border-b border-brand-border pb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-green animate-ping" />
          <div>
            <h1 className="font-mono text-sm font-extrabold tracking-wider uppercase text-white">GSV COMMAND TOWER</h1>
            <p className="text-[9px] font-mono text-brand-muted uppercase">Secure Gateway Login</p>
          </div>
        </div>

        {error && (
          <div className="bg-brand-red/10 border border-brand-red/20 text-brand-red p-2.5 text-xs font-mono mb-4 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          <div>
            <label className="dense-label">Console Access Email</label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-brand-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="operator@control.com"
                className="w-full pl-8 pr-3 py-2 bg-brand-bg border border-brand-border rounded focus:outline-none focus:border-blue-500 text-white transition-colors duration-150"
              />
            </div>
          </div>

          <div>
            <label className="dense-label">Access Cryptokey / Password</label>
            <div className="relative">
              <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-brand-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-8 pr-3 py-2 bg-brand-bg border border-brand-border rounded focus:outline-none focus:border-blue-500 text-white transition-colors duration-150"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded transition-colors duration-150 cursor-pointer disabled:opacity-50"
          >
            <Terminal className="w-4 h-4" />
            {isLoading ? 'ESTABLISHING HANDSHAKE...' : 'EXECUTE AUTHORIZATION'}
          </button>
        </form>

        <div className="mt-6 border-t border-brand-border pt-4 text-[9px] font-mono text-brand-muted leading-relaxed">
          <p>WARNING: Unauthorized console operations are subject to active session termination and audit logging.</p>
        </div>
      </div>
    </div>
  );
};
export default Login;
