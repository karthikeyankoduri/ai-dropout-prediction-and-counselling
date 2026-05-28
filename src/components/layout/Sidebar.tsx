import React from 'react';
import { cn } from '@/src/lib/utils';
import { NavLink } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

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
  return (
    <aside
      className={cn(
        "bg-white border-r border-[#E5E7EB] flex flex-col h-full transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        {!collapsed && (
          <motion.span 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="font-semibold text-lg tracking-tight whitespace-nowrap"
          >
            Serene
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
                  ? "bg-[#F3F4F6] text-black"
                  : "text-gray-500 hover:bg-gray-50 hover:text-black"
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={2} />
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-[#E5E7EB]">
        <div className={cn("flex items-center gap-3 p-2 bg-gray-50 rounded-lg", collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">AJ</div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-gray-900 truncate">Alex Jensen</p>
              <p className="text-[10px] text-gray-500 truncate">alex.j@example.com</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
