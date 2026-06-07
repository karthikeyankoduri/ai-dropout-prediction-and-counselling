import React from 'react';
import { cn } from '@/src/lib/utils';
import { Bell, Search, Settings, UserCircle, BookOpen } from 'lucide-react';
import { useAuthStore } from '@/src/store/authStore';

interface HeaderProps {
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  const { userType, studentId, counsellorEmail, counsellorClass } = useAuthStore();

  return (
    <header className="h-16 bg-white border-b border-[#E5E7EB] px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-gray-900">{title || 'Overview'}</h1>
        
        {/* Context Badges */}
        {userType === 'counsellor' && counsellorClass && (
           <div className="hidden md:flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium border border-indigo-100">
             <BookOpen className="w-3.5 h-3.5" />
             Managing: {counsellorClass}
           </div>
        )}
        {userType === 'student' && studentId && (
           <div className="hidden md:flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium border border-emerald-100">
             <UserCircle className="w-3.5 h-3.5" />
             Logged in as: {studentId}
           </div>
        )}
      </div>
      
      <div className="flex items-center gap-4 text-gray-500">
        <div className="relative group hidden sm:block">
          <input 
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-1.5 bg-gray-100 border-none rounded-full text-sm outline-none focus:ring-2 focus:ring-black/5 transition-all w-64 placeholder:text-gray-400"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400 group-focus-within:text-gray-600 transition-colors" />
        </div>
        
        <button className="p-2 text-gray-400 hover:text-black hover:bg-gray-50 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" strokeWidth={2} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
        </button>
        
        <button className="p-2 text-gray-400 hover:text-black hover:bg-gray-50 rounded-full transition-colors">
          <Settings className="w-5 h-5" strokeWidth={2} />
        </button>

        {/* User Avatar Placeholder */}
        <div className="w-8 h-8 rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center text-xs font-bold text-gray-600 ml-2">
          {userType === 'counsellor' ? 'C' : 'S'}
        </div>
      </div>
    </header>
  );
};
