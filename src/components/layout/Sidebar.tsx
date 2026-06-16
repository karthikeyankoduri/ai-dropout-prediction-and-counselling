import React from 'react';
import { cn } from '@/src/lib/utils';
import { NavLink, Link } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthStore } from '@/src/store/authStore';

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

interface SidebarProps {
  items: NavItem[];
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ items, collapsed = false }) => {
  const { userType, counsellorEmail, studentId } = useAuthStore();

  let email = 'user@example.com';
  let name = 'User Name';
  let initials = 'U';
  let profileLink = '/';

  if (userType === 'counsellor' && counsellorEmail) {
    email = counsellorEmail;
    const parts = email.split('@')[0].split('.');
    const firstName = parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : 'Jane';
    const lastName = parts.length > 1 ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : 'Doe';
    name = `${firstName} ${lastName}`;
    initials = `${firstName.charAt(0)}${lastName.charAt(0)}`;
    profileLink = '/counsellor/settings';
  } else if (userType === 'student' && studentId) {
    email = `${studentId}@student.edu`;
    name = `Student ${studentId}`;
    initials = 'S';
    profileLink = '/student/settings';
  }

  return (
    <aside
      className={cn(
        "bg-white dark:bg-slate-900 border-r border-[#E5E7EB] dark:border-slate-800 flex flex-col h-full transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-black dark:bg-slate-50 flex items-center justify-center shrink-0">
          <span className="text-white dark:text-slate-950 font-bold text-sm">R</span>
        </div>
        {!collapsed && (
          <motion.span 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="font-semibold text-lg tracking-tight whitespace-nowrap text-gray-900 dark:text-slate-50"
          >
            RetainIQ
          </motion.span>
        )}
      </div>
      
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/'}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 rounded-md font-medium text-sm transition-colors",
                isActive
                  ? "bg-[#F3F4F6] dark:bg-slate-800 text-black dark:text-slate-50"
                  : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 hover:text-black dark:hover:text-slate-50"
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={2} />
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800">
        <Link to={profileLink} className={cn("flex items-center gap-3 p-2 bg-gray-50 dark:bg-slate-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors", collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-400 text-xs font-bold shrink-0">{initials}</div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-gray-900 dark:text-slate-200 truncate">{name}</p>
              <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">{email}</p>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
};
