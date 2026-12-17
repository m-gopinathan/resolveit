import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Badge, Dropdown } from '../common';
import { NotificationBell } from '../notifications/NotificationBell';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/issues': 'Issues',
  '/profile': 'Profile',
};

export function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/projects/')
      ? 'Project Details'
      : location.pathname.startsWith('/issues/')
        ? 'Issue Details'
        : 'ResolveIT');

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const userMenuItems = [
    {
      label: 'Profile',
      icon: User,
      onClick: () => navigate('/profile'),
    },
    {
      label: 'Sign out',
      icon: LogOut,
      danger: true,
      onClick: logout,
    },
  ];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        {user?.role && (
          <Badge variant="primary" className="hidden capitalize sm:inline-flex">
            {user.role}
          </Badge>
        )}

        <NotificationBell />

        <Dropdown
          items={userMenuItems}
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                {initials}
              </span>
              <span className="hidden max-w-32 truncate sm:inline">{user?.name}</span>
              <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>
          }
        />
      </div>
    </header>
  );
}
