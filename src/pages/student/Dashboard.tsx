import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { BrainCircuit, Calendar, ChevronRight, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

const performanceData = [
  { week: 'W1', score: 85 },
  { week: 'W2', score: 82 },
  { week: 'W3', score: 88 },
  { week: 'W4', score: 85 },
  { week: 'W5', score: 90 },
  { week: 'W6', score: 92 },
];

const subjectData = [
  { subject: 'Math', marks: 85 },
  { subject: 'Physics', marks: 78 },
  { subject: 'Comp Sci', marks: 95 },
  { subject: 'Literature', marks: 88 },
];

export const StudentDashboard: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome Section */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
      >
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Welcome back, Alex.</h2>
          <p className="text-gray-500 mt-1">Here's your academic overview for this week.</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Status</span>
            <span className="text-sm font-semibold text-emerald-600">On Track</span>
          </div>
          <div className="h-8 w-[1px] bg-gray-100 mx-2" />
          <Badge variant="success" className="px-3 py-1 rounded-full text-xs">Safe</Badge>
        </div>
      </motion.div>

      {/* KPIS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Attendance', value: '92%', trend: '+2.1%', isPositive: true },
          { label: 'Academic Trend', value: '8.4', sub: 'GPA', trend: '+0.2', isPositive: true },
          { label: 'Stress Level', value: 'Low', trend: 'Stable', isPositive: true },
          { label: 'Motivation', value: 'High', trend: 'Improving', isPositive: true },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full border border-gray-100/50 shadow-sm">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold">{stat.value}</h3>
                    {stat.sub && <span className="text-xs font-medium text-gray-500">{stat.sub}</span>}
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                    stat.isPositive ? "text-emerald-600 bg-emerald-50" : "text-amber-700 bg-amber-50"
                  )}>
                    {stat.trend}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <Card className="col-span-1 lg:col-span-2 shadow-sm border-gray-100/50">
          <CardHeader className="pb-2">
            <CardTitle>Academic Performance</CardTitle>
            <CardDescription>Your weekly performance trend</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#9CA3AF', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="score" stroke="#111827" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AI Action Card */}
        <Card className="bg-gray-900 text-white shadow-md border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-2xl -translate-y-12 translate-x-12" />
          <CardHeader className="pb-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-white text-lg font-medium">Hello, Alex.</CardTitle>
            <CardDescription className="text-gray-300">
              I noticed you've been working hard on Physics lately. Want to discuss some study strategies?
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 flex flex-col gap-3">
            <Button variant="soft" className="w-full justify-between bg-white/10 hover:bg-white/20 text-white border-none py-6">
              Start Session
              <ChevronRight className="w-4 h-4 opacity-50" />
            </Button>
            <div className="text-xs text-gray-400 font-medium">Last session: 2 days ago</div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Subject Mastery</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" hide />
                <YAxis dataKey="subject" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#374151' }} width={80} />
                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 4px rgb(0 0 0 / 0.05)' }} />
                <Bar dataKey="marks" fill="#111827" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-gray-100/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Upcoming Tasks</CardTitle>
            <Button variant="ghost" size="icon"><Calendar className="w-4 h-4" /></Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { title: 'Physics Midterm Prep', due: 'Tomorrow, 10:00 AM', status: 'High Priority' },
                { title: 'Literature Essay Draft', due: 'Friday, 11:59 PM', status: 'In Progress' },
                { title: 'Math Assignment 4', due: 'Next Monday', status: 'Not Started' }
              ].map((task, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-gray-900">{task.title}</span>
                    <span className="text-xs text-gray-500">{task.due}</span>
                  </div>
                  <Badge variant={i === 0 ? 'warning' : 'default'} className="hidden sm:inline-flex">{task.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
