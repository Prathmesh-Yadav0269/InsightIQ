import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  FileSpreadsheet,
  Sparkles,
  MessageSquareCode,
  FileDown,
  LogOut,
  BrainCircuit,
  Home
} from 'lucide-react';
import authService from '../../services/authService';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Upload Dataset', path: '/upload', icon: UploadCloud },
    { name: 'Data Preview', path: '/preview', icon: FileSpreadsheet },
    { name: 'AI Insights', path: '/insights', icon: Sparkles },
    { name: 'Chat With Data', path: '/chat', icon: MessageSquareCode },
    { name: 'Reports', path: '/reports', icon: FileDown },
  ];

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile background overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-slate-900 border-r border-slate-800 text-slate-400 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-800 shrink-0">
          <BrainCircuit className="w-7 h-7 text-accent-500 shrink-0" />
          <div>
            <span className="text-base font-extrabold text-white tracking-tight">InsightIQ</span>
            <span className="text-[9px] uppercase font-bold text-accent-500 tracking-wider block -mt-1 font-sans">
              AI Ops Consultant
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                isActive ? 'text-white bg-slate-800' : 'hover:text-slate-200 hover:bg-slate-800/50'
              }`
            }
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Landing Page</span>
          </NavLink>
          <div className="h-px bg-slate-800/80 my-4" />
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  isActive
                    ? 'text-white bg-slate-800 border-l-2 border-accent-500 pl-2.5'
                    : 'hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
              onClick={() => {
                if (window.innerWidth < 1024) toggleSidebar();
              }}
            >
              <item.icon className="w-5.5 h-5.5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer Area */}
        <div className="p-4 border-t border-slate-800 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-semibold hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-left"
          >
            <LogOut className="w-5.5 h-5.5 shrink-0" />
            <span>Exit Dashboard</span>
          </button>
          <div className="mt-3 text-[10px] text-slate-500 text-center font-medium">
            InsightIQ © 2026 • Made by Prathmesh & Sakshi
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
