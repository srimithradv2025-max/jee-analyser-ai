import { Outlet, Link, useLocation } from 'react-router-dom';
import { Atom, Calculator, FlaskConical, BarChart3, Home } from 'lucide-react';
import { cn } from '@/lib/utils'; // FIXED (recommended alias)

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/subject/mathematics', label: 'Mathematics', icon: Calculator },
  { path: '/subject/physics', label: 'Physics', icon: Atom },
  { path: '/subject/chemistry', label: 'Chemistry', icon: FlaskConical },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background font-body">
      
      {/* Top Nav */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">

            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Atom className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-heading font-bold text-lg tracking-tight">
                JEE Analyser
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path));

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-border px-2 py-2 flex gap-1 overflow-x-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}