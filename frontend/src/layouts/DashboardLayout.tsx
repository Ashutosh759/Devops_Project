import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  Navigation,
  Warehouse,
  Shield,
  Activity,
  LogOut,
  User,
  Settings,
  Bell,
  Users,
  Grid,
  FileText
} from 'lucide-react';

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: Grid, roles: ['Admin', 'Operations Manager', 'Warehouse Manager', 'Customs Officer', 'Customer'] },
    { name: 'Shipments', path: '/shipments', icon: Navigation, roles: ['Admin', 'Operations Manager', 'Warehouse Manager', 'Customs Officer', 'Customer'] },
    { name: 'Warehouses', path: '/warehouses', icon: Warehouse, roles: ['Admin', 'Operations Manager', 'Warehouse Manager'] },
    { name: 'Customs', path: '/customs', icon: Shield, roles: ['Admin', 'Operations Manager', 'Customs Officer'] },
    { name: 'Audit Logs', path: '/audit', icon: FileText, roles: ['Admin', 'Operations Manager'] },
    { name: 'Analytics', path: '/analytics', icon: Activity, roles: ['Admin', 'Operations Manager'] },
    { name: 'User Management', path: '/users', icon: Users, roles: ['Admin'] },
    { name: 'Settings', path: '/settings', icon: Settings, roles: ['Admin', 'Operations Manager', 'Warehouse Manager', 'Customs Officer', 'Customer'] }
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-brand-bg font-sans text-brand-text">
      {/* Sidebar */}
      <aside className="w-56 bg-brand-card border-r border-brand-border flex flex-col justify-between select-none">
        <div>
          {/* Logo */}
          <div className="h-12 border-b border-brand-border px-4 flex items-center gap-2 bg-brand-bg">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-green animate-pulse" />
            <span className="font-mono text-xs font-bold tracking-wider text-brand-text">GSV NETWORK</span>
          </div>

          {/* Navigation links */}
          <nav className="p-2.5 space-y-1">
            {filteredMenu.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-l-none'
                      : 'text-brand-muted hover:bg-[#202a45]/30 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Details */}
        <div className="p-2.5 border-t border-brand-border bg-brand-bg">
          <div className="flex items-center gap-2.5 mb-2 font-mono text-[10px] text-brand-muted">
            <div className="w-7 h-7 rounded-full bg-brand-border flex items-center justify-center text-white shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="truncate">
              <p className="font-bold text-brand-text leading-tight">{user?.username}</p>
              <p className="text-[9px] uppercase leading-none mt-0.5">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-1.5 border border-brand-border hover:bg-brand-red/10 hover:text-brand-red text-brand-muted font-semibold text-xs py-1.5 rounded transition-all duration-150"
          >
            <LogOut className="w-3.5 h-3.5" /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header bar */}
        <header className="h-12 border-b border-brand-border px-4 bg-brand-card flex items-center justify-between font-mono text-xs select-none">
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-brand-muted">NETWORK OVERVIEW</span>
            <span className="text-brand-border">|</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-brand-green' : 'bg-brand-red'}`} />
              <span className="text-[10px] text-brand-muted">
                {isConnected ? 'LIVE TELEMETRY PORT CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-brand-muted">
            <span>SYS TIME: {new Date().toLocaleTimeString()}</span>
            <button className="relative hover:text-white p-1 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-brand-red rounded-full animate-ping" />
            </button>
          </div>
        </header>

        {/* Content canvas */}
        <main className="flex-1 overflow-auto bg-brand-bg p-4 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
