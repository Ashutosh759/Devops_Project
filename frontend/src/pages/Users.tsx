import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, UserPlus, AlertCircle, ShieldAlert } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const { token } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Operations Manager');
  const [fullName, setFullName] = useState('');
  const [assignedPort, setAssignedPort] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    setError(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          username,
          email,
          password,
          role,
          profile: {
            fullName,
            assignedPort: role === 'Customs Officer' ? assignedPort : undefined
          }
        })
      });

      const json = await res.json();
      if (json.success) {
        setSuccess(true);
        // Clear form
        setUsername('');
        setEmail('');
        setPassword('');
        setFullName('');
        setAssignedPort('');
      } else {
        setError(json.error?.message || 'Failed to create user record.');
      }
    } catch (err) {
      setError('Cannot connect to registration endpoint.');
    }
  };

  return (
    <div className="flex flex-col space-y-4 font-mono text-xs">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 select-none">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-500" />
          <h1 className="font-mono text-sm font-extrabold uppercase text-white">Identity & Access Console</h1>
        </div>
        <span className="text-[10px] text-brand-muted uppercase">Admin Only</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Access Creation Form */}
        <div className="md:col-span-2 bg-brand-card border border-brand-border p-4 shadow-xl">
          <h2 className="font-bold border-b border-brand-border pb-1.5 mb-4 uppercase text-white tracking-wider flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-blue-400" /> Register Operations Staff
          </h2>

          {success && (
            <div className="bg-brand-green/10 border border-brand-green/20 text-brand-green p-2.5 text-xs font-mono mb-4 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Team member authorization profiles generated successfully.
            </div>
          )}

          {error && (
            <div className="bg-brand-red/10 border border-brand-red/20 text-brand-red p-2.5 text-xs font-mono mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="dense-label">Operator Code / Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. jsmith"
                  className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                />
              </div>
              <div>
                <label className="dense-label">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. John Smith"
                  className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="dense-label">Official Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="operator@control.com"
                  className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                />
              </div>
              <div>
                <label className="dense-label">Initial Secret / Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="dense-label">Access Role Assignment</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                >
                  <option value="Operations Manager">Operations Manager</option>
                  <option value="Warehouse Manager">Warehouse Manager</option>
                  <option value="Customs Officer">Customs Officer</option>
                  <option value="Customer">Customer</option>
                </select>
              </div>

              {role === 'Customs Officer' && (
                <div>
                  <label className="dense-label">Assigned Entry Port Checkpoint</label>
                  <input
                    type="text"
                    required
                    value={assignedPort}
                    onChange={e => setAssignedPort(e.target.value)}
                    placeholder="e.g. Rotterdam Port"
                    className="w-full bg-brand-bg border border-brand-border p-1.5 rounded text-white"
                  />
                </div>
              )}
            </div>

            <button type="submit" className="dense-btn-primary px-5 py-2">
              Generate Operator Profile
            </button>
          </form>
        </div>

        {/* Audit trail sidebar info */}
        <div className="md:col-span-1 bg-brand-card border border-brand-border p-4 leading-relaxed text-brand-muted text-[10px]">
          <h3 className="font-bold border-b border-brand-border pb-1.5 mb-2.5 text-white uppercase">RBAC Specifications</h3>
          <p className="mb-2"><span className="text-white font-bold">Admin:</span> Complete platform config, audits reading, and user registrations.</p>
          <p className="mb-2"><span className="text-white font-bold">Operations Manager:</span> Declare cargo, update location coordinates, alter transit statuses.</p>
          <p className="mb-2"><span className="text-white font-bold">Warehouse Manager:</span> Manage storage occupancy volumes, scan check-ins.</p>
          <p className="mb-2"><span className="text-white font-bold">Customs Officer:</span> Inspection reviews, status updates for port clearings.</p>
        </div>
      </div>
    </div>
  );
};
export default UsersPage;
