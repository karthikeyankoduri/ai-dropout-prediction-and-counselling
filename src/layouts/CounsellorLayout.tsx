import React from 'react';
import { 
  Users, 
  AlertTriangle, 
  CalendarDays, 
  TrendingUp, 
  Lightbulb, 
  Bell, 
  Settings,
  LayoutDashboard,
  Cpu,
  LogOut,
  Database
} from 'lucide-react';
import { AppLayout } from '@/src/components/layout/AppLayout';

export const counsellorNavItems = [
  { name: 'Overview', href: '/counsellor', icon: LayoutDashboard },
  { name: 'Students', href: '/counsellor/students', icon: Users },
  { name: 'High Risk', href: '/counsellor/high-risk', icon: AlertTriangle },
  { name: 'ML Predictor', href: '/counsellor/predictor', icon: Cpu },
  { name: 'Sessions', href: '/counsellor/sessions', icon: CalendarDays },
  { name: 'Analytics', href: '/counsellor/analytics', icon: TrendingUp },
  { name: 'Students Data', href: '/counsellor/students-data', icon: Database },
  { name: 'Settings', href: '/counsellor/settings', icon: Settings },
  { name: 'Logout', href: '/login', icon: LogOut },
];

export const CounsellorLayout: React.FC = () => {
  return <AppLayout navItems={counsellorNavItems} />;
};
