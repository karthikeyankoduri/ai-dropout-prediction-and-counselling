import React from 'react';
import { Sidebar, NavItem } from './Sidebar';
import { Header } from './Header';
import { Outlet } from 'react-router-dom';

interface AppLayoutProps {
  navItems: NavItem[];
}

export const AppLayout: React.FC<AppLayoutProps> = ({ navItems }) => {
  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] font-sans text-[#111827] overflow-hidden">
      <Sidebar items={navItems} />
      <div className="flex-1 flex flex-col h-full">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
