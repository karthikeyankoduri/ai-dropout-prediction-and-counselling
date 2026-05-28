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
  LogOut
} from 'lucide-react';
import { AppLayout } from '@/src/components/layout/AppLayout';

export const counsellorNavItems = [
  { name: 'Overview', href: '/counsellor', icon: LayoutDashboard },
  { name: 'Students', href: '/counsellor/students', icon: Users },
  { name: 'High Risk', href: '/counsellor/high-risk', icon: AlertTriangle },
  { name: 'ML Predictor', href: '/counsellor/predictor', icon: Cpu },
  { name: 'Sessions', href: '/counsellor/sessions', icon: CalendarDays },
  { name: 'Analytics', href: '/counsellor/analytics', icon: TrendingUp },
  { name: 'AI Insights', href: '/counsellor/insights', icon: Lightbulb },
  { name: 'Settings', href: '/counsellor/settings', icon: Settings },
  { name: 'Logout', href: '/', icon: LogOut },
];

export const CounsellorLayout: React.FC = () => {
  return <AppLayout navItems={counsellorNavItems} />;
};
