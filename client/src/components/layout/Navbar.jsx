import React from 'react';
import { Menu, Bell, User, ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import authService from '../../services/authService';

const Navbar = ({ toggleSidebar }) => {
  const location = useLocation();
  const currentUser = authService.getCurrentUser();

  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/preview')) {
      return 'Data Preview Grid';
    }
    if (pathname.startsWith('/insights')) {
      return 'AI Operational Diagnosis';
    }
    if (pathname.startsWith('/chat')) {
      return 'Consultant Conversational Sandbox';
    }
    switch (pathname) {
      case '/dashboard':
        return 'Operations Dashboard';
      case '/upload':
        return 'Dataset Import Manager';
      case '/reports':
        return 'Executive PDF Exporter';
      default:
        return 'System Hub';
    }
  };

  const getInitials = (name) => {
    if (!name) return 'JD';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6">
      {/* Left side: Hamburger on mobile + Section header */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-slate-100 lg:hidden text-slate-500 focus:outline-none"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-sm font-semibold text-slate-500 hidden sm:inline">
          Console
        </span>
        <span className="text-slate-300 hidden sm:inline">/</span>
        <h2 className="text-base font-bold text-slate-800">
          {getPageTitle(location.pathname)}
        </h2>
      </div>

      {/* Right side: Notifications + User Widget */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-500" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* User Card */}
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-brand-900 text-white flex items-center justify-center font-bold text-sm">
            {getInitials(currentUser?.fullName)}
          </div>
          <div className="hidden md:block text-left">
            <span className="text-xs font-bold text-slate-800 block">
              {currentUser?.fullName || 'Jane Doe'}
            </span>
            <span className="text-[10px] text-slate-500 block -mt-0.5 uppercase tracking-wide">
              {currentUser?.role || 'Operations Manager'}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
