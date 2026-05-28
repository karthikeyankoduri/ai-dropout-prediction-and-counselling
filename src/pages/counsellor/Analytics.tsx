import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';

const retentionData = [
  { month: 'Sep', rate: 98 },
  { month: 'Oct', rate: 97 },
  { month: 'Nov', rate: 94 },
  { month: 'Dec', rate: 92 },
  { month: 'Jan', rate: 91 },
];

const stressData = [
  { group: 'Year 1', stress: 65 },
  { group: 'Year 2', stress: 85 },
  { group: 'Year 3', stress: 70 },
  { group: 'Year 4', stress: 60 },
];

export const Analytics: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex flex-col h-full min-h-0">
      <div className="flex justify-between items-end flex-shrink-0">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Cohort Analytics</h2>
          <p className="text-gray-500 mt-1">Aggregate insights on student stress and performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[400px]">
        <Card className="flex flex-col shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Retention Trajectory</CardTitle>
            <CardDescription>Estimated cohort retention over current academic year</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={retentionData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={[80, 100]} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="rate" stroke="#111827" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="flex flex-col shadow-sm border-gray-100/50">
          <CardHeader>
            <CardTitle>Average Stress Levels</CardTitle>
            <CardDescription>Aggregate stress score distribution by year group</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stressData} layout="vertical" margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} domain={[0, 100]} />
                <YAxis dataKey="group" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={60} />
                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="stress" fill="#111827" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
