import React from 'react';
import { 
  BarChart3, 
  BookOpen, 
  Calendar, 
  GraduationCap, 
  LayoutDashboard, 
  MessageSquare, 
  Settings, 
  TrendingUp,
  BrainCircuit,
  Bell,
  LogOut
} from 'lucide-react';
import { AppLayout } from '@/src/components/layout/AppLayout';

export const studentNavItems = [
  { name: 'Dashboard', href: '/student', icon: LayoutDashboard },
  { name: 'AI Counsellor', href: '/student/counsellor', icon: BrainCircuit },
  { name: 'Study Plan', href: '/student/plan', icon: Calendar },
  { name: 'Analytics', href: '/student/analytics', icon: TrendingUp },
  { name: 'Resources', href: '/student/resources', icon: BookOpen },
  { name: 'Scholarships', href: '/student/scholarships', icon: GraduationCap },
  { name: 'Notifications', href: '/student/notifications', icon: Bell },
  { name: 'Settings', href: '/student/settings', icon: Settings },
  { name: 'Logout', href: '/login', icon: LogOut },
];

export const StudentLayout: React.FC = () => {
  return <AppLayout navItems={studentNavItems} />;
};
