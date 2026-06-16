import React from 'react';
import { cn } from '@/src/lib/utils';
import { Bell, Search, Settings, UserCircle, BookOpen, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '@/src/store/authStore';
import { useThemeStore } from '@/src/store/themeStore';

interface HeaderProps {
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  const { userType, studentId, counsellorEmail, counsellorClass } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const toggleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 z-10 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-slate-50">{title || 'Overview'}</h1>
        
        {/* Context Badges */}
        {userType === 'counsellor' && counsellorClass && (
           <div className="hidden md:flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800">
             <BookOpen className="w-3.5 h-3.5" />
             Managing: {counsellorClass}
           </div>
        )}
        {userType === 'student' && studentId && (
           <div className="hidden md:flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-medium border border-emerald-100 dark:border-emerald-800">
             <UserCircle className="w-3.5 h-3.5" />
             Logged in as: {studentId}
           </div>
        )}
      </div>
      
      <div className="flex items-center gap-4 text-gray-500 dark:text-slate-400">
        <div className="relative group hidden sm:block">
          <input 
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-1.5 bg-gray-100 dark:bg-slate-800 border-none rounded-full text-sm outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/10 transition-all w-64 placeholder:text-gray-400 dark:placeholder:text-slate-500 dark:text-slate-200"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400 dark:text-slate-500 group-focus-within:text-gray-600 dark:group-focus-within:text-slate-300 transition-colors" />
        </div>
        
        <button 
          onClick={toggleTheme}
          className="p-2 text-gray-400 dark:text-slate-400 hover:text-black dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full transition-colors"
          title={`Current theme: ${theme}. Click to change.`}
        >
          {theme === 'light' ? <Sun className="w-5 h-5" strokeWidth={2} /> : theme === 'dark' ? <Moon className="w-5 h-5" strokeWidth={2} /> : <div className="w-5 h-5 flex items-center justify-center font-bold text-xs" title="System Theme">Sys</div>}
        </button>

        <button className="p-2 text-gray-400 dark:text-slate-400 hover:text-black dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" strokeWidth={2} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white dark:border-slate-900" />
        </button>
        
        <button className="p-2 text-gray-400 dark:text-slate-400 hover:text-black dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full transition-colors">
          <Settings className="w-5 h-5" strokeWidth={2} />
        </button>

        {/* User Avatar Placeholder */}
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-slate-300 ml-2">
          {userType === 'counsellor' ? 'C' : 'S'}
        </div>
      </div>
    </header>
  );
};
