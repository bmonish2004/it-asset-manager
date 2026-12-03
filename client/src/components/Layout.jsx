import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Briefcase,
  Laptop,
  Layers,
  Building2,
  Contact,
  ArrowLeftRight,
  Ticket,
  AlertTriangle,
  FileBarChart,
  ShieldCheck,
  Users,
  LogOut,
  MonitorCheck,
  Menu,
  X,
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { name: 'My Assets', path: '/my-assets', icon: Briefcase, show: true },
    { name: 'Inventory', path: '/inventory', icon: Laptop, show: hasPermission('view_assets', 'manage_assets') },
    { name: 'Categories', path: '/categories', icon: Layers, show: hasPermission('view_assets', 'manage_assets') },
    { name: 'Companies', path: '/companies', icon: Building2, show: hasPermission('view_assets', 'manage_assets', 'manage_users') },
    { name: 'Employees', path: '/employees', icon: Contact, show: hasPermission('view_assets', 'manage_assignments', 'manage_users') },
    { name: 'Assignments', path: '/assignments', icon: ArrowLeftRight, show: hasPermission('manage_assignments', 'view_assets') },
    { name: 'Tickets', path: '/tickets', icon: Ticket, show: hasPermission('view_tickets', 'create_tickets', 'manage_tickets') },
    { name: 'Warranty & Alerts', path: '/alerts', icon: AlertTriangle, show: hasPermission('view_alerts', 'manage_maintenance') },
    { name: 'Reports', path: '/reports', icon: FileBarChart, show: hasPermission('export_reports') },
    { name: 'Audit Log', path: '/audit', icon: ShieldCheck, show: hasPermission('view_assets', 'manage_assets', 'manage_users') },
    { name: 'Users & Access', path: '/users', icon: Users, show: hasPermission('manage_users') },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-900">
      {/* Mobile Top Bar */}
      <header className="lg:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <MonitorCheck className="w-6 h-6 text-blue-400" />
          <span className="font-bold text-base">Seapol IT AssetPro</span>
        </div>
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg hover:bg-slate-800 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="p-6 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-3">
              <MonitorCheck className="w-7 h-7 text-blue-400 shrink-0" />
              <div>
                <h1 className="font-bold text-base leading-tight">IT AssetPro</h1>
                <p className="text-[11px] text-slate-400">Seapol Group of Companies</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {navItems
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                const active =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-2">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 uppercase">
              {user?.role} • {user?.department}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-red-600 text-sm rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}