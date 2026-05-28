import React from 'react';
import { cn } from '@/src/lib/utils';
import { Bell, Search, Settings } from 'lucide-react';

interface HeaderProps {
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="h-16 bg-white border-b border-[#E5E7EB] px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-xl font-semibold">{title || 'Overview'}</h1>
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
      </div>
    </header>
  );
};
