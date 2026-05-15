import { NavLink } from 'react-router-dom';
import { FileText, TrendingUp, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SubjectTabs() {
  const tabs = [
    { path: 'papers', label: 'Previous Year Papers', icon: FileText },
    { path: 'frequent', label: 'Frequently Asked', icon: TrendingUp },
    { path: 'test', label: 'Practice Test', icon: ClipboardCheck },
  ];

  return (
    <div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map(tab => {
          const Icon = tab.icon;

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all border",
                  isActive
                    ? "bg-card border-primary/20 text-foreground shadow-sm"
                    : "bg-transparent border-transparent text-muted-foreground hover:bg-card hover:border"
                )
              }
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}